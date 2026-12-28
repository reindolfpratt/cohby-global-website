import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FormDialog from "@/components/FormDialog";
import PageHero from "@/components/PageHero";
import PageCta from "@/components/PageCta";
import Icon3D from "@/components/Icon3D";
import heroPicture from "@/assets/pages/study-canada.webp";

const StudyInCanada = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  return (
    <div className="min-h-screen">
      <Navbar onOpenForm={() => setIsFormOpen(true)} />
      <FormDialog open={isFormOpen} onOpenChange={setIsFormOpen} />
      
      <PageHero
        title={<>Study in <span className="text-[#FF9A2E]">Canada</span></>}
        lead="Your Path to Excellence - Make Your Canadian Dream A Reality"
        picture={{ src: heroPicture, width: 880, height: 813 }}
      />

      {/* Main Content */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            {/* Introduction */}
            <div className="mb-16 animate-fade-in">
              <div className="bg-gradient-card rounded-2xl p-8 border border-border shadow-custom-md">
                <h2 className="text-3xl font-heading font-bold text-foreground mb-4">
                  Study in Canada with Cohby Global
                </h2>
                <p className="text-muted-foreground text-lg leading-relaxed mb-4">
                  As Cohby Global, your dedicated educational partner, we are thrilled to guide you through each stage of your journey toward a postgraduate degree in Canada.
                </p>
                <p className="text-muted-foreground text-lg leading-relaxed">
                  With over 20 top universities, we are delighted to make your Canadian dream a reality.
                </p>
              </div>
            </div>

            {/* Partner Universities */}
            <div className="mb-16 animate-fade-in-up">
              <h2 className="text-3xl font-heading font-bold text-foreground mb-6 flex items-center gap-3">
                <Icon3D name="pin" />
                Over 20 Top Universities
              </h2>
              <div className="bg-muted/30 rounded-xl p-8">
                <p className="text-foreground leading-relaxed mb-6">
                  Our extensive network includes partnerships with over 20 of Canada's leading universities across the country. From coast to coast, we help you access world-class education in diverse and welcoming communities.
                </p>
              </div>
            </div>

            {/* Postgraduate Options */}
            <div className="mb-16 animate-scale-in">
              <h2 className="text-3xl font-heading font-bold text-foreground mb-6 flex items-center gap-3">
                <Icon3D name="cap" />
                Exploring Canadian Postgraduate Options
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-gradient-card rounded-xl p-6 border border-border hover:border-primary transition-all duration-300 hover:shadow-custom-md">
                  <h3 className="text-xl font-heading font-semibold text-foreground mb-4">Postgraduate Certificate</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    A short-term course typically completed within a year, expanding upon skills acquired during your bachelor's degree.
                  </p>
                </div>
                <div className="bg-gradient-card rounded-xl p-6 border border-border hover:border-primary transition-all duration-300 hover:shadow-custom-md">
                  <h3 className="text-xl font-heading font-semibold text-foreground mb-4">Postgraduate Diploma</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Delve deeper into specialized fields with comprehensive diploma programs.
                  </p>
                </div>
                <div className="bg-gradient-card rounded-xl p-6 border border-border hover:border-primary transition-all duration-300 hover:shadow-custom-md">
                  <h3 className="text-xl font-heading font-semibold text-foreground mb-4">Post-Baccalaureate Diploma</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Enhance your expertise beyond your undergraduate studies.
                  </p>
                </div>
                <div className="bg-gradient-card rounded-xl p-6 border border-border hover:border-primary transition-all duration-300 hover:shadow-custom-md">
                  <h3 className="text-xl font-heading font-semibold text-foreground mb-4">Master's Degree</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Engage in advanced research or coursework-based study (thesis/non-thesis options).
                  </p>
                </div>
                <div className="bg-gradient-card rounded-xl p-6 border border-border hover:border-primary transition-all duration-300 hover:shadow-custom-md">
                  <h3 className="text-xl font-heading font-semibold text-foreground mb-4">Research/PhD</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Contribute to groundbreaking research and make a lasting impact.
                  </p>
                </div>
              </div>
            </div>

            {/* The Canadian Advantage */}
            <div className="mb-16 animate-fade-in">
              <h2 className="text-3xl font-heading font-bold text-foreground mb-6 flex items-center gap-3">
                <Icon3D name="care" />
                The Canadian Advantage
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-gradient-card rounded-xl p-6 border border-border hover:border-secondary transition-all duration-300 hover:shadow-custom-md">
                  <h3 className="text-xl font-heading font-semibold text-foreground mb-4">Welcoming & Diverse</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Canada is known for its multicultural society and welcoming attitude toward international students.
                  </p>
                </div>
                <div className="bg-gradient-card rounded-xl p-6 border border-border hover:border-secondary transition-all duration-300 hover:shadow-custom-md">
                  <h3 className="text-xl font-heading font-semibold text-foreground mb-4">High Quality Education</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Canadian universities consistently rank among the best in the world for quality and innovation.
                  </p>
                </div>
                <div className="bg-gradient-card rounded-xl p-6 border border-border hover:border-secondary transition-all duration-300 hover:shadow-custom-md">
                  <h3 className="text-xl font-heading font-semibold text-foreground mb-4">Work While Studying</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    International students can work part-time during studies and full-time during breaks.
                  </p>
                </div>
                <div className="bg-gradient-card rounded-xl p-6 border border-border hover:border-secondary transition-all duration-300 hover:shadow-custom-md">
                  <h3 className="text-xl font-heading font-semibold text-foreground mb-4">Post-Graduation Work Permit</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Eligible graduates can work in Canada for up to three years after completing their studies.
                  </p>
                </div>
              </div>
            </div>

            {/* Why Canada */}
            <div className="mb-16 animate-scale-in">
              <h2 className="text-3xl font-heading font-bold text-foreground mb-6 flex items-center gap-3">
                <Icon3D name="globe" />
                Why Choose Canada?
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { title: "Affordable Education", desc: "Competitive tuition fees compared to other English-speaking countries" },
                  { title: "Safe & Peaceful", desc: "One of the safest countries in the world for students" },
                  { title: "Natural Beauty", desc: "Stunning landscapes from coast to coast" },
                  { title: "Immigration Pathways", desc: "Clear pathways to permanent residency for graduates" },
                  { title: "Bilingual Advantage", desc: "Learn or improve your French alongside English" },
                  { title: "Innovation & Research", desc: "Leading research opportunities across all fields" }
                ].map((item, index) => (
                  <div key={index} className="bg-gradient-card rounded-xl p-6 border border-border hover:border-primary transition-all duration-300 hover:shadow-custom-md hover:scale-105">
                    <h4 className="text-lg font-heading font-semibold text-foreground mb-3">{item.title}</h4>
                    <p className="text-muted-foreground">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* After your studies */}
            <div className="mb-16">
              <h2 className="text-3xl font-heading font-bold text-foreground mb-4">Thinking of staying after you graduate?</h2>
              <p className="text-foreground/80 text-lg leading-relaxed max-w-3xl">
                Read our guide to{" "}
                <Link to="/study-to-stay-in-canada" className="text-primary font-medium underline underline-offset-4 decoration-primary/40 hover:decoration-primary">
                  studying, working and staying in Canada
                </Link>
                , or{" "}
                <Link to="/move-to-canada" className="text-primary font-medium underline underline-offset-4 decoration-primary/40 hover:decoration-primary">
                  compare every route to Canada
                </Link>
                .
              </p>
            </div>

            {/* CTA */}
            <PageCta
              title="Ready to Make Your Canadian Dream Reality?"
              text="Join thousands of international students who have chosen Canada with Cohby Global."
              button="Apply Now"
              onClick={() => setIsFormOpen(true)}
            />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default StudyInCanada;
