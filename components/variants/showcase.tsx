// Layout B, "Showcase": the modern one. Slim frosted header with a pill search
// and a row of category pills, a full-width photo hero, a bento grid of big
// category tiles, rounded pill buttons, and tight, compact sections.
import Link from "next/link";
import {
  getCategory,
  getCategoryTrail,
  getFeaturedProducts,
  getNavTree,
  getProductCount,
  getProductsIn,
  getSampleProducts,
  getTopCategories,
  type Category,
} from "@/lib/catalog";
import { site } from "@/lib/site";
import { MobileMenu } from "@/components/MobileMenu";
import { CategoryImage, Crumbs, PhoneIcon, SearchIcon, addressLines, vh } from "@/components/shared";
import { CategoryTile, SearchBar, SectionHeader, Wordmark, menuTheme, text } from "@/components/ui";
import { CartButton } from "@/components/cart";
import { HeroSlider } from "@/components/HeroSlider";
import { heroSlides } from "@/components/hero-slides";
import { plural } from "@/lib/format";
import { Grid, pill } from "./showcase-views";

const V = "showcase" as const;
const h = (p: string) => vh(V, p);

export function Shell({ children }: { children: React.ReactNode }) {
  const top = getTopCategories();
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 sm:px-6">
          <div className="lg:hidden">
            <MobileMenu
              tree={getNavTree(3)}
              prefix={`/${V}`}
              label=""
              extraLinks={[
                { name: "Cart & quote request", href: h("/cart/") },
                { name: "About & contact", href: h("/company") },
              ]}
              theme={{ ...menuTheme, button: `${menuTheme.button} rounded-full text-navy-900 hover:bg-slate-100` }}
            />
          </div>
          <Wordmark v={V} className="h-9 sm:h-10" />
          <div className="mx-auto hidden w-full max-w-lg md:block">
            <SearchBar v={V} id="q-header" pill />
          </div>
          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <Link href={h("/search")} className="rounded-full p-2.5 text-navy-900 hover:bg-slate-100 md:hidden" aria-label="Search">
              <SearchIcon />
            </Link>
            <Link href={h("/company")} className="rounded-full px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-100 max-xl:hidden">
              About
            </Link>
            <CartButton v={V} className="rounded-full px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-100" labelClass="max-lg:sr-only" />
            <a href={site.phoneHref} className={`${pill.navy} px-4 py-2 max-sm:hidden`}>
              <PhoneIcon /> {site.phone}
            </a>
          </div>
        </div>
        <nav aria-label="Categories" className="hidden lg:block">
          <ul className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-5 pb-2 text-sm font-medium">
            {top.slice(0, 9).map((c) => (
              <li key={c.href}>
                <Link href={h(c.href)} className="block whitespace-nowrap rounded-full px-3 py-1.5 text-slate-600 transition hover:bg-navy-50 hover:text-navy-900">
                  {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href={h("/c")} className="block whitespace-nowrap rounded-full bg-navy-50 px-3 py-1.5 font-semibold text-navy-900 hover:bg-navy-100">
                All categories →
              </Link>
            </li>
          </ul>
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <section className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-gradient-to-br from-navy-900 to-navy-700 px-6 py-8 text-white sm:px-10 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Setting up or restocking a property?</h2>
            <p className="mt-2 text-slate-300">Trade pricing, volume orders and Room-in-a-Box setups. One request covers everything.</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            <Link href={h("/cart/")} className={pill.red}>Request a quote</Link>
            <a href={site.phoneHref} className={pill.ghost}><PhoneIcon /> {site.phone}</a>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-slate-50 text-slate-600">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 md:grid-cols-[auto_1fr_auto] md:items-center">
          <Wordmark v={V} className="h-9" />
          <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm md:justify-center">
            {top.slice(0, 8).map((c) => (
              <li key={c.href}><Link href={h(c.href)} className="hover:text-navy-900">{c.name}</Link></li>
            ))}
            <li><Link href={h("/c")} className="font-semibold text-navy-900">All categories</Link></li>
          </ul>
          <div className="text-sm md:text-right">
            <p>{addressLines().slice(0, 2).join(", ")}</p>
            <p>
              Tel <a href={site.phoneHref} className="font-semibold text-navy-900">{site.phone}</a> · Fax {site.fax}
            </p>
          </div>
        </div>
        <p className="border-t border-slate-200 py-4 text-center text-xs text-slate-400">© {new Date().getFullYear()} Transworld Imports Inc.</p>
      </footer>
    </div>
  );
}

export function Home() {
  const top = [...getTopCategories()].sort((a, b) => b.count - a.count);
  const collections = getCategory(["amenities", "amenity-collections"]);
  const featured = getFeaturedProducts(12);
  const count = getProductCount();
  const values = [
    [count.toLocaleString(), "products in our catalog"],
    [`${site.yearsInBusiness} years`, "supplying hospitality"],
    ["Richmond, BC", "our own distribution centre"],
    ["One quote", "for every room you're stocking"],
  ];
  return (
    <>
      <section className="mx-auto max-w-[1440px] px-3 pt-3 sm:px-4">
        <HeroSlider slides={heroSlides(V)} look="showcase" />
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {values.map(([a, b]) => (
            <div key={a} className="rounded-2xl bg-navy-50 px-4 py-3">
              <dt className="text-lg font-extrabold tracking-tight text-navy-900">{a}</dt>
              <dd className="text-sm text-slate-600">{b}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-center text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
          {site.serves.join("  ·  ")}
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <SectionHeader eyebrow="Our range" title="Shop by category" href={h("/c")} linkText="Every category" />
        {/* 1 big tile (2x2) + 16 = 20 cells: 5 full rows at 4 across, 10 at 2. */}
        <div className="mt-4 grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {top.map((c, i) => (
            <CategoryTile key={c.href} v={V} c={c} big={i === 0} className={i === 0 ? "sm:col-span-2 sm:row-span-2" : ""} />
          ))}
        </div>
      </section>

      {collections && collections.children.length > 0 && (
        <section className="bg-slate-50 py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <SectionHeader eyebrow="In-room amenities" title="Amenity collections" href={h(collections.href)} linkText="View all" />
          </div>
          <div className="no-scrollbar mx-auto mt-4 flex max-w-7xl snap-x gap-3 overflow-x-auto px-4 pb-2 sm:px-6">
            {collections.children.map((c) => (
              <div key={c.href} className="w-48 shrink-0 snap-start"><CategoryTile v={V} c={c} className="h-full" /></div>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <SectionHeader eyebrow="Guest room essentials" title="Favourites" />
        <div className="mt-4"><Grid products={featured} /></div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-8 text-center sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Brands we carry</p>
        <p className="mt-3 font-semibold leading-relaxed text-slate-400">{site.brands.join("  ·  ")}</p>
      </section>
    </>
  );
}

function PageHead({ trail, title, sub, current }: { trail: Category[]; title: string; sub: string; current?: string }) {
  return (
    <div className="bg-gradient-to-b from-navy-50 to-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Crumbs v={V} trail={trail} current={current} className="text-sm text-slate-500" linkClass="hover:text-navy-900" />
        <div className="mt-2 flex flex-wrap items-baseline gap-x-3">
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">{title}</h1>
          <p className="text-slate-500">{sub}</p>
        </div>
      </div>
    </div>
  );
}

export function CategoryView({ cat }: { cat: Category }) {
  const trail = getCategoryTrail(cat.path);
  const isLeaf = cat.children.length === 0;
  const siblings = cat.parent ? cat.parent.children : [];
  const products = isLeaf ? getProductsIn(cat) : getSampleProducts(cat, 12);
  return (
    <>
      <PageHead trail={trail} title={cat.name} sub={plural(cat.count, "product")} />
      <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        {isLeaf && siblings.length > 1 && (
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-5 sm:mx-0 sm:flex-wrap sm:px-0">
            {siblings.map((s) => (
              <Link
                key={s.href}
                href={h(s.href)}
                className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-medium ${s.href === cat.href ? "border-navy-900 bg-navy-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-navy-700"}`}
              >
                {s.name}
              </Link>
            ))}
          </div>
        )}
        {!isLeaf && (
          <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {cat.children.map((c) => <CategoryTile key={c.href} v={V} c={c} />)}
          </div>
        )}
        {!isLeaf && <h2 className={`mb-4 ${text.h2}`}>Popular in {cat.name}</h2>}
        <Grid products={products} />
      </div>
    </>
  );
}

export function CategoryIndex() {
  const top = getTopCategories();
  return (
    <>
      <PageHead trail={[]} title="Our range" sub={`${top.length} categories`} />
      <div className="mx-auto grid max-w-7xl gap-3 px-4 pb-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {top.map((c) => (
          <div key={c.href} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4">
            <Link href={h(c.href)} className="group size-20 shrink-0 rounded-xl bg-slate-50 p-2">
              <CategoryImage cat={c} className="size-full transition group-hover:scale-105" />
            </Link>
            <div className="min-w-0">
              <Link href={h(c.href)} className="text-lg font-bold text-navy-900 hover:text-brand-red">{c.name}</Link>
              <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-sm text-slate-600">
                {c.children.map((s) => (
                  <li key={s.href}><Link href={h(s.href)} className="hover:text-brand-red">{s.name}</Link></li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
