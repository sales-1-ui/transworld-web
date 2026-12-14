"use client";

// The product page (/item/?p=<id>). A static host has no server, so the page
// reads the product from small JSON files written at build time
// (lib/catalog.ts getClientData): an index of product numbers, then the one
// file for the product's category, which also gives the "More in…" row.
//
// "Add to Quote Basket" is a plain form that sends the product number to the
// current site's own Quote Basket page, exactly as the current site's own
// product page does, so quotes stay in Transworld's existing system.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ItemFile, Product } from "@/lib/catalog";
import { asset, old, oldPages, shopHref, site } from "@/lib/site";
import { ProductImage } from "@/components/shared";
import { SearchBar } from "@/components/ui";
import { Row, wrap } from "@/components/variants/app-views";

const TITLE = "Transworld Imports / Hospitality";

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "missing" }
  | { status: "ok"; product: Product; trail: ItemFile["trail"]; related: Product[] };

let index: Promise<Record<string, number>> | null = null;
const files = new Map<number, Promise<ItemFile>>();

async function getJson<T>(path: string): Promise<T> {
  const r = await fetch(asset(path));
  if (!r.ok) throw new Error(String(r.status));
  return r.json() as Promise<T>;
}

async function loadItem(id: string, version: string): Promise<State> {
  index ??= getJson<{ index: Record<string, number> }>(`/home-assets/data/item-index.json?v=${version}`)
    .then((d) => d.index)
    .catch((e) => {
      index = null; // let the next visit try again
      throw e;
    });
  const n = (await index)[id];
  if (n === undefined) return { status: "missing" };
  if (!files.has(n)) files.set(n, getJson<ItemFile>(`/home-assets/data/items/${n}.json?v=${version}`));
  const file = await files.get(n)!.catch((e) => {
    files.delete(n);
    throw e;
  });
  const products = file.items.map(
    ([pid, sku, name, details, image]): Product => ({
      id: pid,
      sku,
      name,
      details,
      image,
      href: `/item/?p=${encodeURIComponent(pid)}`,
      categoryPath: [],
    }),
  );
  const product = products.find((p) => p.id === id);
  if (!product) return { status: "missing" };
  return { status: "ok", product, trail: file.trail, related: products.filter((p) => p.id !== id).slice(0, 12) };
}

export function ItemLoading() {
  return (
    <div className={`${wrap} py-6`} aria-busy="true">
      <div className="h-4 w-64 animate-pulse rounded bg-slate-100" />
      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-2xl bg-slate-100" />
        <div className="space-y-3">
          <div className="h-4 w-32 animate-pulse rounded bg-slate-100" />
          <div className="h-8 w-3/4 animate-pulse rounded bg-slate-200" />
          <div className="h-20 animate-pulse rounded bg-slate-100" />
        </div>
      </div>
    </div>
  );
}

function Message({ title, version, children }: { title: string; version: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold text-navy-900">{title}</h1>
      <p className="mt-2 text-slate-600">{children}</p>
      <div className="mx-auto mt-6 max-w-md text-left">
        <SearchBar id="q-missing" version={version} placeholder="Search products" />
      </div>
      <p className="mt-6 text-sm">
        <Link href="/" className="font-semibold text-brand-red hover:underline">Home</Link>
        <span className="mx-2 text-slate-300">·</span>
        <Link href={shopHref("")} className="font-semibold text-brand-red hover:underline">All categories</Link>
        <span className="mx-2 text-slate-300">·</span>
        <a href={site.phoneHref} className="font-semibold text-brand-red hover:underline">Call {site.phone}</a>
      </p>
    </div>
  );
}

/** The big photo, full screen. Escape, the close button or a click outside closes it. */
function Zoom({ product, onClose }: { product: Product; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo: ${product.name}`}
      className="fixed inset-0 z-[60] grid place-items-center bg-navy-950/85 p-4"
      onClick={onClose}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={asset(product.image!)}
        alt={product.name}
        // Fills the screen: most product photos are only about 300 px, so they're stretched to fit.
        className="aspect-square max-h-[85vh] w-[min(92vw,85vh,900px)] rounded-xl bg-white object-contain p-4"
        onClick={(e) => e.stopPropagation()}
      />
      <button
        type="button"
        autoFocus
        onClick={onClose}
        className="absolute right-4 top-4 rounded-full bg-white px-4 py-2 text-sm font-semibold text-navy-900 shadow hover:bg-slate-100"
      >
        Close ✕
      </button>
    </div>
  );
}

function ProductView({ product, trail, related }: { product: Product; trail: ItemFile["trail"]; related: Product[] }) {
  const [zoom, setZoom] = useState(false);
  const leaf = trail[trail.length - 1];
  return (
    <div className={`${wrap} pb-10 pt-4`}>
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
        <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          <li><Link href="/" className="hover:text-brand-red hover:underline">Home</Link></li>
          {trail.map(([name, href]) => (
            <li key={href} className="flex items-center gap-1.5">
              <span aria-hidden className="text-slate-300">›</span>
              <Link href={href} className="hover:text-brand-red hover:underline">{name}</Link>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-4 grid gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)] lg:gap-14">
        <div>
          {product.image ? (
            <button
              type="button"
              onClick={() => setZoom(true)}
              className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-200 bg-white focus:outline-none focus-visible:outline-2 focus-visible:outline-sky-400 sm:aspect-square"
              aria-label={`Enlarge photo of ${product.name}`}
            >
              {/* Fills the box: most product photos are only about 300 px, so they're stretched to fit. */}
              <ProductImage product={product} eager className="absolute inset-0 size-full p-5 transition duration-300 group-hover:scale-105 sm:p-8" />
              <span className="absolute bottom-3 right-3 rounded-full bg-navy-950/75 px-3 py-1 text-xs font-semibold text-white">
                Tap to enlarge
              </span>
            </button>
          ) : (
            <div className="relative aspect-[4/3] rounded-2xl border border-slate-200 bg-white sm:aspect-square">
              <ProductImage product={product} className="absolute inset-5 sm:inset-8" />
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <p className="text-sm font-medium text-slate-500">Item # {product.sku}</p>
          <h1 className="mt-1 text-2xl font-extrabold leading-tight tracking-tight text-navy-900 sm:text-3xl">{product.name}</h1>
          {product.details && <p className="mt-4 whitespace-pre-line text-slate-700">{product.details}</p>}

          {/* The current site's own "Request Quote" form: the item goes into its Quote Basket. */}
          <form method="post" action={old(oldPages.quoteBasket)} className="mt-6">
            <input type="hidden" name="productsID" defaultValue={product.id} />
            <input type="hidden" name="addProduct" defaultValue="1" />
            <input type="hidden" name="quantity" defaultValue="1" />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-red px-6 py-3.5 text-base font-semibold text-white transition hover:bg-brand-red-dark sm:w-auto"
            >
              Add to Quote Basket
            </button>
          </form>
          <p className="mt-3 text-sm text-slate-600">
            Collect everything you need in your Quote Basket and request one quote for all of it.
          </p>

          <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
            <p className="font-semibold text-navy-900">Questions about this item?</p>
            <p className="mt-1">
              Call <a href={site.phoneHref} className="whitespace-nowrap font-semibold text-brand-red hover:underline">{site.phone}</a>
              {site.email && (
                <>
                  {" "}or email{" "}
                  <a href={`mailto:${site.email}?subject=${encodeURIComponent(`Item # ${product.sku}`)}`} className="break-all font-semibold text-brand-red hover:underline">
                    {site.email}
                  </a>
                </>
              )}
              .
            </p>
          </div>
        </div>
      </div>

      {related.length > 0 && leaf && (
        <div className="mt-10">
          <Row title={`More in ${leaf[0]}`} href={leaf[1]} products={related} contained={false} />
        </div>
      )}

      {zoom && product.image && <Zoom product={product} onClose={() => setZoom(false)} />}
    </div>
  );
}

export function ItemPage({ version }: { version: string }) {
  const id = useSearchParams().get("p") ?? "";
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let live = true;
    setState({ status: "loading" });
    window.scrollTo({ top: 0 });
    loadItem(id, version).then(
      (s) => live && setState(s),
      () => live && setState({ status: "error" }),
    );
    return () => {
      live = false;
    };
  }, [id, version]);

  useEffect(() => {
    if (state.status === "ok") document.title = `${state.product.name} | ${TITLE}`;
    else if (state.status === "missing") document.title = `Item not found | ${TITLE}`;
  }, [state]);

  if (state.status === "loading") return <ItemLoading />;
  if (state.status === "error")
    return (
      <Message title="Couldn't load this item" version={version}>
        Check your connection and refresh the page, or call {site.phone}.
      </Message>
    );
  if (state.status === "missing")
    return (
      <Message title="Item not found" version={version}>
        It may have been removed from our catalogue. Try searching for it, or call {site.phone}.
      </Message>
    );
  return <ProductView product={state.product} trail={state.trail} related={state.related} />;
}
