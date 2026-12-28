import { Link } from "react-router-dom";
import CanadaPageShell from "@/components/canada/CanadaPageShell";
import Faqs from "@/components/canada/Faqs";
import { CANADA_HUB, CANADA_ROUTES } from "@/data/canadaRoutes";

const H2 = "text-2xl md:text-3xl font-heading font-bold text-foreground tracking-tight text-balance";

const START_HERE = [
  ["Pass the English test", "Canada asks for IELTS General Training, PTE Core or CELPIP-General. People from the UK need it too."],
  ["Get your education compared", "A service such as WES checks your certificates against Canada's system."],
  ["Prove your work", "Ask each employer for a letter with your duties, hours, pay and dates, and keep your payslips."],
  ["Build steady savings", "Canada looks at 6 months of statements, and the money must be your own."],
];

const groups = [
  { title: "With a job offer", text: "An approved employer in Canada hires you first.", match: ["/rural-community-immigration-program", "/atlantic-immigration-program", "/provincial-nominee-program"] },
  { title: "Without a job offer", text: "You apply on your own work, language, age or studies.", match: ["/canada-healthcare-and-trades", "/canada-for-french-speakers", "/study-to-stay-in-canada", "/canada-working-holiday-uk"] },
  { title: "By profession", text: "Jobs that need a Canadian licence as well as a route.", match: ["/nurses-moving-to-canada", "/teachers-moving-to-canada"] },
];

/** The main Canada page: every route side by side. */
const MoveToCanada = () => (
  <CanadaPageShell
    path={CANADA_HUB.path}
    heading={CANADA_HUB.heading}
    lead={CANADA_HUB.lead}
    picture={CANADA_HUB.picture}
    figures={[
      { value: "380,000", label: "new permanent residents a year" },
      { value: "95,000", label: "places through provinces in 2027" },
      { value: "CAD 3,815", label: "lowest savings to show for a worker route" },
      { value: "18 to 35", label: "age for the UK working holiday" },
    ]}
    checker="rcip"
    ctaTitle="Not sure which route is yours?"
  >
    <div className="pt-4 pb-16 space-y-16">
      <section>
        <h2 className={H2}>Which route could be yours?</h2>
        <p className="mt-3 text-foreground/80 md:text-lg leading-relaxed max-w-[68ch]">
          Start with one question: do you have a job offer in Canada, or could you get one? Then open the page that fits.
        </p>
        <div className="mt-9 space-y-11">
          {groups.map((group) => (
            <div key={group.title} className="grid lg:grid-cols-[15rem_minmax(0,1fr)] gap-x-12 gap-y-4">
              <div>
                <h3 className="text-xl font-heading font-semibold text-foreground">{group.title}</h3>
                <p className="mt-1 text-foreground/75 leading-relaxed">{group.text}</p>
              </div>
              <ul className="divide-y divide-border border-y border-border">
                {group.match.map((path) => {
                  const route = CANADA_ROUTES.find((entry) => entry.path === path)!;
                  return (
                    <li key={path}>
                      <Link
                        to={path}
                        className="group grid sm:grid-cols-[minmax(0,1fr)_11rem] gap-x-8 gap-y-2 py-5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <span>
                          <span className="block font-heading font-semibold text-lg text-primary underline underline-offset-4 decoration-primary/30 group-hover:decoration-primary transition-colors duration-150">
                            {route.name}
                          </span>
                          <span className="block mt-1 text-foreground/80 leading-relaxed">{route.summary}</span>
                        </span>
                        <span className="text-sm sm:pt-1">
                          <span className="block text-foreground/70">Savings to show</span>
                          <span className="block font-heading font-semibold text-foreground">{route.savings}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-[#0F2A4A] text-white p-6 md:p-10">
        <h2 className="text-2xl md:text-3xl font-heading font-bold tracking-tight text-balance">
          What to start now, whichever route you choose
        </h2>
        <ol className="mt-7 grid sm:grid-cols-2 gap-x-12 gap-y-7">
          {START_HERE.map(([title, text]) => (
            <li key={title}>
              <h3 className="font-heading font-semibold text-lg">{title}</h3>
              <p className="mt-1 text-white/80 leading-relaxed">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid lg:grid-cols-[15rem_minmax(0,1fr)] gap-x-12 gap-y-5">
        <h2 className={H2}>Questions people ask</h2>
        <Faqs items={CANADA_HUB.faqs} />
      </section>
    </div>
  </CanadaPageShell>
);

export default MoveToCanada;
