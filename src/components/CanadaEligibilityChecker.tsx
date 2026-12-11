import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Mail,
  Phone,
  RotateCcw,
  ShieldCheck,
  TriangleAlert,
  XCircle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export type PathwayId = "rcip" | "aip" | "pnp" | "education" | "french-ee" | "study-pr";

interface EligibilityOption {
  value: string;
  label: string;
  /** false = hard gap that blocks eligibility today */
  passes: boolean;
  /** Shown when the option is a hard gap */
  gapNote?: string;
  /** Option passes, but there is a task to finish before filing */
  actionNote?: string;
}

type QuestionGroup = "core" | "admissibility";

interface EligibilityQuestion {
  id: string;
  criterion: string;
  prompt: string;
  hint: string;
  group?: QuestionGroup;
  options: EligibilityOption[];
}

type CriterionStatus = "met" | "action" | "gap";

const optionStatus = (opt?: EligibilityOption): CriterionStatus => {
  if (!opt || !opt.passes) return "gap";
  return opt.actionNote ? "action" : "met";
};

/* ------------------------------------------------------------------ */
/* Shared admissibility & document-readiness questions                 */
/* IRCC checks these for every pathway, on top of the core criteria.   */
/* ------------------------------------------------------------------ */

const policeQuestion = (hint?: string): EligibilityQuestion => ({
  id: "police",
  criterion: "Police Clearance Certificates",
  group: "admissibility",
  prompt: "Do you have a clean criminal record, and can you obtain police certificates?",
  hint:
    hint ??
    "IRCC asks for a police certificate from Ghana (Ghana Police Service CID clearance, fingerprint-based) and from every country where you lived 6+ months in a row since age 18. Your spouse and any family member aged 18+ need one too.",
  options: [
    {
      value: "clean_have",
      label: "Clean record, and I already hold a recent Ghana Police CID clearance certificate",
      passes: true,
    },
    {
      value: "clean_pending",
      label: "Clean record, but I have not applied for my police certificate(s) yet",
      passes: true,
      actionNote:
        "Apply for your Ghana Police CID clearance (plus a certificate from any country you lived in for 6+ months since age 18, e.g. the UK, Nigeria or the UAE). Allow several weeks so they are ready when IRCC asks.",
    },
    {
      value: "record",
      label: "I have a conviction, pending charge, or arrest in Ghana or any other country",
      passes: false,
      gapNote:
        "A criminal record can make you inadmissible to Canada. Some applicants overcome this through criminal rehabilitation or a legal assessment, so get a case review before you apply.",
    },
  ],
});

const medicalQuestion = (hint?: string, readyNote?: string): EligibilityQuestion => ({
  id: "medical",
  criterion: "Immigration Medical Exam (IME)",
  group: "admissibility",
  prompt: "Are you and your family ready to complete IRCC's immigration medical exam?",
  hint:
    hint ??
    "The exam is done by an IRCC-approved panel physician in Ghana and includes a physical check, chest X-ray, and blood and urine tests. Your spouse and dependent children must be examined even if they are not moving with you. Results are valid for 12 months.",
  options: [
    {
      value: "done",
      label: "Already completed an IRCC medical exam within the last 12 months",
      passes: true,
    },
    {
      value: "ready",
      label: "No known serious health conditions; we will book the exam when required",
      passes: true,
      actionNote:
        readyNote ??
        "Book your medical with an IRCC panel physician when IRCC instructs you, and include every family member, including any who are staying in Ghana. Skipping a non-accompanying dependant can block sponsoring them later.",
    },
    {
      value: "condition",
      label: "Someone in my family has a serious health condition that needs ongoing treatment",
      passes: true,
      actionNote:
        "A health condition does not automatically lead to refusal, but IRCC may assess 'excessive demand' on Canadian health or social services. Gather specialist reports and get advice before filing.",
    },
  ],
});

const historyQuestion = (): EligibilityQuestion => ({
  id: "history",
  criterion: "Passport & Immigration History",
  group: "admissibility",
  prompt: "Which best describes your passport and past visa history?",
  hint:
    "You need a valid passport throughout the process. Past refusals are not a bar, but they must be declared honestly. Misrepresentation (false documents or hiding facts) brings a 5-year ban.",
  options: [
    {
      value: "clean",
      label: "Valid Ghana passport and no previous visa refusals or overstays",
      passes: true,
    },
    {
      value: "renew",
      label: "No refusals, but my passport has expired or expires within the next 2 years",
      passes: true,
      actionNote:
        "Renew your passport early through the Ghana Passport Office. IRCC cannot issue a visa beyond your passport's expiry, and a new passport mid-process means updating your file.",
    },
    {
      value: "refused",
      label: "Previous visa refusal (Canada, UK, US, Schengen, etc.) or a past overstay that I will declare",
      passes: true,
      actionNote:
        "Declare every previous refusal and overstay on your forms and address the earlier refusal reasons in your new file. Leaving one out is treated as misrepresentation.",
    },
    {
      value: "banned",
      label: "Found to have misrepresented in the last 5 years, or previously removed/deported from Canada",
      passes: false,
      gapNote:
        "A misrepresentation finding bars new applications for 5 years, and a past removal may require an Authorization to Return to Canada (ARC). Get a case review first.",
    },
  ],
});

interface LicensingCopy {
  hint: string;
  notStartedNote: string;
  notRegulatedLabel?: string;
}

const licensingQuestion = ({
  hint,
  notStartedNote,
  notRegulatedLabel,
}: LicensingCopy): EligibilityQuestion => ({
  id: "licensing",
  criterion: "Professional Licence / Trade Certification",
  group: "admissibility",
  prompt: "Is your occupation regulated in Canada, and where are you with Canadian licensing?",
  hint,
  options: [
    {
      value: "not_regulated",
      label:
        notRegulatedLabel ??
        "Not regulated in Canada (e.g., cook, food service supervisor, food processing worker, software developer)",
      passes: true,
    },
    {
      value: "started",
      label:
        "Regulated, and I have started or completed Canadian licensing (e.g., NNAS for nurses, provincial teacher/ECE certification, Red Seal or trade assessment, P.Eng)",
      passes: true,
    },
    {
      value: "not_started",
      label: "Regulated, but I have not started Canadian licensing yet",
      passes: true,
      actionNote: notStartedNote,
    },
    {
      value: "unsure",
      label: "I am not sure whether my occupation is regulated",
      passes: true,
      actionNote:
        "Look up your NOC code on Job Bank (Requirements tab) or contact the provincial regulator. We confirm this, and the exact licensing body, during your assessment.",
    },
  ],
});

const workEvidenceQuestion = (): EligibilityQuestion => ({
  id: "work_evidence",
  criterion: "Proof of Work Experience",
  group: "admissibility",
  prompt: "Can you prove your work experience with official documents?",
  hint:
    "IRCC expects reference letters on company letterhead with your job title, main duties (matching your NOC), hours per week, salary, and dates, backed by payslips, SSNIT contribution statements, or bank statements showing salary payments.",
  options: [
    {
      value: "full",
      label: "Yes: reference letters plus payslips, SSNIT records, or salary bank statements",
      passes: true,
    },
    {
      value: "partial",
      label: "Partly: I can get letters, but payslips/SSNIT records are incomplete or I was paid in cash",
      passes: true,
      actionNote:
        "Build alternative proof (bank statements, GRA tax records, appointment, promotion or contract letters) and make sure the duties in each letter match your NOC. Weak proof of experience is a leading refusal reason.",
    },
    {
      value: "none",
      label: "No: I cannot get reference letters or any proof of paid work",
      passes: false,
      gapNote:
        "Qualifying work experience must be verifiable. Without reference letters and supporting payment records, IRCC is likely to refuse the application.",
    },
  ],
});

/** Admissibility block used by every worker / PR pathway */
const workerAdmissibility = (licensing: LicensingCopy): EligibilityQuestion[] => [
  licensingQuestion(licensing),
  workEvidenceQuestion(),
  policeQuestion(),
  medicalQuestion(),
  historyQuestion(),
];

interface PathwayCheckerConfig {
  id: PathwayId;
  title: string;
  shortTitle: string;
  subtitle: string;
  nextStepEligible: string;
  nextStepIneligible: string;
  alternatives: PathwayId[];
  questions: EligibilityQuestion[];
}

const PATHWAY_CHECKERS: Record<PathwayId, PathwayCheckerConfig> = {
  rcip: {
    id: "rcip",
    title: "Rural Community Immigration Program (RCIP)",
    shortTitle: "RCIP (Rural Towns)",
    subtitle: "5,500 permanent places in 2027 across 14 designated smaller towns.",
    nextStepEligible:
      "You meet the core 2027 RCIP baseline. Next steps: lock in your IELTS General or PTE Core score, verify credentials via WES, and prepare for early-2027 designated town job lists.",
    nextStepIneligible:
      "You do not currently meet all core RCIP requirements, but every gap below is fixable, or you may already qualify under Atlantic Immigration or Study-to-PR.",
    alternatives: ["aip", "study-pr"],
    questions: [
      {
        id: "education",
        criterion: "Education Credential",
        prompt: "What is your highest completed level of education?",
        hint: "RCIP accepts WASSCE / secondary school or higher credentials (foreign credentials require an ECA such as WES).",
        options: [
          {
            value: "degree",
            label: "University Degree, HND, or Post-Secondary Diploma",
            passes: true,
          },
          {
            value: "secondary",
            label: "Secondary School Certificate (WASSCE / SHS)",
            passes: true,
          },
          {
            value: "below_secondary",
            label: "Below Secondary School Certificate",
            passes: false,
            gapNote: "RCIP requires at least a completed secondary school credential (WASSCE/SHS).",
          },
        ],
      },
      {
        id: "experience",
        criterion: "Paid Work Experience",
        prompt:
          "Do you have at least 1 year (1,560+ hours) of paid full-time work in the last 3 years?",
        hint: "Priority rural town sectors include nurses, care aides (NOC 33102/44101), teachers & early childhood educators, skilled trades, cooks, and food processing.",
        options: [
          {
            value: "yes_priority",
            label: "Yes, 1+ year in healthcare, teaching/ECE, trades, hospitality, or food processing",
            passes: true,
          },
          {
            value: "yes_other",
            label: "Yes, 1+ year in another paid full-time occupation",
            passes: true,
          },
          {
            value: "no",
            label: "No, less than 1 year of paid experience in the last 3 years",
            passes: false,
            gapNote: "RCIP requires at least 1 year (1,560 hours) of continuous paid work in the last 3 years (unless graduating from a local town institution).",
          },
        ],
      },
      {
        id: "language",
        criterion: "Language Benchmark (CLB 4–5)",
        prompt: "What is your English (IELTS General / PTE Core) or French readiness?",
        hint: "TEER 4–5 roles require CLB 4; TEER 2–3 roles require CLB 5; TEER 0–1 roles require CLB 6.",
        options: [
          {
            value: "has_score",
            label: "I already have CLB 4–5+ (valid within 2 years)",
            passes: true,
          },
          {
            value: "will_sit",
            label: "I have strong English/French and am ready to sit IELTS General or PTE Core",
            passes: true,
          },
          {
            value: "not_ready",
            label: "I cannot currently meet CLB 4 or take an approved language test",
            passes: false,
            gapNote: "An approved language test at CLB 4–6 (IELTS General, PTE Core, CELPIP, TEF, or TCF) is mandatory.",
          },
        ],
      },
      {
        id: "funds",
        criterion: "Settlement Funds",
        prompt:
          "Can you show CAD 10,507 (~GHS 86,200) single or CAD 19,524 (~GHS 160,100) for a family of 4?",
        hint: "Funds must be unencumbered and held steadily in your bank account unless you already hold a valid Canadian work permit.",
        options: [
          {
            value: "ready",
            label: "Yes, I have these funds available (or already work in Canada)",
            passes: true,
          },
          {
            value: "building",
            label: "I am actively building toward this amount for the 2027 intake",
            passes: true,
          },
          {
            value: "no",
            label: "No, I will not be able to meet these settlement funds",
            passes: false,
            gapNote: "RCIP requires proof of settlement funds (CAD 10,507 single). Atlantic Immigration has a much lower threshold (CAD 3,815).",
          },
        ],
      },
      {
        id: "town_commitment",
        criterion: "Designated Rural Town & Employer",
        prompt:
          "Are you willing to live and work in one of the 14 designated rural Canadian towns with a designated employer?",
        hint: "RCIP requires a full-time, non-seasonal job offer from a designated employer inside a participating town.",
        options: [
          {
            value: "have_offer",
            label: "Yes, and I already have (or am interviewing with) a designated employer",
            passes: true,
          },
          {
            value: "willing",
            label: "Yes, I am ready to target designated employers in those 14 towns",
            passes: true,
          },
          {
            value: "no",
            label: "No, I only want major metro cities like Toronto or Vancouver",
            passes: false,
            gapNote: "RCIP is strictly for applicants intending to live and work in one of the 14 participating rural communities.",
          },
        ],
      },
      ...workerAdmissibility({
        hint: "Regulated jobs such as nurses, teachers, early childhood educators, electricians and plumbers need provincial licensing or certification. Designated RCIP employers usually expect you to be licensed, or clearly eligible, before they hire you.",
        notStartedNote:
          "Start Canadian licensing now (e.g., NNAS for nurses, provincial teacher or ECE certification, a trade assessment for electricians and plumbers). The designated employer and the visa officer both check that you can legally do the job.",
      }),
    ],
  },

  aip: {
    id: "aip",
    title: "Atlantic Immigration Program (AIP)",
    shortTitle: "Atlantic Immigration",
    subtitle: "6,000 places/yr from 2027 across NS, NB, PEI & NL with Canada's lowest settlement funds.",
    nextStepEligible:
      "You qualify for the 2027 Atlantic Immigration baseline. Next steps: get your WES ECA and IELTS/PTE Core ready so you can move quickly with designated Atlantic employers.",
    nextStepIneligible:
      "You are missing one or more core AIP criteria right now. Review the gaps below or check Provincial Nominee / Study-to-PR options.",
    alternatives: ["rcip", "study-pr"],
    questions: [
      {
        id: "experience",
        criterion: "Paid Work Experience (Last 5 Years)",
        prompt:
          "Do you have at least 1 year (1,560+ hours) of paid work in the past 5 years in a TEER 0–4 occupation?",
        hint: "Includes healthcare, care aides, teachers & early childhood educators, construction, manufacturing, and skilled trades.",
        options: [
          {
            value: "yes_1yr",
            label: "Yes, 1,560+ paid hours in the last 5 years",
            passes: true,
          },
          {
            value: "atlantic_grad",
            label: "I am a recent graduate of a recognized Atlantic Canada institution",
            passes: true,
          },
          {
            value: "no",
            label: "No, less than 1 year of qualifying work in the past 5 years",
            passes: false,
            gapNote: "AIP requires at least 1,560 hours of paid work in the past 5 years (unless you graduated from a qualifying Atlantic Canada school).",
          },
        ],
      },
      {
        id: "education",
        criterion: "Education & WES Verification",
        prompt: "Do you hold a completed secondary certificate (WASSCE) or post-secondary qualification?",
        hint: "TEER 0–1 jobs require at least a 1-year post-secondary credential; TEER 2–4 jobs accept secondary school (ECA required).",
        options: [
          {
            value: "post_secondary",
            label: "University Degree, HND, or Post-Secondary Diploma",
            passes: true,
          },
          {
            value: "secondary",
            label: "High School / WASSCE Certificate",
            passes: true,
          },
          {
            value: "none",
            label: "No completed secondary or post-secondary certificate",
            passes: false,
            gapNote: "AIP requires at least a Canadian high school diploma equivalent verified via ECA.",
          },
        ],
      },
      {
        id: "language",
        criterion: "Language Benchmark (CLB 4–5)",
        prompt: "Can you meet CLB 4 (TEER 4) or CLB 5 (TEER 0–3) in IELTS General or PTE Core?",
        hint: "AIP has some of Canada's most accessible language thresholds.",
        options: [
          {
            value: "has_score",
            label: "Yes, I already have CLB 4–5+ test results",
            passes: true,
          },
          {
            value: "ready",
            label: "Yes, I am ready to sit IELTS General or PTE Core",
            passes: true,
          },
          {
            value: "no",
            label: "No, I cannot meet CLB 4",
            passes: false,
            gapNote: "An approved English or French test at CLB 4 minimum (CLB 5 for TEER 0–3) is required.",
          },
        ],
      },
      {
        id: "funds",
        criterion: "Atlantic Settlement Funds",
        prompt:
          "Can you show CAD 3,815 (~GHS 31,300) single or CAD 7,090 (~GHS 58,100) for a family of 4?",
        hint: "AIP requires the lowest settlement funds of any Canadian economic PR stream.",
        options: [
          {
            value: "ready",
            label: "Yes, I can show these funds (or already work in Canada)",
            passes: true,
          },
          {
            value: "building",
            label: "I am actively saving and will reach this figure before filing",
            passes: true,
          },
          {
            value: "no",
            label: "No, I cannot meet CAD 3,815 / CAD 7,090",
            passes: false,
            gapNote: "Proof of at least CAD 3,815 (single) or CAD 7,090 (family of 4) is mandatory unless working in Canada on a valid permit.",
          },
        ],
      },
      {
        id: "atlantic_intent",
        criterion: "Atlantic Employer & Settlement",
        prompt:
          "Are you ready to live in NS, NB, PEI, or NL and secure a designated Atlantic employer offer?",
        hint: "No LMIA is needed, only an offer from a provincially designated Atlantic employer and a free settlement plan.",
        options: [
          {
            value: "yes",
            label: "Yes, I intend to live and work in Atlantic Canada",
            passes: true,
          },
          {
            value: "no",
            label: "No, I do not want to settle in the Atlantic provinces",
            passes: false,
            gapNote: "AIP requires genuine intent to settle in Nova Scotia, New Brunswick, PEI, or Newfoundland & Labrador.",
          },
        ],
      },
      ...workerAdmissibility({
        hint: "Regulated jobs (nurses, teachers, early childhood educators, compulsory trades) need certification from the Atlantic province where you will work. Designated employers typically require you to be licensed, or eligible for licensing, before making an offer.",
        notStartedNote:
          "Begin licensing with the regulator in your target Atlantic province (e.g., NNAS and the provincial nursing college, provincial teacher or ECE certification, apprenticeship/trade certification). Designated employers rarely offer regulated roles to candidates with no licensing in progress.",
      }),
    ],
  },

  pnp: {
    id: "pnp",
    title: "Provincial Nominee Programs (PNP)",
    shortTitle: "Provincial Nominees",
    subtitle: "95,000 places/yr from 2027, the largest share of Canadian economic PR seats.",
    nextStepEligible:
      "You align well with 2027 Provincial Nominee streams. Next steps: match your exact NOC code to Saskatchewan, New Brunswick, Manitoba, Ontario, or Alberta priority lists.",
    nextStepIneligible:
      "Your profile has key gaps for direct PNP nomination right now. Check the missed requirements below or test Study-to-PR / Atlantic pathways.",
    alternatives: ["aip", "study-pr"],
    questions: [
      {
        id: "sector",
        criterion: "In-Demand Sector Alignment",
        prompt: "Is your career in a high-demand provincial priority sector?",
        hint: "Provinces prioritize teachers & early childhood educators, healthcare, skilled trades, construction, agriculture, and tech.",
        options: [
          {
            value: "priority",
            label: "Yes: Teaching / Education, Healthcare, Skilled Trades, Construction, or Tech",
            passes: true,
          },
          {
            value: "other_skilled",
            label: "Other skilled profession (TEER 0, 1, 2, or 3)",
            passes: true,
          },
          {
            value: "none",
            label: "No skilled work background yet",
            passes: false,
            gapNote: "Most PNP worker streams require skilled work aligned with provincial labour shortages (or a local study pathway).",
          },
        ],
      },
      {
        id: "experience",
        criterion: "Relevant Work Duration",
        prompt: "How much full-time paid experience do you have in your occupation?",
        hint: "Most provincial streams ask for at least 1–2 years of verifiable full-time experience with employer reference letters.",
        options: [
          {
            value: "2plus",
            label: "2+ years of full-time paid experience",
            passes: true,
          },
          {
            value: "1to2",
            label: "1 to 2 years of full-time paid experience",
            passes: true,
          },
          {
            value: "under1",
            label: "Less than 1 year of full-time experience",
            passes: false,
            gapNote: "Direct overseas PNP worker streams generally require at least 1 full year of continuous skilled work.",
          },
        ],
      },
      {
        id: "language",
        criterion: "Language Benchmark (CLB 5–7)",
        prompt: "Can you achieve at least CLB 5–7 in English or French?",
        hint: "Express Entry-aligned PNP streams typically need CLB 6–7; base provincial trades/healthcare streams often start at CLB 5.",
        options: [
          {
            value: "clb7",
            label: "Yes, CLB 7+ (or ready to achieve it)",
            passes: true,
          },
          {
            value: "clb5_6",
            label: "Yes, CLB 5–6 (or ready to achieve it)",
            passes: true,
          },
          {
            value: "below5",
            label: "No, below CLB 5",
            passes: false,
            gapNote: "Most 2027 PNP streams require at least CLB 5 (and CLB 7 for Express Entry-linked nominations).",
          },
        ],
      },
      {
        id: "education",
        criterion: "Verifiable Credential (ECA)",
        prompt: "Do you hold a degree, HND, diploma, or trade certificate ready for WES/ECA?",
        hint: "Clean academic transcripts and matching names across passport and certificates are essential.",
        options: [
          {
            value: "yes",
            label: "Yes, I have a post-secondary degree, diploma, or trade credential",
            passes: true,
          },
          {
            value: "no",
            label: "No post-secondary or trade qualification",
            passes: false,
            gapNote: "PNP skilled worker streams typically require a verifiable post-secondary diploma, degree, or formal trade credential.",
          },
        ],
      },
      {
        id: "provincial_connection",
        criterion: "Provincial Connection or Recruitment Path",
        prompt: "Which provincial connection applies to you?",
        hint: "Examples: Manitoba close relative, New Brunswick international recruitment mission, Saskatchewan Health/Tech Talent, or a provincial job offer.",
        options: [
          {
            value: "offer_or_family",
            label: "I have a provincial job offer or close family/relative in a Canadian province",
            passes: true,
          },
          {
            value: "recruitment_ready",
            label: "I am ready to join provincial recruitment missions or Express Entry PNP draws",
            passes: true,
          },
          {
            value: "none",
            label: "None, I am not open to provincial recruitment or smaller provinces",
            passes: false,
            gapNote: "Winning a provincial nomination from abroad requires targeting a specific province's recruitment stream, family tie, or employer.",
          },
        ],
      },
      ...workerAdmissibility({
        hint: "Many provincial streams ask for proof that you are licensed, or eligible for licensing, before nominating you for a regulated occupation such as nursing, teaching, engineering or a compulsory trade.",
        notStartedNote:
          "Start Canadian licensing or a credential assessment with the regulator in your target province. Without it, many provincial worker streams will not nominate you for a regulated occupation.",
      }),
    ],
  },

  education: {
    id: "education",
    title: "Teachers & Educators (Express Entry Education Draws)",
    shortTitle: "Teachers & Educators",
    subtitle:
      "IRCC Express Entry Education category, with no Canadian job offer or Canadian teaching licence needed to receive an invitation.",
    nextStepEligible:
      "You meet the 2026–2027 IRCC Education Category baseline. Next steps: lock in IELTS General / PTE Core at CLB 7+, complete your WES ECA, and get NOC-aligned reference letters from your school.",
    nextStepIneligible:
      "You have one or more gaps for federal Express Entry Education draws right now. Check the notes below or test PNP, RCIP, or Study-to-PR.",
    alternatives: ["pnp", "rcip"],
    questions: [
      {
        id: "teaching_noc",
        criterion: "Eligible Education NOC Role",
        prompt: "Which IRCC-eligible teaching or education role matches your job duties?",
        hint: "IRCC matches your actual daily duties, not just your job title, against the 5 official NOC 2021 Education occupations.",
        options: [
          {
            value: "k12_teacher",
            label: "Secondary (NOC 41220) or Elementary / Kindergarten Teacher (NOC 41221)",
            passes: true,
          },
          {
            value: "ece_special_ta",
            label: "Early Childhood Educator (42202), Special-Needs Instructor (42203), or Teacher Assistant (43100)",
            passes: true,
          },
          {
            value: "other_role",
            label: "None of the 5 occupations above (e.g., university lecturer or non-teaching admin)",
            passes: false,
            gapNote: "Only NOC 41220, 41221, 42202, 42203, and 43100 qualify for overseas Education Category draws (university lecturers require Canadian work experience).",
          },
        ],
      },
      {
        id: "experience_12m",
        criterion: "12 Months Experience (Past 3 Years)",
        prompt:
          "Have you completed at least 12 months of full-time (or equal part-time) paid work in that single teaching role within the past 3 years?",
        hint: "IRCC raised the Education category threshold to 12 months in 2026. Experience can be in Ghana or abroad, with no Canadian experience required.",
        options: [
          {
            value: "yes_12m",
            label: "Yes, 12+ months paid experience in the past 3 years",
            passes: true,
          },
          {
            value: "under_12m",
            label: "No, less than 12 months in the past 3 years",
            passes: false,
            gapNote: "IRCC requires at least 12 months (1,560 hours) in a single eligible education occupation within the last 3 years.",
          },
        ],
      },
      {
        id: "language",
        criterion: "Language Benchmark (CLB 7+)",
        prompt:
          "Can you achieve at least CLB 7 in English (IELTS General 6.0+ each band / PTE Core) or French?",
        hint: "Federal Skilled Worker Express Entry requires CLB 7 minimum across speaking, listening, reading, and writing, and CLB 9+ boosts CRS points significantly.",
        options: [
          {
            value: "has_clb7",
            label: "Yes, I already hold CLB 7+ (valid within 2 years)",
            passes: true,
          },
          {
            value: "ready_clb7",
            label: "Yes, I am ready to sit IELTS General, PTE Core, or TEF/TCF for CLB 7+",
            passes: true,
          },
          {
            value: "below_clb7",
            label: "No, I cannot currently meet CLB 7",
            passes: false,
            gapNote: "CLB 7 minimum in all four skills is mandatory for overseas Express Entry Education draws. RCIP and AIP start at CLB 4–5.",
          },
        ],
      },
      {
        id: "education_credential",
        criterion: "Education Credential (WES / ECA)",
        prompt:
          "Do you hold a Bachelor of Education, Bachelor's degree, HND, Diploma in Education, or higher for ECA verification?",
        hint: "You do not need a Canadian provincial teaching licence to enter Express Entry, only a WES/ECA verification of your transcripts.",
        options: [
          {
            value: "masters_plus",
            label: "Master's degree or two+ post-secondary credentials (e.g., B.Ed + Diploma)",
            passes: true,
          },
          {
            value: "degree_diploma",
            label: "Bachelor's degree, Diploma in Basic Education, or HND",
            passes: true,
          },
          {
            value: "no_postsec",
            label: "Secondary school only (no post-secondary credential)",
            passes: false,
            gapNote: "Competitive Express Entry teacher profiles require a verified post-secondary degree or education diploma.",
          },
        ],
      },
      {
        id: "funds",
        criterion: "Express Entry Settlement Funds",
        prompt:
          "Can you show CAD 15,263 (~GHS 125,200) single or CAD 28,362 (~GHS 232,600) for a family of 4?",
        hint: "Required for outland Express Entry applicants without a valid Canadian job offer and work permit.",
        options: [
          {
            value: "ready",
            label: "Yes, I have (or am building toward) these settlement funds",
            passes: true,
          },
          {
            value: "no",
            label: "No, I cannot meet the Express Entry funds threshold",
            passes: false,
            gapNote: "Express Entry requires CAD 15,263 single / CAD 28,362 family of 4. Atlantic Immigration (CAD 3,815) is a lower-fund route.",
          },
        ],
      },
      ...workerAdmissibility({
        hint: "You do NOT need a Canadian teaching licence to receive an Express Entry invitation. To be hired as a teacher or ECE, though, you must be certified by the province (e.g., Ontario College of Teachers, BC Teacher Certification Branch, Ontario College of Early Childhood Educators). Keep your Ghana NTC licence and B.Ed transcripts ready.",
        notRegulatedLabel:
          "My role is not licensed in my target province (e.g., teacher assistant, NOC 43100)",
        notStartedNote:
          "This will not stop your Express Entry invitation, but start provincial teacher or ECE certification early (it often takes several months) so you can work in your field soon after landing. Request sealed transcripts and an NTC letter of good standing.",
      }),
    ],
  },

  "french-ee": {
    id: "french-ee",
    title: "French & Express Entry Category Draws",
    shortTitle: "French & Express Entry",
    subtitle: "12% French PR target outside Quebec, with no Canadian job offer required.",
    nextStepEligible:
      "You are strongly positioned for French Category Draws or the Francophone Community Pilot. Next steps: schedule TEF/TCF Canada at Alliance Française Accra or Kumasi and start WES.",
    nextStepIneligible:
      "You are missing one or more core Express Entry / French draw requirements right now. Check the gaps below or explore employer-driven / study routes.",
    alternatives: ["education", "pnp"],
    questions: [
      {
        id: "french_level",
        criterion: "French Proficiency (NCLC 5–7)",
        prompt: "What is your French level for TEF Canada or TCF Canada?",
        hint: "NCLC 7 unlocks high-volume French Express Entry (~400 CRS cut-off); NCLC 5 opens the Francophone Community Pilot.",
        options: [
          {
            value: "nclc7",
            label: "Already at (or close to) NCLC 7+ in speaking, listening, reading & writing",
            passes: true,
          },
          {
            value: "nclc5_studying",
            label: "At NCLC 5–6 or actively studying to hit NCLC 5–7 before 2027",
            passes: true,
          },
          {
            value: "none",
            label: "No French and not planning to sit TEF / TCF Canada",
            passes: false,
            gapNote: "French Category Draws require NCLC 7+ in all 4 abilities (or NCLC 5+ for the Francophone Community Pilot).",
          },
        ],
      },
      {
        id: "education",
        criterion: "Post-Secondary Education (ECA)",
        prompt: "Do you hold a Bachelor's degree, Master's, or post-secondary diploma for ECA?",
        hint: "Express Entry awards higher CRS points for Bachelor's, two-or-more credentials, and Master's degrees verified by WES.",
        options: [
          {
            value: "masters_plus",
            label: "Master's, PhD, or two+ post-secondary credentials",
            passes: true,
          },
          {
            value: "bachelors_diploma",
            label: "Bachelor's degree, HND, or 2+ year diploma",
            passes: true,
          },
          {
            value: "secondary_only",
            label: "Secondary school only (no post-secondary credential)",
            passes: false,
            gapNote: "Competitive overseas Express Entry profiles generally require at least a post-secondary diploma or degree.",
          },
        ],
      },
      {
        id: "skilled_work",
        criterion: "Continuous Skilled Work (TEER 0–3)",
        prompt:
          "Do you have at least 1 year of continuous full-time paid work in a TEER 0, 1, 2, or 3 role?",
        hint: "Must be continuous (1,560+ hours in 12 months) in a single primary NOC under Federal Skilled Worker rules.",
        options: [
          {
            value: "yes",
            label: "Yes, 1+ year of continuous full-time skilled work",
            passes: true,
          },
          {
            value: "no",
            label: "No, less than 1 year of continuous TEER 0–3 experience",
            passes: false,
            gapNote: "Federal Skilled Worker Express Entry requires at least 1 continuous year of full-time skilled (TEER 0–3) experience.",
          },
        ],
      },
      {
        id: "funds",
        criterion: "Express Entry Settlement Funds",
        prompt:
          "Can you show CAD 15,263 (~GHS 125,200) single or CAD 28,362 (~GHS 232,600) for a family of 4?",
        hint: "Required for outland Express Entry applicants without a valid Canadian job offer and work permit.",
        options: [
          {
            value: "yes",
            label: "Yes, I have (or am on track to hold) these settlement funds",
            passes: true,
          },
          {
            value: "no",
            label: "No, I cannot meet the Express Entry funds requirement",
            passes: false,
            gapNote: "Express Entry requires CAD 15,263 (single) / CAD 28,362 (family of 4). Atlantic Immigration (CAD 3,815) is a lower-fund alternative.",
          },
        ],
      },
      {
        id: "outside_quebec",
        criterion: "Settlement Outside Quebec",
        prompt: "Do you plan to live in a Canadian province outside Quebec?",
        hint: "Federal Express Entry and Francophone Community Pilot pathways apply strictly outside Quebec.",
        options: [
          {
            value: "yes",
            label: "Yes, outside Quebec (e.g., Ontario, New Brunswick, Manitoba, Alberta)",
            passes: true,
          },
          {
            value: "no",
            label: "No, I only want to move to Quebec",
            passes: false,
            gapNote: "Express Entry French Category Draws are exclusively for applicants intending to reside outside Quebec.",
          },
        ],
      },
      ...workerAdmissibility({
        hint: "A Canadian licence is not needed for an Express Entry invitation, but regulated jobs (nursing, teaching, engineering, compulsory trades) require provincial licensing before you can work in them.",
        notStartedNote:
          "Not required to receive an invitation, but begin licensing or a credential assessment early so you can work in your field after landing. Being licensed also strengthens job-offer and provincial nomination options.",
      }),
    ],
  },

  "study-pr": {
    id: "study-pr",
    title: "Study-to-PR in Smaller Provinces",
    shortTitle: "Study-to-PR",
    subtitle: "Public universities & Master's programs aligned with post-study provincial PR.",
    nextStepEligible:
      "You are ready for our 2026–2027 Canada Study-to-PR admissions track. Next steps: shortlist PGWP-eligible public universities in smaller provinces and prepare your PAL & study permit file.",
    nextStepIneligible:
      "A few items need attention before applying for a Canadian study permit. Review the gaps below or check direct worker routes.",
    alternatives: ["aip", "rcip"],
    questions: [
      {
        id: "academics",
        criterion: "Academic Transcripts & Eligibility",
        prompt: "Which verifiable academic qualification do you hold right now?",
        hint: "Master's and PhD programs are exempt from provincial attestation letter (PAL) caps and offer stronger spousal work permit rules.",
        options: [
          {
            value: "bachelors",
            label: "Bachelor's Degree / HND (targeting Master's or Postgrad)",
            passes: true,
          },
          {
            value: "wassce",
            label: "WASSCE / SHS Certificate (targeting Undergraduate / Diploma)",
            passes: true,
          },
          {
            value: "incomplete",
            label: "No completed secondary or university certificate yet",
            passes: false,
            gapNote: "Canadian public universities require completed WASSCE (for undergrad) or a Bachelor's degree/HND (for postgrad).",
          },
        ],
      },
      {
        id: "public_pgwp",
        criterion: "PGWP-Eligible Public Institution",
        prompt:
          "Are you open to a public university in a smaller province aligned with post-study PR?",
        hint: "Choosing a PGWP-eligible public institution in Saskatchewan, Manitoba, New Brunswick, or Nova Scotia dramatically improves PR odds.",
        options: [
          {
            value: "yes",
            label: "Yes, I want a PGWP-eligible public university aligned with PR",
            passes: true,
          },
          {
            value: "no",
            label: "No, I only want short private courses without PGWP eligibility",
            passes: false,
            gapNote: "To transition from study to PR, you need a Post-Graduation Work Permit (PGWP)-eligible public program.",
          },
        ],
      },
      {
        id: "english",
        criterion: "Academic English Requirement",
        prompt: "What is your English proficiency status for university admission?",
        hint: "Some Canadian schools accept WAEC English (C6+) or Medium of Instruction letters; others require IELTS Academic 6.5.",
        options: [
          {
            value: "ready",
            label: "I have IELTS Academic / strong WASSCE English and can sit IELTS if required",
            passes: true,
          },
          {
            value: "not_ready",
            label: "I do not meet English entry standards and cannot take a test",
            passes: false,
            gapNote: "Meeting the university's English requirement (WAEC/MOI waiver or IELTS Academic) is required for admission.",
          },
        ],
      },
      {
        id: "funding",
        criterion: "Tuition & Proof of Funds",
        prompt:
          "Do you (or your sponsor) have funding for first-year tuition plus IRCC living expenses?",
        hint: "IRCC requires proof of first-year tuition plus living costs (CAD 22,895+ for a single student outside Quebec, plus travel costs).",
        options: [
          {
            value: "funded",
            label: "Yes, self-funded or verified sponsor funding is available",
            passes: true,
          },
          {
            value: "planning",
            label: "Partially funded, planning savings, scholarships, or loan options",
            passes: true,
          },
          {
            value: "no_funds",
            label: "No tuition or living-expense funding available at all",
            passes: false,
            gapNote: "IRCC study permits require verifiable proof of first-year tuition and living funds, while worker routes like AIP require far less upfront cash.",
          },
        ],
      },
      {
        id: "intake",
        criterion: "2026–2027 Intake Readiness",
        prompt: "When are you planning to start your studies in Canada?",
        hint: "Applying 6–9 months ahead gives time for admission, Provincial Attestation Letter (PAL), and VFS Accra biometrics.",
        options: [
          {
            value: "2026_2027",
            label: "2026–2027 or 2027–2028 intake",
            passes: true,
          },
          {
            value: "just_browsing",
            label: "Not planning to study within the next 2 years",
            passes: false,
            gapNote: "Our current admission and PAL slots are open for the 2026–2027 and 2027–2028 intakes.",
          },
        ],
      },
      policeQuestion(
        "A police certificate is not always requested for a study permit, but IRCC can ask for one, and you will need certificates (Ghana Police CID clearance plus any country lived in 6+ months since age 18) later for permanent residence."
      ),
      medicalQuestion(
        "Ghana is on IRCC's list of countries that require a medical exam for stays over 6 months, so most Ghanaian students complete an upfront medical with an IRCC-approved panel physician before applying. Results are valid for 12 months.",
        "Book an upfront medical with an IRCC panel physician in Ghana shortly before you submit your study permit, so the results are on file and do not delay a decision."
      ),
      historyQuestion(),
    ],
  },
};

const PATHWAY_ORDER: PathwayId[] = [
  "rcip",
  "aip",
  "pnp",
  "education",
  "french-ee",
  "study-pr",
];

interface CanadaEligibilityCheckerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialPathwayId: PathwayId;
  onOpenFullApplication: () => void;
}

const CanadaEligibilityChecker = ({
  open,
  onOpenChange,
  initialPathwayId,
  onOpenFullApplication,
}: CanadaEligibilityCheckerProps) => {
  const [pathwayId, setPathwayId] = useState<PathwayId>(initialPathwayId);
  const [phase, setPhase] = useState<"contact" | "questions" | "result">("contact");

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [contactError, setContactError] = useState("");
  const [contactCaptured, setContactCaptured] = useState(false);

  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [leadSent, setLeadSent] = useState(false);

  const sfFormRef = useRef<HTMLFormElement>(null);

  const config = PATHWAY_CHECKERS[pathwayId];
  const currentQuestion = config.questions[questionIndex];

  // Sync pathway when dialog opens for a specific row
  useEffect(() => {
    if (open) {
      setPathwayId(initialPathwayId);
      setQuestionIndex(0);
      setAnswers({});
      setLeadSent(false);
      setContactError("");
      setPhase(contactCaptured ? "questions" : "contact");
    }
  }, [open, initialPathwayId, contactCaptured]);

  const submitToSalesforce = (
    targetConfig: PathwayCheckerConfig,
    finalAnswers: Record<string, string>,
    isEligible: boolean,
    passedCount: number
  ) => {
    const form = sfFormRef.current;
    if (!form) return;

    form
      .querySelectorAll('input:not([name="oid"]):not([name="retURL"])')
      .forEach((el) => el.remove());

    const appendField = (name: string, value: string) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = value;
      form.appendChild(input);
    };

    const emailName = email.split("@")[0]?.replace(/[^a-zA-Z0-9._-]/g, " ").trim() || "Applicant";

    const statusTag: Record<CriterionStatus, string> = {
      met: "PASS",
      action: "ACTION",
      gap: "GAP",
    };
    let actionCount = 0;
    const qaSummary = targetConfig.questions
      .map((q) => {
        const chosen = q.options.find((o) => o.value === finalAnswers[q.id]);
        const status = optionStatus(chosen);
        if (chosen && status === "action") actionCount += 1;
        return `${q.criterion}: ${chosen ? `${chosen.label} [${statusTag[status]}]` : "N/A"}`;
      })
      .join(" | ");

    appendField("first_name", "Canada 2027");
    appendField("last_name", emailName);
    appendField("email", email.trim());
    appendField("mobile", phone.trim());
    appendField("company", "Canada 2027 Eligibility Check");
    appendField("lead_source", "Canada 2027 Eligibility Checker");
    appendField("00NSj000002uvld", "Canada");
    appendField("00NSj000002uvor", targetConfig.title);
    appendField(
      "00NSj000002uvyXMAQ",
      `[Eligibility: ${isEligible ? "ELIGIBLE" : "NOT ELIGIBLE"} (${passedCount}/${targetConfig.questions.length}) | Action items: ${actionCount}] Pathway: ${targetConfig.title}. ${qaSummary}`
    );
    appendField("recordType", "012Sj000002A1o6");
    appendField("RecordTypeId", "012Sj000002A1o6");

    form.target = "sf_eligibility_frame";
    form.submit();
    setLeadSent(true);
  };

  const handleStartCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const digitsOnly = cleanPhone.replace(/\D/g, "");

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setContactError("Please enter a valid email address.");
      return;
    }
    if (digitsOnly.length < 7) {
      setContactError("Please enter a valid phone or WhatsApp number (include country code).");
      return;
    }

    setContactError("");
    setContactCaptured(true);
    setQuestionIndex(0);
    setAnswers({});
    setPhase("questions");
  };

  const handleSelectOption = (questionId: string, optionValue: string) => {
    const updatedAnswers = { ...answers, [questionId]: optionValue };
    setAnswers(updatedAnswers);

    if (questionIndex < config.questions.length - 1) {
      setQuestionIndex((prev) => prev + 1);
    } else {
      // Evaluate final eligibility immediately on the last answer
      const evaluation = config.questions.map((q) => {
        const opt = q.options.find((o) => o.value === updatedAnswers[q.id]);
        return Boolean(opt?.passes);
      });
      const passedCount = evaluation.filter(Boolean).length;
      const isEligible = passedCount === config.questions.length;

      setPhase("result");
      submitToSalesforce(config, updatedAnswers, isEligible, passedCount);
    }
  };

  const switchPathway = (nextId: PathwayId) => {
    setPathwayId(nextId);
    setQuestionIndex(0);
    setAnswers({});
    setLeadSent(false);
    setPhase(contactCaptured ? "questions" : "contact");
  };

  const evaluationRows = config.questions.map((q) => {
    const selected = q.options.find((o) => o.value === answers[q.id]);
    return {
      id: q.id,
      criterion: q.criterion,
      group: q.group ?? "core",
      selectedLabel: selected?.label ?? "",
      status: optionStatus(selected),
      gapNote: selected?.gapNote,
      actionNote: selected?.actionNote,
    };
  });

  const passedCount = evaluationRows.filter((r) => r.status !== "gap").length;
  const actionCount = evaluationRows.filter((r) => r.status === "action").length;
  const totalCount = config.questions.length;
  const isEligible = passedCount === totalCount;
  const coreCount = config.questions.filter((q) => (q.group ?? "core") === "core").length;
  const admissibilityCount = totalCount - coreCount;

  const ROW_GROUPS: { id: QuestionGroup; label: string }[] = [
    { id: "core", label: "Core pathway criteria" },
    { id: "admissibility", label: "Admissibility, licensing & documents" },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[92vh] overflow-y-auto p-0 border border-border bg-background">
        {/* Hidden Salesforce Web-to-Lead form */}
        <iframe
          name="sf_eligibility_frame"
          title="Eligibility submission frame"
          style={{ position: "absolute", left: "-9999px", width: 0, height: 0, border: 0 }}
        />
        <form
          ref={sfFormRef}
          action="https://webto.salesforce.com/servlet/servlet.WebToLead?encoding=UTF-8"
          method="POST"
          style={{ position: "absolute", left: "-9999px" }}
        >
          <input type="hidden" name="oid" value="00DgD000000GzkH" />
          <input type="hidden" name="retURL" value="https://www.cohbyglobal.com/" />
        </form>

        {/* Dark Navy Brand Header matching Hero */}
        <DialogHeader className="px-6 pt-6 pb-5 bg-[#0B1E36] text-white border-b border-white/10 sticky top-0 z-20 text-left">
          <p className="text-[11px] font-heading font-semibold uppercase tracking-[0.18em] text-[#EA7C01] mb-1">
            Canada 2027 Eligibility Checker
          </p>
          <DialogTitle className="text-xl sm:text-2xl font-heading font-bold text-white leading-snug pr-6">
            {config.title}
          </DialogTitle>
          <p className="text-xs sm:text-sm text-white/75 mt-1 leading-relaxed">
            {config.subtitle}
          </p>

          {/* Pathway Quick-Switcher Tabs */}
          <div className="flex flex-wrap gap-1.5 pt-3">
            {PATHWAY_ORDER.map((id) => {
              const active = id === pathwayId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => switchPathway(id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-heading font-semibold transition-colors ${
                    active
                      ? "bg-[#EA7C01] text-white"
                      : "bg-white/10 text-white/75 hover:bg-white/20 hover:text-white"
                  }`}
                >
                  {PATHWAY_CHECKERS[id].shortTitle}
                </button>
              );
            })}
          </div>
        </DialogHeader>

        <div className="px-6 py-6">
          {/* PHASE 1: MANDATORY CONTACT GATE (EMAIL + PHONE FIRST) */}
          {phase === "contact" && (
            <form onSubmit={handleStartCheck} className="space-y-5">
              <div>
                <h3 className="font-heading font-bold text-lg text-foreground">
                  Step 1: Enter your contact details to begin
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Provide your email address and phone / WhatsApp number first so
                  we can assess your eligibility for{" "}
                  <strong className="text-foreground">{config.shortTitle}</strong>{" "}
                  and follow up with your action plan.
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="eligibility-email"
                    className="block text-sm font-semibold text-foreground"
                  >
                    Email Address <span className="text-[#EA7C01]">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="eligibility-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (contactError) setContactError("");
                      }}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg text-sm text-foreground focus:ring-2 focus:ring-primary/25 focus:border-primary outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="eligibility-phone"
                    className="block text-sm font-semibold text-foreground"
                  >
                    Phone / WhatsApp Number <span className="text-[#EA7C01]">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="eligibility-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (contactError) setContactError("");
                      }}
                      placeholder="+233 24 000 0000"
                      className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg text-sm text-foreground focus:ring-2 focus:ring-primary/25 focus:border-primary outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              {contactError && (
                <p className="text-sm font-medium text-destructive">{contactError}</p>
              )}

              <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
                <ShieldCheck className="w-4 h-4 text-[#EA7C01] flex-shrink-0" />
                <span>
                  {totalCount} quick questions: {coreCount} core 2027 IRCC criteria
                  plus {admissibilityCount} checks on police clearance, medicals,
                  {pathwayId === "study-pr" ? " and" : " licensing, proof of work and"}{" "}
                  passport history. Instant result with your action items.
                </span>
              </div>

              <div className="pt-2 flex justify-end">
                <Button
                  type="submit"
                  size="lg"
                  className="w-full sm:w-auto bg-[#EA7C01] hover:bg-[#D16E00] text-white font-heading font-semibold rounded-xl px-7"
                >
                  Continue to Eligibility Check
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </div>
            </form>
          )}

          {/* PHASE 2: PATHWAY-SPECIFIC QUESTIONS */}
          {phase === "questions" && currentQuestion && (
            <div className="space-y-6">
              {/* Top status & progress bar */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-heading font-semibold uppercase tracking-wider text-primary">
                    Question {questionIndex + 1} of {totalCount} |{" "}
                    {currentQuestion.group === "admissibility"
                      ? "Admissibility: "
                      : ""}
                    {currentQuestion.criterion}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPhase("contact")}
                    className="text-muted-foreground hover:text-primary underline underline-offset-2 transition-colors"
                  >
                    {email}
                  </button>
                </div>
                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#EA7C01] transition-all duration-300"
                    style={{
                      width: `${((questionIndex + 1) / totalCount) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Question text */}
              <div>
                <h3 className="font-heading font-bold text-lg sm:text-xl text-foreground leading-snug">
                  {currentQuestion.prompt}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 leading-relaxed">
                  {currentQuestion.hint}
                </p>
              </div>

              {/* Selectable Answer Options */}
              <div className="space-y-3">
                {currentQuestion.options.map((opt) => {
                  const selected = answers[currentQuestion.id] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelectOption(currentQuestion.id, opt.value)}
                      className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center justify-between gap-4 group ${
                        selected
                          ? "border-[#EA7C01] bg-[#EA7C01]/5"
                          : "border-border bg-card hover:border-primary hover:bg-muted/40"
                      }`}
                    >
                      <span className="text-sm font-medium text-foreground leading-snug">
                        {opt.label}
                      </span>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-[#EA7C01] group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                    </button>
                  );
                })}
              </div>

              {/* Back Navigation */}
              <div className="pt-2 border-t border-border flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    if (questionIndex > 0) setQuestionIndex((prev) => prev - 1);
                    else setPhase("contact");
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-heading font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
                <span className="text-xs text-muted-foreground">
                  Select an option to continue
                </span>
              </div>
            </div>
          )}

          {/* PHASE 3: ELIGIBILITY VERDICT */}
          {phase === "result" && (
            <div className="space-y-6">
              {/* Verdict Banner */}
              <div
                className={`rounded-xl p-5 border ${
                  isEligible
                    ? "bg-[#0B1E36] text-white border-[#EA7C01]"
                    : "bg-muted/60 text-foreground border-border"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  {isEligible ? (
                    <CheckCircle2 className="w-7 h-7 text-[#EA7C01] flex-shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-7 h-7 text-destructive flex-shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span
                        className={`text-xs font-heading font-bold uppercase tracking-[0.16em] ${
                          isEligible ? "text-[#EA7C01]" : "text-destructive"
                        }`}
                      >
                        {isEligible ? "Eligible" : "Not Currently Eligible"}
                      </span>
                      <span
                        className={`text-xs font-medium ${
                          isEligible ? "text-white/70" : "text-muted-foreground"
                        }`}
                      >
                        {passedCount} of {totalCount} criteria met
                      </span>
                    </div>
                    <h3
                      className={`font-heading font-bold text-lg sm:text-xl leading-snug ${
                        isEligible ? "text-white" : "text-foreground"
                      }`}
                    >
                      {isEligible
                        ? `You qualify for ${config.shortTitle}`
                        : `You have ${totalCount - passedCount} gap${
                            totalCount - passedCount > 1 ? "s" : ""
                          } for ${config.shortTitle}`}
                    </h3>
                    <p
                      className={`text-sm leading-relaxed ${
                        isEligible ? "text-white/80" : "text-muted-foreground"
                      }`}
                    >
                      {isEligible
                        ? config.nextStepEligible
                        : config.nextStepIneligible}
                    </p>
                    {actionCount > 0 && (
                      <p
                        className={`text-sm font-medium flex items-start gap-2 pt-1 ${
                          isEligible ? "text-[#EA7C01]" : "text-foreground"
                        }`}
                      >
                        <TriangleAlert className="w-4 h-4 mt-0.5 flex-shrink-0 text-[#EA7C01]" />
                        <span>
                          {actionCount} action item{actionCount > 1 ? "s" : ""} to
                          complete before you file (police clearance, medicals,
                          licensing or documents). See the details below.
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Criterion-by-Criterion Breakdown, grouped */}
              {ROW_GROUPS.map((group) => {
                const rows = evaluationRows.filter((r) => r.group === group.id);
                if (rows.length === 0) return null;
                return (
                  <div key={group.id} className="space-y-1.5">
                    <p className="text-xs font-heading font-semibold uppercase tracking-wider text-muted-foreground">
                      {group.label}
                    </p>
                    <div className="border-t border-border">
                      {rows.map((row) => (
                        <div
                          key={row.id}
                          className="py-3.5 border-b border-border flex items-start gap-3"
                        >
                          {row.status === "met" && (
                            <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                          )}
                          {row.status === "action" && (
                            <TriangleAlert className="w-4 h-4 text-[#EA7C01] flex-shrink-0 mt-0.5" />
                          )}
                          {row.status === "gap" && (
                            <XCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-heading font-semibold uppercase tracking-wider text-foreground">
                                {row.criterion}
                              </span>
                              <span
                                className={`text-[11px] font-heading font-semibold uppercase tracking-wider flex-shrink-0 ${
                                  row.status === "met"
                                    ? "text-primary"
                                    : row.status === "action"
                                      ? "text-[#EA7C01]"
                                      : "text-destructive"
                                }`}
                              >
                                {row.status === "met"
                                  ? "Met"
                                  : row.status === "action"
                                    ? "Action needed"
                                    : "Gap"}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {row.selectedLabel}
                            </p>
                            {row.status === "gap" && row.gapNote && (
                              <p className="text-xs text-destructive mt-1 leading-relaxed">
                                {row.gapNote}
                              </p>
                            )}
                            {row.status === "action" && row.actionNote && (
                              <p className="text-xs text-foreground/80 mt-1 leading-relaxed">
                                {row.actionNote}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}

              {/* Alternative Pathways (especially useful if Not Eligible) */}
              {!isEligible && config.alternatives.length > 0 && (
                <div className="space-y-2.5">
                  <p className="text-xs font-heading font-semibold uppercase tracking-wider text-muted-foreground">
                    Check an alternative 2027 pathway
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {config.alternatives.map((altId) => (
                      <button
                        key={altId}
                        type="button"
                        onClick={() => switchPathway(altId)}
                        className="p-3.5 rounded-xl border border-border bg-card hover:border-[#EA7C01] text-left transition-colors flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="text-sm font-heading font-semibold text-foreground">
                            {PATHWAY_CHECKERS[altId].shortTitle}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Run instant check
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#EA7C01] flex-shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Saved lead confirmation + Final Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <ClipboardCheck className="w-4 h-4 text-[#EA7C01] flex-shrink-0" />
                  <span>
                    {leadSent
                      ? `Result logged for ${email}`
                      : `Contact: ${email}`}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setQuestionIndex(0);
                      setAnswers({});
                      setPhase("questions");
                    }}
                    className="border-border text-foreground hover:border-primary font-heading font-medium rounded-xl"
                  >
                    <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                    Retake
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      onOpenChange(false);
                      onOpenFullApplication();
                    }}
                    className="bg-[#EA7C01] hover:bg-[#D16E00] text-white font-heading font-semibold rounded-xl px-5"
                  >
                    {isEligible ? "Start Full Application" : "Speak With an Advisor"}
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CanadaEligibilityChecker;
