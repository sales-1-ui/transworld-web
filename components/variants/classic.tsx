// Layout A, "Classic": a familiar online-store layout.
// Top bar + search header + category bar with a drop-down of everything,
// sidebar navigation on category pages, two-column product page.
import Link from "next/link";
import {
  getCategoryTrail,
  getFeaturedProducts,
  getNavTree,
  getProductCount,
  getProductsIn,
  getRelatedProducts,
  getSampleProducts,
  getTopCategories,
  type Category,
  type Product,
} from "@/lib/catalog";
import { site } from "@/lib/site";
import { MobileMenu } from "@/components/MobileMenu";
import { CategoryImage, Crumbs, PhoneIcon, ProductImage, addressLines, detailParts, vh } from "@/components/shared";
import { CategoryCard, ProductCard, SearchBar, SectionHeader, Wordmark, btn, menuTheme, text } from "@/components/ui";

const V = "classic" as const;
const h = (p: string) => vh(V, p);

function Grid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((p) => <ProductCard key={p.id} v={V} p={p} />)}
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const top = getTopCategories();
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <div className="hidden bg-navy-950 text-xs text-slate-300 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-2">
          <span>Hospitality &amp; foodservice supply · {site.yearsInBusiness} years in business</span>
          <div className="flex items-center gap-5">
            <span>Warehouse in Richmond, BC</span>
            <Link href={h("/company")} className="hover:text-white">About &amp; contact</Link>
            <a href={site.phoneHref} className="flex items-center gap-1.5 font-semibold text-white">
              <PhoneIcon className="size-3.5" /> {site.phone}
            </a>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-navy-900 shadow-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6 md:flex-nowrap">
          <Wordmark v={V} light />
          <div className="order-3 w-full md:order-none md:flex-1">
            <SearchBar v={V} id="q-header" />
          </div>
          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <a href={site.phoneHref} className={`${btn.onDark} py-2.5 text-sm max-lg:hidden`}>
              <PhoneIcon /> Call sales
            </a>
            <a href={site.phoneHref} className="rounded-lg p-2.5 text-white md:hidden" aria-label="Call sales">
              <PhoneIcon className="size-5" />
            </a>
            <div className="md:hidden">
              <MobileMenu
                tree={getNavTree(3)}
                prefix={`/${V}`}
                extraLinks={[
                  { name: "All categories", href: h("/c") },
                  { name: "About & contact", href: h("/company") },
                ]}
                theme={{ ...menuTheme, button: `${menuTheme.button} bg-white/10 text-white` }}
              />
            </div>
          </div>
        </div>

        <nav className="hidden border-t border-white/10 bg-white md:block" aria-label="Categories">
          <div className="mx-auto flex max-w-7xl items-center gap-1 px-6">
            <div className="group relative">
              <Link
                href={h("/c")}
                className="flex items-center gap-2 border-b-2 border-transparent py-3 pr-4 text-sm font-bold text-navy-900 group-hover:border-brand-red"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-4" aria-hidden>
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
                All categories
              </Link>
              <div className="invisible absolute left-0 top-full z-50 w-[min(90vw,1100px)] rounded-b-xl border border-slate-200 bg-white p-6 opacity-0 shadow-2xl transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <div className="grid grid-cols-4 gap-x-8 gap-y-6">
                  {top.map((c) => (
                    <div key={c.href}>
                      <Link href={h(c.href)} className="text-sm font-bold text-navy-900 hover:text-brand-red">{c.name}</Link>
                      <ul className="mt-1.5 space-y-1">
                        {c.children.slice(0, 5).map((s) => (
                          <li key={s.href}>
                            <Link href={h(s.href)} className="text-sm text-slate-600 hover:text-brand-red">{s.name}</Link>
                          </li>
                        ))}
                        {c.children.length > 5 && (
                          <li>
                            <Link href={h(c.href)} className="text-xs font-semibold text-brand-red">+ {c.children.length - 5} more</Link>
                          </li>
                        )}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="no-scrollbar flex overflow-x-auto">
              {top.slice(0, 9).map((c) => (
                <Link
                  key={c.href}
                  href={h(c.href)}
                  className="whitespace-nowrap border-b-2 border-transparent px-3 py-3 text-sm font-medium text-slate-700 hover:border-brand-red hover:text-navy-900"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-navy-950 text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Wordmark v={V} light />
            <p className="mt-4 text-sm leading-relaxed">
              Western Canada&apos;s one-stop shop for hotels, motels, resorts, vacation rentals and foodservice.
            </p>
          </div>
          <div className="lg:col-span-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Shop</h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
              {top.map((c) => (
                <li key={c.href}><Link href={h(c.href)} className="hover:text-white">{c.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Visit or call</h2>
            <address className="mt-3 text-sm not-italic leading-relaxed">
              {addressLines().map((l) => <div key={l}>{l}</div>)}
            </address>
            <p className="mt-3 text-sm">
              Tel <a href={site.phoneHref} className="font-semibold text-white">{site.phone}</a>
              <br />Fax {site.fax}
            </p>
            <Link href={h("/company")} className="mt-3 inline-block text-sm font-semibold text-white hover:underline">
              About us &amp; directions →
            </Link>
          </div>
        </div>
        <div className="border-t border-white/10 py-5 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Transworld Imports Inc. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

const POPULAR = ["pool towel", "pillow", "hair dryer", "kettle", "bathrobe", "slippers", "ice bucket"];

export function Home() {
  const top = getTopCategories();
  const featured = getFeaturedProducts(10);
  const count = getProductCount();
  return (
    <>
      <section className="bg-gradient-to-b from-white to-navy-50">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-16">
          <div>
            <p className={text.eyebrow}>Hotel · Motel · Resort · Vacation rental · Foodservice</p>
            <h1 className={`mt-3 ${text.h1}`}>Everything your property needs, in one place.</h1>
            <p className="mt-4 max-w-xl text-lg text-slate-600">
              {count.toLocaleString()} products from our Richmond, BC warehouse: linens, amenities, appliances,
              housekeeping supplies and more.
            </p>
            <div className="mt-6 max-w-xl"><SearchBar v={V} id="q-hero" size="lg" /></div>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-slate-500">Popular:</span>
              {POPULAR.map((q) => (
                <Link
                  key={q}
                  href={`${h("/search")}?q=${encodeURIComponent(q)}`}
                  className="rounded-full border border-slate-300 bg-white px-3 py-1 text-slate-700 hover:border-navy-700 hover:text-navy-900"
                >
                  {q}
                </Link>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {featured.slice(0, 4).map((p, i) => (
              <div key={p.id} className={i % 2 ? "translate-y-6" : ""}><ProductCard v={V} p={p} /></div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-6 text-center md:grid-cols-4">
          {[
            [`${site.yearsInBusiness} years`, "supplying hospitality"],
            [count.toLocaleString(), "products in our catalog"],
            ["Richmond, BC", "our own warehouse"],
            ["Room-in-a-Box", "full room setups"],
          ].map(([a, b]) => (
            <div key={a}>
              <dt className="text-xl font-extrabold text-navy-900">{a}</dt>
              <dd className="text-sm text-slate-500">{b}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <SectionHeader title="Shop by category" href={h("/c")} linkText="All categories" />
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {top.map((c) => <CategoryCard key={c.href} v={V} c={c} />)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
        <SectionHeader title="Guest room favourites" />
        <div className="mt-6"><Grid products={featured} /></div>
      </section>

      <section className="bg-navy-900 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold">Opening or renovating a property?</h2>
            <p className="mt-4 text-slate-300">
              Our Room-in-a-Box and Suite-in-a-Box programs set up complete rooms: furniture, furnishings, appliances,
              electronics, linens, amenities and housewares, tailored to your specs and your budget.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={site.phoneHref} className={btn.primary}><PhoneIcon /> Call {site.phone}</a>
              <Link href={h("/company")} className={btn.onDark}>About Transworld</Link>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/warehouse-aisle.jpg" alt="Inside the Transworld warehouse" className="aspect-[4/3] w-full rounded-2xl object-cover" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <h2 className="text-center text-sm font-semibold uppercase tracking-wider text-slate-500">Brands we carry</h2>
        <ul className="mt-5 flex flex-wrap justify-center gap-x-8 gap-y-3 text-lg font-semibold text-slate-400">
          {site.brands.map((b) => <li key={b}>{b}</li>)}
        </ul>
      </section>
    </>
  );
}

function Sidebar({ cat }: { cat: Category }) {
  const trail = getCategoryTrail(cat.path);
  const root = trail[0];
  const inTrail = new Set(trail.map((c) => c.href));
  const renderList = (nodes: Category[], depth: number): React.ReactNode => (
    <ul className={depth > 0 ? "ml-3 border-l border-slate-200 pl-2" : ""}>
      {nodes.map((n) => (
        <li key={n.href}>
          <Link
            href={h(n.href)}
            className={`flex justify-between gap-2 rounded-md px-2 py-1.5 text-sm ${n.href === cat.href ? "bg-navy-900 font-semibold text-white" : inTrail.has(n.href) ? "font-semibold text-navy-900" : "text-slate-600 hover:bg-slate-100"}`}
          >
            <span>{n.name}</span>
            <span className="opacity-60">{n.count}</span>
          </Link>
          {inTrail.has(n.href) && n.children.length > 0 && renderList(n.children, depth + 1)}
        </li>
      ))}
    </ul>
  );
  return (
    <aside className="hidden w-64 shrink-0 lg:block">
      <div className="sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto rounded-xl border border-slate-200 bg-white p-3">
        <Link href={h(root.href)} className="block px-2 pb-2 text-sm font-bold uppercase tracking-wide text-navy-900">{root.name}</Link>
        {renderList(root.children, 0)}
      </div>
    </aside>
  );
}

export function CategoryView({ cat }: { cat: Category }) {
  const trail = getCategoryTrail(cat.path);
  const isLeaf = cat.children.length === 0;
  const products = isLeaf ? getProductsIn(cat) : getSampleProducts(cat, 15);
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <Crumbs v={V} trail={trail} className="text-sm text-slate-500" linkClass="hover:text-navy-900" />
      <div className="mt-4 flex gap-8">
        <Sidebar cat={cat} />
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold text-navy-900">{cat.name}</h1>
          <p className="mt-1 text-slate-500">{cat.count.toLocaleString()} products</p>
          {!isLeaf && (
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {cat.children.map((c) => <CategoryCard key={c.href} v={V} c={c} />)}
            </div>
          )}
          <div className="mt-8">
            {!isLeaf && <h2 className={`mb-4 ${text.h2}`}>Popular in {cat.name}</h2>}
            <Grid products={products} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProductView({ product }: { product: Product }) {
  const trail = getCategoryTrail(product.categoryPath);
  const leaf = trail[trail.length - 1];
  const related = getRelatedProducts(product, 10);
  const parts = detailParts(product.details);
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <Crumbs v={V} trail={trail} current={product.name} className="text-sm text-slate-500" linkClass="hover:text-navy-900" />
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="flex aspect-square items-center justify-center rounded-2xl border border-slate-200 bg-white p-10">
          <ProductImage product={product} className="size-full" eager />
        </div>
        <div>
          <Link href={h(leaf.href)} className={`${text.eyebrow} hover:underline`}>{leaf.name}</Link>
          <h1 className="mt-2 text-3xl font-bold text-navy-900">{product.name}</h1>
          <p className="mt-2 inline-block rounded-md bg-slate-100 px-2.5 py-1 font-mono text-sm text-slate-700">Item # {product.sku}</p>
          {parts.length > 0 && (
            <ul className="mt-6 space-y-2">
              {parts.map((d) => (
                <li key={d} className="flex gap-2 text-slate-700">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-navy-700" aria-hidden />
                  {d}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-navy-900">Trade pricing</h2>
            <p className="mt-1 text-sm text-slate-600">Call our sales team with the item number for pricing, stock and volume quotes.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href={site.phoneHref} className={btn.primary}><PhoneIcon /> Call {site.phone}</a>
              <Link href={h("/company")} className={btn.secondary}>Contact details</Link>
            </div>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-14">
          <SectionHeader title={`More in ${leaf.name}`} href={h(leaf.href)} linkText={`See all ${leaf.count}`} />
          <div className="mt-4"><Grid products={related} /></div>
        </section>
      )}
    </div>
  );
}

export function SearchView({ q, results }: { q: string; results: Product[] }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="max-w-2xl"><SearchBar v={V} id="q-page" defaultValue={q} /></div>
      <h1 className={`mt-6 ${text.h2}`}>{q ? <>Results for &ldquo;{q}&rdquo;</> : "Search the catalog"}</h1>
      {q && <p className="text-slate-500">{results.length} products{results.length === 120 ? " (showing the top 120)" : ""}</p>}
      <div className="mt-6">
        {results.length > 0 ? <Grid products={results} /> : q && <p className="text-slate-600">Nothing matched. Try a shorter word, or call us on {site.phone}.</p>}
      </div>
    </div>
  );
}

export function CategoryIndex() {
  const top = getTopCategories();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Crumbs v={V} trail={[]} className="text-sm text-slate-500" />
      <h1 className="mt-4 text-3xl font-bold text-navy-900">All categories</h1>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {top.map((c) => (
          <div key={c.href} className="rounded-xl border border-slate-200 bg-white p-5">
            <Link href={h(c.href)} className="flex items-center gap-3">
              <div className="size-12 shrink-0 rounded-lg bg-slate-50 p-1"><CategoryImage cat={c} className="size-full" /></div>
              <div>
                <h2 className="font-bold text-navy-900 hover:text-brand-red">{c.name}</h2>
                <p className="text-xs text-slate-500">{c.count.toLocaleString()} products</p>
              </div>
            </Link>
            <ul className="mt-3 space-y-1 text-sm">
              {c.children.map((s) => (
                <li key={s.href}><Link href={h(s.href)} className="text-slate-600 hover:text-brand-red">{s.name}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
