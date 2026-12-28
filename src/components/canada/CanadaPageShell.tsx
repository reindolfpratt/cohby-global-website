import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import CanadaEligibilityChecker from "@/components/CanadaEligibilityChecker";
import Footer from "@/components/Footer";
import FormDialog from "@/components/FormDialog";
import Navbar from "@/components/Navbar";
import PageCta from "@/components/PageCta";
import PageHero from "@/components/PageHero";
import { Button } from "@/components/ui/button";
import { consultationLink } from "@/data/booking";
import type { PathwayId } from "@/data/canadaEligibility";
import { CANADA_CHECKED, CANADA_HUB } from "@/data/canadaRoutes";
import { track } from "@/lib/analytics";
import { CANADA_PICTURES } from "./pictures";

interface CanadaPageShellProps {
  path: string;
  /** Name in the breadcrumb. Leave out on the main Canada page. */
  name?: string;
  heading: string;
  lead: string;
  picture: keyof typeof CANADA_PICTURES;
  figures: { value: string; label: string }[];
  checker: PathwayId;
  ctaTitle: string;
  children: ReactNode;
}

/** Top, breadcrumb, eligibility checker and closing panel shared by every Canada page. */
const CanadaPageShell = ({
  path, name, heading, lead, picture, figures, checker, ctaTitle, children,
}: CanadaPageShellProps) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [checkerOpen, setCheckerOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Navbar onOpenForm={() => setIsFormOpen(true)} />
      <FormDialog open={isFormOpen} onOpenChange={setIsFormOpen} />

      <PageHero
        eyebrow={`Checked ${CANADA_CHECKED}`}
        title={heading}
        lead={lead}
        picture={CANADA_PICTURES[picture]}
        actions={
          <>
            <Button
              onClick={() => setCheckerOpen(true)}
              size="lg"
              className="bg-[#EA7C01] hover:bg-[#D16E00] text-white font-heading font-bold rounded-xl px-6 active:scale-[0.97] transition-[background-color,transform] duration-150"
            >
              Check if I qualify
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="bg-transparent border-white/30 text-white hover:bg-white/10 hover:text-white rounded-xl font-heading font-medium active:scale-[0.97] transition-[background-color,transform] duration-150"
            >
              <a
                href={consultationLink({ topic: "Canada 2027 pathways" })}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track({ name: "consultation_click", source: path })}
              >
                Book a free 10-minute call
              </a>
            </Button>
          </>
        }
      >
        <dl className="grid grid-cols-2 lg:grid-cols-4 mt-8 border-t border-white/15">
          {figures.map((figure, i) => (
            <div
              key={figure.label}
              className={`flex flex-col-reverse justify-end py-6 pr-4 ${i % 2 === 1 ? "pl-4 border-l border-white/15" : ""} ${
                i >= 2 ? "border-t lg:border-t-0 lg:pl-4 lg:border-l border-white/15" : ""
              }`}
            >
              <dt className="text-xs sm:text-sm text-white/75 mt-1">{figure.label}</dt>
              <dd className="text-xl sm:text-3xl font-heading font-bold">{figure.value}</dd>
            </div>
          ))}
        </dl>
      </PageHero>

      <main className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <nav aria-label="Breadcrumb" className="py-5 text-sm text-foreground/75">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <li><Link to="/" className="hover:text-primary underline-offset-4 hover:underline">Home</Link></li>
              <li aria-hidden="true">/</li>
              {name ? (
                <>
                  <li>
                    <Link to={CANADA_HUB.path} className="hover:text-primary underline-offset-4 hover:underline">
                      Move to Canada
                    </Link>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li aria-current="page" className="text-foreground font-medium">{name}</li>
                </>
              ) : (
                <li aria-current="page" className="text-foreground font-medium">Move to Canada</li>
              )}
            </ol>
          </nav>

          {children}

          <div className="pb-16">
            <PageCta
              title={ctaTitle}
              text="Answer a few plain questions. You will see which routes fit you and what to prepare first. It is free."
              button="Check if I qualify"
              onClick={() => setCheckerOpen(true)}
            />
            <p className="mt-6 text-sm text-foreground/75 leading-relaxed max-w-3xl">
              This page is general information, checked in {CANADA_CHECKED}. Canada can change its rules and fees at any
              time and decides every application. No one can promise you a job, a visa or permanent residence.
            </p>
          </div>
        </div>
      </main>

      <CanadaEligibilityChecker open={checkerOpen} onOpenChange={setCheckerOpen} initialPathwayId={checker} />
      <Footer />
    </div>
  );
};

export default CanadaPageShell;
