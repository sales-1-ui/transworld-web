// Product search that forgives the way people actually type:
// - misspellings ("pilow", "keetle", "hiar dryer")
// - joined or split words ("bath robe" finds "Bathrobe", "hairdryer" finds "Hair Dryer")
// - plurals ("towels" = "towel") and partial words ("bathro")
// - item numbers with or without dashes ("4705-125805", "4705125805", "125805")
// Runs in the browser on the static site (MiniSearch, MIT licence, no server).
import MiniSearch, { type Query } from "minisearch";

export type SearchDoc = { id: string; name: string; sku: string; cat: string; details: string };

const STOP = new Set(["a", "an", "and", "the", "for", "with", "of", "in", "on", "to", "w", "by"]);

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
export const words = (s: string) => norm(s).split(/[^a-z0-9]+/).filter(Boolean);

/** Light plural stemming: towels -> towel, glasses -> glass, batteries -> battery. */
export function stem(t: string) {
  if (t.length <= 3 || /\d/.test(t)) return t;
  if (t.endsWith("ies") && t.length > 4) return `${t.slice(0, -3)}y`;
  if (/(ss|us|is)$/.test(t)) return t;
  if (/(sses|ches|shes|xes|zes)$/.test(t)) return t.slice(0, -2);
  if (t.endsWith("s")) return t.slice(0, -1);
  return t;
}

const processTerm = (t: string) => {
  const w = norm(t);
  return !w || STOP.has(w) ? null : stem(w);
};

/**
 * Index side: every word, plus each pair of neighbouring words written as one,
 * so "Bath Robe" is also found as "bathrobe" (the query side does the reverse).
 * Item numbers are also indexed with their dashes removed.
 */
function tokenizeForIndex(text: string, field?: string) {
  const ws = words(text);
  const out = [...ws];
  for (let i = 0; i + 1 < ws.length; i++) out.push(ws[i] + ws[i + 1]);
  if (field === "sku" && ws.length > 2) out.push(ws.join(""));
  return out;
}

/** How many typos to allow in a word: none in numbers or short words. */
const typos = (loose: boolean) => (t: string) => {
  if (/\d/.test(t) || t.length < 4) return false;
  if (loose) return t.length >= 6 ? 2 : 1;
  return t.length >= 7 ? 2 : 1;
};

/** Jaro-Winkler similarity (0..1): good at typing slips such as swapped or missing letters. */
function similarity(a: string, b: string) {
  if (a === b) return 1;
  const win = Math.max(0, Math.floor(Math.max(a.length, b.length) / 2) - 1);
  const aHit = new Array<boolean>(a.length).fill(false);
  const bHit = new Array<boolean>(b.length).fill(false);
  let m = 0;
  for (let i = 0; i < a.length; i++) {
    for (let j = Math.max(0, i - win); j < Math.min(b.length, i + win + 1); j++) {
      if (bHit[j] || a[i] !== b[j]) continue;
      aHit[i] = bHit[j] = true;
      m++;
      break;
    }
  }
  if (!m) return 0;
  let t = 0;
  for (let i = 0, j = 0; i < a.length; i++) {
    if (!aHit[i]) continue;
    while (!bHit[j]) j++;
    if (a[i] !== b[j]) t++;
    j++;
  }
  const jaro = (m / a.length + m / b.length + (m - t / 2) / m) / 3;
  let prefix = 0;
  while (prefix < 4 && a[prefix] === b[prefix]) prefix++;
  return jaro + prefix * 0.1 * (1 - jaro);
}

export type SearchResult<T> = {
  results: T[];
  /** True when nothing matched exactly and these are the closest matches. */
  approx: boolean;
  /** The query as corrected ("towl" -> "towel"), when a word was misspelt. */
  corrected?: string;
};

/** Build a search over `items`. Takes ~0.2 s for the whole catalog, so build it once. */
export function createSearch<T extends { id: string }>(items: T[], toDoc: (item: T) => SearchDoc) {
  const docs = items.map(toDoc);
  const ms = new MiniSearch<SearchDoc>({
    fields: ["name", "sku", "cat", "details"],
    tokenize: tokenizeForIndex,
    processTerm,
    searchOptions: {
      tokenize: words,
      processTerm,
      boost: { name: 3, sku: 3, cat: 3, details: 1 },
      prefix: (t) => t.length >= 3,
      fuzzy: typos(false),
      weights: { fuzzy: 0.4, prefix: 0.6 },
    },
  });
  ms.addAll(docs);

  // Every word in the catalog and how many products use it, for spelling fixes.
  const vocab = new Map<string, number>();
  for (const d of docs) {
    const seen = new Set<string>();
    for (const f of ["name", "cat", "details"] as const)
      for (const w of words(d[f])) {
        const t = processTerm(w);
        if (t && !seen.has(t)) seen.add(t);
      }
    for (const t of seen) vocab.set(t, (vocab.get(t) ?? 0) + 1);
  }
  const known = (w: string) => {
    if (vocab.has(w)) return true;
    for (const t of vocab.keys()) if (t.startsWith(w)) return true;
    return false;
  };
  /** Catalog words close to a misspelt one, best first (empty if the word is fine). */
  const candidates = (w: string) => {
    if (w.length < 4 || /\d/.test(w) || known(w)) return [];
    const found: [string, number][] = [];
    for (const [t, n] of vocab) {
      if (t[0] !== w[0] || Math.abs(t.length - w.length) > 2) continue;
      const sc = similarity(w, t) + Math.min(n, 200) / 20000; // common words win ties
      if (sc > 0.86) found.push([t, sc]);
    }
    return found.sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t]) => t);
  };

  const byId = new Map(items.map((i) => [i.id, i]));
  const bySku = new Map(docs.map((d, i) => [words(d.sku).join(""), items[i]]));

  return function search(query: string, limit = 120): SearchResult<T> {
    const typed = words(query).slice(0, 8);
    if (!typed.length) return { results: [], approx: false };
    // Fix misspelt words first ("towl" -> "towel"), like a web search does.
    // With several close words, pick the one that fits the rest of the query best
    // ("hair drier" -> "hair dryer", not "hair driver").
    let fixed = false;
    const ws = [...typed];
    typed.forEach((w, i) => {
      const cands = candidates(stem(w));
      if (!cands.length) return;
      fixed = true;
      let best = cands[0];
      if (cands.length > 1 && typed.length > 1) {
        let most = -1;
        for (const c of cands) {
          const rest = ws.map((x, j) => (j === i ? c : x)).filter((x) => !STOP.has(x));
          const n = ms.search({ combineWith: "AND", queries: rest }).length;
          if (n > most) [best, most] = [c, n];
        }
      }
      ws[i] = best;
    });

    // Each word may also be written together with its neighbour ("bath robe" -> "bathrobe").
    const groups: Query[] = [];
    ws.forEach((w, i) => {
      if (STOP.has(w) && ws.length > 1) return;
      const alts = [w];
      if (i > 0) alts.push(ws[i - 1] + w);
      if (i < ws.length - 1) alts.push(w + ws[i + 1]);
      groups.push(alts.length === 1 ? w : { combineWith: "OR", queries: alts });
    });
    if (!groups.length) return { results: [], approx: false };

    // 1) every word must match (allowing small typos); 2) allow bigger typos;
    // 3) as a last resort, products that match most of the words.
    let approx = false;
    let hits = ms.search({ combineWith: "AND", queries: groups });
    if (!hits.length) {
      approx = true;
      hits = ms.search({ combineWith: "AND", queries: groups }, { fuzzy: typos(true) });
      if (!hits.length && groups.length > 1) hits = ms.search({ combineWith: "OR", queries: groups }, { fuzzy: typos(true) });
    }

    const exact = bySku.get(typed.join(""));
    const results: T[] = exact ? [exact] : [];
    for (const h of hits) {
      if (results.length >= limit) break;
      const item = byId.get(h.id as string);
      if (item && item !== exact) results.push(item);
    }
    if (exact || !results.length) return { results, approx: false };
    return { results, approx: approx && !fixed, corrected: fixed ? ws.join(" ") : undefined };
  };
}
