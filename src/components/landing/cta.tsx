import Link from "next/link";
import { content } from "@/lib/content";

/**
 * Dark ink on pink rather than white: white on #F25B87 is 3.17:1 and fails
 * AA at this size, ink is 5.54:1. The hard offset shadow compresses on press
 * so the button feels like the machine's own button.
 *
 * Pink here, not coral: it's the same accent as the PULL & PEEK brand mark
 * and the step-number circles, so the CTA reads as part of one accent
 * system instead of introducing a second, unrelated brand color.
 *
 * Label uses --color-ink-solid, not --color-ink: the pink fill stays the
 * same bright color in dark mode, so the text on top must stay dark in both
 * modes too, rather than flipping to near-white with the page's text color.
 */
export function Cta() {
  return (
    <div data-reveal className="mt-8 text-center sm:mt-4">
      <Link
        href={content.cta.href}
        className="border-line bg-pink text-ink-solid font-display focus-visible:outline-blue inline-flex h-[54px] w-full max-w-[260px] items-center justify-center rounded-full border-2 text-[16px] font-bold shadow-[0_3px_0_var(--color-line)] transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[0_5px_0_var(--color-line)] focus-visible:outline-2 focus-visible:outline-offset-[3px] active:translate-y-[2px] active:shadow-[0_1px_0_var(--color-line)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-[0_3px_0_var(--color-line)]"
      >
        {content.cta.label}
      </Link>
    </div>
  );
}
