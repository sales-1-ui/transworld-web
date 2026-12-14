// The catalog data layer. Everything the pages need goes through this file.
//
// It reads data/catalog.json, a copy of the current public site's
// categories and products, refreshed weekly (scripts/sync-catalog.py).
// Categories are kept exactly as the current site (and Blue Link) files them.
// Each one has its page on this site (/shop/<path>/) and keeps the address of
// its page on the current site, where account customers see their prices.
// Products open this site's product page (/item/?p=<id>), whose "Add to Quote
// Basket" button uses the current site's own Quote Basket.
import "server-only";
import { createHash } from "node:crypto";
import raw from "@/data/catalog.json";
import photos from "@/data/photos.json";
import home from "@/data/home.json";
import industries from "@/data/industries.json";
import { old, shopHref } from "@/lib/site";

// Photos are copied from the old site into public/home-assets/products
// (scripts/sync-catalog.py). A product whose photo the old server doesn't
// have shows a placeholder.
const PHOTOS = photos as Record<string, string | null>;
const photoFor = (path: string | null) => (path && PHOTOS[path] ? `/home-assets/products/${PHOTOS[path]}` : null);

type RawCategory = {
  name: string;
  href: string | null;
  children: RawCategory[];
  productIds?: string[];
};

type RawProduct = {
  id: string;
  sku: string;
  name: string;
  details: string;
  image: string | null;
  oldUrl: string;
  categories: string[][];
};

export type Category = {
  name: string;
  slug: string;
  /** Slugs from the top level down to this category. */
  path: string[];
  /** The category's page on this site (/shop/<path>/). */
  href: string;
  /** The same category on the current site, where account customers see their prices. */
  oldHref: string;
  children: Category[];
  /** Products filed directly in this category (only leaves have any). */
  productIds: string[];
  /** Products in this category and all its subcategories. */
  count: number;
  /** A product image that represents the category. */
  image: string | null;
  parent: Category | null;
};

export type Product = {
  id: string;
  sku: string;
  name: string;
  details: string;
  image: string | null;
  /** The product's page on this site (/item/?p=<id>). */
  href: string;
  /** Slugs of the category this product is filed under. */
  categoryPath: string[];
};

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/#/g, " lb ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const CATEGORY_IMAGE_FROM: Record<string, string> = {
  housewares: "housewares/cookware/cookware-sets",
  "housekeeping-and-maintenance": "housekeeping-and-maintenance/carts/housekeeping-carts",
  "bath-and-bed-linens": "bath-and-bed-linens/bath-linens/bath-towels",
  hardware: "hardware/flashlights",
  "guest-bath": "guest-bath/hair-dryers",
  furnishings: "furnishings/lamps",
  foodservice: "foodservice/banquet",
  "food-and-snacks": "food-and-snacks/candy",
  appliances: "appliances/kettles/electric-kettles",
  electronics: "electronics/clock-radios",
  laundry: "laundry/irons",
  lobby: "lobby/luggage-carts",
  "outdoor-living": "outdoor-living/coolers-ice-chests",
};

function build() {
  const rawProducts = (raw as { products: RawProduct[] }).products;
  const products = new Map<string, Product>();

  // Categories first, so products know their path.
  const categoryByKey = new Map<string, Category>();
  const leafOfProduct = new Map<string, string[]>();

  function makeCategory(
    rc: RawCategory,
    parent: Category | null,
    taken: Set<string>,
  ): Category {
    let slug = slugify(rc.name) || "category";
    let n = 2;
    while (taken.has(slug)) slug = `${slugify(rc.name)}-${n++}`;
    taken.add(slug);
    const path = parent ? [...parent.path, slug] : [slug];
    // Every category needs its page on the current site, for the "see your prices" link.
    if (!rc.href) throw new Error(`data/catalog.json: category "${rc.name}" has no link on the current site`);
    const cat: Category = {
      name: rc.name,
      slug,
      path,
      href: shopHref(path.join("/")),
      oldHref: old(rc.href),
      children: [],
      productIds: rc.productIds ?? [],
      count: 0,
      image: null,
      parent,
    };
    const childSlugs = new Set<string>();
    cat.children = rc.children.map((c) => makeCategory(c, cat, childSlugs));
    for (const id of cat.productIds) {
      if (!leafOfProduct.has(id)) leafOfProduct.set(id, path);
    }
    return cat;
  }

  const topSlugs = new Set<string>();
  let roots = (raw as { categories: RawCategory[] }).categories.map((c) => makeCategory(c, null, topSlugs));

  for (const rp of rawProducts) {
    const categoryPath = leafOfProduct.get(rp.id);
    if (!categoryPath) continue;
    if (!rp.oldUrl) throw new Error(`data/catalog.json: item # ${rp.sku} has no page on the current site`);
    const p: Product = {
      id: rp.id,
      sku: rp.sku,
      name: rp.name,
      details: rp.details,
      // The old site uses a "photo not available" image for ~250 products.
      image: rp.image && !/notavailable/i.test(rp.image) ? photoFor(rp.image) : null,
      // The product page on this site. Its "Add to Quote Basket" button, like
      // the cards' "Add to Quote", puts the item in the current site's own
      // Quote Basket (components/AddToQuote.tsx).
      href: `/item/?p=${encodeURIComponent(rp.id)}`,
      categoryPath,
    };
    products.set(p.id, p);
  }

  // Count products per category, pick an image, and drop empty categories
  // (the current site lists 13 categories that have nothing in them).
  function finish(cat: Category): boolean {
    cat.children = cat.children.filter(finish);
    cat.productIds = cat.productIds.filter((id) => products.has(id));
    cat.count =
      cat.productIds.length + cat.children.reduce((n, c) => n + c.count, 0);
    const own = cat.productIds.map((id) => products.get(id)!).find((p) => p.image);
    cat.image = own?.image ?? cat.children.find((c) => c.image)?.image ?? null;
    return cat.count > 0;
  }
  roots = roots.filter(finish);

  // Pick a representative picture for each top category from a typical
  // subcategory (e.g. a kettle for Appliances), rather than whichever product
  // happens to be listed first. Missing keys are ignored.
  const index0 = new Map<string, Category>();
  const walk0 = (c: Category) => {
    index0.set(c.path.join("/"), c);
    c.children.forEach(walk0);
  };
  roots.forEach(walk0);
  for (const [topKey, subKey] of Object.entries(CATEGORY_IMAGE_FROM)) {
    const t = index0.get(topKey);
    const sub = index0.get(subKey);
    if (t && sub?.image) t.image = sub.image;
  }

  function index(cat: Category) {
    categoryByKey.set(cat.path.join("/"), cat);
    cat.children.forEach(index);
  }
  roots.forEach(index);

  // Hand-picked tile photos (data/home.json): a product's photo for a category.
  const bySku = new Map([...products.values()].map((p) => [p.sku, p]));
  for (const [key, sku] of Object.entries(home.categoryPhotos)) {
    const c = categoryByKey.get(key);
    if (!c) throw new Error(`data/home.json categoryPhotos: no category "${key}"`);
    const photo = bySku.get(sku)?.image;
    if (photo) c.image = photo;
    else console.warn(`data/home.json categoryPhotos: item # ${sku} (for ${key}) is not on the current site or has no photo`);
  }

  return { roots, products, categoryByKey, bySku };
}

const db = build();

export function getTopCategories(): Category[] {
  return db.roots;
}

export function getCategory(path: string[]): Category | null {
  return db.categoryByKey.get(path.join("/")) ?? null;
}

/** Every category, top levels first: one page each under /shop/. */
export function getAllCategories(): Category[] {
  return [...db.categoryByKey.values()];
}

/** The products filed in a category (only bottom-level categories have any), in the current site's order. */
export function getProductsIn(cat: Category): Product[] {
  return cat.productIds.map((id) => db.products.get(id)!);
}

/** The category and the ones above it, top level first. */
export function getCategoryTrail(cat: Category): Category[] {
  const trail: Category[] = [];
  for (let c: Category | null = cat; c; c = c.parent) trail.unshift(c);
  return trail;
}

export type HomeRow = { title: string; href?: string; products: Product[] };
type PickedRow = { title: string; category?: string; skus: string[] };

/**
 * Hand-picked product rows. A product that is no longer on the current site
 * is left out (and named in the build log); a row left with fewer than 4, or
 * a category key that doesn't exist, stops the build.
 */
function pickedRows(rows: PickedRow[], file: string): HomeRow[] {
  return rows.map((row) => {
    const products: Product[] = [];
    for (const sku of row.skus) {
      const p = db.bySku.get(sku);
      if (p) products.push(p);
      else console.warn(`${file} "${row.title}": item # ${sku} is not on the current site, so it's left out`);
    }
    if (products.length < 4) throw new Error(`${file} "${row.title}": only ${products.length} products left; pick at least 4`);
    let href: string | undefined;
    if (row.category) {
      const c = getCategory(row.category.split("/"));
      if (!c) throw new Error(`${file} "${row.title}": no category "${row.category}"`);
      href = c.href;
    }
    return { title: row.title, href, products };
  });
}

/** The product rows on the home page, hand-picked in data/home.json. */
export function getHomeRows(): HomeRow[] {
  return pickedRows(home.rows, "data/home.json");
}

/** The product rows on an industry page, hand-picked in data/industries.json. */
export function getIndustryRows(slug: string): HomeRow[] {
  const rows = (industries as unknown as Record<string, PickedRow[] | string>)[slug];
  if (!Array.isArray(rows)) throw new Error(`data/industries.json: no rows for "${slug}"`);
  return pickedRows(rows, `data/industries.json ${slug}`);
}

/** The order of the Popular categories tiles and the category bar (data/home.json). */
export function getCategoryOrder(): string[] {
  for (const key of home.categoryOrder)
    if (!getCategory([key])) throw new Error(`data/home.json categoryOrder: no top category "${key}"`);
  return home.categoryOrder;
}

export function getProductCount(): number {
  return db.products.size;
}

/**
 * Data for the pages that run in the browser, written out as plain JSON files
 * at build time (app/home-assets/data/), because a static host has no server:
 *  - the product page (/item/?p=<id>) loads a small index (product number ->
 *    file number), then one file per category, holding that category's
 *    products and its trail of category links;
 *  - search (the search box and /search/) loads search.json, every product
 *    in short form with the category names, once per visit.
 * `version` changes whenever any of it does, so browsers never mix old and
 * new files.
 */
export type ItemRow = [id: string, sku: string, name: string, details: string, image: string | null];
export type ItemFile = { trail: [name: string, href: string][]; items: ItemRow[] };
export type SearchData = {
  /** "guest-bath/hair-dryers" -> [name, product count, picture] */
  cats: Record<string, [name: string, count: number, image: string | null]>;
  /** [...ItemRow, category key] */
  products: [...ItemRow, cat: string][];
};
let clientData: { version: string; index: Record<string, number>; files: ItemFile[]; search: SearchData } | null = null;

export function getClientData() {
  if (clientData) return clientData;
  const byLeaf = new Map<string, Product[]>();
  for (const p of db.products.values()) {
    const key = p.categoryPath.join("/");
    byLeaf.set(key, [...(byLeaf.get(key) ?? []), p]);
  }
  const index: Record<string, number> = {};
  const files: ItemFile[] = [...byLeaf.keys()].sort().map((key, n) => {
    const trail = getCategoryTrail(db.categoryByKey.get(key)!).map((c): [string, string] => [c.name, c.href]);
    const items = byLeaf.get(key)!.map((p): ItemRow => {
      index[p.id] = n;
      return [p.id, p.sku, p.name, p.details, p.image];
    });
    return { trail, items };
  });
  const search: SearchData = { cats: {}, products: [] };
  for (const [key, c] of db.categoryByKey) {
    search.cats[key] = [c.name, c.count, c.image];
    for (const p of getProductsIn(c)) search.products.push([p.id, p.sku, p.name, p.details, p.image, key]);
  }
  const version = createHash("sha256").update(JSON.stringify([files, search])).digest("hex").slice(0, 12);
  clientData = { version, index, files, search };
  return clientData;
}
