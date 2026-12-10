import type { Metadata } from "next";
import { CategoryIndex } from "@/components/variants/app";

export const metadata: Metadata = { title: "All categories" };

export default function CategoriesPage() {
  return <CategoryIndex />;
}
