// Layout C, "App": phone-first, works like an app.
// Compact header, bottom tab bar on phones, tile grid of categories, swipeable
// product rows, sticky filter chips and a sticky "Call for price" bar.
import Link from "next/link";
import {
  getCategoryTrail,
  getFeaturedProducts,
  getProductCount,
  getProductsIn,
  getRelatedProducts,
  getSampleProducts,
  getTopCategories,
  type Category,
  type Product,
} from "@/lib/catalog";
import { site } from "@/lib/site";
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
import { CategoryTile, ProductCard, SearchBar, SectionHeader, Wordmark, btn, text } from "@/components/ui";

const V = "app" as const;
const h = (p: string) => vh(V, p);

function Grid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((p) => <ProductCard key={p.id} v={V} p={p} />)}
    </div>
  );
}

function Row({ title, href, products }: { title: string; href?: string; products: Product[] }) {
  return (
    <section className="py-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader title={title} href={href} linkText="See all" />
      </div>
      <div className="no-scrollbar mx-auto mt-4 flex max-w-7xl snap-x gap-3 overflow-x-auto px-4 pb-2 sm:px-6">
        {products.map((p) => (
          <div key={p.id} className="w-40 shrink-0 snap-start sm:w-48"><ProductCard v={V} p={p} /></div>
        ))}
      </div>
    </section>
  );
}

function Chips({ items, activeHref }: { items: Category[]; activeHref?: string }) {
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto">
      {items.map((c) => (
        <Link
          key={c.href}
          href={h(c.href)}
          className={`flex shrink-0 items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-4 text-sm font-medium transition ${c.href === activeHref ? "border-navy-900 bg-navy-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-navy-700"}`}
        >
          <span className="size-7 overflow-hidden rounded-full bg-slate-50 p-0.5"><CategoryImage cat={c} className="size-full" /></span>
          {c.name}
          <span className={`text-xs ${c.href === activeHref ? "text-white/60" : "text-slate-400"}`}>{c.count}</span>
        </Link>
      ))}
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-2.5 sm:px-6">
          <Wordmark v={V} />
          <div className="mx-auto hidden w-full max-w-xl md:block"><SearchBar v={V} id="q-header" /></div>
          <nav className="ml-auto flex items-center gap-1 md:ml-0">
            <Link href={h("/c")} className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-100 md:flex">
              <GridIcon className="size-4" /> Categories
            </Link>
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
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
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
        <ul className="grid grid-cols-4 text-[11px] font-semibold text-slate-600">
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
            <a href={site.phoneHref} className="flex flex-col items-center gap-1 py-2.5 text-brand-red"><PhoneIcon className="size-5" />Call</a>
          </li>
        </ul>
      </nav>
    </div>
  );
}

export function Home() {
  const top = [...getTopCategories()].sort((a, b) => b.count - a.count);
  const featured = getFeaturedProducts(10);
  const count = getProductCount();
  const span = (i: number) => (i === 0 ? "col-span-2 row-span-2" : i < 3 ? "col-span-2" : "");
  return (
    <>
      <section className="bg-navy-900 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:py-16">
          <div>
            <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              Stock every room from one supplier.
            </h1>
            <p className="mt-4 max-w-lg text-lg text-slate-300">
              Linens, amenities, appliances and housekeeping supplies for hotels, motels, resorts, rentals and foodservice.
            </p>
            <div className="mt-6 max-w-xl"><SearchBar v={V} id="q-hero" size="lg" /></div>
            <div className="mt-5 flex flex-wrap gap-2 text-sm">
              {[`${count.toLocaleString()} products`, `${top.length} categories`, `${site.yearsInBusiness} years`, "Richmond, BC"].map((s) => (
                <span key={s} className="rounded-full border border-white/20 px-3 py-1 font-medium text-slate-200">{s}</span>
              ))}
            </div>
          </div>
          <div className="relative hidden h-80 lg:block" aria-hidden>
            {featured.slice(0, 3).map((p, i) => (
              <div key={p.id} className={`absolute w-52 shadow-2xl ${["left-4 top-0 -rotate-6", "right-6 top-10 rotate-3", "bottom-0 left-28 -rotate-1"][i]}`}>
                <ProductCard v={V} p={p} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <SectionHeader title="Categories" href={h("/c")} linkText="See all" />
        <div className="mt-5 grid auto-rows-[170px] grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
          {top.map((c, i) => (
            <CategoryTile key={c.href} v={V} c={c} big={i === 0} className={`h-full ${span(i)}`} />
          ))}
        </div>
      </section>

      <div className="pt-6">
        <Row title="Guest room favourites" products={featured} />
        {top.slice(0, 4).map((c) => (
          <Row key={c.href} title={c.name} href={h(c.href)} products={getSampleProducts(c, 12)} />
        ))}
      </div>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-3 md:grid-cols-3 md:grid-rows-2">
          <div className="relative overflow-hidden rounded-xl md:col-span-2 md:row-span-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/warehouse-aisle.jpg" alt="Inside the Transworld warehouse" className="h-full min-h-64 w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/85 to-transparent p-6 text-white">
              <p className="text-2xl font-bold">Stocked in our own Richmond, BC warehouse</p>
            </div>
          </div>
          <Link href={h("/company")} className="group flex flex-col justify-between rounded-xl bg-navy-900 p-6 text-white">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-sky-300">Room-in-a-Box</p>
              <p className="mt-2 text-xl font-bold">Full room setups, tailored to your specs and budget.</p>
            </div>
            <p className="mt-6 flex items-center gap-2 text-sm font-semibold text-white/80 group-hover:text-white">How it works <ArrowIcon /></p>
          </Link>
          <a href={site.phoneHref} className="group flex flex-col justify-between rounded-xl bg-brand-red p-6 text-white">
            <p className="text-xl font-bold">Talk to sales</p>
            <p className="mt-6 flex items-center gap-2 text-2xl font-extrabold">{site.phone} <ArrowIcon className="size-5 transition group-hover:translate-x-1" /></p>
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
  const products = isLeaf ? getProductsIn(cat) : getSampleProducts(cat, 15);
  return (
    <>
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6">
          <Crumbs v={V} trail={trail.slice(0, -1)} current={cat.name} className="text-xs text-slate-500" linkClass="hover:text-navy-900" />
          <div className="mt-2 flex items-baseline gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">{cat.name}</h1>
            <span className="text-sm text-slate-500">{cat.count.toLocaleString()} products</span>
          </div>
        </div>
        {chips.length > 1 && (
          <div className="sticky top-[57px] z-30 bg-white">
            <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6"><Chips items={chips} activeHref={cat.href} /></div>
          </div>
        )}
      </div>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {!isLeaf && <h2 className={`mb-4 ${text.h2}`}>Popular</h2>}
        <Grid products={products} />
      </div>
    </>
  );
}

export function ProductView({ product }: { product: Product }) {
  const trail = getCategoryTrail(product.categoryPath);
  const leaf = trail[trail.length - 1];
  const related = getRelatedProducts(product, 10);
  const parts = detailParts(product.details);
  return (
    <>
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
        <Link href={h(leaf.href)} className="inline-flex items-center gap-1 text-sm font-semibold text-navy-900 hover:text-brand-red">
          <span aria-hidden>←</span> {leaf.name}
        </Link>
        <div className="mt-4 grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:gap-10">
          <div className="flex aspect-square items-center justify-center rounded-2xl border border-slate-200 bg-white p-8">
            <ProductImage product={product} className="size-full" eager />
          </div>
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-navy-900 sm:text-3xl">{product.name}</h1>
            <p className="mt-2 inline-block rounded-md bg-slate-100 px-2.5 py-1 font-mono text-sm text-slate-700">Item # {product.sku}</p>
            {parts.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2">
                {parts.map((d) => (
                  <li key={d} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">{d}</li>
                ))}
              </ul>
            )}
            <div className="mt-6 hidden rounded-xl border border-slate-200 bg-white p-5 md:block">
              <p className="font-semibold text-navy-900">Get pricing &amp; stock</p>
              <p className="mt-1 text-sm text-slate-600">Call with the item number. Volume quotes available.</p>
              <a href={site.phoneHref} className={`${btn.primary} mt-4 w-full`}><PhoneIcon /> Call {site.phone}</a>
            </div>
          </div>
        </div>
      </div>
      {related.length > 0 && <Row title={`More ${leaf.name.toLowerCase()}`} href={h(leaf.href)} products={related} />}

      <div className="fixed inset-x-3 bottom-[4.5rem] z-30 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-2 pl-4 shadow-xl md:hidden">
        <span className="truncate font-mono text-sm text-slate-700">#{product.sku}</span>
        <a href={site.phoneHref} className={`${btn.primary} shrink-0 px-4 py-2.5 text-sm`}><PhoneIcon /> Call for price</a>
      </div>
    </>
  );
}

export function SearchView({ q, results }: { q: string; results: Product[] }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="max-w-2xl"><SearchBar v={V} id="q-page" size="lg" defaultValue={q} /></div>
      {q && <h1 className={`mt-6 ${text.h2}`}>{results.length} results for &ldquo;{q}&rdquo;</h1>}
      <div className="mt-5">
        {results.length > 0 ? <Grid products={results} /> : q && <p className="text-slate-600">Nothing matched. Try a shorter word, or tap Call.</p>}
      </div>
      {!q && (
        <div className="mt-8">
          <h2 className={text.h2}>Or browse</h2>
          <div className="mt-4"><Chips items={getTopCategories()} /></div>
        </div>
      )}
    </div>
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
                <p className="text-sm text-slate-500">{c.count.toLocaleString()} products · {c.children.length} groups</p>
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
