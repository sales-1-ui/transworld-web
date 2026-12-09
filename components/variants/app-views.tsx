// App layout: the parts the browser can render on its own (product and
// search pages read the catalog file in the browser on the static site).
import Link from "next/link";
import type { Product } from "@/lib/catalog";
import type { CatLink } from "@/lib/types";
import { site } from "@/lib/site";
import { CategoryImage, Crumbs, PhoneIcon, ProductImage, detailParts, vh } from "@/components/shared";
import { ProductCard, SearchBar, SectionHeader, btn, cartProduct, text } from "@/components/ui";
import { AddToCart, AddToCartSmall } from "@/components/cart";

const V = "app" as const;
const h = (p: string) => vh(V, p);

export function Grid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      {products.map((p) => <ProductCard key={p.id} v={V} p={p} />)}
    </div>
  );
}

export function Row({ title, href, products }: { title: string; href?: string; products: Product[] }) {
  return (
    <section className="py-4">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader title={title} href={href} linkText="See all" />
      </div>
      <div className="no-scrollbar mx-auto mt-3 flex max-w-7xl snap-x gap-3 overflow-x-auto px-4 pb-2 sm:px-6">
        {products.map((p) => (
          <div key={p.id} className="w-40 shrink-0 snap-start sm:w-48"><ProductCard v={V} p={p} /></div>
        ))}
      </div>
    </section>
  );
}

export function Chips({ items, activeHref }: { items: CatLink[]; activeHref?: string }) {
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto">
      {items.map((c) => (
        <Link
          key={c.href}
          href={h(c.href)}
          className={`flex shrink-0 items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-4 text-sm font-medium transition ${c.href === activeHref ? "border-navy-900 bg-navy-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-navy-700"}`}
        >
          <span className="size-7 overflow-hidden rounded-full bg-slate-50 p-0.5"><CategoryImage cat={c} className="size-full" /></span>
          {c.name}
          <span className={`text-xs ${c.href === activeHref ? "text-white/60" : "text-slate-400"}`}>{c.count}</span>
        </Link>
      ))}
    </div>
  );
}

export function ProductView({ product, trail, related }: { product: Product; trail: CatLink[]; related: Product[] }) {
  const leaf = trail[trail.length - 1];
  const parts = detailParts(product.details);
  return (
    <>
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
        <Link href={h(leaf.href)} className="inline-flex items-center gap-1 text-sm font-semibold text-navy-900 hover:text-brand-red">
          <span aria-hidden>←</span> {leaf.name}
        </Link>
        <div className="mt-4 grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:gap-10">
          <div className="flex aspect-square items-center justify-center rounded-2xl border border-slate-200 bg-white p-8">
            <ProductImage product={product} className="size-full" eager />
          </div>
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-navy-900 sm:text-3xl">{product.name}</h1>
            <p className="mt-2 inline-block rounded-md bg-slate-100 px-2.5 py-1 font-mono text-sm text-slate-700">Item # {product.sku}</p>
            {parts.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2">
                {parts.map((d) => (
                  <li key={d} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">{d}</li>
                ))}
              </ul>
            )}
            <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4">
              <p className="font-semibold text-navy-900">Get pricing &amp; stock</p>
              <AddToCart v={V} product={cartProduct(product)} className="mt-3" />
              <a href={site.phoneHref} className={`${btn.secondary} mt-1 w-full py-2.5 text-sm max-md:hidden`}><PhoneIcon /> Call {site.phone}</a>
            </div>
          </div>
        </div>
      </div>
      {related.length > 0 && <Row title={`More ${leaf.name.toLowerCase()}`} href={h(leaf.href)} products={related} />}

      <div className="fixed inset-x-3 bottom-[4.5rem] z-30 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-2 pl-4 shadow-xl md:hidden">
        <span className="truncate font-mono text-sm text-slate-700">#{product.sku}</span>
        <div className="flex shrink-0 gap-2">
          <a href={site.phoneHref} className="grid size-11 place-items-center rounded-lg border border-slate-300 text-navy-900" aria-label={`Call ${site.phone}`}><PhoneIcon className="size-5" /></a>
          <AddToCartSmall product={cartProduct(product)} variant="bar" />
        </div>
      </div>
    </>
  );
}

export function SearchView({ q, results, tops = [] }: { q: string; results: Product[]; tops?: CatLink[] }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="max-w-2xl"><SearchBar key={q} v={V} id="q-page" size="lg" defaultValue={q} /></div>
      {q && <h1 className={`mt-6 ${text.h2}`}>{results.length} results for &ldquo;{q}&rdquo;</h1>}
      <div className="mt-5">
        {results.length > 0 ? <Grid products={results} /> : q && <p className="text-slate-600">Nothing matched. Try a shorter word, or tap Call.</p>}
      </div>
      {!q && (
        <div className="mt-8">
          <h2 className={text.h2}>Or browse</h2>
          <div className="mt-4"><Chips items={tops} /></div>
        </div>
      )}
    </div>
  );
}
