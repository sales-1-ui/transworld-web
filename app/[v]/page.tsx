import { notFound } from "next/navigation";
import { isVariant } from "@/lib/site";
import { views } from "@/components/variants";

export default async function HomePage({ params }: PageProps<"/[v]">) {
  const { v } = await params;
  if (!isVariant(v)) notFound();
  const { Home } = views[v];
  return <Home />;
}
