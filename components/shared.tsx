import Link from "next/link";
import type { Category, Product } from "@/lib/catalog";
import { site, type VariantId } from "@/lib/site";
import { ProductImage } from "@/components/ProductImage";

export { ProductImage };

/** Prefix a site path with the layout variant, e.g. /c/laundry -> /bold/c/laundry */
export function vh(v: VariantId, path: string) {
  return path === "/" ? `/${v}` : `/${v}${path}`;
}

export function CategoryImage({
  cat,
  className = "",
}: {
  cat: { name: string; image?: string | null };
  className?: string;
}) {
  return <ProductImage product={{ image: cat.image ?? null, name: cat.name }} className={className} />;
}

export function Crumbs({
  v,
  trail,
  className = "",
  linkClass = "hover:underline",
  current,
}: {
  v: VariantId;
  trail: Pick<Category, "name" | "href">[];
  className?: string;
  linkClass?: string;
  current?: string;
}) {
  const items = [
    { name: "Home", href: vh(v, "/") },
    { name: "Products", href: vh(v, "/c") },
    ...trail.map((c) => ({ name: c.name, href: vh(v, c.href) })),
  ];
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {items.map((it, i) => {
          const last = i === items.length - 1 && !current;
          return (
            <li key={it.href} className="flex items-center gap-1.5">
              {last ? (
                <span aria-current="page" className="font-medium">
                  {it.name}
                </span>
              ) : (
                <Link href={it.href} className={linkClass}>
                  {it.name}
                </Link>
              )}
              {!last && <span aria-hidden className="opacity-40">/</span>}
            </li>
          );
        })}
        {current && (
          <li aria-current="page" className="font-medium line-clamp-1">
            {current}
          </li>
        )}
      </ol>
    </nav>
  );
}

export function PhoneIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={className} aria-hidden>
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
    </svg>
  );
}

export function MailIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={className} aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

export function ChevronIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={className} aria-hidden>
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

export function SearchIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={className} aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function ArrowIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={className} aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function GridIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={className} aria-hidden>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

export function HomeIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={className} aria-hidden>
      <path d="M3 11 12 3l9 8M5 10v10h14V10" />
    </svg>
  );
}

export function addressLines() {
  const a = site.address;
  return [a.street, `${a.city}, ${a.region} ${a.postal}`, a.country];
}

/** Product details often run several specs together with " - ". */
export function detailParts(details: string): string[] {
  return details
    .split(/\s+-\s+|,\s+(?=[A-Z0-9])/)
    .map((s) => s.trim().replace(/\.$/, ""))
    .filter(Boolean);
}
