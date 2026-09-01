import type { Gacha } from "@/lib/gacha";

/**
 * Temporary hand-off between /create and /preview while there is no backend:
 * the creator's in-progress gacha is stashed here on "Preview" and read back
 * on the preview page. sessionStorage, not localStorage - this is scratch
 * state for the current visit, not something that should outlive the tab or
 * follow the user to a different gacha next week.
 *
 * When Supabase lands, /create writes a row and gets a real id back, and
 * /preview (or /gacha/[id]) fetches by that id instead. Nothing outside this
 * file needs to change - callers only ever deal with a `Gacha`.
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
 * Placeholder until Supabase exists. The only page that can currently
 * reconstruct a gacha is /preview itself (it reads this session's draft),
 * so that is what "the link" points at for now. Once gachas are persisted
 * server-side this becomes `${origin}/gacha/${gacha.id}` and every caller
 * of getShareUrl stays the same.
 */
export function getShareUrl(): string {
  if (typeof window === "undefined") return "";
  return `${window.location.origin}/preview`;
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
