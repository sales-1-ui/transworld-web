"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { old, oldPages, shopHref, site } from "@/lib/site";
import { BasketIcon, GridIcon, HomeIcon, PhoneIcon, SearchIcon } from "@/components/shared";
import { BasketCount } from "@/components/AddToQuote";

/** Scrolls to the search box under the header and puts the cursor in it. */
function focusSearch() {
  const box = document.getElementById("q-mobile") as HTMLInputElement | null;
  if (!box) return;
  window.scrollTo({ top: 0, behavior: "smooth" });
  box.focus({ preventScroll: true });
}

/**
 * The bottom tab bar on phones. Home and Categories are this site's pages and
 * light up while you're on them; the Quote Basket is the current site's.
 */
export function AppTabBar() {
  const path = usePathname();
  const onHome = path === "/";
  const onShop = path.startsWith("/shop");
  const onSearch = path.startsWith("/search");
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
          <Link href={shopHref("")} aria-current={onShop ? "page" : undefined} className={`${tab} ${onShop ? "text-navy-900" : ""}`}>
            <span className={`${icon} ${onShop ? "bg-navy-100" : ""}`}><GridIcon /></span>
            <span className={onShop ? "font-bold" : ""}>Categories</span>
          </Link>
        </li>
        <li>
          <button type="button" onClick={focusSearch} className={`${tab} ${onSearch ? "text-navy-900" : ""}`}>
            <span className={`${icon} ${onSearch ? "bg-navy-100" : ""}`}><SearchIcon /></span>
            <span className={onSearch ? "font-bold" : ""}>Search</span>
          </button>
        </li>
        <li>
          <a href={old(oldPages.quoteBasket)} className={tab}>
            <span className={`${icon} relative`}>
              <BasketIcon />
              <BasketCount className="absolute right-2 -top-1" />
            </span>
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
