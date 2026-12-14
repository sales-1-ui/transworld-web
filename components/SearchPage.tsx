"use client";

// The search results page (/search/?q=...). A static host has no server, so
// the search runs in the browser on search.json (lib/catalog-client.ts), with
// the same spelling help as the suggestions under the search box. Account
// customers can open the same search on the current site to see their prices.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { old, oldPages, site } from "@/lib/site";
import { loadCatalog, matchingCategories, type CatLink, type Loaded } from "@/lib/catalog-client";
import { ArrowIcon } from "@/components/shared";
import { Chips, Grid, QuoteHelp, plural, wrap } from "@/components/variants/app-views";

const TITLE = "Transworld Imports / Hospitality";
/** The most results shown; more than this and the search should be narrowed. */
const MAX = 240;

type State = { status: "loading" } | { status: "error" } | { status: "ok"; data: Loaded };

/** Grey boxes where the results will be. */
function ResultsLoading() {
  return (
    <div aria-busy="true">
      <div className="mt-6 h-7 w-64 animate-pulse rounded bg-slate-200" />
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="aspect-[3/4] animate-pulse rounded-xl bg-slate-100" />
        ))}
      </div>
    </div>
  );
}

/** Shown while the page itself loads. */
export function SearchLoading() {
  return (
    <div className={`${wrap} pb-10 pt-4 lg:pt-6`}>
      <div className="h-4 w-16 animate-pulse rounded bg-slate-100" />
      <ResultsLoading />
    </div>
  );
}

function OnOldSite({ q }: { q: string }) {
  return (
    <a href={old(oldPages.search(q))} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-red hover:underline">
      Have an account? See your prices <ArrowIcon className="size-3.5" />
    </a>
  );
}

function Results({ q, data }: { q: string; data: Loaded }) {
  const top = [...data.cats.values()].filter((c) => !c.key.includes("/")).sort((a, b) => a.name.localeCompare(b.name));
  if (!q)
    return (
      <div className="mt-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">Search our catalogue</h1>
        <p className="mt-1 text-slate-600">Type a product name, a brand or an item number in the search box above, or browse a category:</p>
        <div className="mt-4">
          <Chips items={top} label="Categories" />
        </div>
      </div>
    );

  const { results, approx, corrected } = data.search(q, MAX);
  const cats: CatLink[] = matchingCategories(data, corrected ?? q, 8);
  return (
    <>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">
            {results.length ? (
              <>
                {results.length >= MAX ? `${MAX}+ results` : plural(results.length, "result")} for &ldquo;{q}&rdquo;
              </>
            ) : (
              <>No results for &ldquo;{q}&rdquo;</>
            )}
          </h1>
          {corrected && (
            <p className="mt-1 text-sm text-slate-600">
              Showing results for <b className="text-navy-900">{corrected}</b>.
            </p>
          )}
          {approx && <p className="mt-1 text-sm text-slate-600">Nothing matched every word, so these are the closest matches.</p>}
          {results.length >= MAX && <p className="mt-1 text-sm text-slate-600">Showing the first {MAX}. Add a word to narrow it down.</p>}
        </div>
        {results.length > 0 && <OnOldSite q={q} />}
      </div>

      {cats.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Matching categories</p>
          <Chips items={cats} label="Matching categories" />
        </div>
      )}

      <div className="mt-6">
        {results.length > 0 ? (
          <Grid products={results} />
        ) : (
          <div className="max-w-xl text-slate-700">
            <p>Try a shorter word or a different spelling, or browse a category:</p>
            <div className="mt-4">
              <Chips items={top} label="Categories" />
            </div>
            <p className="mt-6">
              Still can&apos;t find it? Call us at{" "}
              <a href={site.phoneHref} className="whitespace-nowrap font-semibold text-brand-red hover:underline">{site.phone}</a>{" "}
              or try{" "}
              <a href={old(oldPages.search(q))} className="font-semibold text-brand-red hover:underline">the same search on our ordering site</a>.
            </p>
          </div>
        )}
      </div>
    </>
  );
}

export function SearchPage({ version }: { version: string }) {
  const q = (useSearchParams().get("q") ?? "").trim().slice(0, 100);
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let live = true;
    loadCatalog(version).then((data) => live && setState(data ? { status: "ok", data } : { status: "error" }));
    return () => {
      live = false;
    };
  }, [version]);

  useEffect(() => {
    document.title = `${q ? `“${q}”` : "Search"} | ${TITLE}`;
  }, [q]);

  return (
    <div className={`${wrap} pb-10 pt-4 lg:pt-6`}>
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
        <Link href="/" className="hover:text-brand-red hover:underline">Home</Link>
      </nav>
      {state.status === "loading" && <ResultsLoading />}
      {state.status === "error" && (
        <div className="mt-8 max-w-xl">
          <h1 className="text-2xl font-bold text-navy-900">Couldn&apos;t load the search</h1>
          <p className="mt-2 text-slate-600">
            Check your connection and refresh the page, or call {site.phone}.{" "}
            {q && (
              <a href={old(oldPages.search(q))} className="font-semibold text-brand-red hover:underline">Search our ordering site instead</a>
            )}
          </p>
        </div>
      )}
      {state.status === "ok" && <Results q={q} data={state.data} />}
      <QuoteHelp />
    </div>
  );
}
