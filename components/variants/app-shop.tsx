// The category pages (/shop/<path>/) and All Categories (/shop/), built ahead
// of time from the catalogue (lib/catalog.ts). Categories are the current
// site's own, kept as it files them. Prices aren't shown here: account
// customers see theirs on the current site, so every category page links to
// its twin there ("See your prices"), and quotes go through its Quote Basket.
import Link from "next/link";
import { getCategoryTrail, getProductCount, getProductsIn, getTopCategories, type Category } from "@/lib/catalog";
import { old, oldPages, shopHref } from "@/lib/site";
import { ArrowIcon, CategoryImage } from "@/components/shared";
import { Sidebar } from "./app";
import { Chips, Grid, QuoteHelp, plural, wrap } from "./app-views";

/** Home › All Categories › … › the page's category (not a link). */
function Crumbs({ trail }: { trail: Category[] }) {
  const links = [
    { name: "Home", href: "/" },
    { name: "All Categories", href: shopHref("") },
    ...trail.slice(0, -1).map((c) => ({ name: c.name, href: c.href })),
  ];
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {links.map((l, n) => (
          <li key={l.href} className="flex items-center gap-1.5">
            {n > 0 && <span aria-hidden className="text-slate-300">›</span>}
            <Link href={l.href} className="hover:text-brand-red hover:underline">{l.name}</Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** The same category on the current site, where account customers see their prices. */
function PricesLink({ href }: { href: string }) {
  return (
    <a href={href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-red hover:underline">
      Have an account? See your prices <ArrowIcon className="size-3.5" />
    </a>
  );
}

/** Subcategories as picture tiles. */
function Tiles({ cats }: { cats: Category[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
      {cats.map((c) => (
        <li key={c.href}>
          <Link href={c.href} className="group block">
            <span className="block aspect-square overflow-hidden rounded-xl bg-slate-50 p-3 transition group-hover:bg-slate-100">
              <CategoryImage cat={c} className="size-full mix-blend-multiply transition group-hover:scale-105" />
            </span>
            <span className="mt-2 block font-semibold leading-tight text-navy-900 group-hover:text-brand-red">{c.name}</span>
            <span className="mt-0.5 block text-sm text-slate-500">{plural(c.count, "product")}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function CategoryView({ cat }: { cat: Category }) {
  const isLeaf = cat.children.length === 0;
  // On a bottom-level page, its neighbours, to switch between (e.g. Flat, Fitted, Pillowcases).
  const siblings = isLeaf && cat.parent && cat.parent.children.length > 1 ? cat.parent.children : [];
  return (
    <div className={`${wrap} flex gap-8 pt-4 lg:pt-6`}>
      <Sidebar active={cat.path} />
      <div className="min-w-0 flex-1 pb-10">
        <Crumbs trail={getCategoryTrail(cat)} />
        <div className="mt-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">{cat.name}</h1>
            <p className="mt-1 text-sm text-slate-500">{plural(cat.count, "product")}</p>
          </div>
          <PricesLink href={cat.oldHref} />
        </div>

        {siblings.length > 0 && (
          <div className="mt-4">
            <Chips items={siblings} active={cat.href} label={`More in ${cat.parent!.name}`} />
          </div>
        )}

        <div className="mt-6">{isLeaf ? <Grid products={getProductsIn(cat)} /> : <Tiles cats={cat.children} />}</div>

        <QuoteHelp />
      </div>
    </div>
  );
}

/** All Categories: every category with its subcategories, A to Z. */
export function CategoryIndex() {
  const top = [...getTopCategories()].sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div className={`${wrap} pb-10 pt-4 lg:pt-6`}>
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
        <Link href="/" className="hover:text-brand-red hover:underline">Home</Link>
      </nav>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">All Categories</h1>
          <p className="mt-1 text-sm text-slate-500">
            {plural(getProductCount(), "product")} in {top.length} categories
          </p>
        </div>
        <PricesLink href={old(oldPages.categories)} />
      </div>
      <ul className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {top.map((c) => (
          <li key={c.href} className="border-t border-slate-200 pt-4">
            <Link href={c.href} className="group flex items-center gap-3">
              <span className="size-14 shrink-0 rounded-lg bg-slate-50 p-1.5">
                <CategoryImage cat={c} className="size-full mix-blend-multiply" />
              </span>
              <span className="min-w-0">
                <span className="block font-bold text-navy-900 group-hover:text-brand-red">{c.name}</span>
                <span className="block text-sm text-slate-500">{plural(c.count, "product")}</span>
              </span>
            </Link>
            {c.children.length > 0 && (
              <ul className="mt-3 space-y-1">
                {c.children.map((s) => (
                  <li key={s.href}>
                    <Link href={s.href} className="text-sm text-slate-600 hover:text-brand-red">
                      {s.name} <span className="text-xs text-slate-400">({s.count})</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
      <QuoteHelp />
    </div>
  );
}
