import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { startAnalytics } from "./lib/analytics";

startAnalytics();

const root = document.getElementById("root")!;
const path = window.location.pathname.replace(/\/+$/, "") || "/";

// The build puts each page's content in its HTML file (tools/prerender.mjs). Take that over when it is
// this page's. Unknown addresses arrive with the home page's file, and people who turn motion off need
// different starting styles, so both are drawn from scratch.
const usePageContent =
  root.dataset.page === path && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (usePageContent) {
  hydrateRoot(root, <App />);
} else {
  root.replaceChildren();
  createRoot(root).render(<App />);
}
document.documentElement.classList.remove("other-page");
