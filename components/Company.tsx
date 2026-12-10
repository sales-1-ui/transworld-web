import { site, type VariantId, asset } from "@/lib/site";
import { PhoneIcon, addressLines } from "@/components/shared";
import { btn, text } from "@/components/ui";

/** About + contact. Same design in every layout. */
export function Company({ v }: { v: VariantId }) {
  void v;
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8">
      <p className={text.eyebrow}>Hospitality &amp; foodservice supply · Richmond, BC</p>
      <h1 className={`mt-2 ${text.h1}`}>About Transworld</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5 leading-relaxed text-slate-600">
          <p>
            Transworld Imports Inc. started over 40 years ago as a distributor of consumer products to the retail trade in
            the Lower Mainland of British Columbia, serving everyone from national chains to corner stores.
          </p>
          <p>
            As our importing grew, so did our product range and the number of brands we carry, and hospitality properties
            came to rely on us. Transworld Hospitality Inc. was formed to serve hospitality and foodservice clients, and
            in 2009 we acquired Gaults Hospitality to grow our purchasing power and reach.
          </p>
          <p>
            Today we supply hotels, motels, resorts, vacation rentals, foodservice and healthcare clients with everything
            from linens and amenities to housekeeping, small appliances and laundry. Our Room-in-a-Box and
            Suite-in-a-Box programs set up complete rooms, tailored to your specifications and budget.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/img/building.jpg")} alt="Transworld head office in Richmond, BC" className="aspect-[4/3] w-full rounded-xl object-cover" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/img/loading-docks.jpg")} alt="Transworld loading docks" className="aspect-[4/3] w-full rounded-xl object-cover" />
          </div>
        </div>
        <aside id="contact" className="h-fit scroll-mt-24 rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold text-navy-900">Head office &amp; warehouse</h2>
          <address className="mt-3 not-italic leading-relaxed text-slate-600">
            {addressLines().map((l) => <div key={l}>{l}</div>)}
          </address>
          <dl className="mt-5 space-y-1 text-slate-600">
            <div className="flex gap-2"><dt className="w-12 font-semibold">Tel</dt><dd>{site.phone}</dd></div>
            <div className="flex gap-2"><dt className="w-12 font-semibold">Fax</dt><dd>{site.fax}</dd></div>
            {site.email && (
              <div className="flex gap-2"><dt className="w-12 font-semibold">Email</dt><dd><a href={`mailto:${site.email}`} className="underline">{site.email}</a></dd></div>
            )}
          </dl>
          <a href={site.phoneHref} className={`${btn.primary} mt-6 w-full`}><PhoneIcon /> Call {site.phone}</a>
          <a href={site.mapsHref} className={`${btn.secondary} mt-3 w-full`}>Get directions</a>
        </aside>
      </div>
    </div>
  );
}
