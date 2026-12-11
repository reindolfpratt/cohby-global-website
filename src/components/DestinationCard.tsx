import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

interface DestinationCardProps {
  country: string;
  description: string;
  imageUrl: string;
  link: string;
  highlight?: string;
  featured?: boolean;
}

const DestinationCard = ({
  country,
  description,
  imageUrl,
  link,
  highlight,
  featured = false,
}: DestinationCardProps) => {
  return (
    <Link
      to={link}
      className="group block h-full rounded-2xl overflow-hidden border border-border bg-card hover:border-primary/50 transition-all duration-300 hover:shadow-custom-lg"
    >
      <div
        className={`relative overflow-hidden ${
          featured ? "h-64 md:h-72" : "h-56"
        }`}
      >
        <img
          src={imageUrl}
          alt={`Study in ${country}`}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E36]/85 via-[#0B1E36]/25 to-transparent" />

        {highlight && (
          <span className="absolute top-4 left-5 text-xs font-heading font-semibold uppercase tracking-[0.14em] text-[#EDB678] drop-shadow-[0_2px_6px_rgba(11,30,54,0.85)]">
            {highlight}
          </span>
        )}

        <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
          <h3 className="text-2xl md:text-3xl font-heading font-bold text-white tracking-tight">
            {country}
          </h3>
          <span className="h-9 w-9 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center text-white group-hover:bg-secondary group-hover:border-secondary transition-colors duration-300 flex-shrink-0">
            <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>

      <div className="p-6 flex flex-col justify-between gap-4">
        <p className="text-sm md:text-base text-muted-foreground leading-relaxed line-clamp-2">
          {description}
        </p>
        <span className="inline-flex items-center gap-1.5 text-sm text-secondary-dark font-heading font-semibold group-hover:text-primary transition-colors">
          Explore {country}
          <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
};

export default DestinationCard;
