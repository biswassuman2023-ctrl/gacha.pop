"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { Reveal } from "@/components/landing/reveal";
import { content, shareContent } from "@/lib/content";
import {
  getDraftGachaSnapshot,
  getServerDraftGachaSnapshot,
  publishDraftGacha,
  SUPPORT_URL,
} from "@/lib/gacha-draft";
import type { Gacha } from "@/lib/gacha";

function subscribeToNothing() {
  return () => {};
}

type CopyState = "idle" | "copied";
type LinkState =
  | { status: "publishing" }
  | { status: "ready"; url: string }
  | { status: "failed" };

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

  if (gacha === null) return <ShareEmpty />;
  // Split into its own component so the publishing hooks only exist once
  // there is something to publish, and so arriving with a draft is a real
  // mount rather than a re-render of the empty state - the latter is what
  // previously left Reveal's one-shot layout effect measuring the wrong DOM.
  return <ShareReady gacha={gacha} />;
}

function ShareReady({ gacha }: { gacha: Gacha }) {
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const [linkState, setLinkState] = useState<LinkState>({
    status: "publishing",
  });
  const [publishAttempt, setPublishAttempt] = useState(0);
  const frameRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const revertTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // The gacha is saved on arrival, not on the copy click. Two reasons: the
  // link is ready long before a hand reaches the button, and the clipboard
  // write has to happen inside the click itself - awaiting a network round
  // trip first is exactly what gets that write rejected in Safari.
  useEffect(() => {
    let cancelled = false;

    publishDraftGacha(gacha).then(
      (url) => {
        if (!cancelled) setLinkState({ status: "ready", url });
      },
      (error: unknown) => {
        console.error("Failed to publish gacha:", error);
        if (!cancelled) setLinkState({ status: "failed" });
      },
    );

    return () => {
      cancelled = true;
    };
  }, [gacha, publishAttempt]);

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
    // The button is disabled until this holds a real, saved URL, so there is
    // no path that copies a link before the gacha behind it exists.
    if (linkState.status !== "ready") return;

    try {
      await navigator.clipboard.writeText(linkState.url);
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

  return (
    <Reveal>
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
            disabled={linkState.status !== "ready"}
            aria-busy={linkState.status === "publishing"}
            aria-live="polite"
            className="border-line bg-pink text-ink-solid font-display focus-visible:outline-blue mt-8 inline-flex h-[52px] w-full max-w-[240px] items-center justify-center rounded-full border-2 px-8 text-[15px] font-bold shadow-[0_3px_0_var(--color-line)] transition-[transform,box-shadow,opacity] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-[3px] enabled:hover:-translate-y-0.5 enabled:hover:shadow-[0_5px_0_var(--color-line)] enabled:active:translate-y-[2px] enabled:active:shadow-[0_1px_0_var(--color-line)] disabled:cursor-default disabled:opacity-55 motion-reduce:transition-none motion-reduce:enabled:hover:translate-y-0 motion-reduce:enabled:hover:shadow-[0_3px_0_var(--color-line)]"
          >
            {copyState === "copied"
              ? shareContent.linkCopied
              : shareContent.copyLink}
          </button>

          {linkState.status === "failed" && (
            // Says what happened to the link and, importantly, that their
            // writing is not lost - that is the actual fear at this moment.
            <p className="text-ink/70 font-body mt-3.5 max-w-[34ch] text-[13px]">
              {shareContent.link.failed}{" "}
              <button
                type="button"
                onClick={() => {
                  // Reset here rather than at the top of the effect: the
                  // effect's job is to talk to the server, and the state it
                  // starts from belongs to whatever triggered it.
                  setLinkState({ status: "publishing" });
                  setPublishAttempt((n) => n + 1);
                }}
                className="text-pink font-display focus-visible:outline-blue font-bold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {shareContent.link.retry}
              </button>
            </p>
          )}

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

/** /share opened with no draft behind it - a direct visit or a reloaded tab.
 *  It offers the creator, rather than inventing a gacha to share. */
function ShareEmpty() {
  return (
    <Reveal>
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
