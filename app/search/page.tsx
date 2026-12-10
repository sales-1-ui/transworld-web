import type { Metadata } from "next";
import { Suspense } from "react";
import { getTopCategories } from "@/lib/catalog";
import { PageLoading, SearchPageClient } from "@/components/CatalogClient";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage() {
  const tops = getTopCategories().map(({ name, href, count, image }) => ({ name, href, count, image }));
  return (
    <Suspense fallback={<PageLoading />}>
      <SearchPageClient tops={tops} />
    </Suspense>
  );
}
