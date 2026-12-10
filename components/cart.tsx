"use client";

// The quote cart. It lives only in the visitor's own browser (localStorage) and
// holds product details only: no names, emails or prices. "Request a quote"
// opens the visitor's email app with the list filled in, so nothing is sent to
// or stored by this website, and nothing is written into Blue Link.
//
// Like the old site's "Request Quote", it is a list of products with no
// quantities: a product is either in the cart or not, and sales works out
// quantities with the customer.
import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { site } from "@/lib/site";
import { PhoneIcon, ProductImage } from "@/components/shared";
import { btn, text } from "@/components/styles";
import { plural } from "@/lib/format";
import { INDUSTRIES } from "@/lib/solutions";

export type CartItem = { slug: string; sku: string; name: string; image: string | null };
type CartProduct = CartItem;

const KEY = "transworld-quote-cart";
const CHANGED = "transworld-cart-changed";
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
    (i.image === null || (typeof i.image === "string" && i.image.startsWith("/products/")))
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
    // Keep only the fields we use (carts saved before quantities were removed had a qty).
    cached = Array.isArray(parsed) ? parsed.filter(isItem).map(({ slug, sku, name, image }) => ({ slug, sku, name, image })) : EMPTY;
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

export const cart = {
  /** Adds a product once; adding one that's already in the cart changes nothing. */
  add(p: CartProduct) {
    const items = read();
    if (items.some((i) => i.slug === p.slug)) return;
    write([...items, { slug: p.slug, sku: p.sku, name: p.name, image: p.image }]);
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
  return { items, count: items.length };
}

const productHref = (slug: string) => `/product/?p=${encodeURIComponent(slug)}`;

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
  className = "",
  label = "Cart",
  showLabel = true,
  labelClass = "",
  badgeClass = "bg-brand-red text-white",
  iconClass = "",
  current = false,
}: {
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
      href={"/cart/"}
      aria-current={current ? "page" : undefined}
      className={`relative inline-flex items-center gap-2 ${className}`}
      aria-label={`${label}, ${plural(count, "product")}`}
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
 * One-tap "Add to cart". Once the product is in the cart the button shows
 * "In cart" and does nothing more. "card": small, full width, at the bottom
 * of a product card. "bar": the red button in the App layout's phone action bar.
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
  const inCart = items.some((i) => i.slug === product.slug);
  const look =
    variant === "bar"
      ? `h-11 shrink-0 rounded-lg px-4 text-sm text-white ${inCart ? "bg-navy-900" : "bg-brand-red hover:bg-brand-red-dark"}`
      : `h-8 w-full rounded-lg border text-xs ${
          inCart ? "border-navy-900 bg-navy-900 text-white" : "border-slate-300 bg-white text-navy-900 hover:border-navy-900"
        }`;
  const icon = variant === "bar" ? "size-4" : "size-3.5";
  return (
    <button
      type="button"
      disabled={inCart}
      onClick={() => {
        cart.add(product);
        flash();
      }}
      className={`relative z-10 flex items-center justify-center gap-1.5 font-semibold transition disabled:cursor-default ${look} ${className}`}
    >
      {inCart ? <CheckIcon className={icon} /> : <CartIcon className={icon} />}
      {added ? "Added" : inCart ? "In cart" : "Add to cart"}
    </button>
  );
}

function CheckIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className={className} aria-hidden>
      <path d="m5 12 5 5 9-10" />
    </svg>
  );
}

/**
 * "Add to cart" for product pages. No quantity: once the product is in the
 * cart, the button turns into a link to the cart to request the quote.
 */
export function AddToCart({ product, className = "" }: { product: CartProduct; className?: string }) {
  const [added, flash] = useFlash(4000);
  const { items } = useCart();
  const inCart = items.some((i) => i.slug === product.slug);
  return (
    <div className={className}>
      {inCart ? (
        <Link
          href={"/cart/"}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-3 font-semibold text-white transition hover:bg-navy-800"
        >
          <CheckIcon /> In your cart · Request a quote
        </Link>
      ) : (
        <button
          type="button"
          onClick={() => {
            cart.add(product);
            flash();
          }}
          className={`${btn.primary} w-full`}
        >
          <CartIcon /> Add to cart
        </button>
      )}
      <p className="mt-2 min-h-5 text-sm text-slate-600" role="status">
        {added
          ? "Added to your cart. Add anything else you need, then request one quote for everything."
          : inCart
            ? "Already in your cart."
            : "Add items to your cart, then request one quote for all of them."}
      </p>
    </div>
  );
}

type Contact = { name: string; company: string; email: string; phone: string; city: string; industry: string; rooms: string; notes: string };

/** The cart as lines of a quote request. Item numbers are for sales; shoppers don't see them on the site. */
export function cartLines(items: CartItem[]) {
  return [`Items (${items.length}):`, ...items.map((i, n) => `${n + 1}. ${i.name}  (item # ${i.sku})`)];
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

/** The cart page: the list and the quote request form. */
export function CartPage() {
  const { items } = useCart();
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
          <Link href="/c/" className={btn.primary}>Browse products</Link>
          <a href={site.phoneHref} className={btn.secondary}><PhoneIcon /> Call {site.phone}</a>
        </div>
      </div>
    );
  }

  const field = "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] text-slate-900 focus:outline-2 focus:outline-sky-400";
  const lbl = "block text-sm font-semibold text-slate-700";

  // Wide screens: the request form is the big panel on the left; the cart is a
  // narrow column on the right, as tall as the form, whose list scrolls on its
  // own, so a long list never makes the page longer. Phones: a short list
  // first, then the form.
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">Request a quote</h1>
      <p className="mt-1 text-slate-600">Send your list to our sales team for trade pricing and stock.</p>

      <div className="mt-5 grid items-start gap-6 lg:items-stretch lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_400px]">
        <section aria-labelledby="quote-form-title" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
          <h2 id="quote-form-title" className="text-xl font-bold text-navy-900">Your details</h2>
          {sent ? (
            <div className="mt-4 space-y-3 text-slate-700" role="status">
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
              className="mt-4 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                const to = site.email ? encodeURIComponent(site.email) : "";
                window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                setSent(true);
              }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={lbl}>Your name *<input required autoComplete="name" value={contact.name} onChange={set("name")} className={field} /></label>
                <label className={lbl}>Property / company *<input required autoComplete="organization" value={contact.company} onChange={set("company")} className={field} /></label>
                <label className={lbl}>Email *<input required type="email" autoComplete="email" value={contact.email} onChange={set("email")} className={field} /></label>
                <label className={lbl}>Phone<input type="tel" autoComplete="tel" value={contact.phone} onChange={set("phone")} className={field} /></label>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <label className={lbl}>City<input autoComplete="address-level2" value={contact.city} onChange={set("city")} className={field} /></label>
                <label className={lbl}>
                  Industry
                  <select value={contact.industry} onChange={set("industry")} className={field}>
                    <option value="">Choose…</option>
                    {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
                  </select>
                </label>
                <label className={lbl}>Rooms / units<input inputMode="numeric" value={contact.rooms} onChange={set("rooms")} placeholder="e.g. 120" className={field} /></label>
              </div>
              <label className={lbl}>Notes<textarea rows={5} value={contact.notes} onChange={set("notes")} placeholder="Delivery date, sizes, colours…" className={field} /></label>
              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:gap-5">
                <button type="submit" className={`${btn.primary} w-full shrink-0 whitespace-nowrap sm:w-auto sm:px-10`}>Request a quote</button>
                <p className="text-xs leading-relaxed text-slate-500">
                  Opens your email app with the request ready to send. Nothing you type here is stored on this website.
                </p>
              </div>
            </form>
          )}
        </section>

        <aside aria-labelledby="cart-list-title" className="order-first flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white lg:order-none">
          <div className="flex items-baseline justify-between gap-2 border-b border-slate-200 px-4 py-3">
            <h2 id="cart-list-title" className="font-bold text-navy-900">Your cart</h2>
            <p className="text-sm text-slate-500">{plural(items.length, "product")}</p>
          </div>
          {/*
            Its own scroll. Phones: about four rows, the next one peeking out.
            Wide screens: the list fills the column down to the footer; it's
            positioned absolutely so a long list can't stretch the column
            (and the page) past the form.
          */}
          <div className="relative lg:min-h-64 lg:flex-1">
          <ul className="max-h-80 divide-y divide-slate-200 overflow-y-auto overscroll-contain lg:absolute lg:inset-0 lg:max-h-none">
            {items.map((i) => (
              <li key={i.slug} className="flex items-center gap-3 px-3 py-2.5">
                <Link href={productHref(i.slug)} className="size-12 shrink-0 rounded-lg bg-white p-1 ring-1 ring-slate-100">
                  <ProductImage product={i} className="size-full" />
                </Link>
                <Link href={productHref(i.slug)} className="line-clamp-2 min-w-0 flex-1 text-sm font-medium leading-snug text-slate-900 hover:text-navy-700">
                  {i.name}
                </Link>
                <button
                  type="button"
                  onClick={() => cart.remove(i.slug)}
                  aria-label={`Remove ${i.name}`}
                  className="shrink-0 rounded-md px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-brand-red"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 text-sm">
            <Link href="/c/" className="font-semibold text-navy-900 hover:text-brand-red">← Keep shopping</Link>
            <button type="button" onClick={() => cart.clear()} className="font-semibold text-slate-500 hover:text-brand-red">
              Empty cart
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
