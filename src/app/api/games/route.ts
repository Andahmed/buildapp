import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { buildPromptGameHtml } from "@/lib/games/prompt-game";
import { extractGameHtml, generatePromptGame, secureGameHtml } from "@/lib/games/pipeline";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function safeTitle(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, 80) : fallback;
}

export async function GET() {
  const projects = await db.gameProject.findMany({
    orderBy: { updatedAt: "desc" },
    take: 30,
    select: { id: true, title: true, prompt: true, createdAt: true, updatedAt: true, versions: { select: { version: true }, orderBy: { version: "desc" }, take: 1 } },
  });
  return NextResponse.json({ projects });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
    if (prompt.length < 8) return NextResponse.json({ error: "اكتب وصفاً أوضح للعبة (8 أحرف على الأقل)." }, { status: 400 });
    if (prompt.length > 4000) return NextResponse.json({ error: "الوصف طويل جداً (الحد 4000 حرف)." }, { status: 413 });

    const title = safeTitle(body.title, prompt.slice(0, 48));
    let html: string;
    let provider = "BuildApp";
    let model = "Prompt Game Starter";
    let generationMode: "ai" | "built-in-fallback" = "ai";
    let pipelineAttempts = 0;
    if (body.mode === "starter") {
      // The built-in game is available only when the user explicitly chooses this action.
      html = secureGameHtml(extractGameHtml(buildPromptGameHtml(prompt, title)));
      generationMode = "built-in-fallback";
    } else {
      try {
        const generated = await generatePromptGame(prompt, title);
        html = generated.html;
        provider = generated.provider;
        model = generated.model;
        pipelineAttempts = generated.attempts;
      } catch (generationError) {
        // Secondary safety net only: disclose that no AI provider produced a game that passed inspection.
        console.warn("[games] all AI generation/repair attempts failed; using explicitly disclosed built-in fallback:", generationError instanceof Error ? generationError.message.slice(0, 300) : "unknown error");
        html = extractGameHtml(buildPromptGameHtml(prompt, title));
        generationMode = "built-in-fallback";
      }
    }
    const project = await db.gameProject.create({
      data: {
        title,
        prompt,
        html,
        versions: { create: { version: 1, prompt, html } },
      },
      select: { id: true, title: true, prompt: true, html: true, createdAt: true, updatedAt: true },
    });
    return NextResponse.json({ project, provider, model, generationMode, pipelineAttempts });
  } catch (error) {
    const message = error instanceof Error ? error.message : "فشل إنشاء اللعبة";
    return NextResponse.json({ error: message.slice(0, 500) }, { status: 502 });
  }
}
