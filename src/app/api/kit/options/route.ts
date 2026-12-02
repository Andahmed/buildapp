import { NextResponse } from "next/server";
import { isGameKitEnabled, getKitOptions } from "@/lib/games/kit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** شجرة الاختيارات كلها كداتا (قوالب، قصص، فرق، ثيمات، ألوان) لشاشة البناء. */
export async function GET() {
  if (!isGameKitEnabled()) {
    return NextResponse.json({ error: "ميزة بناء الألعاب مش مفعّلة" }, { status: 404 });
  }
  try {
    return NextResponse.json(await getKitOptions());
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ غير معروف";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
