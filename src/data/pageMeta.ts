import { CANADA_HUB, CANADA_ROUTES } from "./canadaRoutes";

/**
 * One entry per public page. The build writes a real HTML file and a sitemap
 * line for each, so search engines get a proper page instead of a 404.
 * Add a page here whenever you add a route in AppContent.tsx. The Canada pages come from canadaRoutes.ts.
 */
export interface PageMeta {
  path: string;
  title: string;
  description: string;
}

export const SITE_URL = "https://www.cohbyglobal.com";

/** The home page's title and description live in index.html. */
export const HOME_TITLE = "Cohby Global | Move to Canada, Study Abroad & UK Work Visas";

export const PAGES: PageMeta[] = [
  ...[CANADA_HUB, ...CANADA_ROUTES].map(({ path, title, description }) => ({ path, title, description })),
  {
    path: "/study-in-canada",
    title: "Study in Canada | Cohby Global",
    description: "Study in Canada with Cohby Global: postgraduate certificates, diplomas, master's and PhD options, working while you study, and work permits after graduation.",
  },
  {
    path: "/study-in-uk",
    title: "Study in the UK | Cohby Global",
    description: "Study in the United Kingdom with Cohby Global: master's degrees, MBA courses, postgraduate diplomas and doctorates, with help from application to arrival.",
  },
  {
    path: "/study-in-usa",
    title: "Study in the USA | Cohby Global",
    description: "Study in the USA with Cohby Global: how to choose a course, on-campus work, and work experience after graduation through the OPT program.",
  },
  {
    path: "/study-in-austria",
    title: "Study in Austria | Cohby Global",
    description: "Study in Austria with Cohby Global: master's degrees, postgraduate certificates and diplomas, and research opportunities for international students.",
  },
  {
    path: "/study-in-denmark",
    title: "Study in Denmark | Cohby Global",
    description: "Study in Denmark with Cohby Global: how the education system works and the work opportunities open to international students.",
  },
  {
    path: "/study-in-finland",
    title: "Study in Finland | Cohby Global",
    description: "Study in Finland with Cohby Global: bachelor's, master's and doctoral degrees for international students, with guidance on applying.",
  },
  {
    path: "/uk-skilled-worker-visa",
    title: "UK Skilled Worker Visa: Graduate to Sponsored Job | Cohby Global",
    description: "Switching from a Graduate visa to a UK Skilled Worker visa: the salary rules, who pays what, how long it lasts, and help finding a licensed sponsor.",
  },
  {
    path: "/programs",
    title: "Programs & Admission Requirements | Cohby Global",
    description: "Compare programs in business, engineering, nursing, health and social care, software and AI, law and architecture, with careers and admission requirements.",
  },
  {
    path: "/what-we-do",
    title: "What We Do | Cohby Global",
    description: "How Cohby Global supports students and professionals who want to study or work abroad, with expert guidance and plans built around each person.",
  },
  {
    path: "/about-us",
    title: "About Us | Cohby Global",
    description: "Meet Cohby Global, your partner in education and professional recruitment, and the values that guide how we support students and professionals.",
  },
  {
    path: "/contact-us",
    title: "Contact Us | Cohby Global",
    description: "Contact Cohby Global by email, WhatsApp or phone, or visit us, to talk about studying or working abroad.",
  },
  {
    path: "/give-us-feedback",
    title: "Give Us Feedback | Cohby Global",
    description: "Share your experience with Cohby Global and help us improve our placement and guidance process.",
  },
  {
    path: "/terms-of-service",
    title: "Terms of Service | Cohby Global",
    description: "The terms that apply when you use the Cohby Global website and services.",
  },
  {
    path: "/privacy-policy",
    title: "Privacy Policy | Cohby Global",
    description: "How Cohby Global collects, uses and protects your personal information.",
  },
];
