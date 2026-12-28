/**
 * Google Analytics, loaded only after the visitor accepts it.
 *
 * Never pass names, emails, phone numbers or checker answers to track(). In the
 * Google Analytics stream settings, "Outbound clicks" and "Form interactions"
 * must stay off: booking links carry the visitor's name and email.
 */
const MEASUREMENT_ID = "G-DHKG6NMZ21";
const STORAGE_KEY = "cohby-analytics-consent";
const LIVE_HOSTS = ["www.cohbyglobal.com", "cohbyglobal.com"];

export type Consent = "granted" | "denied";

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

let started = false;
let memoryConsent: Consent | null = null;

export const readConsent = (): Consent | null => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === "granted" || saved === "denied" ? saved : memoryConsent;
  } catch {
    return memoryConsent;
  }
};

const setDisabled = (disabled: boolean) => {
  (window as unknown as Record<string, unknown>)[`ga-disable-${MEASUREMENT_ID}`] = disabled;
};

const clearCookies = () => {
  const host = window.location.hostname;
  const domains = ["", host, `.${host.replace(/^www\./, "")}`];
  document.cookie.split(";").forEach((cookie) => {
    const name = cookie.split("=")[0].trim();
    if (!/^_ga(_|$)/.test(name)) return;
    domains.forEach((domain) => {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ""}`;
    });
  });
};

export const startAnalytics = () => {
  if (readConsent() !== "granted") return;
  setDisabled(false);
  if (started) return;
  started = true;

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

export const saveConsent = (consent: Consent) => {
  memoryConsent = consent;
  try {
    window.localStorage.setItem(STORAGE_KEY, consent);
  } catch {
    // Private browsing can block storage. The choice then lasts for this visit.
  }
  if (consent === "granted") {
    startAnalytics();
  } else {
    setDisabled(true);
    clearCookies();
  }
};

export const track = (event: AnalyticsEvent) => {
  if (readConsent() !== "granted") return;
  const { name, ...details } = event;
  window.gtag?.("event", name, details);
};

const OPEN_EVENT = "cohby:cookie-settings";

export const openCookieSettings = () => window.dispatchEvent(new Event(OPEN_EVENT));

export const onOpenCookieSettings = (handler: () => void) => {
  window.addEventListener(OPEN_EVENT, handler);
  return () => window.removeEventListener(OPEN_EVENT, handler);
};
