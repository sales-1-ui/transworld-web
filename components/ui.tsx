// The one design system shared by all three layouts: colours, type, cards,
// buttons and search. Layouts arrange these pieces differently; they don't
// restyle them.
import Link from "next/link";
import Form from "next/form";
import type { Category, Product } from "@/lib/catalog";
import { asset, type VariantId } from "@/lib/site";
import { CategoryImage, ProductImage, SearchIcon, ArrowIcon, vh } from "@/components/shared";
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
export function Wordmark({ v, light = false, className = "h-9 sm:h-11" }: { v: VariantId; light?: boolean; className?: string }) {
  return (
    <Link href={vh(v, "/")} className="shrink-0" aria-label="Transworld Imports / Hospitality home">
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
  v,
  id,
  size = "md",
  defaultValue = "",
  pill = false,
}: {
  v: VariantId;
  id: string;
  size?: "md" | "lg";
  defaultValue?: string;
  /** Fully rounded ends (the Showcase layout). */
  pill?: boolean;
}) {
  const hgt = size === "lg" ? "h-12 text-base" : "h-11 text-sm";
  const [l, r] = pill ? ["rounded-l-full pl-5", "rounded-r-full pr-6"] : ["rounded-l-lg", "rounded-r-lg"];
  return (
    <Form action={vh(v, "/search/")} role="search" className="relative flex w-full">
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <SearchInput
        v={v}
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
export function ProductCard({ v, p, className = "", flat = false }: { v: VariantId; p: Product; className?: string; flat?: boolean }) {
  // flat: no outline until hovered (the App layout's cleaner look).
  const frame = flat ? "border-transparent hover:border-slate-200 hover:shadow-md" : "border-slate-200 hover:border-navy-700 hover:shadow-lg";
  return (
    <div className={`group relative flex h-full flex-col rounded-xl border bg-white p-2.5 transition ${frame} ${className}`}>
      <div className="aspect-square overflow-hidden rounded-lg bg-white">
        <ProductImage product={p} className="size-full transition group-hover:scale-105" />
      </div>
      <h3 className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm font-medium leading-5 text-slate-900 group-hover:text-navy-700">
        <Link href={vh(v, p.href)} className="after:absolute after:inset-0 after:rounded-xl focus:outline-none focus-visible:after:outline-2 focus-visible:after:outline-sky-400">
          {p.name}
        </Link>
      </h3>
      <AddToCartSmall product={cartProduct(p)} className="mt-2" />
    </div>
  );
}

/** What the cart keeps about a product. */
export const cartProduct = (p: Product) => ({ slug: p.slug, sku: p.sku, name: p.name, image: p.image });

/** The extra tile that makes the 17 categories an even grid of 18. */
export function QuoteTile({ v, className = "" }: { v: VariantId; className?: string }) {
  return (
    <Link
      href={vh(v, "/cart/")}
      className={`group flex flex-col items-center justify-center gap-2 rounded-xl border border-navy-900 bg-navy-900 p-3 text-center text-white transition hover:bg-navy-800 ${className}`}
    >
      <span className="grid size-12 place-items-center rounded-full bg-white/10">
        <CartIcon className="size-6" />
      </span>
      <span className="text-sm font-bold">Request a quote</span>
      <span className="text-xs text-slate-300">Add items to your cart, then send one request</span>
    </Link>
  );
}

/** Compact category row: small image, name, count. `stacked` puts the image on top. */
export function CategoryCard({ v, c, stacked = false }: { v: VariantId; c: Category; stacked?: boolean }) {
  if (stacked)
    return (
      <Link
        href={vh(v, c.href)}
        className="group flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 text-center transition hover:border-navy-700 hover:shadow-md"
      >
        <div className="size-20 overflow-hidden rounded-lg bg-slate-50 p-1.5">
          <CategoryImage cat={c} className="size-full transition group-hover:scale-105" />
        </div>
        <div className="min-w-0">
          <h3 className="line-clamp-2 text-sm font-semibold leading-5 text-slate-900 group-hover:text-navy-700">{c.name}</h3>
          <p className="text-xs text-slate-500">{plural(c.count, "product")}</p>
        </div>
      </Link>
    );
  return (
    <Link
      href={vh(v, c.href)}
      className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-navy-700 hover:shadow-md"
    >
      <div className="size-16 shrink-0 overflow-hidden rounded-lg bg-slate-50 p-1.5">
        <CategoryImage cat={c} className="size-full" />
      </div>
      <div className="min-w-0">
        <h3 className="truncate text-sm font-semibold text-slate-900 group-hover:text-navy-700">{c.name}</h3>
        <p className="text-xs text-slate-500">{plural(c.count, "product")}</p>
      </div>
    </Link>
  );
}

/** Image-led category tile. Same card styling, bigger picture. */
export function CategoryTile({
  v,
  c,
  className = "",
  big = false,
  compact = false,
}: {
  v: VariantId;
  c: Category;
  className?: string;
  big?: boolean;
  /** Smaller picture and padding, for short grid rows. */
  compact?: boolean;
}) {
  const pic = big ? ["min-h-56", "max-h-64"] : compact ? ["min-h-16", "max-h-20"] : ["min-h-28", "max-h-28"];
  return (
    <Link
      href={vh(v, c.href)}
      className={`group flex min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-navy-700 hover:shadow-lg ${compact ? "p-3" : "p-4"} ${className}`}
    >
      <div className={`flex min-h-0 flex-1 items-center justify-center ${pic[0]}`}>
        <CategoryImage
          cat={c}
          className={`w-3/4 transition duration-300 group-hover:scale-105 ${pic[1]} ${compact && !big ? "h-full" : ""}`}
        />
      </div>
      <div className={`${compact ? "mt-2" : "mt-3"} flex items-end justify-between gap-3`}>
        <div className="min-w-0">
          <h3 className={`truncate font-bold text-navy-900 ${big ? "text-2xl" : compact ? "text-sm" : "text-base"}`}>{c.name}</h3>
          <p className="text-xs text-slate-500">{plural(c.count, "product")}</p>
        </div>
        <span className="shrink-0 rounded-full bg-slate-100 p-2 text-navy-900 transition group-hover:bg-brand-red group-hover:text-white">
          <ArrowIcon />
        </span>
      </div>
    </Link>
  );
}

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

export const menuTheme = {
  button: "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold",
  panel: "bg-white text-slate-900",
  heading: "text-lg font-bold text-navy-900",
  row: "rounded-lg hover:bg-slate-100",
  muted: "text-slate-400",
  accent: "text-brand-red",
};
