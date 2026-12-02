import { NextRequest, NextResponse } from "next/server";
import { isGameKitEnabled, composeGameFromSpec, gameKitVersion, validateKitSpec } from "@/lib/games/kit";
import { createBuild, addEvent, finishBuild } from "@/lib/games/kit-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// مراحل بشرية بتماب لشاشة "بنبني" (S6)
const PHRASES: Record<string, string> = {
  compose: "بنجهّز الملعب…",
  verify: "بنجرّب اللعبة…",
  done: "جاهزة!",
  failed: "حصلت مشكلة…",
};

async function runBuild(buildId: string, spec: unknown) {
  let seq = 0;
  try {
    await addEvent(buildId, ++seq, "compose", PHRASES.compose);
    const { html, report } = await composeGameFromSpec(spec);
    await addEvent(buildId, ++seq, "verify", PHRASES.verify);
    // فحص سريع: الحزمة فيها بوت المكتبة ومفيش شبكة
    if (!html.includes("__kitBoot") || /src="https?:/i.test(html)) {
      throw new Error("الحزمة فشلت في الفحص");
    }
    await finishBuild(buildId, true, html, JSON.stringify(report));
    await addEvent(buildId, ++seq, "done", PHRASES.done);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ غير معروف";
    await finishBuild(buildId, false, "", "", msg);
    await addEvent(buildId, ++seq, "failed", PHRASES.failed);
  }
}

export async function POST(req: NextRequest) {
  if (!isGameKitEnabled()) {
    return NextResponse.json({ error: "ميزة بناء الألعاب مش مفعّلة" }, { status: 404 });
  }
  try {
    const body = await req.json();
    const spec = body?.spec;
    if (!spec || typeof spec !== "object") {
      return NextResponse.json({ error: "الطلب لازم يحتوي spec" }, { status: 400 });
    }
    // فشل التحقق هنا يعني رسالة عربية واضحة للمستخدم قبل ما نسجل أي بناء
    await validateKitSpec(spec);
    const kit = await gameKitVersion();
    const buildId = await createBuild(JSON.stringify(spec), kit);
    // التركيب حتمي وسريع (ms) — بننفذه هنا فورًا والأحداث بتتسجل للعرض
    await runBuild(buildId, spec);
    return NextResponse.json({ id: buildId, status: "running" }, { status: 201 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ غير معروف";
    const status = /نسخة المكتبة|مش متاح|مش معروف|مش مناسب|مش موجود|مختلفين|غلط|لازم/.test(msg) ? 400 : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}
