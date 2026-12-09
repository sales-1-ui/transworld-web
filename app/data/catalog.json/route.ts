import { getCatalogLite } from "@/lib/catalog";

// Written out as a plain file at build time (static export).
export const dynamic = "force-static";

export function GET() {
  return Response.json(getCatalogLite());
}
