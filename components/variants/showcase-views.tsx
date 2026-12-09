// Showcase layout: the parts the browser can render on its own (product and
// search pages read the catalog file in the browser on the static site).
import Link from "next/link";
import type { Product } from "@/lib/catalog";
import type { CatLink } from "@/lib/types";
import { site } from "@/lib/site";
import { CategoryImage, Crumbs, PhoneIcon, ProductImage, detailParts, vh } from "@/components/shared";
import { ProductCard, SearchBar, SectionHeader, btn, text } from "@/components/ui";

const V = "showcase" as const;
const h = (p: string) => vh(V, p);

export function Grid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => <ProductCard key={p.id} v={V} p={p} />)}
    </div>
  );
}

export function ProductView({ product, trail, related }: { product: Product; trail: CatLink[]; related: Product[] }) {
  const leaf = trail[trail.length - 1];
  const parts = detailParts(product.details);
  return (
    <>
      <div className="border-b border-slate-200 bg-navy-50">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-8">
          <Crumbs v={V} trail={trail} current={product.name} className="text-sm text-slate-500" linkClass="hover:text-navy-900" />
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="flex aspect-square items-center justify-center rounded-2xl border border-slate-200 bg-white p-12 lg:col-span-7">
            <ProductImage product={product} className="size-full" eager />
          </div>
          <div className="lg:col-span-5 lg:py-4">
            <Link href={h(leaf.href)} className={`${text.eyebrow} hover:underline`}>{leaf.name}</Link>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight text-navy-900">{product.name}</h1>
            <p className="mt-3 inline-block rounded-md bg-slate-100 px-2.5 py-1 font-mono text-sm text-slate-700">Item # {product.sku}</p>
            {parts.length > 0 && (
              <dl className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
                {parts.map((d, i) => (
                  <div key={d} className="flex gap-5 py-3 text-sm">
                    <dt className="w-6 font-mono text-slate-400">{String(i + 1).padStart(2, "0")}</dt>
                    <dd className="text-slate-700">{d}</dd>
                  </div>
                ))}
              </dl>
            )}
            <a href={site.phoneHref} className={`${btn.primary} mt-8 w-full`}><PhoneIcon /> Call for pricing · {site.phone}</a>
            <p className="mt-3 text-center text-sm text-slate-500">Trade pricing and volume quotes. Mention item {product.sku}.</p>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="bg-slate-50 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <SectionHeader title="You may also need" href={h(leaf.href)} linkText={`All ${leaf.name.toLowerCase()}`} />
          </div>
          <div className="no-scrollbar mx-auto mt-6 flex max-w-7xl snap-x gap-4 overflow-x-auto px-4 pb-2 sm:px-8">
            {related.map((p) => (
              <div key={p.id} className="w-52 shrink-0 snap-start"><ProductCard v={V} p={p} /></div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export function SearchView({ q, results }: { q: string; results: Product[]; tops?: CatLink[] }) {
  return (
    <>
      <div className="border-b border-slate-200 bg-navy-50">
        <div className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-8">
          <h1 className={text.h1}>{q ? <>&ldquo;{q}&rdquo;</> : "Search our range"}</h1>
          {q && <p className="mt-2 text-slate-600">{results.length} products found</p>}
          <div className="mt-6"><SearchBar key={q} v={V} id="q-page" size="lg" defaultValue={q} /></div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
        {results.length > 0 ? <Grid products={results} /> : q && <p className="text-center text-slate-600">Nothing matched. Try a simpler word, or call {site.phone}.</p>}
      </div>
    </>
  );
}
