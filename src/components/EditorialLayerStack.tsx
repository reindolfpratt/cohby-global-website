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

interface StackCardData {
  id: string;
  theme: "dark" | "light";
  badge: string;
  title: string;
  stripTitle: string;
  stripLines: [string, string, string];
  summary: string;
  metricValue: string;
  metricLabel: string;
  layerImage?: string;
  layerAlt?: string;
  editorialPhotos?: {
    primary: string;
    secondary: string;
    primaryAlt: string;
    secondaryAlt: string;
  };
}

const STACK_CARDS: StackCardData[] = [
  {
    id: "canada-2027",
    theme: "dark",
    badge: "Canada 2027",
    title: "Rural & Atlantic Pathways",
    stripTitle: "Canada 2027",
    stripLines: ["14 RCIP Towns", "6,000 AIP Seats", "95,000 PNP Places"],
    summary:
      "RCIP becomes permanent Jan 1, 2027 and Atlantic places rise 50%—guided from Ghana with verified settlement-fund and employer strategy.",
    metricValue: "CAD 3,815",
    metricLabel: "Lowest single settlement fund (AIP)",
    layerImage: canadaPathwayLayer,
    layerAlt: "3D architectural globe and compass pathway sculpture",
  },
  {
    id: "global-admissions",
    theme: "light",
    badge: "Admissions",
    title: "Global Partner Universities",
    stripTitle: "Global Campuses",
    stripLines: ["20+ Universities", "6 Destinations", "Tailored Matching"],
    summary:
      "Direct study-abroad admissions across USA, UK, Canada, Austria, Denmark, and Finland aligned with long-term career pathways.",
    metricValue: "20+",
    metricLabel: "Partner institutions worldwide",
    layerImage: globalAdmissionsLayer,
    layerAlt: "3D architectural university colonnade arches sculpture",
  },
  {
    id: "document-readiness",
    theme: "dark",
    badge: "Readiness",
    title: "Credentials & Test Strategy",
    stripTitle: "File Readiness",
    stripLines: ["WES Assessment", "IELTS & PTE Core", "TEF / TCF French"],
    summary:
      "University transcript verification, name-consistency audits, NOC matching, and English or French score targets before you apply.",
    metricValue: "CLB 5–7",
    metricLabel: "Target language benchmarks",
    layerImage: documentReadinessLayer,
    layerAlt: "3D translucent credential folios and academic mortarboard sculpture",
  },
  {
    id: "student-placements",
    theme: "light",
    badge: "Placements",
    title: "End-to-End Student Arrivals",
    stripTitle: "100+ Arrivals",
    stripLines: ["2026–2027 Intake", "Study-to-PR", "Family Guidance"],
    summary:
      "Over 100 successful student placements supported from course selection and statements of purpose through pre-departure readiness.",
    metricValue: "100+",
    metricLabel: "Successful student placements",
    editorialPhotos: {
      primary:
        "https://images.unsplash.com/photo-1503614472-8c93d56e92ce?w=720&q=80",
      secondary:
        "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=600&q=80",
      primaryAlt: "Moraine Lake in Canada",
      secondaryAlt: "London skyline in the United Kingdom",
    },
  },
];

const AUTO_ADVANCE_MS = 5200;

type OrbitRole = "front" | "right" | "back" | "left";

const getOrbitRole = (index: number, activeIndex: number, count: number): OrbitRole => {
  const diff = (index - activeIndex + count) % count;
  if (diff === 0) return "front";
  if (diff === 1) return "right";
  if (diff === count - 1) return "left";
  return "back";
};

const EditorialLayerStack = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const swipeStartX = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [stageReady, setStageReady] = useState(Boolean(prefersReducedMotion));
  const [stageWidth, setStageWidth] = useState(1120);

  const count = STACK_CARDS.length;

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  // Brief settle on mount before opening the circular orbital stage
  useEffect(() => {
    if (prefersReducedMotion) {
      setStageReady(true);
      return;
    }
    const timer = window.setTimeout(() => setStageReady(true), 360);
    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion]);

  // Netflix-style revolving auto-advance (pauses on hover, focus, or reduced motion)
  useEffect(() => {
    if (prefersReducedMotion || isPaused || !stageReady) return;
    const interval = window.setInterval(goNext, AUTO_ADVANCE_MS);
    return () => window.clearInterval(interval);
  }, [prefersReducedMotion, isPaused, stageReady, goNext, activeIndex]);

  // Responsive stage measurements via ResizeObserver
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
    useTransform(pointerNormX, [-0.5, 0.5], [-8, 8]),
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
    setHoveredId(null);
    setIsPaused(false);
  };

  const isCompact = stageWidth < 680;
  const cardW = isCompact
    ? Math.max(270, Math.min(350, stageWidth - 32))
    : Math.max(400, Math.min(540, stageWidth * 0.48));
  const cardH = isCompact ? 345 : 376;

  // Circular horizontal orbit radius bounded strictly inside stageWidth so side cards never clip
  const sideScale = isCompact ? 0.76 : 0.8;
  const maxSafeRadius = Math.max(
    isCompact ? 68 : 160,
    stageWidth / 2 - (cardW * sideScale) / 2 - (isCompact ? 8 : 20)
  );
  const orbitRadiusX = Math.min(cardW * (isCompact ? 0.44 : 0.7), maxSafeRadius);

  // Exposed wing width on side cards so text aligns cleanly into the visible arc
  const exposedWingWidth = Math.max(
    118,
    Math.min(188, Math.round(orbitRadiusX * 0.58))
  );

  const stageHeight = isCompact ? cardH + 56 : cardH + 84;

  return (
    <div
      className="relative w-full mx-auto select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={handlePointerLeave}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className="relative w-full mx-auto"
        style={{
          perspective: "1800px",
          height: `${stageHeight}px`,
        }}
      >
        {/* Subtle elliptical orbital ring grounded in brand palette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 bottom-4 -translate-x-1/2 rounded-full border border-white/10"
          style={{
            width: `${Math.min(stageWidth - 24, orbitRadiusX * 2 + cardW * 0.72)}px`,
            height: isCompact ? "68px" : "96px",
            background:
              "radial-gradient(ellipse at center, rgba(43,97,140,0.22) 0%, rgba(11,30,54,0) 72%)",
          }}
        />

        {/* Scroll + Pointer 3D Pivot Layer */}
        <motion.div
          className="relative w-full h-full flex items-center justify-center pointer-events-none"
          style={{
            transformStyle: "preserve-3d",
            rotateY: prefersReducedMotion ? 0 : pointerRotateY,
            rotateX: prefersReducedMotion ? 0 : combinedRotateX,
            scale: prefersReducedMotion ? 1 : scrollScale,
          }}
        >
          {STACK_CARDS.map((card, idx) => {
            const role = getOrbitRole(idx, activeIndex, count);
            const isFront = role === "front";
            const isLeft = role === "left";
            const isRight = role === "right";
            const isBack = role === "back";
            const isHovered = hoveredId === card.id;
            const isDark = card.theme === "dark";

            let targetX = 0;
            let targetY = 0;
            let targetZ = 140;
            let targetRotateY = 0;
            let targetScale = 1;
            let targetOpacity = 1;
            let zIndex = 30;

            if (!stageReady) {
              targetX = 0;
              targetY = 0;
              targetZ = isFront ? 120 : 20;
              targetRotateY = 0;
              targetScale = isFront ? 0.96 : 0.84;
              targetOpacity = isFront ? 1 : 0;
              zIndex = isFront ? 30 : 10;
            } else if (isFront) {
              targetX = 0;
              targetY = isHovered ? -6 : 0;
              targetZ = isHovered ? 165 : 140;
              targetRotateY = 0;
              targetScale = 1;
              targetOpacity = 1;
              zIndex = 30;
            } else if (isRight) {
              targetX = orbitRadiusX + (isHovered ? 8 : 0);
              targetY = isHovered ? 4 : 14;
              targetZ = isHovered ? -40 : -90;
              targetRotateY = isCompact ? -22 : -30;
              targetScale = isHovered ? sideScale + 0.03 : sideScale;
              targetOpacity = isCompact ? 0.42 : isHovered ? 0.92 : 0.74;
              zIndex = 20;
            } else if (isLeft) {
              targetX = -orbitRadiusX - (isHovered ? 8 : 0);
              targetY = isHovered ? 4 : 14;
              targetZ = isHovered ? -40 : -90;
              targetRotateY = isCompact ? 22 : 30;
              targetScale = isHovered ? sideScale + 0.03 : sideScale;
              targetOpacity = isCompact ? 0.42 : isHovered ? 0.92 : 0.74;
              zIndex = 20;
            } else {
              // Back of the circular orbit
              targetX = 0;
              targetY = -20;
              targetZ = -260;
              targetRotateY = 0;
              targetScale = 0.62;
              targetOpacity = isCompact ? 0 : 0.24;
              zIndex = 10;
            }

            return (
              <motion.button
                key={card.id}
                type="button"
                tabIndex={isBack ? -1 : 0}
                onClick={() => {
                  if (!isBack) setActiveIndex(idx);
                }}
                onMouseEnter={() => {
                  if (!isBack) setHoveredId(card.id);
                }}
                onMouseLeave={() =>
                  setHoveredId((prev) => (prev === card.id ? null : prev))
                }
                aria-label={`${card.badge}: ${card.title}`}
                aria-pressed={isFront}
                aria-hidden={isBack}
                className={`absolute rounded-2xl text-left overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E79E4B] ${
                  isBack ? "pointer-events-none" : "pointer-events-auto cursor-pointer"
                } ${
                  isDark
                    ? "bg-[#0B1E36] text-white border border-white/15 shadow-[0_28px_68px_rgba(6,16,30,0.58)]"
                    : "bg-[#FFFFFF] text-[#18364E] border border-[#E2E8F0] shadow-[0_28px_68px_rgba(11,30,54,0.34)]"
                }`}
                style={{
                  width: `${cardW}px`,
                  height: `${cardH}px`,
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
                        stiffness: 155,
                        damping: 24,
                        mass: 0.95,
                      }
                }
              >
                {/* Top editorial hairline */}
                <div
                  className={`absolute top-0 inset-x-0 h-[1px] ${
                    isDark ? "bg-white/20" : "bg-[#2B618C]/20"
                  }`}
                />

                {isFront ? (
                  /* CENTER SPOTLIGHT CARD */
                  <div className="relative h-full w-full p-6 md:p-7 flex flex-col justify-between">
                    {/* Header row: badge + circular orbit indicator */}
                    <div className="flex items-center justify-between gap-3 relative z-10">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-heading font-semibold tracking-wide border ${
                          isDark
                            ? "border-[#E79E4B]/55 text-[#EDB678] bg-[#102A4C]"
                            : "border-[#2B618C]/25 text-[#2B618C] bg-[#F1F5F9]"
                        }`}
                      >
                        {card.badge}
                      </span>

                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        {STACK_CARDS.map((dotCard, dotIdx) => (
                          <span
                            key={dotCard.id}
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                              dotIdx === idx
                                ? isDark
                                  ? "w-5 bg-[#E79E4B]"
                                  : "w-5 bg-[#2B618C]"
                                : isDark
                                ? "w-1.5 bg-white/25"
                                : "w-1.5 bg-[#18364E]/20"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Middle copy + floating 3D visual layer */}
                    <div className="grid grid-cols-12 items-center gap-4 my-auto relative z-10">
                      <div className="col-span-7 flex flex-col justify-center pr-1">
                        <h3
                          className={`font-heading font-bold text-xl md:text-2xl leading-snug mb-2.5 ${
                            isDark ? "text-white" : "text-[#18364E]"
                          }`}
                        >
                          {card.title}
                        </h3>
                        <p
                          className={`text-xs md:text-sm leading-relaxed ${
                            isDark ? "text-white/75" : "text-[#668299]"
                          }`}
                        >
                          {card.summary}
                        </p>
                      </div>

                      <div className="col-span-5 flex items-center justify-center">
                        {card.layerImage ? (
                          <motion.img
                            src={card.layerImage}
                            alt={card.layerAlt || card.title}
                            className="w-full max-w-[180px] max-h-[180px] object-contain drop-shadow-[0_16px_26px_rgba(11,30,54,0.3)]"
                            animate={
                              prefersReducedMotion ? undefined : { y: [0, -6, 0] }
                            }
                            transition={{
                              duration: 5.5,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                          />
                        ) : card.editorialPhotos ? (
                          <div className="relative w-full h-[168px]">
                            <img
                              src={card.editorialPhotos.primary}
                              alt={card.editorialPhotos.primaryAlt}
                              className="w-[82%] h-[126px] object-cover rounded-xl border border-[#E2E8F0] shadow-md absolute top-0 left-0"
                            />
                            <img
                              src={card.editorialPhotos.secondary}
                              alt={card.editorialPhotos.secondaryAlt}
                              className="w-[62%] h-[88px] object-cover rounded-lg border-2 border-white shadow-lg absolute bottom-0 right-0"
                            />
                          </div>
                        ) : null}
                      </div>
                    </div>

                    {/* Footer metric & highlights */}
                    <div
                      className={`pt-4 border-t flex items-baseline justify-between gap-4 relative z-10 ${
                        isDark ? "border-white/15" : "border-[#E2E8F0]"
                      }`}
                    >
                      <div>
                        <div
                          className={`font-heading font-bold text-xl md:text-2xl tracking-tight ${
                            isDark ? "text-[#E79E4B]" : "text-[#2B618C]"
                          }`}
                        >
                          {card.metricValue}
                        </div>
                        <div
                          className={`text-xs ${
                            isDark ? "text-white/65" : "text-[#668299]"
                          }`}
                        >
                          {card.metricLabel}
                        </div>
                      </div>
                      <div className="flex flex-wrap justify-end gap-1.5 max-w-[56%]">
                        {card.stripLines.slice(0, 2).map((item) => (
                          <span
                            key={item}
                            className={`text-[11px] font-medium px-2.5 py-1 rounded-md border ${
                              isDark
                                ? "border-white/15 bg-white/5 text-white/85"
                                : "border-[#E2E8F0] bg-[#F8FAFC] text-[#18364E]"
                            }`}
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Active spotlight hairline progress bar (resets on each orbit step) */}
                    {!prefersReducedMotion && stageReady && (
                      <div
                        aria-hidden="true"
                        className={`absolute bottom-0 inset-x-0 h-[2px] overflow-hidden ${
                          isDark ? "bg-white/10" : "bg-[#E2E8F0]"
                        }`}
                      >
                        <motion.div
                          key={`${card.id}-${activeIndex}-${isPaused ? "paused" : "run"}`}
                          className={`h-full origin-left ${
                            isDark ? "bg-[#E79E4B]" : "bg-[#2B618C]"
                          }`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: isPaused ? 0 : 1 }}
                          transition={{
                            duration: isPaused ? 0.2 : AUTO_ADVANCE_MS / 1000,
                            ease: "linear",
                          }}
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  /* ORBITING SIDE / BACK CARD: Content aligned to the exposed outer wing */
                  <div
                    className={`relative h-full w-full flex ${
                      isLeft ? "justify-start" : "justify-end"
                    }`}
                  >
                    {/* Softly recessed visual layer tucked toward the center */}
                    <div
                      className={`absolute inset-y-0 flex items-center justify-center opacity-30 pointer-events-none p-6 ${
                        isLeft ? "right-0 left-1/3" : "left-0 right-1/3"
                      }`}
                    >
                      {card.layerImage ? (
                        <img
                          src={card.layerImage}
                          alt=""
                          aria-hidden="true"
                          className="w-40 h-40 object-contain"
                        />
                      ) : card.editorialPhotos ? (
                        <img
                          src={card.editorialPhotos.primary}
                          alt=""
                          aria-hidden="true"
                          className="w-40 h-32 object-cover rounded-xl"
                        />
                      ) : null}
                    </div>

                    {/* Exposed outer wing strip (left-aligned on left card, right-aligned on right card) */}
                    <div
                      className={`relative z-10 h-full py-6 flex flex-col justify-between ${
                        isLeft
                          ? `pl-5 pr-3 items-start text-left ${
                              isDark
                                ? "bg-gradient-to-r from-[#0B1E36] via-[#0B1E36]/95 to-transparent"
                                : "bg-gradient-to-r from-[#FFFFFF] via-[#FFFFFF]/95 to-transparent"
                            }`
                          : `pr-5 pl-3 items-end text-right ${
                              isDark
                                ? "bg-gradient-to-l from-[#0B1E36] via-[#0B1E36]/95 to-transparent"
                                : "bg-gradient-to-l from-[#FFFFFF] via-[#FFFFFF]/95 to-transparent"
                            }`
                      }`}
                      style={{ width: `${exposedWingWidth}px` }}
                    >
                      <div
                        className={`flex flex-col gap-2 w-full ${
                          isLeft ? "items-start" : "items-end"
                        }`}
                      >
                        <span
                          className={`text-[11px] font-heading font-semibold uppercase tracking-wider ${
                            isDark ? "text-[#EDB678]" : "text-[#2B618C]"
                          }`}
                        >
                          {card.badge}
                        </span>
                        <div
                          className={`font-heading font-bold text-base leading-tight ${
                            isDark ? "text-white" : "text-[#18364E]"
                          }`}
                        >
                          {card.stripTitle}
                        </div>
                      </div>

                      <div className="my-auto">
                        <div
                          className={`font-heading font-bold text-lg tracking-tight ${
                            isDark ? "text-[#E79E4B]" : "text-[#2B618C]"
                          }`}
                        >
                          {card.metricValue}
                        </div>
                      </div>

                      <ul
                        className={`w-full space-y-1.5 pt-3 border-t text-[11px] font-medium leading-tight ${
                          isDark
                            ? "border-white/15 text-white/75"
                            : "border-[#E2E8F0] text-[#668299]"
                        }`}
                      >
                        {card.stripLines.map((line) => (
                          <li key={line} className="truncate">
                            {line}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </motion.button>
            );
          })}
        </motion.div>
      </div>

      {/* Minimalist circular orbit controls */}
      <div className="mt-2 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous highlight"
          className="h-9 w-9 rounded-full border border-white/20 bg-[#0B1E36]/60 text-white/80 hover:text-white hover:border-[#E79E4B]/70 hover:bg-[#102A4C] transition-colors flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E79E4B]"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2" role="tablist" aria-label="Featured pathways">
          {STACK_CARDS.map((card, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={card.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={card.badge}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E79E4B] ${
                  isActive
                    ? "w-8 bg-[#E79E4B]"
                    : "w-2 bg-white/30 hover:bg-white/55"
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next highlight"
          className="h-9 w-9 rounded-full border border-white/20 bg-[#0B1E36]/60 text-white/80 hover:text-white hover:border-[#E79E4B]/70 hover:bg-[#102A4C] transition-colors flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E79E4B]"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default EditorialLayerStack;
