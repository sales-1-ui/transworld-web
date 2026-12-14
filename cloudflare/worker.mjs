// Cloudflare Worker for www.transworldimports.com.
//
// It answers the requests routes.mjs gives to the new site (the home page, the
// industry, category, search and product pages and their files) by fetching
// them from the Cloudflare Pages site. Every other request, and every form,
// goes straight to the current site, unchanged.
//
// The current site's Quote Basket pages (/cart/...) also go to the current
// site unchanged: the request, its cookies and any form it sends. Only the
// page the current site answers with gets the new look (basket-look.mjs): the
// Worker reads that page in memory to put the new header and footer around it
// and sends it on. It keeps nothing: no logging, no storage, no caching. If
// anything about the page is unexpected, the page goes out exactly as the
// current site sent it.
//
// Apart from that, the Worker never reads cookies, logins, form data or
// customer details (the one cookie it sets, tw_newhome, only turns on the
// preview).
//
// Settings (wrangler.toml [vars]):
//   NEW_SITE    the Pages address, e.g. https://transworld-home.pages.dev
//   NEW_HOME    "on", "preview" or "off". "off" is the instant rollback.
//   NEW_BASKET  the Quote Basket's new look: "on", "preview" or "off".
import { basketLook, route } from "./routes.mjs";
import { TITLES, wrapOldPage } from "./basket-look.mjs";

const PREVIEW_COOKIE = "tw_newhome";

function hasPreviewCookie(request) {
  return (request.headers.get("Cookie") ?? "").split(/;\s*/).includes(`${PREVIEW_COOKIE}=1`);
}

// The new header and footer for the Quote Basket pages, from the new site's
// build. Kept for five minutes, so most pages don't wait for it.
const LOOK_TTL = 5 * 60 * 1000;
let lookCache = null;
export function forgetLook() {
  lookCache = null;
}
async function getLook(env) {
  const url = new URL("/home-assets/basket-look.json", env.NEW_SITE).href;
  if (lookCache && lookCache.url === url && Date.now() - lookCache.at < LOOK_TTL) return lookCache.look;
  try {
    const res = await fetch(url, { cf: { cacheTtl: 300, cacheEverything: true } });
    if (!res.ok) return null;
    const look = await res.json();
    if (!["head", "top", "bottom", "bodyClass"].every((k) => typeof look?.[k] === "string")) return null;
    lookCache = { url, at: Date.now(), look };
    return look;
  } catch {
    return null;
  }
}

/** The current site answers; its page gets the new look if it's one we can safely restyle. */
async function withBasketLook(request, env, url) {
  const res = await fetch(request);
  const type = res.headers.get("Content-Type") ?? "";
  const charset = /charset=([^;]+)/i.exec(type)?.[1]?.trim().toLowerCase();
  if (res.status !== 200 || !/^text\/html\b/i.test(type) || (charset && charset !== "utf-8")) return res;
  const look = await getLook(env);
  if (!look) return res;
  const html = await res.text();
  let page = null;
  try {
    page = wrapOldPage(html, look, { title: TITLES[url.pathname] });
  } catch {
    page = null;
  }
  const headers = new Headers(res.headers);
  headers.delete("Content-Length");
  headers.delete("Content-Encoding");
  return new Response(page ?? html, { status: res.status, statusText: res.statusText, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const mode = env.NEW_HOME ?? "off";
    const basketMode = env.NEW_BASKET ?? "off";

    // Preview: /?newhome=1 turns the new pages on for this browser, /?newhome=0 turns them off.
    if ((mode === "preview" || basketMode === "preview") && url.pathname === "/" && url.searchParams.has("newhome")) {
      const on = url.searchParams.get("newhome") === "1";
      return new Response(null, {
        status: 302,
        headers: {
          Location: "/",
          "Set-Cookie": `${PREVIEW_COOKIE}=${on ? "1" : "0"}; Path=/; Max-Age=${on ? 86400 * 30 : 0}; Secure; SameSite=Lax`,
          "Cache-Control": "no-store",
        },
      });
    }

    if (basketLook(url, request.method, basketMode, hasPreviewCookie(request))) return withBasketLook(request, env, url);

    if (route(url, request.method, mode, hasPreviewCookie(request)) === "old") return fetch(request);

    const target = new URL(url.pathname + url.search, env.NEW_SITE);
    let res;
    try {
      res = await fetch(target, { method: request.method, headers: { Accept: request.headers.get("Accept") ?? "*/*" } });
    } catch (err) {
      res = null;
    }
    // If the new site is ever down, the home page falls back to the current one.
    if (url.pathname === "/" && (!res || res.status >= 500)) return fetch(request);
    if (!res) return new Response("Temporarily unavailable", { status: 502 });

    // Keep visitors on this domain if the new site redirects (e.g. /industries/x to /industries/x/).
    const headers = new Headers(res.headers);
    const loc = headers.get("Location");
    if (loc) {
      const to = new URL(loc, target);
      if (to.origin === target.origin) headers.set("Location", to.pathname + to.search + to.hash);
    }
    // The preview must not be cached for everyone.
    if (mode === "preview" && url.pathname === "/") headers.set("Cache-Control", "private, no-store");
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  },
};
