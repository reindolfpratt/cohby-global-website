/**
 * Last step of `npm run build`. Puts the real content of every page into its HTML file, so search engines,
 * link previews and AI assistants can read it without running any script.
 * Stops the build if a page comes out empty or points at a file that does not exist.
 */
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const DIST = new URL("../dist/", import.meta.url);
const SSR = new URL("../dist-ssr/", import.meta.url);
const EMPTY_ROOT = '<div id="root"></div>';
const MIN_WORDS = 80;

const { paths, render } = await import(new URL("entry-server.js", SSR));
const problems = [];

for (const path of paths) {
  const file = new URL(path === "/" ? "index.html" : `${path.slice(1)}.html`, DIST);
  const page = readFileSync(file, "utf8");
  const { html, structuredData } = render(path);

  const words = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  const headings = html.match(/<h1[\s>]/g)?.length ?? 0;
  if (!page.includes(EMPTY_ROOT)) problems.push(`${path}: no empty root element to fill`);
  if (words < MIN_WORDS) problems.push(`${path}: only ${words} words`);
  if (headings !== 1) problems.push(`${path}: ${headings} main headings, expected 1`);
  for (const [, asset] of html.matchAll(/(?:src|href)="\/(assets\/[^"]+)"/g)) {
    if (!existsSync(new URL(asset, DIST))) problems.push(`${path}: missing ${asset}`);
  }

  const labels = JSON.stringify(structuredData).replace(/</g, "\\u003c");
  writeFileSync(
    file,
    page
      .replace("</head>", () => `  <script type="application/ld+json">${labels}</script>\n  </head>`)
      .replace(EMPTY_ROOT, () => `<div id="root" data-page="${path}">${html}</div>`)
  );
  console.log(`${String(words).padStart(5)} words  ${path}`);
}

rmSync(SSR, { recursive: true, force: true });
if (problems.length) {
  console.error(`\nPages with problems:\n${problems.join("\n")}`);
  process.exit(1);
}
