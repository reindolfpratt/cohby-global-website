import { AlertTriangle, Check } from "lucide-react";
import { Link } from "react-router-dom";
import CanadaPageShell from "@/components/canada/CanadaPageShell";
import FactTable from "@/components/canada/FactTable";
import Faqs from "@/components/canada/Faqs";
import { CANADA_ROUTES, type CanadaRoute } from "@/data/canadaRoutes";

const SECTIONS = [
  ["who", "Who it suits"],
  ["need", "What you need"],
  ["steps", "Steps"],
  ["documents", "Documents and costs"],
  ["watch", "Before you start"],
  ["questions", "Questions"],
] as const;

const STUDY_PAGE = {
  path: "/study-in-canada",
  name: "Study in Canada with Cohby Global",
  summary: "Courses, partner universities and how we help you apply.",
};

const H2 = "text-2xl md:text-3xl font-heading font-bold text-foreground tracking-tight text-balance";
const SECTION = "scroll-mt-28";

/** One Canada route or job, drawn from canadaRoutes.ts. */
const CanadaRoutePage = ({ route }: { route: CanadaRoute }) => (
  <CanadaPageShell
    path={route.path}
    name={route.name}
    heading={route.heading}
    lead={route.lead}
    picture={route.picture}
    figures={route.figures}
    checker={route.checker}
    ctaTitle="See if this route fits you"
  >
    <div className="grid lg:grid-cols-[13rem_minmax(0,1fr)] gap-x-14 pt-4 pb-16">
      <nav aria-label="On this page" className="hidden lg:block">
        <ul className="sticky top-28 space-y-1 border-l border-border text-sm">
          {SECTIONS.map(([id, label]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="block -ml-px border-l border-transparent hover:border-primary pl-4 py-1.5 text-foreground/75 hover:text-primary transition-colors duration-150"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-14 md:space-y-16 min-w-0">
        <section id="who" className={SECTION}>
          <h2 className={H2}>How it works and who it suits</h2>
          <div className="mt-4 space-y-4 text-foreground/80 md:text-lg leading-relaxed max-w-[68ch]">
            {route.about.map((text) => <p key={text}>{text}</p>)}
          </div>
          <div className="mt-7 grid md:grid-cols-[1.25fr_1fr] gap-6 md:gap-10">
            <div>
              <h3 className="font-heading font-semibold text-foreground text-lg">A good fit for</h3>
              <ul className="mt-3 space-y-2.5">
                {route.fits.map((fit) => (
                  <li key={fit} className="flex gap-3 text-foreground/85 leading-relaxed">
                    <Check aria-hidden="true" className="w-5 h-5 mt-0.5 flex-shrink-0 text-primary" />
                    {fit}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-muted/60 p-5 self-start">
              <h3 className="font-heading font-semibold text-foreground text-lg">When to look elsewhere</h3>
              <p className="mt-2 text-foreground/80 leading-relaxed">{route.notFor}</p>
            </div>
          </div>
        </section>

        <section id="need" className={SECTION}>
          <h2 className={H2}>What you need</h2>
          <dl className="mt-5 grid sm:grid-cols-2 gap-x-10 gap-y-6">
            {route.needs.map(([title, text]) => (
              <div key={title}>
                <dt className="font-heading font-semibold text-foreground">{title}</dt>
                <dd className="mt-1 text-foreground/80 leading-relaxed">{text}</dd>
              </div>
            ))}
          </dl>
          {route.tables.length > 0 && (
            <div className="mt-10 space-y-10">
              {route.tables.map((table) => <FactTable key={table.title} table={table} />)}
            </div>
          )}
        </section>

        <section id="steps" className={SECTION}>
          <h2 className={H2}>Your steps, in order</h2>
          <ol className="mt-6">
            {route.steps.map(([title, text], i) => (
              <li key={title} className="relative flex gap-5 pb-7 last:pb-0">
                {i < route.steps.length - 1 && (
                  <span aria-hidden="true" className="absolute left-[1.0625rem] top-9 bottom-0 w-px bg-border" />
                )}
                <span
                  aria-hidden="true"
                  className="flex-shrink-0 w-9 h-9 rounded-full bg-[#16365F] text-white font-heading font-semibold text-sm flex items-center justify-center"
                >
                  {i + 1}
                </span>
                <div className="pt-1">
                  <h3 className="font-heading font-semibold text-foreground text-lg leading-snug">{title}</h3>
                  <p className="mt-1 text-foreground/80 leading-relaxed max-w-[62ch]">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="documents" className={SECTION}>
          <h2 className={H2}>Documents and costs</h2>
          <div className="mt-6 grid md:grid-cols-[1.15fr_1fr] gap-8 md:gap-10 items-start">
            <div>
              <h3 className="font-heading font-semibold text-foreground text-lg">What to gather</h3>
              <ul className="mt-3 list-disc pl-5 space-y-2 marker:text-primary text-foreground/80 leading-relaxed">
                {route.documents.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
            <div className="rounded-xl bg-[#0F2A4A] text-white p-6">
              <h3 className="font-heading font-semibold text-lg">What it costs</h3>
              <dl className="mt-3 divide-y divide-white/15">
                {route.costs.map(([item, amount]) => (
                  <div key={item} className="py-3">
                    <dt className="text-sm text-white/80">{item}</dt>
                    <dd className="font-heading font-semibold mt-0.5">{amount}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-sm text-white/80 leading-relaxed">{route.costNote}</p>
            </div>
          </div>
        </section>

        <section id="watch" className={SECTION}>
          <h2 className={H2}>Know this before you start</h2>
          <ul className="mt-5 rounded-xl bg-[#FFF6EA] divide-y divide-[#F3DDBF] px-5 md:px-6">
            {route.watch.map(([title, text]) => (
              <li key={title} className="flex gap-4 py-5">
                <AlertTriangle aria-hidden="true" className="w-5 h-5 mt-0.5 flex-shrink-0 text-[#B45309]" />
                <div>
                  <h3 className="font-heading font-semibold text-[#3B2A14]">{title}</h3>
                  <p className="mt-1 text-[#5C4424] leading-relaxed max-w-[62ch]">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="questions" className={SECTION}>
          <h2 className={`${H2} mb-5`}>Questions people ask</h2>
          <Faqs items={route.faqs} />
        </section>

        <div className="grid md:grid-cols-2 gap-10">
          <section>
            <h2 className="text-xl font-heading font-semibold text-foreground">Other routes to compare</h2>
            <ul className="mt-3 space-y-4">
              {route.related.map((path) => {
                const other = CANADA_ROUTES.find((entry) => entry.path === path) ?? STUDY_PAGE;
                return (
                  <li key={path}>
                    <Link to={path} className="font-heading font-semibold text-primary underline underline-offset-4 decoration-primary/40 hover:decoration-primary">
                      {other.name}
                    </Link>
                    <p className="text-foreground/80 text-sm mt-1 leading-relaxed">{other.summary}</p>
                  </li>
                );
              })}
            </ul>
          </section>
          <section>
            <h2 className="text-xl font-heading font-semibold text-foreground">Official pages</h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              {route.sources.map(([label, url]) => (
                <li key={url}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground/80 hover:text-primary underline underline-offset-4 decoration-border hover:decoration-primary"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  </CanadaPageShell>
);

export default CanadaRoutePage;
