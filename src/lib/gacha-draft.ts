import type { Gacha } from "@/lib/gacha";

/**
 * Hand-off between /create and /preview: the creator's in-progress gacha is
 * stashed here on "Preview" and read back on the preview page.
 * sessionStorage, not localStorage - this is scratch state for the current
 * visit, not something that should outlive the tab.
 *
 * This is only ever the draft. It is not the source of truth for a shared
 * gacha and must never become one: the moment a link is handed to someone
 * else, the gacha has to live server-side (see publishDraftGacha below), or
 * the link would break the instant the creator closed their tab.
 */
const DRAFT_STORAGE_KEY = "pullAndPeek:draftGacha";

// Write-through cache. Two things this buys, both required by
// useSyncExternalStore: repeated reads return the exact same object
// reference (parsing sessionStorage fresh each time would look like a new
// value on every call and cause a render loop), and a save from /create
// updates it immediately, so a same-session round trip back to /preview
// never shows a stale draft even before sessionStorage is re-read.
let cached: Gacha | null | undefined;

export function saveDraftGacha(gacha: Gacha): void {
  cached = gacha;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(gacha));
  } catch {
    // Storage can throw in private browsing or when full. The cache above
    // still carries the draft for the rest of this session.
  }
}

/** getSnapshot for useSyncExternalStore. */
export function getDraftGachaSnapshot(): Gacha | null {
  if (cached === undefined) cached = readFromStorage();
  return cached;
}

/** getServerSnapshot for useSyncExternalStore - no storage on the server. */
export function getServerDraftGachaSnapshot(): Gacha | null {
  return null;
}

function readFromStorage(): Gacha | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isGacha(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Publishing: the point where a private draft becomes a real, persistent
 * gacha with a link that works from anyone's browser.
 *
 * This is the boundary the draft above exists to reach. Everything before it
 * lives in this tab; everything after it lives in the database. The share URL
 * therefore depends on nothing in the creator's browser - they can close the
 * tab, and the link still opens.
 */
const PUBLISHED_STORAGE_KEY = "pullAndPeek:publishedGacha";

/** Identifies a draft by its content, so that re-visiting /share with the
 *  same gacha reuses the row it already created instead of quietly filling
 *  the table with duplicates on every back-and-forward. Editing anything
 *  changes the fingerprint and correctly publishes a new gacha. */
function fingerprint(gacha: Gacha): string {
  return JSON.stringify([
    gacha.title,
    gacha.messages.map((m) => [m.label, m.text]),
  ]);
}

function readPublished(): { fingerprint: string; id: string } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(PUBLISHED_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const v = parsed as Record<string, unknown>;
    if (typeof v.fingerprint !== "string" || typeof v.id !== "string") {
      return null;
    }
    return { fingerprint: v.fingerprint, id: v.id };
  } catch {
    return null;
  }
}

/**
 * Saves the gacha and returns the link to send. Idempotent for an unchanged
 * draft: publishing the same content twice returns the same id.
 *
 * Throws if the save fails - the caller must not present a link that does
 * not resolve, so a failure has to surface rather than be smoothed over.
 */
export async function publishDraftGacha(gacha: Gacha): Promise<string> {
  const print = fingerprint(gacha);
  const existing = readPublished();
  if (existing && existing.fingerprint === print) {
    return shareUrlForId(existing.id);
  }

  const response = await fetch("/api/gachas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: gacha.title,
      messages: gacha.messages.map((m) => ({ label: m.label, text: m.text })),
    }),
  });

  if (!response.ok) throw new Error(`Publish failed (${response.status})`);

  const { id } = (await response.json()) as { id: string };
  if (typeof id !== "string" || id.length === 0) {
    throw new Error("Publish returned no id");
  }

  try {
    window.sessionStorage.setItem(
      PUBLISHED_STORAGE_KEY,
      JSON.stringify({ fingerprint: print, id }),
    );
  } catch {
    // Only costs a duplicate row if they come back to /share later; the link
    // just created is still perfectly good.
  }

  return shareUrlForId(id);
}

function shareUrlForId(id: string): string {
  return `${window.location.origin}/gacha/${id}`;
}

/**
 * Placeholder destination for "Support me" - real Buy Me a Coffee homepage,
 * not a fabricated page. Swap for `https://www.buymeacoffee.com/<handle>`
 * once there is a real handle to point at.
 */
export const SUPPORT_URL = "https://www.buymeacoffee.com/";

function isGacha(value: unknown): value is Gacha {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.title === "string" &&
    Array.isArray(v.messages) &&
    v.messages.length > 0 &&
    v.messages.every(
      (m) =>
        m &&
        typeof m === "object" &&
        typeof (m as Record<string, unknown>).id === "string" &&
        typeof (m as Record<string, unknown>).label === "string" &&
        typeof (m as Record<string, unknown>).text === "string",
    )
  );
}
