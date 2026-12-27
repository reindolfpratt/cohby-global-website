import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import canadaPathwayLayer from "@/assets/layers/canada-pathway.png";
import globalAdmissionsLayer from "@/assets/layers/global-admissions.png";
import documentReadinessLayer from "@/assets/layers/document-readiness.png";

interface OrbitDiscData {
  id: string;
  theme: "dark" | "light";
  eyebrow: string;
  title: string;
  metricValue: string;
  metricSub: string;
  detail: string;
  layerImage: string;
  layerAlt: string;
}

const CANADA_OPPORTUNITIES: OrbitDiscData[] = [
  {
    id: "rcip-2027",
    theme: "dark",
    eyebrow: "PERMANENT JAN 2027",
    title: "Rural Community Immigration",
    metricValue: "5,500 Places",
    metricSub: "14 Designated Rural Towns",
    detail: "CLB 4–6 by job level | CAD 10,507 single fund",
    layerImage: canadaPathwayLayer,
    layerAlt: "3D architectural globe and compass pathway sculpture",
  },
  {
    id: "aip-2027",
    theme: "light",
    eyebrow: "LOWEST SETTLEMENT FUNDS",
    title: "Atlantic Immigration",
    metricValue: "6,000 Seats / Yr",
    metricSub: "Up 50% | No LMIA Needed",
    detail: "CAD 3,815 single settlement fund",
    layerImage: globalAdmissionsLayer,
    layerAlt: "3D architectural colonnade arches sculpture",
  },
  {
    id: "pnp-2027",
    theme: "dark",
    eyebrow: "UP FROM 91,500 IN 2026",
    title: "Provincial Nominees",
    metricValue: "95,000 Places",
    metricSub: "+600 Express Entry CRS",
    detail: "Healthcare, skilled trades, education & tech",
    layerImage: documentReadinessLayer,
    layerAlt: "3D translucent credential folios sculpture",
  },
  {
    id: "french-ee-2027",
    theme: "light",
    eyebrow: "NO JOB OFFER REQUIRED",
    title: "French Category Draws",
    metricValue: "12% Target",
    metricSub: "Outside Quebec | CRS 382–435 in 2026",
    detail: "NCLC 5–7 via TEF Canada or TCF Canada",
    layerImage: canadaPathwayLayer,
    layerAlt: "3D architectural globe and compass pathway sculpture",
  },
  {
    id: "study-pr-2027",
    theme: "dark",
    eyebrow: "2026–2027 INTAKE",
    title: "Study-to-PR Pathways",
    metricValue: "20+ Universities",
    metricSub: "Smaller Provinces Focus",
    detail: "Master's & degrees aligned to provincial PR",
    layerImage: globalAdmissionsLayer,
    layerAlt: "3D architectural university colonnade sculpture",
  },
  {
    id: "education-2027",
    theme: "light",
    eyebrow: "EDUCATION CATEGORY",
    title: "Teachers & Educators",
    metricValue: "5 Teaching NOCs",
    metricSub: "No Job Offer Required",
    detail: "K–12 teachers, ECEs & assistants | 12+ mos exp",
    layerImage: documentReadinessLayer,
    layerAlt: "3D translucent credential folios and academic mortarboard sculpture",
  },
  {
    id: "uk-iec-2027",
    theme: "dark",
    eyebrow: "BRITISH CITIZENS 18–35",
    title: "UK Working Holiday",
    metricValue: "Up to 24 Months",
    metricSub: "Open Work Permit | No Job Offer",
    detail: "CAD 2,500 funds | No English test needed",
    layerImage: canadaPathwayLayer,
    layerAlt: "3D architectural globe and compass pathway sculpture",
  },
];

const AUTO_ADVANCE_MS = 3800;

const EditorialLayerStack = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const swipeStartX = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const [step, setStep] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [stageWidth, setStageWidth] = useState(1120);

  const count = CANADA_OPPORTUNITIES.length;
  const activeIndex = ((step % count) + count) % count;

  const goNext = useCallback(() => {
    setStep((prev) => prev + 1);
  }, []);

  const goPrev = useCallback(() => {
    setStep((prev) => prev - 1);
  }, []);

  // Revolve automatically on their own; pause ONLY when user explicitly clicked a circle
  useEffect(() => {
    if (prefersReducedMotion || isLocked) return;
    const timer = window.setInterval(() => {
      setStep((prev) => prev + 1);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isLocked, step]);

  // Clicking outside the carousel releases the click-lock so circles move again
  useEffect(() => {
    if (!isLocked) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsLocked(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isLocked]);

  // Responsive geometry via ResizeObserver
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = () => {
      const next = el.getBoundingClientRect().width;
      if (next > 0) setStageWidth(next);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Scroll-linked subtle 3D elevation & scale
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "end start"],
  });

  const scrollRotateX = useSpring(
    useTransform(scrollYProgress, [0, 0.5, 1], [4, 0, -4]),
    { stiffness: 120, damping: 24 }
  );
  const scrollScale = useSpring(
    useTransform(scrollYProgress, [0, 0.45, 1], [0.96, 1.01, 0.98]),
    { stiffness: 120, damping: 24 }
  );

  // Pointer-tracked spring tilt (zero useState on pointer moves)
  const pointerNormX = useMotionValue(0);
  const pointerNormY = useMotionValue(0);

  const pointerRotateY = useSpring(
    useTransform(pointerNormX, [-0.5, 0.5], [-7, 7]),
    { stiffness: 140, damping: 22 }
  );
  const pointerRotateX = useSpring(
    useTransform(pointerNormY, [-0.5, 0.5], [5, -5]),
    { stiffness: 140, damping: 22 }
  );

  const combinedRotateX = useTransform(
    [scrollRotateX, pointerRotateX],
    ([sx, px]: number[]) => sx + px
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerNormX.set(Math.max(-0.5, Math.min(0.5, nx)));
    pointerNormY.set(Math.max(-0.5, Math.min(0.5, ny)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    swipeStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (swipeStartX.current === null) return;
    const delta = e.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(delta) > 54) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  const handlePointerLeave = () => {
    pointerNormX.set(0);
    pointerNormY.set(0);
    swipeStartX.current = null;
  };

  const handleDiscClick = (idx: number) => {
    if (idx === activeIndex) {
      setIsLocked((prev) => !prev);
      return;
    }

    let diff = (idx - activeIndex + count) % count;
    if (diff > count / 2) diff -= count;
    setStep((prev) => prev + diff);
    setIsLocked(true);
  };

  const isCompact = stageWidth < 680;
  const diameter = isCompact
    ? Math.max(264, Math.min(312, Math.round(stageWidth - 40)))
    : Math.max(324, Math.min(392, Math.round(stageWidth * 0.35)));

  const maxSafeRadiusX = Math.max(
    isCompact ? 90 : 180,
    stageWidth / 2 - diameter * 0.42 - (isCompact ? 8 : 20)
  );
  const orbitRadiusX = Math.min(
    diameter * (isCompact ? 0.56 : 0.98),
    maxSafeRadiusX
  );
  const orbitRadiusZ = isCompact ? 150 : 230;
  const stageHeight = diameter + (isCompact ? 54 : 80);

  const ringRadius = diameter / 2 - 2;
  const ringCircumference = 2 * Math.PI * ringRadius;

  return (
    <div ref={containerRef} className="relative w-full mx-auto select-none">
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        className="relative w-full mx-auto"
        style={{
          perspective: "1800px",
          height: `${stageHeight}px`,
        }}
      >
        {/* Subtle circular orbital floor halo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 bottom-3 -translate-x-1/2 rounded-full border border-white/10"
          style={{
            width: `${Math.min(stageWidth - 16, orbitRadiusX * 2 + diameter * 0.65)}px`,
            height: isCompact ? "64px" : "88px",
            background:
              "radial-gradient(ellipse at center, rgba(43,97,140,0.22) 0%, rgba(11,30,54,0) 72%)",
          }}
        />

        {/* Side orbital arrows (zero dots, zero oval pills) */}
        <button
          type="button"
          onClick={() => {
            setIsLocked(false);
            goPrev();
          }}
          aria-label="Previous Canada 2027 opportunity"
          className="hidden sm:flex absolute left-1 md:left-3 top-1/2 -translate-y-1/2 z-40 h-11 w-11 rounded-full border border-white/20 bg-[#0B1E36]/70 text-white/85 hover:text-white hover:border-[#EA7C01]/70 hover:bg-[#102A4C] transition-colors items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EA7C01]"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => {
            setIsLocked(false);
            goNext();
          }}
          aria-label="Next Canada 2027 opportunity"
          className="hidden sm:flex absolute right-1 md:right-3 top-1/2 -translate-y-1/2 z-40 h-11 w-11 rounded-full border border-white/20 bg-[#0B1E36]/70 text-white/85 hover:text-white hover:border-[#EA7C01]/70 hover:bg-[#102A4C] transition-colors items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EA7C01]"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Scroll + Pointer 3D Orbit Plane */}
        <motion.div
          className="relative w-full h-full flex items-center justify-center pointer-events-none"
          style={{
            transformStyle: "preserve-3d",
            rotateY: prefersReducedMotion ? 0 : pointerRotateY,
            rotateX: prefersReducedMotion ? 0 : combinedRotateX,
            scale: prefersReducedMotion ? 1 : scrollScale,
          }}
        >
          {CANADA_OPPORTUNITIES.map((item, idx) => {
            let relativeSlot = (idx - activeIndex + count) % count;
            if (relativeSlot > count / 2) relativeSlot -= count;

            const angle = (relativeSlot / count) * Math.PI * 2;
            const depthNorm = (Math.cos(angle) + 1) / 2;
            const isFront = relativeSlot === 0;
            const isBackArc = Math.cos(angle) < -0.2;
            const isDark = item.theme === "dark";

            const targetX = Math.sin(angle) * orbitRadiusX;
            const targetZ = Math.cos(angle) * orbitRadiusZ;
            const targetY = (1 - depthNorm) * (isCompact ? 16 : 22);
            const targetRotateY = -Math.sin(angle) * (isCompact ? 20 : 28);
            const targetScale = isFront
              ? 1
              : (isCompact ? 0.58 : 0.64) + depthNorm * 0.26;
            const targetOpacity = isFront
              ? 1
              : isCompact
              ? isBackArc
                ? 0
                : 0.42
              : isBackArc
              ? 0.24
              : 0.78;
            const zIndex = isFront ? 35 : Math.round(depthNorm * 28) + 2;

            return (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => handleDiscClick(idx)}
                aria-label={`${item.title}: ${item.metricValue}`}
                aria-pressed={isFront && isLocked}
                className={`pointer-events-auto absolute rounded-full overflow-hidden cursor-pointer flex flex-col items-center justify-center text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EA7C01] ${
                  isDark
                    ? "bg-[#0B1E36] text-white border border-white/15 shadow-[0_28px_68px_rgba(4,12,24,0.62)]"
                    : "bg-[#FFFFFF] text-[#18364E] border border-[#E2E8F0] shadow-[0_28px_68px_rgba(11,30,54,0.36)]"
                }`}
                style={{
                  width: `${diameter}px`,
                  height: `${diameter}px`,
                  zIndex,
                  transformStyle: "preserve-3d",
                  backfaceVisibility: "hidden",
                }}
                initial={false}
                animate={{
                  x: targetX,
                  y: targetY,
                  z: targetZ,
                  rotateY: targetRotateY,
                  scale: targetScale,
                  opacity: targetOpacity,
                }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : {
                        type: "spring",
                        stiffness: 115,
                        damping: 22,
                        mass: 1,
                      }
                }
              >
                {/* Concentric editorial hairline ring inside the circle */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-3.5 rounded-full border ${
                    isDark ? "border-white/10" : "border-[#2B618C]/15"
                  }`}
                />

                {/* Active circular perimeter progress sweep (holds solid when clicked to stay) */}
                {isFront && (
                  <svg
                    aria-hidden="true"
                    width={diameter}
                    height={diameter}
                    viewBox={`0 0 ${diameter} ${diameter}`}
                    className="pointer-events-none absolute inset-0 -rotate-90"
                  >
                    <circle
                      cx={diameter / 2}
                      cy={diameter / 2}
                      r={ringRadius}
                      fill="none"
                      stroke={
                        isDark
                          ? "rgba(255,255,255,0.12)"
                          : "rgba(43,97,140,0.12)"
                      }
                      strokeWidth="2.5"
                    />
                    {!prefersReducedMotion && (
                      <motion.circle
                        key={`${item.id}-${step}-${isLocked ? "locked" : "auto"}`}
                        cx={diameter / 2}
                        cy={diameter / 2}
                        r={ringRadius}
                        fill="none"
                        stroke={isDark ? "#EA7C01" : "#2B618C"}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeDasharray={ringCircumference}
                        initial={{
                          strokeDashoffset: isLocked ? 0 : ringCircumference,
                        }}
                        animate={{
                          strokeDashoffset: 0,
                        }}
                        transition={{
                          duration: isLocked ? 0.25 : AUTO_ADVANCE_MS / 1000,
                          ease: "linear",
                        }}
                      />
                    )}
                  </svg>
                )}

                {/* Centered circular content */}
                <div className="relative z-10 flex flex-col items-center justify-center px-8 sm:px-10 py-6 max-w-full">
                  <div className="mb-3 flex items-center justify-center">
                    <motion.img
                      src={item.layerImage}
                      alt={item.layerAlt}
                      className="w-20 h-20 sm:w-24 sm:h-24 object-contain drop-shadow-[0_12px_20px_rgba(11,30,54,0.28)]"
                      animate={
                        !prefersReducedMotion && isFront
                          ? { y: [0, -5, 0] }
                          : { y: 0 }
                      }
                      transition={{
                        duration: 5,
                        repeat: isFront ? Infinity : 0,
                        ease: "easeInOut",
                      }}
                    />
                  </div>

                  <span
                    className={`text-[10px] sm:text-[11px] font-heading font-semibold uppercase tracking-[0.18em] mb-1.5 ${
                      isDark ? "text-[#EA7C01]" : "text-[#2B618C]"
                    }`}
                  >
                    {item.eyebrow}
                  </span>

                  <h3
                    className={`font-heading font-bold text-lg sm:text-xl leading-tight mb-2 max-w-[230px] ${
                      isDark ? "text-white" : "text-[#18364E]"
                    }`}
                  >
                    {item.title}
                  </h3>

                  <div
                    className={`font-heading font-bold text-xl sm:text-2xl tracking-tight leading-none mb-1 ${
                      isDark ? "text-[#EA7C01]" : "text-[#2B618C]"
                    }`}
                  >
                    {item.metricValue}
                  </div>

                  <div
                    className={`text-[11px] sm:text-xs font-medium mb-1.5 ${
                      isDark ? "text-white/85" : "text-[#18364E]/80"
                    }`}
                  >
                    {item.metricSub}
                  </div>

                  <p
                    className={`text-[11px] leading-snug max-w-[215px] ${
                      isDark ? "text-white/65" : "text-[#668299]"
                    }`}
                  >
                    {item.detail}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
};

export default EditorialLayerStack;
