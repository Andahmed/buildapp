import { NextRequest, NextResponse } from "next/server";
import { ingest, courseReport, courseRows } from "@/lib/courses";

export const dynamic = "force-dynamic";

// GET /api/courses?report=1 -> تقرير ؛ GET /api/courses?export=1 -> JSONL للدروس المسموحة (للضبط الدقيق)
export async function GET(req: NextRequest) {
  const u = new URL(req.url);
  if (u.searchParams.get("export")) {
    const rows = await courseRows();
    return new NextResponse(rows.map((r) => JSON.stringify(r)).join("\n") + (rows.length ? "\n" : ""), { headers: { "content-type": "application/x-ndjson; charset=utf-8" } });
  }
  return NextResponse.json(await courseReport());
}

// POST { items: [{ title, text?, source, license?, lang?, topic? }] } : استقبال بالجملة (نص أو روابط)
export async function POST(req: NextRequest) {
  const b = await req.json();
  const items = Array.isArray(b?.items) ? b.items : b?.title ? [b] : [];
  if (!items.length) return NextResponse.json({ error: "items required" }, { status: 400 });
  return NextResponse.json({ stats: await ingest(items.slice(0, 200)) });
}
