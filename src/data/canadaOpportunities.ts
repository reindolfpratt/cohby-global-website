/** Canada 2027 routes shown in the bar under the hero. */
export interface CanadaOpportunity {
  id: string;
  eyebrow: string;
  title: string;
  metricValue: string;
  metricSub: string;
  detail: string;
}

export const CANADA_OPPORTUNITIES: CanadaOpportunity[] = [
  {
    id: "rcip-2027",
    eyebrow: "PERMANENT JAN 2027",
    title: "Rural Community Immigration",
    metricValue: "5,500 Places",
    metricSub: "14 Designated Rural Towns",
    detail: "CLB 4–6 by job level | CAD 10,507 single fund",
  },
  {
    id: "aip-2027",
    eyebrow: "LOWEST SETTLEMENT FUNDS",
    title: "Atlantic Immigration",
    metricValue: "6,000 Seats / Yr",
    metricSub: "Up 50% | No LMIA Needed",
    detail: "CAD 3,815 single settlement fund",
  },
  {
    id: "pnp-2027",
    eyebrow: "UP FROM 91,500 IN 2026",
    title: "Provincial Nominees",
    metricValue: "95,000 Places",
    metricSub: "+600 Express Entry CRS",
    detail: "Healthcare, skilled trades, education & tech",
  },
  {
    id: "french-ee-2027",
    eyebrow: "NO JOB OFFER REQUIRED",
    title: "French Category Draws",
    metricValue: "12% Target",
    metricSub: "Outside Quebec | CRS 382–435 in 2026",
    detail: "NCLC 5–7 via TEF Canada or TCF Canada",
  },
  {
    id: "study-pr-2027",
    eyebrow: "2026–2027 INTAKE",
    title: "Study-to-PR Pathways",
    metricValue: "20+ Universities",
    metricSub: "Smaller Provinces Focus",
    detail: "Master's & degrees aligned to provincial PR",
  },
  {
    id: "education-2027",
    eyebrow: "EDUCATION CATEGORY",
    title: "Teachers & Educators",
    metricValue: "5 Teaching NOCs",
    metricSub: "No Job Offer Required",
    detail: "K–12 teachers, ECEs & assistants | 12+ mos exp",
  },
  {
    id: "uk-iec-2027",
    eyebrow: "BRITISH CITIZENS 18–35",
    title: "UK Working Holiday",
    metricValue: "Up to 24 Months",
    metricSub: "Open Work Permit | No Job Offer",
    detail: "CAD 2,500 funds | No English test needed",
  },
];
