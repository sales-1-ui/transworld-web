"use client";

import { useEffect, useId, useRef, useState } from "react";
import { old, oldPages, site } from "@/lib/site";
import { UserIcon } from "@/components/shared";

/**
 * The Login box in the top bar.
 *
 * It's a plain form that sends the Login ID and password straight from the
 * customer's browser to the current site's own login page, with the same
 * fields that page's own form sends (listed in scripts/old-forms.mjs). No
 * script here reads, keeps or forwards them: the browser posts the form and
 * the customer lands on the current site, logged in, where their prices show.
 *
 * Without JavaScript, "Login" is a link to the current site's login page.
 * Any link marked data-open-login (e.g. "Log in to see your prices") opens
 * this box instead of leaving the page.
 */
export function LoginBox() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLAnchorElement>(null);
  const first = useRef<HTMLInputElement>(null);
  const id = useId();

  // "Log in to see your prices" links elsewhere on the page open this box.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[data-open-login]");
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      setOpen(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // While open: cursor in the Login ID box; Escape or a click outside closes it.
  useEffect(() => {
    if (!open) return;
    first.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const input =
    "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-navy-900 outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-100 sm:text-sm";
  return (
    <div ref={box} className="relative">
      <a
        ref={trigger}
        href={old(oldPages.login)}
        role="button"
        aria-expanded={open}
        aria-controls={`${id}-box`}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          setOpen((o) => !o);
        }}
        onKeyDown={(e) => {
          if (e.key !== " ") return;
          e.preventDefault();
          setOpen((o) => !o);
        }}
        className="flex items-center gap-1.5 font-semibold text-white hover:underline"
      >
        <UserIcon className="size-3.5" /> Login
      </a>
      <div
        id={`${id}-box`}
        role="dialog"
        aria-labelledby={`${id}-title`}
        hidden={!open}
        className="absolute right-0 top-full z-50 mt-2.5 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-slate-200 bg-white p-4 text-left text-sm text-slate-600 shadow-xl"
      >
        <p id={`${id}-title`} className="text-base font-bold text-navy-900">Customer login</p>
        <p className="mt-0.5 text-xs">Log in to see your prices.</p>
        <form method="post" action={old(oldPages.login)} className="mt-3 space-y-3">
          <input type="hidden" name="processLogin" defaultValue="1" />
          <div>
            <label htmlFor={`${id}-login`} className="block text-xs font-semibold text-slate-700">Login ID</label>
            <input
              ref={first}
              id={`${id}-login`}
              name="login"
              type="text"
              required
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              className={input}
            />
          </div>
          <div>
            <label htmlFor={`${id}-password`} className="block text-xs font-semibold text-slate-700">Password</label>
            <input id={`${id}-password`} name="Password" type="password" required autoComplete="current-password" className={input} />
          </div>
          <input type="hidden" name="formSubmit" defaultValue="" />
          <button type="submit" className="w-full rounded-lg bg-brand-red px-4 py-2.5 font-semibold text-white transition hover:bg-brand-red-dark">
            Log in
          </button>
        </form>
        <p className="mt-3 text-xs">
          New customer or can&apos;t log in? Call{" "}
          <a href={site.phoneHref} className="whitespace-nowrap font-semibold text-navy-900 hover:underline">{site.phone}</a>.
        </p>
      </div>
    </div>
  );
}
