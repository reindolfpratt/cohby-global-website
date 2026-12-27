import type { ReactNode } from "react";
import Picture3D from "@/components/Picture3D";

interface PageHeroProps {
  title: ReactNode;
  lead?: ReactNode;
  eyebrow?: string;
  picture: { src: string; width: number; height: number };
  /** Buttons under the text. */
  actions?: ReactNode;
  /** Full-width row at the bottom, for example key figures. */
  children?: ReactNode;
}

/** The navy top section shared by every page except the home page. */
const PageHero = ({ title, lead, eyebrow, picture, actions, children }: PageHeroProps) => (
  <section className="relative overflow-hidden text-white pt-24 pb-12 lg:pt-28 lg:pb-12 bg-[radial-gradient(80%_120%_at_78%_45%,#24507F_0%,#16365F_42%,#0B1E36_100%)]">
    <div className="container mx-auto px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-12 gap-4 lg:gap-10 items-center">
          <div className="lg:col-span-7">
            {eyebrow && (
              <p className="text-[#FFA94D] font-heading font-semibold text-xs uppercase tracking-[0.16em] mb-4">
                {eyebrow}
              </p>
            )}
            <h1 className="text-4xl sm:text-5xl xl:text-6xl font-heading font-bold tracking-tight leading-[1.1] text-balance">
              {title}
            </h1>
            {lead && (
              <p className="mt-5 text-base md:text-lg text-white/80 leading-relaxed max-w-2xl">
                {lead}
              </p>
            )}
            {actions && <div className="mt-7 flex flex-wrap gap-3">{actions}</div>}
          </div>
          <div className="lg:col-span-5 order-first lg:order-none">
            <Picture3D
              {...picture}
              eager
              className="mx-auto w-auto max-w-full h-52 sm:h-64 lg:h-[21rem]"
            />
          </div>
        </div>
        {children}
      </div>
    </div>
  </section>
);

export default PageHero;
