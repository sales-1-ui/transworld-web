"use client";

// The product search box, with suggestions as you type: matching categories,
// the top products (photo, name, category) and "See all results". Spelling is
// forgiven the same way as on the results page (lib/search.ts). Works with the
// keyboard (arrows, Enter, Escape) and screen readers (ARIA combobox).
//
// It's a plain GET form to this site's /search/ page, so it works even before
// the page's scripts load. Nothing typed here leaves the visitor's browser:
// the search runs on a copy of the public catalogue (search.json).
import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Product } from "@/lib/catalog";
import { asset, searchHref } from "@/lib/site";
import { loadCatalog, matchingCategories, type CatLink } from "@/lib/catalog-client";
import { SearchIcon } from "@/components/shared";

type Option =
  | { kind: "cat"; href: string; c: CatLink }
  | { kind: "product"; href: string; p: Product; cat?: string }
  | { kind: "all"; href: string };
type Found = { q: string; options: Option[]; corrected?: string };

function Thumb({ p }: { p: Product }) {
  const [failed, setFailed] = useState(false);
  if (!p.image || failed) return <span className="size-10 shrink-0 rounded bg-slate-100" aria-hidden />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={asset(p.image)} alt="" loading="lazy" onError={() => setFailed(true)} className="size-10 shrink-0 rounded bg-white object-contain" />
  );
}

export function SearchBar({
  id,
  version,
  placeholder = "Search products: towels, kettles, amenities…",
}: {
  id: string;
  /** The catalogue data version (getClientData().version), so a new catalogue is never mixed with an old copy. */
  version: string;
  placeholder?: string;
}) {
  const router = useRouter();
  const listId = useId();
  const [value, setValue] = useState("");
  const [found, setFound] = useState<Found | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const q = value.trim();
    if (q.length < 2) return;
    let live = true;
    const t = setTimeout(async () => {
      const data = await loadCatalog(version);
      if (!live || !data) return;
      const { results, corrected } = data.search(q, 6);
      const options: Option[] = [
        ...matchingCategories(data, corrected ?? q).map((c): Option => ({ kind: "cat", href: c.href, c })),
        ...results.map((p): Option => ({ kind: "product", href: p.href, p, cat: data.cats.get(p.categoryPath.join("/"))?.name })),
      ];
      if (options.length) options.push({ kind: "all", href: searchHref(q) });
      setFound({ q, options, corrected });
      setActive(-1);
    }, 120);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [value, version]);

  const q = value.trim();
  const options = open && q.length >= 2 && found?.q === q ? found.options : [];
  const shown = options.length > 0;

  const go = (href: string) => {
    setOpen(false);
    setActive(-1);
    router.push(href);
  };

  return (
    <form
      action={asset("/search/")}
      method="get"
      role="search"
      className="relative flex w-full"
      onSubmit={(e) => {
        e.preventDefault();
        if (!q) return;
        go(active >= 0 && options[active] ? options[active].href : searchHref(q));
      }}
    >
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <input
        id={id}
        name="q"
        type="search"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setOpen(true);
        }}
        onFocus={() => {
          setOpen(true);
          // Fetch the catalogue and build the index while the visitor types.
          loadCatalog(version).then((d) => setTimeout(() => d?.search("")));
        }}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setOpen(false);
            setActive(-1);
          } else if (e.key === "ArrowDown" && options.length) {
            e.preventDefault();
            setActive((a) => (a + 1) % options.length);
          } else if (e.key === "ArrowUp" && options.length) {
            e.preventDefault();
            setActive((a) => (a <= 0 ? options.length : a) - 1);
          }
        }}
        placeholder={placeholder}
        autoComplete="off"
        enterKeyHint="search"
        maxLength={100}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={shown}
        aria-controls={listId}
        aria-activedescendant={shown && active >= 0 ? `${listId}-${active}` : undefined}
        className={`min-w-0 flex-1 rounded-l-lg border border-r-0 border-slate-300 bg-white px-4 text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-sky-400 h-11 text-sm`}
      />
      <button
        type="submit"
        aria-label="Search"
        className={`flex items-center gap-2 rounded-r-lg bg-brand-red px-5 font-semibold text-white hover:bg-brand-red-dark h-11 text-sm`}
      >
        <SearchIcon />
        {/* Tablets: just the magnifier, so the hint in the box is not cut off next to the big logo. */}
        <span className="hidden sm:inline md:max-lg:hidden">Search</span>
      </button>

      {shown && (
        <div className="absolute inset-x-0 top-full z-50 mt-1 max-h-[70vh] overflow-y-auto rounded-lg border border-slate-200 bg-white text-left shadow-xl">
          {found?.corrected && (
            <p className="border-b border-slate-100 px-3 py-2 text-xs text-slate-500">
              Showing results for <b className="text-slate-800">{found.corrected}</b>
            </p>
          )}
          <ul id={listId} role="listbox" aria-label="Search suggestions" className="py-1">
            {options.map((o, i) => (
              <li key={o.kind + o.href} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                <Link
                  href={o.href}
                  tabIndex={-1}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2 text-sm ${i === active ? "bg-navy-50" : "hover:bg-slate-50"} ${o.kind === "all" ? "border-t border-slate-100 font-semibold text-brand-red" : "text-slate-800"}`}
                >
                  {o.kind === "cat" && (
                    <>
                      <span className="flex size-10 shrink-0 items-center justify-center rounded bg-navy-50 text-navy-700" aria-hidden>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="size-5">
                          <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
                        </svg>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{o.c.name}</span>
                        <span className="block truncate text-xs text-slate-500">
                          Category{o.c.parent ? ` in ${o.c.parent}` : ""} · {o.c.count} items
                        </span>
                      </span>
                    </>
                  )}
                  {o.kind === "product" && (
                    <>
                      <Thumb p={o.p} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">{o.p.name}</span>
                        <span className="block truncate text-xs text-slate-500">{o.cat}</span>
                      </span>
                    </>
                  )}
                  {o.kind === "all" && <>See all results for &ldquo;{found?.q}&rdquo; →</>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}
