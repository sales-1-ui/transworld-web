// Layout C, "App": a clean trade-supplier layout (header modelled on Uline's)
// that works like an app on phones.
// Desktop: a top bar with phone, email, About Us and Contact Us; a header with a
// big search and the sales number; an All Categories menu; a category sidebar
// whose groups open with a click. Phones: compact header, bottom tab bar with
// Cart and Call, swipeable product rows and sticky filter chips.
import Link from "next/link";
import {
  getCategory,
  getCategoryTrail,
  getFeaturedProducts,
  getProductCount,
  getProductsIn,
  getSampleProducts,
  getTopCategories,
  type Category,
} from "@/lib/catalog";
import { asset, site } from "@/lib/site";
import {
  ArrowIcon,
  CategoryImage,
  ChevronIcon,
  Crumbs,
  GridIcon,
  HomeIcon,
  MailIcon,
  PhoneIcon,
  SearchIcon,
  addressLines,
  vh,
} from "@/components/shared";
import { SearchBar, SectionHeader, Wordmark, text } from "@/components/ui";
import { CartButton } from "@/components/cart";
import { HeroSlider } from "@/components/HeroSlider";
import { heroSlides } from "@/components/hero-slides";
import { plural } from "@/lib/format";
import { INDUSTRY_PAGES, PACKAGES } from "@/lib/solutions";
import { Grid, Row, Chips, wrap } from "./app-views";

const V = "app" as const;
const h = (p: string) => vh(V, p);
// Hospitality first, after the improvement plan's suggested navigation (linens,
// amenities, housekeeping, dinnerware, appliances), then by size. Reorder freely
// once real sales figures are known.
const PRIORITY = [
  "bath-and-bed-linens",
  "amenities",
  "housekeeping-and-maintenance",
  "housewares",
  "appliances",
  "guest-bath",
  "furnishings",
  "foodservice",
  "laundry",
  "lobby",
  "electronics",
  "food-and-snacks",
];
/**
 * The two big tiles that open "Popular categories". Most catalog photos are
 * only about 300px, too soft to show large, so these use sharper photos made
 * from the catalog's own 800px product shots (public/img/feature-*.webp).
 * Swap in real photography here when the client has it.
 */
const FEATURED: Record<string, { src: string; alt: string }> = {
  "bath-and-bed-linens": { src: "/img/feature-linens.webp", alt: "A stack of sand-coloured bath and hand towels" },
  amenities: { src: "/img/feature-amenities.webp", alt: "EcoLogical shampoo, conditioner, lotion and body wash bottles" },
};

const rank = (c: Category) => (PRIORITY.includes(c.slug) ? PRIORITY.indexOf(c.slug) : PRIORITY.length);
const ranked = (cs: Category[]) => [...cs].sort((a, b) => rank(a) - rank(b) || b.count - a.count);

/** A category by key ("guest-bath/hair-dryers"). A key that no longer exists fails the build. */
export function catOf(key: string): Category {
  const c = getCategory(key.split("/"));
  if (!c) throw new Error(`No category "${key}" (lib/solutions.ts)`);
  return c;
}

export const industryHref = (slug: string) => h(`/industries/${slug}/`);

/** The Industries menu: opens on hover, keyboard focus or a tap. */
function IndustriesMenu() {
  return (
    <div className="group relative">
      <button type="button" className="flex items-center gap-1.5 px-3 py-3 text-sm font-semibold text-navy-900 hover:text-brand-red">
        Industries <ChevronIcon className="size-3.5 rotate-90" />
      </button>
      <div className="invisible absolute left-0 top-full z-50 w-80 rounded-b-xl border border-slate-200 bg-white p-2 opacity-0 shadow-2xl transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
        <ul>
          {INDUSTRY_PAGES.map((i) => (
            <li key={i.slug}>
              <Link href={industryHref(i.slug)} className="block rounded-lg px-3 py-2 hover:bg-slate-50">
                <span className="block text-sm font-semibold text-navy-900">{i.name}</span>
                <span className="block text-xs text-slate-500">{i.points[0]}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href={h("/room-in-a-box/")} className="mt-1 flex items-center justify-between rounded-lg border-t border-slate-100 px-3 py-2.5 text-sm font-semibold text-brand-red hover:bg-slate-50">
          Room-in-a-Box packages <ArrowIcon />
        </Link>
      </div>
    </div>
  );
}

/** The All Categories button: opens a menu of every category on hover or keyboard focus. */
function AllCategoriesMenu() {
  const top = getTopCategories();
  return (
    <div className="group relative">
      <Link
        href={h("/c")}
        className="my-1.5 flex items-center gap-2 rounded-md bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-4" aria-hidden>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
        All Categories
        <ChevronIcon className="size-3.5 rotate-90" />
      </Link>
      <div className="invisible absolute left-0 top-full z-50 w-[min(92vw,1120px)] rounded-b-xl border border-slate-200 bg-white p-6 opacity-0 shadow-2xl transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
        <div className="grid grid-cols-3 gap-x-8 gap-y-5 xl:grid-cols-4">
          {top.map((c) => (
            <div key={c.href}>
              <Link href={h(c.href)} className="text-sm font-bold text-navy-900 hover:text-brand-red">{c.name}</Link>
              <ul className="mt-1 space-y-0.5">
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
        <div className="mt-5 border-t border-slate-100 pt-4">
          <Link href={h("/c")} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-red hover:underline">
            Browse all categories <ArrowIcon />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const nav = ranked(getTopCategories()).slice(0, 6);
  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* Top bar: how to reach a person, always visible. */}
      <div className="bg-navy-950 text-xs text-slate-300">
        <div className={`${wrap} flex items-center justify-between gap-4 py-1.5`}>
          <div className="flex items-center gap-5">
            <a href={site.phoneHref} className="flex items-center gap-1.5 font-semibold text-white hover:underline">
              <PhoneIcon className="size-3.5" /> {site.phone}
            </a>
            {site.email && (
              <a href={`mailto:${site.email}`} className="hidden items-center gap-1.5 hover:text-white sm:flex">
                <MailIcon className="size-3.5" /> {site.email}
              </a>
            )}
          </div>
          <nav aria-label="Company" className="flex items-center gap-4 sm:gap-5">
            <Link href={h("/company/")} className="hover:text-white">About Us</Link>
            <Link href={`${h("/company/")}#contact`} className="hover:text-white">Contact Us</Link>
          </nav>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className={`${wrap} flex h-14 items-center gap-4 md:h-[72px] lg:gap-8`}>
          <Wordmark v={V} className="h-8 md:h-10" />
          <div className="hidden flex-1 md:block"><SearchBar v={V} id="q-header" /></div>
          <div className="ml-auto flex items-center gap-1 md:ml-0 lg:gap-5">
            <a href={site.phoneHref} className="hidden items-center gap-2.5 lg:flex">
              <span className="grid size-10 place-items-center rounded-full bg-red-50 text-brand-red"><PhoneIcon className="size-5" /></span>
              <span className="leading-tight">
                <span className="block text-xs text-slate-500">Call sales</span>
                <span className="block text-lg font-extrabold text-navy-900">{site.phone}</span>
              </span>
            </a>
            <CartButton v={V} className="gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-100" labelClass="max-lg:sr-only" />
            <Link href={h("/search")} className="rounded-lg p-2 text-navy-900 md:hidden" aria-label="Search">
              <SearchIcon />
            </Link>
          </div>
        </div>
      </header>

      <nav aria-label="Categories" className="hidden border-b border-slate-200 bg-white md:block">
        <div className={`${wrap} flex items-center gap-2`}>
          <AllCategoriesMenu />
          <IndustriesMenu />
          <div className="no-scrollbar flex min-w-0 flex-1 overflow-x-auto [mask-image:linear-gradient(to_right,black_92%,transparent)]">
            {nav.map((c) => (
              <Link key={c.href} href={h(c.href)} className="whitespace-nowrap px-3 py-3 text-sm font-medium text-slate-700 hover:text-brand-red">
                {c.name}
              </Link>
            ))}
          </div>
          <div className="hidden shrink-0 items-center xl:flex">
            <Link href={h("/room-in-a-box/")} className="whitespace-nowrap px-3 py-3 text-sm font-semibold text-navy-900 hover:text-brand-red">Room-in-a-Box</Link>
            <Link href={h("/clearance/")} className="whitespace-nowrap px-3 py-3 text-sm font-semibold text-brand-red hover:underline">Clearance</Link>
          </div>
        </div>
      </nav>

      <main className="flex-1 pb-24 md:pb-0">{children}</main>

      <footer className="bg-navy-950 pb-24 text-slate-400 md:pb-0">
        <div className={`${wrap} flex flex-col gap-5 py-8 md:flex-row md:items-center md:justify-between`}>
          <Wordmark v={V} light />
          <p className="text-sm">{addressLines().join(", ")}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <Link href={h("/c")} className="hover:text-white">All Categories</Link>
            <Link href={h("/room-in-a-box/")} className="hover:text-white">Room-in-a-Box</Link>
            <Link href={h("/clearance/")} className="hover:text-white">Clearance</Link>
            <Link href={h("/company/")} className="hover:text-white">About Us</Link>
            <Link href={`${h("/company/")}#contact`} className="hover:text-white">Contact Us</Link>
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

/**
 * Every category down the left (wide screens). A group opens with a click to
 * show its subcategories; on a category page its own group is open.
 */
export function Sidebar({ active = [], current }: { active?: string[]; current?: string }) {
  const top = getTopCategories();
  const row = "flex items-center justify-between gap-2 rounded-md px-3 py-1.5 text-sm";
  return (
    <aside className="hidden w-60 shrink-0 lg:block">
      <nav aria-label="Shop by category" className="pb-6">
        <h2 className="px-3 text-xs font-bold uppercase tracking-wider text-slate-500">Shop by category</h2>
        <ul className="mt-2">
          {top.map((c) => {
            const open = active[0] === c.slug;
            if (!c.children.length)
              return (
                <li key={c.href}>
                  <Link href={h(c.href)} aria-current={open ? "page" : undefined} className={`${row} hover:bg-slate-100 ${open ? "font-semibold text-navy-900" : "text-slate-700"}`}>
                    {c.name} <span className="text-xs text-slate-400">{c.count}</span>
                  </Link>
                </li>
              );
            return (
              <li key={c.href}>
                <details open={open} className="group">
                  <summary className={`${row} cursor-pointer list-none hover:bg-slate-100 [&::-webkit-details-marker]:hidden ${open ? "font-semibold text-navy-900" : "text-slate-700"}`}>
                    <span>{c.name}</span>
                    <span className="flex items-center gap-1.5 text-xs font-normal text-slate-400">
                      {c.count}
                      <ChevronIcon className="size-3.5 transition group-open:rotate-90" />
                    </span>
                  </summary>
                  <ul className="mb-1 ml-3 border-l border-slate-200 py-0.5 pl-2">
                    <li>
                      <Link href={h(c.href)} aria-current={open && active.length === 1 ? "page" : undefined} className={`block rounded px-2 py-1 text-[13px] hover:text-brand-red ${open && active.length === 1 ? "font-semibold text-brand-red" : "text-slate-600"}`}>
                        All {c.name}
                      </Link>
                    </li>
                    {c.children.map((s) => {
                      const on = open && active[1] === s.slug;
                      return (
                        <li key={s.href}>
                          <Link href={h(s.href)} aria-current={on && active.length === 2 ? "page" : undefined} className={`block rounded px-2 py-1 text-[13px] hover:text-brand-red ${on ? "font-semibold text-brand-red" : "text-slate-600"}`}>
                            {s.name}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </details>
              </li>
            );
          })}
        </ul>
        <Link href={h("/c")} className="mx-3 mt-3 flex items-center gap-1.5 border-t border-slate-200 pt-3 text-sm font-semibold text-brand-red hover:underline">
          All Categories <ArrowIcon />
        </Link>
        <h2 className="mt-6 px-3 text-xs font-bold uppercase tracking-wider text-slate-500">Shop by industry</h2>
        <ul className="mt-2">
          {[
            ...INDUSTRY_PAGES.map((i) => ({ name: i.name, href: industryHref(i.slug) })),
            { name: "Room-in-a-Box packages", href: h("/room-in-a-box/") },
            { name: "Clearance", href: h("/clearance/") },
          ].map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={current === l.href ? "page" : undefined}
                className={`${row} hover:bg-slate-100 ${current === l.href ? "font-semibold text-navy-900" : l.name === "Clearance" ? "font-semibold text-brand-red" : "text-slate-700"}`}
              >
                {l.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

/**
 * The home page industry cards: every industry, then Room-in-a-Box. Each card
 * shows two pictures from its own categories, skipping any picture an earlier
 * card already used, so the same sheets photo doesn't repeat down the grid.
 */
function industryCards() {
  const used = new Set<string>();
  return [
    ...INDUSTRY_PAGES.map((i) => ({ key: i.slug, name: i.name, intro: i.intro, href: industryHref(i.slug), cats: i.cats })),
    {
      key: "room-in-a-box",
      name: "Room-in-a-Box packages",
      intro: "Complete property packages for hotels, rentals, camps, senior living, apartments and restaurants.",
      href: h("/room-in-a-box/"),
      cats: PACKAGES[0].includes.map((x) => x.cat),
    },
  ].map((card) => {
    const cats = card.cats.map(catOf).filter((c) => c.image);
    const fresh = cats.filter((c) => !used.has(c.image!));
    // Fall back to repeats only if a card runs out of new pictures.
    const pics = [...fresh, ...cats.filter((c) => !fresh.includes(c))].slice(0, 2);
    pics.forEach((c) => used.add(c.image!));
    return { ...card, pics };
  });
}

/** The hotel groups Transworld supplies, as a logo strip under the slider. */
function PartnersStrip() {
  if (!site.partners.length) return null;
  return (
    <section aria-labelledby="partners-title" className="mt-4 flex flex-col items-center gap-3 lg:flex-row lg:gap-6">
      <h2 id="partners-title" className="shrink-0 text-xs font-bold uppercase tracking-wider text-slate-500">
        {site.partnersTitle}
      </h2>
      <ul className="grid w-full flex-1 grid-cols-3 items-center gap-x-4 gap-y-3 sm:grid-cols-6">
        {site.partners.map((p) => (
          <li key={p.name} className="flex h-12 items-center justify-center lg:h-14">
            <img src={asset(p.logo)} alt={p.name} title={p.name} loading="lazy" className="max-h-full max-w-[130px] object-contain lg:max-w-[150px]" />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The selling points, as one flat line under the slider. */
function ValueStrip() {
  const items = [
    { title: `${site.yearsInBusiness} years in hospitality`, sub: "Supplying properties across Western Canada" },
    { title: `${getProductCount().toLocaleString()} products`, sub: "From our own Richmond, BC warehouse" },
    { title: "Trade pricing", sub: "Volume quotes on every order" },
    { title: "Room-in-a-Box", sub: "Full room setups to your specs" },
  ];
  return (
    <ul className="mt-4 grid grid-cols-2 gap-y-3 border-y border-slate-200 py-3 lg:grid-cols-4 lg:divide-x lg:divide-slate-200">
      {items.map((i) => (
        <li key={i.title} className="px-1 lg:px-4 lg:first:pl-0">
          <p className="text-sm font-bold text-navy-900">{i.title}</p>
          <p className="text-xs text-slate-500">{i.sub}</p>
        </li>
      ))}
    </ul>
  );
}

export function Home() {
  const top = ranked(getTopCategories());
  const featured = getFeaturedProducts(12);
  return (
    <div className={`${wrap} flex gap-8 pt-4 lg:pt-6`}>
      <Sidebar />
      <div className="min-w-0 flex-1">
        <div className="mb-3 md:hidden"><SearchBar v={V} id="q-hero" /></div>
        <HeroSlider slides={heroSlides(V)} look="app" />
        <PartnersStrip />
        <ValueStrip />

        <section className="pt-6">
          <SectionHeader title="Popular categories" href={h("/c")} linkText="All Categories" />
          {/*
            Two big tiles, then smaller ones, with every row full:
            phone: 2 big side by side, then 9 small 3 across (the 12th is hidden);
            tablet and laptop: 2 big, then 8 small 4 across (the last 2 are hidden);
            wide screens: 2 big tiles two rows tall, 4 small beside them, 6 below.
            The sidebar and "All Categories" still list everything.
          */}
          <ul className="mt-4 grid grid-cols-6 gap-x-3 gap-y-5 max-md:[&>*:nth-child(12)]:hidden md:grid-cols-4 md:gap-x-4 md:max-xl:[&>*:nth-child(n+11)]:hidden xl:grid-cols-6">
            {top.slice(0, 12).map((c, n) =>
              n < 2 ? (
                <li key={c.href} className="col-span-3 md:col-span-2 md:row-span-2">
                  <Link
                    href={h(c.href)}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl bg-slate-100/70 transition hover:bg-slate-100"
                  >
                    <span className="block aspect-square overflow-hidden md:aspect-[4/3] xl:aspect-auto xl:min-h-0 xl:flex-1">
                      {FEATURED[c.slug] ? (
                        <img
                          src={asset(FEATURED[c.slug].src)}
                          alt={FEATURED[c.slug].alt}
                          className="size-full object-contain p-3 mix-blend-multiply transition duration-300 group-hover:scale-105 md:p-6"
                        />
                      ) : (
                        <CategoryImage cat={c} className="size-full p-6 mix-blend-multiply transition duration-300 group-hover:scale-105" />
                      )}
                    </span>
                    <span className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1 px-3 pb-3 md:px-5 md:pb-5">
                      <span>
                        <span className="block font-bold leading-tight text-navy-900 group-hover:text-brand-red md:text-xl">{c.name}</span>
                        <span className="block text-xs text-slate-500 md:text-sm">{plural(c.count, "product")}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-red max-md:hidden">
                        Shop now <ArrowIcon />
                      </span>
                    </span>
                  </Link>
                </li>
              ) : (
              <li key={c.href} className="col-span-2 md:col-span-1">
                <Link href={h(c.href)} className="group block text-center">
                  <span className="block aspect-square overflow-hidden rounded-xl p-2 transition group-hover:bg-slate-50">
                    <CategoryImage cat={c} className="size-full mix-blend-multiply transition group-hover:scale-105" />
                  </span>
                  <span className="mt-2 block text-sm font-semibold leading-tight text-navy-900 group-hover:text-brand-red">{c.name}</span>
                  <span className="block text-xs text-slate-500">{plural(c.count, "product")}</span>
                </Link>
              </li>
              ),
            )}
          </ul>
        </section>

        <section className="pt-8">
          <SectionHeader title="Shop by industry" />
          {/* Eight cards: full rows at 2 and 4 across. */}
          <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-4 md:gap-x-4">
            {industryCards().map((i) => (
              <li key={i.key}>
                <Link href={i.href} className="group block">
                  <span className="grid grid-cols-2 gap-1 rounded-xl bg-slate-50 p-2 transition group-hover:bg-slate-100">
                    {i.pics.map((c) => (
                      <span key={c.href} className="aspect-square overflow-hidden rounded-lg bg-white p-1">
                        <CategoryImage cat={c} className="size-full" />
                      </span>
                    ))}
                  </span>
                  <span className="mt-3 block font-bold leading-tight text-navy-900 group-hover:text-brand-red">{i.name}</span>
                  <span className="mt-0.5 line-clamp-2 text-sm text-slate-500 max-md:hidden">{i.intro}</span>
                  <span className="mt-1.5 inline-flex items-center gap-1 text-sm font-semibold text-brand-red">Shop now <ArrowIcon /></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="pt-4">
          <Row title="Guest room favourites" products={featured} contained={false} />
          {top.slice(0, 4).map((c) => (
            <Row key={c.href} title={c.name} href={h(c.href)} products={getSampleProducts(c, 12)} contained={false} />
          ))}
        </div>

        <section className="mb-8 mt-2 grid gap-3 lg:grid-cols-2">
          <div className="flex flex-col justify-between gap-4 rounded-xl bg-navy-900 px-5 py-4 text-white sm:flex-row sm:items-center">
            <p>
              <span className="font-bold">Room-in-a-Box.</span>{" "}
              <span className="text-white/80">Complete property packages: rooms, budget and opening date, one quote.</span>
            </p>
            <Link href={h("/room-in-a-box/")} className="shrink-0 rounded-lg bg-white px-4 py-2 text-center text-sm font-semibold text-navy-900 hover:bg-slate-100">See packages</Link>
          </div>
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-5 py-4 sm:flex-row sm:items-center">
            <p>
              <span className="font-bold text-brand-red">Wholesale Deals. Limited Quantities.</span>{" "}
              <span className="text-slate-700">Overstock and discontinued collections.</span>
            </p>
            <Link href={h("/clearance/")} className="shrink-0 rounded-lg bg-brand-red px-4 py-2 text-center text-sm font-semibold text-white hover:bg-brand-red-dark">Shop Clearance</Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export function CategoryView({ cat }: { cat: Category }) {
  const trail = getCategoryTrail(cat.path);
  const isLeaf = cat.children.length === 0;
  const chips = isLeaf ? cat.parent?.children ?? [] : cat.children;
  const products = isLeaf ? getProductsIn(cat) : getSampleProducts(cat, 12);
  return (
    <div className={`${wrap} flex gap-8 lg:pt-6`}>
      <Sidebar active={cat.path} />
      <div className="min-w-0 flex-1">
        <div className="pt-3 lg:pt-0">
          <Crumbs v={V} trail={trail.slice(0, -1)} current={cat.name} className="text-xs text-slate-500" linkClass="hover:text-navy-900" />
          <div className="mt-2 flex items-baseline gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">{cat.name}</h1>
            <span className="text-sm text-slate-500">{plural(cat.count, "product")}</span>
          </div>
        </div>
        {chips.length > 1 && (
          <div className="sticky top-14 z-30 -mx-4 border-b border-slate-200 bg-white px-4 py-3 sm:-mx-6 sm:px-6 md:top-[72px] lg:mx-0 lg:px-0">
            <Chips items={chips} activeHref={cat.href} />
          </div>
        )}
        <div className="py-5">
          {!isLeaf && <h2 className={`mb-4 ${text.h2}`}>Popular</h2>}
          <Grid products={products} />
        </div>
      </div>
    </div>
  );
}

/** The All Categories page: every category with its subcategories, A to Z. */
export function CategoryIndex() {
  const top = [...getTopCategories()].sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div className={`${wrap} py-6`}>
      <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">All Categories</h1>
      <p className="mt-1 text-slate-500">{plural(getProductCount(), "product")} in {top.length} categories</p>
      <ul className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {top.map((c) => (
          <li key={c.href} className="border-t border-slate-200 pt-4">
            <Link href={h(c.href)} className="group flex items-center gap-3">
              <span className="size-14 shrink-0 rounded-lg bg-slate-50 p-1.5"><CategoryImage cat={c} className="size-full mix-blend-multiply" /></span>
              <span className="min-w-0">
                <span className="block font-bold text-navy-900 group-hover:text-brand-red">{c.name}</span>
                <span className="block text-sm text-slate-500">{plural(c.count, "product")}</span>
              </span>
            </Link>
            {c.children.length > 0 && (
              <ul className="mt-3 space-y-1">
                {c.children.map((s) => (
                  <li key={s.href}>
                    <Link href={h(s.href)} className="text-sm text-slate-600 hover:text-brand-red">
                      {s.name} <span className="text-xs text-slate-400">({s.count})</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
