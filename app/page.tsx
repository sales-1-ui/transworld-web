import type { Metadata } from "next";
import { Home } from "@/components/variants/app";

// The current home page's title, so search listings don't change.
export const metadata: Metadata = {
  title: { absolute: "Transworld Imports / Hospitality" },
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <Home />;
}
