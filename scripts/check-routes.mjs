// Checks the built site (out/) for gaps before it goes live:
//  1. every file the pages load is one the Cloudflare Worker sends to this site
//     (cloudflare/routes.mjs), so nothing breaks on www.transworldimports.com;
//  2. the only forms are the product search, which opens this site's own
//     /search/ page with GET (one field, q), "Add to Quote", which sends
//     exactly the current site's own fields to its Quote Basket, and the
//     login box, which sends exactly the current site's own login fields
//     (scripts/old-forms.mjs) straight to its login page. No other password
//     box, no other field, and no script from another site on any page:
//     quotes and orders happen on the current site, and nothing but the
//     browser ever touches a password. "Add to Quote" without leaving the
//     page sends exactly what the current site's own script sends. The Quote
//     Basket pages' new look (cloudflare/basket-look.mjs) is complete, loads
//     nothing missing and fits the current site's saved pages;
//  3. the code never saves anything in the visitor's browser;
//  4. every page the current home page links to is still linked (parity);
//  5. every link to this site's own pages and files leads to one that exists.
// Run after a build: npm run check   (uses NEXT_PUBLIC_BASE_PATH like the build)
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { route } from "../cloudflare/routes.mjs";
import { wrapOldPage } from "../cloudflare/basket-look.mjs";
import { ADD_IN_BACKGROUND, ADD_TO_BASKET, LOGIN, fieldProblems, formsIn } from "./old-forms.mjs";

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
let addButtons = 0;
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
    const where = relative(OUT, file);
    let rest = text;
    for (const f of formsIn(text)) {
      forms++;
      rest = rest.replace(f.html, "");
      const tag = f.html.match(/<form\b[^>]*>/)[0];
      if (f.method === "get" && f.action === `${BASE}/search/`) {
        if (f.fields.map((x) => x.name).join() !== "q") problems.push(`${where}: the search form has fields other than "q"`);
      } else if (f.method === "post" && f.action === `${OLD}${LOGIN.path}`) {
        for (const p of fieldProblems(f, LOGIN.fields)) problems.push(`${where}: login box doesn't match the current site's login (${p})`);
        if (f.fields.map((x) => x.name).join() !== LOGIN.fields.map((x) => x.name).join()) problems.push(`${where}: login box fields are out of order`);
      } else if (f.method === "post" && f.action === `${OLD}${ADD_TO_BASKET.action}`) {
        for (const p of fieldProblems(f, ADD_TO_BASKET.fields)) problems.push(`${where}: "Add to Quote" doesn't match the current site's (${p})`);
        const id = f.fields.find((x) => x.name === "productsID")?.value ?? "";
        if (!/^\d+$/.test(id)) problems.push(`${where}: "Add to Quote" sends "${id}", not a product number`);
        else addButtons++;
      } else problems.push(`${where}: a form that isn't the product search, the login box or "Add to Quote": ${tag}`);
    }
    if (/<input\b[^>]*type="password"/.test(rest)) problems.push(`${where}: has a password box outside the login box`);
    if (/<(?:input|textarea|select)\b[^>]*name="[^"]*"/.test(rest)) problems.push(`${where}: has a form field outside the search, login and Quote Basket forms`);
    for (const m of text.matchAll(/<script\b[^>]*\ssrc="([^"]+)"/g))
      if (/^(https?:)?\/\//.test(m[1])) problems.push(`${where}: loads a script from another site (${m[1]})`);
    if (/<iframe\b/i.test(text)) problems.push(`${where}: has an iframe`);
  }
}
for (const [path, file] of local) {
  if (route(new URL(path, "https://x"), "GET") !== "new")
    problems.push(`${relative(OUT, file)} loads ${path}, which the Worker would send to the current site`);
}

// 2b. "Add to Quote" without leaving the page (components/AddToQuote.tsx)
// sends the same fields, with the same fixed values, as the current site's
// own script (ADD_IN_BACKGROUND), to the same address and nowhere else.
{
  const js = files.filter((f) => f.endsWith(".js")).map((f) => [f, readFileSync(f, "utf8")]);
  const senders = js.filter(([, t]) => t.includes(ADD_IN_BACKGROUND.path));
  if (senders.length !== 1) problems.push(`"Add to Quote" in the background: expected one script that sends to ${ADD_IN_BACKGROUND.path}, found ${senders.length}`);
  for (const [f, t] of senders) {
    const body = t.match(/URLSearchParams\(\{([^}]*)\}\)/)?.[1] ?? "";
    const sent = [...body.matchAll(/(\w+):("([^"]*)"|[\w$]+)/g)].map((m) => [m[1], m[3] ?? null]);
    const expected = Object.entries(ADD_IN_BACKGROUND.fields);
    if (JSON.stringify(sent) !== JSON.stringify(expected))
      problems.push(`${relative(OUT, f)}: "Add to Quote" in the background sends ${JSON.stringify(sent)}, not the current site's ${JSON.stringify(expected)}`);
  }
}

// 2c. The new look for the current site's Quote Basket pages
// (cloudflare/basket-look.mjs): the header and footer file is complete, holds
// no script but ours, everything it loads exists, and it fits the current
// site's pages as saved in cloudflare/fixtures/.
{
  const file = join(OUT, "home-assets", "basket-look.json");
  let look = null;
  try {
    look = JSON.parse(readFileSync(file, "utf8"));
  } catch {
    problems.push(`${file}: missing or not readable (npm run build makes it)`);
  }
  if (look) {
    const ours = `${BASE}/home-assets/basket-look.js?v=`;
    const scripts = [...(look.top + look.bottom).matchAll(/<script\b[^>]*>/g)].map((m) => m[0]);
    if (scripts.length !== 1 || !scripts[0].includes(`src="${ours}`)) problems.push(`${file}: scripts other than basket-look.js: ${scripts.join(" ")}`);
    if (!/<header\b/.test(look.top) || !look.top.includes('aria-controls="') || !look.top.includes(`/cart/cart.php"`))
      problems.push(`${file}: the header is missing its login box or Quote Basket link`);
    if (!/<footer\b/.test(look.bottom) || !look.bottom.includes('aria-label="Quick links"')) problems.push(`${file}: the footer or phone tab bar is missing`);
    if (/<form\b(?![^>]*role="search")(?![^>]*\/login\.php)/.test(look.top + look.bottom)) problems.push(`${file}: has a form other than the search and the login box`);
    for (const m of (look.head + look.top + look.bottom).matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      if (m[1].startsWith("//")) continue;
      note(m[1], file);
      let path = m[1].split(/[?#]/)[0];
      if (BASE && path.startsWith(BASE)) path = path.slice(BASE.length) || "/";
      if (/\.(css|js|woff2|png)$/.test(path) && !existsSync(join(OUT, path))) problems.push(`${file}: loads ${path}, which doesn't exist`);
    }
    for (const name of readdirSync("cloudflare/fixtures"))
      if (!wrapOldPage(readFileSync(join("cloudflare/fixtures", name), "utf8"), look)) problems.push(`${file}: doesn't fit the saved page cloudflare/fixtures/${name}`);
  }
  const js = readFileSync("public/home-assets/basket-look.js", "utf8");
  if (/\b(localStorage|sessionStorage|document\.cookie|indexedDB|fetch|XMLHttpRequest|sendBeacon)\b/.test(js))
    problems.push("public/home-assets/basket-look.js: saves something in the browser or sends something somewhere");
  if (/\.(value|name|action|method)\s*=[^=]|setAttribute\(\s*["'](name|value|action|method|form)["']|\.submit\(/.test(js))
    problems.push("public/home-assets/basket-look.js: changes a form field or sends a form");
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
// individual news posts (reached from News) and its social links (Google+,
// X, Facebook, LinkedIn: left out on purpose, Dec 2026). Its search form
// (/products.php) and "Show All Items" (/products.php?keywords=) are this
// site's own search and All Categories now (PARITY_NEW).
const PARITY_OLD = [
  "/login.php", "/cart/cart.php", "/easy-quote.php", "/favourites.php", "/categories.php",
  "/specials.php", "/news.php", "/news.php#news_letter",
  "/faq.php", "/contact.php", "/company-2-About-Us", "/company-3-History", "/company-5-Terms--Conditions",
  "/categories.php?currency_sel=usd",
];
const PARITY_NEW = ["/shop/", "/search/"];
const PARITY_EXTERNAL = [
  "https://support.transworldimports.com",
  "https://vchat.transworldimports.com",
];
for (const p of PARITY_OLD) if (!oldLinks.has(p)) problems.push(`parity: nothing links to ${OLD}${p}, which the current home page links to`);
for (const p of PARITY_EXTERNAL) if (!external.has(p)) problems.push(`parity: nothing links to ${p}, which the current home page links to`);
for (const p of PARITY_NEW) if (!local.has(p)) problems.push(`parity: nothing links to this site's ${p}, which stands in for the current site's own`);

// 5. Every local address is a file in out/ (a folder means its index.html).
let missing = 0;
for (const [path, file] of local) {
  const target = join(OUT, decodeURIComponent(path));
  const found = path.endsWith("/") ? existsSync(join(target, "index.html")) : existsSync(target) && statSync(target).isFile();
  if (!found && missing++ < 20) problems.push(`${relative(OUT, file)} links to ${path}, which doesn't exist`);
}

const pages = [...oldLinks].filter((p) => !/^\/(categories|products|product)\//.test(p)).sort();
console.log(`Checked ${files.length} files: ${local.size} local addresses, ${forms} forms (${addButtons} "Add to Quote"), ${oldLinks.size} links to the current site.`);
console.log(`Current-site pages linked (besides categories and products):\n  ${pages.join("\n  ")}`);
if (problems.length) {
  const shown = problems.slice(0, 40);
  console.error(`\n${problems.length} problem(s):\n- ${shown.join("\n- ")}${problems.length > shown.length ? `\n- ...and ${problems.length - shown.length} more` : ""}`);
  process.exit(1);
}
console.log(`Parity with the current home page: ${PARITY_OLD.length + PARITY_EXTERNAL.length + PARITY_NEW.length} links checked.`);
console.log(`All ${local.size} links to this site's own pages and files lead somewhere.`);
console.log("No gaps found.");
