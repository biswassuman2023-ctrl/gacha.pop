"use client";

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  type Ref,
} from "react";
import gsap from "gsap";
import { content } from "@/lib/content";
import {
  bakedCapsuleMask,
  crop,
  DELIVERED_CAPSULE,
  DIAL,
  place,
  TRAY,
} from "@/lib/machine";
import { Capsule, type CapsuleColor } from "@/components/preview/capsule";

const { machine } = content;

/**
 * "opening" is the gap between tapping the capsule and the message being in
 * hand - on the recipient route the message is fetched from the server, so
 * that gap is real and nothing must be interactive during it. The preview
 * has its messages locally and passes straight from "ready" to "open", so it
 * simply never uses this state.
 */
export type MachinePhase = "idle" | "pulling" | "ready" | "opening" | "open";

/**
 * The machine as an interactive object. The artwork is the supplied file,
 * untouched; only the knob (a crop of itself, rotated) and a delivered capsule
 * move on top of it.
 *
 * The delivered capsule is drawn rather than cropped, because the preview
 * hands out different colours per pull. It is sized to fully cover the capsule
 * painted into the tray, which cannot be erased without repainting the tray's
 * shading, so the tray always reads as holding exactly one capsule.
 */
const MASK = bakedCapsuleMask();

/** Lets the page drive the machine directly, e.g. from the reveal's actions. */
export type GachaMachineHandle = {
  pull: () => void;
  /** The capsule has been taken out of the tray, leaving it empty again. */
  clearCapsule: () => void;
};

export function GachaMachine({
  ref,
  phase,
  capsuleColor,
  onPullStart,
  onPullEnd,
  onOpenCapsule,
}: {
  ref?: Ref<GachaMachineHandle>;
  phase: MachinePhase;
  capsuleColor: CapsuleColor;
  onPullStart: () => void;
  onPullEnd: () => void;
  onOpenCapsule: () => void;
}) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const dialRef = useRef<HTMLSpanElement>(null);
  const capsuleRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  // Re-entry guard lives in a ref, not in `phase`: a pull triggered straight
  // after closing the reveal would otherwise read a stale "open" phase from
  // this callback's closure and refuse to run.
  const runningRef = useRef(false);

  useEffect(() => {
    return () => {
      tlRef.current?.kill();
    };
  }, []);

  // A settling nudge on arrival, so the machine reads as a physical object
  // sitting in the room rather than a flat image that just appeared.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const body = bodyRef.current;
    if (!body) return;
    const tl = gsap.timeline({ delay: 0.45 });
    tl.to(body, { yPercent: 0.28, duration: 0.1, ease: "power2.out" })
      .to(body, { yPercent: 0, duration: 0.5, ease: "elastic.out(1, 0.45)" });
    return () => {
      tl.kill();
    };
  }, []);

  const pull = useCallback(() => {
    if (runningRef.current) return;

    const dial = dialRef.current;
    const capsule = capsuleRef.current;
    const body = bodyRef.current;
    if (!dial || !capsule || !body) return;

    runningRef.current = true;
    onPullStart();

    const finish = () => {
      runningRef.current = false;
      onPullEnd();
    };

    // Cancel any fade left over from the last capsule being taken, so it
    // cannot keep running and fade out the new one.
    gsap.killTweensOf(capsule);

    // Reduced motion: deliver the capsule immediately, no travel or spin.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(capsule, { yPercent: 0, opacity: 1 });
      finish();
      return;
    }

    // Park the capsule back up the chute before it falls. The tray behind it
    // is empty - the painted capsule is concealed by MASK - so nothing else
    // is ever visible in there while this one travels.
    gsap.set(capsule, { yPercent: -165, opacity: 1 });

    const tl = gsap.timeline({ onComplete: finish });
    tlRef.current = tl;

    tl
      // one full turn of the crank; 360 lands back on the starting pixels
      .to(dial, { rotation: "+=360", duration: 0.62, ease: "power2.inOut" }, 0)
      // the capsule works its way down and drops into the tray
      .to(capsule, { yPercent: 0, duration: 0.34, ease: "power2.in" }, 0.3)
      // it has weight: one real bounce, then a much smaller one
      .to(capsule, { yPercent: -13, duration: 0.15, ease: "power2.out" }, 0.64)
      .to(capsule, { yPercent: 0, duration: 0.17, ease: "power2.in" }, 0.79)
      .to(capsule, { yPercent: -4, duration: 0.1, ease: "power2.out" }, 0.96)
      .to(capsule, { yPercent: 0, duration: 0.12, ease: "power2.in" }, 1.06)
      // the cabinet takes the hit, then goes still
      .to(body, { yPercent: 0.3, duration: 0.07, ease: "power2.out" }, 0.64)
      .to(body, { yPercent: 0, duration: 0.12, ease: "power2.inOut" }, 0.71)
      .to(body, { yPercent: 0.11, duration: 0.07, ease: "power2.out" }, 0.86)
      .to(body, { yPercent: 0, duration: 0.14, ease: "power2.out" }, 0.93);
  }, [onPullStart, onPullEnd]);

  const clearCapsule = useCallback(() => {
    const capsule = capsuleRef.current;
    if (!capsule) return;
    gsap.killTweensOf(capsule);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(capsule, { opacity: 0 });
      return;
    }
    // Reads as the capsule being lifted out of the tray.
    gsap.to(capsule, {
      opacity: 0,
      scale: 0.9,
      duration: 0.22,
      ease: "power2.in",
      onComplete: () => gsap.set(capsule, { scale: 1 }),
    });
  }, []);

  useImperativeHandle(ref, () => ({ pull, clearCapsule }), [pull, clearCapsule]);

  // The dial is live only when the machine is genuinely at rest. Everything
  // else - mid-drop, mid-open, message on screen - locks it, which is what
  // stops a stack of overlapping pulls from repeated clicking.
  const dialDisabled = phase !== "idle";
  // And the capsule is tappable only once it has actually landed.
  const capsuleReady = phase === "ready";

  return (
    <div ref={bodyRef} className="relative w-fit">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={machine.src}
        alt={machine.alt}
        width={machine.width}
        height={machine.height}
        fetchPriority="high"
        decoding="async"
        className="block h-auto max-h-[clamp(300px,58dvh,600px)] w-auto max-w-[clamp(260px,64vw,460px)]"
      />

      {/* Clipped to the tray mouth, so the capsule is out of sight until it
          actually reaches the opening, and so the mask below can never reach
          the pink lip. */}
      <div
        className="pointer-events-none absolute overflow-hidden"
        style={{ ...place(TRAY), borderRadius: "7%" }}
      >
        {/* Conceals the capsule painted into the artwork, so the animated one
            is the only capsule that ever appears. */}
        <div
          aria-hidden
          className="absolute"
          style={{ ...place(MASK.rect, TRAY), background: MASK.background }}
        />
        <div
          ref={capsuleRef}
          className="absolute opacity-0"
          style={place(DELIVERED_CAPSULE, TRAY)}
        >
          <Capsule color={capsuleColor} className="h-full w-full" />
        </div>
      </div>

      {/* Hit target over the delivered capsule. Only interactive once a
          capsule is actually sitting in the tray. */}
      {capsuleReady && (
        <button
          type="button"
          onClick={onOpenCapsule}
          aria-label="Open the capsule"
          className="focus-visible:outline-blue absolute cursor-pointer touch-manipulation rounded-full focus-visible:outline-2 focus-visible:outline-offset-4"
          style={place(DELIVERED_CAPSULE)}
        >
          {/* Light ring, not dark: it sits against the tray's near-black
              interior, so a dark outline would be invisible there. */}
          <span
            aria-hidden
            className="border-surface/70 absolute -inset-1 animate-pulse rounded-full border-2 motion-reduce:animate-none"
          />
        </button>
      )}

      <button
        type="button"
        onClick={pull}
        disabled={dialDisabled}
        aria-label="Turn the dial to pull a capsule"
        className="group focus-visible:outline-blue absolute rounded-full focus-visible:outline-2 focus-visible:outline-offset-[6px] disabled:cursor-default enabled:cursor-pointer enabled:touch-manipulation"
        style={place(DIAL)}
      >
        {/* Hover/press feedback sits on this wrapper so it never fights with
            the rotation GSAP writes onto the inner element. */}
        <span className="block h-full w-full rounded-full transition-transform duration-200 ease-out group-enabled:group-hover:scale-[1.03] group-enabled:group-active:scale-[0.97] motion-reduce:transition-none">
          <span
            ref={dialRef}
            aria-hidden
            className="block h-full w-full rounded-full"
            style={crop(DIAL)}
          />
        </span>
      </button>
    </div>
  );
}
