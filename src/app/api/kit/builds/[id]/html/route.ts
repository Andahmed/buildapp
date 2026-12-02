import { NextRequest } from "next/server";
import { isGameKitEnabled } from "@/lib/games/kit";
import { getBuild } from "@/lib/games/kit-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** اللعبة الجاهزة كـ HTML واحد — تتفتح لوحدها أو داخل iframe. */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isGameKitEnabled()) return new Response("not found", { status: 404 });
  const { id } = await params;
  const build = await getBuild(id);
  if (!build || build.status !== "done") return new Response("not found", { status: 404 });
  return new Response(build.artifactHtml, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=3600",
      "content-security-policy": "frame-ancestors 'self'",
    },
  });
}
