import { Button } from "@/components/ui/button";
import { consultationLink } from "@/data/booking";
import { track } from "@/lib/analytics";

interface HowWeHelpProps {
  items: [string, string][];
  /** Page the click came from. */
  source: string;
}

/** What Cohby Global does for the customer, with the free call as the next step. */
const HowWeHelp = ({ items, source }: HowWeHelpProps) => (
  <div className="rounded-2xl bg-[#0F2A4A] text-white p-6 md:p-10">
    <h2 className="text-2xl md:text-3xl font-heading font-bold tracking-tight text-balance">How Cohby Global helps you</h2>
    <ul className="mt-7 grid sm:grid-cols-2 gap-x-12 gap-y-7">
      {items.map(([title, text]) => (
        <li key={title}>
          <h3 className="font-heading font-semibold text-lg">{title}</h3>
          <p className="mt-1 text-white/80 leading-relaxed">{text}</p>
        </li>
      ))}
    </ul>
    <Button
      asChild
      size="lg"
      className="mt-9 bg-[#EA7C01] hover:bg-[#D16E00] text-white font-heading font-bold rounded-xl px-6 active:scale-[0.97] transition-[background-color,transform] duration-150"
    >
      <a
        href={consultationLink({ topic: "Canada 2027 pathways" })}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track({ name: "consultation_click", source })}
      >
        Book a free 10-minute call
      </a>
    </Button>
  </div>
);

export default HowWeHelp;
