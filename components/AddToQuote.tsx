"use client";

import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { old, oldPages, onOldSiteAddress } from "@/lib/site";
import { BasketIcon } from "@/components/shared";

/*
 * "Add to Quote" on product cards and product pages.
 *
 * The button is the current site's own "Request Quote" form: it sends the
 * product number to the current site's Quote Basket (scripts/old-forms.mjs,
 * ADD_TO_BASKET). Without JavaScript, and on previews at another address
 * (GitHub Pages), that's all it does: the visitor lands on the Quote Basket.
 *
 * Once this site shares the current site's address (www.transworldimports.com),
 * it adds the item without leaving the page instead, exactly as the current
 * site's own Request Quote buttons do: the same fields to the same address
 * (ADD_IN_BACKGROUND), with the visitor's own session, so the item is in the
 * same Quote Basket. The answer is the number of items now in the basket, or
 * -1 if it was already there. Any other answer, or no answer, and the button
 * falls back to the plain form, so nobody is ever stuck.
 *
 * Nothing is kept in the browser: the count shows only after an add, and
 * comes from the current site.
 */

type Note = { seq: number; name: string; already: boolean };
type Basket = { count: number | null; note: Note | null };

let basket: Basket = { count: null, note: null };
const listeners = new Set<() => void>();
const EMPTY: Basket = { count: null, note: null };

function update(next: Partial<Basket>) {
  basket = { ...basket, ...next };
  listeners.forEach((l) => l());
}

function useBasket() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => basket,
    () => EMPTY,
  );
}

/**
 * Adds one item to the current site's Quote Basket without leaving the page.
 * Returns the new number of items, "already" if it was in the basket, or null
 * for anything else (the caller then sends the plain form).
 */
async function addInBackground(productsID: string): Promise<number | "already" | null> {
  try {
    const res = await fetch(old(oldPages.addInBackground), {
      method: "POST",
      credentials: "same-origin",
      // What the current site's own script sends (its jQuery adds this header too).
      headers: { "X-Requested-With": "XMLHttpRequest" },
      body: new URLSearchParams({ choose_country: "cad", currencyRate: "1", quantity: "1", addProduct: "1", productsID }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok || res.redirected) return null;
    const answer = (await res.text()).trim();
    if (!/^-?\d+$/.test(answer)) return null;
    const n = Number(answer);
    if (n >= 1) return n;
    if (n === -1) return "already";
    return null;
  } catch {
    return null;
  }
}

const sizes = {
  card: {
    form: "mt-2",
    button:
      "flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-2 py-2 text-sm font-semibold transition focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
    idle: "border-brand-red/30 bg-white text-brand-red hover:border-brand-red hover:bg-red-50",
    done: "border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-400",
    // No room for the icon on the narrowest phones.
    icon: "size-4 shrink-0 max-[359px]:hidden",
  },
  page: {
    form: "",
    button:
      "inline-flex w-full items-center justify-center gap-2 rounded-lg border px-6 py-3.5 text-base font-semibold transition focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:w-auto",
    idle: "border-brand-red bg-brand-red text-white hover:bg-brand-red-dark",
    done: "border-emerald-300 bg-emerald-50 text-emerald-800 hover:border-emerald-500",
    icon: "size-5 shrink-0",
  },
};

const labels = {
  card: { idle: "Add to Quote", busy: "Adding…", added: "Added", already: "Added" },
  page: { idle: "Add to Quote Basket", busy: "Adding…", added: "Added · View Quote Basket", already: "Already added · View Quote Basket" },
};

/** On cards, every button needs the product's name for screen readers. */
function cardLabel(state: keyof (typeof labels)["card"], name: string) {
  if (state === "idle") return `Add ${name} to your Quote Basket`;
  if (state === "busy") return `Adding ${name} to your Quote Basket`;
  return `${name} is in your Quote Basket. Open the Quote Basket`;
}

function Check({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden className={className}>
      <path fillRule="evenodd" d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z" clipRule="evenodd" />
    </svg>
  );
}

export function AddToQuote({ id, name, size = "card" }: { id: string; name: string; size?: "card" | "page" }) {
  const [state, setState] = useState<"idle" | "busy" | "added" | "already">("idle");
  const s = sizes[size];
  const done = state === "added" || state === "already";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    // Previews at another address: the plain form takes the visitor to the Quote Basket.
    if (!onOldSiteAddress()) return;
    e.preventDefault();
    if (state === "busy") return;
    // Already added: the button now opens the Quote Basket, like the current site's "Added to Quote".
    if (done) {
      window.location.assign(old(oldPages.quoteBasket));
      return;
    }
    const form = e.currentTarget;
    setState("busy");
    const result = await addInBackground(id);
    if (result === null) {
      // Not the answer we know: send the plain form, which adds it and opens the Quote Basket.
      form.submit();
      return;
    }
    setState(result === "already" ? "already" : "added");
    update({
      count: result === "already" ? basket.count : result,
      note: { seq: (basket.note?.seq ?? 0) + 1, name, already: result === "already" },
    });
  }

  return (
    <form method="post" action={old(oldPages.quoteBasket)} onSubmit={onSubmit} className={s.form}>
      <input type="hidden" name="productsID" defaultValue={id} />
      <input type="hidden" name="addProduct" defaultValue="1" />
      <input type="hidden" name="quantity" defaultValue="1" />
      <button
        type="submit"
        aria-busy={state === "busy" || undefined}
        aria-label={size === "card" ? cardLabel(state, name) : undefined}
        className={`${s.button} ${done ? s.done : s.idle} ${state === "busy" ? "cursor-wait opacity-70" : ""}`}
      >
        {done ? <Check className={s.icon} /> : <BasketIcon className={s.icon} />}
        {labels[size][state]}
      </button>
    </form>
  );
}

/** The number of items in the Quote Basket, next to its link, once something has been added on this visit. */
export function BasketCount({ className = "" }: { className?: string }) {
  const { count } = useBasket();
  if (count === null) return null;
  return (
    <span className={`grid min-w-5 place-items-center rounded-full bg-brand-red px-1.5 text-[11px] font-bold leading-5 text-white ${className}`}>
      {count}
      <span className="sr-only"> {count === 1 ? "item" : "items"}</span>
    </span>
  );
}

/**
 * A short message after each add, with a link to the Quote Basket. It's a
 * live region, so screen readers read it out too. Shown once in the page shell.
 */
export function BasketNote() {
  const { count, note } = useBasket();
  // The last message closed (by its × or after 6 seconds); a new add opens a new one.
  const [closed, setClosed] = useState(0);

  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setClosed(note.seq), 6000);
    return () => clearTimeout(t);
  }, [note]);

  const open = note !== null && closed !== note.seq;
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-4 md:bottom-6"
    >
      {open && (
        <div className="pointer-events-auto flex max-w-md items-start gap-3 rounded-xl bg-navy-950 px-4 py-3 text-sm text-white shadow-xl">
          <Check className="mt-0.5 size-5 shrink-0 text-emerald-400" />
          <p className="min-w-0">
            <span className="line-clamp-2">
              {note.already ? "Already in your Quote Basket: " : "Added to your Quote Basket: "}
              <span className="font-semibold">{note.name}</span>
            </span>
            <a href={old(oldPages.quoteBasket)} className="mt-1 inline-block font-semibold text-sky-300 underline-offset-2 hover:underline">
              View Quote Basket{count !== null && ` (${count} ${count === 1 ? "item" : "items"})`}
            </a>
          </p>
          <button
            type="button"
            onClick={() => note && setClosed(note.seq)}
            className="-mr-1 grid size-6 shrink-0 place-items-center rounded text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
