import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { INDUSTRY_PAGES } from "@/lib/solutions";
import { IndustryPage } from "@/components/variants/app-solutions";

// Shop-by-industry pages exist only in the App layout (the one the client chose).
export const dynamicParams = false;

// Static export needs these paths in every layout; only the App layout renders
// them; the other layouts show "not found".
export function generateStaticParams() {
  return INDUSTRY_PAGES.map((i) => ({ industry: i.slug }));
}

const find = (slug: string) => INDUSTRY_PAGES.find((i) => i.slug === slug);

export async function generateMetadata({ params }: PageProps<"/[v]/industries/[industry]">): Promise<Metadata> {
  const i = find((await params).industry);
  return { title: i?.title ?? "Industries", description: i?.intro };
}

export default async function IndustryRoute({ params }: PageProps<"/[v]/industries/[industry]">) {
  const { v, industry } = await params;
  const i = find(industry);
  if (v !== "app" || !i) notFound();
  return <IndustryPage industry={i} />;
}
