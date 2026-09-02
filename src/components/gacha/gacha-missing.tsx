import Link from "next/link";
import { Reveal } from "@/components/landing/reveal";
import { recipientContent } from "@/lib/content";

/**
 * Shown when the id in the URL matches no gacha - a mistyped link, or one
 * that was never published.
 *
 * It stays in the product's voice rather than reporting a status code,
 * because the person reading it did nothing wrong: they were sent a link and
 * it did not work. It also never guesses at a different gacha or falls back
 * to sample content - a wrong message here would be worse than none.
 */
export function GachaMissing() {
  return (
    <Reveal>
      <main className="bg-stage flex min-h-dvh flex-col items-center justify-center px-5 py-6 text-center sm:px-8">
        <h1
          data-reveal
          className="text-ink-solid font-display max-w-[16ch] text-[clamp(1.5rem,3.6vw,2.05rem)] leading-[1.2] font-extrabold tracking-[-0.015em]"
        >
          {recipientContent.missing.heading}
        </h1>
        <p
          data-reveal
          className="text-ink-solid/65 font-body mt-3 max-w-[38ch] text-[14.5px] leading-[1.6]"
        >
          {recipientContent.missing.body}
        </p>
        <Link
          data-reveal
          href="/"
          className="border-line bg-pink text-ink-solid font-display focus-visible:outline-blue mt-7 inline-flex h-[52px] items-center justify-center rounded-full border-2 px-8 text-[15px] font-bold shadow-[0_3px_0_var(--color-line)] transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[0_5px_0_var(--color-line)] focus-visible:outline-2 focus-visible:outline-offset-[3px] active:translate-y-[2px] active:shadow-[0_1px_0_var(--color-line)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-[0_2px_0_var(--color-line)]"
        >
          {recipientContent.missing.cta}
        </Link>
      </main>
    </Reveal>
  );
}
