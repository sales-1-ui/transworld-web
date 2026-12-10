import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { INDUSTRY_PAGES } from "@/lib/solutions";
import { IndustryPage } from "@/components/variants/app-solutions";

export const dynamicParams = false;

export function generateStaticParams() {
  return INDUSTRY_PAGES.map((i) => ({ industry: i.slug }));
}

const find = (slug: string) => INDUSTRY_PAGES.find((i) => i.slug === slug);

export async function generateMetadata({ params }: PageProps<"/industries/[industry]">): Promise<Metadata> {
  const i = find((await params).industry);
  return { title: i?.title ?? "Industries", description: i?.intro, alternates: i ? { canonical: `/industries/${i.slug}/` } : undefined };
}

export default async function IndustryRoute({ params }: PageProps<"/industries/[industry]">) {
  const i = find((await params).industry);
  if (!i) notFound();
  return <IndustryPage industry={i} />;
}
