import { getItemData } from "@/lib/catalog";

// Written out at build time as /home-assets/data/item-index.json: which file
// (app/home-assets/data/items/) holds each product number. See getItemData().
export const dynamic = "force-static";

export function GET() {
  const { version, index } = getItemData();
  return Response.json({ version, index });
}
