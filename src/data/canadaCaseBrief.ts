/**
 * Works out a short, personal prep plan for each checker lead and writes it to
 * the Salesforce Lead: best job, best route, what to raise on the call, what
 * the client must get, what we prepare, a backup, and their exact answers.
 *
 * Facts checked against official sources, December 2026. Review the RULES
 * block whenever Canada changes a figure.
 */
import {
  hasTie,
  isUkCitizen,
  type ApplicantContact,
  type EvaluatedCriterion,
  type PathwayCheckerConfig,
} from "@/data/canadaEligibility";

/* ------------------------------------------------------------------ */
/* RULES: figures that change                                          */
/* ------------------------------------------------------------------ */

const FUNDS = {
  ee: ["15,263", "28,362"],
  rcip: ["10,507", "19,524"],
  aip: ["3,815", "7,090"],
} as const;

/** Lowest recent invitation scores, December 2026. */
const RECENT_CUTOFF = {
  health: { score: 467, text: "2026 health rounds needed 467 to 475" },
  trade: { score: 476, text: "2026 trades rounds needed 476 to 477 (470 to 477 for car, truck and bus mechanics)" },
  // No education round ran in 2026, so never rely on this one alone.
  education: { score: Infinity, text: "there was no education round in 2026" },
  // These groups mix jobs with and without a round, so never rely on one.
  professional: {
    score: Infinity,
    text: "social workers have health rounds (467 to 475 in 2026), civil, mechanical and electrical engineers a science round (547), and accountants none",
  },
  it: { score: Infinity, text: "cybersecurity has a science round (547 in 2026), but software and data jobs have none" },
  // Few general rounds reach people outside Canada, so never rely on one.
  general: { score: Infinity, text: "no priority round covers this job" },
} as const;
const FRENCH_CUTOFF_TEXT = "2026 French rounds needed 382 to 435; the latest was 424";

const BASE_FEES = "About CAD 2,600 to 2,700 per adult, plus any licence and province fees (estimate)";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

type RouteId = "rcip" | "aip" | "pnp" | "ee" | "french" | "study" | "iec";
type EduLevel = "none" | "secondary" | "certificate" | "diploma" | "bachelors" | "two" | "masters" | "phd";

interface Person {
  a: Record<string, string>;
  contact: ApplicantContact;
  config: PathwayCheckerConfig;
  edu: EduLevel;
  /** Minimum full years worked */
  years: number;
  ghana: boolean;
  uk: boolean;
}

interface JobPlan {
  /** The Canadian job to aim for first */
  job: string;
  /** Canadian skill level (TEER); null = depends on the exact job */
  teer: number | null;
  why: string;
  /** `why` argues for an employer or province. Left out when they can go without one. */
  employerLed?: boolean;
  client?: string[];
  we?: string[];
  alert?: string;
  /** A step down from their past work, which Atlantic does not count. */
  atlanticStepDown?: boolean;
  fees?: string;
  draw: keyof typeof RECENT_CUTOFF;
}

const eduFrom = (a: Record<string, string>): EduLevel => {
  if (a.occupation === "nurse") {
    return a.nurse_training === "degree" ? "bachelors" : a.nurse_training === "certificate" ? "certificate" : "diploma";
  }
  if (a.occupation === "teacher") {
    const map: Record<string, EduLevel> = {
      bed: "bachelors", topup: "two", pgde: "two", masters: "masters", diploma: "diploma", untrained: "certificate",
    };
    return map[a.teacher_training] ?? "diploma";
  }
  return (a.qualification as EduLevel) || "none";
};

const YEARS: Record<string, number> = { "6plus": 6, "4to5": 4, "2to3": 2, "1": 1 };

/* ------------------------------------------------------------------ */
/* 1. Which Canadian job should they aim for?                          */
/* ------------------------------------------------------------------ */

const nurseRecords = (p: Person): string[] => [
  "Nursing transcripts, sent straight from the school",
  p.ghana && p.uk
    ? "Licence checks from the Ghana Nursing and Midwifery Council and the UK NMC"
    : p.uk
    ? "Licence check from the UK NMC"
    : p.ghana
    ? "Licence check from the Ghana Nursing and Midwifery Council (GHS 550)"
    : "Licence check from their home nursing council",
];

const NURSE_ASSESSMENT =
  "Nursing assessment: NNAS (CAD 750 plus a report) for Saskatchewan or New Brunswick; Alberta and Manitoba take cheaper reports";
const NURSE_FEES = "CAD 6,000 to 10,900 before our charges (estimate, your nurse guide)";
const NURSE_ENGLISH =
  "Warn them: the licence can need a second English test (IELTS Academic or CELBAN), except in Ontario and Manitoba";

const nursePlan = (p: Person): JobPlan => {
  switch (p.a.nurse_training) {
    case "degree":
      return {
        job: "Registered nurse",
        teer: 1,
        why: "They have the nursing degree that the registered nurse licence is built around.",
        client: nurseRecords(p),
        we: [NURSE_ASSESSMENT, "Registered nurse licence and NCLEX-RN exam (CAD 570 from 1 February 2027; no test centre in Ghana)"],
        alert: NURSE_ENGLISH,
        fees: NURSE_FEES,
        draw: "health",
      };
    case "mental":
      return {
        job: "Registered psychiatric nurse",
        teer: 1,
        why: "Mental health nursing is its own licence in Canada, so aim for BC, Alberta, Saskatchewan or Manitoba.",
        client: nurseRecords(p),
        we: ["NNAS psychiatric nurse assessment (about 12 weeks)", "Application to a western province's psychiatric nursing regulator, then its exam"],
        alert: "Only the four western provinces use this licence. Ask if they also trained in general nursing, which opens the rest of Canada",
        fees: NURSE_FEES,
        draw: "health",
      };
    case "midwife":
      return {
        job: "Nurse or midwife",
        teer: 1,
        why: "Canada licenses midwives separately from nurses. If their training also covers general nursing, nurse jobs open up too.",
        client: nurseRecords(p),
        we: ["Check whether their training also covers general nursing, then pick the nurse or midwife licence"],
        alert: "Do not aim for care aide jobs. Rural Towns and Atlantic do not count midwife experience for them",
        draw: "health",
      };
    case "certificate":
      return {
        job: "Care aide",
        teer: 3,
        why: "A certificate is below practical nurse level, but it is strong for care aide jobs, which need no nursing licence in most provinces.",
        we: ["Care-focused CV that lists daily patient duties"],
        draw: "health",
      };
    default:
      return {
        job: "Practical nurse",
        teer: 2,
        why: "They have a diploma, so practical nurse is the realistic first licence. Registered nurse can come later (Ontario needs a degree for it).",
        client: nurseRecords(p),
        we: [
          `${NURSE_ASSESSMENT}. Ask them to check both nurse levels`,
          "Practical nurse licence and exam: REx-PN in Ontario and BC, CPNRE elsewhere",
        ],
        alert: NURSE_ENGLISH,
        fees: NURSE_FEES,
        draw: "health",
      };
  }
};

const teacherPlan = (p: Person): JobPlan => {
  const training = p.a.teacher_training;
  if (training === "diploma" || training === "untrained") {
    return {
      job: "Early childhood educator",
      teer: 2,
      why:
        training === "diploma"
          ? "A training college diploma alone does not get a Canadian teaching licence, but early childhood jobs do not need a degree. A 1 to 2 year B.Ed top-up opens full teaching later."
          : "Without teacher training they cannot get a teaching licence, so early childhood work is the closest way in. A teaching qualification opens full teaching later.",
      we: ["Early childhood registration in the province that hires them"],
      alert: "Atlantic does not count school teaching for early childhood or assistant jobs. Rural Towns counts it for early childhood educator, not assistant",
      atlanticStepDown: true,
      draw: "education",
    };
  }
  const why: Record<string, string> = {
    topup: "Diploma plus B.Ed top-up can be licensed, and the two qualifications can score extra points.",
    pgde: "A degree plus a teaching qualification can be licensed. Have the transcripts checked first.",
    masters: "Their teaching degrees can be licensed, and a master's scores extra points.",
  };
  return {
    job: "Licensed school teacher",
    teer: 1,
    why: why[training] ?? "A B.Ed can be licensed in Canada.",
    client: [
      p.ghana
        ? "Letter of Professional Standing from the National Teaching Council (Teacher Portal Ghana, up to 30 working days)"
        : p.uk
        ? "Proof of qualified teacher status and good standing"
        : "Teaching licence and letter of good standing",
    ],
    we: ["Teaching licence: Pathways to Teach Canada (CAD 500), or Ontario (CAD 362) or Alberta (CAD 250) directly"],
    fees: "CAD 2,740 to 3,380 before our charges (estimate, your teacher guide)",
    draw: "education",
  };
};

const jobPlan = (p: Person): JobPlan => {
  const title = p.a.job_title?.trim();
  switch (p.a.occupation) {
    case "nurse":
      return nursePlan(p);
    case "teacher":
      return teacherPlan(p);
    case "ece":
      return {
        job: "Early childhood educator or teaching assistant",
        teer: 2,
        why: "Early childhood jobs are on most rural town lists, and Atlantic employers hire for them too.",
        we: ["Early childhood registration in the province that hires them (assistants usually do not need it)"],
        alert: "Atlantic: the offer must match their past level. Educator work does not count for an assistant job there",
        draw: "education",
      };
    case "care":
      return {
        job: "Care aide or home support worker",
        teer: 3,
        why: "The old caregiver programmes are closed, so an approved employer is the way in. No nursing licence is needed in most provinces.",
        employerLed: true,
        client: ["Care training certificate, if they have one"],
        we: ["Care-focused CV that lists daily patient duties"],
        draw: "health",
      };
    case "health_pro":
      return {
        job: title || "Health specialist",
        teer: 1,
        why: "Health jobs are a priority, but most need a Canadian licence that can take a year or more.",
        client: ["Professional licence and letter of good standing"],
        we: ["Find the regulator and exam for their exact job, and set an honest timeline"],
        draw: "health",
      };
    case "trade":
      return {
        job: title || "Skilled tradesperson",
        teer: 2,
        why: "Trades are wanted in Saskatchewan, Alberta and the rural towns, and an employer offer is the quickest way in.",
        employerLed: true,
        client: [
          p.ghana ? "Trade certificates (NVTI, CTVET) and apprenticeship records" : p.uk ? "Trade certificates (NVQ, City & Guilds) and cards" : "Trade certificates and apprenticeship records",
        ],
        we: ["Check if their trade needs a licence in the target province (electricians and plumbers usually do)"],
        draw: "trade",
      };
    case "professional":
      return {
        job: title || "Professional role",
        teer: 1,
        why: "Social workers are in the health rounds. Civil, mechanical and electrical engineers have a science round, but it needed 547 in 2026. For most, a province or employer is the stronger way in.",
        employerLed: true,
        we: ["Check if the title is licensed. Many can start in a junior or support role while licensing"],
        draw: "professional",
      };
    case "it":
      return {
        job: title || "Tech role",
        teer: 1,
        why: "Software and data jobs are not on Canada's current priority list (cybersecurity is, but it needed 547 in 2026), so a province that wants tech workers is the better bet.",
        employerLed: true,
        we: ["CV with projects and tools, aimed at Saskatchewan and Atlantic tech employers"],
        draw: "it",
      };
    case "driver":
      return {
        job: "Truck driver",
        teer: 3,
        why: "Drivers can use employer routes, but no foreign heavy-vehicle licence swaps directly.",
        client: ["Driving record from their licensing office"],
        we: ["Find employers who support the Canadian licence and training"],
        draw: "general",
      };
    case "cook":
      return {
        job: title || "Cook",
        teer: 3,
        why: "Cooks came off the priority list in 2026, so an approved employer is the way in.",
        employerLed: true,
        we: ["CV that shows cooking duties, not only service work"],
        draw: "general",
      };
    case "farm_food":
      return {
        job: title || "Farm or food processing worker",
        teer: 5,
        why: "Rural Towns is the main route that takes entry-level jobs.",
        we: ["Match the offer to the same job they do now. Entry-level offers need matching experience"],
        draw: "general",
      };
    case "lecturer":
      return {
        job: title || "Lecturer or administrator",
        teer: 1,
        why: "University and admin jobs are not in the teacher category, so a province or employer is the way in.",
        employerLed: true,
        draw: "general",
      };
    default:
      return {
        job: title || "To confirm on the call",
        teer: null,
        why: "The exact duties decide which routes are open, so pin those down first.",
        draw: "general",
      };
  }
};

/* ------------------------------------------------------------------ */
/* 2. Points for the direct route (single applicant estimate)          */
/* ------------------------------------------------------------------ */

interface Score {
  /** Out of 67 needed */
  selection: number;
  /** Ranking score */
  crs: number;
  assumed: boolean;
}

const scoreFor = (p: Person, frenchStrong: boolean): Score | null => {
  const { a, edu, years } = p;
  if (years < 1 || ["none", "secondary"].includes(edu)) return null;
  if (a.english === "low" || a.english === "weak") return null;
  const tested = a.english === "clb9" || a.english === "clb7";
  const top = a.english !== "clb7";

  const selectionAge: Record<string, number> = { "18_29": 12, "30_34": 12, "35_39": 10, "40_44": 5, "45plus": 0 };
  const selectionEdu: Record<string, number> = { certificate: 15, diploma: 19, bachelors: 21, two: 22, masters: 23, phd: 25 };
  const selectionWork = years >= 6 ? 15 : years >= 4 ? 13 : years >= 2 ? 11 : 9;
  const relative = ["sibling", "manitoba", "other"].includes(a.family) ? 5 : 0;
  const selection =
    (top ? 24 : 16) + (frenchStrong ? 4 : 0) + selectionEdu[edu] + selectionWork + (selectionAge[a.age] ?? 0) + relative;

  const crsAge: Record<string, number> = { "18_29": 110, "30_34": 94, "35_39": 66, "40_44": 28, "45plus": 0 };
  const crsEdu: Record<string, number> = { certificate: 90, diploma: 98, bachelors: 120, two: 128, masters: 135, phd: 150 };
  const strongEdu = ["two", "masters", "phd"].includes(edu);
  const transfer = Math.min(
    100,
    (strongEdu ? (top ? 50 : 25) : top ? 25 : 13) + (years >= 3 ? (top ? 50 : 25) : top ? 25 : 13)
  );
  const crs =
    (crsAge[a.age] ?? 0) +
    crsEdu[edu] +
    (top ? 124 : 68) +
    transfer +
    (frenchStrong ? 12 + 50 : 0) +
    (a.family === "sibling" ? 15 : 0);

  return { selection, crs: Math.round(crs / 10) * 10, assumed: !tested };
};

/* ------------------------------------------------------------------ */
/* 3. Which route fits?                                                */
/* ------------------------------------------------------------------ */

const OFFER_PROVINCE: Record<string, string> = {
  ontario: "Ontario",
  manitoba: "Manitoba",
  saskatchewan: "Saskatchewan",
  alberta: "Alberta",
  bc: "British Columbia",
};

interface RoutePlan {
  id: RouteId;
  name: string;
  why: string;
}

const provinceRoute = (p: Person, job: JobPlan): RoutePlan => {
  const offered = p.a.job_offer !== "none" ? OFFER_PROVINCE[p.a.offer_where] : undefined;
  if (offered && !(p.a.occupation === "nurse" && offered === "Saskatchewan")) {
    return {
      id: "pnp",
      name: `${offered} nominee programme`,
      why: `Their employer contact is in ${offered}. Check first if the job is in a Rural Towns community, which may be simpler.`,
    };
  }
  if (p.a.nurse_training === "midwife") {
    return {
      id: "pnp",
      name: "Saskatchewan Health Talent Pathway",
      why: "Midwives are on Saskatchewan's health job list. It needs a job offer there, the licence and 1 year of the same work in the last 5 (CAD 500).",
    };
  }
  if (p.a.occupation === "nurse") {
    return {
      id: "pnp",
      name: "Saskatchewan Health Talent Pathway",
      why: "Join Saskatchewan's free healthcare worker pool now. A job offer there plus 1 year of nursing in the last 5 opens the route (CAD 500).",
    };
  }
  if (p.a.occupation === "teacher" && job.teer === 1) {
    return {
      id: "pnp",
      name: "New Brunswick recruitment drive",
      why: "New Brunswick recruits teachers abroad, and there is no education round to wait for.",
    };
  }
  if (p.a.occupation === "trade") {
    return { id: "pnp", name: "Saskatchewan or Alberta nominee programme", why: "Both hire trades. Saskatchewan needs a job offer. Alberta can also invite people with construction experience without one." };
  }
  if (p.a.occupation === "it") {
    return { id: "pnp", name: "Saskatchewan tech stream", why: "That stream is for tech workers with a job offer there." };
  }
  return {
    id: "pnp",
    name: "Provincial nominee programme",
    why: `Pick the province once the job (${job.job}) is confirmed. Most need an offer.`,
  };
};

const RCIP_ROUTE: RoutePlan = {
  id: "rcip",
  name: "Rural Towns (RCIP)",
  why: "One approved employer in any of the 14 towns is enough. New places open from January 2027.",
};
const AIP_ROUTE: RoutePlan = {
  id: "aip",
  name: "Atlantic (AIP)",
  why: "Atlantic asks for the least savings and counts work from the last 5 years.",
};
const STUDY_ROUTE: RoutePlan = {
  id: "study",
  name: "Study in Canada",
  why: "A public school leads to Canadian work experience, then a permanent route.",
};

/** Best employer-led route when points alone will not do it. */
const employerRoute = (p: Person, job: JobPlan): RoutePlan => {
  const { a, config } = p;
  if (["written", "talking"].includes(a.job_offer) && a.offer_where === "atlantic") {
    if (job.atlanticStepDown) {
      return {
        id: "pnp",
        name: "the east coast province's own programme",
        why: "Their employer contact is on the east coast, but the Atlantic route will not count school teaching for this job. Check if the province's own programme will take it.",
      };
    }
    return { ...AIP_ROUTE, why: "Their employer contact is on the east coast. Check the employer is approved." };
  }
  if (a.job_offer === "written" && OFFER_PROVINCE[a.offer_where]) return provinceRoute(p, job);

  const recent = a.recent_work === "now" || a.experience_years === "atlantic_grad";
  // Rural Towns does not count midwife work for care aide jobs, so send midwives to a province that lists them.
  const rcipOpen = recent && a.nurse_training !== "midwife" && !(config.id === "rcip" && a.location === "no");
  const aipOpen = job.teer !== 5 && !job.atlanticStepDown && !(config.id === "aip" && a.location === "no");

  // Only the western provinces license psychiatric nurses.
  if (a.nurse_training === "mental") return provinceRoute(p, job);
  if (config.id === "rcip" && rcipOpen) return RCIP_ROUTE;
  if (config.id === "aip" && aipOpen) return AIP_ROUTE;
  if (job.teer === 5) return RCIP_ROUTE;
  if (a.funds === "no" && aipOpen) return AIP_ROUTE;
  if (!recent && aipOpen) return AIP_ROUTE;

  const licensed = job.teer === 1 || job.job === "Practical nurse" || a.occupation === "trade";
  if (licensed && !(config.id === "pnp" && a.location === "no")) return provinceRoute(p, job);
  return rcipOpen ? RCIP_ROUTE : aipOpen ? AIP_ROUTE : provinceRoute(p, job);
};

interface Plan {
  job: JobPlan;
  route: RoutePlan;
  backup: string;
  score: Score | null;
}

const planFor = (p: Person): Plan => {
  const { a, config, years } = p;
  const job = jobPlan(p);
  const frenchStrong = a.french === "strong";
  const score = scoreFor(p, frenchStrong);
  const employer = employerRoute(p, job);
  const ruralBackup = a.recent_work === "now" && a.location !== "no";
  const alternative = job.atlanticStepDown
    ? employer.id !== "rcip" && ruralBackup
      ? "Rural Towns, with an early childhood educator offer"
      : "Study in Canada, if they can fund it"
    : a.nurse_training === "midwife"
    ? employer.id === "aip"
      ? "Saskatchewan Health Talent Pathway, with a job offer there"
      : "Atlantic, but only with a nurse or midwife job offer"
    : employer.id === "rcip"
      ? job.teer === 5
        ? "Study in Canada, if they can fund it"
        : "Atlantic, with an approved east coast employer"
      : employer.id === "aip"
      ? a.recent_work !== "now"
        ? "Study in Canada, if they can fund it"
        : "Rural Towns, with an approved employer in one of the 14 towns"
      : job.teer === 1 && a.occupation === "nurse"
      ? "Rural Towns or Atlantic. Their experience can also count for a care aide offer while the licence is in progress"
      : a.nurse_training === "diploma"
      ? "Care aide job through Rural Towns or Atlantic while the licence is in progress"
      : "Rural Towns or Atlantic with an approved employer";

  if (config.id === "uk-iec") {
    const closed = a.iec_age !== "18_35" || a.iec_passport === "other_british" || a.iec_history === "twice";
    if (!closed) {
      return {
        job,
        score: null,
        route: {
          id: "iec",
          name: "UK Working Holiday",
          why: "No job offer or English test needed. A year of skilled work there can lead to a permanent route.",
        },
        backup: "Employer route or points route once they have worked in Canada",
      };
    }
    return {
      job,
      score: null,
      route: { ...provinceRoute({ ...p, a: { ...a, job_offer: "none" } }, job), why: "The working holiday is closed to them, so look at worker routes. Ask about age, experience and qualifications." },
      backup: "Study in Canada, if they can fund it",
    };
  }

  if (config.id === "study-pr") {
    if (a.funding === "no_funds") {
      return {
        job,
        score: null,
        route: { ...AIP_ROUTE, why: "No study money yet, and Atlantic asks for the least savings. Ask what work they do and for how long." },
        backup: "Study later, with a scholarship or sponsor",
      };
    }
    return {
      job,
      score: null,
      route: STUDY_ROUTE,
      backup: "A worker route, if they have at least 1 year of paid experience. Ask on the call",
    };
  }

  if (years < 1 && a.experience_years !== "atlantic_grad") {
    return {
      job,
      score: null,
      route: { ...STUDY_ROUTE, why: "Worker routes need at least 1 year of paid full-time work, and they are not there yet." },
      backup: `Finish 1 full year in the job, then ${employer.name}`,
    };
  }

  const skilled = job.teer !== null && job.teer <= 3;
  if (frenchStrong && score && score.selection >= 67 && skilled) {
    return {
      job,
      score,
      route: { id: "french", name: "French speakers (Express Entry)", why: `Strong French is their fastest way in, with no job offer. ${FRENCH_CUTOFF_TEXT}.` },
      backup: `${employer.name}, with a job offer`,
    };
  }

  const cutoff = RECENT_CUTOFF[job.draw];
  if (score && skilled && score.selection >= 67 && score.crs >= cutoff.score && a.recent_work === "now") {
    return {
      job,
      score,
      route: { id: "ee", name: "Express Entry", why: `Their estimated score is in range: ${cutoff.text}.` },
      backup: `${employer.name}, with a job offer`,
    };
  }

  return { job, score, route: employer, backup: alternative };
};

/* ------------------------------------------------------------------ */
/* 4. Numbers, alerts and checklists                                   */
/* ------------------------------------------------------------------ */

const ENGLISH_BY_CLB: Record<number, string> = {
  4: "CLB 4 (IELTS General 4.5)",
  5: "CLB 5 (IELTS General 5.0)",
  6: "CLB 6 (IELTS General 5.5)",
  7: "CLB 7 (IELTS General 6.0 in every part)",
};

const englishTarget = (route: RouteId, teer: number | null, a: Record<string, string>): string => {
  if (route === "iec") return "No test needed";
  if (route === "study") return "The school's own rule, often IELTS Academic 6.5";
  if (route === "ee") return `${ENGLISH_BY_CLB[7]}; aim for 7.0, with 8.0 in listening`;
  if (route === "french") return "French at NCLC 7 in every part, plus an English test for extra points";
  if (route === "rcip") {
    if (teer === null) return "CLB 4 to 6, depending on the job";
    return ENGLISH_BY_CLB[teer <= 1 ? 6 : teer <= 3 ? 5 : 4];
  }
  if (route === "aip") return ENGLISH_BY_CLB[teer === 4 ? 4 : 5];
  if (a.occupation === "teacher" && teer === 1 && a.job_offer === "none") return "CLB 4 is New Brunswick's minimum for priority jobs; aim for CLB 7 (6.0) to keep other routes open";
  if (a.occupation === "nurse" && a.job_offer === "none") return `${ENGLISH_BY_CLB[5]}, or CLB 7 (6.0) to add 600 points in Express Entry`;
  return "CLB 5 to 7, depending on the province";
};

const savingsTarget = (route: RouteId, a: Record<string, string>): string => {
  if (route === "iec") return "CAD 2,500 plus a return ticket";
  if (route === "study") return a.household === "solo" ? "First year of fees plus CAD 23,448" : "First year of fees plus living costs (CAD 23,448 alone, 43,572 for 4)";
  const [single, family] = route === "rcip" ? FUNDS.rcip : route === "aip" ? FUNDS.aip : FUNDS.ee;
  const amount = a.household === "solo" ? `CAD ${single}` : `CAD ${single} alone, CAD ${family} for a family of 4`;
  return route === "pnp" ? `Set by the province. Plan for up to ${amount}` : amount;
};

const feesFor = (route: RouteId, job: JobPlan): string => {
  if (route === "iec") return "CAD 372.75 (permit CAD 287.75, biometrics CAD 85), plus insurance";
  if (route === "study") return "CAD 235 for the visa and biometrics, plus school fees and medical";
  return job.fees ?? BASE_FEES;
};

/** The answers that closed the route. Police and visa problems have their own alert below. */
const missedOn = (rows: EvaluatedCriterion[]): string[] =>
  rows
    .filter((r) => !r.passes && r.id !== "police" && r.id !== "history")
    .map(
      (r) =>
        `Why they did not pass. ${r.criterion}: "${r.answer}"${r.id === "location" ? ". Ask if they would be open to it" : ""}`
    );

/** Pay records come from where they work now, with the other country as a top-up. */
const payRecords = ({ ghana, uk, contact }: Person): string => {
  const livesIn = (contact.residence ?? "").trim().toLowerCase();
  if (livesIn === "united kingdom") {
    return `Employer letters, payslips and P60s${ghana ? ", plus SSNIT records for any work in Ghana" : ""}`;
  }
  if (livesIn === "ghana") {
    return `Employer letters, payslips and SSNIT records${uk ? ", plus P60s for any work in the UK" : ""}`;
  }
  const home = ghana ? ", plus SSNIT records for any work in Ghana" : uk ? ", plus P60s for any work in the UK" : "";
  return `Employer letters, payslips and tax records${home}`;
};

const alertsFor = (p: Person, plan: Plan, missed: string[]): string[] => {
  const { a, config } = p;
  const out: string[] = [];
  const add = (when: boolean, text: string) => when && out.push(text);

  add(a.police === "record", "Police record: get the offence, date and court result. A licensed professional should review it before anything is filed");
  add(a.history === "banned", "Past ban or removal: get the letters and dates. Nothing can be filed until a licensed professional reviews it");
  add(a.history === "refused", "Past refusal or overstay: get every letter. It must be declared on every form");
  add(a.job_offer === "written", "Job offer: check the employer is real and approved, and that nobody is charging for it");
  add(a.work_evidence === "none", "No work proof: this can sink the case. Ask who could write a letter");
  add(a.work_evidence === "partial", `Thin work proof: ask about contracts, ${(p.contact.residence ?? "").trim().toLowerCase() === "ghana" ? "SSNIT" : "pension"} or tax records and salary deposits`);
  add(a.recent_work === "3to5", `Last worked 3 to 5 years ago: too old for Rural Towns${plan.job.atlanticStepDown ? "" : ", still fine for Atlantic"}`);
  add(a.recent_work === "over5", "Last worked over 5 years ago: too old for most employer routes. Ask what they have done since");
  add(a.funds === "no" || a.iec_funds === "no", "Savings: they say the amount would be difficult. Ask what is realistic");
  add(a.funding === "planning", "Study money is only part ready. Agree the gap and a date");
  add(a.english === "weak" || a.study_english === "weak", "English needs work before anything else moves");
  add(["clb9", "clb7", "low"].includes(a.english), "English result: check it is General Training or PTE Core, and under 2 years old");
  add(a.french === "basic", "They have some French. Reaching a strong level would open the quickest route");
  add(a.medical === "condition", "Health condition in the family: get the diagnosis and treatment costs");
  add(a.history === "renew", "Passport: renew before anything is filed");
  add(a.family === "manitoba", "Relative in Manitoba: check its family-linked stream");
  add(a.age === "45plus", "At 45 or older, age gives no points. Stay with employer routes");
  add(a.study_gap === "over5", "Long study gap: collect proof of what they did since");
  add(plan.route.id === "study" && ["bachelors", "diploma"].includes(a.study_level) && a.household !== "solo", "A partner usually cannot get an open work permit at this study level");
  add(["none", "secondary"].includes(p.edu) && config.id !== "study-pr" && config.id !== "uk-iec" && plan.job.teer === 1, "Their education looks low for this job. Check the certificate");
  const jobAlert =
    plan.route.id === "study"
      ? undefined
      : plan.job.alert ??
        (plan.route.id === "aip" && a.occupation !== "nurse"
          ? "Atlantic: the job offer cannot be a step down from their past work"
          : undefined);
  // The job warning is never crowded out by the general ones.
  return jobAlert
    ? [...[...missed, ...out.slice(0, 4)].slice(0, 5), jobAlert]
    : [...missed, ...out.slice(0, 5)].slice(0, 6);
};

const checklists = (p: Person, plan: Plan): { client: string[]; we: string[] } => {
  const { a, ghana, uk } = p;
  const { job, route } = plan;
  const client: string[] = [];
  const we: string[] = [];

  const passport = a.history === "renew" || a.iec_passport === "expiring" ? "New passport" : "Passport with 2 years left";
  const police = [ghana && "Ghana", uk && "UK (ACRO)"].filter(Boolean).join(" and ");
  const policeLine = `police certificate${police ? ` from ${police}` : ""}, plus any country lived in for 6 months`;

  if (route.id === "iec") {
    client.push(`${passport} and ACRO police certificate`, "Bank statement showing CAD 2,500", "Health insurance for the whole stay");
    if (["nurse", "care", "health_pro", "teacher", "ece"].includes(a.occupation)) client.push("Medical exam (needed for health, childcare and teaching jobs)");
    we.push("Working holiday profile and permit application", "Canadian CV and job search plan", "Plan for staying on after the first year");
    return { client, we };
  }

  if (route.id === "study") {
    client.push("Certificates and transcripts", "Bank statements for them or the sponsor", "Medical exam with an approved doctor", `${passport} and ${policeLine}`);
    we.push("Shortlist of public schools that lead to a work permit", "Applications and study plan");
    we.push(["masters", "phd"].includes(a.study_level) ? "Visa file" : "Provincial attestation letter, then the visa file");
    return { client, we };
  }

  if (a.occupation !== "nurse") client.push("School certificates, with transcripts sent straight from the school");
  client.push(...(job.client ?? []));
  client.push(
    payRecords(p),
    `${passport}, 6 months of bank statements, ${policeLine}`
  );

  const untested = !["clb9", "clb7"].includes(a.english);
  const tests = [
    untested && (a.english === "weak" ? "English lessons, then IELTS General Training or PTE Core" : "IELTS General Training or PTE Core booking"),
    route.id === "french" && "TEF Canada or TCF Canada booking",
    "WES report for immigration (CAD 264)",
  ].filter((item): item is string => Boolean(item));
  we.push(tests.join("; "), ...(job.we ?? []));

  const finish: Partial<Record<RouteId, string>> = {
    rcip: "Canadian CV and approved employers in the 14 towns, then the town's recommendation",
    aip: "Canadian CV and approved Atlantic employers, then the settlement plan and province endorsement",
    pnp: "Canadian CV and employers there, then the province application",
    ee: "Express Entry profile once the results are in",
    french: "Express Entry profile once the results are in",
  };
  we.push(finish[route.id] ?? "Permanent residence file");
  return { client, we };
};

const scoreLine = (plan: Plan): string | null => {
  const { score, job, route } = plan;
  if (!score || job.teer === null || job.teer > 3) return null;
  const condition = score.assumed ? " if English reaches 7.0 (8.0 listening)" : "";
  if (score.selection < 67) {
    return `about ${score.selection} of the 67 needed${condition}, so Express Entry is closed for now`;
  }
  const recent = route.id === "french" ? FRENCH_CUTOFF_TEXT : RECENT_CUTOFF[job.draw].text;
  const verdict = route.id === "ee" || route.id === "french" ? "in range" : "so a job offer comes first";
  return `ranking about ${score.crs}${condition}. ${recent.charAt(0).toUpperCase()}${recent.slice(1)}, ${verdict}`;
};

/* ------------------------------------------------------------------ */
/* Salesforce output                                                   */
/* ------------------------------------------------------------------ */

const personFrom = (
  config: PathwayCheckerConfig,
  rows: EvaluatedCriterion[],
  contact: ApplicantContact
): Person => {
  const a: Record<string, string> = Object.fromEntries(rows.map((r) => [r.id, r.value]));
  return {
    a,
    contact,
    config,
    edu: eduFrom(a),
    years: YEARS[a.experience_years] ?? 0,
    ghana: hasTie(contact, "Ghana"),
    uk: hasTie(contact, "United Kingdom"),
  };
};

/** One phrase: the job to aim for and the route to get there. */
const bestBetFor = (config: PathwayCheckerConfig, { job, route }: Plan): string =>
  route.id === "study" || route.id === "iec" || config.id === "study-pr"
    ? route.name
    : `${job.job}, through ${route.name}`;

const heading = (text: string) => `<p><b style="color: #0B1E36;">${text}</b></p>`;
const list = (items: string[], box = false) =>
  `<ul>${items.map((item) => `<li>${box ? "&#9744; " : ""}${escapeHtml(item)}</li>`).join("")}</ul>`;

/** The personal prep plan for "Advisor Case Brief (Internal)" (`Advisor_Case_Brief__c`). */
export const buildAdvisorCaseBriefHtml = (
  config: PathwayCheckerConfig,
  rows: EvaluatedCriterion[],
  contact: ApplicantContact
): string => {
  const p = personFrom(config, rows, contact);
  const plan = planFor(p);
  const { job, route, backup } = plan;
  const alerts = alertsFor(p, plan, missedOn(rows));
  const { client, we } = checklists(p, plan);
  const score = scoreLine(plan);
  const studying = route.id === "study" || !p.a.occupation;

  const bestBet = bestBetFor(config, plan);
  const noEmployerNeeded = route.id === "french" || route.id === "ee";
  const routeReasonOnly = studying || route.id === "iec" || (job.employerLed && noEmployerNeeded);
  const why = routeReasonOnly ? route.why : `${job.why} ${route.why}`;
  const ukTip =
    isUkCitizen(contact) && config.id !== "uk-iec" && ["18_29", "30_34", "35_39"].includes(p.a.age)
      ? " Also check the UK Working Holiday if they are 35 or under."
      : "";

  return [
    `<p><b style="color: #EA7C01;">BEST BET: ${escapeHtml(bestBet)}</b><br/>${escapeHtml(why)}</p>`,
    alerts.length ? heading("Raise on the call") + list(alerts) : "",
    heading("Client gets") + list(client, true),
    heading("We prepare") + list(we, true),
    heading("Numbers"),
    list([
      `Language: ${englishTarget(route.id, job.teer, p.a)}`,
      `Savings to show: ${savingsTarget(route.id, p.a)}`,
      `Fees: ${feesFor(route.id, job)}`,
      ...(score ? [`Points: ${score}`] : []),
    ]),
    `<p><b style="color: #0B1E36;">Backup:</b> ${escapeHtml(backup)}.${escapeHtml(ukTip)}</p>`,
    `<hr/>`,
    heading(`What they told us (${escapeHtml(config.shortTitle)} check)`),
    `<p>${[
      `<b>Passport:</b> ${escapeHtml(contact.citizenship || "Not stated")}, lives in ${escapeHtml(contact.residence?.trim() || "not stated")}`,
      ...rows.map((r) => `<b>${escapeHtml(r.criterion)}:</b> ${escapeHtml(r.answer)}`),
    ].join("<br/>")}</p>`,
  ].join("");
};

/**
 * One-line summary for "Any Questions and Comments".
 * The live acknowledgement email looks for the exact text `<b>ELIGIBLE</b>`
 * here, so keep that marker as it is.
 */
export const buildCommentsSummaryHtml = (
  config: PathwayCheckerConfig,
  rows: EvaluatedCriterion[],
  contact: ApplicantContact
): string => {
  const eligible = rows.every((r) => r.passes);
  const plan = planFor(personFrom(config, rows, contact));
  return [
    `<p><b>Canada 2027 check:</b> <span style="color: ${eligible ? "#15803D" : "#C2410C"};">`,
    `<b>${eligible ? "ELIGIBLE" : "NEEDS ANOTHER ROUTE"}</b></span> for ${escapeHtml(config.shortTitle)}<br/>`,
    `<b>Best bet:</b> ${escapeHtml(bestBetFor(config, plan))}</p>`,
  ].join("");
};

/** Short note for someone who left their details but did not reach a result. */
export const buildUnfinishedCheckHtml = (
  config: PathwayCheckerConfig,
  rows: EvaluatedCriterion[],
  contact: ApplicantContact
): string => {
  const answered = rows.filter((r) => r.value.trim());
  return [
    `<p><b style="color: #C2410C;">DID NOT FINISH</b> the ${escapeHtml(config.shortTitle)} check. `,
    `Answered ${answered.length} of ${rows.length} questions, so there is no result yet.</p>`,
    `<p>${[
      `<b>Passport:</b> ${escapeHtml(contact.citizenship || "Not stated")}, lives in ${escapeHtml(contact.residence?.trim() || "not stated")}`,
      ...answered.map((r) => `<b>${escapeHtml(r.criterion)}:</b> ${escapeHtml(r.answer)}`),
    ].join("<br/>")}</p>`,
  ].join("");
};

/** Standard Lead fields we can fill from the answers. */
export const buildLeadFields = (rows: EvaluatedCriterion[]) => {
  const a: Record<string, string> = Object.fromEntries(rows.map((r) => [r.id, r.value]));
  const levels: Partial<Record<EduLevel, string>> = {
    secondary: "Senior High School",
    certificate: "Other",
    diploma: "Other",
    bachelors: "Bachelor's Degree",
    two: "Bachelor's Degree",
    masters: "Master's Degree",
    phd: "Doctorate",
  };
  const known = Boolean(a.qualification || a.nurse_training || a.teacher_training);
  const tested = ["clb9", "clb7", "low"].includes(a.english) || a.study_english === "test";
  const askedEnglish = Boolean(a.english || a.study_english);
  return {
    education: known ? levels[eduFrom(a)] ?? "" : "",
    englishTest: askedEnglish ? (tested ? "Yes" : "No") : "",
  };
};
