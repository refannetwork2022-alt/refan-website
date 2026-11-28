import { useEffect } from "react";

// Search engines and AI assistants: each page gets its own title, description and canonical link, and the whole
// site describes ReFAN as an organisation (schema.org NGO). Links are built from the address the site is opened on,
// so nothing here changes when ReFAN moves to its own domain.

const SITE_NAME = "ReFAN";
const DEFAULT_DESCRIPTION =
  "ReFAN is a refugee-led organization providing holistic continuity of care for orphaned children and widows in Dzaleka Refugee Camp, Malawi.";

const setMeta = (selector: string, attr: "name" | "property", key: string, content: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

const setCanonical = (url: string) => {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }
  link.href = url;
};

// Title shown in Google and in the browser tab, e.g. "Gallery | ReFAN - Dzaleka Refugee Camp".
export const usePageMeta = (title: string, description: string = DEFAULT_DESCRIPTION) => {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE_NAME} - Dzaleka Refugee Camp` : `${SITE_NAME} - Holistic Continuity of Care for Orphans & Widows in Dzaleka`;
    document.title = fullTitle;
    setMeta('meta[name="description"]', "name", "description", description);
    setMeta('meta[property="og:title"]', "property", "og:title", fullTitle);
    setMeta('meta[property="og:description"]', "property", "og:description", description);
    const url = `${window.location.origin}${window.location.pathname}`;
    setMeta('meta[property="og:url"]', "property", "og:url", url);
    setCanonical(url);
  }, [title, description]);
};

// schema.org description of ReFAN (from the details shown in the site footer and About page).
export const addOrganizationSchema = () => {
  if (document.getElementById("refan-schema")) return;
  const origin = window.location.origin;
  const data = {
    "@context": "https://schema.org",
    "@type": "NGO",
    name: "ReFAN - Resilient Foundation Assistance Network",
    alternateName: "ReFAN",
    url: `${origin}/`,
    logo: `${origin}/logo.png`,
    description: DEFAULT_DESCRIPTION,
    foundingDate: "2022",
    email: "refannetwork2022@gmail.com",
    telephone: "+265997561852",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Dzaleka Refugee Camp",
      addressRegion: "Dowa District",
      addressCountry: "MW",
    },
    areaServed: "Dzaleka Refugee Camp, Malawi",
    knowsAbout: ["Orphan care", "Support for widows", "Education support", "Bereavement support", "Refugee-led community support"],
    sameAs: ["https://www.linkedin.com/in/holistic-continuity-of-care-571586315"],
  };
  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.id = "refan-schema";
  script.textContent = JSON.stringify(data);
  document.head.appendChild(script);
};
