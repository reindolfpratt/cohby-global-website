import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { CANADA_OPPORTUNITIES } from "@/data/canadaOpportunities";

const ADVANCE_MS = 6000;
const COUNT = CANADA_OPPORTUNITIES.length;

const buttonClass =
  "h-11 w-11 shrink-0 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 active:scale-[0.95] transition-[background-color,color,transform] duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EA7C01]";

/** One Canada 2027 route at a time, along the bottom of the hero. */
const CanadaPathwayBar = () => {
  const prefersReducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const moving = playing && !held && !prefersReducedMotion;

  useEffect(() => {
    if (!moving) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % COUNT), ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [moving, index]);

  const go = (by: number) => {
    setPlaying(false);
    setIndex((i) => (i + by + COUNT) % COUNT);
  };

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label="Canada 2027 opportunities"
      className="relative z-10 border-t border-white/15 bg-[#0B1E36]/70"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div className="container mx-auto px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center gap-x-6 py-5">
          <div className="grid flex-1 min-w-0" aria-live={moving ? "off" : "polite"}>
            {CANADA_OPPORTUNITIES.map((item, i) => (
              <div
                key={item.id}
                aria-hidden={i !== index}
                className={`[grid-area:1/1] grid gap-x-10 gap-y-2 md:grid-cols-[1.15fr_0.95fr_1.3fr] md:items-center transition-[opacity,transform,filter] duration-300 ease-out motion-reduce:transition-none ${
                  i === index ? "" : "opacity-0 translate-y-2 blur-[2px] invisible"
                }`}
              >
                <div>
                  <p className="text-xs font-heading font-semibold uppercase tracking-[0.12em] text-[#FF9A2E]">
                    {item.eyebrow}
                  </p>
                  <h2 className="mt-1 text-lg font-heading font-semibold text-white leading-snug">{item.title}</h2>
                </div>
                <p className="text-2xl font-heading font-bold text-white tracking-tight">{item.metricValue}</p>
                <div className="text-sm leading-snug">
                  <p className="text-white font-medium">{item.metricSub}</p>
                  <p className="text-white/75 mt-0.5">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-1 -ml-3 sm:ml-0 mt-2 sm:mt-0">
            <button type="button" className={buttonClass} aria-label="Previous Canada 2027 opportunity" onClick={() => go(-1)}>
              <ChevronLeft className="w-5 h-5" />
            </button>
            {!prefersReducedMotion && (
              <button
                type="button"
                className={buttonClass}
                aria-label={playing ? "Stop changing automatically" : "Change automatically"}
                onClick={() => setPlaying((p) => !p)}
              >
                {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
            )}
            <button type="button" className={buttonClass} aria-label="Next Canada 2027 opportunity" onClick={() => go(1)}>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CanadaPathwayBar;
