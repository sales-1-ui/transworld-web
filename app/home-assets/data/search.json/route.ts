import { getClientData } from "@/lib/catalog";

// Written out at build time as /home-assets/data/search.json: every product in
// short form, with the category names, for the search box and the /search/
// page (lib/catalog-client.ts). See getClientData().
export const dynamic = "force-static";

export function GET() {
  return Response.json(getClientData().search);
}
