// Showcase layout: the parts the browser can render on its own (product and
// search pages read the catalog file in the browser on the static site).
import Link from "next/link";
import type { Product } from "@/lib/catalog";
import type { CatLink } from "@/lib/types";
import { site } from "@/lib/site";
import { Crumbs, PhoneIcon, ProductImage, detailParts, vh } from "@/components/shared";
import { ProductCard, SearchBar, SearchNote, SectionHeader, cartProduct } from "@/components/ui";
import { AddToCart } from "@/components/cart";

const V = "showcase" as const;
const h = (p: string) => vh(V, p);

/** Pill buttons: the Showcase layout's one styling difference from the shared buttons. */
export const pill = {
  red: "inline-flex items-center justify-center gap-2 rounded-full bg-brand-red px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-red-dark",
  navy: "inline-flex items-center justify-center gap-2 rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800",
  ghost: "inline-flex items-center justify-center gap-2 rounded-full border border-white/40 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10",
};

/** Columns are 2/3/4/6, so sets of 12 fill every row. */
export function Grid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      {products.map((p) => <ProductCard key={p.id} v={V} p={p} />)}
    </div>
  );
}

export function ProductView({ product, trail, related }: { product: Product; trail: CatLink[]; related: Product[] }) {
  const leaf = trail[trail.length - 1];
  const parts = detailParts(product.details);
  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6">
        <Crumbs v={V} trail={trail} current={product.name} className="text-sm text-slate-500" linkClass="hover:text-navy-900" />
      </div>
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="flex aspect-square items-center justify-center rounded-3xl bg-slate-50 p-10 lg:col-span-6 lg:max-h-[560px]">
            <ProductImage product={product} className="size-full mix-blend-multiply" eager />
          </div>
          <div className="lg:col-span-6 lg:py-2">
            <Link href={h(leaf.href)} className="inline-block rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-900 hover:bg-navy-100">
              {leaf.name}
            </Link>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-navy-900 sm:text-4xl">{product.name}</h1>
            {parts.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2">
                {parts.map((d) => (
                  <li key={d} className="rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-700">{d}</li>
                ))}
              </ul>
            )}
            <div className="mt-6 rounded-3xl bg-navy-50 p-5">
              <p className="font-semibold text-navy-900">Trade pricing &amp; stock</p>
              <AddToCart v={V} product={cartProduct(product)} className="mt-3" />
              <a href={site.phoneHref} className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-navy-900 hover:text-brand-red">
                <PhoneIcon /> Or call {site.phone}
              </a>
            </div>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="py-6">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <SectionHeader title="You may also need" href={h(leaf.href)} linkText={`All ${leaf.name.toLowerCase()}`} />
          </div>
          <div className="no-scrollbar mx-auto mt-4 flex max-w-7xl snap-x gap-3 overflow-x-auto px-4 pb-2 sm:px-6">
            {related.map((p) => (
              <div key={p.id} className="w-48 shrink-0 snap-start"><ProductCard v={V} p={p} /></div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export function SearchView({ q, results, approx = false, corrected }: { q: string; results: Product[]; approx?: boolean; corrected?: string; tops?: CatLink[] }) {
  return (
    <>
      <div className="bg-gradient-to-b from-navy-50 to-white">
        <div className="mx-auto max-w-3xl px-4 py-8 text-center sm:px-6">
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">{q ? <>&ldquo;{q}&rdquo;</> : "Search our range"}</h1>
          {q && <p className="mt-1 text-slate-600">{results.length} products found</p>}
          <SearchNote approx={approx} corrected={corrected} />
          <div className="mt-5"><SearchBar key={q} v={V} id="q-page" size="lg" defaultValue={q} pill /></div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        {results.length > 0 ? <Grid products={results} /> : q && <p className="text-center text-slate-600">Nothing matched. Try a simpler word, or call {site.phone}.</p>}
      </div>
    </>
  );
}
