// Checks the built site (out/) for gaps before it goes live:
//  1. every file the pages load is one the Cloudflare Worker sends to this site
//     (cloudflare/routes.mjs), so nothing breaks on www.transworldimports.com;
//  2. there are no forms except the product search, which sends its words to
//     the current site with GET, and no password boxes: quotes, orders and
//     logins only ever happen on the current site;
//  3. the code never saves anything in the visitor's browser;
//  4. every page the current home page links to is still linked (parity).
// Run after a build: npm run check   (uses NEXT_PUBLIC_BASE_PATH like the build)
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { route } from "../cloudflare/routes.mjs";

const OUT = "out";
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const OLD = (process.env.NEXT_PUBLIC_OLD_SITE ?? "https://www.transworldimports.com").replace(/\/+$/, "");
const problems = [];

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else files.push(p);
  }
})(OUT);

// 1a. Top-level files and folders: each must be served by the Worker, or be one the host uses itself.
const HOST_ONLY = new Set([".nojekyll", "_headers", "404", "404.html", "_not-found"]);
for (const name of readdirSync(OUT)) {
  if (HOST_ONLY.has(name)) continue;
  const path = statSync(join(OUT, name)).isDirectory() ? `/${name}/x` : `/${name}`;
  if (name !== "index.html" && route(new URL(path, "https://x"), "GET") !== "new")
    problems.push(`out/${name}: the Worker would send /${name} to the current site, so it would never load`);
}

// 1b. Every local address the pages, page data and styles point at.
const local = new Map();
const note = (ref, file) => {
  if (!ref.startsWith("/") || ref.startsWith("//")) return;
  let path = ref.split(/[?#]/)[0];
  if (BASE && path.startsWith(BASE)) path = path.slice(BASE.length) || "/";
  if (!local.has(path)) local.set(path, file);
};
const oldLinks = new Set();
const external = new Set();
let forms = 0;
for (const file of files) {
  if (!/\.(html|txt|css)$/.test(file)) continue;
  const text = readFileSync(file, "utf8");
  for (const m of text.matchAll(/(?:href|src|action)="([^"]+)"/g)) note(m[1], file);
  for (const m of text.matchAll(/srcSet="([^"]+)"/gi)) m[1].split(",").forEach((s) => note(s.trim().split(" ")[0], file));
  for (const m of text.matchAll(/url\((["']?)(\/[^)"']+)\1\)/g)) note(m[2], file);
  // Page data (.txt) lists files as JSON strings.
  if (file.endsWith(".txt")) for (const m of text.matchAll(/"(\/(?:[\w$.-]+\/)*[\w$.-]+\.\w+)"/g)) note(m[1], file);
  for (const m of text.matchAll(/<(?:a|form)\b[^>]*\b(?:href|action)="(https?:\/\/[^"]+)"/g)) {
    if (m[1].startsWith(OLD)) oldLinks.add(m[1].slice(OLD.length));
    else external.add(m[1]);
  }

  if (file.endsWith(".html")) {
    for (const m of text.matchAll(/<form\b[^>]*>/g)) {
      forms++;
      const tag = m[0];
      const action = tag.match(/action="([^"]*)"/)?.[1] ?? "";
      const method = (tag.match(/method="([^"]*)"/)?.[1] ?? "get").toLowerCase();
      if (method !== "get" || action !== `${OLD}/products.php`)
        problems.push(`${relative(OUT, file)}: a form that isn't the product search: ${tag}`);
    }
    if (/<input\b[^>]*type="password"/.test(text)) problems.push(`${relative(OUT, file)}: has a password box`);
    if (/<input\b[^>]*name="(?!keywords")[^"]*"/.test(text)) problems.push(`${relative(OUT, file)}: has a form field other than the search's "keywords"`);
  }
}
for (const [path, file] of local) {
  if (route(new URL(path, "https://x"), "GET") !== "new")
    problems.push(`${relative(OUT, file)} loads ${path}, which the Worker would send to the current site`);
}

// 3. Nothing saved in the browser (our own code, not the framework's).
(function scan(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) scan(p);
    else if (/\.(ts|tsx)$/.test(name) && /\b(localStorage|sessionStorage|document\.cookie|indexedDB)\b/.test(readFileSync(p, "utf8")))
      problems.push(`${p}: saves something in the visitor's browser`);
  }
})("components");
for (const dir of ["app", "lib"]) {
  (function scan(d) {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) scan(p);
      else if (/\.(ts|tsx)$/.test(name) && /\b(localStorage|sessionStorage|document\.cookie|indexedDB)\b/.test(readFileSync(p, "utf8")))
        problems.push(`${p}: saves something in the visitor's browser`);
    }
  })(dir);
}

// 4. Parity: what the current home page links to (saved Dec 2026), minus its
// individual news posts (reached from News) and its dead Google+ link.
const PARITY_OLD = [
  "/login.php", "/cart/cart.php", "/easy-quote.php", "/favourites.php", "/categories.php",
  "/products.php?keywords=", "/products.php", "/specials.php", "/news.php", "/news.php#news_letter",
  "/faq.php", "/contact.php", "/company-2-About-Us", "/company-3-History", "/company-5-Terms--Conditions",
  "/categories.php?currency_sel=usd",
];
const PARITY_EXTERNAL = [
  "https://support.transworldimports.com",
  "https://vchat.transworldimports.com",
  "https://twitter.com/TWHosp",
  "https://www.facebook.com/Transworld-Imports-Hospitality-261748300687461/",
  "https://www.linkedin.com/company/transworld-hospitality-inc-",
];
for (const p of PARITY_OLD) if (!oldLinks.has(p)) problems.push(`parity: nothing links to ${OLD}${p}, which the current home page links to`);
for (const p of PARITY_EXTERNAL) if (!external.has(p)) problems.push(`parity: nothing links to ${p}, which the current home page links to`);

const pages = [...oldLinks].filter((p) => !/^\/(categories|products|product)\//.test(p)).sort();
console.log(`Checked ${files.length} files: ${local.size} local addresses, ${forms} forms, ${oldLinks.size} links to the current site.`);
console.log(`Current-site pages linked (besides categories and products):\n  ${pages.join("\n  ")}`);
if (problems.length) {
  const shown = problems.slice(0, 40);
  console.error(`\n${problems.length} problem(s):\n- ${shown.join("\n- ")}${problems.length > shown.length ? `\n- ...and ${problems.length - shown.length} more` : ""}`);
  process.exit(1);
}
console.log(`Parity with the current home page: ${PARITY_OLD.length + PARITY_EXTERNAL.length} links checked.`);
console.log("No gaps found.");
