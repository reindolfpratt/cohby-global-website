/**
 * Everything written on the Canada pages: /move-to-canada and one page per route or job.
 * The same words feed the pages, their search titles and the labels for search engines.
 *
 * Facts were checked against official Canadian sources in December 2026. When a figure changes, change it
 * here, in canadaEligibility.ts and in CanadaPathwaysSpotlight.tsx, then update CANADA_CHECKED.
 *
 * Keep the wording plain. Do not promise a job, a visa or a time, and do not suggest that Cohby Global decides
 * anything. Only relative imports in this file: the build reads it before the "@" shortcut exists.
 */
import type { PathwayId } from "./canadaEligibility";

export const CANADA_CHECKED = "December 2026";

export type CanadaPicture =
  | "move" | "towns" | "atlantic" | "provinces" | "health-trades" | "nurses" | "teachers" | "french" | "holiday" | "study";

export interface CanadaTable {
  title: string;
  intro?: string;
  head: string[];
  rows: string[][];
  note?: string;
}

export interface CanadaRoute {
  path: string;
  /** Route the eligibility checker opens on. */
  checker: PathwayId;
  picture: CanadaPicture;
  /** Short name used in links and breadcrumbs. */
  name: string;
  /** One line for the list on /move-to-canada. */
  summary: string;
  jobOffer: string;
  savings: string;
  /** Search result title and description. */
  title: string;
  description: string;
  heading: string;
  lead: string;
  figures: { value: string; label: string }[];
  about: string[];
  fits: string[];
  notFor: string;
  needs: [string, string][];
  tables: CanadaTable[];
  steps: [string, string][];
  documents: string[];
  costs: [string, string][];
  costNote: string;
  watch: [string, string][];
  faqs: [string, string][];
  sources: [string, string][];
  related: string[];
}

/* ------------------------------------------------------------------ */
/* Shared facts                                                        */
/* ------------------------------------------------------------------ */

const CA = "https://www.canada.ca/en/immigration-refugees-citizenship/services/";
const IMM = `${CA}immigrate-canada/`;
const EE = `${IMM}express-entry/`;
const SRC = {
  fees: ["Official fee list", "https://ircc.canada.ca/english/information/fees/fees.asp"],
  rounds: ["Latest invitation rounds and scores", `${EE}rounds-invitations.html`],
  categories: ["Priority job lists", `${EE}rounds-invitations/category-based-selection.html`],
  fsw: ["Federal Skilled Worker rules and points", `${EE}who-can-apply/federal-skilled-workers.html`],
  cec: ["Canadian Experience Class", `${EE}who-can-apply/canadian-experience-class.html`],
  funds: ["Savings you must show", `${EE}documents/proof-funds.html`],
  language: ["Accepted language tests", `${EE}documents/language-test.html`],
  jobBank: ["Job Bank, Canada's official job site", "https://www.jobbank.gc.ca"],
} satisfies Record<string, [string, string]>;

const ENGLISH: CanadaTable = {
  title: "English levels in IELTS scores",
  intro: "Canada uses its own scale, called CLB. This is what each level means in IELTS General Training.",
  head: ["Level", "Listening", "Reading", "Writing", "Speaking"],
  rows: [
    ["CLB 4", "4.5", "3.5", "4.0", "4.0"],
    ["CLB 5", "5.0", "4.0", "5.0", "5.0"],
    ["CLB 6", "5.5", "5.0", "5.5", "5.5"],
    ["CLB 7", "6.0", "6.0", "6.0", "6.0"],
    ["CLB 9", "8.0", "7.0", "7.0", "7.0"],
  ],
  note: "PTE Core and CELPIP-General are accepted too. IELTS Academic and PTE Academic are not. Results must be under 2 years old when you apply.",
};

const savingsTable = (rows: string[], intro: string): CanadaTable => ({
  title: "Savings you need to show",
  intro,
  head: ["People in your family", "Canadian dollars"],
  rows: rows.map((amount, i) => [String(i + 1), amount]),
  note: "Count your husband, wife or partner and all dependent children, even if they are not travelling. The money must be your own, not borrowed.",
});
const RURAL_FUNDS = ["10,507", "13,080", "16,080", "19,524", "22,143"];
const ATLANTIC_FUNDS = ["3,815", "4,750", "5,840", "7,090", "8,042"];
const EXPRESS_FUNDS = ["15,263", "19,001", "23,360", "28,362", "32,168"];

const DOCUMENTS = [
  "Passport, ideally with 2 years left",
  "Birth certificate, and marriage and children's birth certificates if they apply",
  "School certificates and transcripts",
  "A report that compares your education with Canada's, for example from WES",
  "English test result",
  "Reference letter from each employer, with your duties, hours, pay and dates",
  "Payslips, contracts and pension or tax records",
  "Bank letter and 6 months of statements",
  "Police certificate from every country you lived in for 6 months or more since age 18",
];
const RESIDENCE_FEES: [string, string][] = [
  ["Permanent residence, each adult", "CAD 1,590"],
  ["Each dependent child", "CAD 270"],
  ["Fingerprints and photo", "CAD 85 for one person, CAD 170 at most for a family"],
];
const COST_NOTE =
  "These are Canadian government fees. Tests, school reports, medicals, translations, flights and our service charge are extra.";
const NEVER_PAY: [string, string] = [
  "Never pay for a job offer",
  "It is illegal in Canada to charge a worker for a job offer. If someone asks you for money, stop and speak to us first.",
];
const OWN_MONEY: [string, string] = [
  "Keep your savings steady",
  "Borrowed money does not count, and a large deposit just before you apply raises questions.",
];
const EXPRESS_NEEDS: [string, string][] = [
  ["Work", "At least 1 year of continuous paid skilled work in the last 10 years."],
  ["Language", "CLB 7 in every part, which is IELTS General 6.0 in each. Higher scores help a lot."],
  ["Education", "Secondary school or higher, with a report that compares it with Canada's system."],
  ["Points", "67 out of 100 on Canada's entry test for age, education, work and language."],
  ["Savings", "CAD 15,263 if you apply alone, CAD 28,362 for a family of four."],
];
const EXPRESS_STEPS: [string, string][] = [
  ["Create your online profile", "It puts you in a pool with other skilled workers and stays open for 12 months."],
  ["Keep raising your score", "Better English, French, or a province choosing you can all move you up."],
  ["Apply when you are invited", "You have 60 days to send everything, with the medical done before you submit."],
];

/* ------------------------------------------------------------------ */
/* Pages                                                               */
/* ------------------------------------------------------------------ */

export const CANADA_HUB = {
  path: "/move-to-canada",
  picture: "move" as CanadaPicture,
  title: "Move to Canada in 2027: Routes, Costs & Help | Cohby Global",
  description:
    "Compare the ways to move to Canada in 2027: rural towns, Atlantic Canada, provinces, healthcare, trades, teaching, French, study and the UK working holiday.",
  heading: "Move to Canada in 2027",
  lead: "Canada plans to welcome 380,000 new permanent residents a year. There is more than one way in, and the right one depends on your job, your English and your savings. Compare them here, then check yours in a few minutes.",
  faqs: [
    ["Which route to Canada is the easiest?", "There is no single easiest route. If you have a job offer from an approved employer on the east coast, Atlantic Canada asks for the least savings. If you have strong English or French and a skilled job, you may not need a job offer at all. Our checker compares your answers with each route."],
    ["Can I move to Canada without a job offer?", "Yes. Skilled workers in healthcare, trades and some other jobs, strong French speakers, students, and British citizens aged 18 to 35 can all apply without one. Rural towns, Atlantic Canada and most provinces ask for a job offer first."],
    ["How much money do I need?", "The savings you must show start at CAD 3,815 for one person going to Atlantic Canada and CAD 10,507 for a rural town. Express Entry asks for CAD 15,263. Government fees for permanent residence are about CAD 1,675 for one adult, including fingerprints."],
    ["Can I bring my family?", "Most routes to permanent residence let you include your husband, wife or partner and your dependent children in the same application. The UK working holiday does not: each adult applies on their own."],
    ["Do British citizens need an English test?", "Yes, for permanent residence. Canada asks everyone for a test, including people from the UK and people who studied in English. The working holiday does not need one."],
    ["Does Cohby Global give out jobs or visas?", "No. Employers choose who to hire and Canada decides every application. We help you pick a route, prepare your documents and apply in the right order."],
  ] as [string, string][],
};

export const CANADA_ROUTES: CanadaRoute[] = [
  {
    path: "/rural-community-immigration-program",
    checker: "rcip",
    picture: "towns",
    name: "Rural towns (RCIP)",
    summary: "A job in one of 14 smaller towns that leads straight to permanent residence.",
    jobOffer: "Yes",
    savings: "CAD 10,507",
    title: "Rural Community Immigration Program (RCIP) 2027 | Cohby Global",
    description:
      "How the Rural Community Immigration Program works in 2027: the 14 towns, jobs, IELTS scores, savings, costs and steps to permanent residence in Canada.",
    heading: "Rural Community Immigration Program",
    lead: "Fourteen smaller Canadian towns need workers and can recommend them for permanent residence. You need a full-time job with an approved employer in one of them.",
    figures: [
      { value: "5,500", label: "places in 2027" },
      { value: "14", label: "towns taking part" },
      { value: "1 year", label: "of related work needed" },
      { value: "CAD 10,507", label: "savings if you go alone" },
    ],
    about: [
      "The Rural Community Immigration Program (RCIP) started as a trial and becomes permanent on 1 January 2027. Places are planned to grow from 5,500 in 2027 to 6,500 by 2029.",
      "It works like this: a town approves local employers, an approved employer offers you a job, and the town recommends you to Canada. You then apply for permanent residence, and you can ask for a 2-year work permit to start sooner.",
    ],
    fits: [
      "Care workers, nurses and other health staff",
      "Electricians, welders, mechanics and other trades",
      "Early childhood workers and cooks",
      "Entry-level workers who have done the same job before",
    ],
    notFor: "It will not suit you if you only want to live in a big city like Toronto or Vancouver. You must plan to live in the town that recommends you.",
    needs: [
      ["Job offer", "Full-time and permanent, from an approved employer, in a job the town is asking for."],
      ["Recommendation", "Your employer asks the town for this. You cannot apply for it yourself."],
      ["Work", "1 year (1,560 hours) of related paid work in the last 3 years. Self-employed and voluntary work do not count."],
      ["English", "CLB 6 for professional and management jobs, CLB 5 for skilled jobs, CLB 4 for other jobs."],
      ["Education", "Secondary school or higher, with a report that compares it with Canada's system."],
      ["Savings", "From CAD 10,507. Not needed if you already work in Canada on a valid work permit."],
    ],
    tables: [
      {
        title: "The 14 towns",
        head: ["Province", "Towns and areas"],
        rows: [
          ["Ontario", "North Bay, Sudbury, Timmins, Sault Ste. Marie, Thunder Bay"],
          ["Manitoba", "Steinbach, Altona/Rhineland, Brandon"],
          ["British Columbia", "West Kootenay, North Okanagan Shuswap, Peace Liard"],
          ["Nova Scotia", "Pictou County"],
          ["Saskatchewan", "Moose Jaw"],
          ["Alberta", "Claresholm"],
        ],
        note: "Each town sets its own list of jobs and opens at its own time. Sudbury, for example, says it can recommend people only after 1 March 2027.",
      },
      savingsTable(RURAL_FUNDS, "From your own money, on the day you apply."),
      ENGLISH,
    ],
    steps: [
      ["Match your job", "Canada gives every job a code and a skill level. Yours decides which offers count."],
      ["Take the English test and order your education report", "These take the longest, so start them first."],
      ["Shortlist towns", "Pick the towns whose 2027 job list includes your work."],
      ["Apply to approved employers", "Use a Canadian-style CV and apply to employers on the town's own list."],
      ["Get the town's recommendation", "Your employer asks for it while the town is accepting requests."],
      ["Apply for permanent residence", "You apply online, using the new 2027 forms."],
      ["Medical and fingerprints", "Canada tells you when. Then you can plan your move."],
    ],
    documents: [...DOCUMENTS, "Signed job offer form", "The town's recommendation"],
    costs: [...RESIDENCE_FEES, ["Work permit to start sooner (optional)", "CAD 155"], ["Partner's work permit (optional)", "CAD 255"]],
    costNote: COST_NOTE,
    watch: [
      ["Town job lists change every year", "Check that your town is taking your job this year before you spend money."],
      ["A step down may not count", "A teacher's experience does not count for a teaching assistant job here. Registered nurses are the exception: they can take a care aide job."],
      NEVER_PAY,
      OWN_MONEY,
    ],
    faqs: [
      ["Do I need a job offer for the RCIP?", "Yes. It must be a full-time, permanent job with an employer the town has approved. You cannot apply without one."],
      ["What IELTS score do I need for the RCIP?", "It depends on the job. Entry-level jobs need CLB 4, which is IELTS General 3.5 to 4.5. Skilled jobs need CLB 5, and professional jobs need CLB 6."],
      ["Can I apply from Ghana, the UK or another country?", "Yes. You do not need to be in Canada to apply, but you do need the job offer and the town's recommendation first."],
      ["Can my family come with me?", "Yes. You can include your husband, wife or partner and your dependent children. Your savings must cover all of you."],
      ["Is it the same as the old rural pilot?", "It grew out of the pilot and becomes permanent on 1 January 2027. Recommendations dated 2026 still use the old forms, and the pilot rules end on 30 June 2027."],
    ],
    sources: [
      ["Rural program from 1 January 2027", `${IMM}rural-franco-pilots/rural-immigration-program.html`],
      ["Recommendations dated 2026", `${IMM}rural-franco-pilots/rural-immigration.html`],
      SRC.jobBank,
      SRC.fees,
    ],
    related: ["/atlantic-immigration-program", "/provincial-nominee-program", "/nurses-moving-to-canada"],
  },

  {
    path: "/atlantic-immigration-program",
    checker: "aip",
    picture: "atlantic",
    name: "Atlantic Canada (AIP)",
    summary: "A job on the east coast, with the lowest savings of any worker route.",
    jobOffer: "Yes",
    savings: "CAD 3,815",
    title: "Atlantic Immigration Program (AIP) 2027 Guide | Cohby Global",
    description:
      "Atlantic Immigration Program 2027: 6,000 places in Nova Scotia, New Brunswick, PEI and Newfoundland, with jobs, IELTS scores, savings, costs and steps.",
    heading: "Atlantic Immigration Program",
    lead: "Canada's four east coast provinces have 6,000 places a year for workers with a local job offer. It asks for the lowest savings of any worker route.",
    figures: [
      { value: "6,000", label: "places a year from 2027" },
      { value: "4", label: "east coast provinces" },
      { value: "CLB 4 to 5", label: "English level" },
      { value: "CAD 3,815", label: "savings if you go alone" },
    ],
    about: [
      "The Atlantic Immigration Program (AIP) covers Nova Scotia, New Brunswick, Prince Edward Island, and Newfoundland and Labrador. From 2027 it grows from 4,000 to 6,000 places a year.",
      "An approved employer offers you a job, you get a free plan for settling in, and the province supports your application. Your employer does not need the labour market test that many other work routes ask for.",
    ],
    fits: [
      "Nurses, care aides and other health workers",
      "Early childhood workers and teachers",
      "Construction and manufacturing workers",
      "Recent graduates of a university or college in one of the four provinces",
    ],
    notFor: "It will not suit you if you want to live elsewhere in Canada, or if the job is seasonal, part-time or below the level of your past work.",
    needs: [
      ["Job offer", "Full-time (30 hours or more) and all year round, from an approved employer. Entry-level labouring jobs are not accepted."],
      ["Work", "1,560 hours of paid work in the last 5 years, spread over at least a year. Self-employed work does not count."],
      ["English", "CLB 5 for most jobs, or CLB 4 for jobs that need only school-level training."],
      ["Education", "Secondary school for most jobs. Professional and management jobs need at least 1 more year of study."],
      ["Settlement plan", "A free plan from an approved organisation. You can do it online from your country."],
      ["Provincial support", "Your employer applies to the province for this."],
    ],
    tables: [
      savingsTable(ATLANTIC_FUNDS, "Not needed if you already work legally in Canada."),
      {
        title: "What to know about each province",
        head: ["Province", "Good to know"],
        rows: [
          ["New Brunswick", "From outside Canada, offers are for health care, education and construction. The province runs its own recruitment events."],
          ["Nova Scotia", "Chooses applications that match its priorities for the year."],
          ["Newfoundland and Labrador", "Picks people from an online pool and gives them 30 days to apply."],
          ["Prince Edward Island", "Has favoured health care, construction and manufacturing. Check before you accept an offer."],
        ],
      },
      ENGLISH,
    ],
    steps: [
      ["Match your job", "The offer must be at the same level as your past work, or higher."],
      ["Take the English test and order your education report", "Start these first."],
      ["Find an approved employer", "Each province publishes a list. Apply with a Canadian-style CV."],
      ["Check the offer", "Get proof that the employer is approved, and the signed offer form."],
      ["Get your settlement plan", "It is free. Send a copy to your employer."],
      ["The province gives its support", "Your employer applies for this step."],
      ["Apply for permanent residence", "You apply online. You can also ask for a 2-year work permit so you can start sooner."],
    ],
    documents: [...DOCUMENTS, "Proof that the employer is approved", "Signed job offer form", "Settlement plan", "The province's confirmation"],
    costs: [...RESIDENCE_FEES, ["Work permit to start sooner (optional)", "CAD 155"], ["Partner's work permit (optional)", "CAD 255"]],
    costNote: COST_NOTE,
    watch: [
      ["A step down does not count", "A teacher cannot use that experience for a teaching assistant job here. Registered and practical nurses are the exception: they can take a care aide job."],
      ["Keep the exact job", "If the duties, title or employer change after the province agrees, you can be refused."],
      NEVER_PAY,
      OWN_MONEY,
    ],
    faqs: [
      ["How much money do I need for the Atlantic Immigration Program?", "CAD 3,815 for one person and CAD 7,090 for a family of four. You do not need to show savings if you already work legally in Canada."],
      ["Do I need work experience if I studied there?", "Not always. If you finished a course of 2 years or more in one of the four provinces, you may not need work experience. You still need the job offer."],
      ["Which IELTS test do I take?", "IELTS General Training, not Academic. Most jobs need CLB 5: 5.0 in listening, writing and speaking, and 4.0 in reading."],
      ["Can I bring my family?", "Yes. Your husband, wife or partner and dependent children can be part of your application, and your partner may be able to get a work permit."],
      ["Does my employer need an LMIA?", "No. An LMIA is Canada's test of whether a local worker could do the job. This program does not ask for one, but the employer must be approved."],
    ],
    sources: [
      ["Atlantic Immigration Program", `${IMM}atlantic-immigration/how-to-immigrate.html`],
      ["Job offer rules and employer lists", `${IMM}atlantic-immigration/how-to-immigrate/job-offer.html`],
      ["Newfoundland and Labrador", "https://www.gov.nl.ca/immigration/skilled-worker/"],
      SRC.fees,
    ],
    related: ["/rural-community-immigration-program", "/nurses-moving-to-canada", "/study-to-stay-in-canada"],
  },

  {
    path: "/provincial-nominee-program",
    checker: "pnp",
    picture: "provinces",
    name: "Provincial programs (PNP)",
    summary: "A province picks you for a job it needs. The most places of any worker route.",
    jobOffer: "Nearly always",
    savings: "Up to CAD 15,263",
    title: "Provincial Nominee Program (PNP) 2027 Guide | Cohby Global",
    description:
      "How Canada's Provincial Nominee Programs work in 2027: 95,000 places, which provinces hire from abroad, what each asks for, costs and how to apply.",
    heading: "Provincial Nominee Program",
    lead: "Each province can choose the workers it needs and put them forward for permanent residence. With 95,000 places in 2027, this is Canada's biggest route for workers.",
    figures: [
      { value: "95,000", label: "places in 2027" },
      { value: "+600", label: "points in Express Entry" },
      { value: "CLB 4 to 7", label: "English, by province and job" },
      { value: "2 steps", label: "the province, then Canada" },
    ],
    about: [
      "In a Provincial Nominee Program (PNP), a province checks your job, experience and language, then nominates you. Canada makes the final decision on permanent residence.",
      "Some provincial programs connect to Express Entry, Canada's online system for skilled workers. There, a nomination adds 600 points, which in practice brings an invitation. Others let you apply to Canada directly.",
    ],
    fits: [
      "Health workers, trades and technology workers with an offer",
      "Teachers and early childhood workers",
      "Skilled workers happy to live outside the biggest cities",
      "People with close family, past study or past work in Manitoba",
    ],
    notFor: "It is harder if you have no job offer. Most provinces ask for one, and a province can return an application from abroad that does not have it.",
    needs: [
      ["Job offer", "Nearly every province asks for one. Manitoba can accept a close family tie or past link instead."],
      ["Work", "Usually 1 to 2 years of related work. Each province sets its own period."],
      ["English", "From CLB 4 to CLB 7, depending on the province and the job."],
      ["Licence", "Nurses, teachers, electricians and some other jobs need the province's approval to practise."],
      ["Savings", "Set by each province. Plan for up to CAD 15,263 alone or CAD 28,362 for a family of four."],
      ["Intention", "You must plan to live in the province that chooses you."],
    ],
    tables: [
      {
        title: "Provinces to look at first",
        intro: "Choose the province from your job, not from where you would most like to live.",
        head: ["Province", "Who it suits", "What it asks for"],
        rows: [
          ["Saskatchewan", "Health, trades, farming and technology workers with an offer", "A permanent full-time offer, CLB 4 for the main skilled stream, and 1 year of related work. Province fee CAD 500."],
          ["Alberta", "Skilled workers with an offer in a smaller community, and health workers", "For the rural stream: the community's support letter, a full-time offer, CLB 5 and 12 months of recent work. Province fee CAD 1,500, plus CAD 135 to register."],
          ["British Columbia", "Skilled workers with a permanent offer, and health authority staff", "A skilled job offer, 2 years of work, CLB 4 and a minimum wage check. Province fee CAD 1,750."],
          ["Newfoundland and Labrador", "Workers with an offer of at least 1 year", "Aged 21 to 59. You have 30 days to apply once you are invited."],
          ["Manitoba", "People with a close relative there, or who studied or worked there", "The link to Manitoba, plus points for age, work, education and English."],
        ],
        note: "Ontario, Nova Scotia, New Brunswick and Prince Edward Island have their own programs too. Their rules change often, so we check the current ones with you.",
      },
      ENGLISH,
    ],
    steps: [
      ["Match your job", "Your job code and skill level decide which provinces want you."],
      ["Pick two provinces", "Choose the ones that need your job now."],
      ["Check your licence", "If your job needs one, start it early."],
      ["Take the English test and order your education report", "You need both for almost every province."],
      ["Find the employer", "Make sure the province has approved the employer or the position."],
      ["Apply to the province", "Some provinces keep a pool and invite people from it."],
      ["Apply to Canada", "Once a province nominates you, you apply for permanent residence."],
    ],
    documents: [...DOCUMENTS, "Job offer and any form the province asks for", "Licence or trade approval, if your job needs one", "Proof of your link to the province, if you are using one"],
    costs: [["The province's own fee", "From CAD 500 in Saskatchewan to CAD 1,750 in British Columbia"], ...RESIDENCE_FEES],
    costNote: COST_NOTE,
    watch: [
      ["Being chosen is not the final approval", "Canada still checks your health, police record and documents."],
      ["Do not pay a province and hope", "Without the offer it asks for, your application can be returned."],
      ["Mean to live there", "Applying to one province while planning to live in another can lead to a refusal."],
      NEVER_PAY,
    ],
    faqs: [
      ["Which province is easiest for workers abroad?", "It depends on your job. Saskatchewan and Alberta are good first places to look for health and trades workers with an offer. New Brunswick recruits health, education and construction workers abroad."],
      ["Can I apply without a job offer?", "In most provinces, no. Manitoba can consider people with close family there, or who have studied or worked there."],
      ["What does a provincial nomination give me?", "If the program is linked to Express Entry, it adds 600 points to your score. Otherwise it lets you apply to Canada for permanent residence directly."],
      ["Can I move to another province later?", "You must plan to settle in the province that nominates you. Permanent residents have the right to move within Canada, but applying with no plan to live there can lead to a refusal."],
    ],
    sources: [
      ["Applying to Canada after a nomination", `${IMM}provincial-nominees.html`],
      ["Alberta updates", "https://www.alberta.ca/aaip-updates"],
      ["British Columbia skills immigration", "https://www.welcomebc.ca/immigrate-to-b-c/skills-immigration"],
      ["Newfoundland and Labrador", "https://www.gov.nl.ca/immigration/skilled-worker/"],
      SRC.fees,
    ],
    related: ["/rural-community-immigration-program", "/canada-healthcare-and-trades", "/teachers-moving-to-canada"],
  },

  {
    path: "/canada-healthcare-and-trades",
    checker: "skilled-ee",
    picture: "health-trades",
    name: "Healthcare and trades",
    summary: "Canada invites health and trades workers directly, with no job offer.",
    jobOffer: "No",
    savings: "CAD 15,263",
    title: "Move to Canada in Healthcare or Trades 2027 | Cohby Global",
    description:
      "Express Entry for healthcare and trades workers in 2027: which jobs are on the list, recent scores, IELTS 6.0, savings and steps. No job offer needed.",
    heading: "Healthcare and skilled trades",
    lead: "Canada invites health workers and tradespeople from its online pool, with no job offer needed. You need recent experience in a job on its list and good English.",
    figures: [
      { value: "No", label: "job offer needed" },
      { value: "3,500", label: "health workers invited on 4 September 2026" },
      { value: "467 to 477", label: "scores needed in 2026" },
      { value: "CAD 15,263", label: "savings if you go alone" },
    ],
    about: [
      "Express Entry is Canada's online system for skilled workers. You create a profile, get a score, and Canada invites the highest scores. Some rounds are only for certain jobs, including health and trades.",
      "In 2026, health rounds needed 467 to 475 points and trades rounds needed 476 to 477. If your score is lower, an employer or a province is often the better way in, and you can work on both at once.",
    ],
    fits: [
      "Nurses, nurse aides, pharmacists, physiotherapists and lab workers",
      "Social workers and community service workers",
      "Electricians, plumbers, welders, carpenters and painters",
      "Heavy equipment, heating and cooling mechanics",
    ],
    notFor: "Home support workers, cooks and truck drivers are not on these lists. A rural town, Atlantic Canada or a province may suit them better.",
    needs: [
      ["A job on the list", "12 months of full-time work, or the same amount part-time, in one listed job in the last 3 years."],
      ...EXPRESS_NEEDS,
    ],
    tables: [
      {
        title: "Jobs Canada is inviting",
        head: ["Group", "Jobs include"],
        rows: [
          ["Health and social services", "Registered and practical nurses, nurse practitioners, nurse aides and care assistants, pharmacists, physiotherapists, lab technologists, social workers, community service workers"],
          ["Trades", "Electricians, plumbers, gas fitters, welders, carpenters, cabinetmakers, bricklayers, roofers, painters, sheet metal workers, machinists, butchers, construction managers"],
          ["Transport", "Car, truck and bus mechanics, aircraft mechanics, pilots"],
        ],
        note: "Canada changes these lists. Cooks came off the trades list in 2026.",
      },
      {
        title: "What moves your score up",
        head: ["What", "Why it helps"],
        rows: [
          ["A province nominates you", "Adds 600 points"],
          ["Strong French", "Adds 25 to 50 points and opens the French rounds"],
          ["Better English", "Moving to CLB 9 raises several parts of your score at once"],
          ["A high-wage job offer in Canada", "Adds 50, 70 or 100 points since November 2026"],
          ["A brother or sister in Canada", "Adds 15 points"],
        ],
      },
      savingsTable(EXPRESS_FUNDS, "Not needed if you have a valid job offer and permission to work in Canada."),
      ENGLISH,
    ],
    steps: [
      ["Confirm your job", "What counts is your real duties, not only your job title."],
      ["Work out your points", "First the 67-point entry test, then your score against others."],
      ["Take the English test and order your education report", "Aim for CLB 9 if you can."],
      ["Start your licence", "Nurses and many trades need a province's approval before they can work."],
      ...EXPRESS_STEPS,
    ],
    documents: [...DOCUMENTS, "Trade certificates or professional licence", "Medical exam, once you are invited"],
    costs: RESIDENCE_FEES,
    costNote: `${COST_NOTE} Licences for nurses and some trades cost extra too.`,
    watch: [
      ["67 points comes first", "If you do not reach 67, this route is closed even if your job is on the list. An employer route may still be open."],
      ["One job, 12 months", "Two half-years in different jobs do not add up."],
      ["Paid in cash?", "Without letters and pay records, that work may not count. Start collecting proof now."],
      ["An invitation is not a licence", "You may still need a province's approval before you can work in your job."],
    ],
    faqs: [
      ["Can I move to Canada as an electrician or welder without a job offer?", "Yes, if your job is on Canada's trades list, you have a year of recent experience, you reach 67 points and your score is high enough for a round. In 2026 trades rounds needed 476 to 477."],
      ["What score do health workers need?", "In 2026, health rounds invited people with 467 to 475 points. Canada sets the number fresh each time."],
      ["Do I need a Canadian licence first?", "Not for the invitation. You do need it before you can work in a licensed job such as nursing, so start early."],
      ["Can care workers use this route?", "Nurse aides and care assistants can, if they reach 67 points and CLB 7. Canada's separate caregiver programs are closed. Other care workers should look at rural towns, Atlantic Canada or Saskatchewan."],
      ["What if my score is too low?", "Look at a job offer in a rural town, Atlantic Canada or a province. A nomination from a province adds 600 points."],
    ],
    sources: [SRC.categories, SRC.rounds, SRC.fsw, SRC.funds, ["Red Seal trades", "https://www.red-seal.ca/"], SRC.fees],
    related: ["/nurses-moving-to-canada", "/provincial-nominee-program", "/rural-community-immigration-program"],
  },

  {
    path: "/nurses-moving-to-canada",
    checker: "skilled-ee",
    picture: "nurses",
    name: "Nurses",
    summary: "How to get your nursing licence and your route to Canada at the same time.",
    jobOffer: "Not always",
    savings: "From CAD 3,815",
    title: "Nurses Moving to Canada: Licence & Routes 2027 | Cohby Global",
    description:
      "How nurses trained in Ghana, the UK and elsewhere move to Canada in 2027: which province to choose, licence steps, NCLEX, English tests and real costs.",
    heading: "Nurses moving to Canada",
    lead: "A nurse needs two things: a licence from one province, and a route to live in Canada. The best plans run both together, and they start with choosing the right province.",
    figures: [
      { value: "2", label: "things to plan: licence and route" },
      { value: "1 year", label: "of nursing work to start with" },
      { value: "467 to 475", label: "health round scores in 2026" },
      { value: "CAD 1,298", label: "licence costs start here" },
    ],
    about: [
      "Nursing is licensed by each province, not by Canada as a whole. Each one accepts different assessments, exams and English tests, so choose your province before you pay for a report.",
      "For the route, health workers can be invited without a job offer. A job in a rural town, in Atlantic Canada or in a province that is recruiting nurses can also lead to permanent residence.",
    ],
    fits: [
      "Registered nurses with a degree",
      "Nurses with a diploma, who often start as a practical nurse",
      "Mental health nurses, licensed separately in four western provinces",
      "Nurses happy to begin in a care aide job while the licence is in progress",
    ],
    notFor: "Midwives are licensed separately from nurses. If your training covered midwifery only, talk to us first, because the steps are different.",
    needs: [
      ["Nursing training", "A nursing degree or diploma. Ontario asks for a degree to register as a registered nurse."],
      ["Recent practice", "Provinces check how recently you have nursed. Leaving nursing for other work can mean extra courses."],
      ["Credential assessment", "A service such as NNAS, WES or ICAS compares your training with Canada's. The province tells you which one it accepts."],
      ["Exam", "NCLEX-RN for registered nurses. REx-PN or CPNRE for practical nurses."],
      ["English for immigration", "Always IELTS General Training, PTE Core or CELPIP-General."],
      ["English for your licence", "Some provinces accept the same result. Others ask for IELTS Academic or CELBAN."],
    ],
    tables: [
      {
        title: "Provinces to consider",
        intro: "The first four are where we usually look first for nurses trained abroad.",
        head: ["Province", "Assessment accepted", "Ways to immigrate"],
        rows: [
          ["Saskatchewan", "NNAS, plus a WES or ICAS report", "Health Talent Pathway with a job offer, or the town of Moose Jaw"],
          ["New Brunswick", "NNAS, plus a WES or ICAS report", "Atlantic program, or the province's own recruitment events. It has a free help service for nurses."],
          ["Manitoba", "NNAS, WES or ICAS", "Provincial recruitment drives, or the towns of Steinbach, Altona/Rhineland and Brandon"],
          ["Alberta", "WES, ICAS, ICES, IQAS or NNAS", "Dedicated Health Care Pathway with a job offer, or the town of Claresholm"],
          ["Ontario", "ICAS, WES, ICES or NNAS", "Ontario's program with a job offer, or five rural towns"],
          ["British Columbia", "Inspire Global Assessments, plus a credential report", "Health authority jobs, or three rural areas"],
        ],
        note: "Nova Scotia is closed to nurses trained in Ghana until 4 May 2027. A care aide job there may still be possible.",
      },
      ENGLISH,
    ],
    steps: [
      ["Choose your province", "It decides which assessment, exam and English test you need."],
      ["Open your assessment file", "Use a service that your province accepts."],
      ["Send your proof", "Your nursing council, your nursing school and your employers each send documents straight to the service."],
      ["Take your English test", "One for immigration, and a second for the licence if your province asks."],
      ["Apply to the province's nursing regulator", "It tells you if you need a course or a skills check."],
      ["Register for the exam", "Only when the regulator tells you to, because fees are not refunded."],
      ["Run your immigration route alongside", "Order your education report, apply for jobs and build your application at the same time."],
    ],
    documents: [
      "Passport and a certified copy",
      "Nursing certificate, diploma or degree",
      "Your nursing school's contact details, for transcripts",
      "Licence details from your council (for example NMC Ghana or NMC UK)",
      "Letters from every nursing employer, showing at least 1 year of work",
      "English results for immigration, and for your licence if asked",
      "Education report for immigration, which is separate from the nursing report",
      "Police certificates",
    ],
    costs: [
      ["Credential assessment", "CAD 200 to 1,071"],
      ["Regulator application and exam approval", "CAD 184 to 704"],
      ["NCLEX-RN exam", "CAD 599 to 656, plus 150 outside Canada and the mainland US"],
      ["Licence fee", "CAD 81 to 655"],
      ["Licence total, with council checks and tests", "CAD 1,298 to 3,816"],
      ["Permanent residence and fingerprints, one adult", "CAD 1,675"],
    ],
    costNote:
      "Our estimates from December 2026. School transcripts, courier, extra courses, medicals, travel and our service charge are extra. Fees differ by province.",
    watch: [
      ["Choose the province before you pay", "A report for the wrong province is money lost."],
      ["You may need two reports", "The nursing report and the immigration report are different. Order the right one."],
      ["Chase your documents", "The assessment waits on schools and councils, so follow up every week."],
      NEVER_PAY,
    ],
    faqs: [
      ["Can a nurse from Ghana work in Canada?", "Yes. You need a licence from one province and a route to live in Canada. Many diploma nurses start as a practical nurse or in a care aide job, then move up."],
      ["Can UK-registered nurses move to Canada?", "Yes. Your NMC registration helps to prove your licence, but each Canadian province still does its own assessment and may ask you to pass its exam."],
      ["Do I have to pass the NCLEX before I move?", "Not always. You do not need the licence to be invited or to get permanent residence, but you need it before you can work as a registered nurse."],
      ["Is there an NCLEX centre in Ghana?", "Not at the time we checked. Candidates usually travel to another country to sit it, so budget for the trip."],
      ["Can I work as a care aide first?", "Registered nurses can use their experience for a care aide job offer through a rural town or Atlantic Canada while the licence is in progress."],
      ["Which province is best for nurses trained abroad?", "Saskatchewan, New Brunswick, Manitoba and Alberta are usually worth looking at first. The right one depends on your training, your English and any job offer."],
    ],
    sources: [
      ["National Nursing Assessment Service (NNAS)", "https://www.nnas.ca/"],
      ["Saskatchewan nursing regulator", "https://www.crns.ca/"],
      ["New Brunswick nursing regulator", "https://nanb.nb.ca/en/ien/"],
      ["Alberta Dedicated Health Care Pathway", "https://www.alberta.ca/dedicated-health-care-pathway"],
      ["NCLEX fees", "https://nclex.com/fees-payment.htm"],
      SRC.categories,
    ],
    related: ["/canada-healthcare-and-trades", "/rural-community-immigration-program", "/atlantic-immigration-program"],
  },

  {
    path: "/teachers-moving-to-canada",
    checker: "education",
    picture: "teachers",
    name: "Teachers and educators",
    summary: "The teaching licence, the points, and the routes that hire educators.",
    jobOffer: "Not always",
    savings: "CAD 15,263",
    title: "Teachers Moving to Canada: Licence & Routes 2027 | Cohby Global",
    description:
      "How teachers and early childhood workers move to Canada in 2027: teaching licences by province, points, IELTS scores, costs and the routes open to you.",
    heading: "Teachers moving to Canada",
    lead: "Canada has a priority group for teachers, nursery teachers and teaching assistants. You need a teaching licence from one province and a route to live in Canada, so start both together.",
    figures: [
      { value: "5", label: "education jobs on the priority list" },
      { value: "12 months", label: "of recent full-time work" },
      { value: "CLB 7", label: "English to start, CLB 9 to compete" },
      { value: "CAD 250 to 500", label: "for the licence assessment" },
    ],
    about: [
      "Teachers can apply through Express Entry, Canada's online system for skilled workers, without a job offer. The last two rounds for education jobs were on 1 May 2025 (1,000 people at 479 points) and 17 September 2025 (2,500 people at 462 points).",
      "There was no education round in 2026, and Canada does not publish dates in advance. That is why we always plan a second route beside it, such as New Brunswick's recruitment of teachers or an early childhood job in a rural town.",
    ],
    fits: [
      "Teachers with a B.Ed, or a degree plus PGDE or PGCE",
      "Teachers with a diploma and a B.Ed top-up",
      "Early childhood educators and assistants",
      "Teaching assistants and instructors of people with disabilities",
    ],
    notFor: "University lecturers and school administrators are not in this group. Teachers with only a diploma do not yet meet the licence rules, but early childhood work or a B.Ed top-up can open the door.",
    needs: [
      ["A job on the list", "12 months of full-time work, or the same amount part-time, in one education job in the last 3 years."],
      ...EXPRESS_NEEDS.slice(1),
      ["Teaching licence", "Not needed for the invitation. You need it before a school can hire you to teach."],
    ],
    tables: [
      {
        title: "Three ways to get your teaching licence",
        head: ["Where", "Covers", "What to know"],
        rows: [
          ["Ontario College of Teachers", "Ontario", "You can apply from abroad. Asks for 3 years of academic study plus 4 semesters of teacher education. CAD 362, then CAD 200 a year."],
          ["Pathways to Teach Canada", "British Columbia, Manitoba, New Brunswick, Newfoundland and Labrador, Nova Scotia, Prince Edward Island, Saskatchewan, the Northwest Territories and Nunavut", "One assessment, then you apply to the province. CAD 500, plus the province's fee."],
          ["Alberta", "Alberta", "4 years of university with teacher education and 10 weeks of practice. Asks for proof that you can work in Canada. CAD 250."],
        ],
      },
      {
        title: "Which route fits you",
        head: ["Your situation", "Where to start"],
        rows: [
          ["B.Ed and strong English (IELTS 7 to 8)", "Express Entry now, with your licence in progress and a province as your second route"],
          ["Good French", "The French rounds and French-language schools"],
          ["B.Ed and medium English (IELTS 5 to 6)", "Your licence first, then a school job in New Brunswick, elsewhere in Atlantic Canada, Ontario or a rural town"],
          ["Early childhood work", "Rural towns. Many of them list early childhood educators."],
        ],
      },
      ENGLISH,
    ],
    steps: [
      ["Check your training", "See if your qualification meets the licence rules in the province you like."],
      ["Choose the province and licence", "Do this before you pay for an assessment."],
      ["Send for your transcripts", "Your college or university sends them straight to the assessors."],
      ["Get proof of your teaching status", "In Ghana, a Letter of Professional Standing from the National Teaching Council. In the UK, proof of qualified teacher status."],
      ["Collect employer letters", "They should show your subjects, classes, hours, pay and dates."],
      ["Take the English test", "Aim for CLB 9. Take a French test too if you speak it."],
      ["Create your profile and apply to schools", "Run both routes together and go with whichever comes first."],
    ],
    documents: [
      "Teaching certificates and full transcripts",
      "Teaching licence and letter of good standing",
      "Letters from your schools or head teachers",
      "Education report for immigration, for example from WES",
      "English result, and a French result if you have one",
      "Passport and police certificates",
      "Bank letter and 6 months of statements",
    ],
    costs: [["Teaching licence assessment", "CAD 250 to 500, plus any province fee"], ...RESIDENCE_FEES],
    costNote: "Tests, school reports, medicals, translations, flights and our service charge are extra.",
    watch: [
      ["Do not wait for one round", "No education round ran in 2026. Always have a second route."],
      ["English for the licence is separate", "A province may accept IELTS Academic. Immigration still needs General Training, PTE Core or CELPIP-General."],
      ["Ontario does its own assessment", "It does not accept the Pathways to Teach Canada report, so choose your province first."],
      ["A step down may not count", "Your teaching experience does not count for a teaching assistant job in a rural town or Atlantic Canada. Rural towns do count it for an early childhood job."],
    ],
    faqs: [
      ["Can I teach in Canada with a B.Ed from Ghana?", "Yes, in many cases. A 4-year B.Ed meets the study rule in Alberta and New Brunswick. Ontario checks for 3 years of academic study and 4 semesters of teacher education."],
      ["Can I use a PGCE or PGDE?", "Yes, but check first. A 1-year course is usually 2 semesters, and Ontario wants 4, so you may get a licence with conditions."],
      ["Do I need a teaching licence before I apply to move?", "No. Express Entry does not ask for it. You need it before a school can hire you as a teacher."],
      ["Do teachers need a job offer?", "Not for Express Entry. Provinces, Atlantic Canada and rural towns do ask for one."],
      ["I have a teaching diploma only. What can I do?", "Early childhood work through a rural town is the closest way in. A B.Ed top-up opens more doors later."],
    ],
    sources: [
      ["Ontario College of Teachers", "https://www.oct.ca/en-ca/becoming-a-teacher/requirements/internationally-educated-teachers"],
      ["Pathways to Teach Canada", "https://pathwaystoteach.ca/"],
      ["Alberta teacher certification", "https://www.alberta.ca/teacher-certification"],
      SRC.categories,
      SRC.rounds,
      SRC.fees,
    ],
    related: ["/canada-for-french-speakers", "/rural-community-immigration-program", "/provincial-nominee-program"],
  },

  {
    path: "/canada-for-french-speakers",
    checker: "french-ee",
    picture: "french",
    name: "French speakers",
    summary: "Strong French needs far fewer points, and no job offer.",
    jobOffer: "No",
    savings: "CAD 15,263",
    title: "Move to Canada as a French Speaker 2027 | Cohby Global",
    description:
      "French speakers get priority for Canada in 2027. See the TEF and TCF scores you need, recent invitation rounds, the French community pilot, costs and steps.",
    heading: "Move to Canada as a French speaker",
    lead: "Canada wants more French speakers outside Quebec. With strong French you need far fewer points than most people, and no job offer.",
    figures: [
      { value: "382 to 435", label: "scores needed in 2026" },
      { value: "6,000", label: "invited on 25 November 2026" },
      { value: "No", label: "job offer for the French rounds" },
      { value: "CAD 15,263", label: "savings if you go alone" },
    ],
    about: [
      "Canada runs invitation rounds only for people with strong French. In 2026 they needed 382 to 435 points, while health rounds without French needed 467 or more.",
      "Medium French opens other doors: a pilot in six French-speaking communities, and a work permit with an employer who wants French speakers. Both need a job offer.",
    ],
    fits: [
      "People who speak, read and write French well",
      "Skilled workers in any field with a year of experience",
      "French teachers and people who studied in French",
      "People with medium French and an employer in one of the six communities",
    ],
    notFor: "These routes do not cover Quebec, which has its own system. DELF and DALF certificates are not accepted.",
    needs: [
      ["French", "Level 7 (NCLC 7) in all four parts for the French rounds. Level 5 for the community pilot."],
      ["Test", "TEF Canada or TCF Canada, under 2 years old when you apply."],
      EXPRESS_NEEDS[0],
      ...EXPRESS_NEEDS.slice(2),
    ],
    tables: [
      {
        title: "Three doors for French speakers",
        head: ["Route", "French level", "Job offer", "What you get"],
        rows: [
          ["Express Entry French rounds", "7 in every part", "No", "Permanent residence"],
          ["Francophone Community Immigration Pilot", "5 in every part", "Yes, in one of 6 communities", "Permanent residence"],
          ["Francophone Mobility", "5 in speaking and listening", "Yes, outside Quebec", "A work permit, as a first step"],
        ],
        note: "The six communities are the Acadian Peninsula, Sudbury, Timmins, Superior East, St. Pierre Jolys and Kelowna. This is still a pilot, so check that it is open.",
      },
      {
        title: "French test scores",
        head: ["Test and level", "Listening", "Reading", "Writing", "Speaking"],
        rows: [
          ["TCF, level 5", "369", "375", "6", "6"],
          ["TCF, level 7", "458", "453", "10", "10"],
          ["TEF, level 5", "181", "151", "226", "226"],
          ["TEF, level 7", "249", "207", "310", "310"],
        ],
        note: "Lowest score for each level. TEF scoring has changed over time, so compare your certificate with Canada's official table.",
      },
      savingsTable(EXPRESS_FUNDS, "For Express Entry. The community pilot asks for less, from CAD 10,507."),
    ],
    steps: [
      ["Take a practice test", "Check your real level before you pay for the official one."],
      ["Book TEF Canada or TCF Canada", "Test centres include Alliance Française in Accra."],
      ["Take an English test too", "CLB 5 in English doubles your French bonus from 25 to 50 points."],
      ["Order your education report", "It compares your qualifications with Canada's."],
      ["Create your online profile", "If you have level 7 and reach 67 points, you can join the pool."],
      ["Or look for an employer", "With level 5 or 6, try the six communities or a French-friendly employer."],
      ["Apply when you are invited", "You have 60 days to send everything."],
    ],
    documents: [...DOCUMENTS.filter((d) => d !== "English test result"), "TEF Canada or TCF Canada result", "English test result, for extra points"],
    costs: [...RESIDENCE_FEES, ["Francophone Mobility work permit, if you use it", "CAD 155"]],
    costNote: COST_NOTE,
    watch: [
      ["Every part counts", "One weak part, often writing, closes the French rounds."],
      ["French alone is not enough", "You still need a year of skilled work and 67 points."],
      ["Take the right test", "Only TEF Canada and TCF Canada count. Not DELF or DALF."],
      OWN_MONEY,
    ],
    faqs: [
      ["What French level do I need for Canada?", "Level 7 on Canada's scale (NCLC 7) in listening, reading, writing and speaking for the French rounds. Level 5 can be enough for the community pilot or a work permit, with a job offer."],
      ["Do I need to live in Quebec?", "No. These routes are for the rest of Canada. Quebec runs its own system."],
      ["Do I still need an English test?", "You do not have to take one if your French is your main language for the application, but CLB 5 in English adds more points."],
      ["Can I take the French test in Ghana?", "Yes. Alliance Française in Accra offers tests. Ask them for the next dates and the fee."],
      ["Does my job matter?", "For the French rounds, any skilled job can work, as long as you meet the other Express Entry rules."],
    ],
    sources: [
      SRC.rounds,
      SRC.language,
      ["Francophone Community Immigration Pilot", `${IMM}rural-franco-pilots/franco-immigration.html`],
      ["Francophone Mobility", `${CA}work-canada/special-instructions/francophone-mobility/eligibility.html`],
      SRC.fees,
    ],
    related: ["/teachers-moving-to-canada", "/canada-healthcare-and-trades", "/provincial-nominee-program"],
  },

  {
    path: "/study-to-stay-in-canada",
    checker: "study-pr",
    picture: "study",
    name: "Study, work, then stay",
    summary: "Study at a public school, work after you graduate, then apply to stay.",
    jobOffer: "Not to start",
    savings: "Fees + CAD 23,448",
    title: "Study in Canada and Stay After: 2027 Guide | Cohby Global",
    description:
      "How to study in Canada, work after graduating and apply to stay: 2027 rules, money to show, work permit lengths, choosing a school and bringing family.",
    heading: "Study in Canada, work, then stay",
    lead: "Study at a public university or college, get a work permit when you graduate, gain Canadian experience, then apply to stay. The course and school you choose decide how far you can go.",
    figures: [
      { value: "Up to 3 years", label: "of work after a master's" },
      { value: "24 hours", label: "of work a week in term time" },
      { value: "CAD 23,448", label: "living costs to show, plus fees" },
      { value: "CAD 235", label: "government fees to start" },
    ],
    about: [
      "Canada will give study permits to 150,000 new students in 2027, so a strong plan matters. A master's or PhD at a public university has the smoothest rules, because you do not need the letter of support from the province that most other courses ask for.",
      "Each stage is a separate application: the study permit, the work permit after you graduate, then permanent residence. None of them is automatic, so we plan the last step before you choose the first.",
    ],
    fits: [
      "Graduates planning a master's or PhD",
      "People changing career into a job that Canada needs",
      "Families where one partner studies and the other may be able to work",
      "People who can show their first year of fees and living costs",
    ],
    notFor: "It is not the cheapest way in. If you already have work experience and little savings, a worker route such as Atlantic Canada may suit you better.",
    needs: [
      ["School", "An acceptance letter from a school that Canada has approved for international students."],
      ["Province's letter", "Needed for most college and bachelor's courses. Not needed for a master's or PhD at a public school."],
      ["Money", "First year's fees, travel, and living costs from CAD 23,448 for one person outside Quebec."],
      ["Study plan", "A clear reason for the course that fits your past studies or work."],
      ["Going home", "You must show the officer that you would leave when your permit ends, even if you hope to stay legally later."],
      ["Health and police", "A medical exam for stays over 6 months, and a police certificate if asked."],
    ],
    tables: [
      {
        title: "Working after you graduate",
        head: ["Course", "Work permit length", "English needed"],
        rows: [
          ["Master's, 8 months or longer", "Up to 3 years", "CLB 7"],
          ["Bachelor's or PhD", "Up to 3 years, for courses of 2 years or more", "CLB 7"],
          ["College diploma", "The length of the course, or up to 3 years for longer ones", "CLB 5, and the subject must be on Canada's list"],
        ],
        note: "You must study full-time and apply within 180 days of getting your final results.",
      },
      {
        title: "Living costs to show for one year",
        intro: "Outside Quebec, from 1 September 2026. School fees are on top.",
        head: ["People in your family", "Canadian dollars"],
        rows: [["1", "23,448"], ["2", "29,192"], ["3", "35,888"], ["4", "43,572"], ["5", "49,419"]],
      },
      {
        title: "Ways to stay after your course",
        head: ["Route", "How your studies help"],
        rows: [
          ["Rural towns", "If you studied in the town, you may not need work experience"],
          ["Atlantic Canada", "After a course of 2 years or more there, you may not need work experience. You still need a job offer."],
          ["Canadian Experience Class", "For people with 1 year of skilled work in Canada"],
          ["Provincial programs", "Several provinces have a route for graduates. Check before you choose the school."],
        ],
      },
    ],
    steps: [
      ["Agree the goal", "Which job and which province should this lead to?"],
      ["Choose a public school", "Check that your exact course allows a work permit after you graduate."],
      ["Plan the money", "Fees plus living costs, with a clear record of where the money came from."],
      ["Apply for admission", "Aim for 6 to 9 months before the start date."],
      ["Get the province's letter", "If your course needs one. The school explains how."],
      ["Apply for the study permit", "Send your study plan and proof of money, then give fingerprints."],
      ["Plan ahead while you study", "Stay full-time, keep to the work limit and get to know local employers."],
    ],
    documents: [
      "Passport",
      "Acceptance letter from the school",
      "The province's letter for 2027, or proof you do not need one",
      "Transcripts and certificates",
      "English result, or the school's own proof",
      "Study plan and CV",
      "Proof of fees and living costs, with 6 months of statements",
      "Sponsor's letter and proof of income, if someone is paying for you",
      "A note explaining any study gap or past refusal",
    ],
    costs: [
      ["Study permit", "CAD 150"],
      ["Fingerprints and photo", "CAD 85"],
      ["Work permit after you graduate", "CAD 255"],
      ["Partner's work permit, if allowed", "CAD 255"],
    ],
    costNote: "These are Canadian government fees. School fees, tests, medicals, flights and our service charge are extra.",
    watch: [
      ["Be careful with private colleges", "Most do not lead to a work permit after you graduate, even when they teach a public college's course."],
      ["Check the subject", "A college diploma outside Canada's subject list means no work permit after you graduate."],
      ["Old letters run out", "A 2026 letter from a province is only good until 31 December 2026."],
      ["Explain large deposits", "Sudden money in your account is a common reason for refusal."],
    ],
    faqs: [
      ["Can I stay in Canada after my studies?", "Many graduates do, but it is not automatic. You first get a work permit for graduates, then apply for permanent residence once you qualify."],
      ["Can I work while I study?", "Yes. Up to 24 hours a week in term time, and as much as you like in scheduled breaks, if your permit allows work."],
      ["Can my husband, wife or partner come with me?", "Partners can ask for a work permit if you are on a master's of 16 months or more, a PhD, or certain professional degrees such as nursing, teaching, medicine, law or engineering. For most other courses they cannot."],
      ["Do I need IELTS to study in Canada?", "Many schools ask for a test, and some accept strong school English grades. You will need an English result later for the work permit after you graduate."],
      ["How much money do I need?", "Your first year of fees plus CAD 23,448 for living costs if you go alone, outside Quebec."],
    ],
    sources: [
      ["Who can get a study permit", `${CA}study-canada/study-permit/eligibility.html`],
      ["Money to show", `${CA}study-canada/study-permit/get-documents/financial-support.html`],
      ["Letters from provinces", `${CA}study-canada/study-permit/get-documents/provincial-attestation-letter.html`],
      ["Work permit after graduating", `${CA}study-canada/work/after-graduation/eligibility.html`],
      SRC.fees,
    ],
    related: ["/study-in-canada", "/atlantic-immigration-program", "/rural-community-immigration-program"],
  },

  {
    path: "/canada-working-holiday-uk",
    checker: "uk-iec",
    picture: "holiday",
    name: "UK working holiday (IEC)",
    summary: "British citizens aged 18 to 35 can live and work in Canada for up to 2 years.",
    jobOffer: "No",
    savings: "CAD 2,500",
    title: "Canada Working Holiday Visa for UK Citizens 2027 | Cohby Global",
    description:
      "British citizens aged 18 to 35 can work in Canada for up to 2 years. 2027 rules, costs (CAD 372.75), savings, insurance, steps and how to stay longer.",
    heading: "Canada working holiday for British citizens",
    lead: "If you hold a British citizen passport and are aged 18 to 35, you can live in Canada and work for almost any employer for up to 2 years. No job offer and no English test.",
    figures: [
      { value: "Up to 24 months", label: "the first time you go" },
      { value: "18 to 35", label: "age limit" },
      { value: "CAD 372.75", label: "in government fees" },
      { value: "CAD 2,500", label: "savings to show" },
    ],
    about: [
      "The working holiday is part of International Experience Canada (IEC). You join a pool online, Canada invites people through the season, and the 2027 season is open now.",
      "You can go twice in your life: up to 24 months the first time and 12 months the second. A year of skilled work in Canada during that time can also open a route to permanent residence.",
    ],
    fits: [
      "British graduates and young professionals",
      "People who want to try Canada before deciding to stay",
      "Skilled workers who want a year of Canadian experience",
      "Couples who can each apply on their own",
    ],
    notFor: "It is only for British citizen passports from the UK, Jersey or Guernsey. BN(O) and other British passports do not count, and you cannot include children or a partner in your application.",
    needs: [
      ["Passport", "British citizen, and valid for the whole stay. Your permit cannot run past it."],
      ["Age", "18 to 35."],
      ["Savings", "CAD 2,500, on a bank statement no more than 1 week old when you fly."],
      ["Insurance", "Medical care, hospital and being flown home, for your whole stay."],
      ["Ticket", "A return ticket, or enough money to buy one."],
      ["Record", "No criminal or health issue that would stop you entering Canada."],
    ],
    tables: [],
    steps: [
      ["Check the basics", "Your age, passport type, passport expiry and any past working holidays. Renew your passport first if it is short."],
      ["Join the pool", "Create your profile in Canada's official online account. This is not yet an application."],
      ["Wait for an invitation", "Canada runs rounds regularly through the season."],
      ["Accept within 10 days", "After that the invitation is lost."],
      ["Apply within 20 days", "Have your police certificate and documents ready before you accept."],
      ["Give fingerprints", "You have 30 days from the date of the letter."],
      ["Get your approval letter and fly", "Arrive before it runs out. You get the work permit at the border."],
    ],
    documents: [
      "British citizen passport, valid for your whole stay",
      "CV and digital photo",
      "Family information form",
      "UK police certificate (ACRO), and one from any other country where you lived for 6 months or more in a row since age 18",
      "Medical exam, if you will work in health, schools, child care or elder care",
      "Insurance for the full stay",
      "Recent bank statement",
      "Return ticket, or proof you can buy one",
    ],
    costs: [
      ["Working holiday fee", "CAD 187.75"],
      ["Open work permit fee", "CAD 100"],
      ["Fingerprints and photo", "CAD 85"],
      ["Government total", "CAD 372.75"],
    ],
    costNote:
      "Checked in December 2026. Canada's page did not show separate fees for 2027, so confirm them before you pay. Police certificate, insurance, any medical and flights are extra.",
    watch: [
      ["Short insurance means a short permit", "If your policy ends early, your permit ends that day and cannot be made longer later."],
      ["Do not accept too soon", "The 20-day clock is strict, so get your police certificate first."],
      ["Turning 36 soon?", "Join the pool now and check the age rule with us."],
      ["Choose your job with care", "Self-employed and entry-level work does not count towards the main route to stay."],
    ],
    faqs: [
      ["Can I stay in Canada after a working holiday?", "Often, yes. One year of skilled work in Canada can qualify you for the Canadian Experience Class. Its recent scores were 518 to 550, so also look at provinces, Atlantic Canada and rural towns."],
      ["How long does the application take?", "Canada aims to decide complete applications in 56 days. That is after you are invited and apply."],
      ["Do I need a job before I go?", "No. The permit lets you work for almost any employer once you arrive."],
      ["Can my partner come with me?", "Not on your application. If they are British and aged 18 to 35 they can apply for their own. Otherwise they need a different permit."],
      ["I have a UK visa but not a British passport. Can I apply?", "Not as a UK applicant, because it depends on your passport, not where you live. Our checker will show you other routes."],
    ],
    sources: [
      ["Who can apply, by country", `${CA}work-canada/iec/eligibility/eligibility-by-country.html`],
      ["How to join the pool", `${CA}work-canada/iec/become-candidate.html`],
      ["Apply for the work permit", `${CA}work-canada/iec/apply-work-permit.html`],
      SRC.cec,
      SRC.fees,
    ],
    related: ["/provincial-nominee-program", "/atlantic-immigration-program", "/canada-healthcare-and-trades"],
  },
];

/** The page that explains each checker route in full. */
export const CANADA_GUIDE_PATH: Record<PathwayId, string> = {
  rcip: "/rural-community-immigration-program",
  aip: "/atlantic-immigration-program",
  pnp: "/provincial-nominee-program",
  education: "/teachers-moving-to-canada",
  "skilled-ee": "/canada-healthcare-and-trades",
  "french-ee": "/canada-for-french-speakers",
  "study-pr": "/study-to-stay-in-canada",
  "uk-iec": "/canada-working-holiday-uk",
};
