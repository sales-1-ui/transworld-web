import type { Metadata } from "next";
import { CategoryIndex } from "@/components/variants/app-shop";

// Search engines keep using the current site's category pages (the ones they
// already list), so these aren't indexed; see README "Search engines".
export const metadata: Metadata = {
  title: "All Categories",
  robots: { index: false, follow: true },
};

export default function ShopIndex() {
  return <CategoryIndex />;
}
