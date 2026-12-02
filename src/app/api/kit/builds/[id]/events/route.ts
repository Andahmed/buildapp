import { NextRequest } from "next/server";
import { isGameKitEnabled } from "@/lib/games/kit";
import { getBuild } from "@/lib/games/kit-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * أحداث التقدم كـ SSE. التركيب سريع، فالبناء غالبًا بيكون خلص — بنعيد تشغيل
 * الأحداث المسجلة بالترتيب ونقفل. العميل بيعرضها بإيقاع مريح (شاشة S6).
 */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isGameKitEnabled()) return new Response("not found", { status: 404 });
  const { id } = await params;
  const build = await getBuild(id);
  if (!build) return new Response("not found", { status: 404 });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      for (const ev of build.events) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(ev)}\n\n`));
      }
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ stage: "__end", status: build.status })}\n\n`));
      controller.close();
    },
  });
  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
