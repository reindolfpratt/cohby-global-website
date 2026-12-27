import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FormDialog from "@/components/FormDialog";
import PageHero from "@/components/PageHero";
import { Button } from "@/components/ui/button";
import globePicture from "@/assets/hero/still.webp";

const NotFound = () => {
  const location = useLocation();
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar onOpenForm={() => setIsFormOpen(true)} />
      <FormDialog open={isFormOpen} onOpenChange={setIsFormOpen} />
      <PageHero
        eyebrow="404"
        title="Oops! Page not found"
        picture={{ src: globePicture, width: 900, height: 900 }}
        actions={
          <Button
            asChild
            size="lg"
            className="bg-[#EA7C01] hover:bg-[#D16E00] text-white font-heading font-semibold rounded-xl px-6"
          >
            <Link to="/">Return to Home</Link>
          </Button>
        }
      />
      <Footer />
    </div>
  );
};

export default NotFound;
