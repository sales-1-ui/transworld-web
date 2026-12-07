import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-3 text-slate-600">That page doesn&apos;t exist, or the product has been removed.</p>
      <Link href="/" className="mt-6 inline-block font-semibold text-brand-red underline">Back to the start</Link>
    </div>
  );
}
