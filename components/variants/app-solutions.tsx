// The Shop by industry pages from the client's improvement plan, at
// /industries/<slug>/. Like the home page, they only point the way: every
// category, product and quote link opens the current site's own page.
import Link from "next/link";
import { getIndustryRows, type Category } from "@/lib/catalog";
import { asset, old, oldPages, shopHref, site } from "@/lib/site";
import type { Industry } from "@/lib/solutions";
import {
  ArrowIcon,
  BasketIcon,
  CategoryImage,
  PhoneIcon,
} from "@/components/shared";
import { SectionHeader } from "@/components/ui";
import { Row, wrap } from "./app-views";
import { IndustryGrid, PartnersStrip, Sidebar, catOf, industryHref } from "./app";
import { YearsStamp } from "@/components/YearsStamp";

function Check() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      className="size-4 shrink-0"
      aria-hidden
    >
      <path d="m5 12 5 5 9-10" />
    </svg>
  );
}

function Trail({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-white/70">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={it.name} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden>/</span>}
            {it.href ? (
              <Link href={it.href} className="hover:text-white">
                {it.name}
              </Link>
            ) : (
              <span aria-current="page" className="font-medium text-white">
                {it.name}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * Page frame: the hero across the full width, then the partner logos, then
 * every industry as picture cards, then the category sidebar beside the rest.
 */
function Frame({
  hero,
  current,
  children,
}: {
  hero: React.ReactNode;
  current: string;
  children: React.ReactNode;
}) {
  return (
    <>
      {hero}
      <div className={wrap}>
        <PartnersStrip />
      </div>
      <section aria-labelledby="industries-title" className={`${wrap} pt-8 lg:pt-10`}>
        <h2 id="industries-title" className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">Shop by industry</h2>
        <IndustryGrid current={current} compact />
      </section>
      <div className={`${wrap} flex gap-8 pt-8 lg:pt-10`}>
        <Sidebar current={current} industries={false} />
        <div className="min-w-0 flex-1 pb-10">{children}</div>
      </div>
    </>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
      aria-hidden
    >
      <path d={d} />
    </svg>
  );
}

/** The trust facts, in Transworld's own words (the home page says the same). */
function WhyTransworld() {
  const facts = [
    {
      icon: <Icon d="M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />,
      title: `${site.yearsInBusiness} years in hospitality`,
      text: "An established supplier to hotels, resorts and other properties.",
    },
    {
      icon: (
        <Icon d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
      ),
      title: "Serving Western Canada",
      text: "Supplying properties across Western Canada.",
    },
    {
      icon: <Icon d="M3 21V9l9-5 9 5v12M7 21v-8h10v8M7 17h10" />,
      title: "Canadian inventory",
      text: "Stock on hand in our own warehouse and distribution centre in Richmond, BC.",
    },
    {
      icon: <BasketIcon />,
      title: "One supplier, one quote",
      text: `${site.productRange} products for every room, all on one quote.`,
    },
  ];
  return (
    <section
      aria-labelledby="why-title"
      className="mt-10 grid overflow-hidden rounded-2xl border border-slate-200 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={asset("/home-assets/img/warehouse-aisle.jpg")}
        alt="Aisles of stock in the Transworld warehouse, Richmond, BC"
        loading="lazy"
        className="h-56 w-full object-cover sm:h-72 lg:h-full"
      />
      <div className="p-6 sm:p-8">
        <h2
          id="why-title"
          className="text-2xl font-bold tracking-tight text-navy-900"
        >
          Why choose Transworld
        </h2>
        <ul className="mt-5 grid gap-5 sm:grid-cols-2">
          {facts.map((f) => (
            <li key={f.title} className="flex gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-red-50 text-brand-red">
                {f.icon}
              </span>
              <div>
                <h3 className="font-bold text-navy-900">{f.title}</h3>
                <p className="mt-0.5 text-sm text-slate-600">{f.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * The top of the page, across the full width of the screen: the headline on
 * the left and a big photo filling the right half (on phones, the photo sits
 * on top). Without a photo, four category pictures.
 */
function Hero({ i, cats }: { i: Industry; cats: Category[] }) {
  const trail = (
    <Trail
      items={[
        { name: "Home", href: "/" },
        { name: "Shop by industry" },
        { name: i.name },
      ]}
    />
  );
  const text = (
    <div className="flex flex-1 flex-col">
      {trail}
      {/* my-auto: the headline sits in the middle of the band on wide screens. */}
      <div className="my-auto pt-6 lg:py-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">
          {i.name}
        </p>
        <h1 className="mt-2 text-balance text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl lg:leading-[1.08]">
          {i.headline ?? i.title}
        </h1>
        <p className="mt-4 max-w-2xl text-white/85 sm:text-lg">{i.intro}</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {i.points.map((p) => (
            <li
              key={p}
              className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-sm"
            >
              <Check />
              {p}
            </li>
          ))}
        </ul>
        <div className="mt-7 flex flex-wrap gap-3">
          <a
            href={old(oldPages.easyQuote)}
            className="rounded-lg bg-brand-red px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-red-dark"
          >
            Request a quote
          </a>
          <a
            href="#quote"
            className="rounded-lg border border-white/40 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
          >
            How quotes work
          </a>
        </div>
      </div>
    </div>
  );
  const band =
    "relative overflow-hidden bg-gradient-to-br from-navy-950 to-navy-800 text-white";
  if (i.photo)
    return (
      <header className={band}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={asset(i.photo.src)}
          alt={i.photo.alt}
          style={{ objectPosition: i.photo.focus }}
          className="h-56 w-full object-cover sm:h-80 lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-[46%]"
        />
        {/* The "40+ years · Canadian owned" stamp, in the photo's top-right corner. */}
        <YearsStamp className="absolute right-4 top-4 z-10 size-24 sm:right-6 sm:top-6 sm:size-28 lg:right-8 lg:top-8 lg:size-36" />
        <div className={`${wrap} relative`}>
          <div className="flex flex-col py-8 sm:py-10 lg:min-h-[520px] lg:w-[54%] lg:py-8 lg:pr-12">
            {text}
          </div>
        </div>
      </header>
    );
  return (
    <header className={band}>
      <div
        className={`${wrap} grid items-center gap-8 py-8 sm:py-10 lg:min-h-[440px] lg:grid-cols-[1fr_400px] lg:py-12`}
      >
        {text}
        <div className="hidden grid-cols-2 gap-3 lg:grid">
          {cats.slice(0, 4).map((c) => (
            <span
              key={c.href}
              className="aspect-square rounded-xl bg-white p-3"
            >
              <CategoryImage cat={c} className="size-full" />
            </span>
          ))}
        </div>
      </div>
    </header>
  );
}

/**
 * How to get a quote, all through the current site: its Quote Basket (Request
 * Quote on each product), its Easy Quote form, or a call. This site has no
 * form of its own, so every request reaches the sales team the usual way.
 */
function HowToQuote({ noun }: { noun: string }) {
  const ways = [
    {
      icon: <BasketIcon />,
      title: "Pick the products",
      text: "Press Request Quote on each product you need. They collect in your Quote Basket; send the whole list from there.",
      link: {
        label: "Open your Quote Basket",
        href: old(oldPages.quoteBasket),
      },
    },
    {
      icon: <ArrowIcon className="size-5" />,
      title: "Use Easy Quote",
      text: "Tell us how many rooms or units, your budget and your opening date. Our sales team will put everything on one quote.",
      link: { label: "Open Easy Quote", href: old(oldPages.easyQuote) },
    },
    {
      icon: <PhoneIcon className="size-5" />,
      title: "Call our sales team",
      text: "Talk your list through with our sales team and get pricing and stock on the phone.",
      link: { label: `Call ${site.phone}`, href: site.phoneHref },
    },
  ];
  return (
    <section
      id="quote"
      aria-labelledby="quote-title"
      className="mt-4 scroll-mt-24 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-7"
    >
      <h2
        id="quote-title"
        className="text-2xl font-bold tracking-tight text-navy-900"
      >
        Get a quote for your {noun}
      </h2>
      <ul className="mt-5 grid gap-4 md:grid-cols-3">
        {ways.map((w) => (
          <li
            key={w.title}
            className="flex flex-col rounded-xl border border-slate-200 bg-white p-4"
          >
            <span className="grid size-10 place-items-center rounded-full bg-red-50 text-brand-red">
              {w.icon}
            </span>
            <h3 className="mt-3 font-bold text-navy-900">{w.title}</h3>
            <p className="mt-1 flex-1 text-sm text-slate-600">{w.text}</p>
            <a
              href={w.link.href}
              className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-red hover:underline"
            >
              {w.link.label} <ArrowIcon />
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-slate-600">
        Already a customer?{" "}
        <a
          href={old(oldPages.login)}
          data-open-login=""
          className="font-semibold text-navy-900 underline hover:text-brand-red"
        >
          Log in
        </a>{" "}
        to see your prices.
      </p>
    </section>
  );
}

export function IndustryPage({ industry: i }: { industry: Industry }) {
  const cats = i.cats.map(catOf);
  return (
    <Frame hero={<Hero i={i} cats={cats} />} current={industryHref(i.slug)}>
      <section className="pt-8">
        <SectionHeader
          title={`Popular for ${i.audience}`}
          href={shopHref("")}
          linkText="All Categories"
        />
        <ul className="mt-4 grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 xl:grid-cols-6">
          {cats.map((c) => (
            <li key={c.href}>
              <Link href={c.href} className="group block text-center">
                <span className="block aspect-square overflow-hidden rounded-xl p-2 transition group-hover:bg-slate-50">
                  <CategoryImage
                    cat={c}
                    className="size-full mix-blend-multiply transition group-hover:scale-105"
                  />
                </span>
                <span className="mt-2 block text-sm font-semibold leading-tight text-navy-900 group-hover:text-brand-red">
                  {c.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="pt-4">
        {/* Hand-picked in data/industries.json. */}
        {getIndustryRows(i.slug).map((r) => (
          <Row
            key={r.title}
            title={r.title}
            href={r.href}
            products={r.products}
            contained={false}
          />
        ))}
      </div>

      <WhyTransworld />

      <HowToQuote noun={i.noun} />

    </Frame>
  );
}
