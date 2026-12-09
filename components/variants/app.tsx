// Layout C, "App": phone-first, works like an app.
// Compact header, bottom tab bar on phones, tile grid of categories, swipeable
// product rows, sticky filter chips and a sticky "Call for price" bar.
import Link from "next/link";
import {
  getCategoryTrail,
  getFeaturedProducts,
  getProductCount,
  getProductsIn,
  getSampleProducts,
  getTopCategories,
  type Category,
  type Product,
} from "@/lib/catalog";
import { site, asset } from "@/lib/site";
import {
  ArrowIcon,
  CategoryImage,
  Crumbs,
  GridIcon,
  HomeIcon,
  PhoneIcon,
  ProductImage,
  SearchIcon,
  addressLines,
  detailParts,
  vh,
} from "@/components/shared";
import { CategoryTile, SearchBar, SectionHeader, Wordmark, btn, text } from "@/components/ui";
import { CartButton } from "@/components/cart";
import { HeroSlider } from "@/components/HeroSlider";
import { heroSlides } from "@/components/hero-slides";
import { plural } from "@/lib/format";
import { Grid, Row, Chips } from "./app-views";

const V = "app" as const;
const h = (p: string) => vh(V, p);

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-2.5 sm:px-6">
          <Wordmark v={V} className="h-9" />
          <div className="mx-auto hidden w-full max-w-xl md:block"><SearchBar v={V} id="q-header" /></div>
          <nav className="ml-auto flex items-center gap-1 md:ml-0">
            <Link href={h("/c")} className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-100 md:flex">
              <GridIcon className="size-4" /> Categories
            </Link>
            <CartButton v={V} className="rounded-lg px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-100" labelClass="max-lg:sr-only" />
            <a href={site.phoneHref} className={`${btn.primary} px-4 py-2.5 text-sm max-md:hidden`}>
              <PhoneIcon /> Call
            </a>
            <Link href={h("/search")} className="rounded-lg p-2 text-navy-900 md:hidden" aria-label="Search">
              <SearchIcon />
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 pb-24 md:pb-0">{children}</main>

      <footer className="bg-navy-950 pb-24 text-slate-400 md:pb-0">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
          <Wordmark v={V} light />
          <p className="text-sm">{addressLines().join(", ")}</p>
          <div className="flex gap-5 text-sm">
            <Link href={h("/c")} className="hover:text-white">Categories</Link>
            <Link href={h("/company")} className="hover:text-white">About &amp; contact</Link>
            <a href={site.phoneHref} className="font-semibold text-white">{site.phone}</a>
          </div>
        </div>
      </footer>

      <nav aria-label="Quick links" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        <ul className="grid grid-cols-5 text-[11px] font-semibold text-slate-600">
          {[
            { name: "Home", href: h("/"), icon: <HomeIcon /> },
            { name: "Categories", href: h("/c"), icon: <GridIcon /> },
            { name: "Search", href: h("/search"), icon: <SearchIcon /> },
          ].map((t) => (
            <li key={t.name}>
              <Link href={t.href} className="flex flex-col items-center gap-1 py-2.5 hover:text-navy-900">{t.icon}{t.name}</Link>
            </li>
          ))}
          <li>
            <CartButton v={V} className="w-full flex-col !gap-1 py-2.5 hover:text-navy-900" />
          </li>
          <li>
            <a href={site.phoneHref} className="flex flex-col items-center gap-1 py-2.5 text-brand-red"><PhoneIcon className="size-5" />Call</a>
          </li>
        </ul>
      </nav>
    </div>
  );
}

export function Home() {
  const top = [...getTopCategories()].sort((a, b) => b.count - a.count);
  const featured = getFeaturedProducts(12);
  // 1 big (2x2) + 4 wide (2x1) + 12 small = 24 cells: full rows at 2, 4 and 6 across.
  const span = (i: number) => (i === 0 ? "col-span-2 row-span-2" : i < 5 ? "col-span-2" : "");
  return (
    <>
      <section className="mx-auto max-w-7xl px-4 pt-4 sm:px-6">
        <HeroSlider slides={heroSlides(V)} look="app" />
        <div className="mt-3 md:hidden"><SearchBar v={V} id="q-hero" /></div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <SectionHeader title="Categories" href={h("/c")} linkText="See all" />
        <div className="mt-4 grid auto-rows-[160px] grid-flow-dense grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
          {top.map((c, i) => (
            <CategoryTile key={c.href} v={V} c={c} big={i === 0} compact className={`h-full ${span(i)}`} />
          ))}
        </div>
      </section>

      <div className="pt-2">
        <Row title="Guest room favourites" products={featured} />
        {top.slice(0, 4).map((c) => (
          <Row key={c.href} title={c.name} href={h(c.href)} products={getSampleProducts(c, 12)} />
        ))}
      </div>

      <section className="mx-auto max-w-7xl px-4 pb-8 pt-2 sm:px-6">
        <div className="grid gap-3 md:grid-cols-3">
          <Link href={h("/cart/")} className="group flex flex-col justify-between rounded-xl bg-navy-900 p-5 text-white">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-sky-300">Room-in-a-Box</p>
              <p className="mt-2 text-lg font-bold">Full room setups, tailored to your specs and budget.</p>
            </div>
            <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-white/80 group-hover:text-white">Request a quote <ArrowIcon /></p>
          </Link>
          <Link href={h("/company")} className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-lg font-bold text-navy-900">Stocked in our own Richmond, BC warehouse</p>
            <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-navy-900 group-hover:text-brand-red">About Transworld <ArrowIcon /></p>
          </Link>
          <a href={site.phoneHref} className="group flex flex-col justify-between rounded-xl bg-brand-red p-5 text-white">
            <p className="text-lg font-bold">Talk to sales</p>
            <p className="mt-4 flex items-center gap-2 text-2xl font-extrabold">{site.phone} <ArrowIcon className="size-5 transition group-hover:translate-x-1" /></p>
          </a>
        </div>
      </section>
    </>
  );
}

export function CategoryView({ cat }: { cat: Category }) {
  const trail = getCategoryTrail(cat.path);
  const isLeaf = cat.children.length === 0;
  const chips = isLeaf ? cat.parent?.children ?? [] : cat.children;
  const products = isLeaf ? getProductsIn(cat) : getSampleProducts(cat, 12);
  return (
    <>
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 pt-3 sm:px-6">
          <Crumbs v={V} trail={trail.slice(0, -1)} current={cat.name} className="text-xs text-slate-500" linkClass="hover:text-navy-900" />
          <div className="mt-2 flex items-baseline gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">{cat.name}</h1>
            <span className="text-sm text-slate-500">{plural(cat.count, "product")}</span>
          </div>
        </div>
        {chips.length > 1 && (
          <div className="sticky top-[57px] z-30 bg-white">
            <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6"><Chips items={chips} activeHref={cat.href} /></div>
          </div>
        )}
      </div>
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        {!isLeaf && <h2 className={`mb-4 ${text.h2}`}>Popular</h2>}
        <Grid products={products} />
      </div>
    </>
  );
}

export function CategoryIndex() {
  const top = getTopCategories();
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">Categories</h1>
      <ul className="mt-5 space-y-3">
        {top.map((c) => (
          <li key={c.href} className="rounded-xl border border-slate-200 bg-white">
            <Link href={h(c.href)} className="flex items-center gap-4 p-3">
              <div className="size-14 shrink-0 rounded-lg bg-slate-50 p-1.5"><CategoryImage cat={c} className="size-full" /></div>
              <div className="min-w-0 flex-1">
                <h2 className="font-bold text-navy-900">{c.name}</h2>
                <p className="text-sm text-slate-500">{plural(c.count, "product")}{c.children.length > 0 && ` · ${plural(c.children.length, "group")}`}</p>
              </div>
              <span className="text-slate-400" aria-hidden>›</span>
            </Link>
            {c.children.length > 0 && (
              <div className="border-t border-slate-100 px-3 py-3">
                <div className="no-scrollbar flex gap-2 overflow-x-auto">
                  {c.children.map((s) => (
                    <Link key={s.href} href={h(s.href)} className="shrink-0 rounded-full border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:border-navy-700">
                      {s.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
