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

export const createPageContent = {
  heading: "Write what's inside your gacha.",
  subheading:
    "Each capsule holds one message. They won't know which one they'll pull until they open it.",
  title: {
    label: "Title",
    placeholder: "A tiny gacha for you",
    maxLength: 60,
    requiredError: "Give your gacha a title before continuing.",
  },
  messages: {
    label: "Messages",
    placeholder: "Write your message",
    emptyError: "This capsule needs a message.",
    min: 1,
    max: 10,
    maxLength: 320,
    // The metadata is a short contextual line, not a second message, so it
    // gets the same cap as the gacha title rather than the 320-char limit
    // that applies to the actual secret message.
    metadataMaxLength: 60,
    metadataPlaceholder: "Write your message here",
    // Seeds for the 3 messages present on load. Purely a starting point -
    // fully editable, and never re-applied once the field has a value.
    initialLabels: [
      "A little note for you",
      "Something I wanted to say",
      "A tiny surprise for you",
    ],
  },
  addMessage: "Add message",
  back: "Back",
  preview: "Preview",
} as const;

export const previewContent = {
  eyebrow: "Preview",
  back: "Back to editing",
  /** Live status line under the machine - tells the recipient what to do next. */
  hint: {
    idle: "Turn the dial to pull a capsule",
    pulling: "Something is on its way down",
    ready: "Tap the capsule to open it",
    again: "Turn the dial for another",
  },
  reveal: {
    eyebrow: "Inside the capsule",
    close: "Close",
    again: "Pull again",
  },
  capsulesInside: (n: number) =>
    `${n} capsule${n === 1 ? "" : "s"} waiting inside`,
  /** Shown when the page is opened with no gacha to preview - no drafted
   *  data yet, rather than than falling back to placeholder content. */
  empty: {
    heading: "There's nothing to preview yet",
    body: "Head back to the creator and write a few messages first.",
    cta: "Go to the creator",
  },
  /** Quiet continuation link at the foot of the preview - not the copy
   *  action itself, which lives on /share. This one just gets you there. */
  readyToShare: "Ready to share?",
} as const;

/**
 * The recipient's side of the product - what someone sees when they open a
 * link a friend sent them. Deliberately close to previewContent: the creator
 * previewed this exact experience, so the two must not diverge or the
 * preview was a lie. What differs is only what honestly differs - there is
 * no "back to editing" here, and the page opens by naming the gift rather
 * than the product.
 */
export const recipientContent = {
  /** Read before the title: the gift comes first, the brand does not. */
  context: "Someone left you a little something.",
  hint: {
    idle: "Turn the dial to pull a capsule",
    pulling: "Something is on its way down",
    ready: "Tap the capsule to open it",
    opening: "Opening it…",
    again: "Turn the dial for another",
    /** The pull request failed. Says what to do, not what broke. */
    failed: "That one slipped — give the dial another turn",
  },
  reveal: {
    eyebrow: "Inside the capsule",
    close: "Close",
    again: "Pull again",
  },
  /** The id is not in the database: wrong link, typo, or never published. */
  missing: {
    heading: "Looks like this little gacha wandered off.",
    body: "The link might be mistyped, or the gacha was never finished.",
    cta: "Back to Pull & Peek",
  },
} as const;

export const shareContent = {
  back: "Back to preview",
  eyebrow: "Ready",
  heading: "Your gacha is ready.",
  body: "Send the link to someone you love and let them pull.",
  copyLink: "Copy link",
  linkCopied: "Link copied!",
  /** The gacha is saved when this page opens - that is what turns it into a
   *  link that works from anyone's browser. These cover it not working. */
  link: {
    failed: "That didn't save. Your messages are still here.",
    retry: "Try again",
  },
  support: {
    prompt: "Enjoyed making a little gacha?",
    cta: "Support me",
  },
  /** Shown if /share is opened with no drafted gacha behind it. */
  empty: {
    heading: "Nothing to share yet",
    body: "Head back to the creator and write a few messages first.",
    cta: "Go to the creator",
  },
} as const;
