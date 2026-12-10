import type { Metadata } from "next";
import { Company } from "@/components/Company";

export const metadata: Metadata = { title: "About & contact" };

export default function CompanyPage() {
  return <Company />;
}
