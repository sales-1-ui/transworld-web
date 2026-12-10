import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Shell } from "@/components/variants/app";
import { OLD_SITE, asset } from "@/lib/site";

// Search engines: kept out while this is a preview. Build with
// NEXT_PUBLIC_INDEX=1 for the real domain, where this page replaces the
// current home page and must stay listed.
const INDEX = process.env.NEXT_PUBLIC_INDEX === "1";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  // The live address, for canonical links: the current site's domain.
  metadataBase: new URL(OLD_SITE || "https://www.transworldimports.com"),
  title: {
    default: "Transworld Imports / Hospitality",
    template: "%s | Transworld Imports / Hospitality",
  },
  description:
    "Western Canada's one-stop shop for hotel, motel, resort, vacation rental and foodservice supplies. Linens, amenities, appliances, housekeeping and more.",
  icons: { icon: asset("/home-assets/icon.png") },
  robots: INDEX ? { index: true, follow: true } : { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full`}
    >
      <body className="min-h-full flex flex-col font-sans text-slate-900">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
