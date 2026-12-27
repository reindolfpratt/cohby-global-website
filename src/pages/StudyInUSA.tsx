import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FormDialog from "@/components/FormDialog";
import PageHero from "@/components/PageHero";
import PageCta from "@/components/PageCta";
import Icon3D from "@/components/Icon3D";
import heroPicture from "@/assets/pages/study-usa.webp";

const StudyInUSA = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  return (
    <div className="min-h-screen">
      <Navbar onOpenForm={() => setIsFormOpen(true)} />
      <FormDialog open={isFormOpen} onOpenChange={setIsFormOpen} />
      
      <PageHero
        title={<>Study in the <span className="text-[#FF9A2E]">USA</span></>}
        lead="Your Gateway to Excellence - Unlocking Opportunities Across the Atlantic"
        picture={{ src: heroPicture, width: 880, height: 880 }}
      />

      {/* Main Content */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            {/* Introduction */}
            <div className="mb-16 animate-fade-in">
              <div className="bg-gradient-card rounded-2xl p-8 border border-border shadow-custom-md">
                <h2 className="text-3xl font-heading font-bold text-foreground mb-4">
                  Study in the USA with Cohby Global
                </h2>
                <p className="text-muted-foreground text-lg leading-relaxed">
                  At Cohby Global, we believe that education transcends borders, and the United States presents an extraordinary canvas for international students to flourish academically and personally. As your dedicated educational partner, we are thrilled to guide you through each stage of your journey toward a postgraduate degree in the USA.
                </p>
              </div>
            </div>

            {/* Partner Universities */}
            <div className="mb-16 animate-fade-in-up">
              <h2 className="text-3xl font-heading font-bold text-foreground mb-6 flex items-center gap-3">
                <Icon3D name="pin" />
                We Work With Universities Across 17 States
              </h2>
              <div className="bg-muted/30 rounded-xl p-8">
                <p className="text-foreground leading-relaxed mb-6">
                  Our extensive network spans across the United States, giving you access to top-tier universities in diverse locations. From bustling coastal cities to serene college towns, we help you find the perfect academic home that matches your goals and preferences.
                </p>
              </div>
            </div>

            {/* Programs */}
            <div className="mb-16 animate-scale-in">
              <h2 className="text-3xl font-heading font-bold text-foreground mb-6 flex items-center gap-3">
                <Icon3D name="cap" />
                Exploring the American Academic Landscape
              </h2>
              <div className="bg-gradient-card rounded-xl p-8 border border-border">
                <h3 className="text-xl font-heading font-semibold text-foreground mb-4">
                  Discover Tailored Postgraduate Programs
                </h3>
                <p className="text-muted-foreground leading-relaxed mb-6">
                  Our approach ensures that you discover the ideal postgraduate program aligned with your aspirations. Whether your interests lie in business, engineering, social sciences, or any other field, American universities offer a diverse array of Master's degree programs. At Cohby Global, we'll collaborate with you, evaluate your qualifications, and explore suitable options together, ensuring an informed decision.
                </p>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-background rounded-lg p-6 border border-border">
                    <h4 className="font-heading font-semibold text-foreground mb-3">Master's Programs</h4>
                    <p className="text-muted-foreground">Advanced degrees across all disciplines with flexible specializations</p>
                  </div>
                  <div className="bg-background rounded-lg p-6 border border-border">
                    <h4 className="font-heading font-semibold text-foreground mb-3">MBA Programs</h4>
                    <p className="text-muted-foreground">World-renowned business schools with global networking opportunities</p>
                  </div>
                  <div className="bg-background rounded-lg p-6 border border-border">
                    <h4 className="font-heading font-semibold text-foreground mb-3">PhD Programs</h4>
                    <p className="text-muted-foreground">Research-intensive doctoral programs with leading faculty</p>
                  </div>
                  <div className="bg-background rounded-lg p-6 border border-border">
                    <h4 className="font-heading font-semibold text-foreground mb-3">Graduate Certificates</h4>
                    <p className="text-muted-foreground">Specialized programs for career advancement</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Work Opportunities */}
            <div className="mb-16 animate-fade-in">
              <h2 className="text-3xl font-heading font-bold text-foreground mb-6 flex items-center gap-3">
                <Icon3D name="briefcase" />
                Work and Career Opportunities
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-gradient-card rounded-xl p-6 border border-border hover:border-secondary transition-all duration-300 hover:shadow-custom-md">
                  <h3 className="text-xl font-heading font-semibold text-foreground mb-4">On-Campus Employment</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    International students can work up to 20 hours per week on campus, gaining valuable work experience while studying.
                  </p>
                </div>
                <div className="bg-gradient-card rounded-xl p-6 border border-border hover:border-secondary transition-all duration-300 hover:shadow-custom-md">
                  <h3 className="text-xl font-heading font-semibold text-foreground mb-4">OPT Program</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Optional Practical Training allows you to work in your field of study for up to 12-36 months after graduation.
                  </p>
                </div>
              </div>
            </div>

            {/* Why USA */}
            <div className="mb-16 animate-scale-in">
              <h2 className="text-3xl font-heading font-bold text-foreground mb-6 flex items-center gap-3">
                <Icon3D name="globe" />
                Why Choose the USA?
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { title: "World-Class Universities", desc: "Home to many of the world's top-ranked universities and research institutions" },
                  { title: "Diverse Academic Options", desc: "Thousands of programs across hundreds of specializations" },
                  { title: "Innovation Hub", desc: "Leading in technology, research, and entrepreneurship" },
                  { title: "Cultural Diversity", desc: "Experience a melting pot of cultures and perspectives" },
                  { title: "Career Opportunities", desc: "Access to global companies and thriving job markets" },
                  { title: "Flexible Education", desc: "Customize your degree with various electives and concentrations" }
                ].map((item, index) => (
                  <div key={index} className="bg-gradient-card rounded-xl p-6 border border-border hover:border-primary transition-all duration-300 hover:shadow-custom-md hover:scale-105">
                    <h4 className="text-lg font-heading font-semibold text-foreground mb-3">{item.title}</h4>
                    <p className="text-muted-foreground">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <PageCta
              title="Ready to Pursue Your American Dream?"
              text="Let Cohby Global be your partner in achieving academic excellence in the USA."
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

export default StudyInUSA;
