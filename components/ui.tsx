// The one design system shared by all three layouts: colours, type, cards,
// buttons and search. Layouts arrange these pieces differently; they don't
// restyle them.
import Link from "next/link";
import Form from "next/form";
import type { Category, Product } from "@/lib/catalog";
import type { VariantId } from "@/lib/site";
import { CategoryImage, ProductImage, SearchIcon, ArrowIcon, vh } from "@/components/shared";
import { plural } from "@/lib/format";

export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-lg bg-brand-red px-5 py-3 font-semibold text-white transition hover:bg-brand-red-dark",
  secondary:
    "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 font-semibold text-navy-900 transition hover:border-navy-700",
  onDark:
    "inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 px-5 py-3 font-semibold text-white transition hover:bg-white/10",
};

export const text = {
  eyebrow: "text-sm font-semibold uppercase tracking-wider text-brand-red",
  h1: "text-4xl font-extrabold tracking-tight text-navy-900 sm:text-5xl",
  h2: "text-2xl font-bold tracking-tight text-navy-900",
  muted: "text-slate-600",
  sku: "font-mono text-xs text-slate-500",
};

export function Wordmark({ v, light = false }: { v: VariantId; light?: boolean }) {
  return (
    <Link href={vh(v, "/")} className="flex flex-col leading-none" aria-label="Transworld home">
      <span className={`text-xl font-extrabold tracking-tight sm:text-2xl ${light ? "text-white" : "text-navy-900"}`}>
        TRANSWORLD
      </span>
      <span className={`mt-1 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.25em] ${light ? "text-sky-300" : "text-brand-red"}`}>
        Imports · Hospitality
      </span>
    </Link>
  );
}

export function SearchBar({
  v,
  id,
  size = "md",
  defaultValue = "",
}: {
  v: VariantId;
  id: string;
  size?: "md" | "lg";
  defaultValue?: string;
}) {
  const hgt = size === "lg" ? "h-14 text-base" : "h-11 text-sm";
  return (
    <Form action={vh(v, "/search/")} role="search" className="flex w-full">
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <input
        id={id}
        name="q"
        defaultValue={defaultValue}
        placeholder="Search by product name or item #"
        className={`min-w-0 flex-1 rounded-l-lg border border-r-0 border-slate-300 bg-white px-4 text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-sky-400 ${hgt}`}
      />
      <button
        type="submit"
        className={`flex items-center gap-2 rounded-r-lg bg-brand-red px-5 font-semibold text-white hover:bg-brand-red-dark ${hgt}`}
      >
        <SearchIcon />
        <span className="hidden sm:inline">Search</span>
      </button>
    </Form>
  );
}

export function ProductCard({ v, p }: { v: VariantId; p: Product }) {
  return (
    <Link
      href={vh(v, p.href)}
      className="group flex h-full flex-col rounded-xl border border-slate-200 bg-white p-3 transition hover:border-navy-700 hover:shadow-lg"
    >
      <div className="aspect-square overflow-hidden rounded-lg bg-white">
        <ProductImage product={p} className="size-full transition group-hover:scale-105" />
      </div>
      <h3 className="mt-3 line-clamp-2 text-sm font-medium leading-snug text-slate-900 group-hover:text-navy-700">
        {p.name}
      </h3>
      <p className={`mt-auto pt-2 ${text.sku}`}>Item # {p.sku}</p>
    </Link>
  );
}

/** Compact category row: small image, name, count. */
export function CategoryCard({ v, c }: { v: VariantId; c: Category }) {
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
}: {
  v: VariantId;
  c: Category;
  className?: string;
  big?: boolean;
}) {
  return (
    <Link
      href={vh(v, c.href)}
      className={`group flex flex-col rounded-xl border border-slate-200 bg-white p-4 transition hover:border-navy-700 hover:shadow-lg ${className}`}
    >
      <div className={`flex flex-1 items-center justify-center ${big ? "min-h-56" : "min-h-28"}`}>
        <CategoryImage
          cat={c}
          className={`transition duration-300 group-hover:scale-105 ${big ? "max-h-64 w-3/4" : "max-h-28 w-3/4"}`}
        />
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h3 className={`font-bold text-navy-900 ${big ? "text-2xl" : "text-base"}`}>{c.name}</h3>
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
