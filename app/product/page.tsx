import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoading, ProductPageClient } from "@/components/CatalogClient";

export const metadata: Metadata = { title: "Product" };

// One page for every product; it shows the product named in ?p= (see CatalogClient).
export default function ProductPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ProductPageClient />
    </Suspense>
  );
}
