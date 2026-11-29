import vm from "node:vm";
import { callLLM, type LLMResult } from "@/lib/providers";

export const GAME_SYSTEM_PROMPT = `أنت استوديو ألعاب HTML5 احترافي داخل BuildApp، ولست مولّد صفحات أو قوالب شكلية. مهمتك إنتاج لعبة أصلية كاملة وجميلة ومتعددة المراحل، قابلة للعب فعلياً داخل iframe معزول وعلى الهاتف والكمبيوتر.

قواعد إخراج صارمة:
1) أخرج مستند HTML واحداً مستقلاً فقط يبدأ بـ <!doctype html>، وكل CSS وJavaScript داخله. لا Markdown ولا أسوار كود ولا شرح خارج HTML.
2) لا تستخدم أي مكتبات أو CDN أو صور أو خطوط أو ملفات أو موارد خارجية. ارسم الأصول بنفسك عبر Canvas أو CSS/SVG inline. يجب أن تعمل اللعبة دون شبكة بعد فتح الملف.
3) ممنوع fetch وXMLHttpRequest وWebSocket وEventSource وsendBeacon وأي اتصال خارجي أو تحميل خارجي. ممنوع localStorage وsessionStorage وcookies وواجهات تتطلب same-origin.
4) اصنع لعبة فعلية ذات حلقة لعب مستمرة عبر requestAnimationFrame أو مؤقت مناسب، مع تحديث ورسم وفحص تصادمات/أحداث واضح. لا تجعلها مجرد قائمة أو قصة أو محاكاة ثابتة.
5) اللعبة يجب أن تحتوي 3 مراحل متميزة على الأقل، مع تقدم حقيقي بينها: صعوبة/أهداف/خريطة/أنماط أعداء/ميكانيكيات تتغير، وشاشة انتقال أو إعلان المرحلة. لا تكتفِ بكتابة رقم المرحلة.
6) أضف شاشة بداية تشرح الهدف والتحكم، وحالات لعب/إيقاف مؤقت إن أمكن، وشاشة فوز وشاشة خسارة، وزر إعادة تشغيل يعمل فعلاً.
7) دعم لوحة المفاتيح (keydown/keyup) واللمس (pointer أو touch) إلزامي. وفر أزرار لمس ظاهرة وكبيرة، لا تعتمد على hover، وامنع تمرير الصفحة أثناء اللعب. اجعل pointer events مناسبة لـ iOS وAndroid.
8) واجهة عربية RTL افتراضياً، متجاوبة، بتصميم متقن: ألوان متناسقة، تدرجات/إضاءة، HUD للنقاط/الصحة/المرحلة، تعليمات مختصرة، حالات واضحة، ورسوم ذات شخصية. حافظ على الأداء وراعِ DPR وتغيير حجم الشاشة.
9) لا تستخدم alert أو prompt أو confirm. لا تضع أي كود يخرج من إطار اللعبة أو يقرأ parent/top أو يرسل بيانات.
10) اهتم بجودة اللعب: هدف مفهوم، استجابة تحكم جيدة، منحنى صعوبة متدرج، مكافآت/مخاطر، اصطدامات عادلة، وتوازن قابل للفوز.
11) لا تضحِّ بجودة التصميم لتقليل الكود. اكتب كوداً واضحاً ومتيناً مع أسماء متغيرات مفهومة، وتهيئة وإعادة ضبط كاملة للحالة.
12) أخرج HTML كاملاً فقط. يجب أن يكون قابلاً للمعاينة مباشرة داخل iframe sandbox=\"allow-scripts\" من دون صلاحيات same-origin.`;

export const GAME_EXAMPLE_PROMPT = `مثال مرجعي لمستوى الجودة المطلوب (استلهم مستوى التفصيل فقط ولا تنسخ اللعبة حرفياً):
"حراس الواحة": لعبة أكشن/مغامرة من أعلى الشاشة. يتحكم اللاعب بحارس صغير يحمي نواة الواحة من مخلوقات الظل. المرحلة الأولى: اجمع 6 بلورات وتفادَ المخلوقات البطيئة. المرحلة الثانية: افتح بوابات الطاقة واجمع 8 بلورات مع أعداء أسرع. المرحلة الثالثة: واجه حارس الظل الكبير، تفادَ موجاته، واضربه عندما تظهر نافذة ضعف. لكل مرحلة خلفية وألوان وعقبات وسرعة مختلفة. استخدم عصا تحكم لمس افتراضية وأزرار هجوم وقفز، مع WASD والأسهم وSpace للكمبيوتر. اعرض الصحة والطاقة والنقاط والمرحلة. شاشة بداية سينمائية، انتقال بين المراحل، فوز عند هزيمة الزعيم، خسارة عند نفاد الصحة، وزر إعادة اللعب. رسومات Canvas أصلية وجزيئات وتأثيرات بسيطة وصوت اختياري مولد برمجياً مع زر كتم. اجعل التجربة ممتازة على شاشة هاتف عمودية."
`;

export const GAME_PLAN_TASK_PROMPT = `حلّل طلب اللعبة التالي قبل كتابة الكود. اكتب خطة تنفيذ قصيرة ومنظمة بالعربية فقط، وليست HTML:
- الفكرة والهدف وقواعد الفوز والخسارة.
- الشخصية والبيئة والعناصر التفاعلية.
- وصف 3 مراحل مختلفة على الأقل وكيفية الانتقال بينها.
- تحكم لوحة المفاتيح وتحكم اللمس.
- واجهات البداية واللعب والانتقال والفوز والخسارة وإعادة التشغيل.
- HUD ومؤثرات بصرية وأسلوب فني مناسب.
- تصميم حلقة اللعب والتصادمات والتوازن.
لا تكتب الكود الآن. إذا كان الطلب غامضاً، اتخذ قرارات تصميمية معقولة ولا تسأل المستخدم.
طلب المستخدم:
`;

export const GAME_BUILD_TASK_PROMPT = `أنشئ اللعبة الآن كملف HTML كامل واحد وفق الخطة التالية وطلب المستخدم. اعتبر مثال الجودة المرجعي أدناه توجيهاً لا قالباً يجب نسخه. طبّق كل شروط system حرفياً، وخصوصاً المراحل الثلاث الفعلية، حلقة اللعب، touch + keyboard، البداية والنهاية وإعادة التشغيل، وعدم الاتصال بالشبكة. أخرج HTML فقط:
[خطة اللعبة]
`;

export const GAME_REPAIR_TASK_PROMPT = `أصلح اللعبة الحالية مع الحفاظ على فكرتها وتصميمها. يجب أن تعالج كل أخطاء الفحص المذكورة، وألا تزيل المراحل أو التحكم أو شاشات الحالة أو حلقة اللعب. أعد ملف HTML كاملاً من أول <!doctype html> حتى </html> فقط، دون Markdown أو شرح.
[طلب المستخدم]
`;

export type GameCodeCheck = { ok: boolean; errors: string[]; html: string };

export function extractGameHtml(raw: string): string {
  const fenced = raw.match(/```(?:html)?\s*([\s\S]*?)```/i);
  const value = (fenced?.[1] ?? raw).trim();
  const lower = value.toLowerCase();
  const start = lower.indexOf("<!doctype html");
  const alt = lower.indexOf("<html");
  const html = (start >= 0 ? value.slice(start) : alt >= 0 ? value.slice(alt) : value).trim();
  if (!/^<!doctype html/i.test(html) || !/<html[\s>]/i.test(html) || !/<head[\s>]/i.test(html) || !/<body[\s>]/i.test(html)) {
    throw new Error("لم يرجع المزود مستند HTML كاملاً يحتوي doctype وhead وbody.");
  }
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
  ], { maxTokens: 1800, temperature: 0.35, preferFree: false });

  const generationUser = `اسم اللعبة: ${title}
طلب المستخدم:
${prompt}

خطة التنفيذ:
${planResult.text}

مثال مرجعي للجودة (استلهم الجودة ولا تنسخ):
${GAME_EXAMPLE_PROMPT}`;
  let lastProvider: LLMResult = planResult;
  let lastHtml = "";
  let errors: string[] = [];
  let attempts = 0;

  for (let generationAttempt = 0; generationAttempt < 2; generationAttempt++) {
    attempts++;
    const generated = await callLLM([
      { role: "system", content: GAME_SYSTEM_PROMPT },
      { role: "user", content: GAME_BUILD_TASK_PROMPT + generationUser + (generationAttempt ? "\n\nهذه إعادة توليد بعد فشل محاولة سابقة. ارفع الالتزام بالشروط وتجنب أسباب الفشل السابقة." : "") },
    ], { maxTokens: 4096, temperature: generationAttempt ? 0.55 : 0.72 });
    lastProvider = generated;
    lastHtml = generated.text;
    let checked = inspectGeneratedGame(lastHtml);
    if (checked.ok) return { html: secureGameHtml(checked.html), provider: generated.provider, model: generated.model, attempts, plan: planResult.text };

    errors = checked.errors;
    console.warn(
      `[game-validation] provider=${generated.provider}/${generated.model} attempt=${attempts} errors=${errors.join(" | ")} raw[0:500]=${lastHtml.slice(0, 500).replace(/\\r?\\n/g, "\\\\n")}`
    );
    for (let repairAttempt = 0; repairAttempt < 2; repairAttempt++) {
      attempts++;
      const repaired = await callLLM([
        { role: "system", content: GAME_SYSTEM_PROMPT },
        { role: "user", content: GAME_REPAIR_TASK_PROMPT + `\n${prompt}\n\nأخطاء الفحص الآلي:\n- ${errors.join("\n- ")}\n\nالكود الحالي:\n${checked.html || lastHtml}` },
      ], { maxTokens: 2048, temperature: 0.25 });
      lastProvider = repaired;
      lastHtml = repaired.text;
      checked = inspectGeneratedGame(lastHtml);
      if (checked.ok) return { html: secureGameHtml(checked.html), provider: repaired.provider, model: repaired.model, attempts, plan: planResult.text };
      errors = checked.errors;
      if (!checked.ok) {
        console.warn(
          `[game-validation] provider=${repaired.provider}/${repaired.model} attempt=${attempts} errors=${errors.join(" | ")} raw[0:500]=${lastHtml.slice(0, 500).replace(/\\r?\\n/g, "\\\\n")}`
        );
      }
    }
  }

  throw new Error(`تعذر إنتاج لعبة اجتازت الفحص بعد ${attempts} محاولات إصلاح/توليد. آخر فحوصات: ${errors.join(" | ").slice(0, 900)}. آخر مزود: ${lastProvider.provider}/${lastProvider.model}`);
}
