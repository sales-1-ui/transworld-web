// The new look around the current site's Quote Basket pages (/cart/...: the
// Quote Basket and the Send Request steps).
//
// The current site still makes these pages and answers every form on them.
// Nothing on them changes except how they look: every form, field, button and
// script stays exactly as the current site sent it, so quotes reach Transworld
// the same way as today. The Worker (worker.mjs) runs wrapOldPage() on each
// page the current site sends back:
//
// - it puts the new site's header and footer around the page (taken from this
//   site's own build: out/home-assets/basket-look.json, made by
//   scripts/basket-look.mjs from the page app/home-assets/basket-look/);
// - it hides the old header, side menu and footer;
// - it adds public/home-assets/basket-look.css, which restyles the middle, and
//   public/home-assets/basket-look.js, which makes the header's login box and
//   phone tab bar work without the new site's React code.
//
// The old page's own styles stay, at the lowest priority (CSS layer "twold"),
// because they also keep things hidden until a script shows them (pop-ups and
// the like). The new header and footer are shielded from them ("twreset").
//
// If a page isn't laid out the way this expects (an error page, or the current
// site changed), wrapOldPage() returns null and the Worker sends the page
// unchanged, in the old look. The daily check (scripts/check-old-forms.mjs)
// warns when that happens to the Quote Basket.
//
// Plain string work, no libraries, so the same code runs in the Worker, in the
// build and in the tests.

/** CSS layers, lowest priority first: the old site, the shield, this site's Tailwind layers, the basket restyle. */
export const LAYERS = "@layer twold, twreset, theme, base, components, utilities, twbasket;";

/** Page titles for the pages we know. Other /cart/ pages keep the current site's title. */
export const TITLES = {
  "/cart/cart.php": "Quote Basket | Transworld Imports / Hospitality",
  "/cart/checkout.php": "Send Request | Transworld Imports / Hospitality",
};

const classesOf = (t) => (t.attrs.class ?? "").split(/\s+/).filter(Boolean);

/** Old page parts the new header and footer replace. Each must be there exactly once. */
const HIDE = [
  { name: "the old header (#top_section)", test: (t) => t.name === "div" && t.attrs.id === "top_section" },
  { name: "the old side menu (#body_left)", test: (t) => t.name === "div" && t.attrs.id === "body_left" },
  { name: "the old footer (<footer>)", test: (t) => t.name === "footer" },
  { name: "the old copyright line (div.bottom)", test: (t) => t.name === "div" && classesOf(t).includes("bottom") },
];
/** The part that is kept and restyled. Must be there exactly once. */
const KEEP = { name: "the page's own content (#body_right)", test: (t) => t.name === "div" && t.attrs.id === "body_right" };

/** Elements whose content is text, not tags. */
const RAW_TEXT = new Set(["script", "style", "textarea", "title"]);

/**
 * Splits HTML into comments, start tags, end tags and text, the way a browser
 * would for well-formed pages. Start tags of RAW_TEXT elements carry their
 * content and end tag with them. Joining every token's text gives back the
 * page byte for byte.
 */
export function tokens(html) {
  const lower = html.toLowerCase();
  const out = [];
  let i = 0;
  const text = (to) => {
    if (to > i) out.push({ type: "text", raw: html.slice(i, to) });
  };
  while (i < html.length) {
    const lt = html.indexOf("<", i);
    if (lt < 0) break;
    if (html.startsWith("<!--", lt)) {
      text(lt);
      const end = html.indexOf("-->", lt + 4);
      const stop = end < 0 ? html.length : end + 3;
      out.push({ type: "comment", raw: html.slice(lt, stop) });
      i = stop;
      continue;
    }
    const m = /^<(\/?)([a-zA-Z][a-zA-Z0-9-]*)/.exec(html.slice(lt, lt + 80));
    if (!m) {
      // A "<" that starts no tag (like "a < b" or "<!doctype>") is copied as it is.
      const next = html.indexOf("<", lt + 1);
      const stop = m === null && html[lt + 1] === "!" ? html.indexOf(">", lt) + 1 || html.length : next < 0 ? html.length : next;
      text(lt);
      out.push({ type: "text", raw: html.slice(lt, stop) });
      i = stop;
      continue;
    }
    text(lt);
    // The tag ends at the first ">" outside quotes.
    let j = lt + m[0].length;
    let quote = null;
    for (; j < html.length; j++) {
      const c = html[j];
      if (quote) {
        if (c === quote) quote = null;
      } else if (c === '"' || c === "'") quote = c;
      else if (c === ">") break;
    }
    const end = Math.min(j + 1, html.length);
    const raw = html.slice(lt, end);
    const name = m[2].toLowerCase();
    i = end;
    if (m[1]) {
      out.push({ type: "end", name, raw });
      continue;
    }
    const tag = { type: "start", name, raw, attrs: attrsOf(raw, m[0].length) };
    if (RAW_TEXT.has(name) && !raw.endsWith("/>")) {
      const close = lower.indexOf(`</${name}`, i);
      const stop = close < 0 ? html.length : close;
      const closeEnd = close < 0 ? html.length : (html.indexOf(">", close) + 1 || html.length);
      tag.content = html.slice(i, stop);
      tag.endRaw = html.slice(stop, closeEnd);
      i = closeEnd;
    }
    out.push(tag);
  }
  text(html.length);
  return out;
}

const decode = (v) => v.replace(/&quot;/g, '"').replace(/&#0*39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const attr = (v) => String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** A start tag's attributes, names in lower case, values decoded. The first of a repeated name wins, as in browsers. */
function attrsOf(raw, skip) {
  const attrs = {};
  const body = raw.slice(skip, raw.endsWith("/>") ? -2 : -1);
  for (const m of body.matchAll(/([^\s"'>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
    const name = m[1].toLowerCase();
    if (!(name in attrs)) attrs[name] = decode(m[2] ?? m[3] ?? m[4] ?? "");
  }
  return attrs;
}

/** Adds (or merges into) attributes of a start tag, keeping everything else as it was. */
function withAttrs(t, add) {
  let raw = t.raw;
  for (const [name, value] of Object.entries(add)) {
    const re = new RegExp(`(\\s${name}\\s*=\\s*)("[^"]*"|'[^']*'|[^\\s"'>]+)`, "i");
    if (name in t.attrs && re.test(raw)) {
      const merged = name === "class" ? `${t.attrs.class} ${value}`.trim() : name === "style" ? `${t.attrs.style.replace(/;?\s*$/, "")};${value}` : value;
      raw = raw.replace(re, (_, pre) => `${pre}"${attr(merged)}"`);
    } else {
      const at = raw.endsWith("/>") ? raw.length - 2 : raw.length - 1;
      raw = `${raw.slice(0, at)} ${name}="${attr(value)}"${raw.slice(at)}`;
    }
  }
  return raw;
}

/** An old stylesheet link, as an @import into the lowest layer. */
function layeredLink(t) {
  const href = t.attrs.href.replace(/["\\\n]/g, (c) => `\\${c === "\n" ? "a " : c}`);
  const media = t.attrs.media && t.attrs.media.trim().toLowerCase() !== "all" ? ` ${t.attrs.media.replace(/[;{}<]/g, "")}` : "";
  return `<style data-tw-old-link>@import url("${href}") layer(twold)${media};</style>`;
}

/** An old <style> block, moved into the lowest layer. @import lines move to the top, as CSS requires. */
function layeredStyle(t) {
  const imports = [];
  const rest = t.content
    .replace(/@charset\s+[^;]*;/gi, "")
    .replace(/@import\s+(url\([^)]*\)|"[^"]*"|'[^']*')\s*([^;]*);/gi, (_, url, media) => {
      imports.push(`@import ${url} layer(twold)${media.trim() ? ` ${media.trim()}` : ""};`);
      return "";
    });
  return `${t.raw}${imports.join("")}@layer twold{${rest}\n}${t.endRaw}`;
}

const isStylesheet = (t) => t.name === "link" && /(^|\s)stylesheet(\s|$)/i.test(t.attrs.rel ?? "") && !/(^|\s)alternate(\s|$)/i.test(t.attrs.rel ?? "") && t.attrs.href;
const isIcon = (t) => t.name === "link" && /(^|\s)icon(\s|$)/i.test(t.attrs.rel ?? "");

/**
 * The current site's page with the new look, or null if the page isn't laid
 * out as expected (then the Worker sends it unchanged).
 *
 * look: { head, top, bottom, bodyClass } from basket-look.json.
 * options.title: a new page title (TITLES), or keep the current site's.
 */
export function wrapOldPage(html, look, { title } = {}) {
  if (typeof html !== "string" || !look) return null;
  const found = new Map([...HIDE, KEEP].map((p) => [p, 0]));
  let head = 0;
  let headEnd = 0;
  let body = 0;
  let bodyEnd = 0;
  const out = [];
  for (const t of tokens(html)) {
    if (t.type === "start") {
      if (t.name === "head" && ++head === 1) {
        out.push(t.raw, `<style data-tw-layers>${LAYERS}</style>`);
        continue;
      }
      if (t.name === "body" && ++body === 1) {
        out.push(withAttrs(t, { class: `tw-basket ${look.bodyClass}`.trim() }), look.top);
        continue;
      }
      if (t.name === "title" && title) {
        out.push(`${t.raw.replace(/\s*\/>$/, ">")}${attr(title)}${t.endRaw || "</title>"}`);
        continue;
      }
      if (isStylesheet(t)) {
        out.push(layeredLink(t));
        continue;
      }
      if (isIcon(t)) continue; // the new site's icon comes with look.head
      if (t.name === "style" && t.content !== undefined) {
        out.push(layeredStyle(t));
        continue;
      }
      const part = HIDE.find((p) => p.test(t));
      if (part) {
        found.set(part, found.get(part) + 1);
        out.push(withAttrs(t, { hidden: "", style: "display:none !important", "data-tw-old": "" }));
        continue;
      }
      if (KEEP.test(t)) found.set(KEEP, found.get(KEEP) + 1);
      out.push(t.raw + (t.content ?? "") + (t.endRaw ?? ""));
      continue;
    }
    if (t.type === "end" && t.name === "head" && ++headEnd === 1) {
      out.push(look.head, t.raw);
      continue;
    }
    if (t.type === "end" && t.name === "body" && ++bodyEnd === 1) {
      out.push(look.bottom, t.raw);
      continue;
    }
    out.push(t.raw);
  }
  if (head !== 1 || headEnd !== 1 || body !== 1 || bodyEnd !== 1) return null;
  for (const n of found.values()) if (n !== 1) return null;
  return out.join("");
}

/** Why wrapOldPage() would refuse a page, in words, for the daily check. Empty if it wouldn't. */
export function wrapProblems(html) {
  const problems = [];
  const counts = new Map([...HIDE, KEEP].map((p) => [p, 0]));
  const tags = { head: 0, body: 0, "/head": 0, "/body": 0 };
  for (const t of tokens(html)) {
    if (t.type === "start") {
      if (t.name in tags) tags[t.name]++;
      for (const p of counts.keys()) if (p.test(t)) counts.set(p, counts.get(p) + 1);
    } else if (t.type === "end" && `/${t.name}` in tags) tags[`/${t.name}`]++;
  }
  for (const [name, n] of Object.entries(tags)) if (n !== 1) problems.push(`it has ${n} <${name}> tags, not 1`);
  for (const [p, n] of counts) if (n !== 1) problems.push(`${p.name} is there ${n} times, not once`);
  return problems;
}

/**
 * The new site's header and footer, from the built page
 * app/home-assets/basket-look/ (scripts/basket-look.mjs runs this after each
 * build). Returns { head, top, bottom, bodyClass } or throws with the reason.
 *
 * The page is the site's normal frame (components/variants/app.tsx: Shell):
 * <body><div>[top bar, header, search, menu]<main>…</main>[footer, tab bar]</div>.
 * React's code is left out: basket-look.js does the few things that need a script.
 */
export function lookFromShell(html, { css, js }) {
  const all = tokens(html);
  const startOf = (name, from = 0) => all.findIndex((t, k) => k >= from && t.type === "start" && t.name === name);
  const endOf = (name, from = 0) => all.findIndex((t, k) => k >= from && t.type === "end" && t.name === name);
  const headAt = startOf("head");
  const headEnd = endOf("head");
  const bodyAt = startOf("body");
  const mainAt = startOf("main", bodyAt);
  const mainEnd = endOf("main", mainAt);
  if ([headAt, headEnd, bodyAt, mainAt, mainEnd].some((k) => k < 0)) throw new Error("the page has no <head>, <body> or <main>");
  // The frame is the <div> that holds <main>, and the only one still open there.
  const open = [];
  for (let k = bodyAt + 1; k < mainAt; k++) {
    const t = all[k];
    if (t.type === "start" && t.name === "div" && !t.raw.endsWith("/>")) open.push(k);
    else if (t.type === "end" && t.name === "div") open.pop();
  }
  if (open.length !== 1) throw new Error("the page isn't laid out as <body><div>…<main>…</main>…</div>");
  const rootAt = open[0];
  // The end of the frame's outer <div>.
  let depth = 1;
  let rootEnd = -1;
  for (let k = mainEnd + 1; k < all.length; k++) {
    const t = all[k];
    if (t.type === "start" && t.name === "div" && !t.raw.endsWith("/>")) depth++;
    if (t.type === "end" && t.name === "div" && --depth === 0) {
      rootEnd = k;
      break;
    }
  }
  if (rootEnd < 0) throw new Error("the page's outer <div> never ends");

  // No scripts: React's code can't run on the current site's page.
  const join = (from, to) =>
    all
      .slice(from, to)
      .filter((t) => !(t.type === "start" && t.name === "script"))
      .map((t) => t.raw + (t.content ?? "") + (t.endRaw ?? ""))
      .join("");
  const top = join(rootAt + 1, mainAt);
  const bottom = join(mainEnd + 1, rootEnd);
  for (const [name, part] of [["top", top], ["bottom", bottom]])
    if (/<script\b/i.test(part)) throw new Error(`the ${name} part still has a script`);

  // Styles, font files and the icon from <head>.
  const head = all
    .slice(headAt + 1, headEnd)
    .filter((t) => t.type === "start" && t.name === "link" && (isStylesheet(t) || isIcon(t) || (/(^|\s)preload(\s|$)/i.test(t.attrs.rel ?? "") && t.attrs.as === "font")))
    .map((t) => t.raw);
  if (!head.some((raw) => /stylesheet/i.test(raw))) throw new Error("no stylesheet in <head>");

  // The font is set by a class on <html> (next/font): keep that, drop the rest.
  const htmlTag = all.find((t) => t.type === "start" && t.name === "html");
  const fontClass = classesOf(htmlTag ?? { attrs: {} }).filter((c) => /variable/.test(c));
  if (!fontClass.length) throw new Error("no font class on <html>");

  return {
    head: [...head, `<link rel="stylesheet" href="${attr(css)}">`].join(""),
    top: `<div class="tw-chrome" style="display:contents">${top}</div>`,
    bottom: `<div class="tw-chrome" style="display:contents">${bottom}</div><script src="${attr(js)}" defer></script>`,
    bodyClass: [...fontClass, "font-sans", "text-slate-900"].join(" "),
  };
}
