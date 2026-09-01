import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createGachaId } from "@/lib/ids";

/**
 * The persistent home of a gacha. Server-only - every function here runs on
 * the server, and nothing in this module is safe to import into a client
 * component (it reads secrets and touches the filesystem).
 *
 * The interface is deliberately narrow, and that narrowness is the security
 * model for the recipient route:
 *
 *   getGachaSummary  - title and how many capsules. No message contents.
 *   pullMessage      - exactly one message, chosen here on the server.
 *
 * A recipient's browser therefore never holds the messages they have not
 * pulled yet. Opening devtools on /gacha/[id] shows one message per pull and
 * nothing else - not the other nine, not created_at, not any creator field.
 *
 * Two backings sit behind that interface. Supabase is the real one and is
 * used whenever SUPABASE_URL and SUPABASE_SECRET_KEY are set. Without them
 * the app falls back to a local JSON file in the OS temp directory so the
 * product is still fully usable in development. The fallback is still
 * server-side, so a shared link still works from a browser that has never
 * seen the creator's session - it just does not survive a machine restart.
 */

export type GachaSummary = {
  id: string;
  title: string;
  messageCount: number;
};

/** One pull's payload. Intentionally not a GachaMessage: the row id is an
 *  internal detail the recipient has no use for. */
export type PulledMessage = {
  label: string;
  text: string;
};

export type NewGachaInput = {
  title: string;
  messages: { label: string; text: string }[];
};

/** Which backing is live. Surfaced so /api can report it and so the fallback
 *  can never be mistaken for a working Supabase connection. */
export function storeBacking(): "supabase" | "local" {
  return supabaseConfig() ? "supabase" : "local";
}

function supabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return { url, key };
}

let client: SupabaseClient | null = null;

function supabase(): SupabaseClient {
  const config = supabaseConfig();
  if (!config) throw new Error("Supabase is not configured");
  // The secret key bypasses row level security, so this client must never be
  // constructed anywhere it could reach the browser. No session persistence:
  // there are no users to keep signed in.
  client ??= createClient(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

export async function createGacha(input: NewGachaInput): Promise<GachaSummary> {
  const id = createGachaId();
  const title = input.title.trim();
  const messages = input.messages.map((m, position) => ({
    position,
    metadata: m.label.trim(),
    content: m.text.trim(),
  }));

  if (storeBacking() === "local") {
    const store = await readLocalStore();
    store[id] = { id, title, messages };
    await writeLocalStore(store);
    return { id, title, messageCount: messages.length };
  }

  const db = supabase();
  const { error: gachaError } = await db.from("gachas").insert({ id, title });
  if (gachaError) throw new Error(`Could not save gacha: ${gachaError.message}`);

  const { error: messageError } = await db
    .from("messages")
    .insert(messages.map((m) => ({ ...m, gacha_id: id })));
  if (messageError) {
    // A gacha with no messages is a broken link, so do not leave one behind.
    // Cascade delete takes any partial insert with it.
    await db.from("gachas").delete().eq("id", id);
    throw new Error(`Could not save messages: ${messageError.message}`);
  }

  return { id, title, messageCount: messages.length };
}

export async function getGachaSummary(id: string): Promise<GachaSummary | null> {
  if (storeBacking() === "local") {
    const record = (await readLocalStore())[id];
    if (!record) return null;
    return {
      id: record.id,
      title: record.title,
      messageCount: record.messages.length,
    };
  }

  const db = supabase();
  const { data, error } = await db
    .from("gachas")
    // count only - the recipient page renders how many capsules are inside,
    // never what is in them.
    .select("id, title, messages(count)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`Could not load gacha: ${error.message}`);
  if (!data) return null;

  const messageCount =
    (data.messages as { count: number }[] | null)?.[0]?.count ?? 0;
  // A gacha with no messages cannot be played, so it is treated as missing
  // rather than rendered as an empty machine.
  if (messageCount === 0) return null;

  return { id: data.id, title: data.title, messageCount };
}

/**
 * One turn of the machine. The choice happens here rather than in the
 * browser, so the unpulled messages never leave the server.
 *
 * Genuinely random every call, with repeats allowed - two pulls in a row can
 * return the same message, and that is correct. There is no "seen" tracking:
 * a gacha you can exhaust stops being a gacha.
 */
export async function pullMessage(id: string): Promise<PulledMessage | null> {
  if (storeBacking() === "local") {
    const record = (await readLocalStore())[id];
    if (!record || record.messages.length === 0) return null;
    const row = record.messages[Math.floor(Math.random() * record.messages.length)];
    return { label: row.metadata, text: row.content };
  }

  const db = supabase();
  const { data, error } = await db
    .from("messages")
    .select("metadata, content")
    .eq("gacha_id", id);

  if (error) throw new Error(`Could not load messages: ${error.message}`);
  if (!data || data.length === 0) return null;

  // Selected in application code rather than `order by random()`: a gacha
  // holds at most 10 rows, so there is nothing to gain from pushing it into
  // SQL, and this keeps the query a plain indexed lookup.
  const row = data[Math.floor(Math.random() * data.length)];
  return { label: row.metadata, text: row.content };
}

/* ---------------------------------------------------------------------- */

type LocalRecord = {
  id: string;
  title: string;
  messages: { position: number; metadata: string; content: string }[];
};

type LocalStore = Record<string, LocalRecord>;

// Written to the OS temp directory rather than the project, so the dev
// server's file watcher never sees it and it cannot be committed by accident.
const LOCAL_STORE_PATH = path.join(
  os.tmpdir(),
  "pull-and-peek-dev-store",
  "gachas.json",
);

async function readLocalStore(): Promise<LocalStore> {
  try {
    return JSON.parse(await fs.readFile(LOCAL_STORE_PATH, "utf8")) as LocalStore;
  } catch {
    // Missing or unreadable file just means nothing has been saved yet.
    return {};
  }
}

async function writeLocalStore(store: LocalStore): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
  await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(store), "utf8");
}
