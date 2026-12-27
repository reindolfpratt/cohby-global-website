import { Button } from "@/components/ui/button";

interface PageCtaProps {
  title: string;
  text: string;
  button: string;
  onClick: () => void;
}

/** The closing panel shared by every page except the home page. */
const PageCta = ({ title, text, button, onClick }: PageCtaProps) => (
  <div className="rounded-2xl px-6 py-12 md:p-12 text-center text-white bg-[radial-gradient(90%_140%_at_50%_0%,#24507F_0%,#16365F_45%,#0B1E36_100%)]">
    <h3 className="text-2xl md:text-3xl font-heading font-bold mb-4 text-balance">{title}</h3>
    <p className="text-white/80 md:text-lg mb-8 max-w-2xl mx-auto leading-relaxed">{text}</p>
    <Button
      onClick={onClick}
      size="lg"
      className="bg-[#EA7C01] hover:bg-[#D16E00] text-white hover:shadow-custom-glow active:scale-[0.97] transition-all duration-200 font-heading font-bold text-base md:text-lg px-10 py-6 rounded-xl"
    >
      {button}
    </Button>
  </div>
);

export default PageCta;
