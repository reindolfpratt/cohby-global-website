import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FormDialog from "@/components/FormDialog";
import PageHero from "@/components/PageHero";
import PageCta from "@/components/PageCta";
import Icon3D from "@/components/Icon3D";
import heroPicture from "@/assets/pages/contact.webp";

const ContactUs = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Navbar onOpenForm={() => setIsFormOpen(true)} />
      <FormDialog open={isFormOpen} onOpenChange={setIsFormOpen} />
      
      <PageHero
        title="Contact Us"
        lead="Get in touch with our team - we're here to help you succeed"
        picture={{ src: heroPicture, width: 880, height: 728 }}
      />

      {/* Main Content */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            {/* Introduction */}
            <div className="bg-card border border-border rounded-2xl p-8 md:p-12 shadow-custom-md mb-12">
              <p className="text-lg text-foreground/90 leading-relaxed">
                Our highly trained team provide a wide range of services. We offer professional service to all students and professionals. Our main goal is to become a point of reference for our students, a safe space where they can discuss any issues or concerns they are having. We are happy to find a solution for every prospective student and professional. Using questionnaires and interviews, we analyse a range of career paths. Depending on our applicants' preferences, our staff recommends a range of study programs and career moves to suit your needs.
              </p>
            </div>

            {/* Contact Methods Grid */}
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              {/* Email Card */}
              <div className="bg-card border border-border rounded-xl p-8 shadow-custom-sm hover:shadow-custom-md transition-all duration-300">
                <div className="flex items-center gap-4 mb-4">
                  <Icon3D name="email" className="w-16 h-16" />
                  <h3 className="text-2xl font-heading font-bold">Email Us</h3>
                </div>
                <p className="text-foreground/80 mb-4">
                  Send us an email and we'll get back to you as soon as possible
                </p>
                <a 
                  href="mailto:info@cohbyglobal.com"
                  className="inline-flex items-center text-primary hover:text-primary/80 font-semibold transition-colors"
                >
                  info@cohbyglobal.com
                </a>
              </div>

              {/* WhatsApp Card */}
              <div className="bg-card border border-border rounded-xl p-8 shadow-custom-sm hover:shadow-custom-md transition-all duration-300">
                <div className="flex items-center gap-4 mb-4">
                  <Icon3D name="chat" className="w-16 h-16" />
                  <h3 className="text-2xl font-heading font-bold">WhatsApp</h3>
                </div>
                <p className="text-foreground/80 mb-4">
                  Chat with us directly on WhatsApp for quick responses
                </p>
                <a 
                  href="https://api.whatsapp.com/send/?phone=%2B447700183557&text&type=phone_number&app_absent=0"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-secondary hover:text-secondary/80 font-semibold transition-colors"
                >
                  +44 7700183557
                </a>
              </div>

              {/* Phone Card */}
              <div className="bg-card border border-border rounded-xl p-8 shadow-custom-sm hover:shadow-custom-md transition-all duration-300">
                <div className="flex items-center gap-4 mb-4">
                  <Icon3D name="phone" className="w-16 h-16" />
                  <h3 className="text-2xl font-heading font-bold">Call Us</h3>
                </div>
                <p className="text-foreground/80 mb-4">
                  Speak directly with our team during business hours
                </p>
                <a 
                  href="tel:+447700183557"
                  className="inline-flex items-center text-primary hover:text-primary/80 font-semibold transition-colors"
                >
                  +44 7700183557
                </a>
              </div>

              {/* Location Card */}
              <div className="bg-card border border-border rounded-xl p-8 shadow-custom-sm hover:shadow-custom-md transition-all duration-300">
                <div className="flex items-center gap-4 mb-4">
                  <Icon3D name="pin" className="w-16 h-16" />
                  <h3 className="text-2xl font-heading font-bold">Visit Us</h3>
                </div>
                <p className="text-foreground/80 mb-2">
                  <strong>London & Liverpool</strong>
                </p>
                <p className="text-foreground/70">
                  Schedule an appointment to visit our offices
                </p>
              </div>
            </div>

            {/* CTA */}
            <PageCta
              title="Ready to Apply?"
              text="Fill out our application form and let us guide you towards your goals"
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

export default ContactUs;
