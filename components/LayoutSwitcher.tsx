"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { variants } from "@/lib/site";

/** Prototype-only bar for flipping between the three layouts on the same page. */
function Bar({ query = "" }: { query?: string }) {
  const pathname = usePathname();
  const [, current, ...rest] = pathname.split("/");
  const tail = rest.length ? `/${rest.join("/")}` : "/";
  return (
    <div className="relative z-50 bg-neutral-900 font-sans text-xs text-neutral-300">
      <div className="mx-auto flex max-w-7xl items-center gap-3 overflow-x-auto px-4 py-1.5 whitespace-nowrap">
        <Link href="/" className="hover:text-white">← All layouts</Link>
        <span className="text-neutral-600">|</span>
        <span>Layout:</span>
        {variants.map((v) => (
          <Link
            key={v.id}
            href={`/${v.id}${tail}${query}`}
            className={`rounded-full px-2.5 py-0.5 ${v.id === current ? "bg-white font-semibold text-neutral-900" : "hover:bg-white/10 hover:text-white"}`}
          >
            {v.name}
          </Link>
        ))}
      </div>
    </div>
  );
}

// Product and search pages carry ?p= / ?q=; keep it so the same product shows in the other layout.
function WithQuery() {
  const q = useSearchParams().toString();
  return <Bar query={q ? `?${q}` : ""} />;
}

export function LayoutSwitcher() {
  return (
    <Suspense fallback={<Bar />}>
      <WithQuery />
    </Suspense>
  );
}
