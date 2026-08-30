import { Cta } from "@/components/landing/cta";
import { HeroCopy } from "@/components/landing/hero-copy";
import { MachineStage } from "@/components/landing/machine-stage";
import { Masthead } from "@/components/landing/masthead";
import { Reveal } from "@/components/landing/reveal";
import { Steps } from "@/components/landing/steps";

/**
 * Three horizontal grounds: warm white above, the machine's own pale blue
 * across the middle, warmer cream below. The band is what lets the artwork
 * sit on the page as an object instead of as an inserted picture.
 */
export default function LandingPage() {
  return (
    <Reveal>
      <main className="flex min-h-dvh flex-col">
        <div className="mx-auto w-full max-w-[1000px] px-5 sm:px-8">
          <Masthead />
          <HeroCopy />
        </div>

        <MachineStage />

        <section className="bg-page flex-1 pt-12 pb-16 sm:pt-14 sm:pb-20">
          <div className="mx-auto w-full max-w-[1000px] px-5 sm:px-8">
            <Steps />
            <Cta />
          </div>
        </section>
      </main>
    </Reveal>
  );
}
