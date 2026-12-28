/**
 * Canada 2027 eligibility checker: the questions, the routes and the short
 * customer checklist. The adviser's prep plan lives in `canadaCaseBrief.ts`.
 *
 * Copy rules:
 * - Everything here except `internalTitle` is shown to customers. Use everyday
 *   English with ZERO Canadian immigration jargon (no IRCC, NOC, TEER, CLB,
 *   NCLC, WES, ECA, LMIA, PGWP, PAL, Express Entry or province initials).
 * - The checker is there to start a conversation. Only mark an answer
 *   `passes: false` when it truly closes the route; everything else is
 *   something the team works through on the call.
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

export type Answers = Record<string, string>;

export interface EligibilityOption {
  value: string;
  label: string;
  /** false = this route is closed to them today */
  passes: boolean;
  /** Friendly explanation shown when the route is closed */
  gapNote?: string;
  /** Replaces the question's checklist item when this answer is chosen */
  customerItem?: string;
}

export interface EligibilityQuestion {
  id: string;
  /** Short label for the progress bar and the adviser's answer list */
  criterion: string;
  prompt: string;
  hint: string;
  /** Line for the customer's "what you will need" list */
  customerItem?: string;
  /** Choice questions list options; text questions leave this empty */
  options: EligibilityOption[];
  /** Short typed answer instead of options */
  text?: { placeholder: string; maxLength: number };
  /** Only ask when earlier answers make it relevant */
  showIf?: (answers: Answers) => boolean;
}

export interface PathwayCheckerConfig {
  id: PathwayId;
  title: string;
  shortTitle: string;
  subtitle: string;
  /** Official route name, written ONLY to Salesforce */
  internalTitle: string;
  eligibleMessage: string;
  ineligibleMessage: string;
  alternatives: PathwayId[];
  questions: EligibilityQuestion[];
}

/* ------------------------------------------------------------------ */
/* Applicant origin                                                    */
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

export interface ApplicantContact extends Partial<ApplicantProfile> {
  email: string;
  phone: string;
}

export const isUkCitizen = (profile?: Partial<ApplicantProfile>): boolean =>
  profile?.citizenship === "United Kingdom";

/** True when the person holds that passport or lives in that country. */
export const hasTie = (
  profile: Partial<ApplicantProfile> | undefined,
  country: "United Kingdom" | "Ghana"
): boolean =>
  profile?.citizenship === country ||
  (profile?.residence ?? "").trim().toLowerCase() === country.toLowerCase();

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

/* ------------------------------------------------------------------ */
/* Shared questions                                                    */
/* ------------------------------------------------------------------ */

const PASSPORT_ITEM = "Valid passport, police check & medical checkup";
const WORK_ITEM = "Work reference letters & pay records";
const LICENCE_ITEM = "Canadian work registration (we guide you through it)";

const yes = (value: string, label: string, customerItem?: string): EligibilityOption => ({
  value,
  label,
  passes: true,
  customerItem,
});

const no = (value: string, label: string, gapNote: string): EligibilityOption => ({
  value,
  label,
  passes: false,
  gapNote,
});

type JobValue =
  | "teacher" | "ece" | "lecturer" | "nurse" | "care" | "health_pro" | "trade"
  | "professional" | "it" | "driver" | "cook" | "farm_food" | "other";

const JOB_OPTIONS: Record<JobValue, EligibilityOption> = {
  teacher: yes("teacher", "School teacher (kindergarten, primary or secondary)", LICENCE_ITEM),
  ece: yes("ece", "Nursery teacher, special-needs support or teaching assistant", LICENCE_ITEM),
  lecturer: yes("lecturer", "University lecturer or school administrator"),
  nurse: yes("nurse", "Nurse or midwife", LICENCE_ITEM),
  care: yes("care", "Healthcare assistant, care worker or caregiver"),
  health_pro: yes("health_pro", "Doctor, pharmacist, lab scientist or other health specialist", LICENCE_ITEM),
  trade: yes("trade", "Skilled trade (electrician, plumber, welder, carpenter, mechanic)", "Trade certificate & work records"),
  professional: yes("professional", "Engineer, accountant, social worker or similar", LICENCE_ITEM),
  it: yes("it", "IT, software or data"),
  driver: yes("driver", "Truck, bus or heavy-vehicle driver", "Canadian commercial driving licence (after arrival)"),
  cook: yes("cook", "Cook, chef, hotel or restaurant work"),
  farm_food: yes("farm_food", "Farming, food processing, factory or cleaning work"),
  other: yes("other", "Office, sales or another job"),
};

const jobQuestion = (
  without: JobValue[] = [],
  closed: Partial<Record<JobValue, string>> = {}
): EligibilityQuestion => ({
  id: "occupation",
  criterion: "Job",
  prompt: "What kind of work do you do?",
  hint: "Pick the closest match. If you have done more than one, pick your main job.",
  options: (Object.keys(JOB_OPTIONS) as JobValue[])
    .filter((key) => !without.includes(key))
    .map((key) =>
      closed[key] ? { ...JOB_OPTIONS[key], passes: false, gapNote: closed[key] } : JOB_OPTIONS[key]
    ),
});

const jobIs = (...values: JobValue[]) => (answers: Answers) =>
  values.includes(answers.occupation as JobValue);

/** Follow-ups that decide the right Canadian job for this person. */
const trainingQuestions = (opts?: {
  secondaryGap?: string;
  belowSecondaryGap?: string;
}): EligibilityQuestion[] => [
  {
    id: "job_title",
    criterion: "Job title",
    prompt: "What is your exact job title?",
    hint: "Write it the way it appears on your contract or payslip.",
    text: { placeholder: "For example: site electrician", maxLength: 80 },
    options: [],
    showIf: jobIs("health_pro", "trade", "professional", "it", "cook", "farm_food", "other", "lecturer"),
  },
  {
    id: "nurse_training",
    criterion: "Nursing training",
    prompt: "Which nursing training did you complete?",
    hint: "This tells us which Canadian nursing level to aim for first.",
    customerItem: "Nursing certificates & transcripts",
    showIf: jobIs("nurse"),
    options: [
      yes("degree", "Bachelor's degree or higher in nursing"),
      yes("diploma", "Diploma in general nursing"),
      yes("mental", "Diploma in mental health (psychiatric) nursing"),
      yes("midwife", "Midwifery diploma or degree"),
      yes("certificate", "Certificate (enrolled, community or health assistant)"),
    ],
  },
  {
    id: "teacher_training",
    criterion: "Teacher training",
    prompt: "Which teacher training did you complete?",
    hint: "This tells us which Canadian education job to aim for first.",
    customerItem: "Teaching certificates & transcripts",
    showIf: jobIs("teacher"),
    options: [
      yes("bed", "Bachelor's degree in education (B.Ed)"),
      yes("topup", "Training college diploma, then a B.Ed top-up"),
      yes("pgde", "Degree in another subject plus a teaching qualification (PGDE or PGCE)"),
      yes("masters", "Master's degree in education or higher"),
      yes("diploma", "Training college diploma only"),
      yes("untrained", "A degree or certificate, but no teacher training"),
    ],
  },
  {
    id: "qualification",
    criterion: "Education",
    prompt: "What is your highest completed qualification?",
    hint: "Only count what you have finished.",
    customerItem: "School certificates & transcripts",
    showIf: (a) => !["nurse", "teacher"].includes(a.occupation),
    options: [
      yes("phd", "PhD"),
      yes("masters", "Master's degree"),
      yes("two", "Bachelor's degree plus another qualification"),
      yes("bachelors", "Bachelor's degree"),
      yes("diploma", "Diploma or HND"),
      yes("certificate", "Trade or vocational certificate"),
      opts?.secondaryGap
        ? no("secondary", "Secondary school (WASSCE, A-levels or similar)", opts.secondaryGap)
        : yes("secondary", "Secondary school (WASSCE, A-levels or similar)"),
      no(
        "none",
        "I did not finish secondary school",
        opts?.belowSecondaryGap ?? "This route asks for a completed secondary school certificate. We can help you plan how to get there."
      ),
    ],
  },
];

const experienceQuestions = (extra: EligibilityOption[] = []): EligibilityQuestion[] => [
  {
    id: "experience_years",
    criterion: "Experience",
    prompt: "How many years have you been paid to do this work full-time?",
    hint: "Add up your time with every employer. Work in any country counts.",
    customerItem: WORK_ITEM,
    options: [
      yes("6plus", "6 years or more"),
      yes("4to5", "4 to 5 years"),
      yes("2to3", "2 to 3 years"),
      yes("1", "1 year"),
      no("under1", "Less than 1 year", "Worker routes ask for at least 1 year of paid full-time work. We can help you plan for that, or look at studying in Canada."),
      ...extra,
    ],
  },
  {
    id: "recent_work",
    criterion: "Last worked",
    prompt: "When did you last do this job?",
    hint: "Canada looks closely at recent work.",
    showIf: (a) => ["6plus", "4to5", "2to3", "1"].includes(a.experience_years),
    options: [
      yes("now", "I do it now, or I did within the last 3 years"),
      yes("3to5", "3 to 5 years ago"),
      yes("over5", "More than 5 years ago"),
    ],
  },
];

const englishQuestion = (): EligibilityQuestion => ({
  id: "english",
  criterion: "English",
  prompt: "Where are you with an English test?",
  hint: "Think of IELTS or a similar test. Almost everyone needs one, even if you studied in English.",
  customerItem: "English test result",
  options: [
    yes("clb9", "I have a result: 7.0 or more in every part, with 8.0 in listening"),
    yes("clb7", "I have a result: 6.0 or more in every part"),
    yes("low", "I have a result, but below 6.0 in at least one part"),
    yes("none_strong", "No result yet, but my English is strong"),
    yes("none_ok", "No result yet, and my English is okay"),
    yes("weak", "My English needs work first"),
  ],
});

const frenchQuestion = (): EligibilityQuestion => ({
  id: "french",
  criterion: "French",
  prompt: "Do you speak French?",
  hint: "Good French is one of the fastest ways into Canada.",
  options: [
    yes("strong", "Yes, I speak, read and write it well"),
    yes("basic", "A little, or I am learning"),
    yes("none", "No"),
  ],
});

const offerQuestions = (): EligibilityQuestion[] => [
  {
    id: "job_offer",
    criterion: "Job offer",
    prompt: "Do you have a job offer in Canada?",
    hint: "It is fine if you do not. Most people start without one.",
    customerItem: "Canadian job offer (we help you prepare for this)",
    options: [
      yes("written", "Yes, I have a written offer", "Your Canadian job offer letter"),
      yes("talking", "Not yet, but I have had an interview or contact with an employer"),
      yes("none", "No, not yet"),
    ],
  },
  {
    id: "offer_where",
    criterion: "Offer location",
    prompt: "Where in Canada is that job?",
    hint: "The location decides which route fits the offer.",
    showIf: (a) => ["written", "talking"].includes(a.job_offer),
    options: [
      yes("atlantic", "East coast (Nova Scotia, New Brunswick, Newfoundland or Prince Edward Island)"),
      yes("ontario", "Ontario"),
      yes("manitoba", "Manitoba"),
      yes("saskatchewan", "Saskatchewan"),
      yes("alberta", "Alberta"),
      yes("bc", "British Columbia"),
      yes("unsure", "Somewhere else, or I am not sure"),
    ],
  },
];

const familyQuestion = (): EligibilityQuestion => ({
  id: "family",
  criterion: "Family in Canada",
  prompt: "Do you have close family living in Canada?",
  hint: "A parent, child, brother, sister, aunt, uncle, niece or nephew who is a citizen or permanent resident.",
  options: [
    yes("sibling", "Yes, a brother or sister"),
    yes("manitoba", "Yes, and they live in Manitoba"),
    yes("other", "Yes, another close relative"),
    yes("none", "No"),
  ],
});

const ageQuestion = (): EligibilityQuestion => ({
  id: "age",
  criterion: "Age",
  prompt: "How old are you?",
  hint: "Age affects your score on some routes, but not all of them.",
  options: [
    yes("18_29", "18 to 29"),
    yes("30_34", "30 to 34"),
    yes("35_39", "35 to 39"),
    yes("40_44", "40 to 44"),
    yes("45plus", "45 or older"),
  ],
});

const householdQuestion = (): EligibilityQuestion => ({
  id: "household",
  criterion: "Who is moving",
  prompt: "Who would move to Canada with you?",
  hint: "This sets the savings you would need to show.",
  options: [
    yes("solo", "Just me"),
    yes("partner", "Me and my husband, wife or partner"),
    yes("partner_children", "Me, my partner and children"),
    yes("children", "Me and my children"),
  ],
});

const savingsQuestion = (single: string, family: string): EligibilityQuestion => ({
  id: "funds",
  criterion: "Savings",
  prompt: `Could you show about CAD ${single} in savings for yourself, or CAD ${family} for a family of 4?`,
  hint: "This is not a fee. The money stays yours for when you first arrive.",
  customerItem: "Proof of savings",
  options: [
    yes("ready", "Yes, I have it saved"),
    yes("building", "Not yet, but I am saving towards it"),
    yes("no", "No, that would be difficult for me"),
  ],
});

const workEvidenceQuestion = (): EligibilityQuestion => ({
  id: "work_evidence",
  criterion: "Work records",
  prompt: "Can you get documents that prove your work?",
  hint: "For example: an employer letter, payslips, pension or tax records, or bank statements showing your pay.",
  customerItem: WORK_ITEM,
  options: [
    yes("full", "Yes, a letter plus payslips, pension, tax or bank records"),
    yes("partial", "Partly. I can get a letter, but I have few payslips or was paid in cash"),
    yes("none", "No, I would struggle to get any proof"),
  ],
});

const policeQuestion = (): EligibilityQuestion => ({
  id: "police",
  criterion: "Police record",
  prompt: "Do you have a clean police record?",
  hint: "Canada asks adults for a police certificate before approving an application.",
  customerItem: PASSPORT_ITEM,
  options: [
    yes("clean_have", "Yes, and I already have a recent police certificate"),
    yes("clean_pending", "Yes, but I have not applied for the certificate yet"),
    no("record", "No, I have a past arrest, charge or conviction", "A past arrest or conviction needs a private chat before you apply. Speak to our team first."),
  ],
});

const medicalQuestion = (): EligibilityQuestion => ({
  id: "medical",
  criterion: "Health",
  prompt: "Does anyone in your family have a serious long-term health condition?",
  hint: "You and your close family have a standard checkup with a Canada-approved doctor.",
  customerItem: PASSPORT_ITEM,
  options: [
    yes("ready", "No"),
    yes("condition", "Yes", "Medical checkup & doctor's reports"),
  ],
});

const historyQuestion = (): EligibilityQuestion => ({
  id: "history",
  criterion: "Passport & visas",
  prompt: "Which best describes your passport and past visa applications?",
  hint: "A past refusal does not stop you. We just need to know so we handle it properly.",
  customerItem: PASSPORT_ITEM,
  options: [
    yes("clean", "Valid passport and no visa refusals"),
    yes("renew", "No refusals, but my passport is missing, expired or ends within 2 years", "Renewed passport, police check & medical checkup"),
    yes("refused", "I have had a visa refusal or overstay (any country)", "Your past visa letters, so we can prepare your explanation"),
    no("banned", "I have had a visa ban for false documents, or was deported from Canada", "A past ban or removal needs a private chat to check when you can apply again."),
  ],
});

const backgroundQuestions = (): EligibilityQuestion[] => [
  workEvidenceQuestion(),
  policeQuestion(),
  medicalQuestion(),
  historyQuestion(),
];

/* ------------------------------------------------------------------ */
/* Routes                                                              */
/* ------------------------------------------------------------------ */

const CLOSED_MESSAGE =
  "One of your answers does not fit this route today, but that is not the end of the road. There are several other ways in, and finding yours is what the call is for.";

const DIRECT_ROUTE_EDUCATION_GAP =
  "This direct route normally needs a diploma, degree or trade certificate. Our Rural Towns and Atlantic routes accept a secondary school certificate.";

export const PATHWAY_CHECKERS: Record<PathwayId, PathwayCheckerConfig> = {
  "uk-iec": {
    id: "uk-iec",
    title: "UK Working Holiday in Canada",
    shortTitle: "UK Working Holiday",
    subtitle: "For British citizens aged 18 to 35: live and work almost anywhere in Canada for up to 2 years, with no job offer needed.",
    internalTitle: "International Experience Canada (IEC) Working Holiday: UK Youth Mobility",
    eligibleMessage:
      "You could live and work in Canada for up to 2 years with no job offer. Book your call and we will plan the application, and how to turn it into a permanent stay.",
    ineligibleMessage: CLOSED_MESSAGE,
    alternatives: ["skilled-ee", "study-pr", "pnp"],
    questions: [
      {
        id: "iec_age",
        criterion: "Age",
        prompt: "How old are you today?",
        hint: "This route is open to British citizens aged 18 to 35 when they apply.",
        options: [
          yes("18_35", "Between 18 and 35"),
          no("36_plus", "36 or older", "This route is only open to people aged 18 to 35. Other Canadian routes do not have this age limit."),
          no("under_18", "Under 18", "You can apply once you turn 18. We can help you plan ahead."),
        ],
      },
      {
        id: "iec_passport",
        criterion: "British passport",
        prompt: "Do you have a British citizen passport that will be valid for your whole stay?",
        hint: "Your permit cannot last longer than your passport.",
        customerItem: "British passport valid for your whole stay",
        options: [
          yes("valid", "Yes, valid for at least 2 more years"),
          yes("expiring", "Yes, but it ends within the next 2 years", "Renewed British passport"),
          no("other_british", "No, or I have a different type of British passport (for example BN(O))", "This route is for British citizen passport holders. We can check which other routes fit your passport."),
        ],
      },
      {
        id: "iec_history",
        criterion: "Past working holiday",
        prompt: "Have you done a working holiday in Canada before?",
        hint: "British citizens can usually take part twice.",
        options: [
          yes("first", "No, this would be my first time"),
          yes("once", "Yes, once before"),
          no("twice", "Yes, twice already", "You have already used this route the maximum number of times. We can check other ways back to Canada."),
        ],
      },
      jobQuestion(["lecturer"]),
      ...trainingQuestions().filter((q) => q.id !== "qualification"),
      {
        id: "iec_funds",
        criterion: "Savings",
        prompt: "Could you show at least CAD 2,500 in savings (about £1,350) when you arrive?",
        hint: "This is not a fee. The money stays yours for when you first arrive.",
        customerItem: "Proof of CAD 2,500 savings",
        options: [
          yes("ready", "Yes, I have it saved"),
          yes("building", "Not yet, but I am saving towards it"),
          yes("no", "No, that would be difficult for me"),
        ],
      },
      {
        id: "iec_insurance",
        criterion: "Health insurance",
        prompt: "Will you buy health insurance that covers your whole stay in Canada?",
        hint: "Canada requires it, and your permit can be cut short to match your insurance.",
        customerItem: "Health insurance for your whole stay",
        options: [yes("yes", "Yes, for my whole stay"), yes("unsure", "I am not sure yet")],
      },
      policeQuestion(),
      medicalQuestion(),
      historyQuestion(),
    ],
  },

  rcip: {
    id: "rcip",
    title: "Canada Rural Towns Route",
    shortTitle: "Rural Towns",
    subtitle: "5,500 permanent places in 2027 across 14 welcoming smaller towns in Canada.",
    internalTitle: "Rural Community Immigration Program (RCIP)",
    eligibleMessage:
      "Your answers fit what these towns are looking for. Book your call and we will show you the job to aim for and what to prepare first.",
    ineligibleMessage: CLOSED_MESSAGE,
    alternatives: ["aip", "study-pr"],
    questions: [
      jobQuestion(),
      ...trainingQuestions(),
      ...experienceQuestions(),
      {
        id: "location",
        criterion: "Where to live",
        prompt: "Are you happy to live and work in a smaller Canadian town?",
        hint: "This route connects you with employers in 14 smaller towns across Canada.",
        options: [
          yes("yes", "Yes, I am happy to"),
          yes("maybe", "Maybe, I would like to know more"),
          no("no", "No, I only want a big city like Toronto or Vancouver", "This route is for people willing to live in one of the 14 smaller towns. We can look at routes that let you choose your city."),
        ],
      },
      ...offerQuestions(),
      englishQuestion(),
      frenchQuestion(),
      ageQuestion(),
      householdQuestion(),
      familyQuestion(),
      savingsQuestion("10,507", "19,524"),
      ...backgroundQuestions(),
    ],
  },

  aip: {
    id: "aip",
    title: "Eastern Canada (Atlantic) Route",
    shortTitle: "Atlantic Canada",
    subtitle: "6,000 places a year across Eastern Canada, with the lowest required savings.",
    internalTitle: "Atlantic Immigration Program (AIP)",
    eligibleMessage:
      "Your answers fit what Eastern Canada is looking for. Book your call and we will show you the job to aim for and what to prepare first.",
    ineligibleMessage: CLOSED_MESSAGE,
    alternatives: ["rcip", "study-pr"],
    questions: [
      jobQuestion(),
      ...trainingQuestions(),
      ...experienceQuestions([
        yes("atlantic_grad", "I recently graduated from a university or college in Eastern Canada"),
      ]),
      {
        id: "location",
        criterion: "Where to live",
        prompt: "Are you happy to live and work in Eastern Canada?",
        hint: "Think smaller coastal cities rather than Toronto.",
        options: [
          yes("yes", "Yes, I am happy to"),
          yes("maybe", "Maybe, I would like to know more"),
          no("no", "No, I want to live somewhere else in Canada", "This route is for people who plan to live in Eastern Canada. We can look at routes for the rest of the country."),
        ],
      },
      ...offerQuestions(),
      englishQuestion(),
      frenchQuestion(),
      ageQuestion(),
      householdQuestion(),
      familyQuestion(),
      savingsQuestion("3,815", "7,090"),
      ...backgroundQuestions(),
    ],
  },

  pnp: {
    id: "pnp",
    title: "Regional Skilled Worker Route",
    shortTitle: "Regional Workers",
    subtitle: "95,000 places a year across Canadian regions actively recruiting skilled overseas workers.",
    internalTitle: "Provincial Nominee Programs (PNP)",
    eligibleMessage:
      "Your background is the kind Canadian regions recruit. Book your call and we will match you to the best area and your first steps.",
    ineligibleMessage: CLOSED_MESSAGE,
    alternatives: ["aip", "study-pr"],
    questions: [
      jobQuestion(),
      ...trainingQuestions(),
      ...experienceQuestions(),
      {
        id: "location",
        criterion: "Where to live",
        prompt: "Are you open to living wherever your skills are needed most?",
        hint: "You do not need to know which area fits best. We match you based on your background.",
        options: [
          yes("yes", "Yes, anywhere in Canada"),
          yes("maybe", "Maybe, I have some places in mind"),
          no("no", "No, I only want a big city like Toronto or Vancouver", "Regional routes are for people open to moving where their skills are needed. We can look at routes that let you choose your city."),
        ],
      },
      ...offerQuestions(),
      englishQuestion(),
      frenchQuestion(),
      ageQuestion(),
      householdQuestion(),
      familyQuestion(),
      savingsQuestion("15,263", "28,362"),
      ...backgroundQuestions(),
    ],
  },

  education: {
    id: "education",
    title: "Teachers & Educators Route",
    shortTitle: "Teachers & Educators",
    subtitle: "For school teachers, nursery teachers and teaching assistants who want to work in Canada.",
    internalTitle: "Teachers & Educators: Express Entry Education Category Draws",
    eligibleMessage:
      "Canada needs people with your background. Book your call and we will show you which education job to aim for first and how to get there.",
    ineligibleMessage: CLOSED_MESSAGE,
    alternatives: ["pnp", "rcip"],
    questions: [
      jobQuestion(
        ["nurse", "care", "health_pro", "trade", "professional", "it", "driver", "cook", "farm_food", "other"],
        { lecturer: "This route is for classroom teachers, nursery teachers and teaching assistants. Our regional routes may suit you better." }
      ),
      ...trainingQuestions(),
      ...experienceQuestions(),
      ...offerQuestions(),
      englishQuestion(),
      frenchQuestion(),
      ageQuestion(),
      householdQuestion(),
      familyQuestion(),
      savingsQuestion("15,263", "28,362"),
      ...backgroundQuestions(),
    ],
  },

  "french-ee": {
    id: "french-ee",
    title: "French-Speaker Direct Route",
    shortTitle: "French Speakers",
    subtitle: "Priority direct route to Canada for French speakers, no Canadian job offer required.",
    internalTitle: "French-Language Express Entry / Francophone Community Pilot",
    eligibleMessage:
      "French speakers are a priority for Canada right now. Book your call and we will plan your test and your application.",
    ineligibleMessage: CLOSED_MESSAGE,
    alternatives: ["education", "pnp"],
    questions: [
      {
        ...frenchQuestion(),
        prompt: "How strong is your French?",
        hint: "The French tests Canada accepts are offered in many countries, including Ghana and the UK.",
        customerItem: "French test result",
        options: [
          yes("strong", "Strong. I speak, read and write it comfortably"),
          yes("basic", "Basic, or I am learning"),
          no("none", "I do not speak French", "This route is for French speakers. Our teacher, regional and Atlantic routes may fit you better."),
        ],
      },
      jobQuestion(),
      ...trainingQuestions({ secondaryGap: DIRECT_ROUTE_EDUCATION_GAP }),
      ...experienceQuestions(),
      {
        id: "location",
        criterion: "Where to live",
        prompt: "Are you happy to live outside Quebec?",
        hint: "Quebec has its own separate system. This route is for the rest of Canada.",
        options: [
          yes("yes", "Yes"),
          no("no", "No, I only want to live in Quebec", "This route is for the rest of Canada. Quebec uses a separate process, and we can talk you through your options."),
        ],
      },
      ...offerQuestions(),
      englishQuestion(),
      ageQuestion(),
      householdQuestion(),
      familyQuestion(),
      savingsQuestion("15,263", "28,362"),
      ...backgroundQuestions(),
    ],
  },

  "skilled-ee": {
    id: "skilled-ee",
    title: "Healthcare, Trades & Skilled Workers Route",
    shortTitle: "Healthcare & Trades",
    subtitle: "For nurses, healthcare workers, tradespeople and other skilled professionals.",
    internalTitle: "Express Entry Category Draws: Healthcare & Social Services / Trades (plus STEM & General)",
    eligibleMessage:
      "Your skills are in demand in Canada. Book your call and we will show you the strongest way in and what to prepare first.",
    ineligibleMessage: CLOSED_MESSAGE,
    alternatives: ["pnp", "aip"],
    questions: [
      jobQuestion([], {
        farm_food: "This direct route is for jobs that need training or qualifications. Our Rural Towns route accepts many entry-level jobs.",
      }),
      ...trainingQuestions({ secondaryGap: DIRECT_ROUTE_EDUCATION_GAP }),
      ...experienceQuestions(),
      ...offerQuestions(),
      englishQuestion(),
      frenchQuestion(),
      ageQuestion(),
      householdQuestion(),
      familyQuestion(),
      savingsQuestion("15,263", "28,362"),
      ...backgroundQuestions(),
    ],
  },

  "study-pr": {
    id: "study-pr",
    title: "Study-to-Stay in Canada",
    shortTitle: "Study-to-PR",
    subtitle: "Public universities and colleges in welcoming Canadian cities that lead to work and long-term stay.",
    internalTitle: "Study-to-PR Pathway (Public DLI + PGWP-Eligible Program in Smaller Provinces)",
    eligibleMessage:
      "Studying could be a great way in for you. Book your call and we will match you to the right public school and plan your visa.",
    ineligibleMessage: CLOSED_MESSAGE,
    alternatives: ["aip", "rcip"],
    questions: [
      {
        id: "study_level",
        criterion: "Study level",
        prompt: "What would you like to study in Canada?",
        hint: "Master's and PhD programmes have the smoothest visa rules.",
        customerItem: "School admission & study plan (we help with both)",
        options: [
          yes("phd", "A PhD"),
          yes("masters", "A master's degree"),
          yes("bachelors", "A bachelor's degree"),
          yes("diploma", "A college diploma or certificate"),
          yes("unsure", "I am not sure yet"),
        ],
      },
      {
        id: "study_subject",
        criterion: "Subject",
        prompt: "Which subject or career do you have in mind?",
        hint: "A rough idea is fine.",
        text: { placeholder: "For example: public health", maxLength: 100 },
        options: [],
      },
      ...trainingQuestions({
        belowSecondaryGap: "Canadian schools ask for a completed secondary school certificate. We can help you plan how to get there.",
      }).filter((q) => q.id === "qualification"),
      {
        id: "study_gap",
        criterion: "Last studied",
        prompt: "When did you finish your last course?",
        hint: "A gap is fine if you can show what you did in that time.",
        options: [
          yes("recent", "Within the last 2 years"),
          yes("2to5", "2 to 5 years ago"),
          yes("over5", "More than 5 years ago"),
        ],
      },
      {
        id: "study_english",
        criterion: "English",
        prompt: "How will you show your English?",
        hint: "Many schools accept strong school English grades. Others ask for a test.",
        customerItem: "English proof (school grades or a test)",
        options: [
          yes("test", "I have an English test result from the last 2 years"),
          yes("grades", "I have good school English grades (for example WASSCE or GCSE)"),
          yes("will_sit", "I can take a test"),
          yes("weak", "My English needs work first"),
        ],
      },
      {
        id: "funding",
        criterion: "Study funding",
        prompt: "Do you or a sponsor have money for your first year?",
        hint: "Canada asks for your first year of fees plus about CAD 23,448 for living costs if you go alone.",
        customerItem: "Proof of tuition & living funds",
        options: [
          yes("funded", "Yes, from my savings or a sponsor"),
          yes("planning", "Partly. I am planning savings, a scholarship or a loan"),
          no("no_funds", "No funding right now", "A study visa needs proof of fees and living costs up front. Worker routes such as Atlantic Canada need far less in savings."),
        ],
      },
      {
        id: "intake",
        criterion: "Start date",
        prompt: "When do you hope to start?",
        hint: "Starting 6 to 9 months ahead gives time for admission and your visa.",
        options: [
          yes("1yr", "Within a year"),
          yes("2yr", "In 1 to 2 years"),
          yes("later", "Later than that"),
        ],
      },
      {
        id: "public_school",
        criterion: "School choice",
        prompt: "Are you open to a public university or college in a smaller city?",
        hint: "We choose schools that let you work in Canada after you graduate.",
        options: [
          yes("yes", "Yes"),
          yes("maybe", "Maybe, I have a school in mind"),
          no("no", "No, I only want a private college or short course", "To work in Canada after graduating you usually need an approved public school. We can show you good options."),
        ],
      },
      ageQuestion(),
      householdQuestion(),
      familyQuestion(),
      policeQuestion(),
      medicalQuestion(),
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
/* Evaluation                                                          */
/* ------------------------------------------------------------------ */

/** The questions this person should see, given what they have answered so far. */
export const visibleQuestions = (
  config: PathwayCheckerConfig,
  answers: Answers
): EligibilityQuestion[] => config.questions.filter((q) => !q.showIf || q.showIf(answers));

export interface EvaluatedCriterion {
  id: string;
  criterion: string;
  /** Raw option value (or the typed text) */
  value: string;
  /** What the person actually chose or typed */
  answer: string;
  passes: boolean;
  customerItem?: string;
  gapNote?: string;
}

/** Name the police certificate the person actually needs. */
const localizeCustomerItem = (item: string | undefined, profile?: Partial<ApplicantProfile>) => {
  if (!item?.includes("police check")) return item;
  const uk = hasTie(profile, "United Kingdom");
  const gh = hasTie(profile, "Ghana");
  if (!uk && !gh) return item;
  const police =
    uk && gh ? "UK (ACRO) and Ghana police certificates" : uk ? "UK police certificate (ACRO)" : "Ghana police certificate";
  return item.replace("police check", police);
};

export const evaluateAnswers = (
  config: PathwayCheckerConfig,
  answers: Answers,
  profile?: Partial<ApplicantProfile>
): EvaluatedCriterion[] =>
  visibleQuestions(config, answers).map((q) => {
    const value = answers[q.id] ?? "";
    const opt = q.options.find((o) => o.value === value);
    return {
      id: q.id,
      criterion: q.criterion,
      value,
      answer: q.text ? value.trim() || "Skipped" : opt?.label ?? "Not answered",
      passes: q.text ? true : Boolean(opt?.passes),
      customerItem: localizeCustomerItem(opt?.customerItem ?? q.customerItem, profile),
      gapNote: opt?.gapNote,
    };
  });

/** Short, deduplicated "what you will need" list for the results screen. */
export const buildCustomerChecklist = (rows: EvaluatedCriterion[]): string[] => {
  const items = Array.from(
    new Set(rows.map((r) => r.customerItem).filter((item): item is string => Boolean(item)))
  );
  // A renewed-passport line replaces the standard passport line.
  const renewed = items.some((item) => item.startsWith("Renewed passport"));
  return renewed ? items.filter((item) => !item.startsWith("Valid passport")) : items;
};
