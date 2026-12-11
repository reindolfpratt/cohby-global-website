/**
 * Canada 2027 eligibility checker: questions, scoring and requirement text.
 *
 * Copy rules:
 * - Prompts and option labels must be answerable by an ordinary applicant in
 *   Ghana. No IRCC jargon (NOC, TEER, CLB, ECA, PGWP, PAL) in prompts or labels.
 * - `requirement` text is shown to the applicant as "what your application
 *   will need". Keep it short and plain.
 * - `internalNote` / `gapNote` explain the detail to the Cohby team and are
 *   written into the private Salesforce field.
 */

export type PathwayId = "rcip" | "aip" | "pnp" | "education" | "french-ee" | "study-pr";

export interface EligibilityOption {
  value: string;
  label: string;
  /** false = hard blocker for this pathway today */
  passes: boolean;
  /** Plain explanation of a blocker (shown to applicant if not eligible, and internally) */
  gapNote?: string;
  /** Follow-up the team must handle for this applicant (internal only) */
  internalNote?: string;
  /** Applicant-facing requirement that replaces the question's default */
  requirement?: string;
}

export type QuestionGroup = "core" | "admissibility";

export interface EligibilityQuestion {
  id: string;
  /** Short plain label, used in the progress bar and the internal summary */
  criterion: string;
  prompt: string;
  hint: string;
  group?: QuestionGroup;
  /** Applicant-facing requirement this question maps to (default for all options) */
  requirement?: string;
  options: EligibilityOption[];
}

export interface PathwayCheckerConfig {
  id: PathwayId;
  title: string;
  shortTitle: string;
  subtitle: string;
  /** Shown under "You qualify" */
  eligibleMessage: string;
  /** Shown when there is at least one blocker */
  ineligibleMessage: string;
  alternatives: PathwayId[];
  questions: EligibilityQuestion[];
}

export type CriterionStatus = "met" | "action" | "gap";

export const optionStatus = (opt?: EligibilityOption): CriterionStatus => {
  if (!opt || !opt.passes) return "gap";
  return opt.internalNote ? "action" : "met";
};

/* ------------------------------------------------------------------ */
/* Shared admissibility questions (asked on every pathway)             */
/* ------------------------------------------------------------------ */

const policeQuestion = (opts?: { hint?: string; requirement?: string }): EligibilityQuestion => ({
  id: "police",
  criterion: "Police Record",
  group: "admissibility",
  prompt: "Do you have a clean criminal record?",
  hint:
    opts?.hint ??
    "Canada asks every adult applicant for a police clearance certificate from Ghana, and from any other country you have lived in for 6 months or more since age 18.",
  requirement:
    opts?.requirement ??
    "Police clearance certificate from the Ghana Police Service (CID), plus any country you have lived in for 6+ months since age 18, for you and your spouse",
  options: [
    {
      value: "clean_have",
      label: "Yes, and I already have a recent Ghana police clearance certificate",
      passes: true,
    },
    {
      value: "clean_pending",
      label: "Yes, but I have not applied for a police clearance certificate yet",
      passes: true,
      internalNote:
        "Police certificate not yet obtained. Start the Ghana Police CID clearance (fingerprint-based) and check for any other country lived in 6+ months since age 18 (e.g. UK, Nigeria, UAE). Allow several weeks.",
    },
    {
      value: "record",
      label: "No, I have been convicted, charged or arrested (in Ghana or another country)",
      passes: false,
      gapNote:
        "A criminal record can affect your application, but it is not always the end of the road. Some people can still apply after a legal review, so speak to us before you do anything else.",
      internalNote:
        "Possible criminal inadmissibility. Get full details (offence, country, date, sentence) and assess criminal rehabilitation / deemed rehabilitation or legal opinion before any filing.",
    },
  ],
});

const medicalQuestion = (opts?: { hint?: string; requirement?: string; readyNote?: string }): EligibilityQuestion => ({
  id: "medical",
  criterion: "Health",
  group: "admissibility",
  prompt: "Does anyone in your family have a serious health condition that needs ongoing treatment?",
  hint:
    opts?.hint ??
    "Everyone in your family, including a spouse or children who will stay in Ghana, does a medical exam with a Canada-approved doctor in Ghana.",
  requirement:
    opts?.requirement ??
    "Immigration medical exam with a Canada-approved doctor in Ghana for you, your spouse and your children (even those staying in Ghana)",
  options: [
    {
      value: "done",
      label: "No, and I already did a Canada immigration medical in the last 12 months",
      passes: true,
    },
    {
      value: "ready",
      label: "No serious health conditions in my family",
      passes: true,
      internalNote:
        opts?.readyNote ??
        "Immigration medical exam (IME) still to be done with an IRCC panel physician when instructed. Include ALL family members, including non-accompanying dependants, or they cannot be sponsored later. Results valid 12 months.",
    },
    {
      value: "condition",
      label: "Yes, someone in my family has a serious or long-term health condition",
      passes: true,
      requirement:
        "Immigration medical exam for every family member, plus medical reports for the existing health condition",
      internalNote:
        "Health condition declared. Not an automatic refusal, but assess IRCC 'excessive demand' risk: collect diagnosis, treatment and cost details and specialist reports before filing.",
    },
  ],
});

const historyQuestion = (): EligibilityQuestion => ({
  id: "history",
  criterion: "Passport & Visa History",
  group: "admissibility",
  prompt: "Which best describes your passport and past visa applications?",
  hint:
    "Being refused a visa before does not stop you from applying again. It just needs to be declared and handled properly.",
  requirement: "A valid Ghana passport, and all past visa refusals declared on your forms",
  options: [
    {
      value: "clean",
      label: "I have a valid passport and have never been refused a visa or overstayed",
      passes: true,
    },
    {
      value: "renew",
      label: "I have never been refused, but my passport has expired or expires within 2 years",
      passes: true,
      requirement: "A renewed Ghana passport (yours has expired or expires soon)",
      internalNote:
        "Passport expired or expiring within 2 years. Renew via the Ghana Passport Office before filing; visas cannot be issued beyond passport expiry.",
    },
    {
      value: "refused",
      label: "I have been refused a visa before (Canada, UK, US, Schengen, etc.) or overstayed a visa",
      passes: true,
      requirement:
        "A valid Ghana passport, and your previous visa refusal(s) declared and addressed in the new application",
      internalNote:
        "Previous refusal and/or overstay. Get refusal letters (or GCMS notes for Canada), declare every one on the forms and address the refusal reasons in the new file. Omission = misrepresentation.",
    },
    {
      value: "banned",
      label: "I was found to have given false information or documents on a visa application in the last 5 years, or I was deported from Canada",
      passes: false,
      gapNote:
        "Past false-information findings or a deportation can block a new application for a period of time. Speak to us so we can review your case and the earliest date you can apply.",
      internalNote:
        "Misrepresentation finding (5-year bar under A40) or prior removal (may need ARC). Full case review required before any filing.",
    },
  ],
});

const workEvidenceQuestion = (): EligibilityQuestion => ({
  id: "work_evidence",
  criterion: "Proof of Work",
  group: "admissibility",
  prompt: "Can you get documents that prove your work experience?",
  hint:
    "For example: a reference letter from your employer describing your job, plus payslips, SSNIT statements or bank statements showing your salary.",
  requirement:
    "Employer reference letters describing your duties, hours and salary, backed by payslips, SSNIT records or bank statements",
  options: [
    {
      value: "full",
      label: "Yes, I can get reference letters and payslips, SSNIT records or bank statements",
      passes: true,
    },
    {
      value: "partial",
      label: "Partly. I can get a letter, but I have few payslips or was paid in cash",
      passes: true,
      internalNote:
        "Weak proof of employment (cash pay / missing payslips or SSNIT). Build alternative evidence: bank statements, GRA tax records, appointment/promotion letters, contracts. Ensure letter duties match the target NOC.",
    },
    {
      value: "none",
      label: "No, I cannot get any letters or proof of my work",
      passes: false,
      gapNote:
        "Canada needs proof that your work experience is real, such as letters and salary records. Speak to us about other documents that may work for your situation.",
      internalNote:
        "No verifiable work evidence. High refusal risk on any worker pathway; explore alternatives or study route.",
    },
  ],
});

/**
 * Occupation question in plain words. We work out the Canadian licence or
 * certification from the answer instead of asking applicants about it.
 */
const occupationQuestion = (opts?: { hint?: string }): EligibilityQuestion => ({
  id: "occupation",
  criterion: "Your Job",
  group: "admissibility",
  prompt: "What kind of work do you do?",
  hint:
    opts?.hint ??
    "Pick the closest match. Some jobs need a Canadian licence or certificate before you can work in them, and we will plan this for you.",
  options: [
    {
      value: "teacher",
      label: "Teacher (kindergarten, primary, JHS or SHS)",
      passes: true,
      requirement:
        "Canadian teaching certificate from the province you move to (we start this with your NTC licence and transcripts)",
      internalNote:
        "Teacher (NOC 41220/41221). Regulated: provincial teacher certification (e.g. OCT, BC TCB, NS Teacher Certification). Collect NTC licence + good standing letter, sealed B.Ed transcripts, GES posting letters.",
    },
    {
      value: "ece",
      label: "Nursery / early childhood teacher, special-needs teacher or teaching assistant",
      passes: true,
      requirement:
        "Early childhood educator registration in your new province, where your role needs it",
      internalNote:
        "ECE / special-needs instructor / teacher assistant (NOC 42202/42203/43100). ECE is regulated (e.g. Ontario College of ECE, BC ECE Registry, Alberta ECE certification); TA and special-needs roles usually not licensed.",
    },
    {
      value: "nurse",
      label: "Nurse or midwife",
      passes: true,
      requirement:
        "Canadian nursing (or midwifery) licence: credential assessment, provincial registration and a licensing exam",
      internalNote:
        "Nurse/midwife (NOC 31301/32101/31303). Regulated: NNAS -> provincial college (CNO, NSCN, BCCNM...) -> NCLEX-RN or REx-PN. Midwives via provincial midwifery college + bridging. Get NMC Ghana verification and school-sent transcripts. Start ASAP: longest lead time.",
    },
    {
      value: "health_pro",
      label: "Doctor, pharmacist, lab scientist or other health professional",
      passes: true,
      requirement: "Canadian licence for your health profession before you can practise",
      internalNote:
        "Regulated health professional. Physicians: MCC/physiciansapply.ca + provincial college / practice-ready assessment. Pharmacists: PEBC. Med lab: CSMLS. Confirm exact profession and regulator.",
    },
    {
      value: "care",
      label: "Care aide, caregiver or nurse assistant",
      passes: true,
      requirement: "A recognised care aide certificate (some provinces, like BC, also require registration)",
      internalNote:
        "Care aide / PSW / caregiver (NOC 33102/44101). Mostly unregulated; BC requires Care Aide Registry. Employers often want a PSW/HCA certificate. 44101 is TEER 4: not Express Entry, AIP/RCIP/PNP only.",
    },
    {
      value: "trade",
      label: "Electrician, plumber, welder, mechanic, carpenter or other trade",
      passes: true,
      requirement:
        "Canadian trade certification (required by law for electricians and plumbers in most provinces)",
      internalNote:
        "Skilled trade. Electricians (72200) and plumbers (72300) are compulsory trades in most provinces: trade equivalency assessment + Red Seal/provincial exam. Welders: CWB tickets. Auto service techs compulsory in ON/AB. Collect CTVET/NVTI certificates and Energy Commission licence if held.",
    },
    {
      value: "professional",
      label: "Engineer, accountant, social worker or similar professional",
      passes: true,
      requirement:
        "Professional registration in Canada for your field (for example engineering or accounting bodies)",
      internalNote:
        "Professional (engineer 213xx: P.Eng via PEO/APEGA etc., can work as EIT; accountant 11100: CPA for public practice; social worker 41300: provincial college). Confirm exact occupation.",
    },
    {
      value: "driver",
      label: "Driver (truck, bus or heavy vehicle)",
      passes: true,
      requirement: "Canadian commercial driving licence, taken after you arrive",
      internalNote:
        "Truck driver (NOC 73300). Ghana licence not exchangeable: provincial Class 1/AZ with mandatory entry-level training in Canada.",
    },
    {
      value: "other",
      label: "Cook, hospitality, factory or food processing, farm, IT, office or other work",
      passes: true,
      internalNote:
        "Occupation generally unregulated. Confirm exact NOC and TEER (TEER 5 roles are not eligible for AIP or Express Entry).",
    },
  ],
});

/** Admissibility block used by every worker / permanent residence pathway */
const workerAdmissibility = (opts?: { includeOccupation?: boolean }): EligibilityQuestion[] => [
  ...(opts?.includeOccupation === false ? [] : [occupationQuestion()]),
  workEvidenceQuestion(),
  policeQuestion(),
  medicalQuestion(),
  historyQuestion(),
];

/* ------------------------------------------------------------------ */
/* Shared core questions                                               */
/* ------------------------------------------------------------------ */

const EE_FUNDS_REQUIREMENT =
  "Proof of settlement funds: CAD 15,263 (~GHS 125,200) single or CAD 28,362 (~GHS 232,600) for a family of 4";

const expressEntryFundsQuestion = (): EligibilityQuestion => ({
  id: "funds",
  criterion: "Settlement Funds",
  prompt:
    "Can you show CAD 15,263 (~GHS 125,200) single or CAD 28,362 (~GHS 232,600) for a family of 4 in your bank account?",
  hint: "This shows you can support yourself when you first arrive. It is not a fee: the money stays yours.",
  requirement: EE_FUNDS_REQUIREMENT,
  options: [
    {
      value: "ready",
      label: "Yes, I have this amount",
      passes: true,
    },
    {
      value: "building",
      label: "Not yet, but I am saving toward it",
      passes: true,
      internalNote: "Settlement funds still being built. Plan a 6-month bank statement history before filing.",
    },
    {
      value: "no",
      label: "No, I will not be able to show this amount",
      passes: false,
      gapNote:
        "This route needs CAD 15,263 for a single person. The Atlantic Immigration route needs much less (CAD 3,815).",
    },
  ],
});

/* ------------------------------------------------------------------ */
/* Pathways                                                            */
/* ------------------------------------------------------------------ */

export const PATHWAY_CHECKERS: Record<PathwayId, PathwayCheckerConfig> = {
  rcip: {
    id: "rcip",
    title: "Rural Community Immigration Program (RCIP)",
    shortTitle: "RCIP (Rural Towns)",
    subtitle: "5,500 permanent places in 2027 across 14 designated smaller towns.",
    eligibleMessage:
      "Your profile meets the main requirements for Canada's rural towns route. Below is everything your application will need. Our team prepares all of it with you and connects you with the right towns and employers.",
    ineligibleMessage:
      "Right now there is something holding you back on this route, but it can often be fixed, or another route may suit you better. Talk to us and we will find the best way forward.",
    alternatives: ["aip", "study-pr"],
    questions: [
      {
        id: "education",
        criterion: "Education",
        prompt: "What is your highest completed level of education?",
        hint: "Secondary school (WASSCE / SHS) or higher is accepted.",
        requirement: "Your certificates and transcripts, verified by WES (we handle this)",
        options: [
          { value: "degree", label: "University degree, HND or diploma", passes: true },
          { value: "secondary", label: "Secondary school certificate (WASSCE / SHS)", passes: true },
          {
            value: "below_secondary",
            label: "I did not complete secondary school",
            passes: false,
            gapNote: "This route needs at least a completed secondary school certificate (WASSCE / SHS).",
          },
        ],
      },
      {
        id: "experience",
        criterion: "Work Experience",
        prompt: "Have you worked full-time (paid) for at least 1 year in the last 3 years?",
        hint: "Rural towns especially need nurses, care aides, teachers, tradespeople, cooks and food processing workers.",
        requirement: "At least 1 year of paid full-time work in the last 3 years",
        options: [
          {
            value: "yes_priority",
            label: "Yes, in healthcare, teaching, a trade, hospitality or food processing",
            passes: true,
          },
          { value: "yes_other", label: "Yes, in another job", passes: true },
          {
            value: "no",
            label: "No, less than 1 year",
            passes: false,
            gapNote: "This route needs at least 1 year of paid full-time work in the last 3 years.",
          },
        ],
      },
      {
        id: "language",
        criterion: "English Test",
        prompt: "Are you ready to take an English test (IELTS General or PTE Core)?",
        hint: "Most rural town jobs need only a basic to moderate score, roughly 4.0 to 5.0 in each IELTS section.",
        requirement: "English test result (IELTS General or PTE Core), usually around 4.0 to 5.0 in each section",
        options: [
          { value: "has_score", label: "I already have a result from the last 2 years", passes: true },
          {
            value: "will_sit",
            label: "I speak English well and can take the test",
            passes: true,
            internalNote: "Language test not yet taken. Book IELTS General or PTE Core; target CLB 4 (TEER 4–5) to CLB 6 (TEER 0–1).",
          },
          {
            value: "not_ready",
            label: "My English is weak and I am not ready for a test",
            passes: false,
            gapNote: "An English (or French) test is required. We can help you prepare and decide when to take it.",
          },
        ],
      },
      {
        id: "funds",
        criterion: "Settlement Funds",
        prompt:
          "Can you show CAD 10,507 (~GHS 86,200) single or CAD 19,524 (~GHS 160,100) for a family of 4 in your bank account?",
        hint: "This shows you can support yourself when you first arrive. It is not a fee: the money stays yours.",
        requirement:
          "Proof of settlement funds: CAD 10,507 (~GHS 86,200) single or CAD 19,524 (~GHS 160,100) for a family of 4",
        options: [
          { value: "ready", label: "Yes, I have this amount", passes: true },
          {
            value: "building",
            label: "Not yet, but I am saving toward it",
            passes: true,
            internalNote: "Settlement funds still being built. Plan a steady bank statement history before filing.",
          },
          {
            value: "no",
            label: "No, I will not be able to show this amount",
            passes: false,
            gapNote: "This route needs CAD 10,507 for a single person. The Atlantic Immigration route needs much less (CAD 3,815).",
          },
        ],
      },
      {
        id: "town_commitment",
        criterion: "Living in a Small Town",
        prompt: "Are you happy to live and work in a smaller Canadian town (not Toronto or Vancouver)?",
        hint: "This route is for 14 participating towns. You need a full-time job offer from an approved employer there.",
        requirement:
          "A full-time job offer from an approved employer in one of the 14 towns, and a recommendation from that town",
        options: [
          {
            value: "have_offer",
            label: "Yes, and I already have an offer or interview with an employer there",
            passes: true,
          },
          {
            value: "willing",
            label: "Yes, I am happy to live in a smaller town",
            passes: true,
            internalNote: "No job offer yet. Match to designated employers in the 14 RCIP communities and their priority occupation lists.",
          },
          {
            value: "no",
            label: "No, I only want to live in a big city",
            passes: false,
            gapNote: "This route is only for people who will live and work in one of the 14 participating towns.",
          },
        ],
      },
      ...workerAdmissibility(),
    ],
  },

  aip: {
    id: "aip",
    title: "Atlantic Immigration Program (AIP)",
    shortTitle: "Atlantic Immigration",
    subtitle: "6,000 places/yr from 2027 across NS, NB, PEI & NL with Canada's lowest settlement funds.",
    eligibleMessage:
      "Your profile meets the main requirements for the Atlantic Immigration route. Below is everything your application will need. Our team prepares all of it with you and helps you reach approved Atlantic employers.",
    ineligibleMessage:
      "Right now there is something holding you back on this route, but it can often be fixed, or another route may suit you better. Talk to us and we will find the best way forward.",
    alternatives: ["rcip", "study-pr"],
    questions: [
      {
        id: "experience",
        criterion: "Work Experience",
        prompt: "Have you worked full-time (paid) for at least 1 year in the last 5 years?",
        hint: "Most skilled, technical, healthcare, teaching, care and service jobs count. General labourer jobs usually do not.",
        requirement: "At least 1 year of paid full-time work in the last 5 years",
        options: [
          { value: "yes_1yr", label: "Yes, at least 1 year", passes: true },
          {
            value: "atlantic_grad",
            label: "I recently graduated from a college or university in Atlantic Canada",
            passes: true,
          },
          {
            value: "no",
            label: "No, less than 1 year",
            passes: false,
            gapNote: "This route needs at least 1 year of paid full-time work in the last 5 years.",
          },
        ],
      },
      {
        id: "education",
        criterion: "Education",
        prompt: "What is your highest completed level of education?",
        hint: "Secondary school (WASSCE / SHS) is enough for most jobs. Professional jobs need a diploma or degree.",
        requirement: "Your certificates and transcripts, verified by WES (we handle this)",
        options: [
          { value: "post_secondary", label: "University degree, HND or diploma", passes: true },
          { value: "secondary", label: "Secondary school certificate (WASSCE / SHS)", passes: true },
          {
            value: "none",
            label: "I did not complete secondary school",
            passes: false,
            gapNote: "This route needs at least a completed secondary school certificate (WASSCE / SHS).",
          },
        ],
      },
      {
        id: "language",
        criterion: "English Test",
        prompt: "Are you ready to take an English test (IELTS General or PTE Core)?",
        hint: "The Atlantic route has some of Canada's lowest score requirements, roughly 4.0 to 5.0 in each IELTS section.",
        requirement: "English test result (IELTS General or PTE Core), usually around 4.0 to 5.0 in each section",
        options: [
          { value: "has_score", label: "I already have a result from the last 2 years", passes: true },
          {
            value: "ready",
            label: "I speak English well and can take the test",
            passes: true,
            internalNote: "Language test not yet taken. Target CLB 4 (TEER 4) or CLB 5 (TEER 0–3).",
          },
          {
            value: "no",
            label: "My English is weak and I am not ready for a test",
            passes: false,
            gapNote: "An English (or French) test is required. We can help you prepare and decide when to take it.",
          },
        ],
      },
      {
        id: "funds",
        criterion: "Settlement Funds",
        prompt:
          "Can you show CAD 3,815 (~GHS 31,300) single or CAD 7,090 (~GHS 58,100) for a family of 4 in your bank account?",
        hint: "This is the lowest amount of any Canadian permanent residence route. The money stays yours.",
        requirement:
          "Proof of settlement funds: CAD 3,815 (~GHS 31,300) single or CAD 7,090 (~GHS 58,100) for a family of 4",
        options: [
          { value: "ready", label: "Yes, I have this amount", passes: true },
          {
            value: "building",
            label: "Not yet, but I am saving toward it",
            passes: true,
            internalNote: "Settlement funds still being built. Plan a steady bank statement history before filing.",
          },
          {
            value: "no",
            label: "No, I will not be able to show this amount",
            passes: false,
            gapNote: "This route needs at least CAD 3,815 for a single person (CAD 7,090 for a family of 4).",
          },
        ],
      },
      {
        id: "atlantic_intent",
        criterion: "Living in Atlantic Canada",
        prompt:
          "Are you happy to live and work in Nova Scotia, New Brunswick, Prince Edward Island or Newfoundland & Labrador?",
        hint: "You need a full-time job offer from an approved Atlantic employer. No LMIA is needed.",
        requirement:
          "A full-time job offer from an approved Atlantic employer, plus a settlement plan and provincial endorsement",
        options: [
          {
            value: "yes",
            label: "Yes, I want to live in Atlantic Canada",
            passes: true,
            internalNote: "Confirm job offer status; match to designated AIP employers. Settlement plan + provincial endorsement needed.",
          },
          {
            value: "no",
            label: "No, I do not want to live in those provinces",
            passes: false,
            gapNote: "This route is only for people who will live and work in one of the 4 Atlantic provinces.",
          },
        ],
      },
      ...workerAdmissibility(),
    ],
  },

  pnp: {
    id: "pnp",
    title: "Provincial Nominee Programs (PNP)",
    shortTitle: "Provincial Nominees",
    subtitle: "95,000 places/yr from 2027, the largest share of Canadian economic PR seats.",
    eligibleMessage:
      "Your profile fits Canada's provincial nominee routes. Below is everything your application will need. Our team matches you to the right province and prepares your full file.",
    ineligibleMessage:
      "Right now there is something holding you back on this route, but it can often be fixed, or another route may suit you better. Talk to us and we will find the best way forward.",
    alternatives: ["aip", "study-pr"],
    questions: [
      {
        id: "sector",
        criterion: "Your Field",
        prompt: "What field do you work in?",
        hint: "Provinces most want teachers, healthcare workers, tradespeople, construction workers, farm workers and tech workers.",
        options: [
          {
            value: "priority",
            label: "Teaching, healthcare, a trade, construction or tech",
            passes: true,
          },
          {
            value: "other_skilled",
            label: "Another job that needs a diploma, degree or trade training",
            passes: true,
          },
          {
            value: "none",
            label: "I do not have skilled work experience yet",
            passes: false,
            gapNote: "Most provincial worker routes need skilled work in a job the province is short of (or study in that province).",
          },
        ],
      },
      {
        id: "experience",
        criterion: "Work Experience",
        prompt: "How long have you worked full-time (paid) in your job?",
        hint: "Most provinces ask for at least 1 to 2 years, backed by reference letters.",
        requirement: "At least 1 to 2 years of full-time paid work in your job",
        options: [
          { value: "2plus", label: "2 years or more", passes: true },
          { value: "1to2", label: "1 to 2 years", passes: true },
          {
            value: "under1",
            label: "Less than 1 year",
            passes: false,
            gapNote: "Provincial worker routes generally need at least 1 full year of continuous work.",
          },
        ],
      },
      {
        id: "language",
        criterion: "English Test",
        prompt: "What IELTS General score do you think you could get in each section?",
        hint: "Not sure? Pick your best guess. A higher score opens more provinces.",
        requirement: "English test result (IELTS General or PTE Core), usually 5.0 to 6.0+ in each section",
        options: [
          { value: "clb7", label: "6.0 or higher in each section", passes: true },
          {
            value: "clb5_6",
            label: "Around 5.0 to 5.5 in each section",
            passes: true,
            internalNote: "Expected CLB 5–6: limits to base provincial streams; Express Entry-linked PNP streams usually need CLB 7.",
          },
          {
            value: "below5",
            label: "Below 5.0",
            passes: false,
            gapNote: "Most provincial routes need around 5.0 or higher in each section. We can help you prepare.",
          },
        ],
      },
      {
        id: "education",
        criterion: "Education",
        prompt: "Do you have a degree, HND, diploma or trade certificate?",
        hint: "Make sure the name on your certificates matches your passport.",
        requirement: "Your certificates and transcripts, verified by WES (we handle this)",
        options: [
          { value: "yes", label: "Yes", passes: true },
          {
            value: "no",
            label: "No, I do not have any of these",
            passes: false,
            gapNote: "Provincial skilled worker routes usually need a diploma, degree or trade certificate.",
          },
        ],
      },
      {
        id: "provincial_connection",
        criterion: "Link to a Province",
        prompt: "Which of these applies to you?",
        hint: "For example: a job offer, a close relative living in a province, or being open to provincial recruitment drives.",
        requirement: "A nomination from a Canadian province (we identify which province suits you)",
        options: [
          {
            value: "offer_or_family",
            label: "I have a job offer in Canada, or a close relative living there",
            passes: true,
            internalNote: "Has job offer or close relative in a province: check MPNP (relative) and employer-driven streams.",
          },
          {
            value: "recruitment_ready",
            label: "Neither, but I am open to any province that wants my skills",
            passes: true,
            internalNote: "No provincial tie: target recruitment missions (e.g. NB), SINP occupation lists, Express Entry-aligned streams.",
          },
          {
            value: "none",
            label: "I only want a specific big city and am not open to other provinces",
            passes: false,
            gapNote: "Provincial routes reward people willing to settle where the province needs them.",
          },
        ],
      },
      ...workerAdmissibility(),
    ],
  },

  education: {
    id: "education",
    title: "Teachers & Educators (Express Entry Education Draws)",
    shortTitle: "Teachers & Educators",
    subtitle:
      "IRCC Express Entry Education category, with no Canadian job offer or Canadian teaching licence needed to receive an invitation.",
    eligibleMessage:
      "Your profile meets the main requirements for Canada's teacher and educator draws. Below is everything your application will need. Our team builds your Express Entry profile and prepares your full file.",
    ineligibleMessage:
      "Right now there is something holding you back on this route, but it can often be fixed, or another route may suit you better. Talk to us and we will find the best way forward.",
    alternatives: ["pnp", "rcip"],
    questions: [
      {
        id: "teaching_noc",
        criterion: "Your Teaching Role",
        prompt: "Which best describes your job?",
        hint: "Pick the role that matches what you actually do day to day.",
        options: [
          {
            value: "k12_teacher",
            label: "Teacher at kindergarten, primary, JHS or SHS level",
            passes: true,
            requirement:
              "Canadian teaching certificate from your new province before you start teaching (not needed to be invited)",
            internalNote:
              "NOC 41220/41221. Provincial teacher certification needed to be hired (not for ITA). Collect NTC licence + good standing, sealed B.Ed transcripts.",
          },
          {
            value: "ece_special_ta",
            label: "Nursery / early childhood teacher, special-needs teacher or teaching assistant",
            passes: true,
            requirement:
              "Early childhood educator registration in your new province where your role needs it (not needed to be invited)",
            internalNote:
              "NOC 42202/42203/43100. ECE regulated provincially; TA and special-needs roles usually not licensed.",
          },
          {
            value: "other_role",
            label: "University or college lecturer, or school admin (not teaching)",
            passes: false,
            gapNote:
              "These draws are for school teachers, early childhood educators, special-needs teachers and teaching assistants. Lecturers and admin staff may suit another route.",
          },
        ],
      },
      {
        id: "experience_12m",
        criterion: "Teaching Experience",
        prompt: "Have you worked in that role, paid and full-time, for at least 12 months in the last 3 years?",
        hint: "Your experience can be in Ghana or anywhere else. Canadian experience is not needed.",
        requirement: "At least 12 months of paid full-time work in your teaching role in the last 3 years",
        options: [
          { value: "yes_12m", label: "Yes, 12 months or more", passes: true },
          {
            value: "under_12m",
            label: "No, less than 12 months",
            passes: false,
            gapNote: "These draws need at least 12 months of paid full-time work in the role within the last 3 years.",
          },
        ],
      },
      {
        id: "language",
        criterion: "English Test",
        prompt: "Could you score at least 6.0 in each section of IELTS General (or the PTE Core equivalent)?",
        hint: "6.0 in every section is the minimum. A higher score gives you a better chance of being invited.",
        requirement: "English test result: at least 6.0 in each IELTS General section (or PTE Core equivalent)",
        options: [
          { value: "has_clb7", label: "Yes, I already have this score from the last 2 years", passes: true },
          {
            value: "ready_clb7",
            label: "Yes, I believe I can get this score",
            passes: true,
            internalNote: "Test not yet taken; target CLB 7 minimum, CLB 9+ for CRS.",
          },
          {
            value: "below_clb7",
            label: "No, I do not think I can reach 6.0 yet",
            passes: false,
            gapNote:
              "This route needs at least 6.0 in each section. Rural and Atlantic routes accept lower scores, or we can help you prepare.",
          },
        ],
      },
      {
        id: "education_credential",
        criterion: "Education",
        prompt: "What is your highest teaching or academic qualification?",
        hint: "A Canadian teaching licence is not needed to be invited.",
        requirement: "Your degree or diploma and transcripts, verified by WES (we handle this)",
        options: [
          {
            value: "masters_plus",
            label: "Master's degree, or two qualifications (e.g. B.Ed plus a diploma)",
            passes: true,
          },
          { value: "degree_diploma", label: "Bachelor's degree, Diploma in Basic Education or HND", passes: true },
          {
            value: "no_postsec",
            label: "Secondary school only",
            passes: false,
            gapNote: "Teacher profiles need a degree or teaching diploma.",
          },
        ],
      },
      expressEntryFundsQuestion(),
      ...workerAdmissibility({ includeOccupation: false }),
    ],
  },

  "french-ee": {
    id: "french-ee",
    title: "French & Express Entry Category Draws",
    shortTitle: "French & Express Entry",
    subtitle: "12% French PR target outside Quebec, with no Canadian job offer required.",
    eligibleMessage:
      "Your profile is a strong fit for French-speaker and Express Entry draws. Below is everything your application will need. Our team builds your profile, books your tests and prepares your full file.",
    ineligibleMessage:
      "Right now there is something holding you back on this route, but it can often be fixed, or another route may suit you better. Talk to us and we will find the best way forward.",
    alternatives: ["education", "pnp"],
    questions: [
      {
        id: "french_level",
        criterion: "French",
        prompt: "How good is your French?",
        hint: "You would take the TEF Canada or TCF Canada test, for example at Alliance Française in Accra.",
        requirement: "French test result (TEF Canada or TCF Canada), plus an English test if you have one",
        options: [
          {
            value: "nclc7",
            label: "Good: I can speak, read and write French comfortably",
            passes: true,
          },
          {
            value: "nclc5_studying",
            label: "Basic or learning: I could reach a good level within about a year",
            passes: true,
            internalNote: "French below NCLC 7 now: Francophone Community Pilot possible at NCLC 5; target NCLC 7 for French EE draws.",
          },
          {
            value: "none",
            label: "I do not speak French and do not plan to learn",
            passes: false,
            gapNote: "French draws need a good French level. If you do not speak French, the teacher, provincial or Atlantic routes may suit you.",
          },
        ],
      },
      {
        id: "education",
        criterion: "Education",
        prompt: "What is your highest completed qualification?",
        hint: "Higher qualifications earn more points.",
        requirement: "Your degree or diploma and transcripts, verified by WES (we handle this)",
        options: [
          { value: "masters_plus", label: "Master's, PhD, or two qualifications", passes: true },
          { value: "bachelors_diploma", label: "Bachelor's degree, HND or diploma", passes: true },
          {
            value: "secondary_only",
            label: "Secondary school only",
            passes: false,
            gapNote: "Express Entry profiles from abroad generally need at least a diploma or degree.",
          },
        ],
      },
      {
        id: "skilled_work",
        criterion: "Work Experience",
        prompt:
          "Have you worked full-time (paid) for at least 1 year in a row in a skilled job, one that needs a diploma, degree or trade training?",
        hint: "The year must be continuous and in one main job.",
        requirement: "At least 1 continuous year of full-time paid work in a skilled job",
        options: [
          { value: "yes", label: "Yes", passes: true },
          {
            value: "no",
            label: "No",
            passes: false,
            gapNote: "Express Entry needs at least 1 continuous year of full-time skilled work.",
          },
        ],
      },
      expressEntryFundsQuestion(),
      {
        id: "outside_quebec",
        criterion: "Where You Will Live",
        prompt: "Do you plan to live outside Quebec (e.g. Ontario, New Brunswick, Manitoba, Alberta)?",
        hint: "Quebec runs its own separate immigration system.",
        options: [
          { value: "yes", label: "Yes, outside Quebec", passes: true },
          {
            value: "no",
            label: "No, I only want to live in Quebec",
            passes: false,
            gapNote: "These draws are for people settling outside Quebec. Quebec has its own programs.",
          },
        ],
      },
      ...workerAdmissibility(),
    ],
  },

  "study-pr": {
    id: "study-pr",
    title: "Study-to-PR in Smaller Provinces",
    shortTitle: "Study-to-PR",
    subtitle: "Public universities & Master's programs aligned with post-study provincial PR.",
    eligibleMessage:
      "You are ready for our Canada study-to-PR track. Below is everything your application will need. Our team chooses the right school and program with you and handles your admission and study permit.",
    ineligibleMessage:
      "A few things need attention before you apply to study in Canada. Talk to us and we will find the best way forward.",
    alternatives: ["aip", "rcip"],
    questions: [
      {
        id: "academics",
        criterion: "Education",
        prompt: "What is your highest completed qualification?",
        hint: "Master's and PhD students have the easiest study permit rules and the best options for a spouse.",
        requirement: "Your certificates and transcripts for admission (and WES evaluation where needed)",
        options: [
          { value: "bachelors", label: "Bachelor's degree or HND (I want a Master's or postgraduate)", passes: true },
          { value: "wassce", label: "WASSCE / SHS (I want a degree or diploma)", passes: true },
          {
            value: "incomplete",
            label: "I have not completed secondary school yet",
            passes: false,
            gapNote: "Canadian universities need a completed WASSCE (for undergraduate) or a degree / HND (for postgraduate).",
          },
        ],
      },
      {
        id: "public_pgwp",
        criterion: "Type of School",
        prompt: "Are you open to a public university or college in a smaller province?",
        hint: "Only certain public programs let you work in Canada after graduating, which is the path to permanent residence. We choose these for you.",
        requirement:
          "Admission to a public university or college program that leads to a post-graduation work permit",
        options: [
          { value: "yes", label: "Yes", passes: true },
          {
            value: "no",
            label: "No, I only want a specific private college or short course",
            passes: false,
            gapNote: "Moving from study to permanent residence needs a public program that qualifies for a post-graduation work permit.",
          },
        ],
      },
      {
        id: "english",
        criterion: "English",
        prompt: "Can you meet the school's English requirement?",
        hint: "Some schools accept your WASSCE English grade; others ask for IELTS Academic (often 6.5).",
        requirement: "English proof for admission: WASSCE English grade or IELTS Academic, depending on the school",
        options: [
          {
            value: "ready",
            label: "Yes, I have good WASSCE English or can take IELTS Academic",
            passes: true,
          },
          {
            value: "not_ready",
            label: "No, my English is weak and I cannot take a test",
            passes: false,
            gapNote: "Universities require proof of English. We can help you prepare.",
          },
        ],
      },
      {
        id: "funding",
        criterion: "Funding",
        prompt: "Do you (or a sponsor) have money for first-year fees and living costs?",
        hint: "Canada asks for first-year tuition plus about CAD 22,895 for living costs for a single student (outside Quebec).",
        requirement: "Proof of funds for first-year tuition plus about CAD 22,895 living costs",
        options: [
          { value: "funded", label: "Yes, from my savings or a sponsor", passes: true },
          {
            value: "planning",
            label: "Partly, and I am planning savings, a scholarship or a loan",
            passes: true,
            internalNote: "Partially funded: plan sponsor docs / loan / scholarship and the bank statement timeline.",
          },
          {
            value: "no_funds",
            label: "No funding at all",
            passes: false,
            gapNote: "A study permit needs proof of first-year fees and living costs. Worker routes like Atlantic Immigration need much less money upfront.",
          },
        ],
      },
      {
        id: "intake",
        criterion: "Start Date",
        prompt: "When do you want to start studying in Canada?",
        hint: "Applying 6 to 9 months ahead leaves time for admission, provincial approval and your visa.",
        options: [
          { value: "2026_2027", label: "Within the next 2 years", passes: true },
          {
            value: "just_browsing",
            label: "Not within the next 2 years",
            passes: false,
            gapNote: "We are currently admitting for the next two intakes. Talk to us when you are closer to your start date.",
          },
        ],
      },
      policeQuestion({
        hint: "A police certificate is not always needed for a study permit, but Canada can ask for one, and you will need one later for permanent residence.",
        requirement: "Police clearance certificate from the Ghana Police Service (CID), if requested, and later for permanent residence",
      }),
      medicalQuestion({
        hint: "Students from Ghana usually do a medical exam with a Canada-approved doctor in Ghana before applying.",
        requirement: "Medical exam with a Canada-approved doctor in Ghana before you apply",
        readyNote:
          "Upfront IME needed (Ghana is a designated country for stays over 6 months). Book with an IRCC panel physician shortly before study permit submission.",
      }),
      historyQuestion(),
    ],
  },
};

export const PATHWAY_ORDER: PathwayId[] = ["rcip", "aip", "pnp", "education", "french-ee", "study-pr"];

/* ------------------------------------------------------------------ */
/* Evaluation helpers                                                  */
/* ------------------------------------------------------------------ */

export interface EvaluatedCriterion {
  id: string;
  criterion: string;
  group: QuestionGroup;
  answer: string;
  status: CriterionStatus;
  requirement?: string;
  gapNote?: string;
  internalNote?: string;
}

export const evaluateAnswers = (
  config: PathwayCheckerConfig,
  answers: Record<string, string>
): EvaluatedCriterion[] =>
  config.questions.map((q) => {
    const opt = q.options.find((o) => o.value === answers[q.id]);
    return {
      id: q.id,
      criterion: q.criterion,
      group: q.group ?? "core",
      answer: opt?.label ?? "Not answered",
      status: optionStatus(opt),
      requirement: opt?.requirement ?? q.requirement,
      gapNote: opt?.gapNote,
      internalNote: opt?.internalNote,
    };
  });

/** Plain-text brief for the private Salesforce "Applicant Requirements (Internal)" field */
export const buildInternalRequirements = (
  config: PathwayCheckerConfig,
  rows: EvaluatedCriterion[],
  contact: { email: string; phone: string }
): string => {
  const gaps = rows.filter((r) => r.status === "gap");
  const actions = rows.filter((r) => r.status === "action");
  const eligible = gaps.length === 0;
  const date = new Date().toISOString().slice(0, 10);

  const lines: string[] = [
    "CANADA 2027 ELIGIBILITY CHECK (INTERNAL)",
    `Pathway: ${config.title}`,
    `Result: ${eligible ? "ELIGIBLE" : "NOT CURRENTLY ELIGIBLE"} | ${rows.length - gaps.length}/${rows.length} criteria met | Blockers: ${gaps.length} | Follow-ups: ${actions.length}`,
    `Contact: ${contact.email} | ${contact.phone}`,
    `Checked: ${date}`,
    "",
  ];

  if (gaps.length) {
    lines.push("BLOCKERS (resolve or switch pathway):");
    gaps.forEach((r) => {
      lines.push(`- ${r.criterion}: ${r.answer}`);
      const note = r.internalNote ?? r.gapNote;
      if (note) lines.push(`  > ${note}`);
    });
    lines.push("");
  }

  if (actions.length) {
    lines.push("FOLLOW-UPS FOR THIS APPLICANT:");
    actions.forEach((r) => {
      lines.push(`- ${r.criterion}: ${r.answer}`);
      if (r.internalNote) lines.push(`  > ${r.internalNote}`);
    });
    lines.push("");
  }

  const reqs = rows.filter((r) => r.requirement).map((r) => r.requirement as string);
  if (reqs.length) {
    lines.push("FULL REQUIREMENTS CHECKLIST:");
    reqs.forEach((req) => lines.push(`[ ] ${req}`));
    lines.push("");
  }

  lines.push("ALL ANSWERS:");
  rows.forEach((r) =>
    lines.push(`- ${r.criterion}: ${r.answer} [${r.status === "met" ? "OK" : r.status === "action" ? "FOLLOW-UP" : "BLOCKER"}]`)
  );

  if (config.alternatives.length) {
    lines.push("");
    lines.push(
      `Alternatives to consider: ${config.alternatives.map((a) => PATHWAY_CHECKERS[a].shortTitle).join(", ")}`
    );
  }

  return lines.join("\n");
};
