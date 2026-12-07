import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { searchProducts } from "@/lib/catalog";
import { isVariant } from "@/lib/site";
import { views } from "@/components/variants";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage({ params, searchParams }: PageProps<"/[v]/search">) {
  const { v } = await params;
  if (!isVariant(v)) notFound();
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw ?? "").trim().slice(0, 100);
  const { SearchView } = views[v];
  return <SearchView q={q} results={q ? searchProducts(q) : []} />;
}
