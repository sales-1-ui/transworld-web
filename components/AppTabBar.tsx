"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";
import { CartButton } from "@/components/cart";
import { GridIcon, HomeIcon, PhoneIcon, SearchIcon, vh } from "@/components/shared";

const V = "app" as const;

/** Which tab the current page belongs to, from its path (/app/<section>/...). */
function tabFor(pathname: string) {
  const section = pathname.split("/").filter(Boolean)[1] ?? "";
  if (section === "") return "Home";
  // A product page is reached by browsing, so it lights up Categories.
  if (section === "c" || section === "product") return "Categories";
  if (section === "search") return "Search";
  if (section === "cart") return "Cart";
  return null; // About, industries, packages, clearance: not in the bar.
}

/** The App layout's bottom tab bar on phones, with the current page's tab lit up. */
export function AppTabBar() {
  const active = tabFor(usePathname());
  const tab = (on: boolean) =>
    `flex flex-col items-center gap-1 py-2 transition-colors ${on ? "text-navy-900" : "hover:text-navy-900"}`;
  // The pill behind the icon is what marks the current tab.
  const pill = (on: boolean) => `grid h-7 w-14 place-items-center rounded-full transition-colors ${on ? "bg-navy-100" : ""}`;
  return (
    <nav aria-label="Quick links" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid grid-cols-5 text-[11px] font-semibold text-slate-600">
        {[
          { name: "Home", href: vh(V, "/"), icon: <HomeIcon /> },
          { name: "Categories", href: vh(V, "/c"), icon: <GridIcon /> },
          { name: "Search", href: vh(V, "/search"), icon: <SearchIcon /> },
        ].map((t) => (
          <li key={t.name}>
            <Link href={t.href} aria-current={active === t.name ? "page" : undefined} className={tab(active === t.name)}>
              <span className={pill(active === t.name)}>{t.icon}</span>
              <span className={active === t.name ? "font-bold" : ""}>{t.name}</span>
            </Link>
          </li>
        ))}
        <li>
          <CartButton
            v={V}
            current={active === "Cart"}
            className={`w-full flex-col !gap-1 py-2 transition-colors ${active === "Cart" ? "text-navy-900" : "hover:text-navy-900"}`}
            iconClass={pill(active === "Cart")}
            labelClass={active === "Cart" ? "font-bold" : ""}
          />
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
