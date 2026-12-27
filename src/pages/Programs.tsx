import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FormDialog from "@/components/FormDialog";
import PageHero from "@/components/PageHero";
import PageCta from "@/components/PageCta";
import Icon3D from "@/components/Icon3D";
import heroPicture from "@/assets/pages/programs.webp";
import { Briefcase, GraduationCap } from "lucide-react";

const Programs = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  const programs = [
    {
      id: "business-administration",
      icon: "business" as const,
      title: "Business Administration",
      career: "A degree in Business Administration can open doors to careers in management, finance, marketing, and entrepreneurship. Graduates often become business analysts, managers, consultants, and entrepreneurs.",
      admission: "Typical requirements include a high school diploma or equivalent. For master's: transcripts, GMAT (if applicable) and letters of recommendation."
    },
    {
      id: "engineering-programs",
      icon: "engineering" as const,
      title: "Engineering Programs",
      career: "Engineering graduates work in a variety of industries, from aerospace to civil engineering. Opportunities include roles as mechanical engineers, electrical engineers, and software developers.",
      admission: "High school diploma with strong math and science background. For master's: Bachelor's in engineering or related field."
    },
    {
      id: "nursing-midwifery",
      icon: "healthcare" as const,
      title: "Nursing & Midwifery",
      career: "Nursing professionals are in high demand globally. Career paths include registered nurse, nurse practitioner, midwife, healthcare administrator, and specialized clinical roles.",
      admission: "High school diploma with biology and chemistry. For advanced programs: RN license and relevant experience may be required."
    },
    {
      id: "health-social-care",
      icon: "care" as const,
      title: "Health and Social Care",
      career: "Graduates work in healthcare settings, social services, community health, and policy development. Roles include healthcare coordinator, social worker, and public health specialist.",
      admission: "High school diploma. For master's: Bachelor's degree in health sciences or related field."
    },
    {
      id: "software-ai-ml",
      icon: "technology" as const,
      title: "Software Development, AI & Machine Learning",
      career: "Tech professionals work in software companies, startups, research institutions, and tech giants. Roles include software developer, AI engineer, data scientist, and machine learning specialist.",
      admission: "Strong background in mathematics and computer science. For master's: Bachelor's in computer science or related field."
    },
    {
      id: "events-project-management",
      icon: "operations" as const,
      title: "Business Events Management and Project Management",
      career: "Graduates manage events, conferences, and projects across various industries. Career paths include event coordinator, project manager, operations manager, and business consultant.",
      admission: "High school diploma. For master's: Bachelor's degree and relevant work experience preferred."
    },
    {
      id: "law-psychology-police",
      icon: "law" as const,
      title: "Business Law, Paralegal, Law, Psychology and Police Studies",
      career: "Diverse career paths in legal services, law enforcement, counseling, and criminal justice. Roles include paralegal, lawyer, psychologist, law enforcement officer, and legal consultant.",
      admission: "High school diploma. Specific programs may require additional testing. For law school: Bachelor's degree and entrance exams."
    },
    {
      id: "architecture-engineering",
      icon: "built" as const,
      title: "Architecture, Building Technician and Engineers",
      career: "Professionals work in architecture firms, construction companies, and engineering consultancies. Roles include architect, building technician, structural engineer, and urban planner.",
      admission: "High school diploma with strong math and design skills. Portfolio may be required. For master's: Bachelor's in architecture or engineering."
    }
  ];

  return (
    <div className="min-h-screen">
      <Navbar onOpenForm={() => setIsFormOpen(true)} />
      <FormDialog open={isFormOpen} onOpenChange={setIsFormOpen} />
      
      <PageHero
        title={<>Programs & <span className="text-[#FF9A2E]">Admission</span></>}
        lead="Exploring Career Prospects and Admission Requirements"
        picture={{ src: heroPicture, width: 880, height: 728 }}
      />

      {/* Main Content */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            {/* Introduction */}
            <div className="mb-16 animate-fade-in">
              <div className="bg-gradient-card rounded-2xl p-8 border border-border shadow-custom-md">
                <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground mb-4">
                  Your Guide to Academic Programs
                </h2>
                <p className="text-muted-foreground text-lg leading-relaxed mb-4">
                  This is only a guide to help you on your journey to choose the right academic program and navigate the admission requirements for your chosen field of study. Remember this is not the actual requirements as this may differ depending on the University and the program of choice.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Welcome to our guide that will help you explore various academic programs and their corresponding career prospects, as well as the general admission requirements. Whether you are a high school graduate, a career changer, or simply considering further education in master's or doctorate, we've got you covered!
                </p>
              </div>
            </div>

            {/* Programs List */}
            <div className="space-y-8">
              {programs.map((program, index) => (
                <div 
                  id={program.id}
                  key={index} 
                  className="animate-fade-in-up bg-gradient-card rounded-xl border border-border overflow-hidden hover:border-primary transition-all duration-300 hover:shadow-custom-lg scroll-mt-24"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="p-8">
                    <h3 className="text-2xl md:text-3xl font-heading font-bold text-foreground mb-6 flex items-center gap-4">
                      <Icon3D name={program.icon} className="w-16 h-16 md:w-20 md:h-20" />
                      {program.title}
                    </h3>
                    
                    <div className="space-y-6">
                      {/* Career Prospects */}
                      <div className="bg-muted/30 rounded-lg p-6">
                        <h4 className="text-lg font-heading font-semibold text-foreground mb-3 flex items-center gap-2">
                          <Briefcase className="text-primary w-5 h-5" />
                          Career Prospects
                        </h4>
                        <p className="text-muted-foreground leading-relaxed">
                          {program.career}
                        </p>
                      </div>

                      {/* Admission Requirements */}
                      <div className="bg-muted/30 rounded-lg p-6">
                        <h4 className="text-lg font-heading font-semibold text-foreground mb-3 flex items-center gap-2">
                          <GraduationCap className="text-secondary w-5 h-5" />
                          Admission Requirements
                        </h4>
                        <p className="text-muted-foreground leading-relaxed">
                          {program.admission}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Important Note */}
            <div className="mt-16 flex flex-col sm:flex-row sm:items-center gap-5 rounded-2xl border border-border bg-gradient-card p-8">
              <Icon3D name="idea" className="w-20 h-20" />
              <div>
                <h3 className="text-xl md:text-2xl font-heading font-bold text-foreground mb-2">
                  Important Note
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Remember that specific admission requirements may vary by university and program. We recommend consulting with our advisors at Cohby Global to get personalized guidance for your specific situation and goals.
                </p>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-12">
              <PageCta
                title="Ready to Start Your Journey?"
                text="Let Cohby Global help you find the perfect program and guide you through the admission process."
                button="Apply Now"
                onClick={() => setIsFormOpen(true)}
              />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Programs;
