import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileSearch,
  GraduationCap,
  Landmark,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FormDialog from "@/components/FormDialog";
import { Button } from "@/components/ui/button";
import {
  GENERAL_THRESHOLD,
  GOING_RATES,
  NEW_ENTRANT_THRESHOLD,
  RATES_EFFECTIVE,
  type GoingRate,
} from "@/data/ukGoingRates";
import { consultationLink } from "@/data/booking";

/* ------------------------------------------------------------------ */
/* Salesforce Web-to-Lead                                              */
/* ------------------------------------------------------------------ */

const SF_ORG_ID = "00DgD000000GzkH";
const SF_RECORD_TYPE = "012Sj000002A1o6";
const SF_COUNTRY_OF_INTEREST = "00NSj000002uvld";
const SF_PROGRAM_OF_INTEREST = "00NSj000002uvor";
const SF_COMMENTS = "00NSj000002uvyXMAQ";
const SF_ADVISOR_BRIEF = "00NSj0000052f5p";
const LEAD_SOURCE = "UK Skilled Worker Guide";

const VISA_STATUSES = [
  "Graduate visa",
  "Student visa (finishing my course)",
  "Skilled Worker visa (changing job)",
  "Dependant or other UK visa",
  "I am outside the UK",
] as const;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const gbp = (n: number) => `£${n.toLocaleString("en-GB")}`;
const gbpHour = (n: number) => `£${n.toFixed(2)}`;

const newEntrantMinimum = (r: GoingRate) =>
  r.newEntrant === null ? null : Math.max(NEW_ENTRANT_THRESHOLD, r.newEntrant);
const standardMinimum = (r: GoingRate) =>
  r.standard === null ? null : Math.max(GENERAL_THRESHOLD, r.standard);

const escapeHtml = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const scrollToId = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

const searchRates = (query: string): GoingRate[] => {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const scored = GOING_RATES.map((r) => {
    const job = r.job.toLowerCase();
    let score = 0;
    if (r.code === q) score = 100;
    else if (r.code.startsWith(q)) score = 80;
    else if (job.startsWith(q)) score = 70;
    else if (job.includes(q)) score = 60;
    else if (r.titles.some((t) => t.toLowerCase().includes(q))) score = 40;
    return { r, score };
  }).filter((x) => x.score > 0);
  scored.sort((a, b) => b.score - a.score || a.r.code.localeCompare(b.r.code));
  return scored.slice(0, 8).map((x) => x.r);
};

/** Health and education jobs use national pay scales instead of this table. */
const PAY_SCALE_JOBS =
  /nurs|midwi|doctor|physician|surgeon|gp\b|medical practitioner|physio|paramedic|radiograph|occupational therap|speech|dietitian|psycholog|social work|teacher|teaching|lecturer|headteacher/i;

const matchedTitle = (r: GoingRate, query: string) => {
  const q = query.trim().toLowerCase();
  if (!q || r.job.toLowerCase().includes(q)) return null;
  return r.titles.find((t) => t.toLowerCase().includes(q)) ?? null;
};

/* ------------------------------------------------------------------ */
/* Static content                                                      */
/* ------------------------------------------------------------------ */

const KEY_FIGURES = [
  { value: gbp(GENERAL_THRESHOLD), label: "Standard minimum salary" },
  { value: gbp(NEW_ENTRANT_THRESHOLD), label: "Graduate (new-entrant) minimum" },
  { value: "127,000+", label: "Licensed UK sponsors in our database" },
  { value: "5 years", label: "Maximum visa length per grant" },
];

const REQUIREMENTS = [
  {
    icon: Landmark,
    title: "A licensed sponsor",
    text: "The employer must hold a Home Office sponsor licence. Cohby Global makes sure every job you apply for is with an organisation licensed to sponsor in the UK.",
  },
  {
    icon: Briefcase,
    title: "An eligible job",
    text: "Usually at degree level (RQF 6). Each job has an occupation code that sets its going rate. Cohby Global checks the code for every role before you apply.",
  },
  {
    icon: FileSearch,
    title: "A certificate of sponsorship",
    text: "A reference number your employer assigns to you. It states your job, salary and start and end dates, and you need it to apply.",
  },
  {
    icon: BadgeCheck,
    title: "The right salary",
    text: "At least the minimum for your situation and your job's going rate. Use the salary checker on this page to see yours.",
  },
  {
    icon: GraduationCap,
    title: "English at level B2",
    text: "A degree from a UK university taught in English usually proves this. Otherwise you need an approved English test.",
  },
];

const VISA_LENGTH = [
  ["2-year contract", "Visa of about 2 years and 2 weeks"],
  ["5-year or permanent contract", "Visa of up to 5 years, then you extend"],
  ["Job continues past the visa end date", "Your employer assigns a new certificate and you apply to extend, with no limit on how many times"],
  ["You change employer", "The new employer must be licensed and assign a new certificate. You update your visa before starting the new job."],
  ["You resign or are dismissed", "Your employer reports it, and the Home Office usually shortens your visa to 60 days"],
];

const HOW_WE_HELP = [
  ["Sponsor shortlists", "Matched employers from our database of 127,000+ UK licensed sponsors."],
  ["Salary checks", "Every role checked against the £33,400 and £41,700 rules and its going rate."],
  ["Applications that stand out", "CV, cover letter and LinkedIn profile tailored for sponsored roles."],
  ["Interview preparation", "Coaching for the interviews that lead to a sponsorship offer."],
  ["Timeline planning", "A switch plan built around your Graduate visa end date."],
  ["Canada pathways", "Relocation support if UK sponsorship is not the right fit."],
];

const QUICK_LINKS = [
  ["Full Skilled Worker rules", "https://www.gov.uk/skilled-worker-visa"],
  ["When you can be paid less", "https://www.gov.uk/skilled-worker-visa/when-you-can-be-paid-less"],
  ["Going rates for eligible occupations", "https://www.gov.uk/government/publications/skilled-worker-visa-going-rates-for-eligible-occupations"],
  ["Register of licensed sponsors", "https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers"],
  ["Visa fees and savings", "https://www.gov.uk/skilled-worker-visa/how-much-it-costs"],
  ["Graduate visa", "https://www.gov.uk/graduate-visa"],
];

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const UkSkilledWorker = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Salary checker
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<GoingRate | null>(null);
  const results = useMemo(() => searchRates(query), [query]);

  // Lead form
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [visaStatus, setVisaStatus] = useState("");
  const [visaEnd, setVisaEnd] = useState("");
  const [targetJob, setTargetJob] = useState("");
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [sent, setSent] = useState(false);
  const sfFormRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    document.title = "UK Skilled Worker Visa: Graduate to Sponsored Job | Cohby Global";
  }, []);

  const chooseRate = (r: GoingRate) => {
    setSelected(r);
    setQuery(r.job);
  };

  const askForShortlist = (r: GoingRate) => {
    setTargetJob(`${r.job} (${r.code})`);
    scrollToId("uk-sponsor-shortlist");
  };

  const monthsLeft = (() => {
    if (!visaEnd) return null;
    const [y, m] = visaEnd.split("-").map(Number);
    if (!y || !m) return null;
    const now = new Date();
    return (y - now.getFullYear()) * 12 + (m - 1 - now.getMonth());
  })();

  const submitLead = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (!firstName.trim() || !lastName.trim()) return setFormError("Please enter your first and last name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setFormError("Please enter a valid email address.");
    if (digits.length < 7) return setFormError("Please enter a valid phone or WhatsApp number (include country code).");
    if (!visaStatus) return setFormError("Please tell us your current visa status.");
    setFormError("");

    const form = sfFormRef.current;
    if (!form) return;
    form
      .querySelectorAll('input:not([name="oid"]):not([name="retURL"]), textarea')
      .forEach((el) => el.remove());
    const add = (name: string, value: string, multiline = false) => {
      const el = document.createElement(multiline ? "textarea" : "input");
      if (el instanceof HTMLInputElement) el.type = "hidden";
      else el.hidden = true;
      el.name = name;
      el.value = value;
      form.appendChild(el);
    };

    const rate = GOING_RATES.find((r) => targetJob.includes(`(${r.code})`));
    const jobLine = targetJob.trim() || "Not stated";
    const timeLeft =
      monthsLeft === null ? "Not stated" : monthsLeft < 0 ? "Already expired" : `${monthsLeft} month(s)`;
    const urgent = monthsLeft !== null && monthsLeft >= 0 && monthsLeft <= 6;

    const brief = [
      `<h3 style="color: #0B1E36;">COHBY GLOBAL: UK SKILLED WORKER ENQUIRY</h3>`,
      `<p><b>Visa status:</b> ${escapeHtml(visaStatus)}<br/>`,
      `<b>Visa end date:</b> ${escapeHtml(visaEnd || "Not stated")} | <b>Time left:</b> ${
        urgent ? `<span style="color: #B91C1C;"><b>${timeLeft} (URGENT)</b></span>` : escapeHtml(timeLeft)
      }<br/>`,
      `<b>Target job:</b> ${escapeHtml(jobLine)}<br/>`,
      rate
        ? `<b>Minimum salary:</b> new entrant ${
            newEntrantMinimum(rate) ? gbp(newEntrantMinimum(rate)!) : "not eligible"
          } | standard ${standardMinimum(rate) ? gbp(standardMinimum(rate)!) : "not eligible"}<br/>`
        : "",
      `<b>Contact:</b> ${escapeHtml(email.trim())} | ${escapeHtml(phone.trim())}</p>`,
      `<h4 style="color: #2B618C;">Suggested next steps</h4><ul>`,
      `<li>Confirm the occupation code and that offers clear the new-entrant or standard minimum.</li>`,
      `<li>Build a sponsor shortlist from the Sponsor Organisation database (filter Skilled Worker Sponsor = true, by town).</li>`,
      visaStatus === "Graduate visa"
        ? `<li>Check remaining new-entrant time (4 years in total, including Graduate visa time).</li>`
        : "",
      `<li>Offer CV, LinkedIn and interview preparation package.</li></ul>`,
      message.trim() ? `<p><b>Applicant message:</b> ${escapeHtml(message.trim())}</p>` : "",
    ].join("");

    add("first_name", firstName.trim());
    add("last_name", lastName.trim());
    add("email", email.trim());
    add("mobile", phone.trim());
    add("phone", phone.trim());
    add("company", "UK Skilled Worker Enquiry");
    add("lead_source", LEAD_SOURCE);
    if (visaStatus !== "I am outside the UK") add("country", "United Kingdom");
    add(SF_COUNTRY_OF_INTEREST, "United Kingdom");
    add(SF_PROGRAM_OF_INTEREST, `UK Skilled Worker sponsorship: job search support | Target job: ${jobLine}`);
    add(
      SF_COMMENTS,
      `<p><b style="color: #0B1E36;">UK Skilled Worker Guide enquiry</b> | ${escapeHtml(visaStatus)} | Time left: ${escapeHtml(timeLeft)}</p>` +
        (message.trim() ? `<p>${escapeHtml(message.trim())}</p>` : ""),
      true
    );
    add(SF_ADVISOR_BRIEF, brief, true);
    add("recordType", SF_RECORD_TYPE);
    add("RecordTypeId", SF_RECORD_TYPE);

    form.target = "sf_uk_sponsor_frame";
    form.submit();
    setSent(true);
  };

  const inputClass =
    "w-full px-4 py-3 bg-background border border-border rounded-lg text-sm text-foreground focus:ring-2 focus:ring-primary/25 focus:border-primary outline-none transition-all";

  return (
    <div className="min-h-screen bg-background">
      <Navbar onOpenForm={() => setIsFormOpen(true)} />
      <FormDialog open={isFormOpen} onOpenChange={setIsFormOpen} />

      {/* HERO */}
      <section className="pt-32 pb-16 md:pt-40 md:pb-20 bg-[#0B1E36] text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-7">
              <p className="text-[#EA7C01] font-heading font-semibold text-xs uppercase tracking-[0.16em] mb-4">
                UK Skilled Worker Visa | Updated December 2026
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold tracking-tight leading-[1.12]">
                From Graduate visa to a{" "}
                <span className="text-[#EA7C01]">sponsored UK job</span>
              </h1>
              <p className="text-base md:text-lg text-white/80 mt-5 leading-relaxed max-w-2xl">
                Everything you need to switch to a Skilled Worker visa: the salary rules, who pays
                what, how long the visa lasts, and how Cohby Global helps you land a job with a
                licensed sponsor.
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-wrap gap-3 lg:justify-end">
              <Button
                onClick={() => scrollToId("uk-salary-checker")}
                size="lg"
                className="bg-[#EA7C01] hover:bg-[#D16E00] text-white font-heading font-semibold rounded-xl px-6"
              >
                Check my salary
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
              <Button
                onClick={() => scrollToId("uk-sponsor-shortlist")}
                size="lg"
                variant="outline"
                className="bg-transparent border-white/30 text-white hover:bg-white/10 hover:text-white rounded-xl font-heading font-medium"
              >
                Get my sponsor shortlist
              </Button>
            </div>
          </div>

          <div className="max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 mt-12 border-t border-white/15">
            {KEY_FIGURES.map((f, i) => (
              <div
                key={f.label}
                className={`py-6 pr-4 ${i % 2 === 1 ? "pl-4 border-l border-white/15" : ""} ${
                  i >= 2 ? "border-t lg:border-t-0 lg:pl-4 lg:border-l border-white/15" : ""
                }`}
              >
                <div className="text-2xl sm:text-3xl font-heading font-bold">{f.value}</div>
                <div className="text-xs sm:text-sm text-white/70 mt-1">{f.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <main className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* SALARY CHECKER */}
          <section id="uk-salary-checker" className="py-16 md:py-20 border-b border-border scroll-mt-24">
            <div className="grid lg:grid-cols-12 gap-10">
              <div className="lg:col-span-5">
                <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground tracking-tight">
                  What do you need to be paid?
                </h2>
                <p className="text-muted-foreground mt-3 leading-relaxed">
                  Your salary must pass two tests at once: a fixed minimum and the going rate for your
                  job. Whichever is higher is the figure you must be paid. Search your job to see both.
                </p>
                <div className="mt-6 space-y-3 text-sm">
                  <div className="rounded-xl border border-border p-4">
                    <div className="font-heading font-semibold text-foreground">New-entrant rate</div>
                    <p className="text-muted-foreground mt-1">
                      Higher of {gbp(NEW_ENTRANT_THRESHOLD)} and 70% of the going rate. For Graduate visa
                      holders (or within 2 years of it ending), recent students, under-26s and people
                      training towards a regulated profession. Usable for 4 years in total, including
                      Graduate visa time.
                    </p>
                  </div>
                  <div className="rounded-xl border border-border p-4">
                    <div className="font-heading font-semibold text-foreground">Standard rate</div>
                    <p className="text-muted-foreground mt-1">
                      Higher of {gbp(GENERAL_THRESHOLD)} and 100% of the going rate. For everyone else,
                      and for extensions once new-entrant time runs out.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <label htmlFor="uk-job-search" className="block text-sm font-semibold text-foreground mb-2">
                  Search by job title or occupation code
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="uk-job-search"
                    type="search"
                    autoComplete="off"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setSelected(null);
                    }}
                    placeholder="For example: software developer, nurse, 2123"
                    className={`${inputClass} pl-10`}
                  />
                </div>

                {!selected && results.length > 0 && (
                  <ul className="mt-2 border border-border rounded-xl divide-y divide-border overflow-hidden">
                    {results.map((r) => {
                      const via = matchedTitle(r, query);
                      return (
                        <li key={r.code}>
                          <button
                            type="button"
                            onClick={() => chooseRate(r)}
                            className="w-full text-left px-4 py-3 hover:bg-muted/60 transition-colors flex items-center justify-between gap-3"
                          >
                            <span>
                              <span className="block text-sm font-medium text-foreground">{r.job}</span>
                              <span className="block text-xs text-muted-foreground">
                                Code {r.code}
                                {via ? ` · includes "${via}"` : ""}
                              </span>
                            </span>
                            <ArrowRight className="w-4 h-4 text-[#EA7C01] flex-shrink-0" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
                {query.trim().length >= 2 && PAY_SCALE_JOBS.test(query) && (
                  <div className="mt-3 rounded-xl border-l-4 border-[#2B618C] bg-muted/50 p-4 text-sm text-foreground">
                    <strong>Healthcare and teaching jobs use national pay scales.</strong> Nurses,
                    midwives, doctors, allied health professionals, social workers and teachers are
                    paid against NHS or national teacher pay scales instead of this table, and many
                    qualify through the Health and Care Worker visa. Cohby Global can check the right
                    figure for your role.
                  </div>
                )}
                {!selected && query.trim().length >= 2 && results.length === 0 && (
                  <p className="mt-3 text-sm text-muted-foreground">
                    No match yet. Try a shorter word, or ask Cohby Global to find your occupation code.
                  </p>
                )}

                {selected && (
                  <div className="mt-5 rounded-2xl border border-border overflow-hidden">
                    <div className="bg-[#0B1E36] text-white px-5 py-4">
                      <div className="text-xs uppercase tracking-wider text-[#EA7C01] font-heading font-semibold">
                        Occupation code {selected.code}
                      </div>
                      <div className="text-lg font-heading font-bold mt-0.5">{selected.job}</div>
                    </div>
                    {selected.standard === null ? (
                      <div className="p-5 text-sm space-y-2">
                        <p className="flex items-start gap-2 text-foreground">
                          <AlertTriangle className="w-4 h-4 text-[#EA7C01] flex-shrink-0 mt-0.5" />
                          This job is not eligible for new Skilled Worker applications at the standard
                          rate.
                        </p>
                        <p className="text-muted-foreground">
                          It only has a lower rate of {selected.lower ? gbp(selected.lower) : "n/a"} for
                          some health and care roles and people who were sponsored before 4 April 2024.
                          Cohby Global can help you find an eligible role that matches your skills.
                        </p>
                      </div>
                    ) : (
                      <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-border">
                        <div className="p-5">
                          <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                            As a graduate / new entrant
                          </div>
                          <div className="text-3xl font-heading font-bold text-foreground mt-1">
                            {gbp(newEntrantMinimum(selected)!)}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            a year{selected.newEntrantHourly ? ` · at least ${gbpHour(selected.newEntrantHourly)} an hour` : ""}
                          </div>
                        </div>
                        <div className="p-5">
                          <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                            Standard rate
                          </div>
                          <div className="text-3xl font-heading font-bold text-foreground mt-1">
                            {gbp(standardMinimum(selected)!)}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            a year · going rate {gbp(selected.standard)}
                            {selected.standardHourly ? ` (${gbpHour(selected.standardHourly)} an hour)` : ""}
                          </div>
                        </div>
                      </div>
                    )}
                    {selected.titles.length > 1 && (
                      <div className="px-5 py-3 border-t border-border text-xs text-muted-foreground">
                        <strong className="text-foreground">Includes:</strong> {selected.titles.join(", ")}
                      </div>
                    )}
                    <div className="px-5 py-4 border-t border-border bg-[#FDF1E3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-sm text-foreground">
                        <strong>Cohby Global can help:</strong> get a shortlist of licensed sponsors
                        hiring for this job.
                      </p>
                      <Button
                        onClick={() => askForShortlist(selected)}
                        className="bg-[#EA7C01] hover:bg-[#D16E00] text-white font-heading font-semibold rounded-lg flex-shrink-0"
                      >
                        Get my shortlist
                      </Button>
                    </div>
                  </div>
                )}

                <p className="mt-4 text-xs text-muted-foreground leading-relaxed">
                  Based on a 37.5-hour week and GOV.UK going rates in force from {RATES_EFFECTIVE}.
                  Different hours, healthcare, education and PhD roles follow other rules, so Cohby
                  Global checks your exact offer.
                </p>
              </div>
            </div>
          </section>

          {/* GRADUATE VISA WINDOW */}
          <section className="py-16 border-b border-border grid lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground tracking-tight">
                Your Graduate visa is the window to find a sponsor
              </h2>
              <p className="text-muted-foreground mt-3 leading-relaxed">
                It lets you work in almost any job without a sponsor, but it cannot be extended. You
                must switch to another visa before it ends, and you can do that without leaving the UK.
              </p>
            </div>
            <div className="lg:col-span-7 space-y-4">
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-sm">
                  <thead className="bg-[#0B1E36] text-white">
                    <tr>
                      <th className="text-left font-heading font-semibold px-4 py-3">You apply for the Graduate visa</th>
                      <th className="text-left font-heading font-semibold px-4 py-3">Bachelor's or master's</th>
                      <th className="text-left font-heading font-semibold px-4 py-3">PhD</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <tr><td className="px-4 py-3">On or before 31 December 2026</td><td className="px-4 py-3">2 years</td><td className="px-4 py-3">3 years</td></tr>
                    <tr><td className="px-4 py-3">On or after 1 January 2027</td><td className="px-4 py-3">18 months</td><td className="px-4 py-3">3 years</td></tr>
                  </tbody>
                </table>
              </div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />Time on the Graduate visa does not count towards settlement.</li>
                <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />If it ends without a switch you must leave, but you can still apply from abroad as a new entrant within 2 years.</li>
              </ul>
              <div className="rounded-xl border-l-4 border-[#EA7C01] bg-[#FDF1E3] p-4 text-sm text-foreground">
                <strong className="text-[#2B618C]">Cohby Global can plan your timeline:</strong> share
                your Graduate visa end date and we map out your job-search and application deadlines,
                so you never run out of time.
              </div>
            </div>
          </section>

          {/* REQUIREMENTS */}
          <section className="py-16 border-b border-border">
            <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground tracking-tight">
              What you need for a Skilled Worker visa
            </h2>
            <p className="text-muted-foreground mt-3">You need all five. Missing any one means the application fails.</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
              {REQUIREMENTS.map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-xl border border-border p-5">
                  <Icon className="w-6 h-6 text-[#EA7C01]" />
                  <div className="font-heading font-semibold text-foreground mt-3">{title}</div>
                  <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{text}</p>
                </div>
              ))}
              <div className="rounded-xl border border-border p-5 bg-muted/40">
                <Users className="w-6 h-6 text-[#2B618C]" />
                <div className="font-heading font-semibold text-foreground mt-3">Savings (sometimes)</div>
                <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                  £1,270 held for 28 days, unless you have been in the UK on a valid visa for 12 months
                  or your employer certifies your maintenance. Most Graduate visa holders are exempt.
                </p>
              </div>
            </div>
          </section>

          {/* WHO PAYS WHAT */}
          <section className="py-16 border-b border-border">
            <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground tracking-tight">Who pays what</h2>
            <p className="text-muted-foreground mt-3 max-w-3xl">
              The employer pays the sponsorship costs and is not allowed to pass them on to you. You
              pay the visa application fee and the health surcharge, unless your employer agrees to
              cover them.
            </p>
            <div className="grid lg:grid-cols-2 gap-6 mt-8">
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-sm">
                  <thead className="bg-[#0B1E36] text-white">
                    <tr>
                      <th className="text-left font-heading font-semibold px-4 py-3">Employer cost</th>
                      <th className="text-left font-heading font-semibold px-4 py-3">Small / charity</th>
                      <th className="text-left font-heading font-semibold px-4 py-3">Medium / large</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <tr><td className="px-4 py-3">Sponsor licence (once)</td><td className="px-4 py-3">£611</td><td className="px-4 py-3">£1,682</td></tr>
                    <tr><td className="px-4 py-3">Certificate of sponsorship</td><td className="px-4 py-3">£525</td><td className="px-4 py-3">£525</td></tr>
                    <tr><td className="px-4 py-3">Immigration Skills Charge, first 12 months</td><td className="px-4 py-3">£480</td><td className="px-4 py-3">£1,320</td></tr>
                    <tr><td className="px-4 py-3">Each extra 6 months</td><td className="px-4 py-3">£240</td><td className="px-4 py-3">£660</td></tr>
                    <tr className="font-semibold"><td className="px-4 py-3">3-year total</td><td className="px-4 py-3">£2,576</td><td className="px-4 py-3">£6,167</td></tr>
                  </tbody>
                </table>
              </div>
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-sm">
                  <thead className="bg-[#0B1E36] text-white">
                    <tr>
                      <th className="text-left font-heading font-semibold px-4 py-3">Your cost (inside the UK)</th>
                      <th className="text-left font-heading font-semibold px-4 py-3">Up to 3 years</th>
                      <th className="text-left font-heading font-semibold px-4 py-3">Over 3 years</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <tr><td className="px-4 py-3">Application fee</td><td className="px-4 py-3">£943</td><td className="px-4 py-3">£1,865</td></tr>
                    <tr><td className="px-4 py-3">Health surcharge (£1,035 a year)</td><td className="px-4 py-3">£3,105</td><td className="px-4 py-3">£5,175</td></tr>
                    <tr className="font-semibold"><td className="px-4 py-3">Total per person</td><td className="px-4 py-3">£4,048</td><td className="px-4 py-3">£7,040</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div className="mt-6 grid md:grid-cols-2 gap-4 text-sm">
              <p className="flex gap-2 text-muted-foreground">
                <ShieldCheck className="w-4 h-4 text-[#EA7C01] mt-0.5 flex-shrink-0" />
                Employers sponsoring Graduate visa holders pay the Immigration Skills Charge in full; the
                exemption only applies to people switching straight from a Student visa.
              </p>
              <p className="flex gap-2 text-muted-foreground">
                <AlertTriangle className="w-4 h-4 text-[#EA7C01] mt-0.5 flex-shrink-0" />
                An employer must never charge you for the licence, the certificate or the Immigration
                Skills Charge.
              </p>
            </div>
          </section>

          {/* VISA LENGTH + SETTLEMENT */}
          <section className="py-16 border-b border-border grid lg:grid-cols-2 gap-10">
            <div>
              <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground tracking-tight flex items-center gap-3">
                <Clock className="w-7 h-7 text-[#EA7C01]" />
                How long the visa lasts
              </h2>
              <p className="text-muted-foreground mt-3">
                It matches the job dates on your certificate of sponsorship plus about 14 days, up to 5
                years per grant.
              </p>
              <dl className="mt-6 divide-y divide-border border-y border-border text-sm">
                {VISA_LENGTH.map(([k, v]) => (
                  <div key={k} className="py-3 grid grid-cols-5 gap-3">
                    <dt className="col-span-2 font-medium text-foreground">{k}</dt>
                    <dd className="col-span-3 text-muted-foreground">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 rounded-xl border-l-4 border-[#EA7C01] bg-[#FDF1E3] p-4 text-sm text-foreground">
                <strong className="text-[#2B618C]">Lost your job? Talk to Cohby Global straight away.</strong>{" "}
                We help you target licensed sponsors and get strong applications out within your 60 days.
              </div>
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground tracking-tight">
                Settlement and family
              </h2>
              <p className="text-muted-foreground mt-3">
                From 27 January 2027, most Skilled Workers need 10 years in the UK before they can apply
                to settle, up from 5.
              </p>
              <dl className="mt-6 divide-y divide-border border-y border-border text-sm">
                <div className="py-3 grid grid-cols-5 gap-3"><dt className="col-span-3 font-medium text-foreground">Most Skilled Workers</dt><dd className="col-span-2 text-muted-foreground">10 years</dd></div>
                <div className="py-3 grid grid-cols-5 gap-3"><dt className="col-span-3 font-medium text-foreground">Paid at least £50,271 a year and the going rate</dt><dd className="col-span-2 text-muted-foreground">5 years</dd></div>
                <div className="py-3 grid grid-cols-5 gap-3"><dt className="col-span-3 font-medium text-foreground">Eligible public service jobs at degree level</dt><dd className="col-span-2 text-muted-foreground">5 years, on £25,000+</dd></div>
              </dl>
              <p className="text-sm text-muted-foreground mt-4 leading-relaxed">
                In a degree-level job, your partner and children under 18 can join you. Each pays the
                visa fee and health surcharge. Settlement applications from 26 March 2027 also need B2
                English in speaking and listening.
              </p>
            </div>
          </section>

          {/* HOW COHBY GLOBAL HELPS + LEAD FORM */}
          <section
            id="uk-sponsor-shortlist"
            className="my-16 rounded-2xl bg-[#0B1E36] text-white p-7 md:p-10 scroll-mt-24"
          >
            <div className="grid lg:grid-cols-12 gap-10">
              <div className="lg:col-span-5">
                <p className="text-[#EA7C01] font-heading font-semibold text-xs uppercase tracking-[0.16em]">
                  How Cohby Global can help you
                </p>
                <h2 className="text-2xl md:text-3xl font-heading font-bold mt-3 tracking-tight">
                  From your first job search to the day your visa is granted
                </h2>
                <ul className="mt-6 space-y-4">
                  {HOW_WE_HELP.map(([title, text]) => (
                    <li key={title} className="flex gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#EA7C01] flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-white/80">
                        <strong className="text-white">{title}:</strong> {text}
                      </span>
                    </li>
                  ))}
                </ul>
                <a
                  href={consultationLink({ topic: "UK Skilled Worker sponsorship" })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex items-center gap-2 rounded-xl border border-white/30 px-5 py-3 text-sm font-heading font-semibold text-white hover:bg-white/10 transition-colors"
                >
                  <CalendarDays className="w-4 h-4 text-[#EA7C01]" aria-hidden="true" />
                  Prefer to talk? Book a free 10-minute call
                </a>
              </div>

              <div className="lg:col-span-7">
                <iframe
                  name="sf_uk_sponsor_frame"
                  title="Sponsor shortlist submission frame"
                  style={{ position: "absolute", left: "-9999px", width: 0, height: 0, border: 0 }}
                />
                <form
                  ref={sfFormRef}
                  action="https://webto.salesforce.com/servlet/servlet.WebToLead?encoding=UTF-8"
                  method="POST"
                  style={{ position: "absolute", left: "-9999px" }}
                >
                  <input type="hidden" name="oid" value={SF_ORG_ID} />
                  <input type="hidden" name="retURL" value="https://www.cohbyglobal.com/uk-skilled-worker-visa" />
                </form>

                <div className="bg-white text-foreground rounded-2xl p-6 md:p-7">
                  {sent ? (
                    <div className="py-6 text-center space-y-3">
                      <CheckCircle2 className="w-10 h-10 text-[#EA7C01] mx-auto" />
                      <h3 className="text-xl font-heading font-bold">Thank you, {firstName.trim()}.</h3>
                      <p className="text-sm text-muted-foreground max-w-md mx-auto">
                        Cohby Global has your details. Our team will be in touch at {email.trim()} to
                        start your sponsor shortlist.
                      </p>
                      <Button
                        asChild
                        size="lg"
                        className="bg-[#EA7C01] hover:bg-[#D16E00] text-white font-heading font-semibold rounded-xl"
                      >
                        <a
                          href={consultationLink({
                            name: `${firstName} ${lastName}`,
                            email,
                            topic: "UK Skilled Worker sponsorship",
                            notes: targetJob ? `Target job: ${targetJob}` : undefined,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <CalendarDays className="mr-2 w-4 h-4" aria-hidden="true" />
                          Book a free 10-minute call now
                        </a>
                      </Button>
                    </div>
                  ) : (
                    <form onSubmit={submitLead} className="space-y-4" noValidate>
                      <div>
                        <h3 className="text-lg font-heading font-bold">Get your sponsor shortlist</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          Tell us about you and the job you want. Cohby Global will contact you.
                        </p>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label htmlFor="uk-first" className="block text-sm font-semibold">First name <span className="text-[#EA7C01]">*</span></label>
                          <input id="uk-first" autoComplete="given-name" maxLength={40} value={firstName} onChange={(e) => setFirstName(e.target.value)} className={inputClass} />
                        </div>
                        <div className="space-y-1.5">
                          <label htmlFor="uk-last" className="block text-sm font-semibold">Last name <span className="text-[#EA7C01]">*</span></label>
                          <input id="uk-last" autoComplete="family-name" maxLength={80} value={lastName} onChange={(e) => setLastName(e.target.value)} className={inputClass} />
                        </div>
                        <div className="space-y-1.5">
                          <label htmlFor="uk-email" className="block text-sm font-semibold">Email <span className="text-[#EA7C01]">*</span></label>
                          <input id="uk-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
                        </div>
                        <div className="space-y-1.5">
                          <label htmlFor="uk-phone" className="block text-sm font-semibold">Phone / WhatsApp <span className="text-[#EA7C01]">*</span></label>
                          <input id="uk-phone" type="tel" autoComplete="tel" placeholder="+44 7700 900000" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
                        </div>
                        <div className="space-y-1.5">
                          <label htmlFor="uk-status" className="block text-sm font-semibold">Current visa status <span className="text-[#EA7C01]">*</span></label>
                          <select id="uk-status" value={visaStatus} onChange={(e) => setVisaStatus(e.target.value)} className={inputClass}>
                            <option value="" disabled>Select one</option>
                            {VISA_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <label htmlFor="uk-visa-end" className="block text-sm font-semibold">Visa end date (month)</label>
                          <input id="uk-visa-end" type="month" value={visaEnd} onChange={(e) => setVisaEnd(e.target.value)} className={inputClass} />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <label htmlFor="uk-job" className="block text-sm font-semibold">Job you are targeting</label>
                        <input id="uk-job" maxLength={150} placeholder="For example: Software developer" value={targetJob} onChange={(e) => setTargetJob(e.target.value)} className={inputClass} />
                      </div>
                      <div className="space-y-1.5">
                        <label htmlFor="uk-message" className="block text-sm font-semibold">Anything else we should know?</label>
                        <textarea id="uk-message" rows={3} maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} className={inputClass} />
                      </div>
                      {formError && <p role="alert" className="text-sm font-medium text-destructive">{formError}</p>}
                      <Button type="submit" size="lg" className="w-full bg-[#EA7C01] hover:bg-[#D16E00] text-white font-heading font-semibold rounded-xl">
                        Send to Cohby Global
                        <ArrowRight className="ml-2 w-4 h-4" />
                      </Button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* QUICK REFERENCE */}
          <section className="pb-16">
            <h2 className="text-xs font-heading font-semibold uppercase tracking-widest text-muted-foreground">
              Official sources
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 mt-4 border-t border-border">
              {QUICK_LINKS.map(([label, href]) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 border-b border-border text-sm text-[#2B618C] hover:text-[#EA7C01] flex items-center justify-between gap-2"
                >
                  GOV.UK: {label}
                  <ArrowRight className="w-3.5 h-3.5 flex-shrink-0" />
                </a>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-6 leading-relaxed max-w-4xl">
              Figures checked against GOV.UK in December 2026; fees and rules change often. This page is
              general information, not immigration advice. Cohby Global provides job-search and career
              support; for advice on your own visa application, speak to a regulated immigration
              adviser.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default UkSkilledWorker;
