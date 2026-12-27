import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import CanadaPathwaysSpotlight from "@/components/CanadaPathwaysSpotlight";
import DestinationCard from "@/components/DestinationCard";
import Footer from "@/components/Footer";
import FormDialog from "@/components/FormDialog";
import Picture3D from "@/components/Picture3D";
import { Button } from "@/components/ui/button";
import ukPicture from "@/assets/home/uk.webp";
import suitcasePicture from "@/assets/home/suitcase.webp";
import businessPicture from "@/assets/icons/business.webp";
import healthcarePicture from "@/assets/icons/healthcare.webp";
import carePicture from "@/assets/icons/care.webp";
import technologyPicture from "@/assets/icons/technology.webp";
import operationsPicture from "@/assets/icons/operations.webp";
import lawPicture from "@/assets/icons/law.webp";
import builtPicture from "@/assets/icons/built.webp";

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
    picture: businessPicture,
    link: "/programs#business-administration",
  },
  {
    category: "Healthcare",
    title: "Nursing & Midwifery",
    focus: "High-demand global clinical & provincial PR routes",
    picture: healthcarePicture,
    link: "/programs#nursing-midwifery",
  },
  {
    category: "Care & Policy",
    title: "Health and Social Care",
    focus: "Community health, support work & public care",
    picture: carePicture,
    link: "/programs#health-social-care",
  },
  {
    category: "Technology",
    title: "Software Development, AI & Machine Learning",
    focus: "Full-stack engineering, applied AI & data science",
    picture: technologyPicture,
    link: "/programs#software-ai-ml",
  },
  {
    category: "Operations",
    title: "Business Events Management and Project Management",
    focus: "Global operations, delivery & enterprise events",
    picture: operationsPicture,
    link: "/programs#events-project-management",
  },
  {
    category: "Law & Society",
    title: "Business Law, Paralegal, Law, Psychology and Police Studies",
    focus: "Legal practice, counselling & criminal justice",
    picture: lawPicture,
    link: "/programs#law-psychology-police",
  },
  {
    category: "Built Environment",
    title: "Architecture, Building Technician and Engineers",
    focus: "Structural design, construction & urban planning",
    picture: builtPicture,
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

      {/* Flagship Hot Package: Moving to Canada (2027 Pathways) */}
      <CanadaPathwaysSpotlight />

      {/* UK Skilled Worker sponsorship band */}
      <section className="py-14 md:py-16 bg-[radial-gradient(90%_140%_at_80%_40%,#1E3A5F_0%,#102A4C_45%,#0B1E36_100%)] text-white border-b border-white/10">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <p className="text-[#EA7C01] font-heading font-semibold text-xs uppercase tracking-[0.16em] mb-3">
                Graduating in the UK?
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-bold tracking-tight leading-tight">
                From Graduate visa to a sponsored UK job
              </h2>
              <p className="text-white/75 mt-3 leading-relaxed max-w-2xl">
                Check the salary your job must pay as a new entrant (from £33,400) or at the standard
                rate (from £41,700), see who pays what, and let Cohby Global shortlist licensed
                sponsors for you from 127,000+ UK employers.
              </p>
              <Button
                asChild
                size="lg"
                className="mt-7 bg-[#EA7C01] hover:bg-[#D16E00] text-white font-heading font-semibold rounded-xl px-6"
              >
                <Link to="/uk-skilled-worker-visa">
                  Check my UK salary & sponsors
                </Link>
              </Button>
            </div>
            <div className="lg:col-span-4 order-first lg:order-none">
              <Picture3D
                src={ukPicture}
                width={680}
                height={949}
                delay={2}
                className="h-auto w-44 sm:w-52 lg:w-64 mx-auto lg:mr-4"
              />
            </div>
          </div>
        </div>
      </section>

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

      {/* Featured Programs: Clean Full-Width Editorial Kinetic Rows */}
      <section id="courses" className="py-20 md:py-28 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <p className="text-xs font-heading font-semibold uppercase tracking-widest text-[#EA7C01] mb-3">
                  Most Popular
                </p>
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
                  className="inline-flex items-center gap-1.5 text-sm font-heading font-semibold text-primary hover:text-[#EA7C01] transition-colors"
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
                    className={`relative block border-t border-border py-5 md:py-4 transition-opacity duration-300 group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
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
                        <img
                          src={course.picture}
                          alt=""
                          width={256}
                          height={256}
                          loading="lazy"
                          className="w-20 h-20 md:w-24 md:h-24 flex-shrink-0 transition-transform duration-300 ease-out motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:-rotate-3"
                        />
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

      {/* CTA Section: Dark Blue Palette Matching Hero */}
      <section className="py-20 md:py-24 bg-gradient-to-b from-[#1E3A5F] via-[#102A4C] to-[#0B1E36] relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[320px] rounded-full bg-[#2B618C]/25 blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-[420px] h-[220px] rounded-full bg-[#EA7C01]/10 blur-[110px]" />
        </div>
        <Picture3D
          src={suitcasePicture}
          width={560}
          height={705}
          className="h-auto hidden xl:block absolute z-10 w-48 min-[1400px]:w-56 left-[4%] min-[1400px]:left-[7%] bottom-10"
        />
        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-heading font-bold text-white tracking-tight mb-5">
              Ready to Start Your Journey?
            </h2>
            <p className="text-lg md:text-xl text-white/80 mb-10 max-w-2xl mx-auto leading-relaxed">
              Whether you are applying for the 2026–2027 study intake or mapping
              your 2027 Canada pathway from the UK, Ghana or anywhere else, our advisors are ready to
              guide your next step.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                onClick={() => setIsFormOpen(true)}
                size="lg"
                className="bg-[#EA7C01] hover:bg-[#D16E00] text-white hover:shadow-custom-glow hover:scale-[1.02] transition-all duration-300 font-heading font-bold text-base md:text-lg px-9 py-6 rounded-xl"
              >
                Apply Now
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="bg-white/5 border border-white/30 text-white hover:bg-white/15 hover:text-white font-heading font-semibold text-base md:text-lg px-9 py-6 rounded-xl"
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
