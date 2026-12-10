import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Shell } from "@/components/variants/app";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Transworld Imports / Hospitality",
    template: "%s | Transworld Imports / Hospitality",
  },
  description:
    "Western Canada's one-stop shop for hotel, motel, resort, vacation rental and foodservice supplies. Linens, amenities, appliances, housekeeping and more.",
  // Prototype: keep it out of search engines until the client signs off.
  robots: { index: false, follow: false },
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
