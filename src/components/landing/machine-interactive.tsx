"use client";

import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { content } from "@/lib/content";
import { CAPSULE, crop, DIAL, place, TRAY } from "@/lib/machine";

const { machine } = content;

/**
 * Every moving part below is a crop of the supplied artwork, so what animates
 * is the original painted pixels - nothing is redrawn, recolored or
 * regenerated, and at rest each crop sits precisely on the pixels it came
 * from, which makes the resting machine identical to the untouched image.
 * The measurements live in @/lib/machine so the preview page shares them.
 */

export function MachineInteractive() {
  const bodyRef = useRef<HTMLDivElement>(null);
  const dialRef = useRef<HTMLSpanElement>(null);
  const capsuleRef = useRef<HTMLDivElement>(null);
  const runningRef = useRef(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    return () => {
      tlRef.current?.kill();
    };
  }, []);

  const pull = useCallback(() => {
    const dial = dialRef.current;
    const capsule = capsuleRef.current;
    const body = bodyRef.current;
    if (!dial || !capsule || !body) return;

    // One pull at a time. Extra clicks mid-sequence are ignored rather than
    // queued, so the timeline can never stack or leave state half-applied.
    if (runningRef.current) return;

    // Reduced motion: no spin, no travel. The capsule is already shown in its
    // settled position, so the control stays usable and simply stays put.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(capsule, { yPercent: 0 });
      gsap.set(body, { yPercent: 0 });
      return;
    }

    runningRef.current = true;
    const tl = gsap.timeline({
      onComplete: () => {
        runningRef.current = false;
      },
    });
    tlRef.current = tl;

    tl
      // One turn of the crank. Exactly 360 lands back on the starting pixels,
      // so any hand-drawn wobble in the knob exists only while it is moving.
      .to(dial, { rotation: "+=360", duration: 0.62, ease: "power2.inOut" }, 0)
      // Send the capsule back up the chute while the tray clip hides it. No
      // fade is needed: at rest it sits exactly on the painted capsule, so
      // lifting it away changes nothing on screen.
      .set(capsule, { yPercent: -165 }, 0.18)
      .to(capsule, { yPercent: 0, duration: 0.34, ease: "power2.in" }, 0.3)
      // It has weight: one real bounce, then a much smaller one.
      .to(capsule, { yPercent: -14, duration: 0.15, ease: "power2.out" }, 0.64)
      .to(capsule, { yPercent: 0, duration: 0.17, ease: "power2.in" }, 0.79)
      .to(capsule, { yPercent: -4, duration: 0.1, ease: "power2.out" }, 0.96)
      .to(capsule, { yPercent: 0, duration: 0.12, ease: "power2.in" }, 1.06)
      // The cabinet takes the hit: two small oscillations, then still. Sub-3px
      // at every size, so it reads as weight rather than as a shake.
      .to(body, { yPercent: 0.3, duration: 0.07, ease: "power2.out" }, 0.64)
      .to(body, { yPercent: 0, duration: 0.12, ease: "power2.inOut" }, 0.71)
      .to(body, { yPercent: 0.11, duration: 0.07, ease: "power2.out" }, 0.86)
      .to(body, { yPercent: 0, duration: 0.14, ease: "power2.out" }, 0.93);
  }, []);

  return (
    <div data-reveal className="w-fit">
      <div ref={bodyRef} className="relative w-fit">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={machine.src}
          alt={machine.alt}
          width={machine.width}
          height={machine.height}
          fetchPriority="high"
          decoding="async"
          className="block h-auto max-h-[clamp(280px,45dvh,600px)] w-auto max-w-[clamp(272px,52vw,620px)]"
        />

        {/* Clipped to the tray mouth so the capsule is out of sight until it
            actually arrives at the opening. */}
        <div
          aria-hidden
          className="pointer-events-none absolute overflow-hidden"
          style={{ ...place(TRAY), borderRadius: "7%" }}
        >
          <div
            ref={capsuleRef}
            className="absolute rounded-full"
            style={{ ...place(CAPSULE, TRAY), ...crop(CAPSULE) }}
          />
        </div>

        <button
          type="button"
          onClick={pull}
          aria-label="Turn the gacha dial"
          className="group focus-visible:outline-blue absolute cursor-pointer touch-manipulation rounded-full focus-visible:outline-2 focus-visible:outline-offset-[6px]"
          style={place(DIAL)}
        >
          {/* Hover/press feedback lives on this wrapper so it cannot fight
              with the rotation GSAP writes onto the inner element. */}
          <span className="block h-full w-full rounded-full transition-transform duration-200 ease-out group-hover:scale-[1.03] group-active:scale-[0.97] motion-reduce:transition-none motion-reduce:group-hover:scale-100">
            <span
              ref={dialRef}
              aria-hidden
              className="block h-full w-full rounded-full"
              style={crop(DIAL)}
            />
          </span>
        </button>
      </div>
    </div>
  );
}
