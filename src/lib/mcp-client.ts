import { checkPublicUrl } from "@/lib/net-guard";

type JsonRpcEnvelope<T> = { jsonrpc?: string; id?: number; result?: T; error?: { code?: number; message?: string } };
export type MCPTool = { name: string; description?: string; inputSchema?: Record<string, unknown> };

const PROTOCOL_VERSION = "2025-11-25";
const MAX_RESPONSE_BYTES = 1_000_000;

function configuredServer(): { url: string; token: string } {
  const url = process.env.MCP_SERVER_URL?.trim();
  if (!url) throw new Error("MCP_SERVER_URL is not configured");
  const token = process.env.MCP_SERVER_TOKEN?.trim() ?? "";
  if (!token) throw new Error("MCP_SERVER_TOKEN is required for configured MCP servers");
  return { url, token };
}

function parseRpcBody(text: string): JsonRpcEnvelope<unknown> {
  if (text.length > MAX_RESPONSE_BYTES) throw new Error("MCP response exceeded 1 MB");
  const dataLines = text.split(/\r?\n/).filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trim());
  const candidates = dataLines.length ? dataLines : [text];
  for (const candidate of candidates.reverse()) {
    if (!candidate || candidate === "[DONE]") continue;
    try { return JSON.parse(candidate) as JsonRpcEnvelope<unknown>; } catch { /* try next SSE event */ }
  }
  throw new Error("MCP server returned an unsupported response");
}

async function resolveMcpServerUrl(raw: string): Promise<string> {
  const parsed = new URL(raw);
  if (parsed.username || parsed.password || !["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("MCP server URL must be an HTTP(S) URL without embedded credentials");
  }
  const host = parsed.hostname.toLowerCase();
  if (["metadata", "metadata.google.internal", "metadata.railway.internal"].includes(host)) {
    throw new Error("Metadata service hosts are never allowed as MCP servers");
  }
  const local = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(host);
  const railwayPrivate = host.endsWith(".railway.internal");
  if (local) return parsed.toString();
  if (railwayPrivate && process.env.MCP_ALLOW_PRIVATE_NETWORK === "true") return parsed.toString();
  if (railwayPrivate) throw new Error("Private Railway MCP hosts require MCP_ALLOW_PRIVATE_NETWORK=true");
  if (parsed.protocol !== "https:") throw new Error("Remote MCP servers must use HTTPS");
  const safe = await checkPublicUrl(raw);
  if (!safe.ok) throw new Error(`MCP server URL rejected: ${safe.reason}`);
  return safe.url;
}

async function postRpc(
  url: string,
  token: string,
  id: number | undefined,
  method: string,
  params?: Record<string, unknown>,
  sessionId?: string,
): Promise<{ envelope: JsonRpcEnvelope<unknown> | null; sessionId?: string }> {
  const safeUrl = await resolveMcpServerUrl(url);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
  };
  if (method !== "initialize") headers["MCP-Protocol-Version"] = PROTOCOL_VERSION;
  if (token) headers.Authorization = `Bearer ${token}`;
  if (sessionId) headers["Mcp-Session-Id"] = sessionId;
  const response = await fetch(safeUrl, {
    method: "POST",
    headers,
    body: JSON.stringify({ jsonrpc: "2.0", ...(id === undefined ? {} : { id }), method, ...(params ? { params } : {}) }),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  const nextSession = response.headers.get("mcp-session-id") ?? sessionId;
  const body = await response.text();
  if (!response.ok) throw new Error(`MCP HTTP ${response.status}: ${body.slice(0, 240)}`);
  if (response.status === 202 || !body.trim()) return { envelope: null, sessionId: nextSession ?? undefined };
  const envelope = parseRpcBody(body);
  if (envelope.error) throw new Error(`MCP ${envelope.error.code ?? "error"}: ${envelope.error.message ?? "request failed"}`);
  return { envelope, sessionId: nextSession ?? undefined };
}

async function closeMcpSession(url: string, token: string, sessionId: string): Promise<void> {
  try {
    const safeUrl = await resolveMcpServerUrl(url);
    await fetch(safeUrl, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}`, "Mcp-Session-Id": sessionId, "MCP-Protocol-Version": PROTOCOL_VERSION },
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(3_000),
    });
  } catch {
    // Session cleanup is best-effort; never mask the tool result.
  }
}

async function withMcpSession<T>(operation: (sessionId?: string) => Promise<T>): Promise<T> {
  const { url, token } = configuredServer();
  const initialized = await postRpc(url, token, 1, "initialize", {
    protocolVersion: PROTOCOL_VERSION,
    capabilities: {},
    clientInfo: { name: "BuildApp", version: "0.1.0" },
  });
  const sessionId = initialized.sessionId;
  try {
    await postRpc(url, token, undefined, "notifications/initialized", undefined, sessionId);
    return await operation(sessionId);
  } finally {
    if (sessionId) await closeMcpSession(url, token, sessionId);
  }
}

export async function listMcpTools(): Promise<MCPTool[]> {
  return withMcpSession(async (sessionId) => {
    const { url, token } = configuredServer();
    const response = await postRpc(url, token, 3, "tools/list", {}, sessionId);
    const result = response.envelope?.result as { tools?: MCPTool[] } | undefined;
    return Array.isArray(result?.tools) ? result.tools.slice(0, 100) : [];
  });
}

export async function callMcpTool(name: string, args: Record<string, unknown>): Promise<unknown> {
  if (!/^[a-zA-Z0-9_.-]{1,128}$/.test(name)) throw new Error("Invalid MCP tool name");
  if (JSON.stringify(args).length > 64_000) throw new Error("MCP tool arguments exceed 64 KB");
  return withMcpSession(async (sessionId) => {
    const { url, token } = configuredServer();
    const response = await postRpc(url, token, 4, "tools/call", { name, arguments: args }, sessionId);
    return response.envelope?.result ?? null;
  });
}
