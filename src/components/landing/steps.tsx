import { content } from "@/lib/content";

/**
 * Stacked with the marker beside the text on small screens, recomposed into a
 * three-up row divided by hairlines from md up. The markers echo the outlined
 * buttons on the machine rather than sitting in cards of their own.
 */
export function Steps() {
  return (
    <ol className="mx-auto grid max-w-[880px] gap-x-9 gap-y-6 md:grid-cols-3 md:gap-y-0">
      {content.steps.map((step, index) => (
        <li
          key={step}
          data-reveal
          className="border-ink/12 flex items-start gap-3.5 md:block md:border-l md:pl-6 md:first:border-l-0 md:first:pl-0"
        >
          <span
            aria-hidden
            // Pink, matching the brand mark and CTA - one accent system, not
            // a second coral one. text-ink-solid, not text-ink: this digit
            // sits on the pink fill, which stays the same bright color in
            // dark mode, so the digit must stay dark in both modes too.
            className="bg-pink border-line/70 text-ink-solid font-display flex size-7 shrink-0 items-center justify-center rounded-full border text-[12px] font-bold md:size-[26px]"
          >
            {index + 1}
          </span>
          <p className="text-ink/80 font-body text-[15px] leading-[1.55] md:mt-1 md:text-[15.5px]">
            {step}
          </p>
        </li>
      ))}
    </ol>
  );
}
