import { NextRequest, NextResponse } from "next/server";
import { callMcpTool, listMcpTools } from "@/lib/mcp-client";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  if (!process.env.MCP_SERVER_URL?.trim()) {
    return NextResponse.json({ configured: false, tools: [] }, { status: 503 });
  }
  try {
    return NextResponse.json({ configured: true, tools: await listMcpTools() });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "MCP connection failed" }, { status: 502 });
  }
}

export async function POST(req: NextRequest) {
  if (!process.env.MCP_SERVER_URL?.trim()) return NextResponse.json({ error: "MCP_SERVER_URL is not configured" }, { status: 503 });
  try {
    const body = await req.json() as { name?: unknown; arguments?: unknown };
    if (typeof body.name !== "string" || (body.arguments !== undefined && (!body.arguments || typeof body.arguments !== "object" || Array.isArray(body.arguments)))) {
      return NextResponse.json({ error: "name is required and arguments must be an object when supplied" }, { status: 400 });
    }
    const args = (body.arguments ?? {}) as Record<string, unknown>;
    if (JSON.stringify(args).length > 64_000) return NextResponse.json({ error: "MCP tool arguments exceed 64 KB" }, { status: 413 });
    const result = await callMcpTool(body.name, args);
    return NextResponse.json({ result });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "MCP tool call failed" }, { status: 502 });
  }
}
