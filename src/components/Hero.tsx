import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import EditorialLayerStack from "./EditorialLayerStack";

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
      className="relative pt-28 pb-16 md:pt-36 md:pb-24 overflow-x-clip bg-gradient-to-b from-[#0B1E36] via-[#102A4C] to-[#1E3A5F]"
    >
      {/* Subtle architectural brand atmosphere strictly in #2B618C and #E79E4B */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[960px] h-[420px] rounded-full bg-[#2B618C]/25 blur-[120px]" />
        <div className="absolute bottom-12 right-1/4 w-[480px] h-[260px] rounded-full bg-[#E79E4B]/10 blur-[120px]" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-white/15" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Centered Editorial Hero Copy */}
        <div className="max-w-4xl mx-auto text-center">
          {/* Clean Brand Intake Pill */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2.5 bg-[#102A4C]/80 border border-[#E79E4B]/55 px-5 py-2 rounded-full mb-7"
          >
            <span className="h-2 w-2 rounded-full bg-[#E79E4B]" />
            <span className="text-[#EDB678] font-heading font-semibold text-xs md:text-sm tracking-wide">
              2026–2027 Intake Open · Canada 2027 Pathways Live
            </span>
          </motion.div>

          {/* Large Centered Masked Word-by-Word Kinetic Headline + Cycling Italic Word */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-[4.25rem] font-heading font-bold text-white tracking-tight leading-[1.08] mb-6">
            <span className="inline-flex flex-wrap items-baseline justify-center gap-x-[0.28em]">
              {HEADLINE_TOP_WORDS.map((word, idx) => (
                <span
                  key={word}
                  className="inline-block overflow-hidden align-bottom py-[0.06em]"
                >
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
                </span>
              ))}
            </span>

            <span className="mt-1.5 flex flex-wrap items-baseline justify-center gap-x-[0.26em]">
              {/* Smoothly cycling italic focus word strictly in primary white text color */}
              <span className="relative inline-flex justify-center overflow-hidden align-bottom py-[0.06em] min-w-[5.8ch]">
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
              </span>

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
            className="text-base md:text-lg text-white/80 max-w-2xl mx-auto mb-9 leading-relaxed font-normal"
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
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10"
          >
            <Button
              onClick={onOpenForm}
              size="lg"
              className="bg-gradient-cta text-white hover:shadow-custom-glow hover:scale-[1.02] transition-all duration-300 font-heading font-semibold text-base px-8 py-6 rounded-xl"
            >
              Register Online
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="bg-white/5 border border-white/30 text-white hover:bg-white/15 hover:text-white transition-all duration-300 font-heading font-semibold text-base px-8 py-6 rounded-xl"
            >
              <a href="#canada-pathways">Explore Canada 2027</a>
            </Button>
          </motion.div>

          {/* Clean Hairline Metric Strip */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.48 }}
            className="inline-flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs md:text-sm text-white/75 mb-8 md:mb-10"
          >
            <span className="flex items-center gap-2">
              <strong className="font-heading font-semibold text-white">20+</strong>
              Partner Universities
            </span>
            <span className="h-1 w-1 rounded-full bg-[#E79E4B]" aria-hidden="true" />
            <span className="flex items-center gap-2">
              <strong className="font-heading font-semibold text-white">6</strong>
              Destinations
            </span>
            <span className="h-1 w-1 rounded-full bg-[#E79E4B]" aria-hidden="true" />
            <span className="flex items-center gap-2">
              <strong className="font-heading font-semibold text-white">100+</strong>
              Successful Placements
            </span>
          </motion.div>
        </div>

        {/* Dedicated Full-Width 3D Fanned Editorial Card Stage Beneath Hero Copy */}
        <div className="w-full max-w-6xl mx-auto pt-2 md:pt-4">
          <EditorialLayerStack />
        </div>
      </div>
    </section>
  );
};

export default Hero;
