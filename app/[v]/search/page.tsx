import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTopCategories } from "@/lib/catalog";
import { isVariant } from "@/lib/site";
import { PageLoading, SearchPageClient } from "@/components/CatalogClient";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage({ params }: PageProps<"/[v]/search">) {
  const { v } = await params;
  if (!isVariant(v)) notFound();
  const tops = getTopCategories().map(({ name, href, count, image }) => ({ name, href, count, image }));
  return (
    <Suspense fallback={<PageLoading />}>
      <SearchPageClient v={v} tops={tops} />
    </Suspense>
  );
}
