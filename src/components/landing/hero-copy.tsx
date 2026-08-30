import { content } from "@/lib/content";

export function HeroCopy() {
  return (
    <div className="pt-12 pb-11 text-center sm:pt-16 sm:pb-14">
      {/* max-w in em keeps the headline at two lines as the clamp scales it. */}
      <h1
        data-reveal
        className="text-ink font-display mx-auto max-w-[14em] text-[clamp(2rem,5.2vw,3.4rem)] leading-[1.07] font-extrabold tracking-[-0.02em] text-balance"
      >
        {content.headline}
      </h1>
      <p
        data-reveal
        className="text-ink/65 font-body mx-auto mt-5 max-w-[34rem] text-[16px] leading-[1.6] text-balance sm:mt-6 sm:text-[17px]"
      >
        {content.description}
      </p>
    </div>
  );
}
