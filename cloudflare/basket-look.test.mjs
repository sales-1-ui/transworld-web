// Run: node --test cloudflare/
// The new look around the current site's Quote Basket pages: everything the
// current site sends stays, only the frame and the styles change, and anything
// unexpected goes out unchanged.
//
// fixtures/: the current site's pages as a guest saw them in December 2026
// (an empty Quote Basket, one with a product in it, and the first Send Request
// step, blank).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LAYERS, TITLES, lookFromShell, tokens, wrapOldPage, wrapProblems } from "./basket-look.mjs";
import { basketLook } from "./routes.mjs";
import worker, { forgetLook } from "./worker.mjs";

const fixture = (name) => readFileSync(new URL(`fixtures/${name}`, import.meta.url), "utf8");
const PAGES = {
  "cart-empty.html": fixture("cart-empty.html"),
  "cart-one-item.html": fixture("cart-one-item.html"),
  "send-request-step-1.html": fixture("send-request-step-1.html"),
};
const LOOK = {
  head: '<link rel="stylesheet" href="/_next/site.css"><link rel="stylesheet" href="/home-assets/basket-look.css?v=1">',
  top: '<div class="tw-chrome" style="display:contents"><header id="new-header">New header</header></div>',
  bottom: '<div class="tw-chrome" style="display:contents"><footer id="new-footer">New footer</footer></div><script src="/home-assets/basket-look.js?v=1" defer></script>',
  bodyClass: "font_variable font-sans text-slate-900",
};
const count = (s, part) => s.split(part).length - 1;
const scriptsOf = (html) =>
  tokens(html)
    .filter((t) => t.type === "start" && t.name === "script")
    .map((t) => t.raw + t.content + t.endRaw);
const formsOf = (html) => [...html.matchAll(/<form\b[\s\S]*?<\/form>/gi)].map((m) => m[0]);

test("the page splitter gives back every page byte for byte", () => {
  for (const [name, html] of Object.entries(PAGES))
    assert.equal(tokens(html).map((t) => t.raw + (t.content ?? "") + (t.endRaw ?? "")).join(""), html, name);
  const odd = '<!doctype html><p a="x>y" b=\'1\'>a < b</p><script>if (a<b) document.write("<div>")</script><!-- <div> -->';
  assert.equal(tokens(odd).map((t) => t.raw + (t.content ?? "") + (t.endRaw ?? "")).join(""), odd);
});

test("each page the current site sends today can be given the new look", () => {
  for (const [name, html] of Object.entries(PAGES)) {
    assert.deepEqual(wrapProblems(html), [], name);
    assert.ok(wrapOldPage(html, LOOK), name);
  }
});

test("the new header and footer go around the page, and the old ones are hidden", () => {
  for (const [name, html] of Object.entries(PAGES)) {
    const page = wrapOldPage(html, LOOK, { title: TITLES["/cart/cart.php"] });
    assert.equal(count(page, LOOK.top), 1, name);
    assert.equal(count(page, LOOK.bottom), 1, name);
    assert.ok(page.indexOf(LOOK.top) < page.indexOf('id="body_right"'), `${name}: new header before the content`);
    assert.ok(page.indexOf(LOOK.bottom) > page.indexOf('id="body_right"'), `${name}: new footer after the content`);
    assert.match(page, /<body class="tw-basket font_variable font-sans text-slate-900">/, name);
    assert.ok(page.includes(`<head>\n\t<style data-tw-layers>${LAYERS}</style>`) || page.includes(`<head><style data-tw-layers>${LAYERS}</style>`), `${name}: layer order first`);
    assert.ok(page.indexOf(LOOK.head) < page.indexOf("</head>"), name);
    assert.match(page, /<title>Quote Basket \| Transworld Imports \/ Hospitality<\/title>/, name);
    for (const old of ['<div id="top_section"', '<div id="body_left"', "<footer", '<div class="bottom"']) {
      const at = page.indexOf(old);
      const tag = page.slice(at, page.indexOf(">", at) + 1);
      assert.match(tag, / hidden="" style="display:none !important" data-tw-old=""/, `${name}: ${old}`);
    }
    assert.doesNotMatch(page.slice(page.indexOf('<div id="body_right"'), page.indexOf('<div id="body_right"') + 60), /hidden/, name);
  }
});

test("every script and every form stays exactly as the current site sent it", () => {
  for (const [name, html] of Object.entries(PAGES)) {
    const page = wrapOldPage(html, LOOK);
    const ours = '<script src="/home-assets/basket-look.js?v=1" defer></script>';
    assert.deepEqual(scriptsOf(page).filter((s) => s !== ours), scriptsOf(html), name);
    const forms = formsOf(html);
    assert.ok(forms.length >= 3, name);
    // (The hidden side menu's form holds a <style> block, which moves to the lowest layer like the rest.)
    const unlayered = page.replace(/<style>@layer twold\{([\s\S]*?)\n\}<\/style>/g, "<style>$1</style>");
    for (const form of forms) assert.ok(unlayered.includes(form), `${name}: ${form.slice(0, 60)}`);
    assert.equal(formsOf(page).length, forms.length, name);
  }
  // The Quote Basket's own form, field by field.
  const basket = wrapOldPage(PAGES["cart-one-item.html"], LOOK);
  for (const field of ['name="processSafeFormCart" id="processSafeFormCart" value="2"', 'name="del_55696"', 'name="qty_55696"', 'onclick="recalculateCart(); return false;"', "self.location.href='/cart/checkout.php'"])
    assert.ok(basket.includes(field), field);
  const send = wrapOldPage(PAGES["send-request-step-1.html"], LOOK);
  for (const field of ['name="fname"', 'name="billingCountry"', 'name="SpecialInstructions"', 'name="processSafeForm" id="processSafeForm" value="2"', 'type="submit"'])
    assert.ok(send.includes(field), field);
});

test("the current site's styles move to the lowest layer; its icon makes way for the new one", () => {
  const page = wrapOldPage(PAGES["send-request-step-1.html"], LOOK);
  const links = tokens(page).filter((t) => t.type === "start" && t.name === "link" && /stylesheet/.test(t.attrs.rel ?? ""));
  assert.deepEqual(
    links.map((t) => t.attrs.href),
    ["/_next/site.css", "/home-assets/basket-look.css?v=1"],
  );
  for (const href of ["/js/boilerplate.css", "/css/style.css", "/js/dist/sweetalert.css", "/js/jquery-ui-1.12.0.css", "/js/datepickr.css", "/js/jquery-ui-1.11.0-theme-smoothness.css"])
    assert.ok(page.includes(`@import url("${href}") layer(twold)`), href);
  // A link the current site has commented out stays commented out.
  assert.ok(page.includes('<!-- <link href="//code.jquery.com/ui/1.11.0/themes/smoothness/jquery-ui.css" rel="stylesheet"> -->'));
  assert.ok(page.includes('@import url("/css/flexslider.css") layer(twold) screen;'));
  const styles = tokens(page).filter((t) => t.type === "start" && t.name === "style" && !("data-tw-old-link" in t.attrs) && !("data-tw-layers" in t.attrs));
  assert.ok(styles.length >= 4);
  for (const s of styles) assert.match(s.content, /^@layer twold\{[\s\S]*\n\}$/);
  assert.doesNotMatch(page, /twi-icon\.png/);
});

test("old <style> blocks with @import keep working in the lowest layer", () => {
  const html = PAGES["cart-empty.html"].replace("</head>", '<style>@charset "utf-8"; @import url("x.css") print; .a{color:red}</style></head>');
  const page = wrapOldPage(html, LOOK);
  assert.ok(page.includes('<style>@import url("x.css") layer(twold) print;@layer twold{  .a{color:red}\n}</style>'));
});

test("a page that isn't laid out as expected goes out unchanged", () => {
  const html = PAGES["cart-one-item.html"];
  for (const broken of [
    "<html><head></head><body>Something went wrong</body></html>",
    html.replace('<div id="top_section">', "<div>"),
    html.replace('id="body_right"', 'id="content"'),
    html.replace("<footer>", "<div>"),
    html.replace("</body>", ""),
    html.replace('<div class="bottom">', '<div class="bottom"></div><div class="bottom">'),
  ]) {
    assert.equal(wrapOldPage(broken, LOOK), null);
    assert.notDeepEqual(wrapProblems(broken), []);
  }
  assert.equal(wrapOldPage(html, null), null);
  assert.match(wrapProblems(html.replace('<div id="top_section">', "<div>")).join(), /old header/);
});

test("the header and footer come from the new site's own page, without React's code", () => {
  const shell =
    '<!DOCTYPE html><html lang="en" class="inter_variable h-full"><head><meta charSet="utf-8"/>' +
    '<link rel="preload" href="/_next/static/media/f.woff2" as="font" crossorigin="" type="font/woff2"/>' +
    '<link rel="stylesheet" href="/_next/static/chunks/a.css" data-precedence="next"/><link rel="icon" href="/home-assets/icon.png"/>' +
    '<script src="/_next/static/chunks/main.js" async=""></script></head>' +
    '<body class="min-h-full flex"><div hidden=""><!--$--><!--/$--></div><div class="frame"><div class="top">Top <span>bar</span></div>' +
    '<header>Header</header><main class="flex-1"><div>Page</div></main><footer>Footer</footer><script>self.__x=1</script>' +
    '<nav>Tabs</nav></div><script>self.__next_f.push([1])</script></body></html>';
  const look = lookFromShell(shell, { css: "/home-assets/basket-look.css?v=1", js: "/home-assets/basket-look.js?v=1" });
  assert.equal(look.top, '<div class="tw-chrome" style="display:contents"><div class="top">Top <span>bar</span></div><header>Header</header></div>');
  assert.equal(
    look.bottom,
    '<div class="tw-chrome" style="display:contents"><footer>Footer</footer><nav>Tabs</nav></div><script src="/home-assets/basket-look.js?v=1" defer></script>',
  );
  assert.equal(
    look.head,
    '<link rel="preload" href="/_next/static/media/f.woff2" as="font" crossorigin="" type="font/woff2"/><link rel="stylesheet" href="/_next/static/chunks/a.css" data-precedence="next"/><link rel="icon" href="/home-assets/icon.png"/><link rel="stylesheet" href="/home-assets/basket-look.css?v=1">',
  );
  assert.equal(look.bodyClass, "inter_variable font-sans text-slate-900");
  assert.throws(() => lookFromShell(shell.replace("<main", "<section").replace("</main>", "</section>"), { css: "", js: "" }));
});

test("which requests get the new look", () => {
  const u = (p) => new URL(p, "https://www.transworldimports.com");
  for (const p of ["/cart/cart.php", "/cart/cart.php?currency_sel=usd", "/cart/checkout.php"]) {
    assert.equal(basketLook(u(p), "GET", "on"), true, p);
    assert.equal(basketLook(u(p), "POST", "on"), true, p);
    assert.equal(basketLook(u(p), "HEAD", "on"), false, p);
    assert.equal(basketLook(u(p), "GET", "off"), false, p);
    assert.equal(basketLook(u(p), "GET"), false, p);
    assert.equal(basketLook(u(p), "GET", "preview", false), false, p);
    assert.equal(basketLook(u(p), "GET", "preview", true), true, p);
  }
  for (const p of ["/", "/login.php", "/easy-quote.php", "/inc/addToCart.php", "/cartx/cart.php", "/shop/"])
    assert.equal(basketLook(u(p), "GET", "on"), false, p);
});

// The Worker, with a stand-in for Cloudflare's fetch.
const ENV = { NEW_SITE: "https://home.pages.dev", NEW_HOME: "on", NEW_BASKET: "on" };
async function run(path, { method = "GET", env = ENV, headers = {}, body, old, look } = {}) {
  forgetLook();
  const calls = [];
  const real = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = typeof input === "string" || input instanceof URL ? String(input) : input.url;
    calls.push({ url, init, request: input instanceof Request ? input : null });
    if (url === "https://home.pages.dev/home-assets/basket-look.json") return look ? look() : Response.json(LOOK);
    if (url.startsWith("https://home.pages.dev")) return new Response("new", { headers: { "Content-Type": "text/html" } });
    if (old) return old(input);
    const h = new Headers({ "Content-Type": "text/html; charset=UTF-8", "Content-Length": "73752", "Cache-Control": "no-store, no-cache" });
    h.append("Set-Cookie", "PHPSESSID=abc; path=/");
    h.append("Set-Cookie", "currency=cad; path=/");
    return new Response(PAGES["cart-one-item.html"], { headers: h });
  };
  try {
    const res = await worker.fetch(new Request(new URL(path, "https://www.transworldimports.com"), { method, headers, body }), env);
    return { res, calls, text: method === "HEAD" ? "" : await res.text() };
  } finally {
    globalThis.fetch = real;
  }
}

test("worker: the Quote Basket comes from the current site, with the new look", async () => {
  const { res, calls, text } = await run("/cart/cart.php", { headers: { Cookie: "PHPSESSID=abc" } });
  assert.equal(res.status, 200);
  assert.equal(calls[0].request.url, "https://www.transworldimports.com/cart/cart.php");
  assert.equal(calls[0].request.headers.get("Cookie"), "PHPSESSID=abc");
  assert.equal(calls[1].url, "https://home.pages.dev/home-assets/basket-look.json");
  assert.equal(calls.length, 2);
  assert.ok(text.includes(LOOK.top) && text.includes(LOOK.bottom));
  assert.ok(text.includes('<input name="del_55696" id="del_55696" type="checkbox" value="1">'));
  assert.deepEqual(res.headers.getSetCookie(), ["PHPSESSID=abc; path=/", "currency=cad; path=/"]);
  assert.equal(res.headers.get("Cache-Control"), "no-store, no-cache");
  assert.equal(res.headers.get("Content-Length"), null);
  assert.match(text, /<title>Quote Basket \| Transworld/);
});

test("worker: a form sent from a basket page reaches the current site untouched", async () => {
  const form = "fname=Test&lname=Person&Company=Test+Co&process=1&step=1&processSafeForm=2";
  let seen;
  const old = async (req) => {
    seen = { method: req.method, url: req.url, body: await req.text(), type: req.headers.get("Content-Type"), cookie: req.headers.get("Cookie") };
    return new Response(PAGES["send-request-step-1.html"], { headers: { "Content-Type": "text/html; charset=UTF-8" } });
  };
  const { text } = await run("/cart/checkout.php", {
    method: "POST",
    body: form,
    headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: "PHPSESSID=abc" },
    old,
  });
  assert.deepEqual(seen, {
    method: "POST",
    url: "https://www.transworldimports.com/cart/checkout.php",
    body: form,
    type: "application/x-www-form-urlencoded",
    cookie: "PHPSESSID=abc",
  });
  assert.ok(text.includes(LOOK.top));
  assert.match(text, /<title>Send Request \| Transworld/);
});

test("worker: anything unexpected goes out exactly as the current site sent it", async () => {
  const plain = (body, init) => async () => new Response(body, init);
  // A redirect after a form.
  let r = await run("/cart/checkout.php", { method: "POST", body: "a=1", old: plain(null, { status: 302, headers: { Location: "/cart/thanks.php" } }) });
  assert.equal(r.res.status, 302);
  assert.equal(r.res.headers.get("Location"), "/cart/thanks.php");
  assert.equal(r.calls.length, 1);
  // Not a page, another character set, an error.
  for (const init of [{ headers: { "Content-Type": "application/json" } }, { headers: { "Content-Type": "text/html; charset=ISO-8859-1" } }, { status: 500, headers: { "Content-Type": "text/html" } }]) {
    r = await run("/cart/cart.php", { old: plain("<html>x</html>", init) });
    assert.equal(r.text, "<html>x</html>");
    assert.equal(r.calls.length, 1);
  }
  // A page laid out differently.
  r = await run("/cart/cart.php", { old: plain("<html><head></head><body>Error</body></html>", { headers: { "Content-Type": "text/html" } }) });
  assert.equal(r.text, "<html><head></head><body>Error</body></html>");
  // The new site's header and footer can't be had.
  for (const look of [() => new Response("x", { status: 404 }), () => Response.json({ head: 1 }), () => new Response("not json"), () => Promise.reject(new Error("down"))]) {
    r = await run("/cart/cart.php", { look });
    assert.equal(r.text, PAGES["cart-one-item.html"]);
  }
});

test("worker: switched off or in preview, the basket pages look as today", async () => {
  for (const env of [{ ...ENV, NEW_BASKET: "off" }, { NEW_SITE: ENV.NEW_SITE, NEW_HOME: "on" }, { ...ENV, NEW_BASKET: "preview" }]) {
    const { text, calls } = await run("/cart/cart.php", { env });
    assert.equal(text, PAGES["cart-one-item.html"]);
    assert.equal(calls.length, 1);
  }
  const { text } = await run("/cart/cart.php", { env: { ...ENV, NEW_BASKET: "preview" }, headers: { Cookie: "tw_newhome=1" } });
  assert.ok(text.includes(LOOK.top));
  // The preview switch works when only the basket is in preview.
  const on = await run("/?newhome=1", { env: { ...ENV, NEW_HOME: "on", NEW_BASKET: "preview" } });
  assert.match(on.res.headers.get("Set-Cookie"), /^tw_newhome=1;/);
});

test("worker: the login page and other current-site pages are never touched", async () => {
  for (const p of ["/login.php", "/easy-quote.php", "/inc/addToCart.php"]) {
    const { text, calls } = await run(p);
    assert.equal(text, PAGES["cart-one-item.html"], p);
    assert.equal(calls.length, 1, p);
  }
  const head = await run("/cart/cart.php", { method: "HEAD" });
  assert.equal(head.calls.length, 1);
});

test("the Worker and the new look never log or store anything", () => {
  for (const file of ["worker.mjs", "basket-look.mjs"]) {
    const src = readFileSync(new URL(file, import.meta.url), "utf8");
    assert.doesNotMatch(src, /console\.|caches\.|\.put\(|KV|localStorage/, file);
  }
});
