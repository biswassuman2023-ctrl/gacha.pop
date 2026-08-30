export const content = {
  brand: "Pull & Peek",
  supportingLine: "A tiny gacha for your favorite people.",
  headline: "Hide a little message inside a gacha machine.",
  description:
    "Write it. Hide it. Send it. They pull, peek, and discover what you left inside.",
  steps: [
    "Write your messages",
    "Preview the machine before sharing",
    "Copy the link and send it — they pull to reveal each one",
  ],
  cta: {
    label: "Make your own gacha",
    href: "/create",
  },
  machine: {
    // Final artwork, used exactly as supplied. Intrinsic size 1632x2176 (3:4).
    src: "/gacha-machine-pink.jpg",
    alt: "Illustrated Pull & Peek gacha machine",
    width: 1632,
    height: 2176,
  },
} as const;
