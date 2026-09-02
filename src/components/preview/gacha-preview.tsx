"use client";

import Link from "next/link";
import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { Reveal } from "@/components/landing/reveal";
import { previewContent } from "@/lib/content";
import { pickMessage, type GachaMessage } from "@/lib/gacha";
import {
  getDraftGachaSnapshot,
  getServerDraftGachaSnapshot,
} from "@/lib/gacha-draft";
import {
  Capsule,
  CAPSULE_COLORS,
  pickCapsuleColor,
  type CapsuleColor,
} from "@/components/preview/capsule";
import {
  GachaMachine,
  type GachaMachineHandle,
  type MachinePhase,
} from "@/components/preview/gacha-machine";
import { MessageReveal } from "@/components/preview/message-reveal";

/** How many capsule glyphs to show before it becomes a crowd. */
const MAX_GLYPHS = 5;

/** No external source ever pushes a change while this page is mounted - the
 *  only writer is /create, on a page that has already navigated away by the
 *  time this reads it - so there is nothing to subscribe to. */
function subscribeToNothing() {
  return () => {};
}

export function GachaPreview() {
  // Reads the draft saved by /create. useSyncExternalStore (rather than an
  // effect + setState) is what actually avoids a flash of the empty state:
  // it resolves the real client value before the first paint commits,
  // instead of painting once with nothing and correcting a frame later.
  const gacha = useSyncExternalStore(
    subscribeToNothing,
    getDraftGachaSnapshot,
    getServerDraftGachaSnapshot,
  );
  const [phase, setPhase] = useState<MachinePhase>("idle");
  const [pullCount, setPullCount] = useState(0);
  // Fixed placeholder, not a random draw: randomness during render differs
  // between server and client and shows up as a hydration mismatch. It is
  // never seen either way - the capsule is hidden until a pull, and every
  // pull picks a fresh colour first. See the same note in the recipient view.
  const [capsuleColor, setCapsuleColor] = useState<CapsuleColor>(
    CAPSULE_COLORS[0],
  );
  const [message, setMessage] = useState<GachaMessage | null>(null);
  const machineRef = useRef<GachaMachineHandle>(null);

  // A fresh, independent coin flip at the start of every pull - not an
  // index that advances, so nothing about it is sequential, and it is fixed
  // for the rest of that pull the moment it is chosen.
  const handlePullStart = useCallback(() => {
    setCapsuleColor(pickCapsuleColor());
    setPhase("pulling");
  }, []);

  const handlePullEnd = useCallback(() => setPhase("ready"), []);

  const handleOpenCapsule = useCallback(() => {
    if (!gacha) return;
    // Independent of capsuleColor: which message comes up has nothing to do
    // with which colour capsule it arrived in.
    setMessage(pickMessage(gacha.messages));
    setPhase("open");
  }, [gacha]);

  const handleClose = useCallback(() => {
    setMessage(null);
    // The capsule has been opened and taken, so it leaves the tray rather
    // than sitting there looking pullable. The tray goes back to empty.
    machineRef.current?.clearCapsule();
    setPhase("idle");
    setPullCount((n) => n + 1);
  }, []);

  const handlePullAgain = useCallback(() => {
    handleClose();
    // Safe to call straight away: the machine guards re-entry with a ref, so
    // it does not depend on this render's phase having been committed yet.
    machineRef.current?.pull();
  }, [handleClose]);

  // pullCount only advances once a capsule has been opened and closed, so it
  // doubles as "has the recipient been through a full pull yet". Purely a
  // copy nuance - unrelated to which colour or message gets picked.
  const hint =
    phase === "pulling"
      ? previewContent.hint.pulling
      : phase === "ready"
        ? previewContent.hint.ready
        : pullCount > 0
          ? previewContent.hint.again
          : previewContent.hint.idle;

  if (gacha === null) {
    return (
      // key forces a fresh mount (and a fresh useLayoutEffect run) if this
      // ever follows a "loaded" render instead of the reverse - Reveal's
      // effect has empty deps, so without this it can end up querying
      // [data-reveal] against whichever DOM existed when it first ran,
      // not necessarily the one on screen.
      <Reveal key="empty">
        <main className="bg-stage flex min-h-dvh flex-col items-center justify-center px-5 py-6 text-center sm:px-8">
          <p
            data-reveal
            className="text-pink-deep font-display text-[11.5px] font-bold tracking-[0.22em] uppercase"
          >
            {previewContent.eyebrow}
          </p>
          <h1
            data-reveal
            className="text-ink-solid font-display mt-2.5 max-w-[18ch] text-[clamp(1.5rem,3.6vw,2rem)] leading-[1.2] font-extrabold tracking-[-0.015em]"
          >
            {previewContent.empty.heading}
          </h1>
          <p
            data-reveal
            className="text-ink-solid/65 font-body mt-2.5 max-w-[36ch] text-[14.5px] leading-[1.6]"
          >
            {previewContent.empty.body}
          </p>
          <Link
            data-reveal
            href="/create"
            className="border-line bg-pink text-ink-solid font-display focus-visible:outline-blue mt-7 inline-flex h-[52px] items-center justify-center rounded-full border-2 px-8 text-[15px] font-bold shadow-[0_3px_0_var(--color-line)] transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[0_5px_0_var(--color-line)] focus-visible:outline-2 focus-visible:outline-offset-[3px] active:translate-y-[2px] active:shadow-[0_1px_0_var(--color-line)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-[0_2px_0_var(--color-line)]"
          >
            {previewContent.empty.cta}
          </Link>
        </main>
      </Reveal>
    );
  }

  const glyphCount = Math.min(gacha.messages.length, MAX_GLYPHS);

  return (
    <Reveal key="loaded">
      <main className="bg-stage flex min-h-dvh flex-col px-5 py-6 sm:px-8 sm:py-8">
        <Link
          data-reveal
          href="/create"
          className="text-pink-deep font-display focus-visible:outline-blue inline-flex w-fit items-center gap-1.5 text-[12.5px] font-bold tracking-[0.2em] uppercase focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <span aria-hidden>&larr;</span>
          {previewContent.back}
        </Link>

        <div className="flex flex-1 flex-col items-center justify-center py-6">
          <p
            data-reveal
            className="text-pink-deep font-display text-[11.5px] font-bold tracking-[0.22em] uppercase"
          >
            {previewContent.eyebrow}
          </p>

          <h1
            data-reveal
            className="text-ink-solid font-display mt-2.5 max-w-[16ch] text-center text-[clamp(1.6rem,4vw,2.4rem)] leading-[1.15] font-extrabold tracking-[-0.015em]"
          >
            {gacha.title}
          </h1>

          {/* Reflects the real message count, so it tells the recipient how
              much is in there rather than being ornament. */}
          <div data-reveal className="mt-3.5 flex items-center gap-2.5">
            {/* Slight overlap so they read as capsules resting against each
                other in a bin rather than as a row of icons. */}
            <span className="flex items-center -space-x-1">
              {Array.from({ length: glyphCount }).map((_, i) => (
                <Capsule
                  key={i}
                  color={CAPSULE_COLORS[i % CAPSULE_COLORS.length]}
                  className="size-[20px]"
                />
              ))}
            </span>
            <span className="text-pink-deep font-body text-[13px]">
              {previewContent.capsulesInside(gacha.messages.length)}
            </span>
          </div>

          <div data-reveal className="mt-7 sm:mt-8">
            <GachaMachine
              ref={machineRef}
              phase={phase}
              capsuleColor={capsuleColor}
              onPullStart={handlePullStart}
              onPullEnd={handlePullEnd}
              onOpenCapsule={handleOpenCapsule}
            />
          </div>

          <p
            data-reveal
            aria-live="polite"
            className="text-pink-deep font-body mt-5 text-center text-[13.5px]"
          >
            {hint}
          </p>

          {/* Outline, not filled: this is a secondary continuation, not a
              second primary action competing with the machine above it. */}
          <Link
            data-reveal
            href="/share"
            className="border-line text-ink-solid font-display focus-visible:outline-blue mt-5 inline-flex h-10 items-center justify-center rounded-full border px-5 text-[13px] font-bold transition-transform duration-150 ease-out hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-[3px] active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            {previewContent.readyToShare}
          </Link>
        </div>
      </main>

      {message && (
        <MessageReveal
          message={message}
          capsuleColor={capsuleColor}
          onClose={handleClose}
          onPullAgain={handlePullAgain}
        />
      )}
    </Reveal>
  );
}
