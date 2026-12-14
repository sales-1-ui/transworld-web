import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllCategories, getCategory } from "@/lib/catalog";
import { CategoryView } from "@/components/variants/app-shop";

// One page per category, built ahead of time: the static host can't render on request.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllCategories().map((c) => ({ slug: c.path }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[...slug]">): Promise<Metadata> {
  const cat = getCategory((await params).slug);
  return {
    // "Flat – Sheets": a bottom-level name can be short, so the group above it goes with it.
    title: cat ? (cat.parent ? `${cat.name} – ${cat.parent.name}` : cat.name) : "Category",
    // Search engines keep using the current site's category pages; see README "Search engines".
    robots: { index: false, follow: true },
  };
}

export default async function CategoryRoute({ params }: PageProps<"/shop/[...slug]">) {
  const cat = getCategory((await params).slug);
  if (!cat) notFound();
  return <CategoryView cat={cat} />;
}
