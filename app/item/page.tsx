import type { Metadata } from "next";
import { Suspense } from "react";
import { getClientData } from "@/lib/catalog";
import { ItemLoading, ItemPage } from "@/components/ItemPage";

// One page for every product: it shows the product named in ?p= (see
// components/ItemPage.tsx). Search engines keep using the current site's
// product pages, so this one isn't indexed.
export const metadata: Metadata = {
  title: "Product",
  robots: { index: false, follow: true },
};

export default function ItemRoute() {
  return (
    <Suspense fallback={<ItemLoading />}>
      <ItemPage version={getClientData().version} />
    </Suspense>
  );
}
