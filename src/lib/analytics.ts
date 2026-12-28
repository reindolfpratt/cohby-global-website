/**
 * Google Analytics for every visitor. There is no cookie notice.
 *
 * Never pass names, emails, phone numbers or checker answers to track(): Google
 * can close the account for it. Those details go to Salesforce. In the Google
 * Analytics stream settings, "Outbound clicks" and "Form interactions" must stay
 * off, because booking links carry the visitor's name and email.
 */
const MEASUREMENT_ID = "G-DHKG6NMZ21";
const LIVE_HOSTS = ["www.cohbyglobal.com", "cohbyglobal.com"];

type AnalyticsEvent =
  | { name: "checker_open"; route: string }
  | { name: "checker_start"; route: string }
  | { name: "checker_complete"; route: string }
  | { name: "consultation_click"; source: string }
  | { name: "form_sent"; form: string };

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** A cookie notice was live briefly on 28 December 2026. Anyone who pressed Decline then stays uncounted. */
const declinedEarlier = () => {
  try {
    return window.localStorage.getItem("cohby-analytics-consent") === "denied";
  } catch {
    return false;
  }
};

export const startAnalytics = () => {
  if (window.gtag || declinedEarlier()) return;

  window.dataLayer = window.dataLayer ?? [];
  // Google's script expects the raw arguments object, not an array.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
  };
  window.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.gtag("js", new Date());
  window.gtag("config", MEASUREMENT_ID);

  // Previews and local copies must not count as visitors.
  if (!LIVE_HOSTS.includes(window.location.hostname)) return;
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  document.head.appendChild(script);
};

export const track = ({ name, ...details }: AnalyticsEvent) => {
  window.gtag?.("event", name, details);
};
