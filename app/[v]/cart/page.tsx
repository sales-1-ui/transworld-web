import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isVariant } from "@/lib/site";
import { CartPage } from "@/components/cart";

export const metadata: Metadata = { title: "Cart & quote request" };

// The cart lives in the visitor's browser, so the page is drawn there too.
export default async function Cart({ params }: PageProps<"/[v]/cart">) {
  const { v } = await params;
  if (!isVariant(v)) notFound();
  return <CartPage v={v} />;
}
