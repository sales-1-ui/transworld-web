// The catalog data layer. Everything the pages need goes through this file.
//
// It reads data/catalog.json, a snapshot of the current public site's
// categories and products, used only to choose what the home page shows.
// Categories are kept exactly as the current site (and Blue Link) files them,
// and every category and product links to its page on the current site, so a
// click always lands on the same thing the shopper saw here.
import "server-only";
import raw from "@/data/catalog.json";
import photos from "@/data/photos.json";
import { old } from "@/lib/site";

// Photos are copied from the old site into public/home-assets/products
// (scripts/download-photos.py). A product whose photo the old server doesn't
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
  /** The category's page on the current site. */
  href: string;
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
  /** The product's page on the current site, where its Request Quote button is. */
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
    // Every category needs its page on the current site, or the link would go nowhere.
    if (!rc.href) throw new Error(`data/catalog.json: category "${rc.name}" has no link on the current site`);
    const cat: Category = {
      name: rc.name,
      slug,
      path,
      href: old(rc.href),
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
      href: old(rp.oldUrl),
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

  return { roots, products, categoryByKey };
}

const db = build();

export function getTopCategories(): Category[] {
  return db.roots;
}

export function getCategory(path: string[]): Category | null {
  return db.categoryByKey.get(path.join("/")) ?? null;
}

/** Every product in a category and its subcategories. */
export function getProductsIn(cat: Category, limit = Infinity): Product[] {
  const out: Product[] = [];
  const walk = (c: Category) => {
    for (const id of c.productIds) {
      if (out.length >= limit) return;
      out.push(db.products.get(id)!);
    }
    for (const child of c.children) {
      if (out.length >= limit) return;
      walk(child);
    }
  };
  walk(cat);
  return out;
}

/** A spread of products across a category's subcategories, for previews. */
export function getSampleProducts(cat: Category, limit: number): Product[] {
  if (!cat.children.length) return getProductsIn(cat, limit);
  const lists = cat.children.map((c) => getProductsIn(c, limit));
  const out: Product[] = [];
  for (let i = 0; out.length < limit; i++) {
    let added = false;
    for (const l of lists) {
      if (l[i] && out.length < limit) {
        out.push(l[i]);
        added = true;
      }
    }
    if (!added) break;
  }
  return out;
}

// The products featured on the current homepage, plus a few hospitality staples.
const FEATURED_SKUS = [
  "1055-87615",
  "1020-17320",
  "1025-83208",
  "2525-P24SDH8224",
  "1055-87612",
];

export function getFeaturedProducts(limit = 8): Product[] {
  const all = [...db.products.values()];
  const picked = FEATURED_SKUS.map((s) => all.find((p) => p.sku === s)).filter(
    (p): p is Product => Boolean(p),
  );
  // Top up with one product from each of the biggest guest-room categories.
  for (const key of [
    "guest-bath/hair-dryers",
    "appliances/kettles/electric-kettles",
    "bath-and-bed-linens/spa-linens/bathrobes",
    "bath-and-bed-linens/spa-linens/slippers",
    "furnishings/luggage-racks",
    "laundry/irons",
    "appliances/coffee-makers/1-cup-coffee-maker",
  ]) {
    if (picked.length >= limit) break;
    const c = db.categoryByKey.get(key);
    const p = c && getProductsIn(c, 1)[0];
    if (p && !picked.includes(p)) picked.push(p);
  }
  return picked.slice(0, limit);
}

export function getProductCount(): number {
  return db.products.size;
}

/** The product count rounded down, e.g. "5,900+", so it stays true as the range changes a little. */
export function getProductCountRounded(): string {
  return `${(Math.floor(getProductCount() / 100) * 100).toLocaleString()}+`;
}
