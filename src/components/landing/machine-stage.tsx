import { content } from "@/lib/content";

const { machine } = content;

/**
 * The artwork is final and is served byte-for-byte as supplied, so it uses a
 * plain <img> rather than next/image: the optimizer would re-encode it, and
 * even a slight shift in its flat background would break the seam against the
 * stage band. The band is --color-stage, sampled from the artwork itself, so
 * the image edges disappear into the page.
 */
export function MachineStage() {
  return (
    <div className="bg-stage flex justify-center px-4 py-10 sm:px-6 sm:py-12">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        data-reveal
        src={machine.src}
        alt={machine.alt}
        width={machine.width}
        height={machine.height}
        fetchPriority="high"
        decoding="async"
        className="h-auto w-[clamp(272px,52vw,620px)] max-w-full"
      />
    </div>
  );
}
