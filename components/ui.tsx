// The site's design system: colours, type, cards, buttons and search.
import Link from "next/link";
import Form from "next/form";
import type { Product } from "@/lib/catalog";
import { asset } from "@/lib/site";
import { ProductImage, SearchIcon, ArrowIcon } from "@/components/shared";
import { plural } from "@/lib/format";
import { AddToCartSmall, CartIcon } from "@/components/cart";
import { SearchInput } from "@/components/SearchInput";

export { btn, text } from "@/components/styles";
import { btn, text } from "@/components/styles";

/**
 * The real Transworld logo, the files from transworldimports.com, unchanged:
 * logo.png (navy lettering, maple leaf) on light backgrounds, logo-white.png
 * (the white version, its navy box made see-through) on dark ones.
 * Both are only 300px wide; ask the client for a vector file to make them crisp.
 */
export function Wordmark({ light = false, className = "h-9 sm:h-11" }: { light?: boolean; className?: string }) {
  return (
    <Link href="/" className="shrink-0" aria-label="Transworld Imports / Hospitality home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={asset(light ? "/img/logo-white.png" : "/img/logo.png")}
        alt="Transworld Imports / Hospitality"
        width={300}
        height={light ? 66 : 68}
        className={`w-auto ${className}`}
      />
    </Link>
  );
}

export function SearchBar({
  id,
  size = "md",
  defaultValue = "",
}: {
  id: string;
  size?: "md" | "lg";
  defaultValue?: string;
}) {
  const hgt = size === "lg" ? "h-12 text-base" : "h-11 text-sm";
  const [l, r] = ["rounded-l-lg", "rounded-r-lg"];
  return (
    <Form action="/search/" role="search" className="relative flex w-full">
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <SearchInput
        id={id}
        defaultValue={defaultValue}
        className={`min-w-0 flex-1 ${l} border border-r-0 border-slate-300 bg-white px-4 text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-sky-400 ${hgt}`}
      />
      <button
        type="submit"
        className={`flex items-center gap-2 ${r} bg-brand-red px-5 font-semibold text-white hover:bg-brand-red-dark ${hgt}`}
      >
        <SearchIcon />
        <span className="hidden sm:inline">Search</span>
      </button>
    </Form>
  );
}

/** Under search results: the spelling fix that was used, or a "closest matches" notice. */
export function SearchNote({ approx = false, corrected }: { approx?: boolean; corrected?: string }) {
  if (corrected)
    return (
      <p className="mt-1 text-sm text-slate-600">
        Showing results for <b className="text-navy-900">{corrected}</b>
      </p>
    );
  if (approx) return <p className="mt-1 text-sm text-amber-700">No exact match, so these are the closest matches.</p>;
  return null;
}

/**
 * Every card is the same size: square photo, a two-line name and an "Add to
 * cart" button. Item numbers are internal, so shoppers don't see them. The whole card links to the product (the link's
 * ::after covers it); the button sits above that layer.
 */
export function ProductCard({ p, className = "", flat = false }: { p: Product; className?: string; flat?: boolean }) {
  // flat: no outline until hovered (the App layout's cleaner look).
  const frame = flat ? "border-transparent hover:border-slate-200 hover:shadow-md" : "border-slate-200 hover:border-navy-700 hover:shadow-lg";
  return (
    <div className={`group relative flex h-full flex-col rounded-xl border bg-white p-2.5 transition ${frame} ${className}`}>
      <div className="aspect-square overflow-hidden rounded-lg bg-white">
        <ProductImage product={p} className="size-full transition group-hover:scale-105" />
      </div>
      <h3 className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm font-medium leading-5 text-slate-900 group-hover:text-navy-700">
        <Link href={p.href} className="after:absolute after:inset-0 after:rounded-xl focus:outline-none focus-visible:after:outline-2 focus-visible:after:outline-sky-400">
          {p.name}
        </Link>
      </h3>
      <AddToCartSmall product={cartProduct(p)} className="mt-2" />
    </div>
  );
}

/** What the cart keeps about a product. */
export const cartProduct = (p: Product) => ({ slug: p.slug, sku: p.sku, name: p.name, image: p.image });

export function SectionHeader({
  title,
  eyebrow,
  href,
  linkText,
}: {
  title: string;
  eyebrow?: string;
  href?: string;
  linkText?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && <p className={text.eyebrow}>{eyebrow}</p>}
        <h2 className={`${text.h2} ${eyebrow ? "mt-1" : ""}`}>{title}</h2>
      </div>
      {href && (
        <Link href={href} className="flex items-center gap-1 text-sm font-semibold text-brand-red hover:underline">
          {linkText} <ArrowIcon />
        </Link>
      )}
    </div>
  );
}
