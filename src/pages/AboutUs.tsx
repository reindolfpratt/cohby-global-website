import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FormDialog from "@/components/FormDialog";
import PageHero from "@/components/PageHero";
import PageCta from "@/components/PageCta";
import Icon3D from "@/components/Icon3D";
import heroPicture from "@/assets/pages/about.webp";

const AboutUs = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);

  const values = [
    {
      icon: "target" as const,
      title: "Strive",
      description: "We deliver the best possible outcomes for our clients and take pride in our work built on quality and integrity"
    },
    {
      icon: "care" as const,
      title: "Integrity",
      description: "We communicate openly, honestly and respectfully"
    },
    {
      icon: "bold" as const,
      title: "Bold",
      description: "We embrace change to help our clients and colleagues"
    },
    {
      icon: "shield" as const,
      title: "Responsibility",
      description: "We are committed to our communities"
    },
    {
      icon: "medal" as const,
      title: "Professionalism",
      description: "Pursue excellence for our clients and colleagues"
    },
    {
      icon: "team" as const,
      title: "Team Work",
      description: "Take initiative and ownership, be ambitious, work smart, collaborate, and be part of the solution"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar onOpenForm={() => setIsFormOpen(true)} />
      <FormDialog open={isFormOpen} onOpenChange={setIsFormOpen} />
      
      <PageHero
        title="About Us"
        lead="Your trusted partner in education and professional recruitment"
        picture={{ src: heroPicture, width: 880, height: 677 }}
      />

      {/* Main Content */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            {/* Introduction */}
            <div className="bg-card border border-border rounded-2xl p-8 md:p-12 shadow-custom-md mb-16">
              <p className="text-lg text-foreground/90 leading-relaxed mb-6">
                Cohby Global is a student and professional recruitment consultancy based in London and Liverpool that offers support for those looking to get into education and the profession. We understand the difficulties that come with the admission process and aim to help every student who walks through our doors.
              </p>
              <p className="text-lg text-foreground/90 leading-relaxed mb-6">
                Whether it be choosing a course, or an institution, starting an application or simply understanding the requirements, we offer our services to simplify the process. We have been successful in recruiting home and international students and professionals from diverse backgrounds, enrolling them on suitable universities and jobs that meet their personal and individual needs.
              </p>
              <p className="text-lg text-foreground/90 leading-relaxed">
                As a consultancy firm, we have many universities and companies across the world, especially in Europe and will find the perfect course and country that suits you. We have professionals that are willing to take their time and discuss what will suit you. We have your absolute best interest at heart.
              </p>
            </div>

            {/* Our Values Section */}
            <div className="mb-16">
              <div className="text-center mb-12">
                <h2 className="text-4xl md:text-5xl font-heading font-bold mb-4">Our Values</h2>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  Values help us ensure that all our employees are working towards the same goals. Our core values support the company's vision and shape its culture.
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {values.map((value, index) => {
                  return (
                    <div 
                      key={index}
                      className="bg-card border border-border rounded-xl p-6 shadow-custom-sm hover:shadow-custom-md transition-all duration-300 hover:-translate-y-1"
                    >
                      <Icon3D name={value.icon} className="w-20 h-20 mb-3" />
                      <h3 className="text-xl font-heading font-bold mb-3">{value.title}</h3>
                      <p className="text-foreground/80 leading-relaxed">{value.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CTA */}
            <PageCta
              title="Join Our Success Story"
              text="Let us help you achieve your educational and professional goals"
              button="Get Started Today"
              onClick={() => setIsFormOpen(true)}
            />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default AboutUs;
