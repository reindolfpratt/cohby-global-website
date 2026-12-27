import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FeedbackForm from "@/components/FeedbackForm";
import FormDialog from "@/components/FormDialog";
import PageHero from "@/components/PageHero";
import heroPicture from "@/assets/pages/feedback.webp";
import { useState } from "react";

export default function GiveUsFeedback() {
  const [formOpen, setFormOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar onOpenForm={() => setFormOpen(true)} />
      <FormDialog open={formOpen} onOpenChange={setFormOpen} />

      <PageHero
        title="We Value Your Feedback"
        lead="Your insights allow us to continually refine our placement and guidance process. Please take a moment to share your experience with Cohby Global."
        picture={{ src: heroPicture, width: 880, height: 643 }}
      />

      <main className="flex-1 py-14">
        {/* Feedback Form Container */}
        <section className="container mx-auto px-4">
          <FeedbackForm />
        </section>
      </main>

      <Footer />
    </div>
  );
}
