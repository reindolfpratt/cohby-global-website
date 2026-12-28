import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import CanadaEligibilityChecker, {
  type PathwayId,
} from "@/components/CanadaEligibilityChecker";
import Picture3D from "@/components/Picture3D";
import filePicture from "@/assets/home/file.webp";
import { CANADA_GUIDE_PATH, CANADA_HUB } from "@/data/canadaRoutes";
import CanadaOccupationsGuide from "@/components/CanadaOccupationsGuide";

interface PathwayItem {
  id: PathwayId;
  title: string;
  tag: string;
  seats: string;
  language: string;
  fundsSingle: string;
  fundsFamily: string;
  summary: string;
  fitFor: string;
  keyFact: string;
  /** Admissibility, licensing & document requirements beyond the core criteria */
  alsoRequired: string;
}

const PATHWAYS: PathwayItem[] = [
  {
    id: "rcip",
    title: "Rural Community Immigration Program",
    tag: "Permanent Jan 2027",
    seats: "5,500 places (2027) · 14 towns",
    language: "CLB 4–6 by job level",
    fundsSingle: "CAD 10,507",
    fundsFamily: "CAD 19,524",
    summary:
      "14 small towns across Nova Scotia, Ontario, Manitoba, Saskatchewan, Alberta, and BC can recommend foreign workers with a designated employer offer for permanent residence.",
    fitFor:
      "Teachers & early childhood educators, nurses, care aides (NOC 33102/44101), skilled trades, cooks, food processing, and secondary-school-level TEER 4–5 roles.",
    keyFact:
      "Rises from 5,500 places in 2027 to 6,500 by 2029. Watch town job lists opening early 2027.",
    alsoRequired:
      "A community recommendation from the town, a WES/ECA report, police certificates from your home country and every country you lived in 6+ months since age 18, an IRCC medical exam for every family member, and provincial licensing if your job is regulated (nurses, teachers, ECEs, electricians, plumbers).",
  },
  {
    id: "aip",
    title: "Atlantic Immigration Program",
    tag: "Lowest Settlement Funds",
    seats: "6,000 places / yr (up from 4,000)",
    language: "CLB 4–5",
    fundsSingle: "CAD 3,815",
    fundsFamily: "CAD 7,090",
    summary:
      "The most accessible employer-driven route to permanent residence across Nova Scotia, New Brunswick, Prince Edward Island, and Newfoundland & Labrador, with no LMIA needed.",
    fitFor:
      "Registered nurses, care workers, early childhood educators & teachers, construction, manufacturing, and skilled graduates with 1,560+ hours paid work in the last 5 years.",
    keyFact:
      "Requires a full-time offer from a designated Atlantic employer, an online settlement plan, and provincial endorsement.",
    alsoRequired:
      "Provincial endorsement, a WES/ECA report, police certificates, IRCC medicals for all family members, and licensing in your Atlantic province for regulated roles, which most designated employers expect before they hire.",
  },
  {
    id: "pnp",
    title: "Provincial Nominee Programs",
    tag: "95,000 Places a Year",
    seats: "95,000 places / yr from 2027",
    language: "CLB 5–7",
    fundsSingle: "Varies by province",
    fundsFamily: "Waived with valid work permit",
    summary:
      "Each province picks the workers it needs, with healthcare, skilled trades, construction, education, and tech at the front of the queue. Most streams start with a job offer.",
    fitFor:
      "Teachers & early childhood educators, Saskatchewan Health & Tech Talent, New Brunswick recruitment missions, Manitoba Skilled Worker Overseas (with close relative), and Ontario Workforce Priority or Alberta streams with a job offer.",
    keyFact:
      "An Express Entry-aligned provincial nomination adds +600 CRS points, effectively guaranteeing an invitation.",
    alsoRequired:
      "A provincial nomination first, then the federal PR file: police certificates, IRCC medicals, a WES/ECA report, reference letters backed by payslips, pension or tax records, and proof of licensing eligibility for regulated occupations.",
  },
  {
    id: "education",
    title: "Teachers & Educators (Education Draws)",
    tag: "5 Eligible Teaching NOCs",
    seats: "Express Entry · Overseas Eligible",
    language: "CLB 7+",
    fundsSingle: "CAD 15,263",
    fundsFamily: "CAD 28,362",
    summary:
      "Express Entry has an Education category for teachers, early childhood educators, special-needs instructors, and teacher assistants, with no Canadian job offer required. The last education round was in September 2025, so we plan a job-offer route alongside it.",
    fitFor:
      "Secondary teachers (NOC 41220), elementary & kindergarten teachers (41221), early childhood educators (42202), instructors of persons with disabilities (42203), and teacher assistants (43100) with 12+ months paid work in the last 3 years.",
    keyFact:
      "You do not need a Canadian provincial teaching licence to enter Express Entry or receive a PR invitation; provincial teacher certification can be completed separately.",
    alsoRequired:
      "No Canadian teaching licence is needed for the invitation, but you need provincial teacher or ECE certification to be hired. After the invitation: police certificates, IRCC medicals, and school reference letters listing duties, hours and salary. Keep your home teaching licence (for example NTC in Ghana or QTS in the UK) and sealed transcripts ready.",
  },
  {
    id: "skilled-ee",
    title: "Healthcare & Skilled Trades Category Draws",
    tag: "No Job Offer Required",
    seats: "Healthcare & trades priority draws",
    language: "CLB 7 minimum / CLB 9+ competitive",
    fundsSingle: "CAD 15,263",
    fundsFamily: "CAD 28,362",
    summary:
      "Express Entry runs dedicated draws for healthcare and social services workers and skilled trades. 2026 healthcare draws invited 3,500 to 4,000 people each (cut-offs around 467 to 475), and trades draws invited 3,000 to 3,500 (around 476 to 477).",
    fitFor:
      "Nurses, midwives, nursing assistants, pharmacists, lab scientists and doctors, plus electricians, plumbers, welders, carpenters and heavy-duty mechanics with a year of recent paid experience.",
    keyFact:
      "You need at least 12 months of full-time paid work in an eligible job within the last 3 years. Cooks were removed from the trades list in 2026.",
    alsoRequired:
      "IELTS/PTE results (valid 2 years) and an ECA (valid 5 years) to enter the pool, then police certificates and IRCC medicals after your invitation. Nursing, health and trade licences are not needed for the invitation but are required before you work in a regulated job in Canada.",
  },
  {
    id: "french-ee",
    title: "French & Express Entry Category Draws",
    tag: "No Job Offer Required",
    seats: "12% French target outside Quebec",
    language: "NCLC 5–7 / CLB 7",
    fundsSingle: "CAD 15,263",
    fundsFamily: "CAD 28,362",
    summary:
      "Federal Express Entry seats tighten to 100,000/yr from 2027, making French-language draws (2026 cut-offs from 382 to 435) and the Francophone Community Pilot the strongest doors without Canadian experience.",
    fitFor:
      "Applicants ready to sit TEF Canada or TCF Canada at an approved test centre (available in Ghana, the UK and many other countries), in any skilled occupation.",
    keyFact:
      "Even NCLC 5 opens the Francophone Community Pilot; NCLC 7 unlocks high-volume French Express Entry draws.",
    alsoRequired:
      "TEF/TCF or IELTS/PTE results (valid 2 years) and an ECA (valid 5 years) to enter the pool, then police certificates and IRCC medicals after your invitation. Licensing is not needed for the invitation but is required to work in a regulated job.",
  },
  {
    id: "study-pr",
    title: "Study-to-PR in Smaller Provinces",
    tag: "Guided by Cohby Global",
    seats: "Public Universities · Master's & Degrees",
    language: "IELTS Academic per school",
    fundsSingle: "Tuition + provincial living funds",
    fundsFamily: "Spouse work permit with most master's, PhD & some professional degrees",
    summary:
      "With new student permits capped at 150,000/yr from 2027, choosing the right public university in a smaller province directly aligned with post-study provincial PR streams matters more than ever.",
    fitFor:
      "Graduates and families planning a master's or strategic degree with end-to-end admissions, WES/transcript verification, and proof-of-funds planning.",
    keyFact:
      "IRCC PR application fee is CAD 1,590 per adult (CAD 270 per child); biometrics at your nearest VFS Global centre (CAD 85).",
    alsoRequired:
      "A letter of acceptance, a Provincial Attestation Letter for most college and undergraduate programs, an upfront IRCC medical if you live in a designated country such as Ghana (usually not needed from the UK), and proof of funds. Police certificates and medicals are needed again later for PR.",
  },
  {
    id: "uk-iec",
    title: "UK Working Holiday (IEC)",
    tag: "British Citizens 18–35",
    seats: "Open work permit · up to 24 months",
    language: "No English test",
    fundsSingle: "CAD 2,500 (about £1,350)",
    fundsFamily: "Each adult applies separately",
    summary:
      "British citizens aged 18 to 35 can live and work for almost any employer in Canada for up to 2 years through International Experience Canada, with no job offer and no language test.",
    fitFor:
      "UK graduates and young professionals who want Canadian work experience first, then a route to permanent residence through the Canadian Experience Class or a provincial employer stream.",
    keyFact:
      "12 months of skilled Canadian work on this permit can qualify you for Express Entry's Canadian Experience Class before the permit ends.",
    alsoRequired:
      "A British citizen passport valid for the whole stay, health insurance covering your entire stay, a UK police certificate from ACRO, and a return ticket or funds to buy one. A medical exam is only needed for healthcare, childcare or teaching jobs.",
  },
];

const HIGHLIGHTS = [
  { value: "5,500", label: "RCIP permanent places in 2027 (14 towns)" },
  { value: "6,000", label: "Atlantic Immigration seats/yr from 2027" },
  { value: "95,000", label: "Provincial Nominee places/yr from 2027" },
  { value: "CAD 3,815", label: "Lowest single settlement fund (AIP)" },
];

const READINESS_STEPS = [
  {
    title: "NOC & Route Matching",
    detail: "Your duties matched to the right NOC code, then to the pathway, province or school that recruits it.",
  },
  {
    title: "WES & Document Readiness",
    detail: "Transcript workflows, school-certificate checks (e.g. WAEC or UK exam boards), and name-consistency audits across passport and certificates.",
  },
  {
    title: "Test Score Strategy",
    detail: "Targeted planning for IELTS General, CELPIP, PTE Core, or TEF/TCF. English tests are required even for British citizens and English-taught degrees.",
  },
  {
    title: "Proof-of-Funds Planning",
    detail: "Clear CAD budgeting, converted to your local currency, with steady bank-statement timelines.",
  },
  {
    title: "Licensing & Certification",
    detail: "Nursing credential assessment (NNAS or the province's own), provincial teacher and ECE certification, Red Seal trade assessments, P.Eng and other regulators.",
  },
  {
    title: "Proof of Work",
    detail: "NOC-aligned reference letters on letterhead, backed by payslips, pension or tax records (e.g. SSNIT, HMRC/P60) or salary bank statements.",
  },
  {
    title: "Police Clearance",
    detail: "Your home police certificate (e.g. ACRO in the UK, Police CID in Ghana) plus any country lived in 6+ months since age 18, for every adult.",
  },
  {
    title: "Immigration Medicals",
    detail: "IRCC panel physician exam for you, your spouse and children (even if they stay behind), valid 12 months.",
  },
];

const CanadaPathwaysSpotlight = () => {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string>("rcip");
  const [checkerOpen, setCheckerOpen] = useState(false);
  const [checkerPathway, setCheckerPathway] = useState<PathwayId>("rcip");

  const openChecker = (id: PathwayId) => {
    setCheckerPathway(id);
    setCheckerOpen(true);
  };

  return (
    <section
      id="canada-pathways"
      className="py-20 md:py-28 bg-background border-b border-border"
    >
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* Editorial Top Header (Asymmetric 12-Col Split) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end pb-12 border-b border-border">
            <div className="lg:col-span-7">
              <p className="text-[#EA7C01] font-heading font-semibold text-xs uppercase tracking-[0.16em] mb-4">
                Featured Package | Updated December 2026
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold text-foreground tracking-tight leading-[1.12]">
                Moving to Canada:{" "}
                <span className="text-primary">2027 Pathways</span>
              </h2>
            </div>

            <div className="lg:col-span-5 flex flex-col items-start lg:items-end lg:text-right gap-5">
              <p className="text-base text-muted-foreground leading-relaxed">
                Canada is shifting permanent residence seats toward rural towns,
                Atlantic provinces, provincial nominees, teachers & educators, and
                French speakers. British citizens aged 18 to 35 can also start
                with a 2-year working holiday.
                Explore every active route, and prepare your file in the right
                order.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  onClick={() => openChecker("rcip")}
                  size="lg"
                  className="bg-[#EA7C01] hover:bg-[#D16E00] text-white hover:shadow-custom-glow transition-all duration-300 font-heading font-semibold rounded-xl px-6"
                >
                  Check My Canada Eligibility
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-border text-foreground hover:border-primary hover:text-primary rounded-xl font-heading font-medium"
                >
                  <Link to={CANADA_HUB.path}>
                    Compare all routes
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          {/* 4-Column Key 2027 Figures Hairline Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-border">
            {HIGHLIGHTS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: 0.45,
                  delay: i * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`py-6 pr-6 ${
                  i % 2 === 1 ? "pl-6 border-l border-border" : ""
                } ${i >= 2 ? "border-t lg:border-t-0 lg:pl-6 lg:border-l border-border" : ""}`}
              >
                <div className="text-2xl sm:text-3xl font-heading font-bold text-foreground tracking-tight">
                  {stat.value}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground mt-1 leading-snug">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Kinetic Horizontal Rows for the 2027 Pathways */}
          <div className="mt-10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h3 className="text-xs font-heading font-semibold uppercase tracking-widest text-muted-foreground">
                Active 2027 Pathways & Requirements
              </h3>
              <div className="flex items-center gap-4">
                <span className="text-xs text-muted-foreground hidden sm:inline">
                  IRCC 2027–2029 Levels Plan | 380,000 PR / yr
                </span>
                <button
                  type="button"
                  onClick={() => openChecker((expandedId as PathwayId) || "rcip")}
                  className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold text-[#EA7C01] hover:text-primary transition-colors"
                >
                  Run Eligibility Checker
                </button>
              </div>
            </div>

            <div
              className="border-b border-border"
              onMouseLeave={() => setHoveredId(null)}
            >
              {PATHWAYS.map((pathway) => {
                const isHovered = hoveredId === pathway.id;
                const isDimmed = hoveredId !== null && !isHovered;
                const isExpanded = expandedId === pathway.id;

                return (
                  <div
                    key={pathway.id}
                    onMouseEnter={() => setHoveredId(pathway.id)}
                    className={`relative border-t border-border transition-opacity duration-300 ${
                      isDimmed ? "opacity-45" : "opacity-100"
                    }`}
                  >
                    {/* Animated left-to-right top hairline sweep */}
                    <motion.div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[-1px] left-0 right-0 h-[2px] bg-primary origin-left"
                      initial={false}
                      animate={{
                        scaleX: isHovered || isExpanded ? 1 : 0,
                      }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.42,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId((prev) =>
                          prev === pathway.id ? "" : pathway.id
                        )
                      }
                      aria-expanded={isExpanded}
                      className="w-full py-6 md:py-7 text-left grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                    >
                      {/* Kinetic Rolling Italic Title (vertical clip-mask on hover) */}
                      <div className="md:col-span-6">
                        <div className="relative overflow-hidden leading-tight">
                          <motion.span
                            className="block font-heading font-semibold text-xl md:text-2xl text-foreground"
                            animate={{
                              y:
                                !prefersReducedMotion && isHovered
                                  ? "-105%"
                                  : "0%",
                            }}
                            transition={{
                              duration: 0.36,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                          >
                            {pathway.title}
                          </motion.span>
                          {!prefersReducedMotion && (
                            <motion.span
                              aria-hidden="true"
                              className="block absolute inset-0 font-heading italic font-medium text-xl md:text-2xl text-primary"
                              initial={{ y: "105%" }}
                              animate={{
                                y: isHovered ? "0%" : "105%",
                              }}
                              transition={{
                                duration: 0.36,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                            >
                              {pathway.title}
                            </motion.span>
                          )}
                        </div>
                      </div>

                      {/* Allocation & Language */}
                      <div className="md:col-span-4 flex flex-wrap items-center gap-2.5 text-sm">
                        <span className="text-foreground font-medium">
                          {pathway.seats}
                        </span>
                        <span className="text-muted-foreground">·</span>
                        <span className="text-muted-foreground">
                          {pathway.language}
                        </span>
                      </div>

                      {/* Right Tag + Expand Indicator */}
                      <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-3">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-heading font-semibold bg-muted text-foreground border border-border">
                          {pathway.tag}
                        </span>
                        <motion.span
                          animate={{ rotate: isExpanded ? 90 : 0 }}
                          transition={{ duration: 0.25 }}
                          className="text-secondary flex-shrink-0"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </motion.span>
                      </div>
                    </button>

                    {/* Expandable Pathway Breakdown */}
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : { height: 0, opacity: 0 }
                          }
                          animate={{ height: "auto", opacity: 1 }}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { height: 0, opacity: 0 }
                          }
                          transition={{
                            duration: 0.34,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <div className="pb-7 pt-1 grid grid-cols-1 lg:grid-cols-12 gap-6">
                            <div className="lg:col-span-7 space-y-3">
                              <p className="text-sm md:text-base text-foreground/90 leading-relaxed">
                                {pathway.summary}
                              </p>
                              <p className="text-sm text-muted-foreground leading-relaxed">
                                <strong className="text-foreground font-semibold">
                                  Best fit:{" "}
                                </strong>
                                {pathway.fitFor}
                              </p>
                              <p className="text-xs sm:text-sm text-primary font-medium flex items-start gap-2 pt-1">
                                <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0 text-secondary" />
                                <span>{pathway.keyFact}</span>
                              </p>
                              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed flex items-start gap-2">
                                <ShieldCheck className="w-4 h-4 mt-0.5 flex-shrink-0 text-[#EA7C01]" />
                                <span>
                                  <strong className="text-foreground font-semibold">
                                    Also required:{" "}
                                  </strong>
                                  {pathway.alsoRequired}
                                </span>
                              </p>
                              <Link
                                to={CANADA_GUIDE_PATH[pathway.id]}
                                className="inline-block pt-1 text-sm font-heading font-semibold text-primary underline underline-offset-4 decoration-primary/40 hover:decoration-primary"
                              >
                                Read the full guide, with steps and costs
                              </Link>
                            </div>

                            <div className="lg:col-span-5 bg-muted/50 border border-border rounded-xl p-5 flex flex-col justify-between gap-4">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                <div>
                                  <div className="text-muted-foreground uppercase tracking-wider font-semibold mb-1">
                                    Single Settlement Funds
                                  </div>
                                  <div className="font-heading font-semibold text-foreground text-sm">
                                    {pathway.fundsSingle}
                                  </div>
                                </div>
                                <div>
                                  <div className="text-muted-foreground uppercase tracking-wider font-semibold mb-1">
                                    Family of Four
                                  </div>
                                  <div className="font-heading font-semibold text-foreground text-sm">
                                    {pathway.fundsFamily}
                                  </div>
                                </div>
                              </div>
                              <div className="pt-3 border-t border-border flex items-center justify-between gap-3">
                                <span className="text-xs text-muted-foreground">
                                  Min. language:{" "}
                                  <strong className="text-foreground">
                                    {pathway.language}
                                  </strong>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => openChecker(pathway.id)}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EA7C01] hover:bg-[#D16E00] text-white text-xs font-heading font-semibold transition-colors"
                                >
                                  Check my eligibility
                                </button>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Qualifying Professions: NOC, TEER, pathways, licensing */}
          <CanadaOccupationsGuide onCheckPathway={openChecker} />

          {/* File-Readiness Band + Legal Safeguard */}
          <div className="relative mt-12 lg:mt-24 rounded-2xl bg-[#0B1E36] text-white p-7 md:p-9 border border-white/10">
            <Picture3D
              src={filePicture}
              width={680}
              height={614}
              delay={3}
              className="h-auto w-44 mb-5 lg:mb-0 lg:absolute lg:w-64 lg:right-8 lg:-top-16"
            />
            <div className="flex flex-col items-start gap-6 pb-7 border-b border-white/15 lg:pr-80">
              <div>
                <h3 className="font-heading font-bold text-xl md:text-2xl text-white">
                  How Cohby Global Prepares Your Canada File
                </h3>
                <p className="text-sm text-white/75 mt-1.5 max-w-2xl">
                  Beyond the core criteria, IRCC checks admissibility and
                  documents: police certificates, medicals, licensing for
                  regulated jobs, and verifiable work history. We prepare all
                  of it in the right order.
                </p>
              </div>
              <Button
                onClick={() => openChecker("rcip")}
                className="bg-[#EA7C01] hover:bg-[#D16E00] text-white hover:shadow-custom-glow font-heading font-semibold rounded-xl px-6 py-5"
              >
                Start My Action Plan
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-7">
              {READINESS_STEPS.map((step) => (
                <div key={step.title} className="space-y-1.5">
                  <div className="font-heading font-semibold text-sm text-[#EA7C01]">
                    {step.title}
                  </div>
                  <p className="text-xs text-white/75 leading-relaxed">
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-7 pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-white/70">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#EA7C01] flex-shrink-0" />
                <span>
                  Transparent guidance: employers pay LMIA and job-offer costs; it
                  is illegal under Canadian law to charge a worker for a job
                  offer.
                </span>
              </div>
              <span className="text-white/55 flex-shrink-0">
                Biometrics at VFS Global (UK, Ghana & worldwide) · WES verified
              </span>
            </div>
          </div>
        </div>
      </div>

      <CanadaEligibilityChecker
        open={checkerOpen}
        onOpenChange={setCheckerOpen}
        initialPathwayId={checkerPathway}
      />
    </section>
  );
};

export default CanadaPathwaysSpotlight;
