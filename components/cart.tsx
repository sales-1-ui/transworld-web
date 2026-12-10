"use client";

// The quote cart. It lives only in the visitor's own browser (localStorage) and
// holds product details only: no names, emails or prices. "Request a quote"
// opens the visitor's email app with the list filled in, so nothing is sent to
// or stored by this website, and nothing is written into Blue Link.
import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { site, type VariantId } from "@/lib/site";
import { PhoneIcon, ProductImage, vh } from "@/components/shared";
import { btn, text } from "@/components/styles";
import { plural } from "@/lib/format";
import { INDUSTRIES } from "@/lib/solutions";

export type CartItem = { slug: string; sku: string; name: string; image: string | null; qty: number };
type CartProduct = Omit<CartItem, "qty">;

const KEY = "transworld-quote-cart";
const CHANGED = "transworld-cart-changed";
const MAX_QTY = 9999;
const EMPTY: CartItem[] = [];

let cachedRaw: string | null = null;
let cached: CartItem[] = EMPTY;

const isItem = (x: unknown): x is CartItem => {
  const i = x as CartItem;
  return (
    !!i &&
    typeof i.slug === "string" &&
    typeof i.sku === "string" &&
    typeof i.name === "string" &&
    // Only our own product photos; anything else shows the placeholder.
    (i.image === null || (typeof i.image === "string" && i.image.startsWith("/products/"))) &&
    Number.isInteger(i.qty) &&
    i.qty > 0
  );
};

function read(): CartItem[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    // Storage blocked (private mode on some browsers): behave as an empty cart.
  }
  if (raw === cachedRaw) return cached;
  cachedRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cached = Array.isArray(parsed) ? parsed.filter(isItem) : EMPTY;
  } catch {
    cached = EMPTY;
  }
  return cached;
}

function write(items: CartItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    // Ignore: the cart just won't survive a reload.
  }
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange); // other tabs
  window.addEventListener(CHANGED, onChange); // this tab
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

const clampQty = (n: number) => Math.min(MAX_QTY, Math.max(1, Math.round(n) || 1));

export const cart = {
  add(p: CartProduct, qty = 1) {
    const items = read();
    const found = items.find((i) => i.slug === p.slug);
    write(
      found
        ? items.map((i) => (i === found ? { ...i, qty: clampQty(i.qty + qty) } : i))
        : [...items, { slug: p.slug, sku: p.sku, name: p.name, image: p.image, qty: clampQty(qty) }],
    );
  },
  setQty(slug: string, qty: number) {
    write(read().map((i) => (i.slug === slug ? { ...i, qty: clampQty(qty) } : i)));
  },
  remove(slug: string) {
    write(read().filter((i) => i.slug !== slug));
  },
  clear() {
    write([]);
  },
};

export function useCart() {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);
  return { items, count: items.reduce((n, i) => n + i.qty, 0) };
}

const productHref = (v: VariantId, slug: string) => vh(v, `/product/?p=${encodeURIComponent(slug)}`);

export function CartIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={className} aria-hidden>
      <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2" />
      <circle cx="10" cy="20" r="1.3" />
      <circle cx="17" cy="20" r="1.3" />
    </svg>
  );
}

/** Header link to the cart, with a count badge. */
export function CartButton({
  v,
  className = "",
  label = "Cart",
  showLabel = true,
  labelClass = "",
  badgeClass = "bg-brand-red text-white",
  iconClass = "",
  current = false,
}: {
  v: VariantId;
  className?: string;
  label?: string;
  showLabel?: boolean;
  /** e.g. "max-lg:sr-only" to show the word only on wide screens. */
  labelClass?: string;
  badgeClass?: string;
  /** Extra classes for the box around the icon (the phone tab bar's highlight). */
  iconClass?: string;
  /** True on the cart page itself. */
  current?: boolean;
}) {
  const { count } = useCart();
  return (
    <Link
      href={vh(v, "/cart/")}
      aria-current={current ? "page" : undefined}
      className={`relative inline-flex items-center gap-2 ${className}`}
      aria-label={`${label}, ${plural(count, "item")}`}
    >
      {/* The badge hangs off the icon itself, not the (possibly wider) box around it. */}
      <span className={iconClass}>
        <span className="relative block">
          <CartIcon />
          {count > 0 && (
            <span className={`absolute -right-2.5 -top-2 grid min-w-[1.15rem] place-items-center rounded-full px-1 text-[10px] font-bold leading-[1.15rem] ${badgeClass}`}>
              {count > 99 ? "99+" : count}
            </span>
          )}
        </span>
      </span>
      {showLabel && <span className={labelClass}>{label}</span>}
    </Link>
  );
}

function useFlash(ms = 1600): [boolean, () => void] {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const t = setTimeout(() => setOn(false), ms);
    return () => clearTimeout(t);
  }, [on, ms]);
  return [on, () => setOn(true)];
}

/**
 * One-tap "Add to cart" (adds 1). "card": small, full width, at the bottom of
 * a product card. "bar": the red button in the App layout's phone action bar.
 */
export function AddToCartSmall({
  product,
  className = "",
  variant = "card",
}: {
  product: CartProduct;
  className?: string;
  variant?: "card" | "bar";
}) {
  const { items } = useCart();
  const [added, flash] = useFlash();
  const inCart = items.find((i) => i.slug === product.slug)?.qty ?? 0;
  const look =
    variant === "bar"
      ? "h-11 shrink-0 rounded-lg bg-brand-red px-4 text-sm text-white hover:bg-brand-red-dark"
      : `h-8 w-full rounded-lg border text-xs ${
          added || inCart ? "border-navy-900 bg-navy-900 text-white" : "border-slate-300 bg-white text-navy-900 hover:border-navy-900"
        }`;
  return (
    <button
      type="button"
      onClick={() => {
        cart.add(product);
        flash();
      }}
      className={`relative z-10 flex items-center justify-center gap-1.5 font-semibold transition ${look} ${className}`}
    >
      <CartIcon className={variant === "bar" ? "size-4" : "size-3.5"} />
      {added ? "Added" : inCart ? `In cart (${inCart}) · Add 1` : "Add to cart"}
    </button>
  );
}

/** Quantity box and "Add to cart" for product pages. */
export function AddToCart({ v, product, className = "" }: { v: VariantId; product: CartProduct; className?: string }) {
  const [qty, setQty] = useState(1);
  const [added, flash] = useFlash(4000);
  const { items } = useCart();
  const inCart = items.find((i) => i.slug === product.slug)?.qty ?? 0;
  return (
    <div className={className}>
      <div className="flex gap-2">
        <QtyBox value={qty} onChange={setQty} label={`Quantity of ${product.name}`} />
        <button
          type="button"
          onClick={() => {
            cart.add(product, qty);
            flash();
          }}
          className={`${btn.primary} flex-1`}
        >
          <CartIcon /> Add to cart
        </button>
      </div>
      <p className="mt-2 min-h-5 text-sm text-slate-600" role="status">
        {added ? (
          <>
            Added {qty} to your cart.{" "}
            <Link href={vh(v, "/cart/")} className="font-semibold text-brand-red hover:underline">
              View cart &amp; request a quote →
            </Link>
          </>
        ) : inCart > 0 ? (
          <>
            {inCart} in your cart.{" "}
            <Link href={vh(v, "/cart/")} className="font-semibold text-brand-red hover:underline">
              Request a quote →
            </Link>
          </>
        ) : (
          "Add items to your cart, then request one quote for all of them."
        )}
      </p>
    </div>
  );
}

function QtyBox({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  const step = "grid size-full place-items-center text-lg text-slate-600 hover:bg-slate-100 disabled:opacity-30";
  return (
    <div className="grid h-12 w-32 shrink-0 grid-cols-3 items-center overflow-hidden rounded-lg border border-slate-300 bg-white">
      <button type="button" className={step} onClick={() => onChange(clampQty(value - 1))} disabled={value <= 1} aria-label="One less">
        −
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={MAX_QTY}
        value={value}
        onChange={(e) => onChange(clampQty(Number(e.target.value)))}
        aria-label={label}
        className="h-full w-full appearance-none bg-transparent text-center font-semibold text-slate-900 [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button type="button" className={step} onClick={() => onChange(clampQty(value + 1))} aria-label="One more">
        +
      </button>
    </div>
  );
}

type Contact = { name: string; company: string; email: string; phone: string; city: string; industry: string; rooms: string; notes: string };

/** The cart as lines of a quote request. Item numbers are for sales; shoppers don't see them on the site. */
export function cartLines(items: CartItem[]) {
  return [`Items (${items.length}):`, ...items.map((i, n) => `${n + 1}. ${i.name}  x ${i.qty}  (item # ${i.sku})`)];
}

function requestText(items: CartItem[], c: Contact) {
  const lines = [
    "Quote request from the Transworld website",
    "",
    `Name: ${c.name}`,
    `Property / company: ${c.company}`,
    `Email: ${c.email}`,
  ];
  if (c.phone.trim()) lines.push(`Phone: ${c.phone.trim()}`);
  if (c.city.trim()) lines.push(`City: ${c.city.trim()}`);
  if (c.industry) lines.push(`Industry: ${c.industry}`);
  if (c.rooms.trim()) lines.push(`Rooms / units: ${c.rooms.trim()}`);
  lines.push("", ...cartLines(items));
  if (c.notes.trim()) lines.push("", "Notes:", c.notes.trim());
  return lines.join("\n");
}

/** The cart page: the list, quantities, and the quote request form. */
export function CartPage({ v }: { v: VariantId }) {
  const { items, count } = useCart();
  const [contact, setContact] = useState<Contact>({ name: "", company: "", email: "", phone: "", city: "", industry: "", rooms: "", notes: "" });
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const set = (k: keyof Contact) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setContact((c) => ({ ...c, [k]: e.target.value }));

  const body = requestText(items, contact);
  const subject = `Quote request - ${contact.company || contact.name || "website"}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(body);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-6">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-navy-50 text-navy-900">
          <CartIcon className="size-7" />
        </span>
        <h1 className={`mt-4 ${text.h2}`}>Your cart is empty</h1>
        <p className="mt-2 text-slate-600">Add products to your cart, then send us one quote request for everything.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={vh(v, "/c/")} className={btn.primary}>Browse products</Link>
          <a href={site.phoneHref} className={btn.secondary}><PhoneIcon /> Call {site.phone}</a>
        </div>
      </div>
    );
  }

  const field = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-2 focus:outline-sky-400";
  const lbl = "block text-sm font-medium text-slate-700";

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">Your cart</h1>
        <p className="text-sm text-slate-500">
          {plural(items.length, "product")} · {plural(count, "unit")}
        </p>
      </div>

      <div className="mt-5 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <ul className="divide-y divide-slate-200">
            {items.map((i) => (
              <li key={i.slug} className="flex items-center gap-3 p-3 sm:gap-4">
                <Link href={productHref(v, i.slug)} className="size-16 shrink-0 rounded-lg bg-white p-1 ring-1 ring-slate-100">
                  <ProductImage product={i} className="size-full" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={productHref(v, i.slug)} className="line-clamp-2 text-sm font-medium text-slate-900 hover:text-navy-700">
                    {i.name}
                  </Link>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-3">
                  <div className="scale-90 sm:scale-100">
                    <QtyBox value={i.qty} onChange={(n) => cart.setQty(i.slug, n)} label={`Quantity of ${i.name}`} />
                  </div>
                  <button
                    type="button"
                    onClick={() => cart.remove(i.slug)}
                    className="rounded-md px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-brand-red"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 text-sm">
            <Link href={vh(v, "/c/")} className="font-semibold text-navy-900 hover:text-brand-red">← Keep shopping</Link>
            <button type="button" onClick={() => cart.clear()} className="font-semibold text-slate-500 hover:text-brand-red">
              Empty cart
            </button>
          </div>
        </div>

        <aside className="rounded-xl border border-slate-200 bg-white p-5 lg:sticky lg:top-28">
          <h2 className="text-lg font-bold text-navy-900">Request a quote</h2>
          {sent ? (
            <div className="mt-3 space-y-3 text-sm text-slate-700" role="status">
              <p>
                Your email app should now be open with your request filled in.{" "}
                <strong>Press Send there to finish.</strong>
              </p>
              <p>No email app? Copy the request and paste it into an email{site.email ? <> to <a className="font-semibold text-navy-900 underline" href={`mailto:${site.email}`}>{site.email}</a></> : ""}, or call us.</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={copy} className={`${btn.secondary} py-2 text-sm`}>{copied ? "Copied" : "Copy request"}</button>
                <a href={site.phoneHref} className={`${btn.secondary} py-2 text-sm`}><PhoneIcon /> {site.phone}</a>
              </div>
              <button type="button" onClick={() => setSent(false)} className="text-sm font-semibold text-brand-red hover:underline">
                ← Edit request
              </button>
            </div>
          ) : (
            <form
              className="mt-3 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                const to = site.email ? encodeURIComponent(site.email) : "";
                window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                setSent(true);
              }}
            >
              <p className="text-sm text-slate-600">Send this list to our sales team for trade pricing and stock.</p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <label className={lbl}>Your name *<input required autoComplete="name" value={contact.name} onChange={set("name")} className={field} /></label>
                <label className={lbl}>Property / company *<input required autoComplete="organization" value={contact.company} onChange={set("company")} className={field} /></label>
                <label className={lbl}>Email *<input required type="email" autoComplete="email" value={contact.email} onChange={set("email")} className={field} /></label>
                <label className={lbl}>Phone<input type="tel" autoComplete="tel" value={contact.phone} onChange={set("phone")} className={field} /></label>
              </div>
              <label className={lbl}>City<input autoComplete="address-level2" value={contact.city} onChange={set("city")} className={field} /></label>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <label className={lbl}>
                  Industry
                  <select value={contact.industry} onChange={set("industry")} className={field}>
                    <option value="">Choose…</option>
                    {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
                  </select>
                </label>
                <label className={lbl}>Rooms / units<input inputMode="numeric" value={contact.rooms} onChange={set("rooms")} placeholder="e.g. 120" className={field} /></label>
              </div>
              <label className={lbl}>Notes<textarea rows={3} value={contact.notes} onChange={set("notes")} placeholder="Delivery date, sizes, colours…" className={field} /></label>
              <button type="submit" className={`${btn.primary} w-full`}>Request a quote</button>
              <p className="text-xs leading-relaxed text-slate-500">
                Opens your email app with the request ready to send. Nothing you type here is stored on this website.
              </p>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}
