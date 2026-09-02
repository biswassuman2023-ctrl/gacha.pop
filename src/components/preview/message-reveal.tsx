"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { previewContent } from "@/lib/content";
import { Capsule, type CapsuleColor } from "@/components/preview/capsule";
import type { GachaMessage } from "@/lib/gacha";

/**
 * The opened capsule. Deliberately a small note card rather than a large
 * dialog: the machine stays visible behind it so the reveal feels like
 * something that came out of the machine, not a page you navigated to.
 *
 * The creator's own label sits above their message in the same quiet italic
 * it has in the editor, so what they wrote as context arrives as context.
 */
/** The three strings on the card. Defaulted rather than required so the
 *  preview keeps calling this exactly as before, while the recipient route
 *  can pass its own copy without importing previewContent. */
export type RevealLabels = {
  eyebrow: string;
  close: string;
  again: string;
};

export function MessageReveal({
  message,
  capsuleColor,
  labels = previewContent.reveal,
  onClose,
  onPullAgain,
}: {
  // Only what is actually rendered. A full GachaMessage satisfies this, so
  // the preview passes one unchanged, while the recipient route can pass the
  // server's two-field pull payload without inventing a row id for it.
  message: Pick<GachaMessage, "label" | "text">;
  capsuleColor: CapsuleColor;
  labels?: RevealLabels;
  onClose: () => void;
  onPullAgain: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    primaryRef.current?.focus();

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        scrimRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.22, ease: "power1.out" },
      );
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, scale: 0.94, y: 14 },
        { opacity: 1, scale: 1, y: 0, duration: 0.34, ease: "back.out(1.5)" },
      );
    });
    return () => ctx.revert();
  }, []);

  // Escape closes; Tab stays inside the card.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !cardRef.current) return;
      const focusable = cardRef.current.querySelectorAll<HTMLElement>("button");
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-5">
      <div
        ref={scrimRef}
        onClick={onClose}
        aria-hidden
        className="bg-ink/45 absolute inset-0"
      />

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="reveal-eyebrow"
        className="border-line bg-surface relative w-full max-w-[400px] rounded-[28px] border-2 px-7 pt-7 pb-6 shadow-[0_4px_0_var(--color-line)]"
      >
        <div className="flex items-center gap-2.5">
          <Capsule color={capsuleColor} className="size-6 shrink-0" />
          <p
            id="reveal-eyebrow"
            className="text-pink-deep dark:text-pink font-display text-[11.5px] font-bold tracking-[0.2em] uppercase"
          >
            {labels.eyebrow}
          </p>
        </div>

        {message.label.trim().length > 0 && (
          <p className="text-ink/70 font-body mt-5 text-[13.5px] italic">
            {message.label}
          </p>
        )}

        <p className="text-ink font-body mt-1.5 text-[18px] leading-[1.55]">
          {message.text}
        </p>

        <div className="mt-7 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            className="text-ink/70 hover:text-ink font-display text-[14px] font-bold transition-colors"
          >
            {labels.close}
          </button>
          <button
            ref={primaryRef}
            type="button"
            onClick={onPullAgain}
            className="border-line bg-pink text-ink-solid font-display focus-visible:outline-blue inline-flex h-[46px] items-center justify-center rounded-full border-2 px-6 text-[14.5px] font-bold shadow-[0_3px_0_var(--color-line)] transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[0_5px_0_var(--color-line)] focus-visible:outline-2 focus-visible:outline-offset-[3px] active:translate-y-[2px] active:shadow-[0_1px_0_var(--color-line)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-[0_3px_0_var(--color-line)]"
          >
            {labels.again}
          </button>
        </div>
      </div>
    </div>
  );
}
