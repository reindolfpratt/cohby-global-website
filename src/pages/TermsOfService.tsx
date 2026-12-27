import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useState } from "react";
import FormDialog from "@/components/FormDialog";
import PageHero from "@/components/PageHero";
import heroPicture from "@/assets/home/file.webp";

const TermsOfService = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Navbar onOpenForm={() => setIsFormOpen(true)} />
      <FormDialog open={isFormOpen} onOpenChange={setIsFormOpen} />

      <PageHero
        title="Terms of Service"
        picture={{ src: heroPicture, width: 680, height: 614 }}
      />

      <main className="container mx-auto px-4 py-12 md:py-16">
        <Link
          to="/"
          className="inline-flex items-center text-primary hover:text-secondary mb-8 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Home
        </Link>

        <article className="prose prose-lg dark:prose-invert max-w-4xl mx-auto">


          <div className="space-y-8 text-foreground/90">
            <section>
              <h2 className="text-2xl font-bold text-foreground mb-4">
                1. Acceptance of Terms
              </h2>
              <p>
                By accessing or using the website operated by Cohby Global
                ("we," "us," or "our"), you agree to be bound by these Terms of
                Service. If you disagree with any part of these terms, you may
                not access the service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-foreground mb-4">
                2. Description of Service
              </h2>
              <p>
                Cohby Global provides education consulting services, including
                but not limited to university application assistance, program
                guidance, and study abroad counseling. We act as an intermediary
                between students and educational institutions.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-foreground mb-4">
                3. User Obligations
              </h2>
              <p>
                You agree to provide accurate, current, and complete information
                during the registration or application process. You are
                responsible for maintaining the confidentiality of your account
                information and for all activities under your account.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-foreground mb-4">
                4. Intellectual Property
              </h2>
              <p>
                The Service and its original content, features, and
                functionality are and will remain the exclusive property of
                Cohby Global and its licensors. The Service is protected by
                copyright, trademark, and other laws of both the United States
                and foreign countries.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-foreground mb-4">
                5. Links To Other Web Sites
              </h2>
              <p>
                Our Service may contain links to third-party web sites or
                services that are not owned or controlled by Cohby Global. We
                have no control over, and assume no responsibility for, the
                content, privacy policies, or practices of any third party web
                sites or services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-foreground mb-4">
                6. Limitation of Liability
              </h2>
              <p>
                In no event shall Cohby Global, nor its directors, employees,
                partners, agents, suppliers, or affiliates, be liable for any
                indirect, incidental, special, consequential or punitive
                damages, including without limitation, loss of profits, data,
                use, goodwill, or other intangible losses, resulting from your
                access to or use of or inability to access or use the Service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-foreground mb-4">
                7. Termination
              </h2>
              <p>
                We may terminate or suspend access to our Service immediately,
                without prior notice or liability, for any reason whatsoever,
                including without limitation if you breach the Terms.
              </p>
            </section>


            <section>
              <h2 className="text-2xl font-bold text-foreground mb-4">
                8. Changes
              </h2>
              <p>
                We reserve the right, at our sole discretion, to modify or
                replace these Terms at any time. By continuing to access or use
                our Service after those revisions become effective, you agree to
                be bound by the revised terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-foreground mb-4">
                9. Contact Us
              </h2>
              <p>
                If you have any questions about these Terms, please contact us
                at:{" "}
                <a
                  href="mailto:info@cohbyglobal.com"
                  className="text-primary hover:underline"
                >
                  info@cohbyglobal.com
                </a>
                .
              </p>
            </section>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default TermsOfService;
