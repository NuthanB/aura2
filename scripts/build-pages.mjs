// Writes one HTML file per page (prenatal.html, contact.html, ...) from index.html, plus sitemap.xml.
// Each copy gets its own <head> tags and the page's real content, so search engines can read it without running JavaScript.
// assets/app.js then renders the same content again in the browser.
// Run after editing index.html or assets/app.js:  node scripts/build-pages.mjs
import assert from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const SITE = "https://www.aurabirthing.com"; // the live domain: the non-www address redirects here
const SKIP = new Set(["home", "login", "mom"]); // home is index.html; login/mom redirect to the Aura app
// Private steps, plus policy pages that still hold placeholder text: remove terms/privacy/refunds here once the real text is in.
const NOINDEX = new Set(["cart", "checkout", "done", "orders", "wishlist", "registered",
  "terms", "privacy", "refunds"]);
const root = new URL("..", import.meta.url).pathname;
const app = readFileSync(root + "assets/app.js", "utf8");
const shell = readFileSync(root + "index.html", "utf8");

// Run app.js against a stand-in DOM: every browser object is a do-nothing stub, except the elements we read back.
const stub = new Proxy(function () {}, {
  get: (_, k) => (k === Symbol.toPrimitive ? () => "" : k === Symbol.iterator ? [][Symbol.iterator].bind([]) : k === "length" ? 0 : stub),
  set: () => true, apply: () => stub, construct: () => stub,
});
const els = { "#app": {}, "#ft": { innerHTML: "" }, "#nv": {}, "#lg": {} };
for (const k in els) els[k] = new Proxy(els[k], { get: (t, p) => (p in t ? t[p] : stub) });
const noop = () => 0;
const ctx = {
  console, TextDecoder, URL, location: { hash: "", pathname: "/" }, navigator: stub, history: stub, localStorage: { getItem: () => null, setItem: noop },
  document: new Proxy({ querySelector: (s) => els[s] || stub, querySelectorAll: () => [] }, { get: (t, p) => (p in t ? t[p] : stub), set: () => true }),
  matchMedia: () => ({ matches: false, addEventListener: noop }), addEventListener: noop, dispatchEvent: noop, scrollTo: noop, scrollY: 0,
  setTimeout: noop, clearTimeout: noop, setInterval: noop, clearInterval: noop, requestAnimationFrame: noop,
  IntersectionObserver: stub, MutationObserver: stub, ResizeObserver: stub, Image: stub, HashChangeEvent: stub,
};
ctx.window = ctx;
const last = app.lastIndexOf("}");
vm.runInNewContext(app.slice(0, last) + "\nwindow.out={P,PG,CN,PR,FAQ,MAPQ,SEO,seoT,view,nav,IMGS,TEL,MAIL,APP}}", ctx);
const { P, PG, CN, PR, FAQ, MAPQ, SEO, seoT, view, nav, IMGS, TEL, MAIL, APP } = ctx.out;

const esc = (t) => String(t).replace(/<[^>]+>/g, "").replace(/&(?!\w+;)/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const url = (k) => SITE + (k === "home" ? "/" : "/" + k);
const desc = (k) => SEO[k]?.[1] || P[k].d || PG[k]?.sub || CN[k]?.d || PR[k]?.d || (P[k].story ? P[k].story[3] : P[k].blog?.[2]) || SEO.home[1];
const image = (k) => SITE + (IMGS["car|" + k + "|0"] || IMGS["cban|" + k] || IMGS[k + "|hero"] || IMGS["ban|" + k] || IMGS[P[k].blog?.[4]] || (P[k].story && IMGS["story|" + P[k].story[0]]) || IMGS["hero|0"]);
// Links render as #page and get real URLs in the browser; do the same here, and drop the editor-only upload buttons.
const clean = (html) => html
  .replace(/<button class="upl[^>]*>[\s\S]*?<\/button>/g, "")
  .replace(/href="#([\w-]+)"/g, (m, h) => (h === "login" || h === "mom" ? `href="${APP}"` : P[h] ? `href="${h === "home" ? "/" : "/" + h}"` : m));

const CITY = { "@type": "City", name: "Bengaluru", alternateName: "Bangalore" };
const ORG = {
  "@type": "ExerciseGym", "@id": SITE + "/#business", name: "Aura Birthing Partner", url: SITE + "/", telephone: TEL, email: MAIL,
  description: SEO.home[1], image: image("home"),
  address: { "@type": "PostalAddress", streetAddress: "3rd Floor, 320, 7th Main Rd, HRBR Layout 1st Block, Kalyan Nagar", addressLocality: "Bengaluru", addressRegion: "Karnataka", postalCode: "560043", addressCountry: "IN" },
  areaServed: CITY,
  hasMap: "https://www.google.com/maps/search/?api=1&query=" + MAPQ,
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "19:30" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "08:00", closes: "15:00" }],
  sameAs: ["https://www.instagram.com/aura.birthingpartner/", "https://www.facebook.com/aura.birthingpartner/"],
};
const schema = (k) => {
  const g = [ORG];
  if (k !== "home") g.push({ "@type": "BreadcrumbList", itemListElement: [["Home", "home"], [P[k].t, k]].map(([name, id], i) => ({ "@type": "ListItem", position: i + 1, name, item: url(id) })) });
  if (PG[k] || CN[k] || k === "online-prenatal-yoga") g.push({ "@type": "Service", name: P[k].t, description: desc(k), url: url(k), areaServed: CITY, provider: { "@id": ORG["@id"] } });
  if (k === "faq") g.push({ "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  if (P[k].blog) g.push({ "@type": "BlogPosting", headline: P[k].t, description: desc(k), image: image(k), url: url(k), author: { "@id": ORG["@id"] }, publisher: { "@id": ORG["@id"] } });
  return JSON.stringify({ "@context": "https://schema.org", "@graph": g }).replace(/</g, "\\u003c");
};
const head = (k) => {
  const t = esc(seoT(k)), d = esc(desc(k));
  return `<title>${t}</title>
<meta name="description" content="${d}">
${NOINDEX.has(k) ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url(k)}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Aura Birthing Partner">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${url(k)}">
<meta property="og:image" content="${SITE}/assets/media/3b693cd04595.jpg">
<meta name="twitter:card" content="summary">
<script type="application/ld+json">${schema(k)}</script>
${k === "home" || PG[k] || CN[k] ? `<link rel="preload" as="image" href="${image(k).slice(SITE.length)}" fetchpriority="high">\n` : ""}`;
};

nav();
const put = (html, re, text) => {
  assert(re.test(html), "index.html block not found: " + re);
  return html.replace(re, (_, a, b) => a + text + b);
};
const page = (k) => {
  let h = put(shell, /(<meta name="color-scheme"[^>]*>\n)[\s\S]*?(<link rel="preconnect")/, head(k));
  h = put(h, /(<a class="logo"[^>]*>)[\s\S]*?(<\/a>)/, els["#lg"].innerHTML);
  h = put(h, /(<nav class="links"[^>]*>)[\s\S]*?(<\/nav>)/, clean(els["#nv"].innerHTML));
  h = put(h, /(<main id="app">)[\s\S]*?(<\/main>)/, clean(view(k)));
  h = put(h, /(<footer id="ft">)[\s\S]*?(<\/footer>)/, clean(els["#ft"].innerHTML));
  if (!NOINDEX.has(k)) {
    assert.equal(h.match(/<h1[\s>]/g)?.length, 1, k + ": needs exactly one <h1>");
    assert(!/>undefined<|\[object |\bNaN\b/.test(h), k + ": broken text in the rendered page");
  }
  return h;
};

const pages = Object.keys(P).filter((k) => !SKIP.has(k));
const out = ["home", ...pages].map((k) => [k === "home" ? "index" : k, page(k)]); // render everything before writing anything
for (const [name, html] of out) writeFileSync(root + name + ".html", html);
writeFileSync(root + "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  ["home", ...pages].filter((k) => !NOINDEX.has(k)).map((k) => `  <url><loc>${url(k)}</loc></url>`).join("\n") +
  "\n</urlset>\n");
console.log(out.length, "pages written");
