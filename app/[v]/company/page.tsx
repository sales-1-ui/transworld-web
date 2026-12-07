import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isVariant } from "@/lib/site";
import { Company } from "@/components/Company";

export const metadata: Metadata = { title: "About & contact" };

export default async function CompanyPage({ params }: PageProps<"/[v]/company">) {
  const { v } = await params;
  if (!isVariant(v)) notFound();
  return <Company v={v} />;
}
