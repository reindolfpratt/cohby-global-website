import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { onOpenCookieSettings, readConsent, saveConsent, startAnalytics, type Consent } from "@/lib/analytics";

const buttonClass =
  "min-h-11 flex-1 sm:flex-none sm:min-w-28 rounded-xl bg-white px-5 font-heading text-sm font-semibold text-[#0B1E36] transition-colors hover:bg-[#E6ECF4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/** Asks once before any analytics cookie is set. Reopened from the footer. */
const CookieNotice = () => {
  const [open, setOpen] = useState(() => readConsent() === null);
  const acceptRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    startAnalytics();
    return onOpenCookieSettings(() => {
      setOpen(true);
      window.setTimeout(() => acceptRef.current?.focus(), 0);
    });
  }, []);

  if (!open) return null;

  const choose = (consent: Consent) => {
    saveConsent(consent);
    setOpen(false);
  };

  return (
    <section
      aria-label="Cookie choice"
      className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-3xl rounded-2xl border border-white/15 bg-[#0B1E36] p-4 text-white shadow-2xl sm:inset-x-6 sm:bottom-6 sm:flex sm:items-center sm:gap-6 sm:p-5"
    >
      <p className="text-sm leading-relaxed text-white/90">
        Can we use cookies to count visits? They show us which pages help people.{" "}
        <Link to="/privacy-policy" className="underline underline-offset-2 hover:text-white">
          Privacy policy
        </Link>
      </p>
      <div className="mt-3 flex shrink-0 gap-3 sm:mt-0">
        <button type="button" className={buttonClass} onClick={() => choose("denied")}>
          Decline
        </button>
        <button ref={acceptRef} type="button" className={buttonClass} onClick={() => choose("granted")}>
          Accept
        </button>
      </div>
    </section>
  );
};

export default CookieNotice;
