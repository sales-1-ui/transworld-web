import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllCategories, getCategory } from "@/lib/catalog";
import { CategoryView } from "@/components/variants/app";

// Every category is built ahead of time: the static host can't render on request.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllCategories().map((c) => ({ slug: c.path }));
}

export async function generateMetadata({ params }: PageProps<"/c/[...slug]">): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategory(slug);
  return { title: cat?.name ?? "Category" };
}

export default async function CategoryPage({ params }: PageProps<"/c/[...slug]">) {
  const { slug } = await params;
  const cat = getCategory(slug);
  if (!cat) notFound();
  return <CategoryView cat={cat} />;
}
