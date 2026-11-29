import { NextRequest, NextResponse } from "next/server";
import { checkPublicUrl } from "@/lib/net-guard";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const serviceUrl = process.env.SCRAPLING_SERVICE_URL?.trim();
  const serviceToken = process.env.SCRAPLING_SERVICE_TOKEN?.trim();
  if (!serviceUrl || !serviceToken) {
    return NextResponse.json({ configured: false, error: "Scrapling worker is not configured" }, { status: 503 });
  }
  try {
    const body = await req.json() as { url?: unknown };
    if (typeof body.url !== "string" || body.url.length > 2048) {
      return NextResponse.json({ error: "A valid URL (max 2048 characters) is required" }, { status: 400 });
    }
    const target = await checkPublicUrl(body.url);
    if (!target.ok) return NextResponse.json({ error: target.reason }, { status: 400 });

    const service = await checkPublicUrl(serviceUrl);
    if (!service.ok || new URL(serviceUrl).protocol !== "https:") {
      return NextResponse.json({ error: "Scrapling service must use a public HTTPS URL" }, { status: 503 });
    }
    const response = await fetch(service.url.replace(/\/$/, "") + "/scrape", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${serviceToken}` },
      body: JSON.stringify({ url: target.url }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(35_000),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok) return NextResponse.json({ error: result?.detail || "Scrapling worker failed" }, { status: 502 });
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Scrapling request failed" }, { status: 502 });
  }
}
