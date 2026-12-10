"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { old, oldPages, site } from "@/lib/site";
import { BasketIcon, GridIcon, HomeIcon, PhoneIcon, SearchIcon } from "@/components/shared";

/** Scrolls to the search box under the header and puts the cursor in it. */
function focusSearch() {
  const box = document.getElementById("q-mobile") as HTMLInputElement | null;
  if (!box) return;
  window.scrollTo({ top: 0, behavior: "smooth" });
  box.focus({ preventScroll: true });
}

/**
 * The bottom tab bar on phones. Home is this site; Categories and the Quote
 * Basket open the current site's own pages. Home lights up on the home page.
 */
export function AppTabBar() {
  const onHome = usePathname() === "/";
  const tab = "flex w-full flex-col items-center gap-1 py-2 transition-colors hover:text-navy-900";
  const icon = "grid h-7 w-14 place-items-center rounded-full transition-colors";
  return (
    <nav aria-label="Quick links" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid grid-cols-5 text-[11px] font-semibold text-slate-600">
        <li>
          <Link href="/" aria-current={onHome ? "page" : undefined} className={`${tab} ${onHome ? "text-navy-900" : ""}`}>
            <span className={`${icon} ${onHome ? "bg-navy-100" : ""}`}><HomeIcon /></span>
            <span className={onHome ? "font-bold" : ""}>Home</span>
          </Link>
        </li>
        <li>
          <a href={old(oldPages.categories)} className={tab}>
            <span className={icon}><GridIcon /></span>
            Categories
          </a>
        </li>
        <li>
          <button type="button" onClick={focusSearch} className={tab}>
            <span className={icon}><SearchIcon /></span>
            Search
          </button>
        </li>
        <li>
          <a href={old(oldPages.quoteBasket)} className={tab}>
            <span className={icon}><BasketIcon /></span>
            Quote
          </a>
        </li>
        <li>
          <a href={site.phoneHref} className="flex flex-col items-center gap-1 py-2 text-brand-red">
            <span className="grid h-7 w-14 place-items-center"><PhoneIcon className="size-5" /></span>
            Call
          </a>
        </li>
      </ul>
    </nav>
  );
}
