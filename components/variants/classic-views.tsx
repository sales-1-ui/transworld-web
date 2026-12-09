// Classic layout: the parts the browser can render on its own (product and
// search pages read the catalog file in the browser on the static site).
import Link from "next/link";
import type { Product } from "@/lib/catalog";
import type { CatLink } from "@/lib/types";
import { site } from "@/lib/site";
import { CategoryImage, Crumbs, PhoneIcon, ProductImage, detailParts, vh } from "@/components/shared";
import { ProductCard, SearchBar, SectionHeader, btn, cartProduct, text } from "@/components/ui";
import { AddToCart } from "@/components/cart";

const V = "classic" as const;
const h = (p: string) => vh(V, p);

/** Columns are 2/3/4/6 (2/3/4 next to the sidebar), so sets of 12 fill every row. */
export function Grid({ products, narrow = false }: { products: Product[]; narrow?: boolean }) {
  return (
    <div className={`grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 ${narrow ? "" : "xl:grid-cols-6"}`}>
      {products.map((p) => <ProductCard key={p.id} v={V} p={p} />)}
    </div>
  );
}

export function ProductView({ product, trail, related }: { product: Product; trail: CatLink[]; related: Product[] }) {
  const leaf = trail[trail.length - 1];
  const parts = detailParts(product.details);
  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
      <Crumbs v={V} trail={trail} current={product.name} className="text-sm text-slate-500" linkClass="hover:text-navy-900" />
      <div className="mt-4 grid gap-8 lg:grid-cols-2">
        <div className="flex aspect-square items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 lg:max-h-[520px]">
          <ProductImage product={product} className="size-full" eager />
        </div>
        <div>
          <Link href={h(leaf.href)} className={`${text.eyebrow} hover:underline`}>{leaf.name}</Link>
          <h1 className="mt-2 text-3xl font-bold text-navy-900">{product.name}</h1>
          <p className="mt-2 inline-block rounded-md bg-slate-100 px-2.5 py-1 font-mono text-sm text-slate-700">Item # {product.sku}</p>
          {parts.length > 0 && (
            <ul className="mt-6 space-y-2">
              {parts.map((d) => (
                <li key={d} className="flex gap-2 text-slate-700">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-navy-700" aria-hidden />
                  {d}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-navy-900">Trade pricing &amp; stock</h2>
            <AddToCart v={V} product={cartProduct(product)} className="mt-3" />
            <a href={site.phoneHref} className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-navy-900 hover:text-brand-red">
              <PhoneIcon /> Or call {site.phone} with item # {product.sku}
            </a>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-10">
          <SectionHeader title={`More in ${leaf.name}`} href={h(leaf.href)} linkText={`See all ${leaf.count}`} />
          <div className="mt-4"><Grid products={related} /></div>
        </section>
      )}
    </div>
  );
}

export function SearchView({ q, results }: { q: string; results: Product[]; tops?: CatLink[] }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="max-w-2xl"><SearchBar key={q} v={V} id="q-page" defaultValue={q} /></div>
      <h1 className={`mt-6 ${text.h2}`}>{q ? <>Results for &ldquo;{q}&rdquo;</> : "Search the catalog"}</h1>
      {q && <p className="text-slate-500">{results.length} products{results.length === 120 ? " (showing the top 120)" : ""}</p>}
      <div className="mt-6">
        {results.length > 0 ? <Grid products={results} /> : q && <p className="text-slate-600">Nothing matched. Try a shorter word, or call us on {site.phone}.</p>}
      </div>
    </div>
  );
}
