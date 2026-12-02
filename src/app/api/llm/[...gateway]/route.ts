import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { PROVIDER_PRESETS, streamLLM, callLLM, type LLMMessage } from "@/lib/providers";
import { verifyGatewayAuth } from "@/lib/gateway";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ============ بوابة LLM متوافقة مع OpenAI و Anthropic ============
// نفس فكرة فيديو FreeLLMAP: BuildApp نفسها بوابة ذكية — أي عمود خارجي يتوصل
// بمفاتيحك المجانية المضافة (Google AI Studio / Grok / OpenRouter / ...) عبر
// Base URL واحد ومفتاح موحد، والتوجيه بالدوران + الفشل التسلسلي زي المحرك الداخلي.
//
// المسارات المدعومة (كلها تحت /api/llm/... مع تحمل اختلاف صيغة الـ v1):
//   GET  .../models            — قائمة الموديلات (OpenAI)
//   POST .../chat/completions  — محادثة (OpenAI-compatible: stream + non-stream)
//   POST .../messages          — محادثة (Anthropic Messages: Claude / stream + non-stream)
//
// المصادقة: Authorization: Bearer <مفتاح البوابة من صفحة /gateway>
// ملاحظة صادقة: التدفق نصي — استدعاءات الأدوات الوكيلة (tool_use) غير مدعومة بعد.

const MAX_TOKENS_CAP = 8192;

function unauthorized() {
  return NextResponse.json(
    {
      error: {
        message: "مفتاح البوابة ناقص أو غلط — هاته من صفحة /gateway بعد تسجيل الدخول",
        type: "invalid_request_error",
        code: "invalid_api_key",
      },
    },
    { status: 401 }
  );
}

/** توحيد المسار: /api/llm/v1/models و /api/llm/v1/v1/models و /api/llm/models كلها "models" */
function normalizePath(pathname: string): string[] {
  const segs = pathname.split("/").filter(Boolean);
  const idx = segs.indexOf("llm");
  return segs.slice(idx + 1).filter((s) => s !== "v1");
}

type AnyPart = { type?: string; text?: string };
type AnyContent = string | Array<AnyPart> | null | undefined;

function partsToText(content: AnyContent): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((p) => (typeof p === "string" ? p : p?.text ?? ""))
      .filter(Boolean)
      .join("\n");
  }
  return "";
}

function toLLMMessage(role: string, content: AnyContent): LLMMessage | null {
  const text = partsToText(content);
  if (!text.trim()) return null;
  const r = role === "assistant" ? "assistant" : role === "system" ? "system" : "user";
  return { role: r, content: text };
}

async function enabledModelCatalog(): Promise<{ provider: string; model: string; label: string }[]> {
  const keys = await db.providerKey.findMany({
    where: { enabled: true },
    orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
  });
  return keys.map((k) => ({
    provider: k.provider,
    model: k.model || PROVIDER_PRESETS[k.provider]?.model || "",
    label: k.label,
  }));
}

function modelToPreferred(model: string | undefined, catalog: { provider: string; model: string }[]): string | undefined {
  if (!model) return undefined;
  return catalog.find((c) => c.model && c.model === model)?.provider;
}

export async function GET(req: NextRequest) {
  const route = normalizePath(req.nextUrl.pathname).join("/");
  if (route !== "models") {
    return NextResponse.json(
      { error: { message: `مسار غير معروف على بوابة LLM: /${route}`, type: "invalid_request_error" } },
      { status: 404 }
    );
  }
  if (!(await verifyGatewayAuth(req))) return unauthorized();
  const catalog = await enabledModelCatalog();
  const seen = new Set<string>();
  const data: Record<string, unknown>[] = [];
  for (const c of catalog) {
    if (!c.model || seen.has(c.model)) continue;
    seen.add(c.model);
    data.push({ id: c.model, object: "model", created: Math.floor(Date.now() / 1000), owned_by: c.provider });
  }
  data.push({ id: "auto", object: "model", created: Math.floor(Date.now() / 1000), owned_by: "buildapp" });
  return NextResponse.json({ object: "list", data });
}

export async function POST(req: NextRequest) {
  const route = normalizePath(req.nextUrl.pathname).join("/");
  if (route !== "chat/completions" && route !== "messages") {
    return NextResponse.json(
      { error: { message: `مسار غير معروف: /${route} — المتاح: models و chat/completions و messages`, type: "invalid_request_error" } },
      { status: 404 }
    );
  }
  if (!(await verifyGatewayAuth(req))) return unauthorized();

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: { message: "JSON غير مفهوم", type: "invalid_request_error" } }, { status: 400 });
  }

  const isAnthropic = route === "messages";
  const rawMax = Number(body?.max_tokens ?? body?.max_completion_tokens ?? 4096);
  const maxTokens = Math.min(Number.isFinite(rawMax) && rawMax > 0 ? rawMax : 4096, MAX_TOKENS_CAP);
  const temperature = Math.min(Math.max(Number(body?.temperature ?? 0.7) || 0.7, 0), 2);
  const requestedModel = typeof body?.model === "string" && body.model ? body.model : undefined;
  const stream = Boolean(body?.stream);

  const rawMessages = (Array.isArray(body?.messages) ? body.messages : []) as {
    role?: string;
    content?: AnyContent;
  }[];
  const messages: LLMMessage[] = [];
  const system = partsToText((body?.system as AnyContent) ?? "");
  if (isAnthropic && system.trim()) messages.push({ role: "system", content: system });
  for (const m of rawMessages) {
    const conv = toLLMMessage(String(m?.role ?? "user"), m?.content);
    if (conv) messages.push(conv);
  }
  if (messages.length === 0) {
    return NextResponse.json(
      { error: { message: "مفيش رسايل في الطلب", type: "invalid_request_error" } },
      { status: 400 }
    );
  }

  let catalog: { provider: string; model: string }[] = [];
  try {
    catalog = await enabledModelCatalog();
  } catch {
    // قاعدة البيانات مش متاحة — نكمل بدون توجيه مفضل
  }
  const preferred = modelToPreferred(requestedModel, catalog);
  const opts = { preferred, maxTokens, temperature };

  const id = `${isAnthropic ? "msg" : "chatcmpl"}-bapp-${Date.now().toString(36)}`;
  const created = Math.floor(Date.now() / 1000);
  const modelLabel = () => requestedModel || "auto";

  // ---------- الرد غير الفوري ----------
  if (!stream) {
    try {
      const res = await callLLM(messages, opts);
      if (isAnthropic) {
        return NextResponse.json({
          id,
          type: "message",
          role: "assistant",
          model: res.model || modelLabel(),
          content: [{ type: "text", text: res.text }],
          stop_reason: "end_turn",
          stop_sequence: null,
          usage: { input_tokens: 0, output_tokens: 0 },
        });
      }
      return NextResponse.json({
        id,
        object: "chat.completion",
        created,
        model: res.model || modelLabel(),
        choices: [{ index: 0, message: { role: "assistant", content: res.text }, finish_reason: "stop" }],
        usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return NextResponse.json(
        { error: { message: msg.slice(0, 400), type: "api_error" } },
        { status: 502 }
      );
    }
  }

  // ---------- الرد الفوري SSE ----------
  const encoder = new TextEncoder();
  const anthropic = isAnthropic;
  const out = new ReadableStream<Uint8Array>({
    async start(controller) {
      let done = false;
      const raw = (s: string) => {
        if (!done) controller.enqueue(encoder.encode(s));
      };
      const send = (event: string, data: unknown) => {
        if (done) return;
        raw(
          anthropic
            ? `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
            : `data: ${JSON.stringify(data)}\n\n`
        );
      };
      let model = "";
      try {
        if (anthropic) {
          send("message_start", {
            type: "message_start",
            message: { id, type: "message", role: "assistant", model: modelLabel(), content: [], usage: { input_tokens: 0, output_tokens: 0 } },
          });
          send("content_block_start", { type: "content_block_start", index: 0, content_block: { type: "text", text: "" } });
        } else {
          send("", {
            id,
            object: "chat.completion.chunk",
            created,
            model: modelLabel(),
            choices: [{ index: 0, delta: { role: "assistant", content: "" }, finish_reason: null }],
          });
        }
        for await (const chunk of streamLLM(messages, opts)) {
          if (chunk.meta?.model) model = chunk.meta.model;
          if (!chunk.delta) continue;
          if (anthropic) {
            send("content_block_delta", {
              type: "content_block_delta",
              index: 0,
              delta: { type: "text_delta", text: chunk.delta },
            });
          } else {
            send("", {
              id,
              object: "chat.completion.chunk",
              created,
              model: model || modelLabel(),
              choices: [{ index: 0, delta: { content: chunk.delta }, finish_reason: null }],
            });
          }
        }
        if (anthropic) {
          send("content_block_stop", { type: "content_block_stop", index: 0 });
          send("message_delta", {
            type: "message_delta",
            delta: { stop_reason: "end_turn", stop_sequence: null },
            usage: { output_tokens: 0 },
          });
          send("message_stop", { type: "message_stop" });
        } else {
          send("", {
            id,
            object: "chat.completion.chunk",
            created,
            model: model || modelLabel(),
            choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
          });
          raw("data: [DONE]\n\n");
        }
        done = true;
        controller.close();
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (anthropic) {
          send("error", { type: "error", error: { type: "api_error", message: msg.slice(0, 300) } });
        } else {
          send("", { error: { message: msg.slice(0, 300), type: "api_error" } });
        }
        done = true;
        controller.close();
      }
    },
  });

  return new Response(out, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
