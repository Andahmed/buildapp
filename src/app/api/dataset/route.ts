import { NextRequest, NextResponse } from "next/server";
import { buildRows, toJsonl, qualityReport, recordScore } from "@/lib/dataset";

export const dynamic = "force-dynamic";

// GET /api/dataset?split=pass|failfix  -> JSONL ؛ GET /api/dataset?report=1 -> تقرير جودة
export async function GET(req: NextRequest) {
  const u = new URL(req.url);
  const res = await buildRows();
  if (u.searchParams.get("report")) return NextResponse.json(qualityReport(res));
  const split = u.searchParams.get("split") === "failfix" ? "failfix" : "pass";
  return new NextResponse(toJsonl(res.rows, split), { headers: { "content-type": "application/x-ndjson; charset=utf-8" } });
}

// POST { runId, score, lang, checks?, fixOf? } : تسجيل نتيجة مصحّح آلي لمهمة
export async function POST(req: NextRequest) {
  const b = await req.json();
  if (!b?.runId || typeof b.score !== "number" || !b?.lang) return NextResponse.json({ error: "runId, score, lang required" }, { status: 400 });
  return NextResponse.json({ record: await recordScore({ runId: String(b.runId), score: b.score, lang: String(b.lang), checks: b.checks, fixOf: b.fixOf }) });
}
