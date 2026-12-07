import { notFound } from "next/navigation";
import { isVariant, variants } from "@/lib/site";
import { views } from "@/components/variants";
import { LayoutSwitcher } from "@/components/LayoutSwitcher";

export function generateStaticParams() {
  return variants.map((v) => ({ v: v.id }));
}

export default async function VariantLayout({ children, params }: LayoutProps<"/[v]">) {
  const { v } = await params;
  if (!isVariant(v)) notFound();
  const { Shell } = views[v];
  return (
    <>
      <LayoutSwitcher />
      <Shell>{children}</Shell>
    </>
  );
}
