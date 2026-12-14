// The site's design system: colours, type, cards, buttons and search.
import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { asset } from "@/lib/site";
import { ProductImage, ArrowIcon } from "@/components/shared";
import { AddToQuote } from "@/components/AddToQuote";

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

/** Product search, with suggestions as you type: components/SearchBar.tsx. */
export { SearchBar } from "@/components/SearchBar";

/**
 * Every card is the same size: square photo and a two-line name, which link
 * to the product's page on this site (/item/?p=<id>), and "Add to Quote",
 * which puts it in the current site's Quote Basket (components/AddToQuote.tsx).
 * Item numbers are on the product page, not here.
 */
export function ProductCard({ p, className = "" }: { p: Product; className?: string }) {
  return (
    <div className={`flex h-full flex-col rounded-xl border border-transparent bg-white p-2.5 transition hover:border-slate-200 hover:shadow-md ${className}`}>
      <SmartLink
        href={p.href}
        className="group flex flex-1 flex-col rounded-lg focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
      >
        <span className="block aspect-square overflow-hidden rounded-lg bg-white">
          <ProductImage product={p} className="size-full transition group-hover:scale-105" />
        </span>
        <span className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm font-medium leading-5 text-slate-900 group-hover:text-navy-700 group-hover:underline">
          {p.name}
        </span>
      </SmartLink>
      <AddToQuote id={p.id} name={p.name} />
    </div>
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
