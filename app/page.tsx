import Link from "next/link";
import { getProductCount, getTopCategories } from "@/lib/catalog";
import { variants, asset } from "@/lib/site";

export default function ChooserPage() {
  return (
    <main className="min-h-screen bg-neutral-100 px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-6xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("/img/logo.png")} alt="Transworld Imports / Hospitality" width={300} height={68} className="h-12 w-auto" />
        <p className="mt-4 text-sm font-semibold uppercase tracking-wider text-brand-red">Website prototype</p>
        <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-neutral-900">Three layouts, one design</h1>
        <p className="mt-3 max-w-2xl text-neutral-600">
          All three share the Transworld logo and design (colours, type, cards and buttons), a cart with
          &ldquo;Request a quote&rdquo;, and the same{" "}
          {getTopCategories().length} categories and {getProductCount().toLocaleString()} products as the current site.
          Only the layout changes. Open one, click around, and use the bar at the top of every page to flip between
          layouts on the same page.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {variants.map((v, i) => (
            <Link
              key={v.id}
              href={`/${v.id}`}
              className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-neutral-200 transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="aspect-[4/3] overflow-hidden border-b border-neutral-200 bg-neutral-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset(`/previews/${v.id}.jpg`)}
                  alt={`${v.name} layout home page`}
                  className="w-full object-cover object-top transition duration-500 group-hover:scale-[1.02]"
                />
              </div>
              <div className="p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Layout {String.fromCharCode(65 + i)}</p>
                <h2 className="mt-1 text-2xl font-bold text-neutral-900">{v.name}</h2>
                <p className="mt-1 font-medium text-neutral-800">{v.pitch}</p>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">{v.description}</p>
                <p className="mt-4 text-sm font-semibold text-brand-red">Open {v.name} →</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
