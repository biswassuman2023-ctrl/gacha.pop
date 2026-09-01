import { createGacha, type NewGachaInput } from "@/lib/gacha-store";
import { createPageContent } from "@/lib/content";

/** Publishes a gacha and returns its share id. Called once from /share. */

const { messages: messageRules, title: titleRules } = createPageContent;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Malformed request" }, { status: 400 });
  }

  const input = parseInput(body);
  if (!input) {
    return Response.json({ error: "Invalid gacha" }, { status: 400 });
  }

  try {
    const { id } = await createGacha(input);
    return Response.json({ id }, { status: 201 });
  } catch (error) {
    // The underlying message can name tables and constraints, so it stays in
    // the server log and the client gets a flat failure.
    console.error("Failed to create gacha:", error);
    return Response.json({ error: "Could not save gacha" }, { status: 500 });
  }
}

/**
 * The client is not trusted to have enforced the editor's limits, so they are
 * re-checked here against the same source the editor reads from. Anything
 * that does not fit is rejected outright rather than truncated - silently
 * cutting someone's message in half is worse than refusing it.
 */
function parseInput(body: unknown): NewGachaInput | null {
  if (!body || typeof body !== "object") return null;
  const { title, messages } = body as Record<string, unknown>;

  if (typeof title !== "string") return null;
  const trimmedTitle = title.trim();
  if (trimmedTitle.length === 0 || trimmedTitle.length > titleRules.maxLength) {
    return null;
  }

  if (!Array.isArray(messages)) return null;
  if (messages.length < messageRules.min || messages.length > messageRules.max) {
    return null;
  }

  const parsed: NewGachaInput["messages"] = [];
  for (const message of messages) {
    if (!message || typeof message !== "object") return null;
    const { label, text } = message as Record<string, unknown>;
    if (typeof label !== "string" || typeof text !== "string") return null;

    const trimmedText = text.trim();
    if (
      trimmedText.length === 0 ||
      trimmedText.length > messageRules.maxLength
    ) {
      return null;
    }
    const trimmedLabel = label.trim();
    if (trimmedLabel.length > messageRules.metadataMaxLength) return null;

    parsed.push({ label: trimmedLabel, text: trimmedText });
  }

  return { title: trimmedTitle, messages: parsed };
}
