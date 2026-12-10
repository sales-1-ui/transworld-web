import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClearancePage, PackagesPage } from "@/components/variants/app-solutions";

// Pages from the client's improvement plan. Only the App layout has them.
const PAGES = {
  "room-in-a-box": {
    view: PackagesPage,
    meta: { title: "Room-in-a-Box packages", description: "Complete property supply packages for hotels, vacation rentals, camps, senior living, apartments and restaurants." },
  },
  clearance: {
    view: ClearancePage,
    meta: { title: "Clearance", description: "Wholesale deals on overstock, discontinued collections and special bulk purchases." },
  },
} satisfies Record<string, { view: () => React.ReactNode; meta: Metadata }>;

const isPage = (p: string): p is keyof typeof PAGES => p in PAGES;

export const dynamicParams = false;

// Static export needs these paths in every layout; only the App layout renders
// them; the other layouts show "not found".
export function generateStaticParams() {
  return Object.keys(PAGES).map((page) => ({ page }));
}

export async function generateMetadata({ params }: PageProps<"/[v]/[page]">): Promise<Metadata> {
  const { page } = await params;
  return isPage(page) ? PAGES[page].meta : {};
}

export default async function SolutionPage({ params }: PageProps<"/[v]/[page]">) {
  const { v, page } = await params;
  if (v !== "app" || !isPage(page)) notFound();
  const View = PAGES[page].view;
  return <View />;
}
