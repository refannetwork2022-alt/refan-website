import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { addOrganizationSchema } from "./lib/seo";

// The site used "#/page" links until Nov 2026 (search engines saw only one page). Links shared before then
// (/#/stories, /?story=ID#/stories, /#/admin-access/TOKEN...) are turned into the clean form before the app starts.
const { hash, search, pathname } = window.location;
if (hash.startsWith("#/")) {
  const [hashPath, hashQuery = ""] = hash.slice(1).split("?");
  const params = new URLSearchParams(search);
  new URLSearchParams(hashQuery).forEach((value, key) => params.set(key, value));
  const query = params.toString();
  const path = hashPath === "/" && pathname !== "/" ? pathname : hashPath;
  window.history.replaceState(null, "", `${path}${query ? `?${query}` : ""}`);
}

addOrganizationSchema();

createRoot(document.getElementById("root")!).render(<App />);
