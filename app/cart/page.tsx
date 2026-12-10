import type { Metadata } from "next";
import { CartPage } from "@/components/cart";

export const metadata: Metadata = { title: "Cart & quote request" };

// The cart lives in the visitor's browser, so the page is drawn there too.
export default function Cart() {
  return <CartPage />;
}
