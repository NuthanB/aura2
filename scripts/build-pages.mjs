// Writes one HTML file per page (prenatal.html, contact.html, ...) from index.html, plus sitemap.xml.
// Each copy only swaps <title>, description and canonical; assets/app.js renders the page from the URL.
// Run after editing index.html or the page list in assets/app.js:  node scripts/build-pages.mjs
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const SITE = "https://aurabirthing.com";
const SKIP = new Set(["home", "login", "mom"]); // home is index.html; login/mom redirect to the Aura app
const root = new URL("..", import.meta.url).pathname;
const app = readFileSync(root + "assets/app.js", "utf8");
const shell = readFileSync(root + "index.html", "utf8");

// The page registry (P) and its sources are plain constants at the top of app.js: evaluate just that part.
const start = app.indexOf('const SELF=""');
const end = app.indexOf("\n", app.indexOf('[["blog-1"'));
const ctx = { out: null };
vm.runInNewContext(app.slice(start, end) + "\nout={P,PG,CN,PR}}", ctx);
const { P, PG, CN, PR } = ctx.out;

const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const desc = (k) => P[k].d || PG[k]?.sub || CN[k]?.d || PR[k]?.d || (P[k].story ? P[k].story[3] : P[k].blog?.[2]) || "";
const set = (html, k) => {
  const t = (k === "home" ? "" : P[k].t + " · ") + "Aura Birthing Partner";
  const d = desc(k) || "Prenatal and postnatal fitness, childbirth education and care for Moms in Bengaluru.";
  const url = SITE + (k === "home" ? "/" : "/" + k);
  return html
    .replace(/<title>[^<]*<\/title>[\s\S]*?(?=<link rel="preconnect")/,
      `<title>${esc(t)}</title>\n<meta name="description" content="${esc(d)}">\n<link rel="canonical" href="${url}">\n`);
};

const home = set(shell, "home");
if (!home.includes('<link rel="canonical"')) throw new Error("index.html <title> block not found");
writeFileSync(root + "index.html", home);
const pages = Object.keys(P).filter((k) => !SKIP.has(k));
for (const k of pages) writeFileSync(root + k + ".html", set(shell, k));

const noindex = new Set(["cart", "checkout", "done", "orders", "wishlist", "registered"]);
writeFileSync(root + "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  ["home", ...pages].filter((k) => !noindex.has(k))
    .map((k) => `  <url><loc>${SITE}${k === "home" ? "/" : "/" + k}</loc></url>`).join("\n") +
  "\n</urlset>\n");
console.log(pages.length + 1, "pages written");
