// App layout: the pages from the client's improvement plan.
// - Shop by industry: /industries/<slug>/
// - Room-in-a-Box packages: /room-in-a-box/
// - Clearance: /clearance/ (items from data/clearance.json)
import Link from "next/link";
import { getClearance, getSampleProducts } from "@/lib/catalog";
import { site, asset } from "@/lib/site";
import { INDUSTRY_PAGES, PACKAGES, packageBySlug, type Industry } from "@/lib/solutions";
import { ArrowIcon, CategoryImage, MailIcon, PhoneIcon, ProductImage, vh } from "@/components/shared";
import { SectionHeader, btn, cartProduct } from "@/components/ui";
import { AddToCartSmall } from "@/components/cart";
import { PickPackage, ProjectQuote } from "@/components/ProjectQuote";
import { plural } from "@/lib/format";
import { Row, wrap } from "./app-views";
import { Sidebar, catOf, industryHref } from "./app";

const V = "app" as const;
const h = (p: string) => vh(V, p);

function Check() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="size-4 shrink-0" aria-hidden>
      <path d="m5 12 5 5 9-10" />
    </svg>
  );
}

function Trail({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={it.name} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden>/</span>}
            {it.href ? <Link href={it.href} className="hover:text-navy-900">{it.name}</Link> : <span aria-current="page" className="font-medium">{it.name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Page frame: sidebar on wide screens, content beside it. */
function Frame({ current, children }: { current: string; children: React.ReactNode }) {
  return (
    <div className={`${wrap} flex gap-8 pt-4 lg:pt-6`}>
      <Sidebar current={current} />
      <div className="min-w-0 flex-1 pb-10">{children}</div>
    </div>
  );
}

export function IndustryPage({ industry: i }: { industry: Industry }) {
  const cats = i.cats.map(catOf);
  const pkg = i.pkg ? packageBySlug(i.pkg) : undefined;
  const others = INDUSTRY_PAGES.filter((x) => x.slug !== i.slug);
  return (
    <Frame current={industryHref(i.slug)}>
      <Trail items={[{ name: "Home", href: h("/") }, { name: "Shop by industry" }, { name: i.name }]} />

      <header className="mt-3 grid items-center gap-6 overflow-hidden rounded-2xl bg-gradient-to-br from-navy-950 to-navy-800 p-6 text-white sm:p-8 lg:grid-cols-[1fr_320px]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">Shop by industry</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{i.title}</h1>
          <p className="mt-3 max-w-2xl text-white/80">{i.intro}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {i.points.map((p) => (
              <li key={p} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-sm"><Check />{p}</li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#quote" className="rounded-lg bg-brand-red px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-red-dark">Get a project quote</a>
            {pkg && (
              <Link href={`${h("/room-in-a-box/")}#pkg-${pkg.slug}`} className="rounded-lg border border-white/40 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
                See the {pkg.name}
              </Link>
            )}
          </div>
        </div>
        {i.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={asset(i.photo.src)} alt={i.photo.alt} className="hidden aspect-square w-full rounded-xl object-cover lg:block" />
        ) : (
          <div className="hidden grid-cols-2 gap-2 lg:grid">
            {cats.slice(0, 4).map((c) => (
              <span key={c.href} className="aspect-square rounded-xl bg-white p-3"><CategoryImage cat={c} className="size-full" /></span>
            ))}
          </div>
        )}
      </header>

      <section className="pt-8">
        <SectionHeader title={`Popular for ${i.audience}`} href={h("/c")} linkText="All Categories" />
        <ul className="mt-4 grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 xl:grid-cols-6">
          {cats.map((c) => (
            <li key={c.href}>
              <Link href={h(c.href)} className="group block text-center">
                <span className="block aspect-square overflow-hidden rounded-xl p-2 transition group-hover:bg-slate-50">
                  <CategoryImage cat={c} className="size-full mix-blend-multiply transition group-hover:scale-105" />
                </span>
                <span className="mt-2 block text-sm font-semibold leading-tight text-navy-900 group-hover:text-brand-red">{c.name}</span>
                <span className="block text-xs text-slate-500">{plural(c.count, "product")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="pt-4">
        {cats.slice(0, 2).map((c) => (
          <Row key={c.href} title={c.name} href={h(c.href)} products={getSampleProducts(c, 12)} contained={false} />
        ))}
      </div>

      <div className="mt-4">
        <ProjectQuote
          industry={i.formIndustry}
          pkg={i.pkg ?? ""}
          title={`Get a quote for your ${i.noun}`}
          intro="Tell us how many rooms or units, your budget and your opening date. Our sales team will put everything on one quote."
        />
      </div>

      <section className="pt-8">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Other industries</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {others.map((o) => (
            <Link key={o.slug} href={industryHref(o.slug)} className="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-700 hover:border-navy-700">
              {o.name}
            </Link>
          ))}
          <Link href={h("/room-in-a-box/")} className="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-700 hover:border-navy-700">
            Room-in-a-Box packages
          </Link>
        </div>
      </section>
    </Frame>
  );
}

export function PackagesPage() {
  const steps = ["Pick a package, or start from scratch", "Tell us rooms, budget and opening date", "Get one quote from our sales team"];
  return (
    <Frame current={h("/room-in-a-box/")}>
      <Trail items={[{ name: "Home", href: h("/") }, { name: "Room-in-a-Box" }]} />

      <header className="mt-3 grid items-center gap-6 lg:grid-cols-[1fr_400px]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-red">Room-in-a-Box</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">Complete property supply packages</h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            Opening, renovating or expanding? Furniture, linens, amenities, appliances, electronics and housewares on one quote, tailored to your
            specs and your budget.
          </p>
          <ol className="mt-5 grid gap-3 sm:grid-cols-3">
            {steps.map((s, n) => (
              <li key={s} className="flex items-start gap-3 border-t-2 border-navy-900 pt-3 text-sm text-slate-700">
                <span className="text-lg font-extrabold leading-none text-brand-red">{n + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("/img/spa-linens-large.jpg")} alt="White bathrobe, towels and slippers" className="hidden aspect-[4/3] w-full rounded-2xl object-cover lg:block" />
      </header>

      <ul className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {PACKAGES.map((p) => (
          <li key={p.slug} id={`pkg-${p.slug}`} className="flex scroll-mt-28 flex-col rounded-2xl border border-slate-200 bg-white p-5 target:border-navy-900 target:ring-2 target:ring-navy-900/20">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">For {p.audience.toLowerCase()}</p>
            <h2 className="mt-1 text-lg font-bold text-navy-900">{p.name}</h2>
            <p className="mt-1 text-sm text-slate-600">{p.blurb}</p>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Typically includes</p>
            <ul className="mt-2 flex flex-1 flex-wrap content-start gap-1.5">
              {p.includes.map((it) => (
                <li key={it.label}>
                  <Link href={h(catOf(it.cat).href)} className="inline-block rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-navy-50 hover:text-navy-900">
                    {it.label}
                  </Link>
                </li>
              ))}
            </ul>
            <PickPackage slug={p.slug} className={`${btn.secondary} mt-5 w-full py-2 text-sm`}>
              Quote this package <ArrowIcon />
            </PickPackage>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-slate-500">Every package is a starting point: we tailor the products, quantities and brands to your property.</p>

      <div className="mt-8">
        <ProjectQuote title="Get a package quote" />
      </div>
    </Frame>
  );
}

const cad = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });

export function ClearancePage() {
  const items = getClearance();
  const ask = `mailto:${site.email}?subject=${encodeURIComponent("Clearance list request")}`;
  return (
    <Frame current={h("/clearance/")}>
      <Trail items={[{ name: "Home", href: h("/") }, { name: "Clearance" }]} />

      <header className="mt-3 rounded-2xl bg-brand-red p-6 text-white sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">Warehouse clearance</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Wholesale Deals. Limited Quantities.</h1>
        <p className="mt-3 max-w-2xl text-white/90">Overstock, discontinued collections and special bulk purchasing opportunities.</p>
      </header>

      {items.length > 0 ? (
        <>
          <div className="mt-6 flex items-baseline justify-between gap-3">
            <h2 className="text-xl font-bold text-navy-900">{plural(items.length, "deal")} available now</h2>
            <p className="text-xs text-slate-500">Prices in CAD. While stock lasts.</p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {items.map(({ product: p, price, qty, note }) => (
              <div key={p.id} className="group relative flex h-full flex-col rounded-xl border border-transparent bg-white p-2.5 transition hover:border-slate-200 hover:shadow-md">
                <div className="relative aspect-square overflow-hidden rounded-lg bg-white">
                  <ProductImage product={p} className="size-full transition group-hover:scale-105" />
                  <span className="absolute left-1.5 top-1.5 rounded-md bg-brand-red px-1.5 py-0.5 text-[11px] font-bold uppercase text-white">Clearance</span>
                </div>
                <h3 className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm font-medium leading-5 text-slate-900 group-hover:text-navy-700">
                  <Link href={h(p.href)} className="after:absolute after:inset-0 after:rounded-xl">{p.name}</Link>
                </h3>
                <p className="mt-1 flex items-baseline justify-between gap-2">
                  <span className="text-lg font-extrabold text-brand-red">{cad.format(price)}</span>
                  <span className="text-xs text-slate-500">{qty > 0 ? `${qty} left` : "Sold out"}</span>
                </p>
                <p className="h-4 truncate text-xs text-slate-500">{note}</p>
                {qty > 0 && <AddToCartSmall product={cartProduct(p)} className="mt-2" />}
              </div>
            ))}
          </div>
        </>
      ) : (
        <section className="mt-6 flex flex-col items-start gap-4 rounded-2xl border border-slate-200 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-navy-900">Ask for the current clearance list</h2>
            <p className="mt-1 max-w-xl text-sm text-slate-600">
              Clearance stock changes as it sells. Email or call our sales team and we&apos;ll send you what&apos;s available now.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <a href={ask} className={`${btn.primary} py-2.5 text-sm`}><MailIcon /> Email for the list</a>
            <a href={site.phoneHref} className={`${btn.secondary} py-2.5 text-sm`}><PhoneIcon /> {site.phone}</a>
          </div>
        </section>
      )}
    </Frame>
  );
}
