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
 * Single read point for the preview. Today it returns a stand-in gacha; when
 * Supabase is wired up this becomes a query and every caller stays the same.
 * Async on purpose so making it hit the network later is not a breaking change.
 */
export async function getGacha(id?: string): Promise<Gacha> {
  return {
    id: id ?? "preview",
    title: "A tiny gacha for you",
    messages: [
      {
        id: "m1",
        label: "A little note for you",
        text: "You have been on my mind all week. Nothing dramatic, just the quiet kind of missing someone.",
      },
      {
        id: "m2",
        label: "Open this when you're tired",
        text: "Put it down. Whatever it is, it will still be there tomorrow, and so will you.",
      },
      {
        id: "m3",
        label: "Something I wanted to say",
        text: "I do not think you notice how often you make things easier for everyone else. I notice.",
      },
    ],
  };
}

/**
 * Picks a message at random. Avoids repeating the previous one when there is
 * more than one to choose from, so pulling twice in a row does not feel broken.
 */
export function pickMessage(
  messages: GachaMessage[],
  previousId?: string,
): GachaMessage {
  const pool =
    messages.length > 1 && previousId
      ? messages.filter((m) => m.id !== previousId)
      : messages;
  return pool[Math.floor(Math.random() * pool.length)];
}
