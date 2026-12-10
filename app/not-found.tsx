import Link from "next/link";
import { BASE_PATH, old, oldPages } from "@/lib/site";

// Links shared while this was a full prototype land here, on the static
// host's 404 page. This sends them on: the old layout folders (/app/,
// /classic/, /showcase/) to the same page without that part, and the
// prototype's own catalogue, search, cart and company pages (since removed)
// to the matching pages on the current site.
const forwardOldLinks = `(function () {
  var base = ${JSON.stringify(BASE_PATH)};
  var path = location.pathname;
  if (path.indexOf(base) !== 0) return;
  path = path.slice(base.length);
  var m = path.match(/^\\/(app|classic|showcase)(\\/.*)?$/);
  if (m) path = m[2] || "/";
  var q = new URLSearchParams(location.search).get("q");
  var to = {
    c: ${JSON.stringify(old(oldPages.categories))},
    product: ${JSON.stringify(old(oldPages.categories))},
    search: q ? ${JSON.stringify(old(oldPages.search) + "?keywords=")} + encodeURIComponent(q) : ${JSON.stringify(old(oldPages.allItems))},
    cart: ${JSON.stringify(old(oldPages.quoteBasket))},
    company: ${JSON.stringify(old(oldPages.about))}
  }[path.split("/")[1]];
  if (to) location.replace(to);
  else if (m) location.replace(base + path + location.search + location.hash);
})();`;

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-6 py-24 text-center">
      <script dangerouslySetInnerHTML={{ __html: forwardOldLinks }} />
      <h1 className="text-3xl font-bold text-navy-900">Page not found</h1>
      <p className="mt-3 text-slate-600">That page doesn&apos;t exist, or the product has been removed.</p>
      <Link href="/" className="mt-6 inline-block font-semibold text-brand-red underline">Back to the home page</Link>
    </div>
  );
}
