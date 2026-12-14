// The daily robot check. It looks at the current site's login page, Easy
// Quote form, Quote Basket and one product page's Request Quote form and
// add-in-the-background script, and fails (so GitHub emails a warning) if any
// of them no longer asks for what this site expects (scripts/old-forms.mjs).
//
// It only reads the four pages, like any visitor: it never logs in, never
// adds to the basket, never sends a quote and never types anything.
//
// Runs every morning from .github/workflows/old-site-check.yml, or by hand:
//   node scripts/check-old-forms.mjs
import { readFileSync } from "node:fs";
import { ADD_IN_BACKGROUND, ADD_TO_BASKET, BASKET, LOGIN, QUOTE, backgroundAddIn, backgroundAddProblems, fieldProblems, formsIn } from "./old-forms.mjs";

const OLD = (process.env.NEXT_PUBLIC_OLD_SITE ?? "https://www.transworldimports.com").replace(/\/+$/, "");
const problems = [];
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/** One page, read like a visitor would. Returns its HTML, or null (with a problem noted). */
async function read(path) {
  let res, html;
  try {
    res = await fetch(OLD + path, {
      headers: { "user-agent": "Mozilla/5.0 (compatible; transworld-web daily form check)", accept: "text/html" },
      signal: AbortSignal.timeout(30_000),
    });
    html = await res.text();
  } catch (e) {
    problems.push(`${path}: couldn't reach the page (${e.cause?.code ?? e.message}). The site may be down.`);
    return null;
  }
  if (res.status !== 200) {
    const blocked = /just a moment|cf-chl|attention required/i.test(html);
    problems.push(
      blocked
        ? `${path}: Cloudflare stopped the robot with a "are you a person?" page (${res.status}). The page itself may be fine; allow this check in Cloudflare or ignore this warning.`
        : `${path}: the page answered ${res.status} instead of opening.`,
    );
    return null;
  }
  const landed = new URL(res.url).pathname;
  if (landed !== path) problems.push(`${path}: now sends visitors to ${landed} instead.`);
  return html;
}

const sameAction = (action, path) => ["", path, path.replace(/^\//, ""), OLD + path].includes(action.split("?")[0]);

// 1. Login: our login box sends exactly these fields to this page.
const login = await read(LOGIN.path);
if (login) {
  const form = formsIn(login).find((f) => f.fields.some((x) => x.type === "password"));
  if (!form) problems.push(`${LOGIN.path}: the login form is gone.`);
  else {
    if (form.method !== "post") problems.push(`${LOGIN.path}: the login form now sends with ${form.method.toUpperCase()}, not POST.`);
    if (!sameAction(form.action, LOGIN.path)) problems.push(`${LOGIN.path}: the login form now sends to "${form.action}".`);
    for (const p of fieldProblems(form, LOGIN.fields)) problems.push(`${LOGIN.path}: ${p}.`);
  }
}
await pause(2000);

// 2. Easy Quote, with its picture code.
const quote = await read(QUOTE.path);
if (quote) {
  const form = formsIn(quote).find((f) => f.fields.some((x) => x.name === "secretNumber" || x.name === "fname"));
  if (!form) problems.push(`${QUOTE.path}: the quote form is gone.`);
  else {
    if (form.method !== "post") problems.push(`${QUOTE.path}: the quote form now sends with ${form.method.toUpperCase()}, not POST.`);
    if (!sameAction(form.action, QUOTE.path)) problems.push(`${QUOTE.path}: the quote form now sends to "${form.action}".`);
    for (const p of fieldProblems(form, QUOTE.fields)) problems.push(`${QUOTE.path}: ${p}.`);
    if (!form.images.some((src) => src.split("?")[0].endsWith(QUOTE.pictureCode)))
      problems.push(`${QUOTE.path}: the picture code (${QUOTE.pictureCode}) has changed or gone.`);
  }
}
await pause(2000);

// 3. The Quote Basket page still opens and still posts back to itself.
const basket = await read(BASKET.path);
if (basket && !formsIn(basket).some((f) => f.method === "post" && sameAction(f.action, BASKET.action)))
  problems.push(`${BASKET.path}: the Quote Basket form has changed.`);
await pause(2000);

// 4. A product page's "Request Quote" form, which our "Add to Quote" buttons
//    copy, and its script that adds without leaving the page, which they use
//    once this site shares the current site's address. Uses the first
//    hand-picked home-page product.
const catalog = JSON.parse(readFileSync(new URL("../data/catalog.json", import.meta.url)));
const home = JSON.parse(readFileSync(new URL("../data/home.json", import.meta.url)));
const bySku = new Map(catalog.products.map((p) => [p.sku, p]));
const sample = home.rows.flatMap((r) => r.skus).map((s) => bySku.get(s)).find(Boolean);
const productPage = sample && (await read(sample.oldUrl));
if (productPage) {
  const form = formsIn(productPage).find((f) => f.method === "post" && sameAction(f.action, ADD_TO_BASKET.action));
  if (!form) problems.push(`${sample.oldUrl}: the product page's Request Quote form is gone.`);
  else {
    for (const p of fieldProblems(form, ADD_TO_BASKET.fields)) problems.push(`${sample.oldUrl} (Request Quote): ${p}.`);
    const id = form.fields.find((x) => x.name === "productsID")?.value;
    if (id !== sample.id) problems.push(`${sample.oldUrl}: Request Quote now sends product number "${id}", not "${sample.id}".`);
  }
  for (const p of backgroundAddProblems(backgroundAddIn(productPage)))
    problems.push(`${sample.oldUrl} (adding to the Quote Basket without leaving the page, ${ADD_IN_BACKGROUND.path}): ${p}.`);
}

if (problems.length) {
  console.error(`The current site's forms changed (${problems.length}):`);
  for (const p of problems) console.error(`- ${p}`);
  console.error(
    "\nWhat to do: check the login box (components/LoginBox.tsx), the Add to Quote buttons" +
      " (components/AddToQuote.tsx) and the lists in scripts/old-forms.mjs" +
      " against the current site's pages, then update them. Until then, customers can still log in on" +
      ` the current site itself: ${OLD}${LOGIN.path}`,
  );
  process.exit(1);
}
console.log(`All good: the login page, Easy Quote form, Quote Basket and a product's Request Quote form and script on ${OLD} still ask for the same things.`);
