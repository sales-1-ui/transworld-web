// The catalogue in the browser, for search. A static host has no server, so
// the search box and the /search/ page read /home-assets/data/search.json
// (every product in short form, about 200 KB compressed), fetched once per
// visit, only when someone starts a search, and shared.
import type { Product, SearchData } from "@/lib/catalog";
import { asset, shopHref } from "@/lib/site";
import { createSearch, stem, words, type SearchResult } from "@/lib/search";

/** A category as a link, for search suggestions and results. */
export type CatLink = { key: string; name: string; count: number; href: string; image: string | null; parent?: string };

export type Loaded = {
  cats: Map<string, CatLink>;
  /** Forgiving product search (lib/search.ts); the index is built on first use. */
  search: (query: string, limit?: number) => SearchResult<Product>;
};

let loading: Promise<Loaded | null> | null = null;

export function loadCatalog(version: string) {
  loading ??= fetch(asset(`/home-assets/data/search.json?v=${version}`))
    .then((r) => (r.ok ? (r.json() as Promise<SearchData>) : Promise.reject(r.status)))
    .then((data): Loaded => {
      const cats = new Map<string, CatLink>();
      for (const [key, [name, count, image]] of Object.entries(data.cats)) {
        const up = key.split("/").slice(0, -1).join("/");
        cats.set(key, { key, name, count, image, href: shopHref(key), parent: data.cats[up]?.[0] });
      }
      const products = data.products.map(
        ([id, sku, name, details, image, cat]): Product => ({
          id,
          sku,
          name,
          details,
          image,
          href: `/item/?p=${encodeURIComponent(id)}`,
          categoryPath: cat.split("/"),
        }),
      );
      // Category names along the product's path, e.g. "Guest Bath Hair Dryers",
      // so "bath towels" finds towels filed under Bath Linens.
      const catText = (p: Product) =>
        p.categoryPath.map((_, i) => cats.get(p.categoryPath.slice(0, i + 1).join("/"))?.name ?? "").join(" ");
      let engine: Loaded["search"] | null = null;
      return {
        cats,
        search: (q, limit) => {
          engine ??= createSearch(products, (p) => ({ id: p.id, name: p.name, sku: p.sku, details: p.details, cat: catText(p) }));
          return engine(q, limit);
        },
      };
    })
    .catch(() => {
      loading = null; // let a later search try again
      return null;
    });
  return loading;
}

/** Categories whose name has every word of the query ("hair dry" -> Hair Dryers), biggest first. */
export function matchingCategories(data: Loaded, query: string, limit = 3): CatLink[] {
  const qw = words(query).map(stem);
  if (!qw.length) return [];
  return [...data.cats.values()]
    .filter((c) => {
      const cw = words(c.name).map(stem);
      return qw.every((w) => cw.some((x) => x.startsWith(w)));
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}
