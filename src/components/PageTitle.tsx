import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { HOME_TITLE, PAGES, SITE_URL } from "@/data/pageMeta";

/** Keeps the tab title and canonical link right when people move between pages. */
const PageTitle = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = pathname.replace(/\/+$/, "") || "/";
    const page = PAGES.find((entry) => entry.path === path);
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    document.title = page?.title ?? (path === "/" ? HOME_TITLE : "Page not found | Cohby Global");
    if (canonical) canonical.href = `${SITE_URL}${page?.path ?? "/"}`;
  }, [pathname]);

  return null;
};

export default PageTitle;
