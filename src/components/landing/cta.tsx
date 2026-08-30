import Link from "next/link";
import { content } from "@/lib/content";

/**
 * Dark ink on coral rather than white: white on #FF5B4D is 3.06:1 and fails
 * AA at this size, ink is 5.65:1. The hard offset shadow compresses on press
 * so the button feels like the machine's own button.
 *
 * Label uses --color-ink-solid, not --color-ink: the coral fill stays the
 * same bright color in dark mode, so the text on top must stay dark in both
 * modes too, rather than flipping to near-white with the page's text color.
 *
 * prefetch is off until the creator route exists, otherwise Next probes
 * /create on load and the missing route logs a 404.
 */
export function Cta() {
  return (
    <div data-reveal className="mt-8 text-center sm:mt-4">
      <Link
        href={content.cta.href}
        prefetch={false}
        className="border-line bg-coral text-ink-solid font-display focus-visible:outline-blue inline-flex h-[54px] w-full max-w-[260px] items-center justify-center rounded-full border-2 text-[16px] font-bold shadow-[0_3px_0_var(--color-line)] transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[0_5px_0_var(--color-line)] focus-visible:outline-2 focus-visible:outline-offset-[3px] active:translate-y-[2px] active:shadow-[0_1px_0_var(--color-line)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-[0_3px_0_var(--color-line)]"
      >
        {content.cta.label}
      </Link>
    </div>
  );
}
