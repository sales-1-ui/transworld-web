// Run: node --test cloudflare/
// What the new home page answers, and that everything else reaches the current site.
import { test } from "node:test";
import assert from "node:assert/strict";
import { route } from "./routes.mjs";
import worker from "./worker.mjs";

const u = (p) => new URL(p, "https://www.transworldimports.com");
const r = (p, method = "GET", mode = "on", cookie = false) => route(u(p), method, mode, cookie);

test("the new site answers the home page, industry, category, search and product pages and their files", () => {
  for (const p of [
    "/",
    "/?utm_source=google&utm_medium=cpc",
    "/?gclid=abc",
    "/?fbclid=x",
    "/index.txt",
    "/__next._tree.txt",
    "/__next.__PAGE__.txt",
    "/_next/static/chunks/abc.js",
    "/home-assets/img/logo.png",
    "/home-assets/products/1001-10033.webp",
    "/industries/hotels-and-resorts/",
    "/industries/hotels-and-resorts/index.txt",
    "/item/?p=325843",
    "/item/index.txt",
    "/home-assets/data/item-index.json?v=abc",
    "/home-assets/data/items/12.json",
    "/home-assets/data/search.json?v=abc",
    "/shop/",
    "/shop/guest-bath/hair-dryers/",
    "/shop/guest-bath/hair-dryers/index.txt",
    "/search/",
    "/search/?q=bath%20towel",
  ])
    assert.equal(r(p), "new", p);
  assert.equal(r("/", "HEAD"), "new");
});

test("everything the current site does stays on the current site", () => {
  for (const p of [
    "/login.php",
    "/cart/cart.php",
    "/easy-quote.php",
    "/favourites.php",
    "/categories.php",
    "/categories/Amenities",
    "/categories.php?currency_sel=usd",
    "/shopping",
    "/searches.php",
    "/products/Food-|-Snacks",
    "/products.php?keywords=towel",
    "/product/323891/4700-0560125A/Amenities/Amenity-Collections",
    "/specials.php",
    "/news.php",
    "/faq.php",
    "/contact.php",
    "/company-2-About-Us",
    "/company-5-Terms--Conditions",
    "/news-7-Employment",
    "/inc/addToCart.php",
    "/inc/signLetter.php?signName=x",
    "/images/products/1025-24554D.jpg",
    "/img/trans_pix.png",
    "/css/style.css",
    "/js/jquery-2.1.3.min.js",
    "/index.php",
    "/favicon.ico",
    "/robots.txt",
    "/sitemap.xml",
    "/?currency_sel=usd",
    "/?currency_sel=cad&utm_source=x",
    "/?anything=1",
  ])
    assert.equal(r(p), "old", p);
});

test("forms always reach the current site, whatever the address", () => {
  for (const m of ["POST", "PUT", "PATCH", "DELETE", "OPTIONS"])
    for (const p of ["/", "/industries/hotels-and-resorts/", "/_next/x", "/login.php", "/cart/cart.php"])
      assert.equal(r(p, m), "old", `${m} ${p}`);
});

test("off sends everything to the current site; preview only with the cookie", () => {
  assert.equal(r("/", "GET", "off"), "old");
  assert.equal(r("/industries/hotels-and-resorts/", "GET", "off"), "old");
  assert.equal(r("/", "GET", "preview", false), "old");
  assert.equal(r("/", "GET", "preview", true), "new");
  assert.equal(r("/industries/hotels-and-resorts/", "GET", "preview", false), "new");
});

// The Worker with a stand-in for Cloudflare's fetch.
async function run(path, { method = "GET", env = { NEW_SITE: "https://home.pages.dev", NEW_HOME: "on" }, headers = {}, pages } = {}) {
  const calls = [];
  const real = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = typeof input === "string" || input instanceof URL ? String(input) : input.url;
    calls.push({ url, init, request: input instanceof Request ? input : null });
    if (url.startsWith("https://home.pages.dev")) {
      if (pages) return pages(url);
      return new Response("new", { status: 200, headers: { "Content-Type": "text/html" } });
    }
    return new Response("old", { status: 200 });
  };
  try {
    const res = await worker.fetch(new Request(u(path), { method, headers, body: method === "POST" ? "a=1" : undefined }), env);
    return { res, calls, body: method === "HEAD" ? "" : await res.text() };
  } finally {
    globalThis.fetch = real;
  }
}

test("worker: home page from Pages, without passing on the visitor's cookies", async () => {
  const { body, calls } = await run("/?utm_source=x", { headers: { Cookie: "PHPSESSID=secret" } });
  assert.equal(body, "new");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://home.pages.dev/?utm_source=x");
  assert.equal(new Headers(calls[0].init.headers).get("Cookie"), null);
});

test("worker: login and forms go to the current site untouched", async () => {
  const { body, calls } = await run("/", { method: "POST", headers: { Cookie: "PHPSESSID=s" } });
  assert.equal(body, "old");
  assert.equal(calls[0].request.method, "POST");
  assert.equal(calls[0].request.headers.get("Cookie"), "PHPSESSID=s");
  assert.equal((await run("/?currency_sel=usd")).body, "old");
});

test("worker: if Pages is down, the home page falls back to the current one", async () => {
  const down = () => new Response("err", { status: 503 });
  assert.equal((await run("/", { pages: down })).body, "old");
  const broken = () => {
    throw new Error("network");
  };
  assert.equal((await run("/", { pages: broken })).body, "old");
});

test("worker: redirects from Pages stay on the real domain", async () => {
  const redirect = () => new Response(null, { status: 308, headers: { Location: "https://home.pages.dev/industries/senior-living/" } });
  const { res } = await run("/industries/senior-living", { pages: redirect });
  assert.equal(res.status, 308);
  assert.equal(res.headers.get("Location"), "/industries/senior-living/");
});

test("worker: preview switch sets and clears its own cookie only", async () => {
  const env = { NEW_SITE: "https://home.pages.dev", NEW_HOME: "preview" };
  const on = await run("/?newhome=1", { env });
  assert.equal(on.res.status, 302);
  assert.match(on.res.headers.get("Set-Cookie"), /^tw_newhome=1;/);
  assert.equal((await run("/", { env })).body, "old");
  assert.equal((await run("/", { env, headers: { Cookie: "PHPSESSID=a; tw_newhome=1" } })).body, "new");
  const off = await run("/?newhome=0", { env });
  assert.match(off.res.headers.get("Set-Cookie"), /^tw_newhome=0;.*Max-Age=0/);
});

test("worker: without settings it changes nothing", async () => {
  assert.equal((await run("/", { env: {} })).body, "old");
});
