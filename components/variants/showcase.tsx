// Layout B, "Showcase": photo-led and visual.
// Centred logo header, centred hero with a photo strip, big category tiles,
// full-width page headers, and no sidebar.
import Link from "next/link";
import {
  getCategory,
  getCategoryTrail,
  getFeaturedProducts,
  getNavTree,
  getProductsIn,
  getRelatedProducts,
  getSampleProducts,
  getTopCategories,
  type Category,
  type Product,
} from "@/lib/catalog";
import { site } from "@/lib/site";
import { MobileMenu } from "@/components/MobileMenu";
import { CategoryImage, Crumbs, PhoneIcon, ProductImage, SearchIcon, addressLines, detailParts, vh } from "@/components/shared";
import { CategoryTile, ProductCard, SearchBar, SectionHeader, Wordmark, btn, menuTheme, text } from "@/components/ui";

const V = "showcase" as const;
const h = (p: string) => vh(V, p);

function Grid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => <ProductCard key={p.id} v={V} p={p} />)}
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const top = getTopCategories();
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-4 py-4 sm:px-8">
          <div className="flex items-center gap-6 text-sm font-semibold text-slate-700">
            <div className="lg:hidden">
              <MobileMenu
                tree={getNavTree(3)}
                prefix={`/${V}`}
                label=""
                extraLinks={[
                  { name: "Search", href: h("/search") },
                  { name: "About & contact", href: h("/company") },
                ]}
                theme={{ ...menuTheme, button: `${menuTheme.button} text-navy-900` }}
              />
            </div>
            <Link href={h("/c")} className="hidden hover:text-brand-red lg:block">Products</Link>
            <Link href={h("/c/amenities/amenity-collections")} className="hidden hover:text-brand-red lg:block">Amenity collections</Link>
            <Link href={h("/company")} className="hidden hover:text-brand-red lg:block">About</Link>
          </div>
          <div className="flex justify-center"><Wordmark v={V} /></div>
          <div className="flex items-center justify-end gap-2">
            <Link href={h("/search")} className="rounded-lg p-2.5 text-navy-900 hover:bg-slate-100" aria-label="Search">
              <SearchIcon />
            </Link>
            <a href={site.phoneHref} className={`${btn.primary} px-4 py-2.5 text-sm max-sm:hidden`}>
              <PhoneIcon /> {site.phone}
            </a>
          </div>
        </div>
        <nav aria-label="Categories" className="no-scrollbar hidden overflow-x-auto border-t border-slate-100 lg:block">
          <ul className="mx-auto flex w-max gap-7 px-8 py-3 text-sm font-medium text-slate-600">
            {top.slice(0, 9).map((c) => (
              <li key={c.href}><Link href={h(c.href)} className="whitespace-nowrap hover:text-brand-red">{c.name}</Link></li>
            ))}
            <li><Link href={h("/c")} className="whitespace-nowrap font-semibold text-brand-red">All categories</Link></li>
          </ul>
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <section className="bg-navy-900 text-white">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-8">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Setting up or restocking a property?</h2>
          <p className="mt-3 text-slate-300">Talk to our team about trade pricing, volume orders and Room-in-a-Box setups.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={site.phoneHref} className={btn.primary}><PhoneIcon /> Call {site.phone}</a>
            <Link href={h("/company")} className={btn.onDark}>Visit our warehouse</Link>
          </div>
        </div>
      </section>
      <footer className="bg-navy-950 text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 py-12 text-center sm:px-8">
          <Wordmark v={V} light />
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
            {top.slice(0, 8).map((c) => (
              <li key={c.href}><Link href={h(c.href)} className="hover:text-white">{c.name}</Link></li>
            ))}
            <li><Link href={h("/c")} className="font-semibold text-white">All categories</Link></li>
          </ul>
          <p className="text-sm">
            {addressLines().join(", ")} · Tel <a href={site.phoneHref} className="text-white">{site.phone}</a> · Fax {site.fax}
          </p>
          <p className="text-xs text-slate-500">© {new Date().getFullYear()} Transworld Imports Inc.</p>
        </div>
      </footer>
    </div>
  );
}

export function Home() {
  const top = [...getTopCategories()].sort((a, b) => b.count - a.count);
  const collections = getCategory(["amenities", "amenity-collections"]);
  const featured = getFeaturedProducts(8);
  const photos = [
    { src: "/img/spa-linens.jpg", alt: "White bathrobe, towels and slippers", caption: "Bath & spa linens", href: h("/c/bath-and-bed-linens") },
    { src: "/img/warehouse-aisle.jpg", alt: "Inside the Transworld warehouse", caption: "Stocked in Richmond, BC", href: h("/company") },
    { src: "/img/building.jpg", alt: "Transworld head office", caption: `${site.yearsInBusiness} years in business`, href: h("/company") },
  ];
  return (
    <>
      <section className="bg-gradient-to-b from-navy-50 to-white">
        <div className="mx-auto max-w-7xl px-4 pt-14 text-center sm:px-8 lg:pt-20">
          <p className={text.eyebrow}>Hospitality supply · Richmond, BC</p>
          <h1 className={`mx-auto mt-4 max-w-3xl ${text.h1} sm:text-6xl`}>Supplying hospitality, room by room.</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
            Linens, amenities, appliances, housekeeping and foodservice supplies for hotels, motels, resorts and vacation rentals.
          </p>
          <div className="mx-auto mt-8 max-w-2xl"><SearchBar v={V} id="q-hero" size="lg" /></div>
          <div className="mt-12 grid gap-4 pb-4 sm:grid-cols-3">
            {photos.map((ph) => (
              <Link key={ph.src} href={ph.href} className="group relative overflow-hidden rounded-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ph.src} alt={ph.alt} className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/80 to-transparent p-4 text-left font-semibold text-white">
                  {ph.caption}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 py-5">
        <ul className="no-scrollbar mx-auto flex w-max max-w-full gap-6 overflow-x-auto px-4 text-sm font-semibold uppercase tracking-wider text-slate-500">
          {site.serves.map((s, i) => (
            <li key={s} className="flex items-center gap-6 whitespace-nowrap">
              {i > 0 && <span aria-hidden className="text-brand-red">●</span>}
              {s}
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8">
        <SectionHeader eyebrow="Our range" title="Shop by category" href={h("/c")} linkText="Every category" />
        <div className="mt-8 grid auto-rows-fr grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {top.map((c, i) => (
            <CategoryTile key={c.href} v={V} c={c} big={i === 0} className={i === 0 ? "sm:col-span-2 sm:row-span-2" : ""} />
          ))}
        </div>
      </section>

      {collections && collections.children.length > 0 && (
        <section className="bg-slate-50 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <SectionHeader eyebrow="In-room amenities" title="Amenity collections" href={h(collections.href)} linkText="View all" />
          </div>
          <div className="no-scrollbar mx-auto mt-8 flex max-w-7xl snap-x gap-4 overflow-x-auto px-4 pb-2 sm:px-8">
            {collections.children.map((c) => (
              <div key={c.href} className="w-56 shrink-0 snap-start"><CategoryTile v={V} c={c} className="h-full" /></div>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-8 lg:grid-cols-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/loading-docks.jpg" alt="Transworld loading docks" className="aspect-[4/3] w-full rounded-2xl object-cover" />
        <div>
          <p className={text.eyebrow}>Our story</p>
          <h2 className={`mt-2 ${text.h2} text-3xl`}>{site.yearsInBusiness} years of keeping properties stocked.</h2>
          <p className="mt-4 leading-relaxed text-slate-600">
            Transworld began as a distributor to retailers across the Lower Mainland. As our importing grew, hospitality
            properties came to rely on us, and Transworld Hospitality was formed to serve them. In 2009 we acquired Gaults
            Hospitality, expanding further into hospitality and foodservice.
          </p>
          <Link href={h("/company")} className={`${btn.secondary} mt-6`}>Read our story</Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-8">
        <SectionHeader eyebrow="Guest room essentials" title="Favourites" />
        <div className="mt-8"><Grid products={featured} /></div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-16 text-center sm:px-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">Brands we carry</p>
        <p className="mt-4 text-lg font-semibold leading-relaxed text-slate-400">{site.brands.join("  ·  ")}</p>
      </section>
    </>
  );
}

function PageHead({ trail, title, sub, current }: { trail: Category[]; title: string; sub: string; current?: string }) {
  return (
    <div className="border-b border-slate-200 bg-navy-50">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-12">
        <Crumbs v={V} trail={trail} current={current} className="text-sm text-slate-500" linkClass="hover:text-navy-900" />
        <h1 className={`mt-3 ${text.h1}`}>{title}</h1>
        <p className="mt-2 text-slate-600">{sub}</p>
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
      <PageHead trail={trail} title={cat.name} sub={`${cat.count.toLocaleString()} products`} />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
        {isLeaf && siblings.length > 1 && (
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-8 sm:mx-0 sm:flex-wrap sm:px-0">
            {siblings.map((s) => (
              <Link
                key={s.href}
                href={h(s.href)}
                className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium ${s.href === cat.href ? "border-navy-900 bg-navy-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-navy-700"}`}
              >
                {s.name}
              </Link>
            ))}
          </div>
        )}
        {!isLeaf && (
          <div className="mb-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cat.children.map((c) => <CategoryTile key={c.href} v={V} c={c} />)}
          </div>
        )}
        {!isLeaf && <h2 className={`mb-6 ${text.h2}`}>Popular in {cat.name}</h2>}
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
      <div className="border-b border-slate-200 bg-navy-50">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-8">
          <Crumbs v={V} trail={trail} current={product.name} className="text-sm text-slate-500" linkClass="hover:text-navy-900" />
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="flex aspect-square items-center justify-center rounded-2xl border border-slate-200 bg-white p-12 lg:col-span-7">
            <ProductImage product={product} className="size-full" eager />
          </div>
          <div className="lg:col-span-5 lg:py-4">
            <Link href={h(leaf.href)} className={`${text.eyebrow} hover:underline`}>{leaf.name}</Link>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight text-navy-900">{product.name}</h1>
            <p className="mt-3 inline-block rounded-md bg-slate-100 px-2.5 py-1 font-mono text-sm text-slate-700">Item # {product.sku}</p>
            {parts.length > 0 && (
              <dl className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
                {parts.map((d, i) => (
                  <div key={d} className="flex gap-5 py-3 text-sm">
                    <dt className="w-6 font-mono text-slate-400">{String(i + 1).padStart(2, "0")}</dt>
                    <dd className="text-slate-700">{d}</dd>
                  </div>
                ))}
              </dl>
            )}
            <a href={site.phoneHref} className={`${btn.primary} mt-8 w-full`}><PhoneIcon /> Call for pricing · {site.phone}</a>
            <p className="mt-3 text-center text-sm text-slate-500">Trade pricing and volume quotes. Mention item {product.sku}.</p>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="bg-slate-50 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <SectionHeader title="You may also need" href={h(leaf.href)} linkText={`All ${leaf.name.toLowerCase()}`} />
          </div>
          <div className="no-scrollbar mx-auto mt-6 flex max-w-7xl snap-x gap-4 overflow-x-auto px-4 pb-2 sm:px-8">
            {related.map((p) => (
              <div key={p.id} className="w-52 shrink-0 snap-start"><ProductCard v={V} p={p} /></div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export function SearchView({ q, results }: { q: string; results: Product[] }) {
  return (
    <>
      <div className="border-b border-slate-200 bg-navy-50">
        <div className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-8">
          <h1 className={text.h1}>{q ? <>&ldquo;{q}&rdquo;</> : "Search our range"}</h1>
          {q && <p className="mt-2 text-slate-600">{results.length} products found</p>}
          <div className="mt-6"><SearchBar v={V} id="q-page" size="lg" defaultValue={q} /></div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
        {results.length > 0 ? <Grid products={results} /> : q && <p className="text-center text-slate-600">Nothing matched. Try a simpler word, or call {site.phone}.</p>}
      </div>
    </>
  );
}

export function CategoryIndex() {
  const top = getTopCategories();
  return (
    <>
      <PageHead trail={[]} title="Our range" sub={`${top.length} categories`} />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
        {top.map((c) => (
          <div key={c.href} className="rounded-xl border border-slate-200 bg-white p-5">
            <Link href={h(c.href)} className="group block">
              <div className="flex h-40 items-center justify-center rounded-lg bg-slate-50 p-4">
                <CategoryImage cat={c} className="max-h-32 w-2/3 transition group-hover:scale-105" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-navy-900 group-hover:text-brand-red">{c.name}</h2>
            </Link>
            <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-600">
              {c.children.map((s) => (
                <li key={s.href}><Link href={h(s.href)} className="hover:text-brand-red">{s.name}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}
