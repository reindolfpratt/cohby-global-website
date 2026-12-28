import { Plus } from "lucide-react";

/** Questions and answers. The answers are in the page even while closed, so search engines can read them. */
const Faqs = ({ items }: { items: [string, string][] }) => (
  <div className="divide-y divide-border border-y border-border">
    {items.map(([question, answer], i) => (
      <details key={question} open={i === 0} className="group">
        <summary className="flex items-center justify-between gap-4 py-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <h3 className="font-heading font-semibold text-foreground text-base md:text-lg">{question}</h3>
          <Plus
            aria-hidden="true"
            className="w-5 h-5 flex-shrink-0 text-primary transition-transform duration-200 ease-out group-open:rotate-45 motion-reduce:transition-none"
          />
        </summary>
        <p className="pb-5 pr-9 text-foreground/80 leading-relaxed max-w-[68ch]">{answer}</p>
      </details>
    ))}
  </div>
);

export default Faqs;
