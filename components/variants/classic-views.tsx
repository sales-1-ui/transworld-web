// Classic layout: the parts the browser can render on its own (product and
// search pages read the catalog file in the browser on the static site).
import Link from "next/link";
import type { Product } from "@/lib/catalog";
import type { CatLink } from "@/lib/types";
import { site } from "@/lib/site";
import { CategoryImage, Crumbs, PhoneIcon, ProductImage, detailParts, vh } from "@/components/shared";
import { ProductCard, SearchBar, SectionHeader, btn, text } from "@/components/ui";

const V = "classic" as const;
const h = (p: string) => vh(V, p);

export function Grid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((p) => <ProductCard key={p.id} v={V} p={p} />)}
    </div>
  );
}

export function ProductView({ product, trail, related }: { product: Product; trail: CatLink[]; related: Product[] }) {
  const leaf = trail[trail.length - 1];
  const parts = detailParts(product.details);
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <Crumbs v={V} trail={trail} current={product.name} className="text-sm text-slate-500" linkClass="hover:text-navy-900" />
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="flex aspect-square items-center justify-center rounded-2xl border border-slate-200 bg-white p-10">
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
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-navy-900">Trade pricing</h2>
            <p className="mt-1 text-sm text-slate-600">Call our sales team with the item number for pricing, stock and volume quotes.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href={site.phoneHref} className={btn.primary}><PhoneIcon /> Call {site.phone}</a>
              <Link href={h("/company")} className={btn.secondary}>Contact details</Link>
            </div>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-14">
          <SectionHeader title={`More in ${leaf.name}`} href={h(leaf.href)} linkText={`See all ${leaf.count}`} />
          <div className="mt-4"><Grid products={related} /></div>
        </section>
      )}
    </div>
  );
}

export function SearchView({ q, results }: { q: string; results: Product[]; tops?: CatLink[] }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="max-w-2xl"><SearchBar key={q} v={V} id="q-page" defaultValue={q} /></div>
      <h1 className={`mt-6 ${text.h2}`}>{q ? <>Results for &ldquo;{q}&rdquo;</> : "Search the catalog"}</h1>
      {q && <p className="text-slate-500">{results.length} products{results.length === 120 ? " (showing the top 120)" : ""}</p>}
      <div className="mt-6">
        {results.length > 0 ? <Grid products={results} /> : q && <p className="text-slate-600">Nothing matched. Try a shorter word, or call us on {site.phone}.</p>}
      </div>
    </div>
  );
}
