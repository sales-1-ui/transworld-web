import type { Metadata } from "next";
import { Suspense } from "react";
import { getClientData } from "@/lib/catalog";
import { SearchLoading, SearchPage } from "@/components/SearchPage";

// Search results run in the browser (components/SearchPage.tsx): a static
// host has no server. Results pages aren't for search engines.
export const metadata: Metadata = {
  title: "Search",
  robots: { index: false, follow: true },
};

export default function SearchRoute() {
  return (
    <Suspense fallback={<SearchLoading />}>
      <SearchPage version={getClientData().version} />
    </Suspense>
  );
}
