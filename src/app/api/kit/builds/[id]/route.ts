import { NextRequest, NextResponse } from "next/server";
import { isGameKitEnabled } from "@/lib/games/kit";
import { getBuild } from "@/lib/games/kit-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isGameKitEnabled()) {
    return NextResponse.json({ error: "ميزة بناء الألعاب مش مفعّلة" }, { status: 404 });
  }
  const { id } = await params;
  const build = await getBuild(id);
  if (!build) return NextResponse.json({ error: "البناء غير موجود" }, { status: 404 });
  return NextResponse.json({
    id: build.id,
    status: build.status,
    error: build.error || undefined,
    spec: build.specJson ? JSON.parse(build.specJson) : undefined,
    report: build.reportJson ? JSON.parse(build.reportJson) : undefined,
    events: build.events,
  });
}
