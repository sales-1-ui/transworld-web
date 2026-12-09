"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { NavNode } from "@/lib/catalog";
import { plural } from "@/lib/format";

type Theme = {
  button: string;
  panel: string;
  heading: string;
  row: string;
  muted: string;
  accent: string;
};

/** Slide-in category menu for phones. Drill down one level at a time. */
export function MobileMenu({
  tree,
  prefix,
  theme,
  extraLinks = [],
  label = "Menu",
}: {
  tree: NavNode[];
  prefix: string;
  theme: Theme;
  extraLinks?: { name: string; href: string }[];
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [stack, setStack] = useState<NavNode[]>([]);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
    setStack([]);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const current = stack[stack.length - 1];
  const items = current ? current.children : tree;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={theme.button}
        aria-label="Open menu"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-5" aria-hidden>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
        <span>{label}</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <div className={`relative flex h-full w-[86%] max-w-sm flex-col overflow-y-auto ${theme.panel}`}>
            <div className="flex items-center justify-between px-5 py-4">
              {current ? (
                <button
                  type="button"
                  onClick={() => setStack(stack.slice(0, -1))}
                  className={`flex items-center gap-1 text-sm font-medium ${theme.accent}`}
                >
                  <span aria-hidden>←</span> Back
                </button>
              ) : (
                <span className={theme.heading}>Shop by category</span>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="rounded-full p-2 text-2xl leading-none opacity-70 hover:opacity-100"
              >
                ×
              </button>
            </div>

            {current && (
              <div className="px-5 pb-2">
                <p className={theme.heading}>{current.name}</p>
                <Link href={prefix + current.href} className={`mt-1 inline-block text-sm font-medium ${theme.accent}`}>
                  See all {plural(current.count, "product")} →
                </Link>
              </div>
            )}

            <ul className="flex-1 px-2 pb-4">
              {items.map((n) => (
                <li key={n.href}>
                  {n.children.length ? (
                    <button
                      type="button"
                      onClick={() => setStack([...stack, n])}
                      className={`flex w-full items-center justify-between px-3 py-3 text-left ${theme.row}`}
                    >
                      <span>{n.name}</span>
                      <span className={`text-sm ${theme.muted}`}>›</span>
                    </button>
                  ) : (
                    <Link href={prefix + n.href} className={`flex items-center justify-between px-3 py-3 ${theme.row}`}>
                      <span>{n.name}</span>
                      <span className={`text-xs ${theme.muted}`}>{n.count}</span>
                    </Link>
                  )}
                </li>
              ))}
            </ul>

            {!current && extraLinks.length > 0 && (
              <ul className="border-t border-black/10 px-2 py-3">
                {extraLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={`block px-3 py-2.5 ${theme.row}`}>
                      {l.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </>
  );
}
