"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { Reveal } from "@/components/landing/reveal";
import { content, shareContent } from "@/lib/content";
import {
  getDraftGachaSnapshot,
  getServerDraftGachaSnapshot,
  getShareUrl,
  SUPPORT_URL,
} from "@/lib/gacha-draft";

function subscribeToNothing() {
  return () => {};
}

type CopyState = "idle" | "copied";

/**
 * The completion screen: a distinct page from /preview, not a modal on top
 * of it, so leaving the interactive machine behind and arriving here reads
 * as a genuine step forward rather than a state toggle.
 *
 * The machine appears again, but reframed - small, tilted, bordered like a
 * printed photo - rather than as the full-bleed interactive stage it was on
 * /preview. That is a deliberate use of a constraint: the artwork's own
 * background is a solid pale blue baked into its pixels (that is exactly
 * why /preview sits it on a matching full-bleed band), so shrinking it onto
 * a plain cream page would otherwise show that blue as a mismatched box.
 * Framing it like a keepsake turns that into the point: this is a small
 * memento of the machine just played with, not the interactive object itself.
 */
export function GachaShare() {
  const gacha = useSyncExternalStore(
    subscribeToNothing,
    getDraftGachaSnapshot,
    getServerDraftGachaSnapshot,
  );
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const frameRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const revertTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // The photo settling into place, distinct from (and layered on top of)
  // the page's own fade-in: a small tilt and scale on its own timeline, so
  // it does not fight the opacity/y tween Reveal already runs on this node's
  // data-reveal parent.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = frameRef.current;
    if (!el) return;
    const tl = gsap.timeline({ delay: 0.5 });
    tl.fromTo(
      el,
      { rotate: -5, scale: 0.94 },
      { rotate: -1.5, scale: 1, duration: 0.6, ease: "back.out(1.7)" },
    );
    return () => {
      tl.kill();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (revertTimer.current) clearTimeout(revertTimer.current);
    };
  }, []);

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(getShareUrl());
    } catch {
      // Clipboard write failed (permissions, insecure context, etc.) - stay
      // in the idle state. Success is only ever claimed when it happened.
      return;
    }

    setCopyState("copied");
    if (
      buttonRef.current &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      gsap.fromTo(
        buttonRef.current,
        { scale: 1 },
        { scale: 1.06, duration: 0.14, ease: "power2.out", yoyo: true, repeat: 1 },
      );
    }
    if (revertTimer.current) clearTimeout(revertTimer.current);
    revertTimer.current = setTimeout(() => setCopyState("idle"), 2200);
  }

  if (gacha === null) {
    return (
      // key forces a fresh mount (and a fresh useLayoutEffect run) if this
      // ever follows a "loaded" render instead of the reverse - Reveal's
      // effect has empty deps, so without this it can end up querying
      // [data-reveal] against whichever DOM existed when it first ran,
      // not necessarily the one on screen.
      <Reveal key="empty">
        <main className="bg-page flex min-h-dvh flex-col items-center justify-center px-5 py-6 text-center sm:px-8">
          <p
            data-reveal
            className="text-pink font-display text-[11.5px] font-bold tracking-[0.22em] uppercase"
          >
            {shareContent.eyebrow}
          </p>
          <h1
            data-reveal
            className="text-ink font-display mt-2.5 max-w-[18ch] text-[clamp(1.5rem,3.6vw,2rem)] leading-[1.2] font-extrabold tracking-[-0.015em]"
          >
            {shareContent.empty.heading}
          </h1>
          <p
            data-reveal
            className="text-ink/60 font-body mt-2.5 max-w-[36ch] text-[14.5px] leading-[1.6]"
          >
            {shareContent.empty.body}
          </p>
          <Link
            data-reveal
            href="/create"
            className="border-line bg-pink text-ink-solid font-display focus-visible:outline-blue mt-7 inline-flex h-[52px] items-center justify-center rounded-full border-2 px-8 text-[15px] font-bold shadow-[0_3px_0_var(--color-line)] transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[0_5px_0_var(--color-line)] focus-visible:outline-2 focus-visible:outline-offset-[3px] active:translate-y-[2px] active:shadow-[0_1px_0_var(--color-line)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-[0_2px_0_var(--color-line)]"
          >
            {shareContent.empty.cta}
          </Link>
        </main>
      </Reveal>
    );
  }

  return (
    <Reveal key="loaded">
      <main className="bg-page flex min-h-dvh flex-col px-5 py-6 sm:px-8 sm:py-8">
        <Link
          data-reveal
          href="/preview"
          className="text-pink font-display focus-visible:outline-blue inline-flex w-fit items-center gap-1.5 text-[12.5px] font-bold tracking-[0.2em] uppercase focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <span aria-hidden>&larr;</span>
          {shareContent.back}
        </Link>

        <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
          <p
            data-reveal
            className="text-pink font-display text-[11.5px] font-bold tracking-[0.22em] uppercase"
          >
            {shareContent.eyebrow}
          </p>

          <h1
            data-reveal
            className="text-ink font-display mt-2.5 max-w-[14ch] text-[clamp(1.8rem,4.4vw,2.65rem)] leading-[1.15] font-extrabold tracking-[-0.015em]"
          >
            {shareContent.heading}
          </h1>

          <p
            data-reveal
            className="text-ink/65 font-body mt-2.5 max-w-[36ch] text-[15px] leading-[1.6]"
          >
            {shareContent.body}
          </p>

          <div data-reveal className="mt-8">
            <div
              ref={frameRef}
              className="border-line bg-surface rounded-2xl border-2 p-2 shadow-[0_3px_0_var(--color-line)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={content.machine.src}
                alt={content.machine.alt}
                width={content.machine.width}
                height={content.machine.height}
                decoding="async"
                className="block h-auto w-[clamp(150px,38vw,210px)] rounded-[10px]"
              />
            </div>
          </div>

          <button
            ref={buttonRef}
            type="button"
            onClick={handleCopyLink}
            aria-live="polite"
            className="border-line bg-pink text-ink-solid font-display focus-visible:outline-blue mt-8 inline-flex h-[52px] w-full max-w-[240px] items-center justify-center rounded-full border-2 px-8 text-[15px] font-bold shadow-[0_3px_0_var(--color-line)] transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[0_5px_0_var(--color-line)] focus-visible:outline-2 focus-visible:outline-offset-[3px] active:translate-y-[2px] active:shadow-[0_1px_0_var(--color-line)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-[0_2px_0_var(--color-line)]"
          >
            {copyState === "copied"
              ? shareContent.linkCopied
              : shareContent.copyLink}
          </button>

          <div data-reveal className="mt-9">
            <p className="text-ink/50 font-body text-[12.5px]">
              {shareContent.support.prompt}
            </p>
            <a
              href={SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-pink hover:text-ink font-display focus-visible:outline-blue mt-1 inline-block text-[13px] font-bold underline-offset-4 transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {shareContent.support.cta}
            </a>
          </div>
        </div>
      </main>
    </Reveal>
  );
}
