// Which requests the new site answers: the home page, industry pages, category
// pages (/shop/), search (/search/), product pages (/item/) and their files.
// Everything else goes, untouched, to the current site, so its login, Quote
// Basket, Easy Quote, its own category, search and product pages, and every
// form keep working exactly as they do today.
//
// Shared by the Worker (worker.mjs) and the checks (routes.test.mjs and
// scripts/check-routes.mjs), so they can't drift apart.

/** Folders and files the new site owns. None of them exist on the current site (checked: all 404 there). */
export const NEW_PREFIXES = ["/_next/", "/home-assets/", "/industries/", "/item/", "/shop/", "/search/"];
/** Next.js page data for the home page, fetched when moving between new pages. */
export const NEW_ROOT_FILES = /^\/(index\.txt|__next\.[\w.$-]+\.txt)$/;

/**
 * Query parameters that only track visits (ads, email links). The home page
 * ignores them. Any other parameter (like ?currency_sel=usd) is something the
 * current site's home page acts on, so that request goes to the current site.
 */
const TRACKING = /^(utm_\w+|gclid|gbraid|wbraid|fbclid|msclkid|mc_cid|mc_eid|_ga|_gl)$/;

/**
 * The current site's Quote Basket pages: the Quote Basket and the Send Request
 * steps. The current site still answers them (route() says "old"); the Worker
 * only gives the page it sends back the new look (basket-look.mjs).
 */
export const BASKET_PREFIX = "/cart/";

/**
 * Whether the Worker gives this request's page the new look.
 * mode: "on" (everyone), "preview" (only browsers that opened /?newhome=1),
 * anything else (no one: the pages look as they do today).
 * Only page loads (GET) and form sends (POST): the form still goes, untouched,
 * to the current site, and only the page it answers with is restyled.
 */
export function basketLook(url, method, mode = "off", previewCookie = false) {
  if (mode !== "on" && mode !== "preview") return false;
  if (mode === "preview" && !previewCookie) return false;
  if (method !== "GET" && method !== "POST") return false;
  return url.pathname.startsWith(BASKET_PREFIX);
}

/**
 * "new": the new site answers. "old": the current site answers.
 * mode: "on" (new home for everyone), "preview" (new home only for people who
 * opened /?newhome=1), "off" (the current site answers everything).
 */
export function route(url, method, mode = "on", previewCookie = false) {
  if (mode === "off") return "old";
  // Only plain page and file requests. A form sent to any address goes to the current site.
  if (method !== "GET" && method !== "HEAD") return "old";
  const path = url.pathname;
  if (NEW_PREFIXES.some((p) => path.startsWith(p))) return "new";
  if (NEW_ROOT_FILES.test(path)) return "new";
  if (path !== "/") return "old";
  const keys = [...url.searchParams.keys()];
  if (keys.some((k) => !TRACKING.test(k))) return "old";
  if (mode === "preview" && !previewCookie) return "old";
  return "new";
}
