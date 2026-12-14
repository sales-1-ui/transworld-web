import type { Metadata } from "next";
import { old, oldPages } from "@/lib/site";
import { wrap } from "@/components/variants/app-views";

// The frame for the current site's Quote Basket pages. Nobody is sent here:
// after each build, scripts/basket-look.mjs takes this page's header and
// footer (the site's normal frame) for the Worker, which puts them around the
// current site's Quote Basket and Send Request pages on the real domain
// (cloudflare/basket-look.mjs). Only the frame is used, not what's below.
export const metadata: Metadata = {
  title: "Quote Basket",
  robots: { index: false, follow: false },
};

export default function BasketLookFrame() {
  return (
    <div className={`${wrap} py-16 text-center text-slate-600`}>
      <p>After launch, the Quote Basket and Send Request pages show here, inside the new header and footer.</p>
      <a href={old(oldPages.quoteBasket)} className="mt-4 inline-block font-semibold text-brand-red hover:underline">
        Open the Quote Basket
      </a>
    </div>
  );
}
