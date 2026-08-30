import { content } from "@/lib/content";

const { machine } = content;

/**
 * The artwork is final and is served byte-for-byte as supplied, so it uses a
 * plain <img> rather than next/image: the optimizer would re-encode it, and
 * even a slight shift in its flat background would break the seam against the
 * stage band. The band is --color-stage, sampled from the artwork itself, so
 * the image edges disappear into the page.
 *
 * Sized by BOTH max-width and max-height with width/height left auto: the
 * browser scales the image down to fit whichever constraint is tighter, the
 * same mechanism as object-fit: contain, without cropping or distorting it.
 * On mobile the width clamp is what actually binds (its floor sits well
 * below the height clamp's equivalent width at typical phone heights), so
 * the machine keeps scaling by viewport width as before. On desktop the
 * height clamp binds instead, which is what stops the machine from forcing
 * a full extra scroll on shorter laptop screens (1366x768 and similar).
 */
export function MachineStage() {
  return (
    <div className="bg-stage flex justify-center px-4 py-8 sm:px-6 sm:py-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        data-reveal
        src={machine.src}
        alt={machine.alt}
        width={machine.width}
        height={machine.height}
        fetchPriority="high"
        decoding="async"
        className="h-auto w-auto max-w-[clamp(240px,40vw,480px)] max-h-[clamp(280px,45dvh,600px)]"
      />
    </div>
  );
}
