/** A category as a link: what breadcrumbs, chips and "see all" links need. */
export type CatLink = { name: string; href: string; count: number; image?: string | null };

/**
 * The whole catalog in a compact form for the browser, served as
 * /data/catalog.json. Product and search pages read it, because a static host
 * can't run a server and 5,932 products x 3 layouts would be 17,796 pages.
 */
export type LiteCatalog = {
  /** "guest-bath/hair-dryers" -> [name, product count] */
  cats: Record<string, [string, number]>;
  /** [slug, item #, name, details, photo path or null, category key] */
  products: [string, string, string, string, string | null, string][];
};
