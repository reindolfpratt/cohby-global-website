import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import logo from "@/assets/cohby-logo.png";

interface NavbarProps {
  onOpenForm: () => void;
}

const Navbar = ({ onOpenForm }: NavbarProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Move to Canada", href: "/move-to-canada" },
    { name: "What We Do", href: "/what-we-do" },
    { name: "Programs", href: "/programs" },
    { name: "UK Sponsorship", href: "/uk-skilled-worker-visa" },
    { name: "About Us", href: "/about-us" },
    { name: "Give Us Feedback", href: "/give-us-feedback" },
    { name: "Contact", href: "/contact-us" },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border shadow-custom-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group flex-shrink-0">
            <img 
              src={logo} 
              alt="Cohby Global Logo" 
              className="h-16 w-auto transition-transform duration-300 group-hover:scale-105"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-0.5 xl:space-x-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                className="px-2 xl:px-3.5 py-2 text-sm xl:text-base whitespace-nowrap text-foreground font-medium hover:text-primary transition-colors duration-200 relative group"
              >
                {link.name}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-secondary group-hover:w-full transition-all duration-300" />
              </Link>
            ))}
            <Button 
              onClick={onOpenForm}
              className="ml-2 xl:ml-4 whitespace-nowrap bg-[#EA7C01] hover:bg-[#D16E00] hover:shadow-custom-glow transition-all duration-300 font-heading font-semibold"
            >
              Register Now
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label="Toggle menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="lg:hidden py-4 animate-fade-in">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                onClick={() => setIsOpen(false)}
                className="block px-4 py-3 text-foreground font-medium hover:bg-muted rounded-lg transition-colors"
              >
                {link.name}
              </Link>
            ))}
            <div className="px-4 pt-3">
              <Button 
                onClick={() => {
                  onOpenForm();
                  setIsOpen(false);
                }}
                className="w-full bg-[#EA7C01] hover:bg-[#D16E00] font-heading font-semibold"
              >
                Register Now
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
