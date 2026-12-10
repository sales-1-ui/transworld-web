// Cloudflare Worker for www.transworldimports.com.
//
// It answers only the requests routes.mjs gives to the new home page (the
// home page itself, the industry pages and their files) by fetching them from
// the Cloudflare Pages site. Every other request, and every form, goes
// straight to the current site, unchanged. The Worker never reads or stores
// cookies, logins, form data or customer details (the one cookie it sets,
// tw_newhome, only turns on the preview).
//
// Settings (wrangler.toml [vars]):
//   NEW_SITE  the Pages address, e.g. https://transworld-home.pages.dev
//   NEW_HOME  "on", "preview" or "off". "off" is the instant rollback.
import { route } from "./routes.mjs";

const PREVIEW_COOKIE = "tw_newhome";

function hasPreviewCookie(request) {
  return (request.headers.get("Cookie") ?? "").split(/;\s*/).includes(`${PREVIEW_COOKIE}=1`);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const mode = env.NEW_HOME ?? "off";

    // Preview: /?newhome=1 turns the new home page on for this browser, /?newhome=0 turns it off.
    if (mode === "preview" && url.pathname === "/" && url.searchParams.has("newhome")) {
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
