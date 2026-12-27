import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FormDialog from "@/components/FormDialog";
import PageHero from "@/components/PageHero";
import PageCta from "@/components/PageCta";
import Icon3D from "@/components/Icon3D";
import heroPicture from "@/assets/pages/services.webp";

const WhatWeDo = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Navbar onOpenForm={() => setIsFormOpen(true)} />
      <FormDialog open={isFormOpen} onOpenChange={setIsFormOpen} />
      
      <PageHero
        title="What We Do"
        lead="Our highly trained team provide a wide range of services. We offer professional service to all students and professionals. Our main goal is to become a point of reference for our students, a safe space where they can discuss any issues or concerns they are having."
        picture={{ src: heroPicture, width: 880, height: 677 }}
      />

      {/* Main Content */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="prose prose-lg max-w-none mb-16">
              <p className="text-lg text-foreground/90 leading-relaxed">
                We are happy to find a solution for every prospective student and professional. Using questionnaires and interviews, we analyse a range of career paths. Depending on our applicants' preferences, our staff recommends a range of study programs and career moves to suit your needs.
              </p>
            </div>

            {/* Services Grid */}
            <div className="grid md:grid-cols-2 gap-8 mb-16">
              {/* Students Section */}
              <div className="bg-card border border-border rounded-xl p-8 shadow-custom-sm hover:shadow-custom-md transition-all duration-300">
                <div className="flex items-center gap-3 mb-4">
                  <Icon3D name="cap" className="w-16 h-16" />
                  <h2 className="text-3xl font-heading font-bold text-foreground">Students</h2>
                </div>
                <p className="text-foreground/80 leading-relaxed mb-4">
                  Are you ready to jumpstart your future? Be part of our education community and get access to top-notch universities, expert instructors, and a supportive network of students. Our platform offers a wide range of courses designed to help you achieve your goals, no matter where you are in your education journey.
                </p>
                <p className="text-foreground/80 leading-relaxed">
                  From high-quality process to interactive customer experiences, we provide the tools and resources you need to succeed. With varieties of universities across North America, Europe and Asia, you can study at your dream country. Whether you are looking to start a new career or enhance your skills, our education platform is here to help.
                </p>
              </div>

              {/* Professionals Section */}
              <div className="bg-card border border-border rounded-xl p-8 shadow-custom-sm hover:shadow-custom-md transition-all duration-300">
                <div className="flex items-center gap-3 mb-4">
                  <Icon3D name="briefcase" className="w-16 h-16" />
                  <h2 className="text-3xl font-heading font-bold text-foreground">Professionals</h2>
                </div>
                <p className="text-foreground/80 leading-relaxed mb-4">
                  Looking to take your career to the next level? Join our professional network and unlock a world of opportunities. Our platform connects you with top companies, industry leaders, and fellow professionals who share your passion for success.
                </p>
                <p className="text-foreground/80 leading-relaxed">
                  We offer personalized career guidance, professional development resources, and access to exclusive job opportunities across various industries. Whether you're seeking career advancement, a career change, or professional growth, we're here to support your journey every step of the way.
                </p>
              </div>
            </div>

            {/* Features */}
            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <div className="text-center p-6 bg-muted/50 border border-border rounded-xl">
                <Icon3D name="globe" className="w-24 h-24 mx-auto mb-3" />
                <h3 className="text-xl font-heading font-semibold mb-2">Global Network</h3>
                <p className="text-sm text-muted-foreground">
                  Access to universities and opportunities across North America, Europe, and Asia
                </p>
              </div>

              <div className="text-center p-6 bg-muted/50 border border-border rounded-xl">
                <Icon3D name="team" className="w-24 h-24 mx-auto mb-3" />
                <h3 className="text-xl font-heading font-semibold mb-2">Expert Guidance</h3>
                <p className="text-sm text-muted-foreground">
                  Professional consultants ready to help you make informed decisions
                </p>
              </div>

              <div className="text-center p-6 bg-muted/50 border border-border rounded-xl">
                <Icon3D name="target" className="w-24 h-24 mx-auto mb-3" />
                <h3 className="text-xl font-heading font-semibold mb-2">Tailored Solutions</h3>
                <p className="text-sm text-muted-foreground">
                  Personalized recommendations based on your goals and preferences
                </p>
              </div>
            </div>

            {/* CTA */}
            <PageCta
              title="Ready to Get Started?"
              text="Let us help you find the perfect educational path or career opportunity"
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

export default WhatWeDo;
