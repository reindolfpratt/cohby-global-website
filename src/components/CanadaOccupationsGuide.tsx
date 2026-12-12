import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BadgeCheck, FileText } from "lucide-react";
import type { PathwayId } from "@/components/CanadaEligibilityChecker";

type ExpressEntryRoute = "education" | "healthcare" | "trades" | "general";

interface Occupation {
  title: string;
  noc: string;
  teer: number;
  /** Pathways (other than Express Entry) that recruit this occupation */
  pathways: PathwayId[];
  /** How this occupation reaches Express Entry, if at all (TEER 0–3 only) */
  expressEntry?: ExpressEntryRoute;
  licence: string;
  ghanaPrep: string;
}

interface Sector {
  id: string;
  label: string;
  summary: string;
  occupations: Occupation[];
}

const SECTORS: Sector[] = [
  {
    id: "education",
    label: "Education",
    summary:
      "IRCC runs dedicated Express Entry Education draws for these 5 occupations, with no Canadian job offer needed. RCIP towns, Atlantic employers and provinces also recruit them. Teaching itself is regulated by each province.",
    occupations: [
      {
        title: "Secondary school teacher",
        noc: "41220",
        teer: 1,
        pathways: ["pnp", "aip", "rcip"],
        expressEntry: "education",
        licence:
          "Provincial teacher certification (e.g., Ontario College of Teachers, BC Teacher Certification Branch, Nova Scotia Teacher Certification). Not needed for the Express Entry invitation; required before you can be hired to teach.",
        ghanaPrep:
          "B.Ed (or degree + PGDE) transcripts sent by your university, NTC licence and letter of good standing, GES appointment and posting letters, SSNIT records.",
      },
      {
        title: "Elementary & kindergarten teacher",
        noc: "41221",
        teer: 1,
        pathways: ["pnp", "aip", "rcip"],
        expressEntry: "education",
        licence:
          "Provincial teacher certification, as for secondary teachers. Some provinces ask for extra coursework (e.g., a provincial curriculum or language course) before full certification.",
        ghanaPrep:
          "Diploma in Basic Education or B.Ed transcripts, NTC licence, GES or private-school letters listing class levels taught, hours and salary.",
      },
      {
        title: "Early childhood educator & assistant",
        noc: "42202",
        teer: 2,
        pathways: ["pnp", "aip", "rcip"],
        expressEntry: "education",
        licence:
          "Provincial ECE certification or registration (e.g., Ontario College of Early Childhood Educators, BC ECE Registry, Alberta ECE certification). Assistant levels usually have lighter requirements.",
        ghanaPrep:
          "Early Childhood Education diploma or degree transcripts, letters showing work with children aged 0–6, duties, hours and pay.",
      },
      {
        title: "Instructor of persons with disabilities",
        noc: "42203",
        teer: 2,
        pathways: ["pnp", "aip", "rcip"],
        expressEntry: "education",
        licence:
          "Usually not licensed; employers often look for special-education training or certification.",
        ghanaPrep:
          "Special education diploma or degree, letters detailing your work with learners with disabilities (e.g., sign language, braille, adapted instruction).",
      },
      {
        title: "Teacher assistant",
        noc: "43100",
        teer: 3,
        pathways: ["pnp", "aip", "rcip"],
        expressEntry: "education",
        licence:
          "Not regulated. Some school boards prefer an Educational Assistant certificate, which can be completed in Canada.",
        ghanaPrep:
          "Letters showing classroom support duties (not lead teaching), hours per week and salary, plus any teaching or childcare certificates.",
      },
    ],
  },
  {
    id: "healthcare",
    label: "Healthcare",
    summary:
      "Healthcare is a long-running Express Entry category and every province recruits health workers. Most clinical roles are regulated, so Canadian licensing is usually the longest step: start it before, not after, your immigration file.",
    occupations: [
      {
        title: "Registered nurse / registered psychiatric nurse",
        noc: "31301",
        teer: 1,
        pathways: ["pnp", "aip", "rcip"],
        expressEntry: "healthcare",
        licence:
          "NNAS application first, then the provincial nursing college (e.g., CNO in Ontario, NSCN in Nova Scotia, BCCNM in BC) and the NCLEX-RN exam.",
        ghanaPrep:
          "Nursing degree or diploma transcripts sent directly by your school, Nursing & Midwifery Council of Ghana licence verification, clinical and employer letters.",
      },
      {
        title: "Licensed / registered practical nurse",
        noc: "32101",
        teer: 2,
        pathways: ["pnp", "aip", "rcip"],
        expressEntry: "healthcare",
        licence:
          "NNAS, then the provincial practical nursing regulator and the REx-PN or provincial practical nurse exam. Some Ghana diploma nurses are first licensed at this level.",
        ghanaPrep:
          "Transcripts sent by your school, NMC Ghana licence verification, employer letters listing patient-care duties and hours.",
      },
      {
        title: "Midwife",
        noc: "31303",
        teer: 1,
        pathways: ["pnp", "aip"],
        expressEntry: "healthcare",
        licence:
          "Regulated separately from nursing by the provincial midwifery college. Internationally educated midwives usually complete an assessment and bridging program.",
        ghanaPrep:
          "Midwifery transcripts, NMC Ghana midwifery licence, records of births attended and employer letters.",
      },
      {
        title: "Nurse aide, orderly & patient service associate (care aide / PSW)",
        noc: "33102",
        teer: 3,
        pathways: ["pnp", "aip", "rcip"],
        expressEntry: "healthcare",
        licence:
          "Not licensed in most provinces. BC requires registration with the BC Care Aide & Community Health Worker Registry, and many employers want a recognised PSW or health care aide certificate.",
        ghanaPrep:
          "Nurse Assistant or caregiving certificate, hospital or care-home letters listing patient-care duties, hours and pay.",
      },
      {
        title: "Home support worker & caregiver",
        noc: "44101",
        teer: 4,
        pathways: ["aip", "rcip", "pnp"],
        licence:
          "Generally not regulated. First aid/CPR and a caregiver certificate strengthen your profile. TEER 4, so not eligible for Express Entry.",
        ghanaPrep:
          "Letters listing personal-care and household support duties, hours and pay, plus any caregiving or first-aid certificates.",
      },
      {
        title: "Medical laboratory technologist",
        noc: "32120",
        teer: 2,
        pathways: ["pnp", "aip"],
        expressEntry: "healthcare",
        licence:
          "CSMLS prior learning assessment and certification exam, then provincial registration where required (e.g., CMLTO in Ontario).",
        ghanaPrep:
          "BSc Medical Laboratory Science transcripts, Allied Health Professions Council (Ghana) registration letter, employer letters.",
      },
      {
        title: "Pharmacist",
        noc: "31120",
        teer: 1,
        pathways: ["pnp", "aip"],
        expressEntry: "healthcare",
        licence:
          "PEBC document evaluation, Evaluating and Qualifying exams, then the provincial pharmacy college.",
        ghanaPrep:
          "BPharm/PharmD transcripts, Pharmacy Council of Ghana letter of good standing, internship and employer letters.",
      },
      {
        title: "Physician (family / general practice)",
        noc: "31102",
        teer: 1,
        pathways: ["pnp", "aip", "rcip"],
        expressEntry: "healthcare",
        licence:
          "Medical Council of Canada credential verification (physiciansapply.ca) and exams, then the provincial college. Many provinces run practice-ready assessment programs.",
        ghanaPrep:
          "MBChB transcripts, Medical and Dental Council of Ghana certificate of good standing, housemanship and employment records.",
      },
      {
        title: "Social worker",
        noc: "41300",
        teer: 1,
        pathways: ["pnp", "aip"],
        expressEntry: "general",
        licence:
          "Regulated by each province (the title 'social worker' is protected). Apply to the provincial social work regulator for assessment.",
        ghanaPrep:
          "BA or MSW transcripts, supervised practice and placement records, employer letters listing casework duties.",
      },
    ],
  },
  {
    id: "trades",
    label: "Skilled Trades",
    summary:
      "Express Entry runs trades category draws, and RCIP towns, Atlantic employers and provinces all recruit tradespeople. Electricians and plumbers are compulsory trades in most provinces: you must be certified (or a registered apprentice) to work.",
    occupations: [
      {
        title: "Electrician (construction)",
        noc: "72200",
        teer: 2,
        pathways: ["pnp", "aip", "rcip"],
        expressEntry: "trades",
        licence:
          "Compulsory trade in most provinces: provincial trade-equivalency assessment, then the Red Seal or provincial certificate of qualification exam (e.g., via Skilled Trades Ontario).",
        ghanaPrep:
          "CTVET/NVTI or technical university certificates, Energy Commission electrical wiring licence if held, letters showing hours by task.",
      },
      {
        title: "Plumber",
        noc: "72300",
        teer: 2,
        pathways: ["pnp", "aip", "rcip"],
        expressEntry: "trades",
        licence:
          "Compulsory trade in most provinces: trade-equivalency assessment, then the Red Seal or provincial exam.",
        ghanaPrep:
          "CTVET/NVTI or technical certificates, employer or contractor letters listing installations and hours.",
      },
      {
        title: "Welder",
        noc: "72106",
        teer: 2,
        pathways: ["pnp", "aip", "rcip"],
        expressEntry: "trades",
        licence:
          "Certification rules vary by province; employers commonly require Canadian Welding Bureau (CWB) welding tickets.",
        ghanaPrep:
          "Welding certificates, letters listing processes (SMAW, MIG, TIG), materials and hours.",
      },
      {
        title: "Carpenter",
        noc: "72310",
        teer: 2,
        pathways: ["pnp", "aip", "rcip"],
        expressEntry: "trades",
        licence:
          "Voluntary in most provinces; Red Seal certification improves hiring and pay.",
        ghanaPrep:
          "Trade certificates, letters and photos of projects, contractor references with hours.",
      },
      {
        title: "Heavy-duty equipment mechanic",
        noc: "72401",
        teer: 2,
        pathways: ["pnp", "aip", "rcip"],
        expressEntry: "trades",
        licence:
          "Certification is required in some provinces; Red Seal trade.",
        ghanaPrep:
          "Technical certificates, letters from mining, construction or haulage employers listing equipment serviced.",
      },
      {
        title: "Automotive service technician",
        noc: "72410",
        teer: 2,
        pathways: ["pnp", "aip", "rcip"],
        expressEntry: "general",
        licence:
          "Compulsory in several provinces (e.g., Ontario, Alberta); Red Seal trade.",
        ghanaPrep:
          "Auto-mechanic certificates, workshop letters with duties and hours, SSNIT or salary records.",
      },
      {
        title: "Construction trades helper & labourer",
        noc: "75110",
        teer: 5,
        pathways: ["rcip", "pnp"],
        licence:
          "Not regulated; site-safety training (e.g., WHMIS) is done in Canada. TEER 5, so not eligible for Express Entry or AIP.",
        ghanaPrep:
          "Contractor letters with site duties, dates and pay; any safety certificates.",
      },
    ],
  },
  {
    id: "food",
    label: "Hospitality & Food",
    summary:
      "Cooks, food service supervisors and food processing workers are recruited heavily by rural towns, Atlantic employers and provincial streams. These jobs are mostly unregulated, so solid proof of paid work is what decides the file.",
    occupations: [
      {
        title: "Cook",
        noc: "63200",
        teer: 3,
        pathways: ["rcip", "aip", "pnp"],
        expressEntry: "general",
        licence:
          "Not regulated; Red Seal cook is voluntary. Food-handler certification is completed in Canada.",
        ghanaPrep:
          "Catering or hospitality certificates, hotel or restaurant letters listing menu-preparation duties, hours and pay.",
      },
      {
        title: "Food service supervisor",
        noc: "62020",
        teer: 2,
        pathways: ["rcip", "aip", "pnp"],
        expressEntry: "general",
        licence: "Not regulated.",
        ghanaPrep:
          "Letters showing supervision of staff, scheduling and stock control, with hours and salary.",
      },
      {
        title: "Food & beverage processing machine operator",
        noc: "94140",
        teer: 4,
        pathways: ["rcip", "aip", "pnp"],
        licence: "Not regulated. TEER 4, so not eligible for Express Entry.",
        ghanaPrep:
          "Factory letters (e.g., cocoa, beverage or food plants) listing machines operated, shifts and pay.",
      },
      {
        title: "Industrial butcher, meat cutter & poultry preparer",
        noc: "94141",
        teer: 4,
        pathways: ["rcip", "aip", "pnp"],
        licence: "Not regulated. TEER 4, so not eligible for Express Entry.",
        ghanaPrep:
          "Processing plant or abattoir letters with duties, hours and pay.",
      },
      {
        title: "Labourer in food & beverage processing",
        noc: "95106",
        teer: 5,
        pathways: ["rcip", "pnp"],
        licence:
          "Not regulated. TEER 5, so not eligible for Express Entry or AIP.",
        ghanaPrep: "Employer letters with duties, shifts and pay records.",
      },
    ],
  },
  {
    id: "agri-transport",
    label: "Agriculture & Transport",
    summary:
      "Rural towns and prairie provinces recruit farm and transport workers through employer-driven streams. Driving jobs depend on getting a Canadian commercial licence, since a Ghana licence cannot simply be exchanged.",
    occupations: [
      {
        title: "Farm supervisor / agricultural service contractor",
        noc: "82030",
        teer: 2,
        pathways: ["rcip", "aip", "pnp"],
        expressEntry: "general",
        licence: "Not regulated.",
        ghanaPrep:
          "Letters from farms or agribusinesses showing supervision, crop or livestock duties, hours and pay.",
      },
      {
        title: "General farm worker",
        noc: "85100",
        teer: 5,
        pathways: ["rcip", "pnp"],
        licence:
          "Not regulated. TEER 5, so not eligible for Express Entry or AIP.",
        ghanaPrep: "Farm employer letters with duties, seasons worked and pay.",
      },
      {
        title: "Transport truck driver",
        noc: "73300",
        teer: 3,
        pathways: ["rcip", "aip", "pnp"],
        expressEntry: "general",
        licence:
          "Provincial commercial licence (Class 1 / AZ) with mandatory entry-level training, taken in Canada.",
        ghanaPrep:
          "DVLA licence history, haulage employer letters listing routes and vehicle types, hours and pay.",
      },
    ],
  },
  {
    id: "professional",
    label: "Tech, Engineering & Business",
    summary:
      "These profiles usually compete in general Express Entry draws and provincial tech or skilled-worker streams. CLB 9+ English (or strong French) and a Master's degree make the biggest difference to your score.",
    occupations: [
      {
        title: "Software engineer / designer",
        noc: "21231",
        teer: 1,
        pathways: ["pnp"],
        expressEntry: "general",
        licence:
          "Not regulated, but the title 'engineer' is protected in some provinces.",
        ghanaPrep:
          "Degree transcripts, letters listing systems built and technologies used, salary records.",
      },
      {
        title: "Software developer / programmer",
        noc: "21232",
        teer: 1,
        pathways: ["pnp"],
        expressEntry: "general",
        licence: "Not regulated.",
        ghanaPrep:
          "Letters with duties and tech stack, contracts, salary or bank records (freelance work needs strong proof).",
      },
      {
        title: "Data scientist",
        noc: "21211",
        teer: 1,
        pathways: ["pnp"],
        expressEntry: "general",
        licence: "Not regulated.",
        ghanaPrep:
          "Degree transcripts, letters listing modelling and analytics duties, salary records.",
      },
      {
        title: "Civil engineer",
        noc: "21300",
        teer: 1,
        pathways: ["pnp", "aip"],
        expressEntry: "general",
        licence:
          "P.Eng licence from the provincial association (e.g., PEO in Ontario, APEGA in Alberta). You can work as an Engineer-in-Training while completing it.",
        ghanaPrep:
          "Engineering transcripts, Ghana Institution of Engineering membership, project and experience records.",
      },
      {
        title: "Accountant / auditor",
        noc: "11100",
        teer: 1,
        pathways: ["pnp", "aip"],
        expressEntry: "general",
        licence:
          "CPA designation required for public accounting and signing audits; many industry roles hire before CPA.",
        ghanaPrep:
          "Degree transcripts, ICAG or ACCA membership evidence, employer letters and salary records.",
      },
    ],
  },
];

const PATHWAY_LABELS: Record<PathwayId, string> = {
  rcip: "RCIP",
  aip: "Atlantic (AIP)",
  pnp: "Provincial Nominee",
  education: "EE Education draws",
  "skilled-ee": "Healthcare & Trades",
  "french-ee": "French speakers",
  "study-pr": "Study-to-PR",
};

const EE_ROUTE_LABELS: Record<ExpressEntryRoute, { label: string; target: PathwayId }> = {
  education: { label: "EE Education draws", target: "education" },
  healthcare: { label: "EE Healthcare category", target: "skilled-ee" },
  trades: { label: "EE Trades category", target: "skilled-ee" },
  general: { label: "Express Entry (general)", target: "skilled-ee" },
};

interface CanadaOccupationsGuideProps {
  onCheckPathway: (id: PathwayId) => void;
}

const CanadaOccupationsGuide = ({ onCheckPathway }: CanadaOccupationsGuideProps) => {
  const prefersReducedMotion = useReducedMotion();
  const [sectorId, setSectorId] = useState(SECTORS[0].id);
  const sector = SECTORS.find((s) => s.id === sectorId) ?? SECTORS[0];
  const totalOccupations = SECTORS.reduce((n, s) => n + s.occupations.length, 0);

  return (
    <div className="mt-14" id="canada-qualifying-professions">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-border">
        <div>
          <h3 className="text-xs font-heading font-semibold uppercase tracking-widest text-muted-foreground">
            Qualifying Professions Explained
          </h3>
          <p className="text-2xl md:text-3xl font-heading font-bold text-foreground tracking-tight mt-2">
            {totalOccupations} in-demand occupations, by NOC code
          </p>
        </div>
        <p className="text-sm text-muted-foreground max-w-xl lg:text-right leading-relaxed">
          For each role: its NOC 2021 code and TEER level, the 2027 pathways
          that recruit it, the Canadian licence you need to work in it, and the
          documents to gather in Ghana.
        </p>
      </div>

      {/* TEER explainer */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-5 border-b border-border text-xs text-muted-foreground">
        <p>
          <strong className="text-foreground font-semibold">TEER 0–1:</strong>{" "}
          management and university-degree jobs. Eligible for Express Entry,
          AIP, PNP and RCIP.
        </p>
        <p>
          <strong className="text-foreground font-semibold">TEER 2–3:</strong>{" "}
          college diploma, apprenticeship or 2+ years of training. Eligible for
          Express Entry, AIP, PNP and RCIP.
        </p>
        <p>
          <strong className="text-foreground font-semibold">TEER 4–5:</strong>{" "}
          secondary school or on-the-job training. Not Express Entry. AIP
          accepts TEER 4; RCIP and PNPs vary by town and province.
        </p>
      </div>

      {/* Sector tabs */}
      <div
        role="tablist"
        aria-label="Occupation sectors"
        className="flex flex-wrap gap-2 pt-6"
      >
        {SECTORS.map((s) => {
          const active = s.id === sectorId;
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSectorId(s.id)}
              className={`px-3.5 py-2 rounded-lg text-sm font-heading font-semibold border transition-colors ${
                active
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-foreground border-border hover:border-primary hover:text-primary"
              }`}
            >
              {s.label}
              <span
                className={`ml-1.5 text-xs ${
                  active ? "text-primary-foreground/75" : "text-muted-foreground"
                }`}
              >
                {s.occupations.length}
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={sector.id}
          role="tabpanel"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-sm text-muted-foreground leading-relaxed mt-5 max-w-3xl">
            {sector.summary}
          </p>

          {/* Column headers (desktop) */}
          <div className="hidden lg:grid grid-cols-12 gap-6 mt-6 pb-2 border-b border-border text-[11px] font-heading font-semibold uppercase tracking-wider text-muted-foreground">
            <div className="col-span-3">Occupation</div>
            <div className="col-span-3">Eligible 2027 pathways</div>
            <div className="col-span-3">Canadian licence / certification</div>
            <div className="col-span-3">Prepare in Ghana</div>
          </div>

          <div className="border-b border-border mt-4 lg:mt-0">
            {sector.occupations.map((occ) => {
              const chips: { key: string; label: string; target: PathwayId }[] = [];
              if (occ.expressEntry) {
                const ee = EE_ROUTE_LABELS[occ.expressEntry];
                chips.push({ key: "ee", label: ee.label, target: ee.target });
              }
              occ.pathways.forEach((p) =>
                chips.push({ key: p, label: PATHWAY_LABELS[p], target: p })
              );

              return (
                <div
                  key={occ.noc}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-6 py-5 border-t border-border first:border-t-0 lg:first:border-t"
                >
                  <div className="lg:col-span-3">
                    <div className="font-heading font-semibold text-foreground leading-snug">
                      {occ.title}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      NOC {occ.noc} · TEER {occ.teer}
                    </div>
                  </div>

                  <div className="lg:col-span-3 flex flex-wrap content-start gap-1.5">
                    {chips.map((chip) => (
                      <button
                        key={chip.key}
                        type="button"
                        onClick={() => onCheckPathway(chip.target)}
                        title={`Check eligibility: ${chip.label}`}
                        className="inline-flex items-center px-2 py-1 rounded-md text-[11px] font-heading font-semibold bg-muted text-foreground border border-border hover:border-[#EA7C01] hover:text-[#EA7C01] transition-colors"
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>

                  <div className="lg:col-span-3 text-xs text-muted-foreground leading-relaxed flex gap-2">
                    <BadgeCheck className="w-4 h-4 text-primary flex-shrink-0 mt-px" />
                    <span>
                      <strong className="lg:hidden text-foreground font-semibold">
                        Canadian licence:{" "}
                      </strong>
                      {occ.licence}
                    </span>
                  </div>

                  <div className="lg:col-span-3 text-xs text-muted-foreground leading-relaxed flex gap-2">
                    <FileText className="w-4 h-4 text-[#EA7C01] flex-shrink-0 mt-px" />
                    <span>
                      <strong className="lg:hidden text-foreground font-semibold">
                        Prepare in Ghana:{" "}
                      </strong>
                      {occ.ghanaPrep}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-4 text-xs text-muted-foreground">
        <p className="max-w-3xl leading-relaxed">
          Every role also needs a WES (or other ECA) report for foreign
          education, an approved language test, police certificates and an
          IRCC medical exam. IRCC refreshes Express Entry category occupation
          lists each year, and RCIP towns and provinces publish their own
          priority lists, so we confirm your exact NOC before you file.
        </p>
        <button
          type="button"
          onClick={() => onCheckPathway(sector.id === "education" ? "education" : "pnp")}
          className="inline-flex items-center gap-1.5 font-heading font-semibold text-[#EA7C01] hover:text-primary transition-colors flex-shrink-0"
        >
          Check my eligibility
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default CanadaOccupationsGuide;
