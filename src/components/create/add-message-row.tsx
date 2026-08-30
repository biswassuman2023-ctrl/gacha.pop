"use client";

import { createPageContent } from "@/lib/content";

/**
 * The next open link in the capsule chain, not a separate dashboard "add
 * row" button - same node anatomy as MessageField (circle column + content),
 * so it reads as part of the same spine rather than a bolted-on control.
 * Always the last node when rendered, so it never carries a connector.
 */
export function AddMessageRow({ onAdd }: { onAdd: () => void }) {
  return (
    <button
      type="button"
      onClick={onAdd}
      aria-label={createPageContent.addMessage}
      className="group flex w-full items-center gap-4 text-left"
    >
      <span
        aria-hidden
        className="border-ink/30 text-ink/45 group-hover:border-pink/60 group-hover:text-pink flex size-[30px] shrink-0 items-center justify-center rounded-full border border-dashed text-[15px] leading-none transition-colors"
      >
        +
      </span>
      <span className="text-ink/55 group-hover:text-ink font-display text-[14px] font-bold transition-colors">
        {createPageContent.addMessage}
      </span>
    </button>
  );
}
