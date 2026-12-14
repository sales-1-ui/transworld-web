import { getClientData } from "@/lib/catalog";

// Written out at build time as /home-assets/data/items/<n>.json: one category's
// products and its links, for the product page. See getClientData().
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getClientData().files.map((_, n) => ({ file: `${n}.json` }));
}

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const n = Number((await params).file.replace(/\.json$/, ""));
  return Response.json(getClientData().files[n]);
}
