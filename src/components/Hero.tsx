import { Fragment, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import HeroScene from "./hero/HeroScene";
import CanadaPathwayBar from "./hero/CanadaPathwayBar";

interface HeroProps {
  onOpenForm: () => void;
}

const HEADLINE_TOP_WORDS = ["Your", "Gateway", "to", "Global"];
const FOCUS_WORDS = ["Education", "Pathways", "Admissions", "Relocation"];

const Hero = ({ onOpenForm }: HeroProps) => {
  const prefersReducedMotion = useReducedMotion();
  const [wordIndex, setWordIndex] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const interval = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % FOCUS_WORDS.length);
    }, 2900);
    return () => window.clearInterval(interval);
  }, [prefersReducedMotion]);

  return (
    <section
      id="home"
      className="relative pt-20 overflow-hidden bg-[#0B1E36] bg-[radial-gradient(90%_110%_at_72%_42%,#1F4A78_0%,#133257_38%,#0B1E36_78%)]"
    >
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] items-center lg:min-h-[min(calc(100dvh-13.5rem),46rem)]">
        <div className="pb-9 lg:py-10 text-center lg:text-left relative z-10">
          {/* Clean Plain Editorial Eyebrow */}
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-[#EA7C01] font-heading font-semibold text-xs md:text-sm uppercase tracking-[0.12em] sm:tracking-[0.18em] mb-3 lg:mb-6"
          >
            2026–2027 Intake Open | Canada 2027 Pathways Live
          </motion.p>

          {/* Large Centered Masked Word-by-Word Kinetic Headline + Cycling Italic Word */}
          <h1 className="text-[2.25rem] sm:text-5xl md:text-6xl lg:text-[2.6rem] xl:text-[3.2rem] font-heading font-bold text-white tracking-tight leading-[1.08] mb-4 lg:mb-6">
            <span className="inline-flex flex-wrap items-baseline justify-center lg:justify-start gap-x-[0.28em]">
              {HEADLINE_TOP_WORDS.map((word, idx) => (
                <Fragment key={word}>
                <span className="inline-block overflow-hidden align-bottom py-[0.06em]">
                  <motion.span
                    className="inline-block"
                    initial={
                      prefersReducedMotion
                        ? false
                        : { y: "110%", opacity: 0 }
                    }
                    animate={{ y: "0%", opacity: 1 }}
                    transition={{
                      duration: 0.65,
                      delay: 0.06 + idx * 0.075,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    {word}
                  </motion.span>
                </span>{" "}
                </Fragment>
              ))}
            </span>

            <span className="mt-1.5 flex flex-wrap items-baseline justify-center lg:justify-start gap-x-[0.26em]">
              {/* Smoothly cycling italic focus word strictly in primary white text color */}
              <span className="relative inline-flex justify-center lg:justify-start overflow-hidden align-bottom py-[0.06em] min-w-[5.8ch] lg:min-w-0">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={FOCUS_WORDS[wordIndex]}
                    className="inline-block italic font-medium text-white"
                    initial={
                      prefersReducedMotion
                        ? false
                        : { y: "105%", opacity: 0, filter: "blur(5px)" }
                    }
                    animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
                    exit={
                      prefersReducedMotion
                        ? undefined
                        : { y: "-105%", opacity: 0, filter: "blur(5px)" }
                    }
                    transition={{
                      duration: 0.48,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    {FOCUS_WORDS[wordIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>{" "}

              <span className="inline-block overflow-hidden align-bottom py-[0.06em]">
                <motion.span
                  className="inline-block"
                  initial={
                    prefersReducedMotion ? false : { y: "110%", opacity: 0 }
                  }
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 0.65,
                    delay: 0.38,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  Excellence
                </motion.span>
              </span>
            </span>
          </h1>

          {/* Crisp Subheading */}
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="text-base md:text-lg text-white/80 max-w-xl mx-auto lg:mx-0 mb-6 lg:mb-8 text-pretty leading-relaxed font-normal"
          >
            International study admissions and verified 2027 Canada relocation
            guidance for students and families across USA, UK, Canada, Austria,
            Denmark, and Finland.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 mb-7 lg:mb-9"
          >
            <Button
              onClick={onOpenForm}
              size="lg"
              className="bg-[#EA7C01] hover:bg-[#D16E00] text-white hover:shadow-custom-glow active:scale-[0.97] transition-[background-color,box-shadow,transform] duration-200 font-heading font-semibold text-base px-8 py-6 rounded-xl"
            >
              Register Online
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="bg-white/5 border border-white/30 text-white hover:bg-white/15 hover:text-white active:scale-[0.97] transition-[background-color,transform] duration-200 font-heading font-semibold text-base px-8 py-6 rounded-xl"
            >
              <a href="#canada-pathways">Explore Canada 2027</a>
            </Button>
          </motion.div>

          {/* Clean Hairline Metric Strip */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.48 }}
            className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs md:text-sm text-white/80"
          >
            <span className="flex items-center gap-2">
              <strong className="font-heading font-semibold text-white">20+</strong>
              Partner Universities
            </span>
            <span className="hidden sm:block lg:hidden xl:block h-3.5 w-px bg-white/25" aria-hidden="true" />
            <span className="flex items-center gap-2">
              <strong className="font-heading font-semibold text-white">6</strong>
              Destinations
            </span>
            <span className="hidden sm:block lg:hidden xl:block h-3.5 w-px bg-white/25" aria-hidden="true" />
            <span className="flex items-center gap-2">
              <strong className="font-heading font-semibold text-white">100+</strong>
              Successful Placements
            </span>
          </motion.div>
        </div>

        <HeroScene className="w-full max-w-[18rem] sm:max-w-[26rem] mx-auto order-first lg:order-none lg:max-w-none lg:w-[105%] lg:-ml-[6%] mt-1 -mb-3 lg:my-0" />
        </div>
      </div>

      <CanadaPathwayBar />
    </section>
  );
};

export default Hero;
