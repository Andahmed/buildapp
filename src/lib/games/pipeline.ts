import vm from "node:vm";
import { callLLM, type LLMResult } from "@/lib/providers";

export const GAME_SYSTEM_PROMPT = `أنت مطور ألعاب HTML5. أخرج HTML واحداً كاملاً فقط، يبدأ <!doctype html> وينتهي </html>، بلا Markdown أو شرح. كل CSS وJS inline، بلا مكتبات أو CDN أو صور أو شبكة أو تخزين محلي. اصنع لعبة قابلة للعب فعلاً داخل iframe: Canvas مع requestAnimationFrame وتصادمات، 3 مراحل فعلية مختلفة في الخلفية والعقبات والصعوبة، أعداء وزعيم نهائي، انتقال مراحل وفوز وخسارة وإعادة تشغيل. واجهة عربية RTL وHUD للصحة والنقاط والمرحلة. تحكم keyboard (keydown/keyup) ولمس (pointerdown) مع أزرار لمس كبيرة. لا تستخدم alert/prompt/confirm أو parent/top. اجعل الكود صغيراً ومتيناً؛ CSS مختصر وJavaScript مختصر، وضع <body> مبكراً بعد <head> ولا تبالغ في الزخرفة. `;

export const GAME_EXAMPLE_PROMPT = "";

export const GAME_PLAN_TASK_PROMPT = `اكتب خطة عربية قصيرة جداً (حد أقصى 8 نقاط، بلا كود): فكرة اللعب، تحكم اللاعب، آلية المراحل الثلاث واختلافها، الأعداء/الزعيم، الفوز والخسارة، الواجهات وHUD. لا تكرر نص الطلب.
الطلب:
`;

export const GAME_BUILD_TASK_PROMPT = `اكتب الآن لعبة HTML5 كاملة ومختصرة وفق المتطلبات والخطة. ابدأ فوراً بـ <!doctype html>، ثم head صغير، ثم body، ثم script واحد. اجعل الملف قصيراً (يفضل أقل من 12KB)، ولا تكتب أي شيء خارج HTML. يجب أن تكون المراحل الثلاث قابلة للعب ومختلفة فعلاً، مع لمس ولوحة مفاتيح وشاشات البداية والفوز والخسارة وإعادة التشغيل.
`;

export const GAME_REPAIR_TASK_PROMPT = `أعد كتابة اللعبة كملف HTML واحد كامل وصغير من <!doctype html> حتى </html>. لا تشرح ولا تستخدم fences. أصلح أخطاء الفحص، ولا تكرر CSS مطولاً: استخدم Canvas بسيطاً وJavaScript مضغوطاً. احتفظ بثلاث مراحل فعلية وتحكم اللمس والكيبورد وشاشات البداية والفوز والخسارة.
طلب اللعبة:
`;

export type GameCodeCheck = { ok: boolean; errors: string[]; html: string };

export function extractGameHtml(raw: string): string {
  const value = raw.trim().replace(/^```(?:html)?\s*/i, "").replace(/\s*```\s*$/, "").trim();
  const lower = value.toLowerCase();
  const start = lower.indexOf("<!doctype html");
  const alt = lower.indexOf("<html");
  const html = (start >= 0 ? value.slice(start) : alt >= 0 ? value.slice(alt) : value).trim();
  const required: Array<[RegExp, string]> = [
    [/^<!doctype html/i, "doctype"],
    [/<html[\s>]/i, "html"],
    [/<head[\s>]/i, "head"],
    [/<body[\s>]/i, "body"],
    [/<\/body\s*>/i, "closing body"],
    [/<\/html\s*>/i, "closing html"],
  ];
  const missing = required.filter(([pattern]) => !pattern.test(html)).map(([, name]) => name);
  if (missing.length) throw new Error(`HTML غير مكتمل؛ العناصر المفقودة: ${missing.join(", ")}`);
  if (html.length > 500_000) throw new Error("حجم HTML تجاوز 500KB.");
  return html;
}

export function inspectGeneratedGame(raw: string): GameCodeCheck {
  let html: string;
  try {
    html = extractGameHtml(raw);
  } catch (error) {
    return { ok: false, errors: [error instanceof Error ? error.message : "HTML غير مكتمل"], html: "" };
  }

  const errors: string[] = [];
  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  if (scripts.length === 0) errors.push("لا يوجد JavaScript inline لتشغيل اللعبة.");
  for (let i = 0; i < scripts.length; i++) {
    try {
      new vm.Script(scripts[i], { filename: `generated-game-${i + 1}.js` });
    } catch (error) {
      errors.push(`SyntaxError في script ${i + 1}: ${error instanceof Error ? error.message.slice(0, 180) : "خطأ parsing"}`);
    }
  }

  if (!/requestAnimationFrame|setInterval|setTimeout\s*\(/i.test(html)) errors.push("لا توجد حلقة لعب/تحديث مستمرة.");
  if (!/addEventListener\s*\(\s*["']key(?:down|up)["']|onkey(?:down|up)/i.test(html)) errors.push("تحكم لوحة المفاتيح keydown/keyup غير موجود.");
  if (!/addEventListener\s*\(\s*["'](?:pointerdown|touchstart)["']|ontouchstart|pointerdown/i.test(html)) errors.push("تحكم اللمس pointer/touch غير موجود.");
  if (!/start|begin|ابدأ|العب/i.test(html)) errors.push("لا توجد شاشة/حالة بداية واضحة.");
  if (!/game.?over|victory|win|lose|فوز|فزت|خسارة|خسرت|انتهت/i.test(html)) errors.push("لا توجد حالة نهاية/فوز/خسارة.");
  if (!/level|stage|مرحلة|مستوى/i.test(html)) errors.push("لا يوجد نظام مراحل ظاهر.");
  if (!/(?:level|stage|مرحلة|مستوى)[\w\s]{0,30}(?:\+\+|\+=|=|next|التالي)|(?:level|stage|مرحلة|مستوى)(?:Index|Number|Count)/i.test(html)) {
    errors.push("لا يظهر انتقال أو تحديث برمجي للمرحلة.");
  }

  const forbidden: Array<[RegExp, string]> = [
    [/\bfetch\s*\(/i, "fetch ممنوع: اللعبة يجب أن تعمل دون شبكة."],
    [/\bXMLHttpRequest\b|\bWebSocket\b|\bEventSource\b|sendBeacon/i, "تم العثور على API اتصال شبكي ممنوع."],
    [/(?:src|href)\s*=\s*["']https?:\/\//i, "يوجد مورد خارجي عبر HTTP(S)."],
    [/<(?:script|iframe|img|audio|video|link)[^>]+(?:src|href)\s*=\s*["']\/\//i, "يوجد مورد خارجي protocol-relative."],
    [/\b(?:localStorage|sessionStorage|document\.cookie)\b/i, "التخزين المحلي/cookies غير مسموح داخل المعاينة."],
    [/\b(?:window\.)?(?:parent|top)\s*(?:\.|\[)/i, "محاولة للوصول إلى الإطار الأب غير مسموحة."],
  ];
  for (const [pattern, message] of forbidden) if (pattern.test(html)) errors.push(message);

  if (!/<meta[^>]+name=["']viewport["']/i.test(html)) errors.push("أضف viewport لضمان العرض المتجاوب على الهاتف.");
  if (!/dir=["']rtl["']|direction\s*:\s*rtl/i.test(html)) errors.push("الواجهة يجب أن تدعم RTL.");
  return { ok: errors.length === 0, errors, html };
}

export function secureGameHtml(html: string): string {
  const csp = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'; frame-src \'none\'">';
  const secured = /http-equiv=["']Content-Security-Policy["']/i.test(html)
    ? html
    : html.replace(/<head(?:\s[^>]*)?>/i, (head) => head + "\n" + csp);
  return secured;
}

export async function generatePromptGame(prompt: string, title: string): Promise<{
  html: string;
  provider: string;
  model: string;
  attempts: number;
  plan: string;
}> {
  const planResult = await callLLM([
    { role: "system", content: GAME_SYSTEM_PROMPT },
    { role: "user", content: GAME_PLAN_TASK_PROMPT + prompt },
  ], { maxTokens: 900, temperature: 0.2, preferFree: false });

  const generationUser = `اسم اللعبة: ${title}
طلب المستخدم:
${prompt}

خطة مختصرة:
${planResult.text.slice(0, 1200)}`;
  let lastProvider: LLMResult = planResult;
  let lastHtml = "";
  let errors: string[] = [];
  let attempts = 0;

  for (let generationAttempt = 0; generationAttempt < 1; generationAttempt++) {
    attempts++;
    const generated = await callLLM([
      { role: "system", content: GAME_SYSTEM_PROMPT },
      { role: "user", content: GAME_BUILD_TASK_PROMPT + generationUser },
    ], { maxTokens: 4096, temperature: 0.35 });
    lastProvider = generated;
    lastHtml = generated.text;
    let checked = inspectGeneratedGame(lastHtml);
    if (checked.ok) return { html: secureGameHtml(checked.html), provider: generated.provider, model: generated.model, attempts, plan: planResult.text };

    errors = checked.errors;
    console.warn(
      \`[game-validation] provider=\${generated.provider}/\${generated.model} attempt=\${attempts} chars=\${lastHtml.length} has={doctype:\${/^\\s*<!doctype html/i.test(lastHtml)},html:\${/<html[\\s>]/i.test(lastHtml)},head:\${/<head[\\s>]/i.test(lastHtml)},body:\${/<body[\\s>]/i.test(lastHtml)},bodyEnd:\${/<\\/body\\s*>/i.test(lastHtml)},htmlEnd:\${/<\\/html\\s*>/i.test(lastHtml)}} errors=\${errors.join(" | ")} raw[0:500]=\${lastHtml.slice(0, 500).replace(/\\r?\\n/g, "\\\\n")} raw[-300:]=\${lastHtml.slice(-300).replace(/\\r?\\n/g, "\\\\n")}\`
    );
    for (let repairAttempt = 0; repairAttempt < 2; repairAttempt++) {
      attempts++;
      const repaired = await callLLM([
        { role: "system", content: GAME_SYSTEM_PROMPT },
        { role: "user", content: GAME_REPAIR_TASK_PROMPT + `\n${prompt}\n\nأخطاء الفحص الآلي:\n- ${errors.join("\n- ")}\n\nالكود الحالي:\n${checked.html || lastHtml}` },
      ], { maxTokens: 4096, temperature: 0.2 });
      lastProvider = repaired;
      lastHtml = repaired.text;
      checked = inspectGeneratedGame(lastHtml);
      if (checked.ok) return { html: secureGameHtml(checked.html), provider: repaired.provider, model: repaired.model, attempts, plan: planResult.text };
      errors = checked.errors;
      if (!checked.ok) {
        console.warn(
          \`[game-validation] provider=\${repaired.provider}/\${repaired.model} attempt=\${attempts} chars=\${lastHtml.length} has={doctype:\${/^\\s*<!doctype html/i.test(lastHtml)},html:\${/<html[\\s>]/i.test(lastHtml)},head:\${/<head[\\s>]/i.test(lastHtml)},body:\${/<body[\\s>]/i.test(lastHtml)},bodyEnd:\${/<\\/body\\s*>/i.test(lastHtml)},htmlEnd:\${/<\\/html\\s*>/i.test(lastHtml)}} errors=\${errors.join(" | ")} raw[0:500]=\${lastHtml.slice(0, 500).replace(/\\r?\\n/g, "\\\\n")} raw[-300:]=\${lastHtml.slice(-300).replace(/\\r?\\n/g, "\\\\n")}\`
        );
      }
    }
  }

  throw new Error(`تعذر إنتاج لعبة اجتازت الفحص بعد ${attempts} محاولات إصلاح/توليد. آخر فحوصات: ${errors.join(" | ").slice(0, 900)}. آخر مزود: ${lastProvider.provider}/${lastProvider.model}`);
}
