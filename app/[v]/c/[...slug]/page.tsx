import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllCategories, getCategory } from "@/lib/catalog";
import { isVariant } from "@/lib/site";
import { views } from "@/components/variants";

// Every category is built ahead of time: the static host can't render on request.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllCategories().map((c) => ({ slug: c.path }));
}

export async function generateMetadata({ params }: PageProps<"/[v]/c/[...slug]">): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategory(slug);
  return { title: cat?.name ?? "Category" };
}

export default async function CategoryPage({ params }: PageProps<"/[v]/c/[...slug]">) {
  const { v, slug } = await params;
  const cat = getCategory(slug);
  if (!isVariant(v) || !cat) notFound();
  const { CategoryView } = views[v];
  return <CategoryView cat={cat} />;
}
