// Product rows for the home and industry pages.
import type { Product } from "@/lib/catalog";
import { ProductCard, SectionHeader } from "@/components/ui";

/** Page width (wide, like a trade catalogue). */
export const wrap = "mx-auto max-w-[1440px] px-4 sm:px-6";

/**
 * A titled row of products: swipe sideways on phones and tablets, one even row
 * (4 or 6 across) on wide screens. `href` is the category's page on the
 * current site. `contained` gives it its own page-width wrapper; leave it off
 * inside a column that already has one.
 */
export function Row({ title, href, products, contained = true }: { title: string; href?: string; products: Product[]; contained?: boolean }) {
  const pad = contained ? wrap : "";
  return (
    <section className="py-4">
      <div className={pad}>
        <SectionHeader title={title} href={href} linkText="See all" />
      </div>
      <div
        className={`no-scrollbar mt-3 flex snap-x gap-2 overflow-x-auto pb-2 lg:grid lg:grid-cols-4 lg:overflow-visible xl:grid-cols-6 lg:max-xl:[&>*:nth-child(n+5)]:hidden xl:[&>*:nth-child(n+7)]:hidden ${pad}`}
      >
        {products.map((p) => (
          <div key={p.id} className="w-40 shrink-0 snap-start sm:w-48 lg:w-auto"><ProductCard p={p} /></div>
        ))}
      </div>
    </section>
  );
}
