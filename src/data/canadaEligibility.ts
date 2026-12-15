/**
 * Canada 2027 eligibility checker: plain-English customer questions, concise
 * applicant results, and a comprehensive technical advisor brief for Salesforce.
 *
 * Copy rules:
 * - Customer-facing text (`title`, `subtitle`, `prompt`, `hint`, `label`,
 *   `customerItem`, `gapNote`) must use everyday English with ZERO Canadian
 *   immigration jargon (no IRCC, NOC, TEER, CLB, NCLC, WES, ECA, LMIA, PGWP,
 *   PAL, Express Entry, or "province / NS / NB / PEI / NL").
 * - Technical fields (`technicalCriterion`, `internalNote`, `internalChecklist`,
 *   `pathwayAdvisorContext`) are NEVER shown to customers; they are compiled
 *   into the internal Salesforce "Advisor Case Brief (Internal)" field.
 */

export type PathwayId =
  | "uk-iec"
  | "rcip"
  | "aip"
  | "pnp"
  | "education"
  | "skilled-ee"
  | "french-ee"
  | "study-pr";

export interface EligibilityOption {
  value: string;
  /** Plain-English answer shown to the applicant */
  label: string;
  /** false = hard blocker for this pathway today */
  passes: boolean;
  /** Short, plain-English blocker explanation shown to applicant if ineligible */
  gapNote?: string;
  /** Short 1-line customer requirement (overrides question default when selected) */
  customerItem?: string;
  /** Detailed technical advisor note written ONLY to the private Salesforce dossier */
  internalNote?: string;
  /** Detailed technical checklist item written ONLY to the private Salesforce dossier */
  internalChecklist?: string;
  /** Flags high-risk legal/admissibility cases for Tier 3 prioritization in Salesforce */
  highRiskFlag?: boolean;
}

export type QuestionGroup = "core" | "admissibility";

export interface EligibilityQuestion {
  id: string;
  /** Short plain-English label shown in the customer progress bar */
  criterion: string;
  /** Full technical criterion label used ONLY in the private Salesforce dossier */
  technicalCriterion: string;
  /** Plain-English question prompt shown to the applicant */
  prompt: string;
  /** Short everyday helper line shown under the prompt */
  hint: string;
  group?: QuestionGroup;
  /** Short 1-line customer-facing checklist item (deduplicated to 3–5 items on results) */
  customerItem?: string;
  /** Detailed technical requirement written ONLY to the private Salesforce dossier */
  internalChecklist?: string;
  options: EligibilityOption[];
}

export interface PathwayCheckerConfig {
  id: PathwayId;
  /** Plain-English pathway heading shown to the applicant */
  title: string;
  /** Short tab label */
  shortTitle: string;
  /** Plain-English 1-sentence description shown in the modal header */
  subtitle: string;
  /** Full technical IRCC pathway name written ONLY to Salesforce */
  internalTitle: string;
  /** Technical baseline & fee context written ONLY to Salesforce */
  internalBaseline: string;
  /** Short reassuring summary shown to eligible applicants */
  eligibleMessage: string;
  /** Short reassuring summary shown when there is a blocker */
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
/* Applicant origin: passport / citizenship + country of residence.     */
/* Canada's PR and English-test rules are the same for every applicant; */
/* only the home-country documents, offices and test venues differ.     */
/* ------------------------------------------------------------------ */

export type PassportCitizenship = "United Kingdom" | "Ghana" | "Other";

export const PASSPORT_OPTIONS: PassportCitizenship[] = ["United Kingdom", "Ghana", "Other"];

/** Country-of-residence quick picks (free text is accepted via "Other"). */
export const RESIDENCE_OPTIONS = ["United Kingdom", "Ghana", "Other"] as const;

export interface ApplicantProfile {
  citizenship: PassportCitizenship | "";
  /** Country of residence, written to the standard Lead.Country field */
  residence: string;
}

export const isUkCitizen = (profile?: Partial<ApplicantProfile>): boolean =>
  profile?.citizenship === "United Kingdom";

/** Pathways an applicant can see. The UK Working Holiday unlocks only for British citizens. */
export const visiblePathways = (profile?: Partial<ApplicantProfile>): PathwayId[] =>
  PATHWAY_ORDER.filter((id) => id !== "uk-iec" || isUkCitizen(profile));

/** Alternatives shown on the results screen, with the UK Working Holiday offered to British citizens. */
export const alternativesFor = (
  config: PathwayCheckerConfig,
  profile?: Partial<ApplicantProfile>
): PathwayId[] => {
  const base = config.alternatives.filter((id) => id !== "uk-iec" || isUkCitizen(profile));
  if (isUkCitizen(profile) && config.id !== "uk-iec" && !base.includes("uk-iec")) {
    return ["uk-iec", ...base];
  }
  return base;
};

const livesIn = (profile: Partial<ApplicantProfile> | undefined, country: string) =>
  (profile?.residence ?? "").trim().toLowerCase() === country.toLowerCase();

const hasTie = (profile: Partial<ApplicantProfile> | undefined, country: PassportCitizenship) =>
  profile?.citizenship === country || livesIn(profile, country);

/** Customer-facing replacements for generic checklist items, by origin (plain English). */
const localizeCustomerItem = (item: string | undefined, profile?: Partial<ApplicantProfile>) => {
  if (!item) return item;
  const uk = hasTie(profile, "United Kingdom");
  const gh = hasTie(profile, "Ghana");
  if (!uk && !gh) return item;
  const police = uk && gh
    ? "UK (ACRO) and Ghana Police certificates"
    : uk
    ? "UK police certificate (ACRO)"
    : "Ghana Police CID certificate";
  if (item === "Valid passport, police check & medical checkup") return `Valid passport, ${police} & medical checkup`;
  if (item === "Renewed passport, police check & medical checkup") return `Renewed passport, ${police} & medical checkup`;
  return item;
};

interface OriginNotes {
  /** Short label for the Salesforce brief header */
  label: string;
  /** Technical, internal-only checklist lines */
  checklist: string[];
}

/** Internal advisor notes per origin. A Ghanaian living in the UK gets both sets of documents. */
export const buildOriginNotes = (profile?: Partial<ApplicantProfile>): OriginNotes => {
  const citizenship = profile?.citizenship || "Not stated";
  const residence = profile?.residence?.trim() || "Not stated";
  const ukCitizen = profile?.citizenship === "United Kingdom";
  const ghCitizen = profile?.citizenship === "Ghana";
  const ukResident = livesIn(profile, "United Kingdom");
  const ghResident = livesIn(profile, "Ghana");
  const lines: string[] = [];

  // Police certificates
  const police: string[] = [];
  if (ukCitizen || ukResident) police.push("UK: ACRO Police Certificate (apply online at acro.police.uk; allow 10 working days standard)");
  if (ghCitizen || ghResident) police.push("Ghana: Police CID fingerprint clearance certificate (CID HQ Accra or Ghana Police e-Services)");
  if (!ukCitizen && !ghCitizen) police.push(`Country of citizenship (${citizenship}): national police certificate per IRCC country instructions`);
  if (residence !== "Not stated" && !ukResident && !ghResident && residence.toLowerCase() !== citizenship.toLowerCase())
    police.push(`Country of residence (${residence}): national police certificate per IRCC country instructions`);
  lines.push(`<b>Police certificates:</b> ${police.join("; ")}; plus every other country lived in 6+ months since age 18 (applicant & spouse).`);

  // Passport
  if (ukCitizen) lines.push("<b>Passport:</b> British citizen passport (HM Passport Office); 2+ years validity before filing. Check name matches birth certificate, deed poll or marriage certificate.");
  else if (ghCitizen) lines.push("<b>Passport:</b> Ghana passport (Ghana Passport Office); 2+ years validity before filing.");
  else lines.push("<b>Passport:</b> National passport with 2+ years validity before filing.");

  // Name consistency
  if (ghCitizen || ghResident)
    lines.push("<b>Name-consistency check:</b> Identical spelling across passport, birth certificate, WAEC/WASSCE certificates and university degrees (statutory declaration if mismatched).");
  if (ukCitizen || ukResident)
    lines.push("<b>Name-consistency check:</b> Identical names across passport, birth certificate, GCSE/A-level certificates, degree, and any deed poll or marriage certificate.");
  if (!(ghCitizen || ghResident) && !(ukCitizen || ukResident))
    lines.push("<b>Name-consistency check:</b> Identical spelling across passport, birth certificate, school certificates and degrees (statutory declaration if mismatched).");

  // Work evidence
  if (ghCitizen || ghResident) lines.push("<b>Work evidence (Ghana):</b> Employer letters + payslips, SSNIT statements, GRA tax records or bank salary credits.");
  if (ukCitizen || ukResident) lines.push("<b>Work evidence (UK):</b> Employer letters + payslips, P60s, and HMRC employment history (personal tax account).");

  // English test: no exemption for anyone
  lines.push("<b>English test:</b> IELTS General Training, CELPIP-General or PTE Core is required for PR even for British citizens and holders of English-taught degrees (no nationality or degree exemption).");

  // Medical
  if (ukResident) lines.push("<b>Medical:</b> IRCC panel physician in the UK when instructed (no upfront IME for UK residents on most temporary routes unless working in health, childcare or education).");
  else if (ghResident) lines.push("<b>Medical:</b> IRCC panel physician in Ghana; upfront IME required for study permits and stays over 6 months (designated country). Include ALL family members.");
  else lines.push("<b>Medical:</b> IRCC panel physician in the country of residence; check the designated-country list for upfront IME.");

  // Biometrics
  if (ukResident) lines.push("<b>Biometrics:</b> VFS Global Canada visa application centre in the UK (book the nearest centre; verify current locations before booking).");
  else if (ghResident) lines.push("<b>Biometrics:</b> VFS Global Accra (relocated Sep 2026; verify current address before booking).");
  else lines.push("<b>Biometrics:</b> Nearest VFS Global Canada visa application centre in the country of residence.");

  // UK Working Holiday screening
  if (ukCitizen) lines.push("<b>UK citizen:</b> Also screen the IEC Working Holiday (British citizens aged 18 to 35, open work permit up to 24 months, no job offer or English test needed).");

  return { label: `${citizenship} passport · resides in ${residence}`, checklist: lines };
};

/* ------------------------------------------------------------------ */
/* Shared admissibility questions (plain English for customers,        */
/* deeply detailed technical notes for the Salesforce advisor brief)   */
/* ------------------------------------------------------------------ */

const policeQuestion = (opts?: {
  hint?: string;
  internalChecklist?: string;
}): EligibilityQuestion => ({
  id: "police",
  criterion: "Background Check",
  technicalCriterion: "Police Clearance Certificates (Criminal Admissibility)",
  group: "admissibility",
  prompt: "Do you have a clean police record?",
  hint:
    opts?.hint ??
    "Canada asks adults for a police clearance certificate before approving your application.",
  customerItem: "Valid passport, police check & medical checkup",
  internalChecklist:
    opts?.internalChecklist ??
    "Police clearance certificate from the applicant's country of citizenship and residence (see Origin-Specific Document Notes for the issuing authority) + certificates from every country lived in 6+ months since age 18 (applicant & spouse).",
  options: [
    {
      value: "clean_have",
      label: "Yes, and I already have a recent police clearance certificate",
      passes: true,
    },
    {
      value: "clean_pending",
      label: "Yes, I have a clean record (I just have not applied for the certificate yet)",
      passes: true,
      internalNote:
        "Clean record declared, but police certificate(s) not yet obtained. Instruct applicant to apply to the issuing authority for their country (see Origin-Specific Document Notes: e.g. ACRO for the UK, Ghana Police CID for Ghana), PLUS obtain certificates from every country lived in for 6+ months since age 18. Allow several weeks so they are ready when IRCC asks.",
    },
    {
      value: "record",
      label: "No, I have a past arrest, charge or conviction",
      passes: false,
      highRiskFlag: true,
      gapNote:
        "A past arrest or conviction needs a private review before you apply. Speak to our team first.",
      internalNote:
        "CRIMINAL INADMISSIBILITY RISK (IRPA s.36). Do NOT file until reviewed. Collect exact offence, country, date, sentence/completion date, and court disposition; assess deemed rehabilitation vs. individual criminal rehabilitation or licensed Canadian immigration legal opinion.",
    },
  ],
});

const medicalQuestion = (opts?: {
  hint?: string;
  internalChecklist?: string;
  readyNote?: string;
}): EligibilityQuestion => ({
  id: "medical",
  criterion: "Health Check",
  technicalCriterion: "Immigration Medical Exam (IME: IRCC Panel Physician)",
  group: "admissibility",
  prompt: "Does anyone in your family have a serious long-term health condition?",
  hint:
    opts?.hint ??
    "Applicants and their immediate family do a standard medical checkup with a Canada-approved doctor in their country.",
  customerItem: "Valid passport, police check & medical checkup",
  internalChecklist:
    opts?.internalChecklist ??
    "Immigration Medical Exam (IME) with an IRCC-approved panel physician in the country of residence for principal applicant, spouse, and ALL dependent children (including non-accompanying dependants).",
  options: [
    {
      value: "done",
      label: "No, and I already did a Canada medical checkup in the last year",
      passes: true,
    },
    {
      value: "ready",
      label: "No serious health conditions in my family",
      passes: true,
      internalNote:
        opts?.readyNote ??
        "IME still to be completed with an IRCC panel physician in the country of residence when IRCC instructs. CRITICAL: include every family member (spouse & all children), even non-accompanying dependants staying in the home country, skipping a non-accompanying dependant permanently blocks sponsoring them later (R117(9)(d)). Results valid 12 months.",
    },
    {
      value: "condition",
      label: "Yes, someone in my family has a serious or ongoing health condition",
      passes: true,
      highRiskFlag: true,
      customerItem: "Medical checkup & doctor's reports",
      internalChecklist:
        "IME for all family members + specialist medical reports, diagnosis, and annual treatment cost estimates for IRCC medical admissibility assessment.",
      internalNote:
        "MEDICAL ADMISSIBILITY REVIEW NEEDED. Health condition declared, not an automatic refusal, but must assess IRCC 'excessive demand on health/social services' threshold (IRPA s.38). Collect specialist diagnosis, current medication/treatment plan, and estimated annual care cost before filing.",
    },
  ],
});

const historyQuestion = (): EligibilityQuestion => ({
  id: "history",
  criterion: "Passport & Travel",
  technicalCriterion: "Passport Validity & Immigration / Visa Refusal History",
  group: "admissibility",
  prompt: "Which best describes your passport and past visa applications?",
  hint:
    "A past visa refusal does not automatically stop you, we just need to know so we handle it properly.",
  customerItem: "Valid passport, police check & medical checkup",
  internalChecklist:
    "Passport with 2+ years validity + full declaration & explanation of any prior visa refusals or overstays (plus statutory declaration if name differs across passport, school certificates and degree).",
  options: [
    {
      value: "clean",
      label: "I have a valid passport and have never been refused a visa",
      passes: true,
    },
    {
      value: "renew",
      label: "No visa refusals, but my passport is expired or expires within 2 years",
      passes: true,
      customerItem: "Renewed passport, police check & medical checkup",
      internalChecklist:
        "Renew passport immediately via the issuing passport office (see Origin-Specific Document Notes; at least 2 years' validity recommended) + check name consistency across passport, birth certificate, school certificates, and degree.",
      internalNote:
        "PASSPORT EXPIRING / EXPIRED (<2 years validity). Advise immediate renewal with the issuing passport office before submission, IRCC cannot issue a visa/permit beyond passport expiry. Also audit exact spelling consistency across passport, birth certificate, school-leaving certificates, and university transcripts.",
    },
    {
      value: "refused",
      label: "I have had a visa refusal or overstay in the past (any country)",
      passes: true,
      customerItem: "Passport & past visa history review",
      internalChecklist:
        "Collect all past visa refusal letters (and order GCMS notes if prior Canada refusal) + draft honest statutory declaration / Letter of Explanation addressing prior refusal grounds.",
      internalNote:
        "PRIOR VISA REFUSAL / OVERSTAY DECLARED. Must declare EVERY refusal (Canada, UK, US, Schengen, etc.) and any overstay on all forms, omitting even one triggers a 5-year misrepresentation ban under IRPA s.40. Request refusal letters (or ATIP/GCMS notes for Canada) and explicitly rebut earlier refusal grounds in the new application.",
    },
    {
      value: "banned",
      label: "I had a 5-year visa ban for false documents, or was deported from Canada",
      passes: false,
      highRiskFlag: true,
      gapNote:
        "A past ban or deportation needs a private review to check when you can legally apply again.",
      internalNote:
        "HARD ADMISSIBILITY BLOCK: MISREPRESENTATION BAR (IRPA A40, 5-year ban) OR PRIOR REMOVAL (may require Authorization to Return to Canada / ARC). Do NOT submit any application until ban expiry date and legal remedy are confirmed.",
    },
  ],
});

const workEvidenceQuestion = (): EligibilityQuestion => ({
  id: "work_evidence",
  criterion: "Work Records",
  technicalCriterion: "Proof of Work Experience (NOC Letters, Payslips, Pension & Tax Records)",
  group: "admissibility",
  prompt: "Can you get documents showing your work history?",
  hint:
    "For example: a letter from your employer, payslips, pension or tax records, or bank statements showing your pay.",
  customerItem: "Work reference letters & pay records",
  internalChecklist:
    "Employer reference letters on company letterhead (job title, NOC-aligned duties, hours/week, salary, exact dates) corroborated by payslips, pension/social-security contribution records, bank salary credits, or tax records (see Origin-Specific Document Notes).",
  options: [
    {
      value: "full",
      label: "Yes, I can get employer letters plus payslips, pension, tax or bank records",
      passes: true,
    },
    {
      value: "partial",
      label: "Partly: I can get a letter, but I have few payslips or was paid in cash",
      passes: true,
      internalNote:
        "WEAK PROOF OF EMPLOYMENT (incomplete payslips / missing pension or tax records / cash salary). Leading IRCC refusal trigger for worker files. Build corroborating pack: signed appointment/promotion/contract letters, tax clearance or payroll tax receipts (e.g. Ghana GRA/SSNIT, UK HMRC P60s), bank deposit patterns, company registration/employer contact verification, and verify letter duties strictly match the target NOC 2021 lead statement.",
    },
    {
      value: "none",
      label: "No, I cannot get any letters or proof of my work",
      passes: false,
      gapNote:
        "Canada requires proof of your work history. Talk to our team about alternative documents or study options.",
      internalNote:
        "NO VERIFIABLE WORK EVIDENCE. Very high refusal risk on all economic/worker pathways (RCIP, AIP, PNP, Express Entry). Pivot applicant to Study-to-PR or help establish formal documented employment before filing.",
    },
  ],
});

/**
 * Everyday job selector. Customers just pick what they do; the backend
 * Salesforce dossier automatically maps exact NOC 2021 codes, TEER levels,
 * Canadian licensing bodies, and origin-specific (UK / Ghana / other) documents.
 */
const occupationQuestion = (opts?: { hint?: string }): EligibilityQuestion => ({
  id: "occupation",
  criterion: "Your Job",
  technicalCriterion: "Occupation Classification (NOC 2021 / TEER & Canadian Licensing)",
  group: "admissibility",
  prompt: "What kind of work do you do?",
  hint:
    opts?.hint ??
    "Pick the closest match. Our advisors check all Canadian job rules and licences for you.",
  options: [
    {
      value: "teacher",
      label: "School teacher (kindergarten, primary or secondary)",
      passes: true,
      customerItem: "Canadian work registration (guided by our team)",
      internalChecklist:
        "NOC 41220 (Secondary) / 41221 (Elementary/KG) · TEER 1: Collect home teaching licence/registration + letter of good standing (Ghana: NTC licence, GES appointment/posting letters, SSNIT records; UK: TRN/QTS record from the Teaching Regulation Agency or GTC Scotland registration, plus DBS/PVG), sealed B.Ed/PGDE/PGCE transcripts; map provincial teacher certification (OCT, BC TCB, NS Teacher Certification).",
      internalNote:
        "TEACHER: NOC 41220 / 41221 (TEER 1). Also eligible for Express Entry Education Category draws (no job offer needed for ITA). Regulated profession in Canada: provincial teacher certification (e.g. OCT, BC TCB, NS Teacher Certification) required before teaching hire, NOT required to receive ITA. Collect teaching licence/registration + letter of good standing (Ghana: NTC + GES letters; UK: QTS/TRN or GTCS), sealed university transcripts and employer appointment letters.",
    },
    {
      value: "ece",
      label: "Nursery teacher, early childhood educator or teaching assistant",
      passes: true,
      customerItem: "Canadian work registration (guided by our team)",
      internalChecklist:
        "NOC 42202 (ECE, TEER 2) / 42203 (Special-Needs, TEER 2) / 43100 (TA, TEER 3): ECE registration per target province (Ontario College of ECE, BC ECE Registry, Alberta ECE); collect ECE diploma/degree transcripts and letters listing ages 0–6 duties & hours.",
      internalNote:
        "EARLY CHILDHOOD / EDUCATION SUPPORT: NOC 42202 / 42203 (TEER 2) or 43100 (TEER 3). Eligible for Express Entry Education Category AND on nearly every RCIP town list. ECEs require provincial registration (CECE/BC/AB); teaching assistants & special-needs instructors are generally unregulated.",
    },
    {
      value: "nurse",
      label: "Nurse or midwife",
      passes: true,
      customerItem: "Canadian work registration (guided by our team)",
      internalChecklist:
        "NOC 31301 (RN, TEER 1) / 32101 (LPN, TEER 2) / 31303 (Midwife, TEER 1): Start NNAS assessment early + home nursing regulator verification (NMC Ghana / NMC UK) + school-sent transcripts -> provincial college (CNO, NSCN, BCCNM) -> NCLEX-RN / REx-PN. Note: RNs/LPNs can also accept AIP/RCIP nurse aide (33102) or home support (44101) offers.",
      internalNote:
        "NURSE / MIDWIFE: NOC 31301 / 32101 / 31303 (TEER 1–2). Regulated with LONGEST lead time: start NNAS (National Nursing Assessment Service) + home nursing regulator verification (NMC Ghana / NMC UK) + sealed nursing college transcripts immediately -> provincial nursing college -> NCLEX-RN / REx-PN. Fast-track employer option: RNs/LPNs can use experience for AIP/RCIP nurse aide (NOC 33102) or home support worker (NOC 44101) offers while completing licensing.",
    },
    {
      value: "health_pro",
      label: "Doctor, pharmacist, lab scientist or other healthcare specialist",
      passes: true,
      customerItem: "Canadian work registration (guided by our team)",
      internalChecklist:
        "Regulated healthcare specialist: Verify exact NOC & Canadian regulator (Physicians: MCC/physiciansapply.ca + PRA; Pharmacists: PEBC; Med Lab Technologists: CSMLS) + home regulator good standing (e.g. Ghana MDC / Pharmacy Council; UK GMC / GPhC / HCPC).",
      internalNote:
        "REGULATED HEALTHCARE SPECIALIST (Express Entry Healthcare Category eligible). Confirm exact NOC & regulator immediately: Physicians (MCC / physiciansapply.ca + provincial Practice-Ready Assessment), Pharmacists (PEBC), Medical Lab Technologists (CSMLS). High licensing lead time.",
    },
    {
      value: "care",
      label: "Care aide, caregiver or nursing assistant",
      passes: true,
      internalChecklist:
        "NOC 33102 (Nurse Aide/Orderly, TEER 3) or 44101 (Home Support Worker, TEER 4): Verify care certificate; note BC Care Aide Registry if targeting BC. Note: Home Care Worker pilots closed; target RCIP towns & AIP employers.",
      internalNote:
        "CARE AIDE / PSW / CAREGIVER: NOC 33102 (TEER 3) or 44101 (TEER 4). Note: Federal Caregiver Pilots are CLOSED, route via RCIP towns (most list 33102/44101) or AIP designated employers. NOC 44101 (TEER 4) is NOT Express Entry eligible. Mostly unregulated except BC Care Aide Registry; employers prefer PSW/HCA training certificate.",
    },
    {
      value: "trade",
      label: "Electrician, plumber, welder, mechanic, carpenter or skilled trade",
      passes: true,
      customerItem: "Canadian trade certificate (guided by our team)",
      internalChecklist:
        "Skilled Trade (e.g. Electrician 72200, Plumber 72300, Welder 72106, Carpenter 72310, Mechanic 72410: TEER 2): Collect trade certificates (Ghana: CTVET/NVTI, Energy Commission licence; UK: NVQ/City & Guilds, JIB/ECS card), apprenticeship/employer hours; assess compulsory trade Red Seal / provincial equivalency exam.",
      internalNote:
        "SKILLED TRADE (TEER 2). Electricians (72200) and Plumbers (72300) are compulsory trades in most provinces (require Trade Equivalency Assessment + Red Seal / provincial exam); Welders need CWB tickets; Auto Mechanics compulsory in ON/AB. Strong fit for Express Entry Trades draws, Saskatchewan, Alberta Rural Renewal, and RCIP. Collect trade certificates (CTVET/NVTI, NVQ/City & Guilds) and documented trade hours.",
    },
    {
      value: "professional",
      label: "Engineer, accountant, social worker or similar professional",
      passes: true,
      customerItem: "Canadian work registration (guided by our team)",
      internalChecklist:
        "Professional (Engineer 213xx: P.Eng via PEO/APEGA or EIT entry; Accountant 11100: CPA Canada for public practice; Social Worker 41300: provincial college): Confirm exact NOC & target provincial/tech stream.",
      internalNote:
        "REGULATED PROFESSIONAL: Confirm exact NOC: Engineers (213xx: P.Eng via PEO/APEGA, can work as EIT under supervision), Accountants (11100: CPA needed only for public accounting; bookkeepers/analysts unregulated), Social Workers (41300: provincial college). Check Saskatchewan Tech Talent, Newfoundland Priority Skills, and RCIP business lists.",
    },
    {
      value: "driver",
      label: "Truck, bus or heavy-vehicle driver",
      passes: true,
      customerItem: "Canadian commercial driving licence (after arrival)",
      internalChecklist:
        "Transport Truck Driver (NOC 73300 · TEER 3): Foreign commercial licences (incl. Ghana and UK) are NOT exchangeable for Class 1 / AZ; requires provincial Class 1 / AZ commercial licence with MELT training in Canada. Target PNP/RCIP transport employers.",
      internalNote:
        "COMMERCIAL DRIVER: NOC 73300 (TEER 3). Foreign commercial licences (Ghana, UK and others) are NOT directly exchangeable in Canada; applicant must complete provincial Class 1 / AZ licence + Mandatory Entry-Level Training (MELT) upon arrival. Verify clean driving record (Ghana DVLA / UK DVLA abstract) and long-haul verifiable hours.",
    },
    {
      value: "other",
      label: "Cook, hospitality, food processing, farming, IT, office or other work",
      passes: true,
      internalChecklist:
        "Confirm exact NOC 2021 code & TEER level (NOTE: Cooks removed from Express Entry Trades list in 2026; Agriculture EE category retired; TEER 5 roles eligible ONLY under RCIP, NOT AIP or Express Entry).",
      internalNote:
        "GENERALLY UNREGULATED OCCUPATION: Must verify exact NOC 2021 code & TEER level on discovery call. Critical 2026–2027 rules: Cooks were removed from Express Entry Trades draws; Agriculture EE category retired; TEER 5 jobs (food processing/cleaning/farm labour) qualify under RCIP (CLB 4) but NOT AIP (TEER 0–4) or Express Entry (TEER 0–3).",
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
/* Shared savings question (plain English for customers, exact IRCC    */
/* proof-of-funds rules for Salesforce)                                */
/* ------------------------------------------------------------------ */

const expressEntryFundsQuestion = (): EligibilityQuestion => ({
  id: "funds",
  criterion: "Arrival Savings",
  technicalCriterion: "Express Entry Settlement Funds (CAD 15,263 Single / CAD 28,362 Family of 4)",
  prompt:
    "Can you show about CAD 15,263 for yourself, or CAD 28,362 for a family of 4, in savings?",
  hint: "This is not a fee, the money stays yours to support yourself when you first arrive.",
  customerItem: "Proof of arrival savings",
  internalChecklist:
    "Express Entry Proof of Funds (IRCC table): CAD 15,263 single / CAD 28,362 family of 4: official bank letter + 6 months steady statements (no sudden lump sums or borrowed funds). Waived only if holding valid Canadian job offer + work authorization.",
  options: [
    {
      value: "ready",
      label: "Yes, I already have this amount saved",
      passes: true,
    },
    {
      value: "building",
      label: "Not yet, but I am actively saving toward it",
      passes: true,
      internalNote:
        "SETTLEMENT FUNDS STILL BUILDING (Express Entry threshold: CAD 15,263 single / CAD 28,362 family of 4). Advise steady monthly deposits, avoid sudden unexplained lump sums (IRCC flags borrowed money). Requires 6 months of bank statements + official bank balance letter before ITA submission.",
    },
    {
      value: "no",
      label: "No, I will not be able to show this amount",
      passes: false,
      gapNote:
        "This route requires higher arrival savings. Eastern Canada's Atlantic route requires much less (around CAD 3,815).",
      internalNote:
        "FUNDS BLOCKER FOR EXPRESS ENTRY (cannot meet CAD 15,263 single / CAD 28,362 family of 4). Immediately recommend pivoting to Atlantic Immigration Program (AIP: CAD 3,815 single / CAD 7,090 family of 4) or RCIP (CAD 10,507 single).",
    },
  ],
});

/* ------------------------------------------------------------------ */
/* 6 Pathways                                                          */
/* ------------------------------------------------------------------ */

export const PATHWAY_CHECKERS: Record<PathwayId, PathwayCheckerConfig> = {
  "uk-iec": {
    id: "uk-iec",
    title: "UK Working Holiday in Canada",
    shortTitle: "UK Working Holiday",
    subtitle: "For British citizens aged 18 to 35: live and work almost anywhere in Canada for up to 2 years, with no job offer needed.",
    internalTitle: "International Experience Canada (IEC) Working Holiday: UK Youth Mobility",
    internalBaseline:
      "IEC Working Holiday under the UK-Canada youth mobility arrangement: British citizens aged 18 to 35 inclusive on the day the IEC profile is submitted. Open work permit up to 24 months (a second participation of up to 12 months is possible). No job offer, LMIA or language test required. Proof of funds CAD 2,500 plus a return ticket or funds to buy one; health insurance valid for the entire stay (permit may be limited to insurance expiry). Process: IEC profile -> Working Holiday pool -> Invitation to Apply (accept within 10 days) -> work permit application within 20 days -> POE Letter of Introduction -> activate at port of entry within 12 months. Fees: IEC participation CAD 179.75 + open work permit holder CAD 100 + biometrics CAD 85 (VFS Global UK). Medical exam only if working in health, childcare or primary/secondary education, or 6+ months in a designated country in the past year. PR bridge: 12 months full-time skilled (TEER 0-3) Canadian work -> Canadian Experience Class via Express Entry; also PNP employer streams. Verify current-season quotas and fees on IRCC before advising.",
    eligibleMessage:
      "You look like a strong fit to live and work in Canada for up to 2 years with no job offer needed. Our team will guide your application step by step and plan how this experience can lead to staying permanently.",
    ineligibleMessage:
      "This route has strict age and passport rules, but there are other ways to move to Canada. Our team can check them with you.",
    alternatives: ["skilled-ee", "study-pr", "pnp"],
    questions: [
      {
        id: "iec_age",
        criterion: "Age",
        technicalCriterion: "IEC Age Limit (18 to 35 inclusive at profile submission)",
        prompt: "How old are you today?",
        hint: "This route is open to British citizens aged 18 to 35 when they apply.",
        customerItem: "British passport (aged 18 to 35 when you apply)",
        options: [
          { value: "18_35", label: "Between 18 and 35", passes: true },
          {
            value: "36_plus",
            label: "36 or older",
            passes: false,
            gapNote: "This route is only open to British citizens aged 18 to 35. Other Canadian routes do not have this age limit.",
            internalNote: "IEC AGE BLOCKER (36+). Pivot to Express Entry (skilled / category draws), PNP or Study-to-PR.",
          },
          {
            value: "under_18",
            label: "Under 18",
            passes: false,
            gapNote: "You can apply once you turn 18. Our team can help you plan ahead.",
            internalNote: "IEC AGE BLOCKER (under 18). Nurture lead until 18th birthday.",
          },
        ],
      },
      {
        id: "iec_passport",
        criterion: "British Passport",
        technicalCriterion: "IEC Country of Citizenship (British citizen passport valid for the full stay)",
        prompt: "Do you have a British citizen passport that will be valid for your whole stay?",
        hint: "Your permit cannot last longer than your passport.",
        customerItem: "British passport (aged 18 to 35 when you apply)",
        options: [
          { value: "valid", label: "Yes, and it is valid for at least 2 more years", passes: true },
          {
            value: "expiring",
            label: "Yes, but it expires within the next 2 years",
            passes: true,
            customerItem: "Renewed British passport",
            internalNote: "PASSPORT EXPIRY CAPS PERMIT LENGTH. Renew via HM Passport Office before submitting the work permit application so the permit can run the full 24 months.",
          },
          {
            value: "other_british",
            label: "No, I have a different type of British passport (for example BN(O) or overseas territories) or no British passport",
            passes: false,
            gapNote: "This route is for British citizen passport holders. Our team can check which other routes fit your passport.",
            internalNote: "NOT A BRITISH CITIZEN PASSPORT (e.g. BN(O), BOTC, BPP). Not eligible under the UK IEC arrangement; check other IEC countries of citizenship or standard routes.",
          },
        ],
      },
      {
        id: "iec_history",
        criterion: "Previous Working Holiday",
        technicalCriterion: "Previous IEC Participation (UK: up to 2 participations)",
        prompt: "Have you done a working holiday in Canada before?",
        hint: "British citizens can usually take part twice.",
        options: [
          { value: "first", label: "No, this would be my first time", passes: true },
          {
            value: "once",
            label: "Yes, once before",
            passes: true,
            internalNote: "SECOND IEC PARTICIPATION. Confirm the first permit's category and dates; second participation is a new profile, pool entry and invitation (typically up to 12 months). Verify current-season rules on IRCC.",
          },
          {
            value: "twice",
            label: "Yes, twice already",
            passes: false,
            gapNote: "You have already used this route the maximum number of times. Our team can check other ways to return to Canada.",
            internalNote: "IEC PARTICIPATIONS EXHAUSTED. Pivot to Express Entry (CEC if 12+ months skilled Canadian work), PNP or employer-driven work permit.",
          },
        ],
      },
      {
        id: "iec_funds",
        criterion: "Savings",
        technicalCriterion: "IEC Proof of Funds (CAD 2,500 + return ticket or funds for one)",
        prompt: "Can you show at least CAD 2,500 in savings (about £1,350) when you arrive?",
        hint: "This is not a fee, the money stays yours to support yourself when you first arrive.",
        customerItem: "Proof of CAD 2,500 savings",
        options: [
          { value: "ready", label: "Yes, I already have this amount saved", passes: true },
          {
            value: "building",
            label: "Not yet, but I am saving toward it",
            passes: true,
            internalNote: "IEC FUNDS BUILDING (CAD 2,500 + return ticket or funds for one). Border officers may ask for a recent bank statement at the port of entry.",
          },
          {
            value: "no",
            label: "No, I will not be able to show this amount",
            passes: false,
            gapNote: "You need about CAD 2,500 in savings for this route. Our team can help you plan toward it.",
            internalNote: "IEC FUNDS BLOCKER. Cannot show CAD 2,500; nurture until funds are in place.",
          },
        ],
      },
      {
        id: "iec_insurance",
        criterion: "Health Insurance",
        technicalCriterion: "IEC Health Insurance (valid for the entire stay)",
        prompt: "Will you buy health insurance that covers your whole stay in Canada?",
        hint: "Canada requires it, and your permit can be cut short to match your insurance.",
        customerItem: "Health insurance for your whole stay",
        options: [
          { value: "yes", label: "Yes, I will buy cover for my whole stay", passes: true },
          {
            value: "unsure",
            label: "I am not sure yet",
            passes: true,
            internalNote: "INSURANCE NOT CONFIRMED. Permit may be issued only for the insured period at the port of entry; advise full-stay cover (medical, hospitalisation, repatriation).",
          },
        ],
      },
      policeQuestion({
        hint: "Canada may ask for a UK police certificate (from ACRO) and one from any country you lived in for 6+ months.",
        internalChecklist:
          "ACRO Police Certificate (UK) + certificates from every country lived in 6+ months since age 18, uploaded with the IEC work permit application.",
      }),
      medicalQuestion({
        hint: "A medical check is only needed for some jobs (such as healthcare, childcare or teaching) or if you recently lived in certain countries.",
        internalChecklist:
          "IME only if the applicant plans to work in health, childcare or primary/secondary education, or spent 6+ months in a designated country in the past year (IRCC panel physician in the UK).",
        readyNote:
          "IME NOT USUALLY NEEDED for IEC unless intended work is in health, childcare or primary/secondary education, or 6+ months in a designated country in the past year. Without an IME the permit carries an occupation restriction for those sectors.",
      }),
      historyQuestion(),
    ],
  },
  rcip: {
    id: "rcip",
    title: "Canada Rural Towns Route",
    shortTitle: "Rural Towns",
    subtitle: "5,500 permanent places in 2027 across 14 welcoming smaller towns in Canada.",
    internalTitle: "Rural Community Immigration Program (RCIP)",
    internalBaseline:
      "Permanent program from 1 Jan 2027 (5,500 places in 2027 -> 6,500 by 2029) across 14 designated communities (NS, ON, MB, SK, AB, BC). Employer-designated job offer + community recommendation required. TEER 0–5 accepted (CLB 4–6 by TEER). IRCC fees: CAD 1,590/adult + CAD 270/child + CAD 85 biometrics (VFS Global). Zero job-offer/LMIA fees paid by worker.",
    eligibleMessage:
      "You meet the main requirements for Canada's rural towns route. Our advisors will guide you through every step and document.",
    ineligibleMessage:
      "One or two things are holding you back on this route right now, but another Canadian route may fit you better.",
    alternatives: ["aip", "study-pr"],
    questions: [
      {
        id: "education",
        criterion: "Education",
        technicalCriterion: "Education Credential & WES ECA (Secondary Minimum)",
        prompt: "What is your highest completed level of schooling?",
        hint: "A completed secondary school certificate (for example WASSCE, A-levels or equivalent) or higher is accepted for this route.",
        customerItem: "School certificates & transcripts",
        internalChecklist:
          "WES Educational Credential Assessment (ECA): University sends sealed transcripts directly to WES; secondary certificates verified at source (e.g. WASSCE via WAEC, UK A-levels/GCSEs via the exam board) (allow 2–4 months). Check exact name consistency.",
        options: [
          { value: "degree", label: "University degree, HND or diploma", passes: true },
          { value: "secondary", label: "Secondary school certificate (e.g. WASSCE, A-levels or equivalent)", passes: true },
          {
            value: "below_secondary",
            label: "I did not finish secondary school",
            passes: false,
            gapNote: "This route requires at least a completed secondary school certificate.",
            internalNote:
              "EDUCATION BLOCKER: RCIP requires at least a Canadian high-school equivalent (completed secondary school, e.g. WASSCE or A-levels, with ECA).",
          },
        ],
      },
      {
        id: "experience",
        criterion: "Work History",
        technicalCriterion: "Qualifying Paid Work Experience (1+ Year Full-Time in Past 3 Years)",
        prompt: "Have you worked full-time (paid) for at least 1 year in the last 3 years?",
        hint: "Smaller towns especially need nurses, care aides, teachers, tradespeople, cooks, and food workers.",
        customerItem: "Work reference letters & pay records",
        internalChecklist:
          "1+ year (1,560+ hrs) continuous paid work experience in past 3 years matching an RCIP priority occupation NOC.",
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
            internalNote:
              "EXPERIENCE BLOCKER: Under 1 year full-time paid work in last 3 years. Check if applicant qualifies for Study-to-PR or once 12 months are reached.",
          },
        ],
      },
      {
        id: "language",
        criterion: "English",
        technicalCriterion: "Approved Language Test (CLB 4–6 via IELTS General / PTE Core)",
        prompt: "Are you ready to take an English test?",
        hint: "This route only asks for a basic to moderate English score, we help you pick the right test and prepare.",
        customerItem: "English test result",
        internalChecklist:
          "IRCC-approved English test (IELTS General or PTE Core): Target CLB 4 (TEER 4–5), CLB 5 (TEER 2–3), or CLB 6 (TEER 0–1).",
        options: [
          { value: "has_score", label: "I already have an English test result from the last 2 years", passes: true },
          {
            value: "will_sit",
            label: "Yes, I speak English and can take the test",
            passes: true,
            internalNote:
              "LANGUAGE TEST PENDING: Book IELTS General or PTE Core. Target CLB 4 (TEER 4–5), CLB 5 (TEER 2–3), or CLB 6 (TEER 0–1). Verify exact band scores once taken.",
          },
          {
            value: "not_ready",
            label: "My English is weak and I am not ready for a test yet",
            passes: false,
            gapNote: "An English (or French) test is required. We can help you prepare before applying.",
            internalNote:
              "LANGUAGE BLOCKER: Applicant not ready for minimum CLB 4 English test. Enroll in English prep before starting employer search.",
          },
        ],
      },
      {
        id: "funds",
        criterion: "Arrival Savings",
        technicalCriterion: "RCIP Settlement Funds (CAD 10,507 Single / CAD 19,524 Family of 4)",
        prompt:
          "Can you show about CAD 10,507 for yourself, or CAD 19,524 for a family of 4, in savings?",
        hint: "This is not a fee, the money stays yours to support yourself when you first arrive.",
        customerItem: "Proof of arrival savings",
        internalChecklist:
          "RCIP Settlement Funds: CAD 10,507 single / CAD 19,524 family of 4: 6 months steady bank statements + official bank letter (not borrowed).",
        options: [
          { value: "ready", label: "Yes, I have this amount saved", passes: true },
          {
            value: "building",
            label: "Not yet, but I am saving toward it",
            passes: true,
            internalNote:
              "RCIP SETTLEMENT FUNDS BUILDING (CAD 10,507 single / CAD 19,524 family of 4). Establish steady 6-month bank statement history without sudden lump sums.",
          },
          {
            value: "no",
            label: "No, I will not be able to show this amount",
            passes: false,
            gapNote:
              "This route needs around CAD 10,507 saved for a single person. Eastern Canada's Atlantic route needs much less (around CAD 3,815).",
            internalNote:
              "FUNDS BLOCKER FOR RCIP (cannot show CAD 10,507 single). Pivot to Atlantic Immigration Program (AIP: CAD 3,815 single / CAD 7,090 family of 4).",
          },
        ],
      },
      {
        id: "town_commitment",
        criterion: "Location",
        technicalCriterion: "RCIP Community Intent & Designated Employer Job Offer (14 Towns)",
        prompt: "Are you happy to live and work in a smaller Canadian town instead of a big city?",
        hint: "This route connects you with employers in 14 smaller towns across Canada.",
        customerItem: "Job offer from an approved Canadian employer",
        internalChecklist:
          "Full-time non-seasonal job offer from an RCIP-designated employer in one of the 14 towns + Community Recommendation (watch 2027 intake openings from Jan 2027) + optional 2-year work permit while PR processes.",
        options: [
          {
            value: "have_offer",
            label: "Yes, and I already have a job offer or interview there",
            passes: true,
            internalNote:
              "APPLICANT REPORTS EXISTING OFFER/INTERVIEW: Verify employer is officially designated by one of the 14 RCIP towns and verify zero illegal recruitment/LMIA fees are being charged.",
          },
          {
            value: "willing",
            label: "Yes, I am happy to live in a smaller town",
            passes: true,
            internalNote:
              "NO JOB OFFER YET: Map applicant's NOC to the 14 RCIP town priority lists (Pictou County NS; North Bay, Sudbury, Timmins, Sault Ste. Marie, Thunder Bay ON; Steinbach, Altona/Rhineland, Brandon MB; Moose Jaw SK; Claresholm AB; West Kootenay, North Okanagan Shuswap, Peace Liard BC). Prepare 2-page Canadian-format CV (no photo/DOB) for Jan 2027 town openings.",
          },
          {
            value: "no",
            label: "No, I only want to live in a big city like Toronto or Vancouver",
            passes: false,
            gapNote: "This route is only for people willing to live in one of the 14 participating smaller towns.",
            internalNote:
              "INTENT BLOCKER: Refuses smaller towns. Pivot to Express Entry (Education/French) or Study-to-PR.",
          },
        ],
      },
      ...workerAdmissibility(),
    ],
  },

  aip: {
    id: "aip",
    title: "Eastern Canada (Atlantic) Route",
    shortTitle: "Atlantic Canada",
    subtitle: "6,000 places a year across Eastern Canada, with the lowest required savings.",
    internalTitle: "Atlantic Immigration Program (AIP)",
    internalBaseline:
      "6,000 PR places/yr from 2027 (up from 4,000) across Nova Scotia, New Brunswick, Prince Edward Island & Newfoundland and Labrador. Designated employer job offer required (NO LMIA needed). TEER 0–4 jobs eligible; CLB 5 (TEER 0–3) / CLB 4 (TEER 4). Lowest settlement funds in Canada (CAD 3,815 single / CAD 7,090 family of 4). July 2026 rule: job title/duties/employer ownership must NOT change post-endorsement.",
    eligibleMessage:
      "You meet the main requirements for Eastern Canada's Atlantic route. Our advisors will guide you through every document and employer step.",
    ineligibleMessage:
      "One or two things are holding you back on this route right now, but another Canadian route may fit you better.",
    alternatives: ["rcip", "study-pr"],
    questions: [
      {
        id: "experience",
        criterion: "Work History",
        technicalCriterion: "Qualifying Paid Work Experience (1,560+ Hours in Past 5 Years)",
        prompt: "Have you worked full-time (paid) for at least 1 year in the last 5 years?",
        hint: "Most skilled, technical, healthcare, teaching, care, and service jobs count.",
        customerItem: "Work reference letters & pay records",
        internalChecklist:
          "1,560+ hours paid work in last 5 years at same or higher TEER level than AIP offer (TEER 0–4; TEER 5 not eligible).",
        options: [
          { value: "yes_1yr", label: "Yes, at least 1 year", passes: true },
          {
            value: "atlantic_grad",
            label: "I recently graduated from a university or college in Eastern Canada",
            passes: true,
            internalNote:
              "ATLANTIC INTERNATIONAL GRADUATE STREAM: Work experience requirement waived if graduated from a recognized Atlantic public institution (2+ yr program) and lived in Atlantic Canada 16+ months in last 2 years.",
          },
          {
            value: "no",
            label: "No, less than 1 year",
            passes: false,
            gapNote: "This route needs at least 1 year of paid full-time work in the last 5 years.",
            internalNote:
              "EXPERIENCE BLOCKER: Less than 1,560 hrs in past 5 years. Consider Study-to-PR.",
          },
        ],
      },
      {
        id: "education",
        criterion: "Education",
        technicalCriterion: "Education Credential & WES ECA (TEER 0–1 Post-Sec / TEER 2–4 Secondary)",
        prompt: "What is your highest completed level of schooling?",
        hint: "A completed secondary school certificate (for example WASSCE or A-levels) is enough for many roles; professional jobs need a diploma or degree.",
        customerItem: "School certificates & transcripts",
        internalChecklist:
          "WES ECA (TEER 0–1 requires 1+ yr post-secondary; TEER 2–4 accepts completed secondary school (e.g. WASSCE via WAEC, UK A-levels/GCSEs) with source verification).",
        options: [
          { value: "post_secondary", label: "University degree, HND or diploma", passes: true },
          { value: "secondary", label: "Secondary school certificate (e.g. WASSCE, A-levels or equivalent)", passes: true },
          {
            value: "none",
            label: "I did not finish secondary school",
            passes: false,
            gapNote: "This route needs at least a completed secondary school certificate.",
            internalNote: "EDUCATION BLOCKER: AIP requires at least completed secondary education with ECA.",
          },
        ],
      },
      {
        id: "language",
        criterion: "English",
        technicalCriterion: "Approved Language Test (CLB 4 for TEER 4 / CLB 5 for TEER 0–3)",
        prompt: "Are you ready to take an English test?",
        hint: "This route has some of Canada's lowest English score requirements.",
        customerItem: "English test result",
        internalChecklist:
          "IELTS General or PTE Core: CLB 5 (~IELTS 5.0) for TEER 0–3 jobs; CLB 4 (~IELTS 4.0–4.5) for TEER 4 jobs.",
        options: [
          { value: "has_score", label: "I already have an English test result from the last 2 years", passes: true },
          {
            value: "ready",
            label: "Yes, I speak English and can take the test",
            passes: true,
            internalNote:
              "LANGUAGE TEST PENDING: Book IELTS General or PTE Core; target CLB 5 (TEER 0–3) or CLB 4 (TEER 4).",
          },
          {
            value: "no",
            label: "My English is weak and I am not ready for a test yet",
            passes: false,
            gapNote: "An English (or French) test is required. We can help you prepare before applying.",
            internalNote: "LANGUAGE BLOCKER: Applicant not ready for CLB 4–5 test. Recommend test prep first.",
          },
        ],
      },
      {
        id: "funds",
        criterion: "Arrival Savings",
        technicalCriterion: "AIP Settlement Funds (CAD 3,815 Single / CAD 7,090 Family of 4)",
        prompt:
          "Can you show about CAD 3,815 for yourself, or CAD 7,090 for a family of 4, in savings?",
        hint: "This is the lowest savings requirement of any Canadian permanent route, the money stays yours.",
        customerItem: "Proof of arrival savings",
        internalChecklist:
          "AIP Settlement Funds: CAD 3,815 single / CAD 7,090 family of 4: 6 months steady bank statements + bank letter (unborrowed).",
        options: [
          { value: "ready", label: "Yes, I have this amount saved", passes: true },
          {
            value: "building",
            label: "Not yet, but I am saving toward it",
            passes: true,
            internalNote:
              "AIP SETTLEMENT FUNDS BUILDING (CAD 3,815 single / CAD 7,090 family of 4). Establish steady bank savings history prior to endorsement.",
          },
          {
            value: "no",
            label: "No, I will not be able to show this amount",
            passes: false,
            gapNote: "This route needs around CAD 3,815 saved for a single person (CAD 7,090 for a family of 4).",
            internalNote: "FUNDS BLOCKER: Cannot meet Canada's lowest settlement fund threshold (CAD 3,815).",
          },
        ],
      },
      {
        id: "atlantic_intent",
        criterion: "Location",
        technicalCriterion: "Atlantic Settlement Intent & Designated Employer Offer (NS, NB, PEI, NL)",
        prompt: "Are you happy to live and work in Eastern Canada (smaller coastal cities instead of Toronto)?",
        hint: "This route connects you with approved employers on Canada's east coast.",
        customerItem: "Job offer from an approved Canadian employer",
        internalChecklist:
          "Full-time non-seasonal job offer from a designated Atlantic employer (TEER 0–3: 1+ yr; TEER 4: permanent) + online settlement plan from approved agency + provincial endorsement (check NB recruitment drives, NS priorities, NL EOI pool, PEI health/construction).",
        options: [
          {
            value: "yes",
            label: "Yes, I am happy to live in Eastern Canada",
            passes: true,
            internalNote:
              "NO OFFER CONFIRMED YET: Target designated employers across NS (accepting endorsements, no provincial fee), NB (overseas recruitment drives in healthcare/education/construction), PEI (healthcare/construction/manufacturing), and NL (EOI pool). Obtain free online settlement plan from an IRCC-approved agency once offer secured, then employer applies for endorsement.",
          },
          {
            value: "no",
            label: "No, I do not want to live in Eastern Canada",
            passes: false,
            gapNote: "This route is only for people planning to live and work in Eastern Canada.",
            internalNote: "INTENT BLOCKER: Refuses Atlantic Canada. Pivot to RCIP, PNP, or Express Entry.",
          },
        ],
      },
      ...workerAdmissibility(),
    ],
  },

  pnp: {
    id: "pnp",
    title: "Regional Skilled Worker Route",
    shortTitle: "Regional Workers",
    subtitle: "95,000 places a year across Canadian regions actively recruiting skilled overseas workers.",
    internalTitle: "Provincial Nominee Programs (PNP)",
    internalBaseline:
      "95,000 PR places/yr from 2027 (up from 91,500 in 2026): largest economic PR allocation. Express Entry-aligned nomination awards +600 CRS points (effectively guaranteed ITA). Priority sectors: healthcare, skilled trades, construction, education, tech. Key overseas streams: SINP (Saskatchewan Health/Tech Talent), NB overseas recruitment missions, MPNP Skilled Worker Overseas (close relative), AAIP Rural Renewal (skilled trades), OINP.",
    eligibleMessage:
      "You meet the main requirements for Canada's regional skilled worker routes. Our advisors will match you to the best area and guide your file.",
    ineligibleMessage:
      "One or two things are holding you back on this route right now, but another Canadian route may fit you better.",
    alternatives: ["aip", "study-pr"],
    questions: [
      {
        id: "sector",
        criterion: "Your Field",
        technicalCriterion: "Target PNP In-Demand Sector (Health, Trades, Education, Construction, Tech)",
        prompt: "What area do you work in?",
        hint: "Canada's biggest worker shortages are in teaching, healthcare, trades, construction, farming, and tech.",
        options: [
          {
            value: "priority",
            label: "Teaching, healthcare, a trade, construction or tech",
            passes: true,
          },
          {
            value: "other_skilled",
            label: "Another job that needed a diploma, degree or trade training",
            passes: true,
          },
          {
            value: "none",
            label: "I do not have skilled work experience yet",
            passes: false,
            gapNote: "This route is for workers with skilled job experience. Studying in Canada may fit you better.",
            internalNote: "SECTOR BLOCKER: No skilled work experience yet. Pivot to RCIP (TEER 4–5) or Study-to-PR.",
          },
        ],
      },
      {
        id: "experience",
        criterion: "Work History",
        technicalCriterion: "Continuous Full-Time Skilled Work Experience (1–2+ Years)",
        prompt: "How long have you worked full-time (paid) in your job?",
        hint: "Most regional routes ask for at least 1 to 2 years of experience.",
        customerItem: "Work reference letters & pay records",
        internalChecklist:
          "1–2+ years continuous full-time paid skilled work backed by NOC-aligned employer reference letters, payslips, and pension/tax records.",
        options: [
          { value: "2plus", label: "2 years or more", passes: true },
          { value: "1to2", label: "1 to 2 years", passes: true },
          {
            value: "under1",
            label: "Less than 1 year",
            passes: false,
            gapNote: "This route generally requires at least 1 full year of paid work.",
            internalNote: "EXPERIENCE BLOCKER: Under 1 year continuous skilled work. Reassess once 12 months complete or pivot to Study-to-PR.",
          },
        ],
      },
      {
        id: "language",
        criterion: "English",
        technicalCriterion: "Approved Language Benchmark (CLB 5–7+ via IELTS General / PTE Core)",
        prompt: "How confident are you in taking an English test?",
        hint: "Higher English scores open up more opportunities across Canada.",
        customerItem: "English test result",
        internalChecklist:
          "IELTS General or PTE Core: CLB 7 (IELTS 6.0 all bands) required for Express Entry-aligned PNP streams (+600 CRS); CLB 5–6 opens base non-EE streams.",
        options: [
          { value: "clb7", label: "Strong: I speak and write English very well", passes: true },
          {
            value: "clb5_6",
            label: "Moderate: I can get by comfortably in English",
            passes: true,
            internalNote:
              "MODERATE ENGLISH (likely CLB 5–6): Restricts applicant to base (non-Express Entry) provincial streams; push for CLB 7 (IELTS 6.0 all bands) to unlock Express Entry-linked PNP (+600 CRS).",
          },
          {
            value: "below5",
            label: "Basic: I struggle with English tests",
            passes: false,
            gapNote: "This route needs moderate-to-strong English. We can help you prepare or look at lower-score routes.",
            internalNote: "LANGUAGE BLOCKER: Below CLB 5. Pivot to RCIP/AIP (CLB 4) or English prep.",
          },
        ],
      },
      {
        id: "education",
        criterion: "Education",
        technicalCriterion: "Post-Secondary / Trade Credential & WES ECA",
        prompt: "Do you have a degree, HND, diploma or trade certificate?",
        hint: "We help you get your school certificates verified for Canada.",
        customerItem: "School certificates & transcripts",
        internalChecklist:
          "WES ECA for degree/HND/diploma or recognized trade apprenticeship certification; audit exact name consistency.",
        options: [
          { value: "yes", label: "Yes", passes: true },
          {
            value: "no",
            label: "No, secondary school only",
            passes: false,
            gapNote: "Most regional skilled routes ask for a diploma, degree or trade certificate. Rural Towns or Atlantic routes accept a completed secondary school certificate.",
            internalNote: "EDUCATION BLOCKER FOR PNP: Secondary school only. Pivot to RCIP or AIP (completed secondary school accepted for TEER 2–4).",
          },
        ],
      },
      {
        id: "provincial_connection",
        criterion: "Canada Connection",
        technicalCriterion: "Provincial Tie / Recruitment Pathway (Job Offer, MPNP Relative, or Recruitment Mission)",
        prompt: "Which of these applies to you?",
        hint: "You do not need to know which part of Canada fits best, we match you based on your background.",
        customerItem: "Canadian employer or regional match (guided by our team)",
        internalChecklist:
          "Identify optimal provincial nomination stream: Job offer (SINP/OINP/AAIP/NB), close relative (Manitoba MPNP Skilled Worker Overseas), or overseas recruitment missions (NB/MB).",
        options: [
          {
            value: "offer_or_family",
            label: "I already have a job offer in Canada, or a close family member living there",
            passes: true,
            internalNote:
              "EXISTING CANADA CONNECTION: Verify if close relative lives in Manitoba (MPNP Skilled Worker Overseas) or confirm employer's provincial job approval / designation status.",
          },
          {
            value: "recruitment_ready",
            label: "Neither, but I am open to moving anywhere in Canada where my skills are needed",
            passes: true,
            internalNote:
              "NO PROVINCIAL TIE YET: Target overseas provincial recruitment missions (New Brunswick, Manitoba), SINP Health/Tech Talent, Newfoundland Priority Skills, or employer job bank search.",
          },
          {
            value: "none",
            label: "I only want one big city like Toronto or Vancouver",
            passes: false,
            gapNote: "Regional routes are for applicants open to moving where their skills are most needed.",
            internalNote: "LOCATION BLOCKER: Refuses outside major hubs. Pivot to Express Entry (Education/French).",
          },
        ],
      },
      ...workerAdmissibility(),
    ],
  },

  education: {
    id: "education",
    title: "Teachers & Educators Route",
    shortTitle: "Teachers & Educators",
    subtitle: "Canada's dedicated direct route for school teachers and early childhood educators, no Canadian job offer needed.",
    internalTitle: "Teachers & Educators: Express Entry Education Category Draws",
    internalBaseline:
      "IRCC Express Entry Education Category (FSW baseline: 67/100 points, 12+ months experience in 1 of 5 eligible teaching NOCs in past 3 years, CLB 7 minimum / target CLB 9+ for CRS, WES ECA, settlement funds CAD 15,263 single / CAD 28,362 family of 4). NO Canadian job offer or Canadian teaching licence required to receive ITA (provincial teaching licence required before hiring in Canada).",
    eligibleMessage:
      "You meet the main requirements for Canada's teacher and educator route. Our advisors will build your profile and guide every step.",
    ineligibleMessage:
      "One or two things are holding you back on this route right now, but another Canadian route may fit you better.",
    alternatives: ["pnp", "rcip"],
    questions: [
      {
        id: "teaching_noc",
        criterion: "Teaching Role",
        technicalCriterion: "Eligible Express Entry Education NOC (41220, 41221, 42202, 42203, 43100)",
        prompt: "Which best describes your teaching job?",
        hint: "Pick the one that matches what you do day to day.",
        options: [
          {
            value: "k12_teacher",
            label: "School teacher (kindergarten, primary or secondary)",
            passes: true,
            customerItem: "Canadian teaching registration (guided later by our team)",
            internalChecklist:
              "NOC 41220 (Secondary) / 41221 (Elementary & Kindergarten) · TEER 1: Collect teaching licence/registration + letter of good standing (Ghana: NTC + GES posting letters; UK: QTS/TRN or GTCS), sealed B.Ed/PGDE/PGCE transcripts. Provincial teacher certification (OCT/BC TCB/NS) needed to work, NOT for ITA.",
            internalNote:
              "ELIGIBLE K-12 TEACHER: NOC 41220 / 41221 (TEER 1). Strong Express Entry Education Category candidate. Note for advisor call: Canadian provincial teacher certification is NOT required to get an ITA, only before employment in Canada. Start gathering teaching licence/registration + good standing letter (Ghana: NTC + GES letters; UK: QTS/TRN or GTCS), sealed B.Ed/PGDE/PGCE transcripts, and employer appointment letters.",
          },
          {
            value: "ece_special_ta",
            label: "Nursery teacher, special-needs teacher or teaching assistant",
            passes: true,
            customerItem: "Canadian teaching registration (guided later by our team)",
            internalChecklist:
              "NOC 42202 (ECE, TEER 2) / 42203 (Special-Needs, TEER 2) / 43100 (TA, TEER 3): Verify exact duties match NOC lead statement; ECE registration required provincially post-ITA; also eligible for almost all 14 RCIP towns.",
            internalNote:
              "ELIGIBLE ECE / SPECIAL-NEEDS / TA: NOC 42202 / 42203 (TEER 2) or 43100 (TEER 3). Qualifies for Express Entry Education draws AND is on nearly every RCIP town priority list. ECE requires provincial registration post-arrival; TA & special-needs roles usually unregulated.",
          },
          {
            value: "other_role",
            label: "University lecturer or school administration (non-classroom)",
            passes: false,
            gapNote:
              "This teacher route is specifically for classroom teachers, nursery teachers, and teaching assistants. Other routes may suit you better.",
            internalNote:
              "NOC BLOCKER FOR EDUCATION CATEGORY: Post-secondary professors/lecturers (41200) and school principals/admin are excluded from IRCC Express Entry Education category draws. Pivot to PNP, French EE, or RCIP.",
          },
        ],
      },
      {
        id: "experience_12m",
        criterion: "Teaching Experience",
        technicalCriterion: "12+ Months Paid Full-Time Experience in Eligible Teaching NOC (Past 3 Years)",
        prompt: "Have you worked full-time (paid) in that teaching role for at least 1 year in the last 3 years?",
        hint: "Teaching experience from any country counts. You do not need Canadian experience.",
        customerItem: "Work reference letters & pay records",
        internalChecklist:
          "12+ months continuous/cumulative paid full-time teaching experience within the last 3 years (18 Feb 2026 IRCC category rule increased minimum from 6 to 12 months).",
        options: [
          { value: "yes_12m", label: "Yes, 1 year or more", passes: true },
          {
            value: "under_12m",
            label: "No, less than 1 year",
            passes: false,
            gapNote: "This route requires at least 1 full year of paid teaching in the last 3 years.",
            internalNote:
              "EXPERIENCE BLOCKER: Feb 2026 IRCC rule requires 12 months (not 6) experience in the category NOC within 3 years. Revisit once 12 months complete.",
          },
        ],
      },
      {
        id: "language",
        criterion: "English",
        technicalCriterion: "Express Entry Language Benchmark (CLB 7+ Minimum / Target CLB 9+ for CRS)",
        prompt: "Are you confident you can get a solid score on an English test?",
        hint: "Teachers need a strong English score (around 6.0+ in each IELTS section). Higher scores boost your chances.",
        customerItem: "English test result",
        internalChecklist:
          "IELTS General or PTE Core: Minimum CLB 7 (IELTS 6.0 all 4 bands); coach toward CLB 9+ (L:8.0, R/W/S:7.0) for competitive CRS score (and consider TEF/TCF French bonus).",
        options: [
          { value: "has_clb7", label: "Yes, I already have a strong English test score from the last 2 years", passes: true },
          {
            value: "ready_clb7",
            label: "Yes, my English is strong and I am ready to take the test",
            passes: true,
            internalNote:
              "LANGUAGE TEST PENDING: Must achieve minimum CLB 7 (IELTS General 6.0 in all four bands) for FSW eligibility; aim for CLB 9+ to push CRS into Education draw range (typical 30-yr international graduate scores 380–430 without CLB 9 or French).",
          },
          {
            value: "below_clb7",
            label: "No, I do not think I can get a strong score yet",
            passes: false,
            gapNote:
              "This teacher route requires a strong English score. Rural Towns and Atlantic routes accept lower scores.",
            internalNote:
              "LANGUAGE BLOCKER FOR EXPRESS ENTRY: Below CLB 7. Pivot to RCIP (CLB 4–5) or AIP (CLB 4–5), or book IELTS coaching first.",
          },
        ],
      },
      {
        id: "education_credential",
        criterion: "Education",
        technicalCriterion: "Post-Secondary Teaching Qualification & WES ECA",
        prompt: "What is your highest completed qualification?",
        hint: "A degree, teaching diploma (for example a Diploma in Basic Education or PGCE), or HND qualifies.",
        customerItem: "School certificates & transcripts",
        internalChecklist:
          "WES ECA for B.Ed / PGCE / Master's / Diploma in Basic Education / HND (university sends sealed transcripts directly to WES; allow 2–4 months).",
        options: [
          {
            value: "masters_plus",
            label: "Master's degree, or two qualifications (e.g. degree plus diploma)",
            passes: true,
          },
          { value: "degree_diploma", label: "Bachelor's degree, teaching diploma or HND", passes: true },
          {
            value: "no_postsec",
            label: "Secondary school only",
            passes: false,
            gapNote: "Teacher profiles need a degree, teaching diploma, or HND.",
            internalNote: "EDUCATION BLOCKER: Secondary school only is insufficient for FSW/Education NOC 41220/41221.",
          },
        ],
      },
      expressEntryFundsQuestion(),
      ...workerAdmissibility({ includeOccupation: false }),
    ],
  },

  "french-ee": {
    id: "french-ee",
    title: "French-Speaker Direct Route",
    shortTitle: "French Speakers",
    subtitle: "Priority direct route to Canada for French speakers, no Canadian job offer required.",
    internalTitle: "French-Language Express Entry / Francophone Community Pilot",
    internalBaseline:
      "Canada targets 12% French-speaking newcomers outside Quebec by 2029 (~40,200/yr). Express Entry French category draws have much lower CRS cut-offs (~400; 6,000 invited Nov 2026) requiring NCLC 7 in all 4 skills (TEF Canada or TCF Canada at an approved test centre). Francophone Community Immigration Pilot opens at NCLC 5 (with employer offer). Settlement funds: CAD 15,263 single / CAD 28,362 family of 4.",
    eligibleMessage:
      "You are a strong fit for Canada's French-speaker priority route. Our advisors will guide your test plan and full application.",
    ineligibleMessage:
      "One or two things are holding you back on this route right now, but another Canadian route may fit you better.",
    alternatives: ["education", "pnp"],
    questions: [
      {
        id: "french_level",
        criterion: "French",
        technicalCriterion: "French Language Proficiency (NCLC 7 Express Entry / NCLC 5 Francophone Pilot)",
        prompt: "How strong is your French?",
        hint: "Canada gives French speakers a major fast-track advantage. The French tests are offered in many countries.",
        customerItem: "French test result",
        internalChecklist:
          "TEF Canada or TCF Canada at an approved test centre: Target NCLC 7 in all 4 skills for Express Entry French draws (~400 CRS cut-off); NCLC 5 opens Francophone Community Pilot.",
        options: [
          {
            value: "nclc7",
            label: "Strong: I can speak, read and write French comfortably",
            passes: true,
          },
          {
            value: "nclc5_studying",
            label: "Basic or learning: I could reach a good level within a year",
            passes: true,
            internalNote:
              "FRENCH BELOW NCLC 7 CURRENTLY: At NCLC 5, applicant can target Francophone Community Immigration Pilot (employer offer required) or NB Francophone streams. Coach to NCLC 7 (B2) for Express Entry French draws (~400 CRS).",
          },
          {
            value: "none",
            label: "I do not speak French and do not plan to learn",
            passes: false,
            gapNote: "This priority route is for French speakers. Our Teacher, Regional, or Atlantic routes may fit you better.",
            internalNote: "LANGUAGE BLOCKER: Non-French speaker. Redirect to Education, PNP, AIP, or RCIP.",
          },
        ],
      },
      {
        id: "education",
        criterion: "Education",
        technicalCriterion: "Post-Secondary Education Credential & WES ECA",
        prompt: "What is your highest completed qualification?",
        hint: "A degree, HND, or diploma qualifies.",
        customerItem: "School certificates & transcripts",
        internalChecklist:
          "WES ECA for degree/HND/diploma (university sends sealed transcripts directly to WES; allow 2–4 months).",
        options: [
          { value: "masters_plus", label: "Master's, PhD, or two qualifications", passes: true },
          { value: "bachelors_diploma", label: "Bachelor's degree, HND or diploma", passes: true },
          {
            value: "secondary_only",
            label: "Secondary school only",
            passes: false,
            gapNote: "This direct route normally requires a diploma, HND, or degree.",
            internalNote: "EDUCATION BLOCKER FOR FSW: Secondary only rarely hits 67/100 FSW selection points. Consider RCIP/AIP or Study-to-PR.",
          },
        ],
      },
      {
        id: "skilled_work",
        criterion: "Work History",
        technicalCriterion: "1+ Continuous Year Full-Time Skilled Work (TEER 0–3 in Past 10 Years)",
        prompt: "Have you worked full-time (paid) for at least 1 year in a row in a skilled job?",
        hint: "A skilled job is one that normally needs a diploma, degree, or trade training.",
        customerItem: "Work reference letters & pay records",
        internalChecklist:
          "At least 1 continuous year full-time paid work in a single primary TEER 0–3 NOC within the last 10 years (FSW mandatory rule).",
        options: [
          { value: "yes", label: "Yes", passes: true },
          {
            value: "no",
            label: "No",
            passes: false,
            gapNote: "This route requires at least 1 continuous year of skilled full-time work.",
            internalNote: "FSW WORK EXPERIENCE BLOCKER: Missing 1 continuous year TEER 0–3 work. Consider Study-to-PR or Francophone pilot once eligible.",
          },
        ],
      },
      expressEntryFundsQuestion(),
      {
        id: "outside_quebec",
        criterion: "Location",
        technicalCriterion: "Settlement Intent Outside Quebec (Federal Francophone Target)",
        prompt: "Are you happy to live in English-speaking parts of Canada (outside Quebec)?",
        hint: "Quebec has its own separate system; this fast-track route is for the rest of Canada.",
        options: [
          { value: "yes", label: "Yes, outside Quebec", passes: true },
          {
            value: "no",
            label: "No, I only want to live in Quebec",
            passes: false,
            gapNote: "This route is for areas outside Quebec (Quebec uses a separate process).",
            internalNote: "INTENT BLOCKER: Quebec-only intent requires Arrima / Quebec Skilled Worker program, not federal Express Entry.",
          },
        ],
      },
      ...workerAdmissibility(),
    ],
  },

  "skilled-ee": {
    id: "skilled-ee",
    title: "Healthcare, Trades & Skilled Workers Route",
    shortTitle: "Healthcare & Trades",
    subtitle: "A direct route for nurses, healthcare workers, tradespeople and other skilled professionals, no Canadian job offer needed.",
    internalTitle: "Express Entry Category Draws: Healthcare & Social Services / Trades (plus STEM & General)",
    internalBaseline:
      "IRCC Express Entry via Federal Skilled Worker (no Canadian experience): 67/100 FSW points, 1+ continuous year full-time TEER 0–3 work in past 10 years, CLB 7 in all 4 abilities (IELTS General 6.0 each), ECA, settlement funds CAD 15,263 single / CAD 28,362 family of 4. Category draws (Feb 2026 rules) need 12+ months full-time work in an eligible category NOC within the past 3 years. 2026 cut-offs: Healthcare & Social Services 467–475 CRS (Feb 20: 4,000 ITAs; Jun 25: 4,000; Sep 4: 3,500); Trades 476–477 (Apr 2: 3,000; Oct 1: 3,500). Cooks (63200) removed from Trades. Federal Skilled Trades (CLB 5 S/L, CLB 4 R/W) needs a valid Canadian job offer or provincial certificate of qualification. Job-offer CRS points removed 2025. Competitive profiles usually need CLB 9+, a Master's or two credentials, age under 35, or French. Licensing is NOT needed for the ITA but is required to work in a regulated job. Verify current category NOC lists and cut-offs on IRCC before advising.",
    eligibleMessage:
      "You meet the main requirements for Canada's direct route for healthcare, trade and skilled workers. Our advisors will build your profile and guide every step.",
    ineligibleMessage:
      "One or two things are holding you back on this route right now, but another Canadian route may fit you better.",
    alternatives: ["pnp", "aip"],
    questions: [
      {
        id: "skilled_occupation",
        criterion: "Your Job",
        technicalCriterion: "Eligible Express Entry Category NOC (Healthcare & Social Services / Trades) or Other TEER 0–3 NOC",
        prompt: "Which best describes your job?",
        hint: "Pick the one closest to what you do day to day.",
        options: [
          {
            value: "nursing_care",
            label: "Nurse, midwife, nursing assistant or healthcare assistant",
            passes: true,
            customerItem: "Canadian professional registration (guided later by our team)",
            internalChecklist:
              "Healthcare category NOC check: RN/RPN 31301, LPN 32101, midwife 31303, nurse aide / PSW 33102. Collect home nursing licence + good standing letter (NMC Ghana PIN / NMC UK PIN), sealed nursing transcripts, ward/rotation letters. Nursing registration starts with NNAS (US-based assessment) then provincial college (e.g. NSCN, CNO, BCCNM): needed to work, NOT for ITA. RN 31301 category inclusion varies by draw: verify on IRCC.",
            internalNote:
              "HEALTHCARE CATEGORY CANDIDATE: Map to NOC 31301 / 32101 / 31303 / 33102 and confirm against the current IRCC Healthcare & Social Services list. 2026 cut-offs 467–475 CRS: needs CLB 9+, Master's, or French to compete. Start NNAS + NMC good standing early; also strong for RCIP/AIP/PNP employer-driven streams.",
          },
          {
            value: "health_professional",
            label: "Doctor, pharmacist, lab scientist, physiotherapist or other health professional",
            passes: true,
            customerItem: "Canadian professional registration (guided later by our team)",
            internalChecklist:
              "Healthcare category NOC check: physicians 31100/31102, pharmacists 31120, medical lab technologists 32120, physiotherapists 31202, OTs 31203, etc. Collect MDC/Pharmacy Council/AHPC licence + good standing, sealed transcripts, internship/housemanship letters. Licensing (MCC, PEBC, CSMLS, etc.) needed to work, NOT for ITA.",
            internalNote:
              "HEALTH PROFESSIONAL: Confirm NOC on the current Healthcare & Social Services list (2026 also added a physicians-with-Canadian-experience category, not applicable without Canadian work). Licensing roadmap is long (MCCQE / PEBC / CSMLS): set expectations on the call.",
          },
          {
            value: "trade",
            label: "Skilled trade (electrician, plumber, welder, carpenter, mechanic and similar)",
            passes: true,
            customerItem: "Trade certificate and work records (guided later by our team)",
            internalChecklist:
              "Trades category NOC check: electricians 72200, plumbers 72300, welders 72106, carpenters 72310, heavy-duty mechanics 72401, etc. (cooks 63200 removed). Collect trade certificates (Ghana NVTI / CTVET / GTEC; UK NVQ / City & Guilds), apprenticeship records, employer letters. Without a Canadian job offer or provincial certificate of qualification, file under FSW (CLB 7), not FST. Red Seal / provincial trade certification needed to work in compulsory trades.",
            internalNote:
              "TRADES CATEGORY CANDIDATE: Confirm NOC on the current Trades list. FST route needs a Canadian job offer or provincial CoQ, so most trades files from outside Canada go through FSW (CLB 7 + ECA of trade/tertiary credential). 2026 cut-offs 476–477: needs CLB 9+ or French. Also screen AIP/RCIP employer offers.",
          },
          {
            value: "other_skilled",
            label: "Other professional or skilled job (IT, engineering, accounting, social work, driving and similar)",
            passes: true,
            internalChecklist:
              "Confirm the NOC is TEER 0–3 and check STEM (e.g. software 21231/21232, data scientists 21211, civil engineers 21300) or other current categories; otherwise general/CEC draws only.",
            internalNote:
              "GENERAL / STEM PROFILE: No dedicated healthcare or trades category. STEM and general draws in 2026 are infrequent with high cut-offs. Strongly screen PNP Express Entry-linked streams and employer-driven AIP/RCIP; French (NCLC 7) would open the French category.",
          },
          {
            value: "unskilled",
            label: "A job that does not need a diploma, degree or trade training",
            passes: false,
            gapNote:
              "This direct route is for jobs that need training or qualifications. Our Rural Towns route accepts many entry-level jobs.",
            internalNote:
              "TEER 4–5 BLOCKER FOR EXPRESS ENTRY: FSW requires TEER 0–3. Pivot to RCIP (accepts TEER 5 in many towns), AIP (TEER 0–4) or employer-driven PNP streams.",
          },
        ],
      },
      {
        id: "skilled_experience",
        criterion: "Work Experience",
        technicalCriterion: "12+ Months Full-Time Paid Work in Category NOC (Past 3 Years) and 1 Continuous Year (FSW, Past 10 Years)",
        prompt: "Have you worked full-time (paid) in that job for at least 1 year in a row within the last 3 years?",
        hint: "Experience from any country counts. You do not need Canadian experience.",
        customerItem: "Work reference letters & pay records",
        internalChecklist:
          "12+ months full-time paid experience in the category NOC within the last 3 years (Feb 2026 category rule) AND 1 continuous year full-time in the primary NOC within 10 years (FSW). Cross-check pension/tax records and payslips.",
        options: [
          { value: "yes_12m", label: "Yes, 1 year or more", passes: true },
          {
            value: "under_12m",
            label: "No, less than 1 year, or it was more than 3 years ago",
            passes: false,
            gapNote: "This route needs at least 1 full year of paid work in your job within the last 3 years.",
            internalNote:
              "EXPERIENCE BLOCKER: Category draws need 12 months in the NOC within 3 years; FSW needs 1 continuous year. Revisit once complete or screen PNP/AIP employer routes.",
          },
        ],
      },
      {
        id: "language",
        criterion: "English",
        technicalCriterion: "Express Entry Language Benchmark (CLB 7+ Minimum for FSW / Target CLB 9+ for CRS)",
        prompt: "Are you confident you can get a solid score on an English test?",
        hint: "This route needs a strong English score (around 6.0 or more in each part of the test). Higher scores boost your chances a lot.",
        customerItem: "English test result",
        internalChecklist:
          "IELTS General or PTE Core: Minimum CLB 7 (IELTS 6.0 all 4 bands) for FSW; coach toward CLB 9+ (L 8.0, R/W/S 7.0) to approach 2026 healthcare/trades cut-offs (467–477). Consider TEF/TCF French for bonus points.",
        options: [
          { value: "has_clb7", label: "Yes, I already have a strong English test score from the last 2 years", passes: true },
          {
            value: "ready_clb7",
            label: "Yes, my English is strong and I am ready to take the test",
            passes: true,
            internalNote:
              "LANGUAGE TEST PENDING: Needs CLB 7 minimum (IELTS General 6.0 each band) for FSW; CLB 9+ realistically required for 2026 category cut-offs. Book a diagnostic before filing.",
          },
          {
            value: "below_clb7",
            label: "No, I do not think I can get a strong score yet",
            passes: false,
            gapNote:
              "This route requires a strong English score. Our Rural Towns and Atlantic routes accept lower scores.",
            internalNote:
              "LANGUAGE BLOCKER FOR EXPRESS ENTRY: Below CLB 7. Pivot to RCIP or AIP (CLB 4–5), or IELTS coaching first.",
          },
        ],
      },
      {
        id: "education",
        criterion: "Education",
        technicalCriterion: "Post-Secondary Credential or Trade Certificate & ECA",
        prompt: "What is your highest completed qualification?",
        hint: "A degree, HND, diploma or recognised trade certificate qualifies.",
        customerItem: "School or training certificates & transcripts",
        internalChecklist:
          "ECA (WES or other IRCC-designated body) for degree / HND / diploma / trade certificate (e.g. NVTI/CTVET, NVQ/City & Guilds); school sends sealed transcripts directly (allow 2–4 months).",
        options: [
          { value: "masters_plus", label: "Master's, PhD, or two qualifications", passes: true },
          {
            value: "bachelors_diploma",
            label: "Bachelor's degree, HND, diploma or trade certificate",
            passes: true,
          },
          {
            value: "secondary_only",
            label: "Secondary school only",
            passes: false,
            gapNote: "This direct route normally needs a diploma, degree or trade certificate.",
            internalNote:
              "EDUCATION BLOCKER FOR FSW: Secondary only rarely reaches 67/100 FSW points. Screen RCIP/AIP employer routes or Study-to-PR.",
          },
        ],
      },
      expressEntryFundsQuestion(),
      ...workerAdmissibility({ includeOccupation: false }),
    ],
  },

  "study-pr": {
    id: "study-pr",
    title: "Study-to-Stay in Canada",
    shortTitle: "Study-to-PR",
    subtitle: "Public universities and colleges in welcoming Canadian cities that lead to work and long-term stay.",
    internalTitle: "Study-to-PR Pathway (Public DLI + PGWP-Eligible Program in Smaller Provinces)",
    internalBaseline:
      "New study permits capped at 150,000/yr from 2027 (PAL required for most undergrad/college; Master's/PhD strongest rules + spousal OWP eligibility). Must choose PGWP-eligible public DLI in smaller province aligned with post-study PNP/AIP/RCIP routes. Proof of funds: 1st-year tuition + CAD 22,895 living cost (single outside Quebec). IRCC study permit fee: CAD 150 + CAD 85 biometrics. Upfront IME required for residents of designated countries (incl. Ghana); usually not for UK residents.",
    eligibleMessage:
      "You are a great fit for our Study-to-Stay track. Our team will match you to the right public university and handle admission and visa prep.",
    ineligibleMessage:
      "A few things need attention before applying to study in Canada, or a worker route may suit you better.",
    alternatives: ["aip", "rcip"],
    questions: [
      {
        id: "academics",
        criterion: "Education",
        technicalCriterion: "Academic Entry Qualification (Secondary / Degree / HND for Public DLI)",
        prompt: "What is your highest completed qualification?",
        hint: "Master's and postgraduate programs have the smoothest study visa rules.",
        customerItem: "School certificates & transcripts",
        internalChecklist:
          "Certified secondary (e.g. WASSCE, A-levels) / university transcripts + Statement of Purpose + academic reference letters (check name consistency across passport & school certificates).",
        options: [
          { value: "bachelors", label: "University degree or HND (looking for Master's / postgraduate)", passes: true },
          { value: "wassce", label: "Secondary school, e.g. WASSCE or A-levels (looking for a degree or diploma)", passes: true },
          {
            value: "incomplete",
            label: "I have not finished secondary school yet",
            passes: false,
            gapNote: "Canadian universities require completed secondary school (for undergrad) or a degree/HND (for postgraduate).",
            internalNote: "ACADEMIC BLOCKER: Secondary education incomplete.",
          },
        ],
      },
      {
        id: "public_pgwp",
        criterion: "School Choice",
        technicalCriterion: "Public DLI & PGWP-Eligible Program Openness (Smaller Provinces)",
        prompt: "Are you open to a public university or college in a smaller Canadian city?",
        hint: "We choose public schools that let you work in Canada after you graduate.",
        customerItem: "University admission & study plan (handled by our team)",
        internalChecklist:
          "Select PGWP-eligible public DLI in smaller province (e.g. Atlantic, MB, SK) aligned with post-graduation PNP/AIP/RCIP streams + secure Provincial Attestation Letter (PAL) if required.",
        options: [
          { value: "yes", label: "Yes, I am open to the best public school for my goals", passes: true },
          {
            value: "no",
            label: "No, I only want a private college or short course",
            passes: false,
            gapNote: "To work and stay in Canada after graduating, you need an approved public university or college.",
            internalNote: "DLI/PGWP BLOCKER: Private college / non-PGWP programs do not lead to PGWP or PR.",
          },
        ],
      },
      {
        id: "english",
        criterion: "English",
        technicalCriterion: "Academic English Requirement (School English Waiver or IELTS Academic 6.5)",
        prompt: "Can you meet a university's English requirement?",
        hint: "Many schools accept strong school English grades (for example WASSCE or GCSE English); others ask for an English test.",
        customerItem: "English proof (school English grades or English test)",
        internalChecklist:
          "Verify if target DLI waives IELTS with school English (WASSCE C6/B3+, UK GCSE English 4/C+ or UK degree) or requires IELTS Academic (typically 6.5 overall, no band <6.0).",
        options: [
          {
            value: "ready",
            label: "Yes, I have good school English grades (e.g. WASSCE or GCSE) or can take an English test",
            passes: true,
          },
          {
            value: "not_ready",
            label: "No, my English is weak right now",
            passes: false,
            gapNote: "Canadian universities require proof of English. We can help you prepare.",
            internalNote: "ENGLISH BLOCKER: Needs IELTS Academic prep or conditional ESL pathway.",
          },
        ],
      },
      {
        id: "funding",
        criterion: "Study Funding",
        technicalCriterion: "Study Permit Proof of Funds (1st-Year Tuition + CAD 22,895 Living Cost)",
        prompt: "Do you (or a sponsor) have funding for your first year of fees and living costs?",
        hint: "Canada asks for first-year tuition plus about CAD 22,895 for living expenses.",
        customerItem: "Proof of tuition & living funds",
        internalChecklist:
          "Study Permit Financial Pack: 1st-year tuition receipt/funds + CAD 22,895 living cost (outside Quebec) via 4–6 months sponsor/applicant bank statements, sponsor affidavit, income proof, or GIC.",
        options: [
          { value: "funded", label: "Yes, from my savings or a sponsor", passes: true },
          {
            value: "planning",
            label: "Partly: I am planning savings, a scholarship or a loan",
            passes: true,
            internalNote:
              "PARTIALLY FUNDED STUDY APPLICANT: Map exact tuition + CAD 22,895 gap; structure sponsor documentation, scholarship search, or education loan timeline well ahead of visa filing.",
          },
          {
            value: "no_funds",
            label: "No funding available right now",
            passes: false,
            gapNote:
              "A study visa requires upfront proof of tuition and living costs. Worker routes like Atlantic Canada need much less savings.",
            internalNote: "FUNDING BLOCKER FOR STUDY PERMIT: No tuition/living funds. Pivot to AIP (CAD 3,815) or RCIP.",
          },
        ],
      },
      {
        id: "intake",
        criterion: "Timeline",
        technicalCriterion: "Target Study Intake Window (6–9 Months Lead Time)",
        prompt: "When do you hope to start studying in Canada?",
        hint: "Starting 6 to 9 months ahead gives time for admission and your study visa.",
        options: [
          { value: "2026_2027", label: "Within the next 2 years", passes: true },
          {
            value: "just_browsing",
            label: "More than 2 years from now",
            passes: false,
            gapNote: "We are currently enrolling for the next two intakes. Reach out when you are closer to starting.",
            internalNote: "TIMELINE NURTURE LEAD: Beyond 2-year intake window; keep on newsletter/nurture list.",
          },
        ],
      },
      policeQuestion({
        hint: "A police certificate may be requested during your study visa and is needed later for permanent stay.",
        internalChecklist:
          "Police clearance certificate for the applicant's countries (see Origin-Specific Document Notes; if requested for study permit, mandatory later for PR).",
      }),
      medicalQuestion({
        hint: "Students from some countries (including Ghana) do a standard medical checkup with an approved doctor before applying.",
        internalChecklist:
          "Upfront Immigration Medical Exam (IME) with an IRCC panel physician before study permit submission where the applicant lived 6+ months in the past year in a designated country (e.g. Ghana); usually not needed for UK residents.",
        readyNote:
          "UPFRONT IME MAY BE REQUIRED FOR STUDY PERMIT (required for residents of designated countries such as Ghana; usually not for UK residents). Book with an IRCC panel physician shortly before visa submission where required.",
      }),
      historyQuestion(),
    ],
  },
};

export const PATHWAY_ORDER: PathwayId[] = [
  "uk-iec",
  "rcip",
  "aip",
  "pnp",
  "education",
  "skilled-ee",
  "french-ee",
  "study-pr",
];

/* ------------------------------------------------------------------ */
/* Evaluation & Private Salesforce Advisor Brief Builder               */
/* ------------------------------------------------------------------ */

export interface EvaluatedCriterion {
  id: string;
  criterion: string;
  technicalCriterion: string;
  group: QuestionGroup;
  answer: string;
  status: CriterionStatus;
  customerItem?: string;
  gapNote?: string;
  internalNote?: string;
  internalChecklist?: string;
  highRiskFlag?: boolean;
}

export const evaluateAnswers = (
  config: PathwayCheckerConfig,
  answers: Record<string, string>,
  profile?: Partial<ApplicantProfile>
): EvaluatedCriterion[] =>
  config.questions.map((q) => {
    const opt = q.options.find((o) => o.value === answers[q.id]);
    return {
      id: q.id,
      criterion: q.criterion,
      technicalCriterion: q.technicalCriterion,
      group: q.group ?? "core",
      answer: opt?.label ?? "Not answered",
      status: optionStatus(opt),
      customerItem: localizeCustomerItem(opt?.customerItem ?? q.customerItem, profile),
      gapNote: opt?.gapNote,
      internalNote: opt?.internalNote,
      internalChecklist: opt?.internalChecklist ?? q.internalChecklist,
      highRiskFlag: opt?.highRiskFlag,
    };
  });

export interface ApplicantContact extends Partial<ApplicantProfile> {
  email: string;
  phone: string;
}

/**
 * Deduplicated, concise 3–5 item plain-English list for the customer results UI.
 */
export const buildCustomerChecklist = (rows: EvaluatedCriterion[]): string[] => {
  const seen = new Set<string>();
  const items: string[] = [];
  for (const row of rows) {
    if (row.customerItem && !seen.has(row.customerItem)) {
      seen.add(row.customerItem);
      items.push(row.customerItem);
    }
  }
  return items;
};

/**
 * Full verbose technical Advisor Case Brief written EXCLUSIVELY to the private
 * Salesforce Admin-only field "Applicant Requirements (Internal)"
 * (`Applicant_Requirements__c` / `00NSj0000052TJF`).
 */
export const buildInternalRequirements = (
  config: PathwayCheckerConfig,
  rows: EvaluatedCriterion[],
  contact: ApplicantContact
): string => {
  const coreRows = rows.filter((r) => r.group === "core");
  const admRows = rows.filter((r) => r.group === "admissibility");
  const gaps = rows.filter((r) => r.status === "gap");
  const actions = rows.filter((r) => r.status === "action");
  const highRisks = rows.filter((r) => r.highRiskFlag);
  const eligible = gaps.length === 0;
  const metCount = rows.length - gaps.length;
  const timestamp = new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";

  let readinessTier: string;
  if (highRisks.length > 0) {
    readinessTier = "TIER 3: ADMISSIBILITY / LEGAL REVIEW REQUIRED BEFORE FILING";
  } else if (!eligible) {
    readinessTier = "TIER 4: NOT ELIGIBLE TODAY (RESOLVE BLOCKER OR PIVOT ROUTE)";
  } else if (actions.length <= 2) {
    readinessTier = "TIER 1: STRONG CANDIDATE / READY TO ONBOARD";
  } else {
    readinessTier = "TIER 2: ELIGIBLE BASELINE / NEEDS DOCUMENT & FILE PREP";
  }

  const statusTag = (s: CriterionStatus) =>
    s === "met" ? "MET" : s === "action" ? "ACTION NEEDED" : "BLOCKER";

  const lines: string[] = [
    "================================================================",
    "COHBY GLOBAL: PRIVATE ADVISOR CASE BRIEF (CANADA 2027)",
    "================================================================",
    `Pathway:          ${config.internalTitle}`,
    `Verdict:          ${eligible ? "ELIGIBLE" : "NOT CURRENTLY ELIGIBLE"} (${metCount} of ${rows.length} criteria met)`,
    `Readiness Tier:   ${readinessTier}`,
    `Hard Blockers:    ${gaps.length} | Follow-Up Action Items: ${actions.length} | High-Risk Flags: ${highRisks.length}`,
    `Applicant Email:  ${contact.email}`,
    `Phone / WhatsApp: ${contact.phone}`,
    `Passport:         ${contact.citizenship || "Not stated"}`,
    `Residence:        ${contact.residence?.trim() || "Not stated"}`,
    `Assessed At:      ${timestamp}`,
    "",
    "PATHWAY TECHNICAL BASELINE (INTERNAL REFERENCE):",
    config.internalBaseline,
    "",
  ];

  if (gaps.length > 0) {
    lines.push("----------------------------------------------------------------");
    lines.push(`1. HARD BLOCKERS TO RESOLVE (${gaps.length})`);
    lines.push("----------------------------------------------------------------");
    gaps.forEach((r, i) => {
      lines.push(`${i + 1}. ${r.technicalCriterion} [BLOCKER]`);
      lines.push(`   Applicant Answer: ${r.answer}`);
      if (r.internalNote) lines.push(`   Advisor Action:   ${r.internalNote}`);
      else if (r.gapNote) lines.push(`   Advisor Action:   ${r.gapNote}`);
    });
    lines.push("");
  }

  if (actions.length > 0) {
    lines.push("----------------------------------------------------------------");
    lines.push(`2. REQUIRED FOLLOW-UPS & RISK MITIGATION (${actions.length})`);
    lines.push("----------------------------------------------------------------");
    actions.forEach((r, i) => {
      lines.push(`${i + 1}. ${r.technicalCriterion} [ACTION NEEDED${r.highRiskFlag ? " - HIGH RISK" : ""}]`);
      lines.push(`   Applicant Answer: ${r.answer}`);
      if (r.internalNote) lines.push(`   Advisor Guidance: ${r.internalNote}`);
    });
    lines.push("");
  }

  lines.push("----------------------------------------------------------------");
  lines.push("3. CORE PATHWAY CRITERIA BREAKDOWN");
  lines.push("----------------------------------------------------------------");
  coreRows.forEach((r) => {
    lines.push(`• ${r.technicalCriterion} [${statusTag(r.status)}]`);
    lines.push(`  Answer: ${r.answer}`);
  });
  lines.push("");

  lines.push("----------------------------------------------------------------");
  lines.push("4. ADMISSIBILITY, LICENSING & DOCUMENTS BREAKDOWN");
  lines.push("----------------------------------------------------------------");
  admRows.forEach((r) => {
    lines.push(`• ${r.technicalCriterion} [${statusTag(r.status)}]`);
    lines.push(`  Answer: ${r.answer}`);
  });
  lines.push("");

  const checklist = Array.from(
    new Set(
      rows
        .map((r) => r.internalChecklist)
        .filter((item): item is string => Boolean(item))
    )
  );
  if (checklist.length > 0) {
    lines.push("----------------------------------------------------------------");
    lines.push("5. COMPLETE ADVISOR DOCUMENT & VERIFICATION CHECKLIST");
    lines.push("----------------------------------------------------------------");
    checklist.forEach((item) => lines.push(`[ ] ${item}`));
    buildOriginNotes(contact).checklist.forEach((item) =>
      lines.push(`[ ] ${item.replace(/<[^>]+>/g, "")}`)
    );
    lines.push("");
  }

  if (config.alternatives.length > 0) {
    lines.push("----------------------------------------------------------------");
    lines.push("6. RECOMMENDED ALTERNATIVE / PARALLEL PATHWAYS");
    lines.push("----------------------------------------------------------------");
    config.alternatives.forEach((altId) => {
      const alt = PATHWAY_CHECKERS[altId];
      lines.push(`• ${alt.internalTitle} (${alt.shortTitle})`);
    });
  }

  return lines.join("\n");
};

/* ------------------------------------------------------------------ */
/* Rich-Text HTML Builders for Salesforce Lightning                    */
/* ------------------------------------------------------------------ */

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const consultationTopics: Record<string, string> = {
  education: "Confirm the highest credential actually completed and whether the school can issue the certificate and transcript. Discuss a realistic timeline to close the education gap.",
  education_credential: "Confirm the credential and whether an assessment exists. Review the report or agree on how to request the missing school records.",
  academics: "Review the applicant’s transcripts and qualifications against their study goal. Discuss prerequisites and a realistic study level before shortlisting programs.",
  experience: "Ask for paid employment dates, weekly hours, and actual duties. Identify what experience can be documented and when the applicant could close the shortfall.",
  experience_12m: "Review when the applicant taught, their hours and duties, and what the school can confirm in writing. Agree on how to verify or build the necessary experience.",
  skilled_work: "Review job duties, dates, and hours against the occupation being assessed. Identify evidence to request or experience the applicant still needs to build.",
  work_evidence: "Ask which employers can issue reference letters and what genuine pay or employment records are available. Agree on what the applicant will request first.",
  sector: "Review job duties and qualifications, then check whether a current stream matches. Ask about other documented occupations if the declared job is a poor fit.",
  skilled_occupation: "Confirm the applicant’s actual duties, licences and training. Check the job against the current healthcare, trades or other category lists before advising on this route.",
  skilled_experience: "Review employment dates, weekly hours and duties in the last 3 years, and what the employer can confirm in writing. Agree on how to verify or build the missing time.",
  teaching_noc: "Confirm the applicant’s actual teaching or care duties, age group, and credentials. Review whether they fit the occupation being assessed.",
  language: "Ask about prior tests, confidence, and preparation time. Agree on a practice assessment and a testing plan tied to the pathway and job.",
  french_level: "Ask about current speaking, listening, reading, and writing levels. Discuss a diagnostic and review the route after results or a realistic preparation period.",
  english: "Check the applicant’s existing scores and the intended school’s requirements. Discuss test preparation or a new test date if there is a shortfall.",
  funds: "Confirm household size, available savings, and when those funds can be documented. Review the current requirement and agree on a savings target or screen another route.",
  funding: "Review tuition, living costs, and who can document the funding. Discuss scholarships, a later intake, or a more affordable program if study fits the applicant’s goals.",
  town_commitment: "Ask where the applicant would genuinely live and work, and what limits that choice. Screen other locations and routes if a participating community is a poor fit.",
  atlantic_intent: "Ask which locations the applicant would consider and whether they have an employer lead. Confirm any offer and interest in settling there before advancing this route.",
  provincial_connection: "Confirm where the applicant has worked, studied, or has family or an employer connection. Check which current streams recognize that connection.",
  outside_quebec: "Confirm the applicant’s intended place of residence. If Quebec is their goal, review the appropriate separate process with a qualified advisor.",
  public_pgwp: "Confirm the intended school, program, and intake. Verify the specific program’s status before discussing deposits or post-study plans.",
  intake: "Ask what can realistically be ready for the intended intake. Set a document timeline or consider a later intake if the current one is too soon.",
  iec_age: "Confirm the applicant's date of birth. If outside 18 to 35, move straight to Express Entry, PNP or study options.",
  iec_passport: "Confirm the exact passport type and expiry. Non-British-citizen passports need a different route.",
  iec_history: "Confirm dates and categories of earlier IEC permits, then screen Canadian Experience Class or employer-driven routes.",
  iec_funds: "Agree on a savings target and timeline for CAD 2,500 plus a return ticket.",
  police: "Arrange a private review of what happened and which court or police records are available for the reviewing professional.",
  history: "Ask the applicant to gather the decision or removal paperwork and its dates for private review.",
};

const buildConsultationGuide = (
  config: PathwayCheckerConfig,
  gaps: EvaluatedCriterion[],
  highRisks: EvaluatedCriterion[],
  profile?: Partial<ApplicantProfile>
): string => {
  const topics = gaps.map((row) => {
    const topic = config.id === "rcip" && row.id === "funds"
      ? "Confirm household size and accessible savings. If the applicant would settle in Atlantic Canada, compare current settlement funds and screen for a designated employer offer."
      : consultationTopics[row.id] ?? "Confirm what is missing and what evidence the applicant can provide. Agree on the first step to verify or address it.";
    const note = row.internalNote ?? row.gapNote;
    return `<li><b>${escapeHtml(row.criterion)}</b><br/><i>Applicant reported:</i> ${escapeHtml(row.answer)}<br/><b>Discuss:</b> ${escapeHtml(topic)}${note ? `<br/><i>Screening note:</i> ${escapeHtml(note)}` : ""}</li>`;
  });
  const otherRoutes = alternativesFor(config, profile).map((id) => PATHWAY_CHECKERS[id].internalTitle);

  return [
    `<h3 style="color: #B91C1C;">1. ADVISOR CONSULTATION GUIDE</h3>`,
    highRisks.length > 0
      ? `<p><b>Review first:</b> Refer ${escapeHtml(highRisks.map((row) => row.criterion).join(", "))} for review by a qualified Canadian immigration professional before discussing filing.</p>`
      : "",
    `<p>Confirm the applicant’s goals and start with these ${gaps.length === 1 ? "blocker" : "blockers"}.</p>`,
    `<ul>${topics.join("")}</ul>`,
    otherRoutes.length > 0
      ? `<p><b>Other routes to screen:</b> ${escapeHtml(otherRoutes.join(" · "))}. Check current requirements and the applicant’s goals. Discuss study only if it fits their education plans and budget.</p>`
      : "",
    `<p><b>Close the call:</b> Agree on one next action and when the advisor will reassess. Start the delivery plan once a pathway is confirmed.</p><hr/>`,
  ].join("");
};

interface DeliveryPhase {
  phaseTitle: string;
  tasks: string[];
}

const buildCohbyDeliveryPhases = (
  config: PathwayCheckerConfig,
  rows: EvaluatedCriterion[],
  profile?: Partial<ApplicantProfile>
): DeliveryPhase[] => {
  if (config.id === "uk-iec") return buildIecDeliveryPhases(rows);
  const byId = Object.fromEntries(rows.map((r) => [r.id, r]));
  const weakWorkProof = byId.work_evidence?.status === "action";
  const passportExpiring =
    byId.history?.answer.toLowerCase().includes("expired") ||
    byId.history?.answer.toLowerCase().includes("within 2 years");
  const priorRefusal = byId.history?.answer.toLowerCase().includes("refusal");
  const highRisk = rows.some((r) => r.highRiskFlag);
  const needsEmployerOffer =
    config.id === "rcip" || config.id === "aip" || config.id === "pnp";

  const phase1: string[] = [
    "<b>Discovery &amp; NOC Mapping:</b> Verify applicant's exact daily duties against official NOC 2021 codes and confirm TEER eligibility before taking fees or filing.",
    "<b>Identity &amp; Name-Consistency Audit:</b> Cross-check exact spelling across passport, birth certificate, school certificates, and university transcripts; arrange a statutory declaration early if any names differ.",
  ];
  if (passportExpiring) {
    phase1.push(
      `<b>Urgent Passport Renewal:</b> Direct applicant to renew their passport immediately via ${
        profile?.citizenship === "United Kingdom"
          ? "HM Passport Office"
          : profile?.citizenship === "Ghana"
          ? "the Ghana Passport Office"
          : "their national passport office"
      } (2+ years validity needed before visa issuance).`
    );
  }
  if (priorRefusal) {
    phase1.push(
      "<b>Refusal History &amp; GCMS Review:</b> Collect every prior visa refusal letter (and request GCMS notes if Canada) to build an honest Letter of Explanation and prevent a 5-year misrepresentation ban."
    );
  }
  if (highRisk) {
    phase1.push(
      "<b>Admissibility Pre-Clearance:</b> Flag case for senior review (criminal rehabilitation, excessive-demand medical estimate, or ban expiry) before any submission."
    );
  }

  const phase2: string[] = [];
  if (needsEmployerOffer) {
    phase2.push(
      "<b>Canadian-Style CV Rebuild:</b> Rewrite applicant's CV into a crisp 2-page Canadian format (no photo, no date of birth, NOC-matched action bullets) plus tailored employer cover letter."
    );
    if (config.id === "aip") {
      phase2.push(
        "<b>Designated Atlantic Employer Matching:</b> Target designated AIP employers across Nova Scotia, New Brunswick recruitment missions, PEI, and Newfoundland &amp; Labrador; verify employer designation and confirm zero illegal LMIA/job-offer fees."
      );
    } else if (config.id === "rcip") {
      phase2.push(
        "<b>RCIP Designated Employer Outreach:</b> Match applicant's NOC to the 14 participating rural town priority job lists opening from Jan 2027 (NS, ON, MB, SK, AB, BC) and manage employer applications + interview prep."
      );
    } else {
      phase2.push(
        "<b>Provincial Stream &amp; Employer Targeting:</b> Shortlist matching PNP streams (SINP, NB recruitment drives, MPNP relative stream, OINP, AAIP) and coach employer outreach or EOI registration."
      );
    }
  } else if (config.id === "education" || config.id === "french-ee" || config.id === "skilled-ee") {
    phase2.push(
      "<b>CRS Score &amp; Profile Strategy:</b> Calculate full Express Entry CRS score, map spouse/language/education boosts, and draft the complete Express Entry profile once WES and test scores are in hand."
    );
    if (config.id === "education") {
      phase2.push(
        "<b>Teaching File &amp; Licensing Roadmap:</b> Assemble teaching licence/registration and letter of good standing (Ghana: NTC + GES letters; UK: QTS/TRN or GTCS), employer appointment letters, and map provincial teacher/ECE certification steps post-ITA."
      );
    } else if (config.id === "skilled-ee") {
      phase2.push(
        "<b>Category Match &amp; Licensing Roadmap:</b> Confirm the NOC sits on the current Healthcare &amp; Social Services, Trades or STEM list, then map the regulator path (NNAS + provincial nursing college, MCC/PEBC/CSMLS, or Red Seal / provincial trade certification) and collect home-country licence + good-standing letters."
      );
    } else {
      phase2.push(
        "<b>French Fast-Track Coaching:</b> Schedule TEF Canada or TCF Canada prep toward NCLC 7 (Express Entry French draws) or NCLC 5 (Francophone Community Pilot)."
      );
    }
  } else {
    phase2.push(
      "<b>Public University &amp; PGWP Shortlisting:</b> Select 3 public institutions in smaller Canadian provinces whose programs qualify for a post-graduation work permit and align with local PR pathways."
    );
    phase2.push(
      "<b>Admissions &amp; SOP Packaging:</b> Edit Statement of Purpose, review academic reference letters, submit university applications, and track Letter of Acceptance + Provincial Attestation Letter (PAL)."
    );
  }

  const phase3: string[] = [
    "<b>Credential Verification (WES):</b> Initiate WES ECA early and guide direct sealed transcript dispatch from the applicant's university (allow 2 to 4 months).",
    "<b>Language Test Planning:</b> Help applicant book the right test (IELTS General, PTE Core, IELTS Academic, or TEF/TCF Canada) with clear target band scores.",
  ];
  if (weakWorkProof) {
    phase3.push(
      "<b>Work Proof Remediation (Priority):</b> Draft NOC-aligned reference letter templates and assemble corroborating proof (appointment/promotion letters, tax and pension records, bank salary deposits) to counter weak payslip/cash-pay refusal risk."
    );
  } else if (config.id !== "study-pr") {
    phase3.push(
      "<b>Reference Letter Compliance Check:</b> Audit employer letters on company letterhead to confirm exact job title, NOC duties, hours/week, salary, and dates match payslips and pension/tax records."
    );
  }
  phase3.push(
    "<b>Proof-of-Funds Structuring:</b> Review 6-month bank statement plan (steady savings, no sudden unexplained lump sums or borrowed funds) matching the exact CAD threshold."
  );

  const phase4: string[] = [];
  if (config.id === "aip") {
    phase4.push(
      "<b>Settlement Plan &amp; Provincial Endorsement:</b> Arrange free online settlement plan from an IRCC-approved agency, coordinate employer endorsement submission, and confirm 2-year work permit option while PR processes."
    );
  } else if (config.id === "rcip") {
    phase4.push(
      "<b>Community Recommendation &amp; Work Permit:</b> Coordinate employer's community recommendation filing during the town's open intake window and prepare the bridging 2-year work permit + PR file."
    );
  }
  phase4.push(
    "<b>Police Clearance &amp; Panel Medical:</b> Trigger police clearance from the applicant's country (+ any 6+ month country since age 18; see Origin-Specific Document Notes) and IRCC panel physician medical exam (including ALL non-accompanying family members)."
  );
  phase4.push(
    "<b>Final Filing, Biometrics &amp; Pre-Departure:</b> Run full pre-submission compliance audit, guide the VFS Global biometrics appointment (see Origin-Specific Document Notes), track IRCC updates, and deliver pre-departure settlement checklist."
  );

  return [
    { phaseTitle: "Phase 1: Discovery & Case Audit", tasks: phase1 },
    {
      phaseTitle: needsEmployerOffer
        ? "Phase 2: Canadian CV, Employer Matching & Job Search"
        : config.id === "study-pr"
        ? "Phase 2: School Selection, Admissions & Visa Packaging"
        : "Phase 2: Profile Strategy, Licensing & Score Optimization",
      tasks: phase2,
    },
    { phaseTitle: "Phase 3: Credentials, Tests & Evidence Pack", tasks: phase3 },
    { phaseTitle: "Phase 4: Endorsement, Admissibility & Filing", tasks: phase4 },
  ];
};

/** Delivery plan for the UK IEC Working Holiday (no employer offer, no PR file up front). */
const buildIecDeliveryPhases = (rows: EvaluatedCriterion[]): DeliveryPhase[] => {
  const byId = Object.fromEntries(rows.map((r) => [r.id, r]));
  const second = byId.iec_history?.answer.toLowerCase().includes("once");
  return [
    {
      phaseTitle: "Phase 1: Eligibility & Season Timing",
      tasks: [
        "<b>Eligibility Confirmation:</b> Verify British citizen passport, age 18 to 35 on profile submission, and previous IEC participations" +
          (second ? " (second participation: confirm first permit dates and current-season rules)." : "."),
        "<b>Season Strategy:</b> Check current-season Working Holiday quota for UK citizens and the rounds-of-invitations schedule; set target arrival window.",
      ],
    },
    {
      phaseTitle: "Phase 2: IEC Profile, Pool & Invitation",
      tasks: [
        "<b>IEC Profile Submission:</b> Create the IEC profile and enter the Working Holiday pool; monitor for an Invitation to Apply (accept within 10 days).",
        "<b>Work Permit Application:</b> Upload ACRO police certificate, CV, passport, family information and pay fees (CAD 179.75 IEC + CAD 100 open work permit holder) within 20 days of accepting the invitation.",
      ],
    },
    {
      phaseTitle: "Phase 3: Biometrics, Funds & Insurance",
      tasks: [
        "<b>Biometrics:</b> Book VFS Global UK (CAD 85) within 30 days of the biometric instruction letter.",
        "<b>Proof of Funds &amp; Insurance:</b> CAD 2,500 bank statement plus return ticket or funds; health insurance covering the entire stay (permit length can be capped to insurance).",
      ],
    },
    {
      phaseTitle: "Phase 4: Arrival, Work & PR Bridge",
      tasks: [
        "<b>Port of Entry:</b> Activate the permit with the POE Letter of Introduction within 12 months; carry funds, insurance and return-ticket evidence.",
        "<b>Job Search &amp; PR Plan:</b> Canadian CV and job search in TEER 0-3 roles; after 12 months skilled Canadian work, file Express Entry (Canadian Experience Class) or a PNP employer stream before the permit ends.",
      ],
    },
  ];
};

/**
 * Concise, clean rich-text summary for "Any Questions and Comments" (00NSj000002uvyXMAQ)
 * so the standard comments box stays tidy instead of duplicating a wall of text.
 */
export const buildCommentsSummaryHtml = (
  config: PathwayCheckerConfig,
  rows: EvaluatedCriterion[]
): string => {
  const gaps = rows.filter((r) => r.status === "gap").length;
  const actions = rows.filter((r) => r.status === "action").length;
  const eligible = gaps === 0;
  const verdictColor = eligible ? "#15803D" : "#B91C1C";
  const verdictLabel = eligible ? "ELIGIBLE" : "NOT CURRENTLY ELIGIBLE";

  return [
    `<p><b style="color: #0B1E36;">Canada 2027 Eligibility Check:</b> `,
    `<span style="color: ${verdictColor};"><b>${verdictLabel}</b></span>`,
    ` | <b style="color: #2B618C;">${escapeHtml(config.internalTitle)}</b></p>`,
    `<p><i>Blockers: ${gaps} | Follow-up items: ${actions}</i></p>`,
  ].join("");
};

/**
 * Color-coded, structured Rich-Text HTML Case Brief for the private Admin-only
 * Salesforce field "Advisor Case Brief (Internal)" (`Advisor_Case_Brief__c` / `00NSj0000052f5p`).
 * Uses only Salesforce Lightning Rich Text Area supported tags and inline colors.
 */
export const buildAdvisorCaseBriefHtml = (
  config: PathwayCheckerConfig,
  rows: EvaluatedCriterion[],
  contact: ApplicantContact
): string => {
  const coreRows = rows.filter((r) => r.group === "core");
  const admRows = rows.filter((r) => r.group === "admissibility");
  const gaps = rows.filter((r) => r.status === "gap");
  const actions = rows.filter((r) => r.status === "action");
  const highRisks = rows.filter((r) => r.highRiskFlag);
  const eligible = gaps.length === 0;
  const metCount = rows.length - gaps.length;
  const timestamp = new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";

  let tierLabel: string;
  let tierColor: string;
  if (highRisks.length > 0) {
    tierLabel = "TIER 3: ADMISSIBILITY / LEGAL REVIEW REQUIRED BEFORE FILING";
    tierColor = "#B91C1C";
  } else if (!eligible) {
    tierLabel = "TIER 4: NOT ELIGIBLE TODAY (RESOLVE BLOCKER OR PIVOT ROUTE)";
    tierColor = "#2B618C";
  } else if (actions.length <= 2) {
    tierLabel = "TIER 1: STRONG CANDIDATE (READY TO ONBOARD)";
    tierColor = "#15803D";
  } else {
    tierLabel = "TIER 2: ELIGIBLE BASELINE (NEEDS DOCUMENT & FILE PREP)";
    tierColor = "#C2410C";
  }

  const verdictColor = eligible ? "#15803D" : "#B91C1C";
  const statusBadge = (s: CriterionStatus, isHighRisk?: boolean): string => {
    if (s === "met") return `<span style="color: #15803D;"><b>[MET]</b></span>`;
    if (s === "gap") return `<span style="color: #B91C1C;"><b>[BLOCKER]</b></span>`;
    return `<span style="color: ${isHighRisk ? "#B91C1C" : "#C2410C"};"><b>[ACTION NEEDED${isHighRisk ? " - HIGH RISK" : ""}]</b></span>`;
  };

  const parts: string[] = [];

  // Executive Case Summary Header
  parts.push(
    `<h3 style="color: #0B1E36;">COHBY GLOBAL: PRIVATE ADVISOR CASE BRIEF (CANADA 2027)</h3>`,
    `<p>`,
    `<b>Pathway:</b> <span style="color: #2B618C;"><b>${escapeHtml(config.internalTitle)}</b></span><br/>`,
    `<b>Verdict:</b> <span style="color: ${verdictColor};"><b>${eligible ? "ELIGIBLE" : "NOT CURRENTLY ELIGIBLE"}</b></span> (${metCount} of ${rows.length} criteria met)<br/>`,
    `<b>Readiness Tier:</b> <span style="color: ${tierColor};"><b>${tierLabel}</b></span><br/>`,
    `<b>Summary Counts:</b> Hard Blockers: <b>${gaps.length}</b> | Follow-Up Action Items: <b>${actions.length}</b> | High-Risk Flags: <b>${highRisks.length}</b><br/>`,
    `<b>Applicant Contact:</b> ${escapeHtml(contact.email)} | <b>Phone / WhatsApp:</b> ${escapeHtml(contact.phone)}<br/>`,
    `<b>Passport / Citizenship:</b> ${escapeHtml(contact.citizenship || "Not stated")} | <b>Country of Residence:</b> ${escapeHtml(contact.residence?.trim() || "Not stated")}<br/>`,
    `<i>Assessed: ${timestamp}</i>`,
    `</p>`,
    `<p><b style="color: #0B1E36;">Pathway Technical Baseline:</b> <i>${escapeHtml(config.internalBaseline)}</i></p>`,
    `<hr/>`
  );

  if (gaps.length > 0) {
    parts.push(buildConsultationGuide(config, gaps, highRisks, contact));
  }

  const deliverySection = gaps.length > 0 ? 2 : 1;
  const phases = buildCohbyDeliveryPhases(config, rows, contact);
  parts.push(
    `<h3 style="color: #EA7C01;">${deliverySection}. COHBY GLOBAL DELIVERY PLAN</h3>`,
    `<p><i>${eligible ? "Delivery steps after the advisor verifies the applicant’s answers." : "Use these delivery steps if the advisor confirms this pathway is viable."}</i></p>`
  );
  phases.forEach((phase) => {
    parts.push(`<h4 style="color: #2B618C;">${escapeHtml(phase.phaseTitle)}</h4>`);
    parts.push(`<ul>${phase.tasks.map((t) => `<li>${t}</li>`).join("")}</ul>`);
  });
  parts.push(`<hr/>`);

  if (actions.length > 0) {
    parts.push(
      `<h3 style="color: #C2410C;">${deliverySection + 1}. APPLICANT ACTION ITEMS &amp; RISK MITIGATION (${actions.length})</h3>`,
      `<p><i>Items the applicant has not completed yet or risk areas our advisor must actively manage before filing:</i></p>`,
      `<ol>`
    );
    actions.forEach((r) => {
      parts.push(
        `<li><b>${escapeHtml(r.technicalCriterion)}</b> ${statusBadge("action", r.highRiskFlag)}<br/>` +
          `<i>Applicant Answer:</i> ${escapeHtml(r.answer)}` +
          (r.internalNote
            ? `<br/><span style="color: #2B618C;"><b>Advisor Guidance:</b></span> ${escapeHtml(r.internalNote)}`
            : "") +
          `</li>`
      );
    });
    parts.push(`</ol><hr/>`);
  }

  const scorecardNum = deliverySection + 1 + (actions.length > 0 ? 1 : 0);
  parts.push(
    `<h3 style="color: #2B618C;">${scorecardNum}. FULL ASSESSMENT SCORECARD</h3>`,
    `<h4 style="color: #0B1E36;">Core Pathway Criteria</h4>`,
    `<ul>`
  );
  coreRows.forEach((r) => {
    parts.push(
      `<li><b>${escapeHtml(r.technicalCriterion)}</b> ${statusBadge(r.status, r.highRiskFlag)}<br/>` +
        `<i>Answer:</i> ${escapeHtml(r.answer)}</li>`
    );
  });
  parts.push(
    `</ul>`,
    `<h4 style="color: #0B1E36;">Admissibility, Licensing &amp; Documents</h4>`,
    `<ul>`
  );
  admRows.forEach((r) => {
    parts.push(
      `<li><b>${escapeHtml(r.technicalCriterion)}</b> ${statusBadge(r.status, r.highRiskFlag)}<br/>` +
        `<i>Answer:</i> ${escapeHtml(r.answer)}</li>`
    );
  });
  parts.push(`</ul><hr/>`);

  // Section 5: Complete Document & Verification Checklist
  const checklist = Array.from(
    new Set(
      rows
        .map((r) => r.internalChecklist)
        .filter((item): item is string => Boolean(item))
    )
  );
  parts.push(
    `<h3 style="color: #0B1E36;">${scorecardNum + 1}. COMPLETE DOCUMENT &amp; VERIFICATION CHECKLIST</h3>`,
    `<ul>`
  );
  checklist.forEach((item) => {
    parts.push(`<li>&#9744; ${escapeHtml(item)}</li>`);
  });
  parts.push(`</ul>`);

  // Origin-specific documents (UK / Ghana / other), from passport + residence
  const originNotes = buildOriginNotes(contact);
  parts.push(
    `<h4 style="color: #0B1E36;">Origin-Specific Document Notes (${escapeHtml(originNotes.label)})</h4>`,
    `<ul>${originNotes.checklist.map((item) => `<li>&#9744; ${item}</li>`).join("")}</ul>`
  );

  // Recommended Alternative / Parallel Pathways
  const briefAlternatives = alternativesFor(config, contact);
  if (eligible && briefAlternatives.length > 0) {
    parts.push(
      `<h4 style="color: #EA7C01;">Recommended Backup / Parallel Pathways</h4>`,
      `<ul>`
    );
    briefAlternatives.forEach((altId) => {
      const alt = PATHWAY_CHECKERS[altId];
      parts.push(
        `<li><b>${escapeHtml(alt.internalTitle)}</b> <i>(${escapeHtml(alt.shortTitle)})</i></li>`
      );
    });
    parts.push(`</ul>`);
  }

  return parts.join("");
};
