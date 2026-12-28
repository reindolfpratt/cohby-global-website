import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import StudyInDenmark from "./pages/StudyInDenmark";
import StudyInAustria from "./pages/StudyInAustria";
import StudyInUSA from "./pages/StudyInUSA";
import StudyInUK from "./pages/StudyInUK";
import StudyInCanada from "./pages/StudyInCanada";
import StudyInFinland from "./pages/StudyInFinland";
import Programs from "./pages/Programs";
import WhatWeDo from "./pages/WhatWeDo";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import TermsOfService from "./pages/TermsOfService";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import GiveUsFeedback from "./pages/GiveUsFeedback";
import UkSkilledWorker from "./pages/UkSkilledWorker";
import MoveToCanada from "./pages/MoveToCanada";
import CanadaRoutePage from "./pages/CanadaRoutePage";
import { CANADA_ROUTES } from "./data/canadaRoutes";
import ScrollToTop from "./components/ScrollToTop";
import PageTitle from "./components/PageTitle";

const queryClient = new QueryClient();

/** Everything inside the router. Shared by the browser (App.tsx) and the build (entry-server.tsx). */
const AppContent = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <ScrollToTop />
      <PageTitle />
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/what-we-do" element={<WhatWeDo />} />
        <Route path="/about-us" element={<AboutUs />} />
        <Route path="/contact-us" element={<ContactUs />} />
        <Route path="/give-us-feedback" element={<GiveUsFeedback />} />
        <Route path="/study-in-denmark" element={<StudyInDenmark />} />
        <Route path="/study-in-austria" element={<StudyInAustria />} />
        <Route path="/study-in-usa" element={<StudyInUSA />} />
        <Route path="/study-in-uk" element={<StudyInUK />} />
        <Route path="/study-in-canada" element={<StudyInCanada />} />
        <Route path="/study-in-finland" element={<StudyInFinland />} />
        <Route path="/programs" element={<Programs />} />
        <Route path="/uk-skilled-worker-visa" element={<UkSkilledWorker />} />
        <Route path="/move-to-canada" element={<MoveToCanada />} />
        {CANADA_ROUTES.map((route) => (
          <Route key={route.path} path={route.path} element={<CanadaRoutePage key={route.path} route={route} />} />
        ))}
        <Route path="/terms-of-service" element={<TermsOfService />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </TooltipProvider>
  </QueryClientProvider>
);

export default AppContent;
