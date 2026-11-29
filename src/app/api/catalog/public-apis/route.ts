import { NextRequest, NextResponse } from "next/server";
import { getPublicApiCatalog } from "@/lib/public-apis";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const catalog = await getPublicApiCatalog();
    const query = (req.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase().slice(0, 100);
    const category = (req.nextUrl.searchParams.get("category") ?? "").trim().toLowerCase().slice(0, 100);
    const items = catalog.items.filter((item) =>
      (!query || `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(query)) &&
      (!category || item.category.toLowerCase() === category)
    );
    const categories = [...new Set(catalog.items.map((item) => item.category))].sort();
    return NextResponse.json(
      { source: "public-apis/public-apis", license: "MIT", updatedAt: catalog.updatedAt, stale: catalog.stale, total: items.length, categories, items: items.slice(0, 250) },
      { headers: { "Cache-Control": "private, max-age=300" } },
    );
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Public APIs catalog unavailable" }, { status: 502 });
  }
}
