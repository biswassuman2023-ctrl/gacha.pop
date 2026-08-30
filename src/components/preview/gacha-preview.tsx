"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { Reveal } from "@/components/landing/reveal";
import { previewContent } from "@/lib/content";
import { pickMessage, type Gacha, type GachaMessage } from "@/lib/gacha";
import {
  Capsule,
  CAPSULE_COLORS,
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

export function GachaPreview({ gacha }: { gacha: Gacha }) {
  const [phase, setPhase] = useState<MachinePhase>("idle");
  const [pullCount, setPullCount] = useState(0);
  const [message, setMessage] = useState<GachaMessage | null>(null);
  const lastMessageId = useRef<string | undefined>(undefined);
  const machineRef = useRef<GachaMachineHandle>(null);

  // Each pull hands out the next colour in the cycle, so consecutive capsules
  // are visibly different objects rather than the same one reappearing.
  const capsuleColor: CapsuleColor =
    CAPSULE_COLORS[pullCount % CAPSULE_COLORS.length];

  const handlePullStart = useCallback(() => setPhase("pulling"), []);

  const handlePullEnd = useCallback(() => setPhase("ready"), []);

  const handleOpenCapsule = useCallback(() => {
    const picked = pickMessage(gacha.messages, lastMessageId.current);
    lastMessageId.current = picked.id;
    setMessage(picked);
    setPhase("open");
  }, [gacha.messages]);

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
  // doubles as "has the recipient been through a full pull yet".
  const hint =
    phase === "pulling"
      ? previewContent.hint.pulling
      : phase === "ready"
        ? previewContent.hint.ready
        : pullCount > 0
          ? previewContent.hint.again
          : previewContent.hint.idle;

  const glyphCount = Math.min(gacha.messages.length, MAX_GLYPHS);

  return (
    <Reveal>
      <main className="bg-stage flex min-h-dvh flex-col px-5 py-6 sm:px-8 sm:py-8">
        <Link
          data-reveal
          href="/create"
          className="text-pink font-display focus-visible:outline-blue inline-flex w-fit items-center gap-1.5 text-[12.5px] font-bold tracking-[0.2em] uppercase focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <span aria-hidden>&larr;</span>
          {previewContent.back}
        </Link>

        <div className="flex flex-1 flex-col items-center justify-center py-6">
          <p
            data-reveal
            className="text-pink font-display text-[11.5px] font-bold tracking-[0.22em] uppercase"
          >
            {previewContent.eyebrow}
          </p>

          <h1
            data-reveal
            className="text-ink font-display mt-2.5 max-w-[16ch] text-center text-[clamp(1.6rem,4vw,2.4rem)] leading-[1.15] font-extrabold tracking-[-0.015em]"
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
            <span className="text-ink/55 font-body text-[13px]">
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
            className="text-ink/60 font-body mt-5 text-center text-[13.5px]"
          >
            {hint}
          </p>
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
