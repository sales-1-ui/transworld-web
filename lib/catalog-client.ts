// The catalog in the browser. A static host has no server, so product pages,
// search and the search suggestions read /data/catalog.json (one file, ~270 KB
// compressed), fetched once per visit and shared.
import type { Product } from "@/lib/catalog";
import type { CatLink, LiteCatalog } from "@/lib/types";
import { asset } from "@/lib/site";
import { createSearch, type SearchResult } from "@/lib/search";

export type Loaded = {
  products: Product[];
  bySlug: Map<string, Product>;
  byCat: Map<string, Product[]>;
  cats: Map<string, CatLink>;
  /** Fuzzy product search; the index is built on first use. */
  search: (query: string, limit?: number) => SearchResult<Product>;
};

let loading: Promise<Loaded | null> | null = null;

export function loadCatalog() {
  loading ??= fetch(asset("/data/catalog.json"))
    .then((r) => (r.ok ? (r.json() as Promise<LiteCatalog>) : Promise.reject(r.status)))
    .then((lite): Loaded => {
      const cats = new Map<string, CatLink>(
        Object.entries(lite.cats).map(([key, [name, count]]) => [key, { name, count, href: `/c/${key}` }]),
      );
      const products: Product[] = lite.products.map(([slug, sku, name, details, image, cat]) => ({
        id: slug,
        slug,
        sku,
        name,
        details,
        image,
        href: `/product/?p=${slug}`,
        categoryPath: cat.split("/"),
        oldUrl: "",
      }));
      const byCat = new Map<string, Product[]>();
      for (const p of products) {
        const key = p.categoryPath.join("/");
        byCat.set(key, [...(byCat.get(key) ?? []), p]);
      }
      // Category names along the product's path, e.g. "Guest Bath Hair Dryers".
      const catText = (p: Product) =>
        p.categoryPath.map((_, i) => cats.get(p.categoryPath.slice(0, i + 1).join("/"))?.name ?? "").join(" ");
      let engine: Loaded["search"] | null = null;
      return {
        products,
        bySlug: new Map(products.map((p) => [p.slug, p])),
        byCat,
        cats,
        search: (q, limit) => {
          engine ??= createSearch(products, (p) => ({ id: p.id, name: p.name, sku: p.sku, details: p.details, cat: catText(p) }));
          return engine(q, limit);
        },
      };
    })
    .catch(() => {
      loading = null; // let a later visit try again
      return null;
    });
  return loading;
}
