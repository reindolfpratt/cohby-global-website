import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { PAGES, SITE_URL, type PageMeta } from "./src/data/pageMeta";

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Replaces exactly one match, and fails the build if index.html has changed shape. */
const swap = (html: string, pattern: RegExp, value: string) => {
  if (!pattern.test(html)) throw new Error(`static-pages: index.html has nothing matching ${pattern}`);
  return html.replace(pattern, (_match, before: string, after: string) => `${before}${value}${after}`);
};

const pageHtml = (home: string, page: PageMeta) => {
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  const url = `${SITE_URL}${page.path}`;
  let html = swap(home, /(<title>)[^<]*(<\/title>)/, title);
  html = swap(html, /(<link rel="canonical" href=")[^"]*(")/, url);
  html = swap(html, /(<meta property="og:url" content=")[^"]*(")/, url);
  for (const name of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
    html = swap(html, new RegExp(`(<meta ${name} content=")[^"]*(")`), description);
  }
  for (const name of ['property="og:title"', 'name="twitter:title"']) {
    html = swap(html, new RegExp(`(<meta ${name} content=")[^"]*(")`), title);
  }
  return html;
};

/**
 * GitHub Pages answers 404 for any address without a file. This writes
 * programs.html, about-us.html and so on, which it serves at /programs with a 200.
 */
const staticPages = (): Plugin => ({
  name: "static-pages",
  apply: (config, { command }) => command === "build" && !config.build?.ssr,
  enforce: "post",
  generateBundle: {
    order: "post",
    handler(_options, bundle) {
      const index = bundle["index.html"];
      if (!index || index.type !== "asset") throw new Error("static-pages: index.html was not built");
      const home = index.source.toString();
      for (const page of PAGES) {
        this.emitFile({ type: "asset", fileName: `${page.path.slice(1)}.html`, source: pageHtml(home, page) });
      }
      const urls = ["/", ...PAGES.map((page) => page.path)];
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
          .map((url) => `  <url><loc>${SITE_URL}${url}</loc></url>`)
          .join("\n")}\n</urlset>\n`,
      });
    },
  },
});

export default defineConfig({
  base: "/",  // Use "/" if using custom domain, or "/repo-name/" if using github.io
  plugins: [react(), staticPages()],
  // The build-time copy of the site bundles its libraries, so Node can run it as one file.
  ssr: { noExternal: true },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
