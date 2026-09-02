"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { Reveal } from "@/components/landing/reveal";
import { content, previewContent, recipientContent } from "@/lib/content";
import type { GachaSummary, PulledMessage } from "@/lib/gacha-store";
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

/**
 * What a recipient sees. Everything below the brand mark is the creator's:
 * their title, their capsule count, their messages.
 *
 * This is deliberately the same composition as /preview - same stage colour,
 * same machine, same reveal card - because the creator was shown /preview as
 * a promise about what their friend would get. The differences are only the
 * ones that are true: no editing affordance, no share step, and the page
 * opens by naming the gift rather than the product.
 *
 * It holds no messages. `gacha` carries a title and a count and nothing
 * else; each message is fetched from the server one pull at a time, so the
 * ones not yet pulled are not sitting in this component waiting to be read
 * out of devtools.
 */
export function RecipientGacha({ gacha }: { gacha: GachaSummary }) {
  const [phase, setPhase] = useState<MachinePhase>("idle");
  const [pullCount, setPullCount] = useState(0);
  // Deliberately a fixed placeholder rather than a random draw. This page is
  // server-rendered, so calling Math.random() during render produces one
  // colour on the server and a different one in the browser - React reports
  // that as a hydration mismatch and, in its own words, "won't be patched
  // up". Nothing is lost: the capsule starts at opacity 0 and this value is
  // never on screen, because every pull picks a fresh random colour before
  // the capsule becomes visible.
  const [capsuleColor, setCapsuleColor] = useState<CapsuleColor>(
    CAPSULE_COLORS[0],
  );
  const [message, setMessage] = useState<PulledMessage | null>(null);
  const [failed, setFailed] = useState(false);
  const machineRef = useRef<GachaMachineHandle>(null);
  // The in-flight pull. Started when the dial turns, not when the capsule is
  // tapped, so the ~1.3s of drop and bounce covers the round trip and opening
  // the capsule feels instant.
  const pendingRef = useRef<Promise<PulledMessage | null> | null>(null);

  const handlePullStart = useCallback(() => {
    // A fresh, independent draw per pull - not an advancing index - and it is
    // fixed for the rest of this pull the moment it is chosen. Chosen here in
    // the browser and entirely separately from the message, which the server
    // picks: the two never influence each other.
    setCapsuleColor(pickCapsuleColor());
    setFailed(false);
    setPhase("pulling");

    pendingRef.current = fetch(`/api/gachas/${gacha.id}/pull`, {
      method: "POST",
    }).then(
      async (response) => {
        if (!response.ok) return null;
        return (await response.json()) as PulledMessage;
      },
      // Swallowed into a null result rather than left to reject, so an
      // offline recipient gets the retry hint instead of an unhandled
      // rejection in the console.
      () => null,
    );
  }, [gacha.id]);

  const handlePullEnd = useCallback(() => setPhase("ready"), []);

  const handleOpenCapsule = useCallback(async () => {
    setPhase("opening");
    const pulled = await pendingRef.current;

    if (!pulled) {
      // Nothing to show, so the capsule does not stay sitting there looking
      // openable. The machine goes back to rest and the hint says what to do.
      machineRef.current?.clearCapsule();
      setFailed(true);
      setPhase("idle");
      return;
    }

    setMessage(pulled);
    setPhase("open");
  }, []);

  const handleClose = useCallback(() => {
    setMessage(null);
    // The capsule has been opened and taken, so it leaves the tray rather
    // than sitting there looking pullable.
    machineRef.current?.clearCapsule();
    setPhase("idle");
    setPullCount((n) => n + 1);
  }, []);

  const handlePullAgain = useCallback(() => {
    handleClose();
    // Safe immediately: the machine guards re-entry with a ref, so it does
    // not depend on this render's phase having been committed yet.
    machineRef.current?.pull();
  }, [handleClose]);

  const hint = failed
    ? recipientContent.hint.failed
    : phase === "pulling"
      ? recipientContent.hint.pulling
      : phase === "ready"
        ? recipientContent.hint.ready
        : phase === "opening"
          ? recipientContent.hint.opening
          : pullCount > 0
            ? recipientContent.hint.again
            : recipientContent.hint.idle;

  const glyphCount = Math.min(gacha.messageCount, MAX_GLYPHS);

  return (
    <Reveal>
      <main className="bg-stage flex min-h-dvh flex-col px-5 py-6 sm:px-8 sm:py-8">
        {/* Identity, not navigation. Small and out of the way, so the first
            thing actually read is the line below about the gift. Kept quiet
            by size and letter-spacing rather than by low contrast, since it
            is still a link: /40 measured 2.44:1 on the stage band, /65 is
            4.6:1 and looks near-identical at this size. */}
        <Link
          data-reveal
          href="/"
          className="text-ink-solid/65 hover:text-pink-deep font-display focus-visible:outline-blue w-fit text-[11.5px] font-bold tracking-[0.22em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          {content.brand}
        </Link>

        <div className="flex flex-1 flex-col items-center justify-center py-6">
          <p
            data-reveal
            className="text-pink-deep font-display text-[11.5px] font-bold tracking-[0.22em] uppercase"
          >
            {recipientContent.context}
          </p>

          <h1
            data-reveal
            className="text-ink-solid font-display mt-2.5 max-w-[16ch] text-center text-[clamp(1.6rem,4vw,2.4rem)] leading-[1.15] font-extrabold tracking-[-0.015em]"
          >
            {gacha.title}
          </h1>

          {/* What is loaded in the machine. The artwork's upper panel is a
              painted poster rather than a clear globe, so the capsules are
              shown here in the machine's own drawing language instead of
              being pasted over locked artwork. The colours are laid out in
              order on purpose - this is the range of what can come out, not
              a pull, so all four should always be represented. */}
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
              {previewContent.capsulesInside(gacha.messageCount)}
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
        </div>
      </main>

      {message && (
        <MessageReveal
          message={message}
          capsuleColor={capsuleColor}
          labels={recipientContent.reveal}
          onClose={handleClose}
          onPullAgain={handlePullAgain}
        />
      )}
    </Reveal>
  );
}
