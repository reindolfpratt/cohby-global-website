import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FormDialog from "@/components/FormDialog";
import PageHero from "@/components/PageHero";
import PageCta from "@/components/PageCta";
import Icon3D from "@/components/Icon3D";
import heroPicture from "@/assets/pages/study-austria.webp";
import { Star } from "lucide-react";

const StudyInAustria = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  return (
    <div className="min-h-screen">
      <Navbar onOpenForm={() => setIsFormOpen(true)} />
      <FormDialog open={isFormOpen} onOpenChange={setIsFormOpen} />
      
      <PageHero
        title={<>Study in <span className="text-[#FF9A2E]">Austria</span></>}
        lead="Unlocking World-Class Education and Cultural Exploration"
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
                  Unveiling Opportunities in the Heart of Europe
                </h2>
                <p className="text-muted-foreground text-lg leading-relaxed">
                  At Cohby Global, we believe that education transcends borders, and Austria offers a remarkable platform for international students to thrive academically and personally. As your dedicated educational partner, we are thrilled to guide you through each stage of your journey toward a postgraduate degree in Austria.
                </p>
              </div>
            </div>

            {/* Austrian Programs */}
            <div className="mb-16 animate-fade-in-up">
              <h2 className="text-3xl font-heading font-bold text-foreground mb-6 flex items-center gap-3">
                <Icon3D name="cap" />
                Exploring Austrian Postgraduate Programs
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-gradient-card rounded-xl p-6 border border-border hover:border-secondary transition-all duration-300 hover:shadow-custom-md">
                  <h3 className="text-xl font-heading font-semibold text-foreground mb-4">Master's Degrees</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Dive deep into your field of interest, engage in advanced research, and emerge as an expert.
                  </p>
                </div>
                <div className="bg-gradient-card rounded-xl p-6 border border-border hover:border-secondary transition-all duration-300 hover:shadow-custom-md">
                  <h3 className="text-xl font-heading font-semibold text-foreground mb-4">Postgraduate Certificates</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Enhance specific skills within a shorter timeframe.
                  </p>
                </div>
                <div className="bg-gradient-card rounded-xl p-6 border border-border hover:border-secondary transition-all duration-300 hover:shadow-custom-md">
                  <h3 className="text-xl font-heading font-semibold text-foreground mb-4">Postgraduate Diplomas</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Delve deeper into specialized fields.
                  </p>
                </div>
                <div className="bg-gradient-card rounded-xl p-6 border border-border hover:border-secondary transition-all duration-300 hover:shadow-custom-md">
                  <h3 className="text-xl font-heading font-semibold text-foreground mb-4">Research Opportunities</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Contribute to groundbreaking research and make a lasting impact.
                  </p>
                </div>
              </div>
            </div>

            {/* Application Process */}
            <div className="mb-16 animate-scale-in">
              <h2 className="text-3xl font-heading font-bold text-foreground mb-6 flex items-center gap-3">
                <Icon3D name="shield" />
                Navigating the Application Process
              </h2>
              <div className="bg-muted/30 rounded-xl p-8">
                <p className="text-foreground leading-relaxed mb-6">
                  Applying to Austrian universities can seem daunting, but fear not! Cohby Global simplifies the process. From selecting the right program to submitting your application, we'll be with you at every turn. We'll help you compile necessary documents, meet deadlines, and present your best self to admissions committees.
                </p>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-background rounded-lg p-6 border border-border">
                    <h4 className="font-heading font-semibold text-foreground mb-3">Admission Requirements</h4>
                    <ul className="space-y-2 text-muted-foreground">
                      <li className="flex items-start gap-2">
                        <span className="text-secondary mt-1">•</span>
                        <span>Bachelor's degree or equivalent</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-secondary mt-1">•</span>
                        <span>Language proficiency (English or German)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-secondary mt-1">•</span>
                        <span>Academic transcripts</span>
                      </li>
                    </ul>
                  </div>
                  <div className="bg-background rounded-lg p-6 border border-border">
                    <h4 className="font-heading font-semibold text-foreground mb-3">Application Process</h4>
                    <ul className="space-y-2 text-muted-foreground">
                      <li className="flex items-start gap-2">
                        <span className="text-secondary mt-1">•</span>
                        <span>Online application submission</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-secondary mt-1">•</span>
                        <span>Document verification</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-secondary mt-1">•</span>
                        <span>Visa application support</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Why Austria */}
            <div className="mb-16 animate-fade-in">
              <h2 className="text-3xl font-heading font-bold text-foreground mb-6 flex items-center gap-3">
                <Icon3D name="globe" />
                Why Choose Austria?
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { title: "Rich Cultural Heritage", desc: "Experience a blend of classical music, art, and architecture in the heart of Europe" },
                  { title: "High-Quality Education", desc: "Austrian universities are known for academic excellence and innovative research" },
                  { title: "Central European Location", desc: "Perfect base for exploring neighboring countries and cultures" },
                  { title: "Affordable Living", desc: "Lower cost of living compared to other Western European countries" },
                  { title: "Work Opportunities", desc: "International students can work part-time during studies" },
                  { title: "Post-Study Options", desc: "Opportunities to stay and work in Austria after graduation" }
                ].map((item, index) => (
                  <div key={index} className="bg-gradient-card rounded-xl p-6 border border-border hover:border-primary transition-all duration-300 hover:shadow-custom-md hover:scale-105">
                    <Star className="text-secondary w-6 h-6 mb-3" />
                    <h4 className="text-lg font-heading font-semibold text-foreground mb-3">{item.title}</h4>
                    <p className="text-muted-foreground">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <PageCta
              title="Ready to Explore Austria?"
              text="Begin your Austrian educational journey with Cohby Global today."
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

export default StudyInAustria;
