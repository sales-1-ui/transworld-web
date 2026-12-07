import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isVariant } from "@/lib/site";
import { views } from "@/components/variants";

export const metadata: Metadata = { title: "All categories" };

export default async function CategoriesPage({ params }: PageProps<"/[v]/c">) {
  const { v } = await params;
  if (!isVariant(v)) notFound();
  const { CategoryIndex } = views[v];
  return <CategoryIndex />;
}
