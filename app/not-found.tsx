import Link from "next/link";
import { BASE_PATH } from "@/lib/site";

// The site used to have three layouts at /app/, /classic/ and /showcase/.
// Links to those (shared before the App layout became the whole site) land
// here, on the static host's 404 page; this sends them to the same page
// without the layout part, keeping ?p= and #anchors.
const forwardOldLinks = `(function () {
  var base = ${JSON.stringify(BASE_PATH)};
  var path = location.pathname;
  if (path.indexOf(base) !== 0) return;
  var m = path.slice(base.length).match(/^\\/(app|classic|showcase)(\\/.*)?$/);
  if (m) location.replace(base + (m[2] || "/") + location.search + location.hash);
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
