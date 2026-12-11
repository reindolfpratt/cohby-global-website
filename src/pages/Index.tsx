import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import CanadaPathwaysSpotlight from "@/components/CanadaPathwaysSpotlight";
import DestinationCard from "@/components/DestinationCard";
import Footer from "@/components/Footer";
import FormDialog from "@/components/FormDialog";
import { Button } from "@/components/ui/button";

const DESTINATIONS = [
  {
    country: "Canada",
    highlight: "2027 Pathways Spotlight",
    description:
      "With over 20 partner universities plus 2027 RCIP, Atlantic, and provincial pathways, we guide your Canadian plan end to end.",
    imageUrl:
      "https://images.unsplash.com/photo-1503614472-8c93d56e92ce?w=800&q=80",
    link: "/study-in-canada",
  },
  {
    country: "United Kingdom",
    highlight: "Top Partner Network",
    description:
      "Let us assist you with your desired university in England, Scotland, Wales, and Northern Ireland.",
    imageUrl:
      "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&q=80",
    link: "/study-in-uk",
  },
  {
    country: "USA",
    highlight: "17 States Covered",
    description:
      "We work with accredited universities across 17 states for undergraduate and postgraduate admissions.",
    imageUrl:
      "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800&q=80",
    link: "/study-in-usa",
  },
  {
    country: "Austria",
    description:
      "Pursue world-class European higher education and rich cultural exploration in Vienna and beyond.",
    imageUrl:
      "https://images.unsplash.com/photo-1516550893923-42d28e5677af?w=800&q=80",
    link: "/study-in-austria",
  },
  {
    country: "Denmark",
    description:
      "Your gateway to Nordic academic innovation, practical learning, and international careers.",
    imageUrl:
      "https://images.unsplash.com/photo-1513622470522-26c3c8a854bc?w=800&q=80",
    link: "/study-in-denmark",
  },
  {
    country: "Finland",
    description:
      "Home to globally respected research universities and student-friendly cities built for future leaders.",
    imageUrl:
      "https://images.unsplash.com/photo-1538332576228-eb5b4c4de6f5?w=800&q=80",
    link: "/study-in-finland",
  },
];

const COURSES = [
  {
    category: "Business",
    title: "Business Administration and Management",
    focus: "Management, finance, marketing & leadership",
    imageUrl:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400&q=80",
    link: "/programs#business-administration",
  },
  {
    category: "Healthcare",
    title: "Nursing & Midwifery",
    focus: "High-demand global clinical & provincial PR routes",
    imageUrl:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400&q=80",
    link: "/programs#nursing-midwifery",
  },
  {
    category: "Care & Policy",
    title: "Health and Social Care",
    focus: "Community health, support work & public care",
    imageUrl:
      "https://images.unsplash.com/photo-1559757175-5700dde675bc?w=400&q=80",
    link: "/programs#health-social-care",
  },
  {
    category: "Technology",
    title: "Software Development, AI & Machine Learning",
    focus: "Full-stack engineering, applied AI & data science",
    imageUrl:
      "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400&q=80",
    link: "/programs#software-ai-ml",
  },
  {
    category: "Operations",
    title: "Business Events Management and Project Management",
    focus: "Global operations, delivery & enterprise events",
    imageUrl:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=80",
    link: "/programs#events-project-management",
  },
  {
    category: "Law & Society",
    title: "Business Law, Paralegal, Law, Psychology and Police Studies",
    focus: "Legal practice, counselling & criminal justice",
    imageUrl:
      "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400&q=80",
    link: "/programs#law-psychology-police",
  },
  {
    category: "Built Environment",
    title: "Architecture, Building Technician and Engineers",
    focus: "Structural design, construction & urban planning",
    imageUrl:
      "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=400&q=80",
    link: "/programs#architecture-engineering",
  },
];

const Index = () => {
  const prefersReducedMotion = useReducedMotion();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [hoveredCourse, setHoveredCourse] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <Navbar onOpenForm={() => setIsFormOpen(true)} />
      <Hero onOpenForm={() => setIsFormOpen(true)} />
      <FormDialog open={isFormOpen} onOpenChange={setIsFormOpen} />

      {/* Flagship Hot Package: Moving to Canada from Ghana (2027 Pathways) */}
      <CanadaPathwaysSpotlight onOpenForm={() => setIsFormOpen(true)} />

      {/* Study Destinations Section */}
      <section
        id="destinations"
        className="py-20 md:py-28 bg-muted/40 border-b border-border"
      >
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            {/* Editorial Section Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
              <div>
                <p className="text-xs font-heading font-semibold uppercase tracking-widest text-primary mb-3">
                  Global Network
                </p>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold text-foreground tracking-tight">
                  Study <span className="text-primary">Destinations</span>
                </h2>
              </div>
              <p className="text-base text-muted-foreground max-w-md md:text-right leading-relaxed">
                Choose from our vetted network of partner universities across
                North America and Europe.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {DESTINATIONS.map((destination, index) => (
                <motion.div
                  key={destination.country}
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, y: 20 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <DestinationCard {...destination} />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Programs — Clean Full-Width Editorial Kinetic Rows */}
      <section id="courses" className="py-20 md:py-28 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-secondary/10 border border-secondary/40 text-secondary-dark font-heading font-semibold text-xs tracking-wide mb-4">
                  Most Popular
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold text-foreground tracking-tight">
                  Featured <span className="text-secondary">Programs</span>
                </h2>
              </div>
              <div className="flex flex-col items-start md:items-end gap-3">
                <p className="text-base text-muted-foreground max-w-md md:text-right leading-relaxed">
                  Explore high-demand disciplines matched to admissions criteria
                  and long-term career outcomes.
                </p>
                <Link
                  to="/programs"
                  className="inline-flex items-center gap-1.5 text-sm font-heading font-semibold text-primary hover:text-secondary-dark transition-colors"
                >
                  View all admission guides
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Full-Width Horizontal Rows with Rolling Italic Hover, Hairline Sweep & Dim-Sibling Focus */}
            <div
              className="border-b border-border"
              onMouseLeave={() => setHoveredCourse(null)}
            >
              {COURSES.map((course) => {
                const isHovered = hoveredCourse === course.title;
                const isDimmed = hoveredCourse !== null && !isHovered;

                return (
                  <Link
                    key={course.title}
                    to={course.link}
                    onMouseEnter={() => setHoveredCourse(course.title)}
                    className={`relative block border-t border-border py-6 md:py-7 transition-opacity duration-300 group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                      isDimmed ? "opacity-40" : "opacity-100"
                    }`}
                  >
                    {/* Animated Left-to-Right Top Hairline Sweep */}
                    <motion.div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[-1px] left-0 right-0 h-[2px] bg-secondary origin-left"
                      initial={false}
                      animate={{ scaleX: isHovered ? 1 : 0 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.4,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-center">
                      {/* Discipline Label */}
                      <div className="md:col-span-2">
                        <span className="text-xs font-heading font-semibold uppercase tracking-wider text-muted-foreground group-hover:text-primary transition-colors">
                          {course.category}
                        </span>
                      </div>

                      {/* Vertical Clip-Mask Rolling Italic Title */}
                      <div className="md:col-span-6">
                        <div className="relative overflow-hidden leading-snug">
                          <motion.span
                            className="block font-heading font-semibold text-xl md:text-2xl text-foreground"
                            animate={{
                              y:
                                !prefersReducedMotion && isHovered
                                  ? "-108%"
                                  : "0%",
                            }}
                            transition={{
                              duration: 0.36,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                          >
                            {course.title}
                          </motion.span>
                          {!prefersReducedMotion && (
                            <motion.span
                              aria-hidden="true"
                              className="block absolute inset-0 font-heading italic font-medium text-xl md:text-2xl text-primary"
                              initial={{ y: "108%" }}
                              animate={{ y: isHovered ? "0%" : "108%" }}
                              transition={{
                                duration: 0.36,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                            >
                              {course.title}
                            </motion.span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {course.focus}
                        </p>
                      </div>

                      {/* Editorial Thumbnail & Arrow */}
                      <div className="md:col-span-4 flex items-center justify-between md:justify-end gap-5">
                        <div className="w-24 h-14 rounded-lg overflow-hidden border border-border flex-shrink-0">
                          <img
                            src={course.imageUrl}
                            alt={course.title}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                        </div>
                        <span className="h-10 w-10 rounded-full border border-border flex items-center justify-center text-foreground group-hover:bg-primary group-hover:border-primary group-hover:text-white transition-colors duration-300 flex-shrink-0">
                          <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-24 bg-gradient-hero relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE4YzMuMzEzIDAgNiAyLjY4NyA2IDZzLTIuNjg3IDYtNiA2LTYtMi42ODctNi02IDIuNjg3LTYgNi02eiIvPjwvZz48L2c+PC9zdmc+')] opacity-30" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-heading font-bold text-primary-foreground tracking-tight mb-5">
              Ready to Start Your Journey?
            </h2>
            <p className="text-lg md:text-xl text-primary-foreground/90 mb-10 max-w-2xl mx-auto leading-relaxed">
              Whether you are applying for the 2026–2027 study intake or mapping
              your 2027 Canada pathway from Ghana, our advisors are ready to
              guide your next step.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                onClick={() => setIsFormOpen(true)}
                size="lg"
                className="bg-gradient-cta text-white hover:shadow-custom-glow hover:scale-[1.02] transition-all duration-300 font-heading font-bold text-base md:text-lg px-9 py-6 rounded-xl"
              >
                Apply Now
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="bg-primary-foreground/10 backdrop-blur-sm border-primary-foreground/35 text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground font-heading font-semibold text-base md:text-lg px-9 py-6 rounded-xl"
              >
                <Link to="/contact-us">Contact Us</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
