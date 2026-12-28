import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import AppContent from "./AppContent";
import { PAGES } from "./data/pageMeta";
import { structuredData } from "./data/structuredData";

/** Used by tools/prerender.mjs while building. Never sent to visitors. */
export const paths = ["/", ...PAGES.map((page) => page.path)];

export const render = (path: string) => ({
  html: renderToString(
    <StaticRouter location={path}>
      <AppContent />
    </StaticRouter>
  ),
  structuredData: structuredData(path),
});
