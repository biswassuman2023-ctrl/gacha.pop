"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { createPageContent } from "@/lib/content";

const { maxLength, metadataMaxLength, metadataPlaceholder } =
  createPageContent.messages;

export type MessageDraft = {
  id: string;
  label: string;
  text: string;
};

/**
 * One link in the capsule chain: a filled numbered circle, a connecting
 * thread down to the next link, and the capsule's own content (a quiet
 * editable note line, the actual message, and its counter). The thread is a
 * flex-1 filler inside a stretch-aligned column, not a fixed-height guess -
 * it always fills exactly "row height minus circle height", so it still
 * meets the next circle correctly whether the message above it is one line
 * or five.
 */
export function MessageField({
  index,
  label,
  value,
  error,
  canRemove,
  showConnector,
  justAdded,
  onLabelChange,
  onChange,
  onRemove,
}: {
  index: number;
  label: string;
  value: string;
  error?: string;
  canRemove: boolean;
  showConnector: boolean;
  justAdded: boolean;
  onLabelChange: (label: string) => void;
  onChange: (value: string) => void;
  onRemove: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Fires once, only for a field created by clicking "Add message" this
  // session - the initial three on page load rely on the page's own
  // entrance stagger instead, so it doesn't double up with this animation.
  useEffect(() => {
    if (!justAdded) return;
    textareaRef.current?.focus();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!rootRef.current) return;
    gsap.fromTo(
      rootRef.current,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" },
    );
  }, [justAdded]);

  const atLimit = value.length >= maxLength;

  return (
    <div
      ref={rootRef}
      className={`flex items-stretch gap-4 ${showConnector ? "pb-7" : "pb-0"}`}
    >
      <div className="flex w-[30px] shrink-0 flex-col items-center">
        <span
          aria-hidden
          className="bg-pink border-line/70 text-ink-solid font-display flex size-[30px] shrink-0 items-center justify-center rounded-full border text-[12px] font-bold"
        >
          {index + 1}
        </span>
        {showConnector && (
          <span aria-hidden className="bg-ink/12 mt-1.5 w-px flex-1" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex min-h-[30px] items-center gap-3">
          {/* Small contextual line, not a second message: no border box, no
              counter, just a quiet italic note attached to the capsule. The
              underline only appears on focus, so at rest it reads as a
              caption rather than another input. */}
          <input
            type="text"
            value={label}
            onChange={(e) => onLabelChange(e.target.value)}
            maxLength={metadataMaxLength}
            placeholder={metadataPlaceholder}
            aria-label={`Note for message ${index + 1}`}
            className="text-ink/55 font-body focus:border-pink/50 min-w-0 flex-1 border-b border-transparent bg-transparent py-0.5 text-[13.5px] italic outline-none placeholder:text-ink/35 placeholder:not-italic"
          />
          {canRemove && (
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Remove message ${index + 1}`}
              className="text-ink/35 hover:text-pink shrink-0 font-body text-[15px] leading-none transition-colors"
            >
              &times;
            </button>
          )}
        </div>

        {/* The actual secret message: a soft filled sheet rather than a
            heavy bordered box, so it reads as a small personal note and not
            a dashboard form field. */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={maxLength}
          rows={3}
          placeholder={createPageContent.messages.placeholder}
          aria-label={`Message ${index + 1}`}
          aria-invalid={Boolean(error)}
          className="border-ink/10 bg-surface text-ink font-body focus:border-pink/50 mt-1.5 block w-full resize-none rounded-xl border px-3.5 py-3 text-[15px] leading-[1.6] outline-none transition-colors placeholder:text-ink/35"
        />

        <div className="mt-1.5 flex items-center justify-between gap-3">
          <p className="text-pink font-body text-[12.5px]" aria-live="polite">
            {error ?? ""}
          </p>
          <p
            className={`font-body shrink-0 text-[12.5px] tabular-nums ${atLimit ? "text-pink" : "text-ink/40"}`}
          >
            {value.length}/{maxLength}
          </p>
        </div>
      </div>
    </div>
  );
}
