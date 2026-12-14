// The site's one layout: a clean trade-supplier look (header modelled on
// Uline's) that works like an app on phones.
//
// This site has the home page, the industry pages, the category pages
// (/shop/), search (/search/) and the product pages (/item/). Every link that
// does something (the Quote Basket, Easy Quote, login and prices, favourites,
// specials, newsletter, live chat) opens the current site's own page, so
// quotes, orders, accounts and stock all stay in Transworld's existing
// systems. Nothing here takes orders or quotes or keeps customer details; the
// Login box (components/LoginBox.tsx) sends straight to the current site's login.
import Link from "next/link";
import {
  getCategory,
  getCategoryOrder,
  getClientData,
  getHomeRows,
  getTopCategories,
  type Category,
} from "@/lib/catalog";
import { asset, old, oldPages, shopHref, site } from "@/lib/site";
import {
  ArrowIcon,
  BasketIcon,
  CategoryImage,
  ChatIcon,
  ChevronIcon,
  MailIcon,
  PhoneIcon,
  addressLines,
} from "@/components/shared";
import { SearchBar, SectionHeader, SmartLink, Wordmark } from "@/components/ui";
import { AppTabBar } from "@/components/AppTabBar";
import { LoginBox } from "@/components/LoginBox";
import { BasketCount, BasketNote } from "@/components/AddToQuote";
import { HeroSlider } from "@/components/HeroSlider";
import { PartnersCarousel } from "@/components/PartnersCarousel";
import { YearsStamp } from "@/components/YearsStamp";
import { heroSlides } from "@/components/hero-slides";
import { INDUSTRY_PAGES } from "@/lib/solutions";
import { Row, wrap } from "./app-views";

/**
 * The two big tiles that open "Popular categories". Most catalog photos are
 * only about 300px, too soft to show large, so these use sharper photos made
 * from the catalog's own 800px product shots (public/img/feature-*.webp).
 * Swap in real photography here when the client has it.
 */
const FEATURED: Record<string, { src: string; alt: string }> = {
  "bath-and-bed-linens": { src: "/home-assets/img/feature-linens.webp", alt: "A stack of sand-coloured bath and hand towels" },
  amenities: { src: "/home-assets/img/feature-amenities.webp", alt: "EcoLogical shampoo, conditioner, lotion and body wash bottles" },
};

// The order of the category bar and the Popular categories tiles is picked in
// data/home.json ("categoryOrder"): hospitality first, after the improvement
// plan's suggested navigation. Any category not listed there follows, largest first.
const ORDER = getCategoryOrder();
const rank = (c: Category) => (ORDER.includes(c.slug) ? ORDER.indexOf(c.slug) : ORDER.length);
const ranked = (cs: Category[]) => [...cs].sort((a, b) => rank(a) - rank(b) || b.count - a.count);

/** A category by key ("guest-bath/hair-dryers"). A key that no longer exists fails the build. */
export function catOf(key: string): Category {
  const c = getCategory(key.split("/"));
  if (!c) throw new Error(`No category "${key}" (lib/solutions.ts)`);
  return c;
}

export const industryHref = (slug: string) => `/industries/${slug}/`;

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
        href={shopHref("")}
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
              <Link href={c.href} className="text-sm font-bold text-navy-900 hover:text-brand-red">{c.name}</Link>
              <ul className="mt-1 space-y-0.5">
                {c.children.slice(0, 5).map((s) => (
                  <li key={s.href}>
                    <Link href={s.href} className="text-sm text-slate-600 hover:text-brand-red">{s.name}</Link>
                  </li>
                ))}
                {c.children.length > 5 && (
                  <li>
                    <Link href={c.href} className="text-xs font-semibold text-brand-red">+ {c.children.length - 5} more</Link>
                  </li>
                )}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-5 border-t border-slate-100 pt-4">
          <Link href={shopHref("")} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-red hover:underline">
            Browse all categories <ArrowIcon />
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * Footer link lists: All Categories is this site's; the rest are the current
 * site's pages, as its own header and footer link them. (Its "Show All Items"
 * list is covered by All Categories and search here.)
 */
const FOOTER = [
  {
    title: "Shop",
    links: [
      { name: "All Categories", href: shopHref("") },
      { name: "Specials", href: old(oldPages.specials) },
      { name: "Favourites", href: old(oldPages.favourites) },
      { name: "Easy Quote", href: old(oldPages.easyQuote) },
      { name: "Quote Basket", href: old(oldPages.quoteBasket) },
    ],
  },
  {
    title: "Company",
    links: [
      { name: "About Us", href: old(oldPages.about) },
      { name: "History", href: old(oldPages.history) },
      { name: "News", href: old(oldPages.news) },
      { name: "FAQs", href: old(oldPages.faq) },
      { name: "Contact Us", href: old(oldPages.contact) },
      { name: "Support", href: oldPages.support },
      { name: "Terms & Conditions", href: old(oldPages.terms) },
    ],
  },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const nav = ranked(getTopCategories()).slice(0, 6);
  const version = getClientData().version;
  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* Top bar: how to reach a person, and the account links, always visible. */}
      <div className="bg-navy-950 text-xs text-slate-300">
        <div className={`${wrap} flex items-center justify-between gap-4 py-1.5`}>
          <div className="flex items-center gap-5">
            <a href={site.phoneHref} className="flex items-center gap-1.5 font-semibold text-white hover:underline">
              <PhoneIcon className="size-3.5" /> {site.phone}
            </a>
            {site.email && (
              <a href={`mailto:${site.email}`} className="hidden items-center gap-1.5 hover:text-white lg:flex">
                <MailIcon className="size-3.5" /> {site.email}
              </a>
            )}
            <a href={oldPages.chat} target="_blank" rel="noopener" className="hidden items-center gap-1.5 hover:text-white sm:flex">
              <ChatIcon className="size-3.5" /> Live chat
            </a>
          </div>
          <nav aria-label="Account and company" className="flex items-center gap-4 sm:gap-5">
            <a href={old(oldPages.easyQuote)} className="hidden hover:text-white lg:inline">Easy Quote</a>
            <a href={old(oldPages.favourites)} className="hidden hover:text-white lg:inline">Favourites</a>
            <a href={old(oldPages.about)} className="hidden hover:text-white sm:inline">About Us</a>
            <a href={old(oldPages.contact)} className="hover:text-white">Contact Us</a>
            <LoginBox />
          </nav>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className={`${wrap} flex h-14 items-center gap-4 md:h-[72px] lg:gap-8`}>
          <Wordmark className="h-10 md:h-12 lg:h-14" />
          <div className="hidden flex-1 md:block"><SearchBar id="q-header" version={version} /></div>
          <div className="ml-auto flex items-center gap-1 md:ml-0 lg:gap-5">
            {/* Wide screens only: on smaller laptops the big logo needs the room, and the number is in the top bar too. */}
            <a href={site.phoneHref} className="hidden items-center gap-2.5 xl:flex">
              <span className="grid size-10 place-items-center rounded-full bg-red-50 text-brand-red"><PhoneIcon className="size-5" /></span>
              <span className="leading-tight">
                <span className="block text-xs text-slate-500">Call sales</span>
                <span className="block text-lg font-extrabold text-navy-900">{site.phone}</span>
              </span>
            </a>
            <a href={old(oldPages.quoteBasket)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-100">
              <span className="relative">
                <BasketIcon className="size-6" />
                <BasketCount className="absolute -right-2.5 -top-2" />
              </span>
              <span className="max-lg:sr-only">Quote Basket</span>
            </a>
          </div>
        </div>
      </header>

      {/* Phones: search sits under the header on every page. */}
      <div className="border-b border-slate-200 bg-white px-4 py-2 md:hidden">
        <SearchBar id="q-mobile" version={version} placeholder="Search products" />
      </div>

      <nav aria-label="Categories" className="hidden border-b border-slate-200 bg-white md:block">
        <div className={`${wrap} flex items-center gap-2`}>
          <AllCategoriesMenu />
          <IndustriesMenu />
          <div className="no-scrollbar flex min-w-0 flex-1 overflow-x-auto [mask-image:linear-gradient(to_right,black_92%,transparent)]">
            {nav.map((c) => (
              <Link key={c.href} href={c.href} className="whitespace-nowrap px-3 py-3 text-sm font-medium text-slate-700 hover:text-brand-red">
                {c.name}
              </Link>
            ))}
          </div>
          <a href={old(oldPages.specials)} className="shrink-0 px-3 py-3 text-sm font-bold text-brand-red hover:underline">Specials</a>
        </div>
      </nav>

      <main className="flex-1 pb-24 md:pb-0">{children}</main>

      <footer className="bg-navy-950 pb-24 text-sm text-slate-400 md:pb-0">
        <div className={`${wrap} grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]`}>
          <div>
            <Wordmark light />
            <address className="mt-4 not-italic leading-relaxed">{addressLines().join(", ")}</address>
            <p className="mt-3 flex flex-col gap-1">
              <a href={site.phoneHref} className="font-semibold text-white hover:underline">{site.phone}</a>
              {site.email && <a href={`mailto:${site.email}`} className="hover:text-white">{site.email}</a>}
            </p>
          </div>
          {FOOTER.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="text-xs font-bold uppercase tracking-wider text-white">{col.title}</h2>
              <ul className="mt-3 space-y-2">
                {col.links.map((l) => (
                  <li key={l.name}><SmartLink href={l.href} className="hover:text-white">{l.name}</SmartLink></li>
                ))}
              </ul>
            </nav>
          ))}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-white">Stay in touch</h2>
            <ul className="mt-3 space-y-2">
              <li><a href={old(oldPages.newsletter)} className="hover:text-white">Sign up for our newsletter</a></li>
              <li>
                <a href={oldPages.chat} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 hover:text-white">
                  <ChatIcon className="size-3.5" /> Live chat
                </a>
              </li>
            </ul>
            <p className="mt-4">
              Prices in{" "}
              <a href={old(oldPages.currency("cad"))} className="font-semibold text-white hover:underline">CAD</a>
              {" · "}
              <a href={old(oldPages.currency("usd"))} className="font-semibold text-white hover:underline">USD</a>
            </p>
            <p className="mt-1 text-xs">We accept Visa and Mastercard.</p>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className={`${wrap} py-4 text-xs`}>
            <p>© {new Date().getFullYear()} Transworld Imports Inc. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <BasketNote />
      <AppTabBar />
    </div>
  );
}

/**
 * Every category down the left (wide screens). A group opens with a click to
 * show its subcategories. `active` (a category's path) opens its group and
 * marks it, on the category pages. `current` marks the industry page being shown.
 * industries={false} leaves out the "Shop by industry" list (the industry
 * pages show it as picture cards instead).
 */
export function Sidebar({ current, active = [], industries = true }: { current?: string; active?: string[]; industries?: boolean }) {
  const top = getTopCategories();
  const row = "flex items-center justify-between gap-2 rounded-md px-3 py-1.5 text-sm";
  const here = (c: Category) => c.path.join("/") === active.join("/");
  const mark = (c: Category) => (here(c) ? { "aria-current": "page" as const } : {});
  // A subcategory is bold when the page is it or one of its own subcategories.
  const inside = (c: Category) => c.path.every((p, n) => active[n] === p);
  const sub = (bold: boolean) => `block rounded px-2 py-1 text-[13px] hover:text-brand-red ${bold ? "font-semibold text-navy-900" : "text-slate-600"}`;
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
                  <Link href={c.href} {...mark(c)} className={`${row} hover:bg-slate-100 ${open ? "font-semibold text-navy-900" : "text-slate-700"}`}>
                    {c.name}
                  </Link>
                </li>
              );
            return (
              <li key={c.href}>
                <details className="group" open={open}>
                  <summary
                    className={`${row} cursor-pointer list-none hover:bg-slate-100 [&::-webkit-details-marker]:hidden ${open ? "font-semibold text-navy-900" : "text-slate-700"}`}
                  >
                    <span>{c.name}</span>
                    <ChevronIcon className="size-3.5 text-slate-400 transition group-open:rotate-90" />
                  </summary>
                  <ul className="mb-1 ml-3 border-l border-slate-200 py-0.5 pl-2">
                    <li>
                      <Link href={c.href} {...mark(c)} className={sub(here(c))}>
                        All {c.name}
                      </Link>
                    </li>
                    {c.children.map((s) => (
                      <li key={s.href}>
                        <Link href={s.href} {...mark(s)} className={sub(inside(s))}>{s.name}</Link>
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            );
          })}
        </ul>
        <Link href={shopHref("")} className="mx-3 mt-3 flex items-center gap-1.5 border-t border-slate-200 pt-3 text-sm font-semibold text-brand-red hover:underline">
          All Categories <ArrowIcon />
        </Link>
        {industries && (
          <>
        <h2 className="mt-6 px-3 text-xs font-bold uppercase tracking-wider text-slate-500">Shop by industry</h2>
        <ul className="mt-2">
          {INDUSTRY_PAGES.map((i) => ({ name: i.name, href: industryHref(i.slug) })).map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={current === l.href ? "page" : undefined}
                className={`${row} hover:bg-slate-100 ${current === l.href ? "font-semibold text-navy-900" : "text-slate-700"}`}
              >
                {l.name}
              </Link>
            </li>
          ))}
        </ul>
          </>
        )}
      </nav>
    </aside>
  );
}

/**
 * The home page industry cards. Each card shows two pictures from its own
 * categories, skipping any picture an earlier card already used, so the same
 * sheets photo doesn't repeat down the grid.
 */
function industryCards() {
  const used = new Set<string>();
  return INDUSTRY_PAGES.map((i) => ({ key: i.slug, name: i.name, intro: i.intro, href: industryHref(i.slug), cats: i.cats })).map((card) => {
    const cats = card.cats.map(catOf).filter((c) => c.image);
    const fresh = cats.filter((c) => !used.has(c.image!));
    // Fall back to repeats only if a card runs out of new pictures.
    const pics = [...fresh, ...cats.filter((c) => !fresh.includes(c))].slice(0, 2);
    pics.forEach((c) => used.add(c.image!));
    return { ...card, pics };
  });
}

/**
 * The seven industries as picture cards, and a "talk to us" card: full rows at
 * 2, 4 and (compact) 8 across. The home page shows them large, with a line
 * about each; the industry pages show a compact row under their top section,
 * with the current industry marked.
 */
export function IndustryGrid({ current, compact = false }: { current?: string; compact?: boolean }) {
  const card = compact ? "w-40 shrink-0 snap-start md:w-auto" : undefined;
  return (
    // Compact: one row you swipe sideways on phones, so the page's own products stay near the top.
    <ul
      className={
        compact
          ? "no-scrollbar mt-4 flex snap-x gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-4 md:gap-x-4 md:gap-y-6 md:overflow-visible xl:grid-cols-8 xl:gap-x-3"
          : "mt-4 grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-4 md:gap-x-4"
      }
    >
      {industryCards().map((i) => {
        const here = current === i.href;
        return (
          <li key={i.key} className={card}>
            <Link href={i.href} aria-current={here ? "page" : undefined} className="group block">
              <span className={`grid grid-cols-2 gap-1 rounded-xl p-2 transition group-hover:bg-slate-100 ${here ? "bg-red-50 ring-2 ring-brand-red" : "bg-slate-50"}`}>
                {i.pics.map((c) => (
                  <span key={c.href} className="aspect-square overflow-hidden rounded-lg bg-white p-1">
                    <CategoryImage cat={c} className="size-full" />
                  </span>
                ))}
              </span>
              <span className={`mt-3 block font-bold leading-tight group-hover:text-brand-red ${here ? "text-brand-red" : "text-navy-900"} ${compact ? "text-sm" : ""}`}>{i.name}</span>
              {!compact && <span className="mt-0.5 line-clamp-2 text-sm text-slate-500 max-md:hidden">{i.intro}</span>}
              {here ? (
                <span className="mt-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">You&apos;re here</span>
              ) : (
                <span className="mt-1.5 inline-flex items-center gap-1 text-sm font-semibold text-brand-red">Shop now <ArrowIcon /></span>
              )}
            </Link>
          </li>
        );
      })}
      <li className={card}>
        <a href={old(oldPages.easyQuote)} className="group block">
          {/* Two empty squares give the box the same height as the picture cards. */}
          <span className="relative grid grid-cols-2 gap-1 rounded-xl bg-navy-900 p-2 transition group-hover:bg-navy-800">
            <span className="aspect-square" />
            <span className="aspect-square" />
            <span className={`absolute inset-0 grid place-items-center p-3 text-center font-semibold leading-snug text-white ${compact ? "text-xs" : "text-xs sm:text-sm xl:text-base"}`}>
              Restaurants, laundries &amp; more
            </span>
          </span>
          <span className={`mt-3 block font-bold leading-tight text-navy-900 group-hover:text-brand-red ${compact ? "text-sm" : ""}`}>Don&apos;t see your industry?</span>
          {!compact && <span className="mt-0.5 line-clamp-2 text-sm text-slate-500 max-md:hidden">Tell us what you&apos;re supplying and our sales team will put it on one quote.</span>}
          <span className="mt-1.5 inline-flex items-center gap-1 text-sm font-semibold text-brand-red">Get a quote <ArrowIcon /></span>
        </a>
      </li>
    </ul>
  );
}

/**
 * The hotel groups Transworld supplies, as a slowly moving logo strip under the
 * slider (components/PartnersCarousel.tsx). Hidden if site.partners is empty.
 */
export function PartnersStrip() {
  if (!site.partners.length) return null;
  return (
    <section aria-labelledby="partners-title" className="mt-6">
      <h2 id="partners-title" className="text-center text-xs font-bold uppercase tracking-wider text-slate-500">
        {site.partnersTitle}
      </h2>
      <PartnersCarousel logos={site.partners.map((p) => ({ name: p.name, src: asset(p.logo) }))} />
    </section>
  );
}

/** The selling points, as one flat line under the slider. */
function ValueStrip() {
  const items = [
    { title: `${site.yearsInBusiness} years in hospitality`, sub: "Supplying properties across Western Canada" },
    { title: `${site.productRange} products`, sub: "From our own Richmond, BC warehouse" },
    // Prices show on the current site once a customer logs in; this opens the login box.
    { title: "Trade pricing", sub: "Log in to see your prices", href: old(oldPages.login), openLogin: true },
    { title: "Shop by industry", sub: "Hotels, rentals, camps, senior living and more" },
  ];
  return (
    <ul className="mt-4 grid grid-cols-2 gap-y-3 border-y border-slate-200 py-3 lg:grid-cols-4 lg:divide-x lg:divide-slate-200">
      {items.map((i) => (
        <li key={i.title} className="px-1 lg:px-4 lg:first:pl-0">
          {i.href ? (
            <a href={i.href} data-open-login={i.openLogin ? "" : undefined} className="group block">
              <span className="block text-sm font-bold text-navy-900 group-hover:text-brand-red">{i.title}</span>
              <span className="block text-xs text-brand-red group-hover:underline">{i.sub}</span>
            </a>
          ) : (
            <>
              <p className="text-sm font-bold text-navy-900">{i.title}</p>
              <p className="text-xs text-slate-500">{i.sub}</p>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

export function Home() {
  const top = ranked(getTopCategories());
  const rows = getHomeRows();
  return (
    <>
      {/* The page's main heading, for search engines and screen readers; the slider titles are h2s. */}
      <h1 className="sr-only">Transworld Imports / Hospitality: wholesale hotel and hospitality supplies</h1>
      {/* Full width, like the industry pages: the slider, then the partner logos and selling points, then the category list beside the rest. */}
      <div className="relative">
        <HeroSlider slides={heroSlides()} />
        {/*
          The "40+ years · Canadian owned" stamp stays put while the slides change:
          on phones and tablets in the photo's bottom-right corner, on wide
          screens on the line between the words and the photo.
        */}
        <YearsStamp className="absolute right-4 top-[calc(14rem-6.75rem)] z-20 size-24 sm:right-6 sm:top-[calc(20rem-8rem)] sm:size-28 lg:bottom-10 lg:left-[54%] lg:right-auto lg:top-auto lg:size-36 lg:-translate-x-1/2 xl:size-40" />
      </div>
      <div className={wrap}>
        <PartnersStrip />
        <ValueStrip />
      </div>
      <div className={`${wrap} flex gap-8 pt-6 lg:pt-8`}>
        <Sidebar />
        <div className="min-w-0 flex-1">
          <section>
            <SectionHeader title="Popular categories" href={shopHref("")} linkText="All Categories" />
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
                      href={c.href}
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
                        <span className="block font-bold leading-tight text-navy-900 group-hover:text-brand-red md:text-xl">{c.name}</span>
                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-red max-md:hidden">
                          Shop now <ArrowIcon />
                        </span>
                      </span>
                    </Link>
                  </li>
                ) : (
                <li key={c.href} className="col-span-2 md:col-span-1">
                  <Link href={c.href} className="group block text-center">
                    <span className="block aspect-square overflow-hidden rounded-xl p-2 transition group-hover:bg-slate-50">
                      <CategoryImage cat={c} className="size-full mix-blend-multiply transition group-hover:scale-105" />
                    </span>
                    <span className="mt-2 block text-sm font-semibold leading-tight text-navy-900 group-hover:text-brand-red">{c.name}</span>
                  </Link>
                </li>
                ),
              )}
            </ul>
          </section>

          <section className="pt-8">
            <SectionHeader title="Shop by industry" />
            <IndustryGrid />
          </section>

          <div className="pb-8 pt-4">
            {/* Hand-picked in data/home.json. */}
            {rows.map((r) => (
              <Row key={r.title} title={r.title} href={r.href} products={r.products} contained={false} />
            ))}
          </div>

        </div>
      </div>
    </>
  );
}
