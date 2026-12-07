import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategory, getTopCategories } from "@/lib/catalog";
import { isVariant } from "@/lib/site";
import { views } from "@/components/variants";

// Prerender the top two levels; deeper categories render on first visit and are cached.
export function generateStaticParams() {
  return getTopCategories().flatMap((c) => [
    { slug: c.path },
    ...c.children.map((s) => ({ slug: s.path })),
  ]);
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
