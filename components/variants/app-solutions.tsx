// App layout: the Shop by industry pages from the client's improvement plan,
// at /industries/<slug>/.
import Link from "next/link";
import { getSampleProducts } from "@/lib/catalog";
import { asset } from "@/lib/site";
import { INDUSTRY_PAGES, type Industry } from "@/lib/solutions";
import { CategoryImage, vh } from "@/components/shared";
import { SectionHeader } from "@/components/ui";
import { ProjectQuote } from "@/components/ProjectQuote";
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
        </div>
      </section>
    </Frame>
  );
}
