// Product rows, grids and category chips, shared by the server-built pages
// and the ones that run in the browser (product page, search).
import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { old, oldPages, site } from "@/lib/site";
import { CategoryImage, PhoneIcon } from "@/components/shared";
import { ProductCard, SectionHeader } from "@/components/ui";

/** Page width (wide, like a trade catalogue). */
export const wrap = "mx-auto max-w-[1440px] px-4 sm:px-6";

/** "1 product", "1,204 products". */
export const plural = (n: number, word: string) => `${n.toLocaleString("en-CA")} ${word}${n === 1 ? "" : "s"}`;

/**
 * A titled row of products: swipe sideways on phones and tablets, one even row
 * (4 or 6 across) on wide screens. `href` is the category's page. `contained`
 * gives it its own page-width wrapper; leave it off inside a column that
 * already has one.
 */
export function Row({ title, href, products, contained = true }: { title: string; href?: string; products: Product[]; contained?: boolean }) {
  const pad = contained ? wrap : "";
  return (
    <section className="py-4">
      <div className={pad}>
        <SectionHeader title={title} href={href} linkText="See all" />
      </div>
      <div
        className={`no-scrollbar mt-3 flex snap-x gap-2 overflow-x-auto pb-2 lg:grid lg:grid-cols-4 lg:overflow-visible xl:grid-cols-6 lg:max-xl:[&>*:nth-child(n+5)]:hidden xl:[&>*:nth-child(n+7)]:hidden ${pad}`}
      >
        {products.map((p) => (
          <div key={p.id} className="w-40 shrink-0 snap-start sm:w-48 lg:w-auto"><ProductCard p={p} /></div>
        ))}
      </div>
    </section>
  );
}

/** Every product in a category or a search, in a grid. */
export function Grid({ products }: { products: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
      {products.map((p) => (
        <li key={p.id}><ProductCard p={p} /></li>
      ))}
    </ul>
  );
}

export type ChipItem = { name: string; href: string; count: number; image?: string | null };

/** Categories as a row of round-cornered buttons that swipes sideways; `active` marks the page's own. */
export function Chips({ items, active, label }: { items: ChipItem[]; active?: string; label: string }) {
  return (
    <nav aria-label={label}>
      <ul className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {items.map((c) => {
          const on = c.href === active;
          return (
            <li key={c.href} className="shrink-0">
              <Link
                href={c.href}
                aria-current={on ? "page" : undefined}
                className={`flex items-center gap-2 rounded-full border py-1.5 pr-4 text-sm font-medium transition ${c.image ? "pl-1.5" : "pl-4"} ${on ? "border-navy-900 bg-navy-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-navy-700"}`}
              >
                {c.image && (
                  <span className="size-7 overflow-hidden rounded-full bg-white p-0.5">
                    <CategoryImage cat={c} className="size-full" />
                  </span>
                )}
                {c.name}
                <span className={`text-xs ${on ? "text-white/70" : "text-slate-400"}`}>{c.count}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** How to get prices and a quote, at the bottom of the category and search pages. */
export function QuoteHelp() {
  return (
    <aside className="mt-10 flex flex-col gap-4 rounded-2xl bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div>
        <p className="font-bold text-navy-900">Need prices or a volume quote?</p>
        <p className="mt-1 text-sm text-slate-600">
          Add items to your Quote Basket from any product page, or send us your whole list with Easy Quote.
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <a href={old(oldPages.easyQuote)} className="inline-flex items-center rounded-lg bg-brand-red px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-red-dark">
          Easy Quote
        </a>
        <a href={site.phoneHref} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 hover:border-navy-700">
          <PhoneIcon /> {site.phone}
        </a>
      </div>
    </aside>
  );
}
