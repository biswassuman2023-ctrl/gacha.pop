import { content } from "@/lib/content";

/**
 * Editorial masthead: wordmark and supporting line share one baseline rather
 * than stacking, so the page opens with a rule instead of a centered column.
 */
export function Masthead() {
  return (
    <header className="border-ink/12 flex flex-col gap-1.5 border-b pt-7 pb-4 sm:flex-row sm:items-baseline sm:justify-between sm:pt-10 sm:pb-5">
      <p
        data-reveal
        className="text-pink font-display text-[13px] font-bold tracking-[0.22em] uppercase"
      >
        {content.brand}
      </p>
      <p data-reveal className="text-ink/55 font-body text-[13.5px] sm:text-sm">
        {content.supportingLine}
      </p>
    </header>
  );
}
