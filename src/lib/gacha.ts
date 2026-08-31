/**
 * Data shape for a gacha and its messages. This mirrors what the creator page
 * builds, so the same objects will come straight out of Supabase later without
 * the UI needing to change.
 */
export type GachaMessage = {
  id: string;
  /** The creator's short contextual note, shown above the message on reveal. */
  label: string;
  /** The actual secret message. */
  text: string;
};

export type Gacha = {
  id: string;
  title: string;
  messages: GachaMessage[];
};

/**
 * Picks a message at random, independently every time. Consecutive pulls can
 * land on the same message - that is expected gacha behaviour, not a bug -
 * so this deliberately does not track or exclude the previous pick.
 */
export function pickMessage(messages: GachaMessage[]): GachaMessage {
  return messages[Math.floor(Math.random() * messages.length)];
}
