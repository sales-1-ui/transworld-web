import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { isVariant } from "@/lib/site";
import { PageLoading, ProductPageClient } from "@/components/CatalogClient";

export const metadata: Metadata = { title: "Product" };

// One page per layout; it shows the product named in ?p= (see CatalogClient).
export default async function ProductPage({ params }: PageProps<"/[v]/product">) {
  const { v } = await params;
  if (!isVariant(v)) notFound();
  return (
    <Suspense fallback={<PageLoading />}>
      <ProductPageClient v={v} />
    </Suspense>
  );
}
