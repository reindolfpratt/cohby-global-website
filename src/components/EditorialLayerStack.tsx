import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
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

const EditorialLayerStack = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [fanned, setFanned] = useState(Boolean(prefersReducedMotion));
  const [stageWidth, setStageWidth] = useState(1120);

  // Start flat briefly on mount (~480ms), then smoothly tilt and fan wide
  useEffect(() => {
    if (prefersReducedMotion) {
      setFanned(true);
      return;
    }
    const timer = window.setTimeout(() => setFanned(true), 480);
    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion]);

  // Responsive geometry via ResizeObserver so the stack fills width cleanly without overflow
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

  // Scroll-linked 3D rotation & scale
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "end start"],
  });

  const scrollRotateY = useSpring(
    useTransform(scrollYProgress, [0, 0.5, 1], [-5, 0, 5]),
    { stiffness: 120, damping: 24 }
  );
  const scrollRotateX = useSpring(
    useTransform(scrollYProgress, [0, 0.5, 1], [3, 0, -3]),
    { stiffness: 120, damping: 24 }
  );
  const scrollScale = useSpring(
    useTransform(scrollYProgress, [0, 0.45, 1], [0.96, 1.01, 0.98]),
    { stiffness: 120, damping: 24 }
  );

  // Pointer-tracked spring tilt (zero useState on pointer moves: ±13° Y / ±9° X)
  const pointerNormX = useMotionValue(0);
  const pointerNormY = useMotionValue(0);

  const pointerRotateY = useSpring(
    useTransform(pointerNormX, [-0.5, 0.5], [-13, 13]),
    { stiffness: 150, damping: 22 }
  );
  const pointerRotateX = useSpring(
    useTransform(pointerNormY, [-0.5, 0.5], [9, -9]),
    { stiffness: 150, damping: 22 }
  );

  // Combined 3D tilt (scroll + pointer)
  const combinedRotateY = useTransform(
    [scrollRotateY, pointerRotateY],
    ([sy, py]: number[]) => sy + py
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

  const handlePointerLeave = () => {
    pointerNormX.set(0);
    pointerNormY.set(0);
    setHoveredId(null);
  };

  const count = STACK_CARDS.length;
  const isCompact = stageWidth < 680;
  const cardW = isCompact
    ? Math.max(250, Math.min(340, stageWidth * 0.72))
    : Math.max(360, Math.min(520, stageWidth * 0.45));
  const cardH = isCompact ? 340 : 390;

  // Keep total fanned span comfortably inside stageWidth with safety margin for 3D perspective
  const horizontalMargin = isCompact ? 28 : 56;
  const availableSpread = Math.max(84, stageWidth - cardW - horizontalMargin);
  const stepX = Math.min(isCompact ? 46 : 215, availableSpread / (count - 1));
  const stepY = isCompact ? -12 : -18;
  const stepZ = isCompact ? 34 : 52;

  // Exposed right strip width on back cards (~0.78 of stepX) so zero words clip mid-word
  const stripWidth = Math.max(108, Math.round(stepX * 0.78));
  const totalFanW = cardW + stepX * (count - 1);
  const startLeftOffset = -(totalFanW / 2) + cardW / 2;

  const isAnyHovered = hoveredId !== null;

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full mx-auto select-none"
      style={{
        perspective: "1600px",
        height: isCompact ? `${cardH + 72}px` : `${cardH + 108}px`,
      }}
    >
      {/* Scroll + Pointer 3D Pivot Layer */}
      <motion.div
        className="relative w-full h-full flex items-center justify-center pointer-events-none"
        style={{
          transformStyle: "preserve-3d",
          rotateY: prefersReducedMotion ? 0 : combinedRotateY,
          rotateX: prefersReducedMotion ? 0 : combinedRotateX,
          scale: prefersReducedMotion ? 1 : scrollScale,
        }}
      >
        {/* Base Mount Fan-Out Tilt Layer (starts flat for 480ms, then tilts to 18deg Y / 4deg X) */}
        <motion.div
          className="relative w-full h-full flex items-center justify-center pointer-events-none"
          style={{ transformStyle: "preserve-3d" }}
          initial={false}
          animate={{
            rotateY: fanned ? (isCompact ? 10 : 18) : 0,
            rotateX: fanned ? (isCompact ? 2 : 4) : 0,
          }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.95,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {STACK_CARDS.map((card, idx) => {
            // Circular slot: 0 = front active card, 1..3 = back fanned cards
            const slot = (idx - activeIndex + count) % count;
            const isFront = slot === 0;
            const isHovered = hoveredId === card.id;
            const isDark = card.theme === "dark";

            const extraSpread =
              !prefersReducedMotion && isAnyHovered && fanned ? slot * 10 : 0;
            const targetX = fanned
              ? startLeftOffset + slot * stepX + extraSpread
              : 0;
            const targetY = fanned
              ? slot * stepY + 24 + (isHovered ? -12 : 0)
              : 0;
            // Positive Z values keep every fanned card in front of the z=0 stage plane for reliable mouse hit-testing
            const targetZ = fanned
              ? (count - 1 - slot) * stepZ + 18 + (isHovered ? 32 : 0)
              : (count - 1 - slot) * 6 + 12;

            return (
              <motion.button
                key={card.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                onMouseEnter={() => setHoveredId(card.id)}
                onMouseLeave={() =>
                  setHoveredId((prev) => (prev === card.id ? null : prev))
                }
                aria-label={`${card.badge}: ${card.title}`}
                aria-pressed={isFront}
                className={`pointer-events-auto absolute rounded-2xl text-left overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E79E4B] ${
                  isDark
                    ? "bg-[#0B1E36] text-white border border-white/15 shadow-[0_24px_60px_rgba(6,16,30,0.52)]"
                    : "bg-[#FFFFFF] text-[#18364E] border border-[#E2E8F0] shadow-[0_24px_60px_rgba(11,30,54,0.28)]"
                }`}
                style={{
                  width: `${cardW}px`,
                  height: `${cardH}px`,
                  zIndex: count - slot + (isHovered ? 10 : 0),
                  transformStyle: "preserve-3d",
                  backfaceVisibility: "hidden",
                }}
                initial={false}
                animate={{
                  x: targetX,
                  y: targetY,
                  z: targetZ,
                  scale: isHovered && !isFront ? 1.02 : 1,
                }}
                transition={{
                  type: "spring",
                  stiffness: 190,
                  damping: 25,
                  mass: 0.9,
                }}
              >
                {/* Subtle editorial top hairline accent strictly in brand colors */}
                <div
                  className={`absolute top-0 inset-x-0 h-[1px] ${
                    isDark ? "bg-white/20" : "bg-[#2B618C]/20"
                  }`}
                />

                {isFront ? (
                  /* FRONT CARD: Full spacious editorial showcase */
                  <div className="relative h-full w-full p-6 md:p-7 flex flex-col justify-between">
                    {/* Header row: badge + clean 4-dot progress indicator */}
                    <div className="flex items-center justify-between gap-3 relative z-10">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-heading font-semibold tracking-wide border ${
                          isDark
                            ? "border-[#E79E4B]/50 text-[#EDB678] bg-[#102A4C]"
                            : "border-[#2B618C]/25 text-[#2B618C] bg-[#F1F5F9]"
                        }`}
                      >
                        {card.badge}
                      </span>

                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        {STACK_CARDS.map((dotCard, dotIdx) => {
                          const activeDot = dotIdx === idx;
                          return (
                            <span
                              key={dotCard.id}
                              className={`h-1.5 rounded-full transition-all duration-300 ${
                                activeDot
                                  ? isDark
                                    ? "w-5 bg-[#E79E4B]"
                                    : "w-5 bg-[#2B618C]"
                                  : isDark
                                  ? "w-1.5 bg-white/25"
                                  : "w-1.5 bg-[#18364E]/20"
                              }`}
                            />
                          );
                        })}
                      </div>
                    </div>

                    {/* Middle Visual + Copy split */}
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
                            className="w-full max-w-[175px] max-h-[175px] object-contain drop-shadow-[0_14px_24px_rgba(11,30,54,0.28)]"
                            animate={
                              prefersReducedMotion
                                ? undefined
                                : { y: [0, -6, 0] }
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

                    {/* Footer metric row */}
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
                      <div className="flex flex-wrap justify-end gap-1.5 max-w-[55%]">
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
                  </div>
                ) : (
                  /* BACK CARD: Cleanly readable exposed right strip (width ≈ stepX * 0.78) so zero words clip */
                  <div className="relative h-full w-full flex justify-end">
                    {/* Subtle visual preview tucked on the left side behind the front card */}
                    <div className="absolute inset-y-0 left-0 right-1/3 flex items-center justify-center opacity-20 pointer-events-none p-6">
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

                    {/* Right-aligned exposed editorial strip */}
                    <div
                      className={`relative z-10 h-full py-6 pr-5 pl-3 flex flex-col justify-between items-end text-right ${
                        isDark
                          ? "bg-gradient-to-l from-[#0B1E36] via-[#0B1E36]/95 to-transparent"
                          : "bg-gradient-to-l from-[#FFFFFF] via-[#FFFFFF]/95 to-transparent"
                      }`}
                      style={{ width: `${stripWidth}px` }}
                    >
                      {/* Top badge + dot indicators */}
                      <div className="flex flex-col items-end gap-2.5 w-full">
                        <div className="flex items-center gap-1" aria-hidden="true">
                          {STACK_CARDS.map((dotCard, dotIdx) => (
                            <span
                              key={dotCard.id}
                              className={`h-1.5 rounded-full ${
                                dotIdx === idx
                                  ? isDark
                                    ? "w-4 bg-[#E79E4B]"
                                    : "w-4 bg-[#2B618C]"
                                  : isDark
                                  ? "w-1.5 bg-white/25"
                                  : "w-1.5 bg-[#18364E]/20"
                              }`}
                            />
                          ))}
                        </div>
                        <span
                          className={`text-[11px] font-heading font-semibold uppercase tracking-wider ${
                            isDark ? "text-[#EDB678]" : "text-[#2B618C]"
                          }`}
                        >
                          {card.badge}
                        </span>
                      </div>

                      {/* Middle concise title */}
                      <div className="my-auto w-full">
                        <h3
                          className={`font-heading font-bold text-base leading-tight break-words ${
                            isDark ? "text-white" : "text-[#18364E]"
                          }`}
                        >
                          {card.stripTitle}
                        </h3>
                      </div>

                      {/* Bottom short 3-line stack */}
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
      </motion.div>
    </div>
  );
};

export default EditorialLayerStack;
