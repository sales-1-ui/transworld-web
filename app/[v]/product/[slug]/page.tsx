import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFeaturedProducts, getProduct } from "@/lib/catalog";
import { isVariant } from "@/lib/site";
import { views } from "@/components/variants";

// Prerender the featured products; the other ~5,900 render on first visit and are cached.
export function generateStaticParams() {
  return getFeaturedProducts(10).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[v]/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  return p ? { title: p.name, description: p.details || `Item # ${p.sku}` } : { title: "Product" };
}

export default async function ProductPage({ params }: PageProps<"/[v]/product/[slug]">) {
  const { v, slug } = await params;
  const product = getProduct(slug);
  if (!isVariant(v) || !product) notFound();
  const { ProductView } = views[v];
  return <ProductView product={product} />;
}
