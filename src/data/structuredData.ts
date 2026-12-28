import { CANADA_HUB, CANADA_ROUTES } from "./canadaRoutes";
import { PAGES, SITE_URL } from "./pageMeta";

/**
 * Labels that tell search engines who Cohby Global is and what each page answers (schema.org).
 * Everything here must also be visible on the page itself.
 */
const ORGANIZATION = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: "Cohby Global",
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/apple-touch-icon.png`,
  image: `${SITE_URL}/og-image.png`,
  description: "Guidance for people who want to move to Canada, study abroad or get a sponsored job in the UK.",
  email: "info@cohbyglobal.com",
  telephone: ["+13438832087", "+447700183557", "+233247049460"],
  sameAs: [
    "https://www.facebook.com/profile.php?id=100071205317842",
    "https://www.instagram.com/cohby_global/",
    "https://www.linkedin.com/company/cohby-global/",
  ],
};

const WEBSITE = {
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: "Cohby Global",
  url: `${SITE_URL}/`,
  inLanguage: "en-GB",
  publisher: { "@id": ORGANIZATION["@id"] },
};

const crumbs = (items: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: `${SITE_URL}${path}`,
  })),
});

const faqPage = (faqs: [string, string][]) => ({
  "@type": "FAQPage",
  mainEntity: faqs.map(([question, answer]) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
});

export const structuredData = (path: string) => {
  const graph: object[] = [ORGANIZATION, WEBSITE];
  const page = PAGES.find((entry) => entry.path === path);
  if (page) {
    graph.push({
      "@type": "WebPage",
      "@id": `${SITE_URL}${path}#page`,
      url: `${SITE_URL}${path}`,
      name: page.title,
      description: page.description,
      isPartOf: { "@id": WEBSITE["@id"] },
      about: { "@id": ORGANIZATION["@id"] },
    });
  }

  const route = CANADA_ROUTES.find((entry) => entry.path === path);
  if (route) {
    graph.push(
      crumbs([["Home", "/"], ["Move to Canada", CANADA_HUB.path], [route.name, route.path]]),
      faqPage(route.faqs)
    );
  } else if (path === CANADA_HUB.path) {
    graph.push(crumbs([["Home", "/"], ["Move to Canada", CANADA_HUB.path]]), faqPage(CANADA_HUB.faqs));
  }
  return { "@context": "https://schema.org", "@graph": graph };
};
