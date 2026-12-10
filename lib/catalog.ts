// The catalog data layer. Everything the pages need goes through this file.
//
// Today it reads data/catalog.json, a snapshot taken from the current public
// site. Later the same functions will read from Supabase, which a sync script
// fills from Blue Link. Pages don't need to change when that happens.
import "server-only";
import raw from "@/data/catalog.json";
import photos from "@/data/photos.json";
import refile from "@/data/refile.json";
import clearance from "@/data/clearance.json";
import type { LiteCatalog } from "@/lib/types";

// Photos are copied from the old site into public/products (scripts/download-photos.py).
// A product whose photo the old server doesn't have shows a placeholder.
const PHOTOS = photos as Record<string, string | null>;
const photoFor = (path: string | null) => (path && PHOTOS[path] ? `/products/${PHOTOS[path]}` : null);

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
  slug: string;
  href: string;
  /** Slugs of the category this product is filed under. */
  categoryPath: string[];
  oldUrl: string;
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

type Refile = {
  merge: { from: string[]; into: string[] }[];
  products: { sku: string; to: string[] }[];
};

/**
 * Apply data/refile.json: the website's own filing changes on top of the
 * Blue Link categories (e.g. every edible item under Food & Snacks). Works on
 * a copy; a rule whose category no longer exists fails the build, so a
 * renamed category in Blue Link can't silently undo a move.
 */
function applyRefile(roots: RawCategory[], products: RawProduct[]): RawCategory[] {
  const tree: RawCategory[] = structuredClone(roots);
  const find = (path: string[]) => {
    let level = tree;
    let node: RawCategory | undefined;
    for (const name of path) {
      node = level.find((c) => c.name === name);
      if (!node) throw new Error(`data/refile.json: no category "${path.join(" > ")}"`);
      level = node.children;
    }
    return node!;
  };
  const rules = refile as Refile;

  for (const { from, into } of rules.merge) {
    const source = find(from);
    const target = find(into);
    const parent = from.length > 1 ? find(from.slice(0, -1)).children : tree;
    parent.splice(parent.indexOf(source), 1);
    for (const child of source.children) {
      const same = target.children.find((c) => c.name === child.name);
      if (same) same.productIds = [...(same.productIds ?? []), ...(child.productIds ?? [])];
      else target.children.push(child);
    }
    target.productIds = [...(target.productIds ?? []), ...(source.productIds ?? [])];
  }

  const removeEverywhere = (nodes: RawCategory[], id: string) => {
    for (const n of nodes) {
      if (n.productIds) n.productIds = n.productIds.filter((x) => x !== id);
      removeEverywhere(n.children, id);
    }
  };
  for (const { sku, to } of rules.products) {
    const p = products.find((x) => x.sku === sku);
    if (!p) throw new Error(`data/refile.json: no product with item # ${sku}`);
    removeEverywhere(tree, p.id);
    const target = find(to);
    target.productIds = [...(target.productIds ?? []), p.id];
  }
  return tree;
}

function build() {
  const rawProducts = (raw as { products: RawProduct[] }).products;
  const products = new Map<string, Product>();
  const productBySlug = new Map<string, Product>();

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
    const cat: Category = {
      name: rc.name,
      slug,
      path,
      href: `/c/${path.join("/")}`,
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
  let roots = applyRefile((raw as { categories: RawCategory[] }).categories, rawProducts).map((c) =>
    makeCategory(c, null, topSlugs),
  );

  for (const rp of rawProducts) {
    const categoryPath = leafOfProduct.get(rp.id);
    if (!categoryPath) continue;
    const slug = `${slugify(rp.name)}-${slugify(rp.sku)}`;
    const p: Product = {
      id: rp.id,
      sku: rp.sku,
      name: rp.name,
      details: rp.details,
      // The old site uses a "photo not available" image for ~250 products.
      image: rp.image && !/notavailable/i.test(rp.image) ? photoFor(rp.image) : null,
      slug,
      // One product page per layout reads ?p= (see components/CatalogClient.tsx).
      href: `/product/?p=${slug}`,
      categoryPath,
      oldUrl: rp.oldUrl,
    };
    products.set(p.id, p);
    productBySlug.set(slug, p);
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

  return { roots, products, productBySlug, categoryByKey };
}

const db = build();

export function getTopCategories(): Category[] {
  return db.roots;
}

export function getAllCategories(): Category[] {
  return [...db.categoryByKey.values()];
}

export function getCategory(path: string[]): Category | null {
  return db.categoryByKey.get(path.join("/")) ?? null;
}

/** Top level first, down to (and including) the given category. */
export function getCategoryTrail(path: string[]): Category[] {
  const trail: Category[] = [];
  for (let i = 1; i <= path.length; i++) {
    const c = getCategory(path.slice(0, i));
    if (c) trail.push(c);
  }
  return trail;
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

export function getProduct(slug: string): Product | null {
  return db.productBySlug.get(slug) ?? null;
}

export function getRelatedProducts(p: Product, limit = 8): Product[] {
  const cat = getCategory(p.categoryPath);
  if (!cat) return [];
  return getProductsIn(cat).filter((x) => x.id !== p.id).slice(0, limit);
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

export type ClearanceItem = { product: Product; price: number; qty: number; note?: string };

/** The Clearance page's items (data/clearance.json). An unknown item # fails the build. */
export function getClearance(): ClearanceItem[] {
  const items = (clearance as { items: { sku: string; price: number; qty: number; note?: string }[] }).items;
  const bySku = new Map([...db.products.values()].map((p) => [p.sku, p]));
  return items.map(({ sku, price, qty, note }) => {
    const product = bySku.get(sku);
    if (!product) throw new Error(`data/clearance.json: no product with item # ${sku}`);
    if (!(price > 0) || !(qty >= 0)) throw new Error(`data/clearance.json: check the price and qty for item # ${sku}`);
    return { product, price, qty, note };
  });
}

export function getProductCount(): number {
  return db.products.size;
}

export function getCategoryCount(): number {
  return db.categoryByKey.size;
}

/** Simple keyword search over name, item number, details and category. */
/** The catalog in compact form for the browser (served as /data/catalog.json). */
export function getCatalogLite(): LiteCatalog {
  const cats: LiteCatalog["cats"] = {};
  for (const [key, c] of db.categoryByKey) cats[key] = [c.name, c.count];
  const products: LiteCatalog["products"] = [];
  const seen = new Set<string>();
  const walk = (c: Category) => {
    for (const id of c.productIds) {
      if (seen.has(id)) continue;
      seen.add(id);
      const p = db.products.get(id)!;
      products.push([p.slug, p.sku, p.name, p.details, p.image, p.categoryPath.join("/")]);
    }
    c.children.forEach(walk);
  };
  db.roots.forEach(walk);
  return { cats, products };
}

/** Plain data for client components (the mobile menu). */
export type NavNode = { name: string; href: string; count: number; children: NavNode[] };

export function getNavTree(depth = 2): NavNode[] {
  const toNode = (c: Category, d: number): NavNode => ({
    name: c.name,
    href: c.href,
    count: c.count,
    children: d > 1 ? c.children.map((x) => toNode(x, d - 1)) : [],
  });
  return db.roots.map((c) => toNode(c, depth));
}
