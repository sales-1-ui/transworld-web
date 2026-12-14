// The site's design system: colours, type, cards, buttons and search.
import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { asset, old, oldPages } from "@/lib/site";
import { ProductImage, SearchIcon, ArrowIcon } from "@/components/shared";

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
        src={asset(light ? "/home-assets/img/logo-white.png" : "/home-assets/img/logo.png")}
        alt="Transworld Imports / Hospitality"
        width={300}
        height={light ? 66 : 68}
        className={`w-auto ${className}`}
      />
    </Link>
  );
}

/**
 * Product search. It sends the words to the current site's own search
 * (products.php?keywords=...), the same form as the current site's header, so
 * shoppers get its results, prices and Request Quote buttons.
 */
export function SearchBar({
  id,
  size = "md",
  placeholder = "Search products: towels, kettles, amenities…",
}: {
  id: string;
  size?: "md" | "lg";
  placeholder?: string;
}) {
  const hgt = size === "lg" ? "h-12 text-base" : "h-11 text-sm";
  return (
    <form action={old(oldPages.search)} method="get" role="search" className="relative flex w-full">
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <input
        id={id}
        name="keywords"
        type="search"
        placeholder={placeholder}
        autoComplete="off"
        enterKeyHint="search"
        className={`min-w-0 flex-1 rounded-l-lg border border-r-0 border-slate-300 bg-white px-4 text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-sky-400 ${hgt}`}
      />
      <button
        type="submit"
        aria-label="Search"
        className={`flex items-center gap-2 rounded-r-lg bg-brand-red px-5 font-semibold text-white hover:bg-brand-red-dark ${hgt}`}
      >
        <SearchIcon />
        <span className="hidden sm:inline">Search</span>
      </button>
    </form>
  );
}

/**
 * Every card is the same size: square photo and a two-line name. The whole
 * card links to the product's page on the current site, where its Request
 * Quote button and (for signed-in customers) the price are. Item numbers are
 * internal, so shoppers don't see them here.
 */
export function ProductCard({ p, className = "" }: { p: Product; className?: string }) {
  return (
    <SmartLink
      href={p.href}
      className={`group flex h-full flex-col rounded-xl border border-transparent bg-white p-2.5 transition hover:border-slate-200 hover:shadow-md focus:outline-none focus-visible:outline-2 focus-visible:outline-sky-400 ${className}`}
    >
      <span className="block aspect-square overflow-hidden rounded-lg bg-white">
        <ProductImage product={p} className="size-full transition group-hover:scale-105" />
      </span>
      <span className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm font-medium leading-5 text-slate-900 group-hover:text-navy-700">{p.name}</span>
      <span className="mt-auto flex items-center gap-1 pt-2 text-sm font-semibold text-brand-red">
        Details &amp; quote <ArrowIcon className="size-3.5" />
      </span>
    </SmartLink>
  );
}

/** A link that may go to this site (next/link) or to the current site (a plain link). */
export function SmartLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return /^https?:/.test(href) ? (
    <a href={href} className={className}>{children}</a>
  ) : (
    <Link href={href} className={className}>{children}</Link>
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
        <SmartLink href={href} className="flex items-center gap-1 text-sm font-semibold text-brand-red hover:underline">
          {linkText} <ArrowIcon />
        </SmartLink>
      )}
    </div>
  );
}
