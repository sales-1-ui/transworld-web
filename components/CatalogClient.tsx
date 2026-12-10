"use client";

// Product and search pages on the static site. A static host has no server, so
// these read the catalog in the browser (lib/catalog-client.ts) and render the
// same views the server would.
import { use, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { CatLink } from "@/lib/types";
import { site, type VariantId } from "@/lib/site";
import { loadCatalog as load } from "@/lib/catalog-client";
import { pageViews } from "@/components/variants/page-views";
import { btn } from "@/components/ui";

const TITLE = "Transworld Imports / Hospitality";

function Message({ v, title, children }: { v: VariantId; title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <h1 className="text-2xl font-bold text-navy-900">{title}</h1>
      <p className="mt-2 text-slate-600">{children}</p>
      <Link href={`/${v}/c/`} className={`${btn.primary} mt-6`}>Browse all categories</Link>
    </div>
  );
}

export function PageLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6" aria-busy="true">
      <div className="h-8 w-64 animate-pulse rounded bg-slate-200" />
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => <div key={i} className="aspect-[3/4] animate-pulse rounded-xl bg-slate-100" />)}
      </div>
    </div>
  );
}

export function ProductPageClient({ v }: { v: VariantId }) {
  const slug = useSearchParams().get("p") ?? "";
  const data = use(load());
  const product = data?.bySlug.get(slug);
  useEffect(() => {
    if (product) document.title = `${product.name} | ${TITLE}`;
  }, [product]);

  if (!data) return <Message v={v} title="Couldn't load the catalog">Check your connection and refresh the page, or call {site.phone}.</Message>;
  if (!product) return <Message v={v} title="Product not found">It may have been renamed or removed. Try searching, or call {site.phone}.</Message>;

  const trail: CatLink[] = [];
  for (let i = 1; i <= product.categoryPath.length; i++) {
    const c = data.cats.get(product.categoryPath.slice(0, i).join("/"));
    if (c) trail.push(c);
  }
  const related = (data.byCat.get(product.categoryPath.join("/")) ?? []).filter((p) => p.id !== product.id).slice(0, 12);
  const { ProductView } = pageViews[v];
  return <ProductView product={product} trail={trail} related={related} />;
}

export function SearchPageClient({ v, tops }: { v: VariantId; tops: CatLink[] }) {
  const q = (useSearchParams().get("q") ?? "").trim().slice(0, 100);
  const data = use(load());
  useEffect(() => {
    document.title = `${q ? `“${q}”` : "Search"} | ${TITLE}`;
  }, [q]);
  if (!data) return <Message v={v} title="Couldn't load the catalog">Check your connection and refresh the page, or call {site.phone}.</Message>;
  const { SearchView } = pageViews[v];
  const { results, approx, corrected } = q ? data.search(q) : { results: [], approx: false, corrected: undefined };
  return <SearchView q={q} results={results} approx={approx} corrected={corrected} tops={tops} />;
}
