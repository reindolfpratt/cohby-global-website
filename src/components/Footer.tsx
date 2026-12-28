import { Mail, Phone, MapPin, Facebook, Instagram, Linkedin } from "lucide-react";
import { Link } from "react-router-dom";
import { CANADA_HUB, CANADA_ROUTES } from "@/data/canadaRoutes";
import logo from "@/assets/cohby-logo.png";

const STUDY_PAGES = [
  ["USA", "/study-in-usa"],
  ["United Kingdom", "/study-in-uk"],
  ["Austria", "/study-in-austria"],
  ["Denmark", "/study-in-denmark"],
  ["Canada", "/study-in-canada"],
  ["Finland", "/study-in-finland"],
];

const Footer = () => {
  return (
    <footer className="bg-[#0B1E36] text-white border-t border-white/10">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="inline-block bg-white rounded-xl px-3.5 py-2 mb-4 shadow-custom-sm">
              <img src={logo} alt="Cohby Global" className="h-14 w-auto" />
            </div>
            <p className="text-primary-foreground/80 text-sm leading-relaxed">
              Your trusted partner in achieving global education excellence. Transforming academic dreams into reality since inception.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading font-bold text-lg mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/" className="text-primary-foreground/80 hover:text-secondary transition-colors">Home</a></li>
              <li><a href="/#destinations" className="text-primary-foreground/80 hover:text-secondary transition-colors">Study Destinations</a></li>
              <li><a href="/programs" className="text-primary-foreground/80 hover:text-secondary transition-colors">Programs</a></li>
              <li><Link to="/uk-skilled-worker-visa" className="text-primary-foreground/80 hover:text-secondary transition-colors">UK Skilled Worker Visa</Link></li>
              <li><a href="/about-us" className="text-primary-foreground/80 hover:text-secondary transition-colors">About Us</a></li>
              <li><Link to="/give-us-feedback" className="text-primary-foreground/80 hover:text-secondary transition-colors">Give Us Feedback</Link></li>
              <li><Link to="/terms-of-service" className="text-primary-foreground/80 hover:text-secondary transition-colors">Terms of Service</Link></li>
              <li><Link to="/privacy-policy" className="text-primary-foreground/80 hover:text-secondary transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Move to Canada */}
          <div>
            <h4 className="font-heading font-bold text-lg mb-4">Move to Canada</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to={CANADA_HUB.path} className="text-primary-foreground/80 hover:text-secondary transition-colors">Compare all routes</Link></li>
              {CANADA_ROUTES.map((route) => (
                <li key={route.path}>
                  <Link to={route.path} className="text-primary-foreground/80 hover:text-secondary transition-colors">{route.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Study Destinations */}
          <div>
            <h4 className="font-heading font-bold text-lg mb-4">Study Destinations</h4>
            <ul className="space-y-2 text-sm">
              {STUDY_PAGES.map(([name, path]) => (
                <li key={path}>
                  <Link to={path} className="text-primary-foreground/80 hover:text-secondary transition-colors">{name}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-heading font-bold text-lg mb-4">Contact Us</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start space-x-2">
                <Mail className="w-4 h-4 mt-0.5 flex-shrink-0 text-secondary" />
                <span className="text-primary-foreground/80">info@cohbyglobal.com</span>
              </li>
              <li className="flex items-start space-x-2">
                <Phone className="w-4 h-4 mt-0.5 flex-shrink-0 text-secondary" />
                <span className="text-primary-foreground/80">+1 343 883 2087</span>
              </li>
              <li className="flex items-start space-x-2">
                <Phone className="w-4 h-4 mt-0.5 flex-shrink-0 text-secondary" />
                <span className="text-primary-foreground/80">+44 7700183557</span>
              </li>
              <li className="flex items-start space-x-2">
                <Phone className="w-4 h-4 mt-0.5 flex-shrink-0 text-secondary" />
                <span className="text-primary-foreground/80">+233 247 049 460</span>
              </li>
              <li className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-secondary" />
                <span className="text-primary-foreground/80">Global Education Hub</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Social Media & Copyright */}
        <div className="pt-8 border-t border-primary-foreground/20">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <p className="text-sm text-primary-foreground/70 mb-4 md:mb-0">
              © {new Date().getFullYear()} Cohby Global. All rights reserved.
            </p>
            <div className="flex space-x-4">
              <a
                href="https://www.facebook.com/profile.php?id=100071205317842"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-foreground/70 hover:text-secondary transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="https://www.instagram.com/cohby_global/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-foreground/70 hover:text-secondary transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="https://www.linkedin.com/company/cohby-global/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-foreground/70 hover:text-secondary transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
