import vm from "node:vm";
import { callLLM, type LLMResult } from "@/lib/providers";

export const GAME_SYSTEM_PROMPT = `أنت مطور ألعاب JavaScript. أخرج JavaScript فقط (ليس HTML)، بلا Markdown أو fences أو شرح. سيضع النظام كودك داخل صفحة HTML مجهزة مسبقاً فيها canvas#game وdiv#hud وdiv#overlay وbutton#start وأزرار [data-key="left|right|jump|attack"]. استخدم هذه العناصر فقط. خزّن #overlay في متغير overlay. عند بدء اللعب اجعل overlay.style.display="none"، وعند الفوز أو الخسارة اجعله "block". حدّث نص الرسالة عبر #message.textContent فقط؛ لا تغيّر #overlay.textContent أو innerHTML ولا تزل زر #start من DOM. اصنع لعبة منصات عربية قابلة للعب: لاعب مع جاذبية وقفز وتصادم، 3 مراحل تختلف في الخلفية والسرعة والعقبات، مفاتيح وأعداء، وزعيم نهائي في المرحلة الثالثة، صحة ونقاط وفوز وخسارة وإعادة لعب. زد level أو stage عند إكمال مفاتيح كل مرحلة وحدّث HUD بالمرحلة الحالية. اربط لوحة المفاتيح واللمس عبر keydown/keyup وpointerdown/pointerup. يجب أن تقرأ دوال الحركة keys.left وkeys.right كي تحرك أزرار اللمس اللاعب، إلى جانب الأسهم وWASD. حوّل قيم الحركة إلى boolean باستخدام !! حتى لا تصبح السرعة NaN عند عدم الضغط. عرّف كل المتغيرات، هيّئ اللاعب قبل أول إطار، وارسم اللاعب كل frame باستخدام x.fillRect(p.x,p.y,p.w,p.h)، وتأكد أن أول frame يعمل بعد الضغط على زر البدء. كود موجز جداً (أقل من 2200 حرف إن أمكن)، بلا مكتبات أو شبكة أو تخزين أو parent/top أو alert. لا تستخدم فاصلة عربية خارج النصوص المقتبسة في JavaScript. `;

export const GAME_EXAMPLE_PROMPT = "";

export const GAME_PLAN_SYSTEM_PROMPT = `أنت مصمم ألعاب. أخرج خطة عربية موجزة من 5 إلى 8 نقاط فقط، بلا كود أو HTML. وضّح المراحل الثلاث والتحكم والأعداء والزعيم والفوز والخسارة والواجهة.`;

export const GAME_PLAN_TASK_PROMPT = `اكتب خطة عربية قصيرة جداً (حد أقصى 8 نقاط، بلا كود): فكرة اللعب، تحكم اللاعب، آلية المراحل الثلاث واختلافها، الأعداء/الزعيم، الفوز والخسارة، الواجهات وHUD. لا تكرر نص الطلب.
الطلب:
`;

export const GAME_BUILD_TASK_PROMPT = `اكتب كود JavaScript فقط، كـ IIFE واحدة. استخدم canvas#game و#hud و#overlay و#message و#start وأزرار [data-key]. حدّث #message فقط ولا تستبدل محتوى #overlay أو تحذف زر #start. أخفِ overlay.style.display="none" عند البدء وأظهره مجدداً عند الفوز أو الخسارة بقيمة "block". أضف ثلاثة مستويات، مفاتيح، أعداء، زعيماً نهائياً، تحكماً لمسياً ولوحة مفاتيح، وبداية وفوز وخسارة وإعادة لعب. ارسم اللاعب كل frame بوضوح عبر x.fillRect(p.x,p.y,p.w,p.h). اجعل دوال الحركة تقرأ keys.left وkeys.right بالإضافة إلى مفاتيح الكيبورد، واستخدم !! لتحويل القيم إلى true/false قبل الطرح. يجب أن يظهر level++ أو stage++ في انتقال المرحلة، وأن يتغير HUD. لا تكتب HTML أو CSS أو fences. لا تتجاوز 2200 حرف إن أمكن، واجعل كل المتغيرات معرفة واللاعب مهيأ قبل loop().`;

export const GAME_REPAIR_TASK_PROMPT = `أعد كتابة JavaScript فقط كـ IIFE كاملة ومختصرة (≤2200 حرف قدر الإمكان). أصلح كل أخطاء SyntaxError ووقت التشغيل المذكورة، وتأكد من رسم اللاعب كل frame باستخدام x.fillRect(p.x,p.y,p.w,p.h). استخدم canvas#game و#hud و#overlay و#message و#start وأزرار [data-key]. حافظ على زر #start متصلاً بالواجهة وحدّث #message فقط. أخفِ overlay عند بدء اللعب وأظهره عند الفوز والخسارة. هيّئ اللاعب قبل أول frame، وعرّف كل المتغيرات، وأضف pointerdown/pointerup فعلياً، وتأكد أن keys.left وkeys.right تؤثران فعلياً في الحركة وأن السرعة لا تصبح NaN عند عدم الضغط، وانتقالاً صريحاً بين المراحل باستخدام level++ أو stage++. لا تكتب HTML أو CSS أو شرحاً أو fences.`;

function assembleGameHtml(raw: string, title: string): string {
  const trimmed = raw.trim().replace(/^```(?:javascript|js|html)?\s*/i, "").replace(/\s*```\s*$/, "").trim();
  const modelScript = /<!doctype html|<html[\s>]/i.test(trimmed)
    ? extractInlineGameScript(extractGameHtml(trimmed))
    : trimmed;
  const safeTitle = title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const script = modelScript.replace(/<\/script/gi, "<\\/script");
  const overlayShim = "(function(){var o=document.getElementById('overlay'),m=document.getElementById('message');if(!o||!m)return;function desc(el,key){var p=el;while(p){var d=Object.getOwnPropertyDescriptor(p,key);if(d)return d;p=Object.getPrototypeOf(p)}return null}var td=desc(o,'textContent'),id=desc(o,'innerHTML');Object.defineProperty(o,'textContent',{configurable:true,get:function(){return td&&td.get?td.get.call(o):m.textContent},set:function(v){m.textContent=String(v)}});Object.defineProperty(o,'innerHTML',{configurable:true,get:function(){return id&&id.get?id.get.call(o):m.textContent},set:function(v){m.textContent=String(v)}})})();";
  return [
    "<!doctype html>",
    '<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><title>' + safeTitle + '</title><style>*{box-sizing:border-box}body{margin:0;background:#101820;color:#fff;font: bold 18px system-ui;text-align:center;touch-action:none}#hud{padding:10px;display:flex;justify-content:space-around}canvas{display:block;width:min(100vw,900px);height:auto;aspect-ratio:16/9;margin:auto;background:#267d83;touch-action:none}#controls{display:flex;justify-content:space-around;gap:8px;padding:12px}button{font:bold 20px system-ui;min-width:64px;height:58px;border:2px solid #ffe19a;border-radius:14px;background:#315c61;color:#fff;touch-action:none}#overlay{position:absolute;inset:20% 8% auto;background:#172a32ee;padding:18px;border-radius:18px;z-index:2}#overlay[hidden]{display:none}</style></head>',
    '<body><div id="hud">الصحة <span id="hp">3</span> · النقاط <span id="score">0</span> · المرحلة <span id="stage">1</span></div><canvas id="game" width="800" height="450"></canvas><div id="controls"><button data-key="left">◀</button><button data-key="right">▶</button><button data-key="jump">قفز</button><button data-key="attack">هجوم</button></div><div id="overlay"><p id="message">رحلة حارس النيل</p><button id="start">ابدأ</button></div>',
    "<script>" + overlayShim + "</script>",
    "<script>",
    script,
    "</script></body></html>",
  ].join("\n");
}
function extractInlineGameScript(html: string): string {
  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
  return scripts[scripts.length - 1]?.[1] ?? "";
}

export type GameCodeCheck = { ok: boolean; errors: string[]; html: string };

export function extractGameHtml(raw: string): string {
  const value = raw.trim().replace(/^```(?:html)?\s*/i, "").replace(/\s*```\s*$/, "").trim();
  const lower = value.toLowerCase();
  const start = lower.indexOf("<!doctype html");
  const alt = lower.indexOf("<html");
  let html = (start >= 0 ? value.slice(start) : alt >= 0 ? value.slice(alt) : value).trim();
  // Normalize a missing head wrapper when the model already supplied a valid body boundary.
  if (!/<head[\s>]/i.test(html) && /<body[\s>]/i.test(html)) {
    const htmlOpen = html.match(/<html[\s>][^>]*>/i);
    const bodyAt = html.search(/<body[\s>]/i);
    if (htmlOpen && bodyAt > htmlOpen.index! + htmlOpen[0].length) {
      const at = htmlOpen.index! + htmlOpen[0].length;
      html = html.slice(0, at) + "\n<head>\n" + html.slice(at, bodyAt) + "\n</head>\n" + html.slice(bodyAt);
    }
  }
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

function testGeneratedGameRuntime(scriptSource: string): string[] {
  const errors: string[] = [];
  const drawErrors: string[] = [];
  let nextFrame: unknown = null;
  type MockElement = {
    style: Record<string, unknown>;
    isConnected: boolean;
    children: unknown[];
    dataset: Record<string, string>;
    listeners: Record<string, (event?: unknown) => void>;
    onpointerdown?: (event?: unknown) => void;
    onpointerup?: (event?: unknown) => void;
    onclick?: (event?: unknown) => void;
    innerHTML: string;
    textContent: string;
    value: string;
    width: number;
    height: number;
    getContext: () => unknown;
    getBoundingClientRect: () => { x: number; y: number; left: number; top: number; right: number; bottom: number; width: number; height: number };
    addEventListener: (type: string, handler: (event?: unknown) => void) => void;
    removeEventListener: () => void;
    appendChild: () => void;
    remove: () => void;
    setAttribute: () => void;
    getAttribute: () => null;
    setPointerCapture: () => void;
    focus: () => void;
    click: () => void;
    classList: { add: () => void; remove: () => void; toggle: () => void; contains: () => boolean };
  };
  const finiteArgs = (name: string, args: unknown[]) => {
    if (args.some((value) => typeof value !== "number" || !Number.isFinite(value))) drawErrors.push(name + " received a non-finite coordinate");
  };
  const context = new Proxy({
    fillRect: (...args: unknown[]) => finiteArgs("fillRect", args.slice(0, 4)),
    clearRect: (...args: unknown[]) => finiteArgs("clearRect", args.slice(0, 4)),
    strokeRect: (...args: unknown[]) => finiteArgs("strokeRect", args.slice(0, 4)),
    arc: (...args: unknown[]) => finiteArgs("arc", args.slice(0, 5)),
    moveTo: (...args: unknown[]) => finiteArgs("moveTo", args.slice(0, 2)),
    lineTo: (...args: unknown[]) => finiteArgs("lineTo", args.slice(0, 2)),
    fillText: (...args: unknown[]) => finiteArgs("fillText", args.slice(1, 3)),
    measureText: () => ({ width: 0 }),
    createLinearGradient: () => ({ addColorStop: () => undefined }),
    createRadialGradient: () => ({ addColorStop: () => undefined }),
    createPattern: () => null,
    getImageData: () => ({ data: new Uint8ClampedArray(4), width: 1, height: 1 }),
  } as Record<string, unknown>, {
    get(target, key) { return key in target ? target[key as string] : () => undefined; },
    set(target, key, value) { target[key as string] = value; return true; },
  });
  const makeElement = (): MockElement => {
    const node = {
      style: {}, isConnected: true, children: [], dataset: {}, listeners: {}, innerHTML: "", textContent: "", value: "", width: 800, height: 450,
      getContext: () => context,
      getBoundingClientRect: () => ({ x: 0, y: 0, left: 0, top: 0, right: 800, bottom: 450, width: 800, height: 450 }),
      addEventListener: (type: string, handler: (event?: unknown) => void) => { node.listeners[type] = handler; },
      removeEventListener: () => undefined, appendChild: () => undefined, remove: () => undefined,
      setAttribute: () => undefined, getAttribute: () => null, setPointerCapture: () => undefined,
      focus: () => undefined, click: () => undefined,
      classList: { add: () => undefined, remove: () => undefined, toggle: () => undefined, contains: () => false },
    } as MockElement;
    return node;
  };
  const nodes: Record<string, MockElement> = {
    game: makeElement(), hud: makeElement(), overlay: makeElement(), start: makeElement(), message: makeElement(),
    hp: makeElement(), score: makeElement(), stage: makeElement(),
  };
  const buttons = ["left", "right", "jump", "attack"].map((key) => { const b = makeElement(); b.dataset.key = key; return b; });
  Object.defineProperty(nodes.overlay, "textContent", { configurable: true, get: () => "", set: () => { nodes.start.isConnected = false; } });
  Object.defineProperty(nodes.overlay, "innerHTML", { configurable: true, get: () => "", set: () => { nodes.start.isConnected = false; } });
  (context as Record<string, unknown>).canvas = nodes.game;
  const documentStub = {
    querySelector: (selector: string) => selector === "canvas" || selector === "#game" ? nodes.game :
      selector === "#hud" ? nodes.hud : selector === "#overlay" ? nodes.overlay : selector === "#start" ? nodes.start : selector === "#message" ? nodes.message : makeElement(),
    querySelectorAll: () => buttons,
    getElementById: (id: string) => nodes[id] ?? makeElement(),
    createElement: () => makeElement(),
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    body: makeElement(),
    documentElement: makeElement(),
    visibilityState: "visible",
  };
  const noop = () => undefined;
  const sandbox: Record<string, unknown> = {
    document: documentStub, innerWidth: 800, innerHeight: 600, onresize: null, onkeydown: null, onkeyup: null,
    navigator: { userAgent: "ChatGPT Game Smoke", maxTouchPoints: 1 }, performance: { now: () => 0 },
    requestAnimationFrame: (callback: unknown) => { if (typeof callback === "function") nextFrame = callback; return 1; },
    cancelAnimationFrame: noop, setTimeout: () => 1, clearTimeout: noop, setInterval: () => 1, clearInterval: noop,
    addEventListener: noop, removeEventListener: noop,
    getComputedStyle: () => ({ getPropertyValue: () => "" }),
    matchMedia: () => ({ matches: false, addListener: noop, addEventListener: noop }),
    console: { log: noop, warn: noop, error: noop }, Math, Date, JSON,
  };
  sandbox.window = sandbox;
  try { vm.runInNewContext(scriptSource, sandbox, { timeout: 700 }); }
  catch (error) { errors.push("فشل تهيئة اللعبة: " + (error instanceof Error ? error.message : String(error)).slice(0, 180)); }
  try {
    if (!nodes.start.isConnected) errors.push("تم حذف زر البدء/إعادة اللعب من DOM عند تحديث شاشة البداية.");
    const click = nodes.start.listeners.click ?? nodes.start.onclick;
    if (nodes.start.isConnected && click) click({ preventDefault: noop });
    else if (typeof sandbox.onkeydown === "function") (sandbox.onkeydown as (event: unknown) => void)({ code: "Enter", key: "Enter", preventDefault: noop });
    if (typeof nextFrame === "function") (nextFrame as () => void)();
    if (nodes.overlay.style.display !== "none") errors.push("شاشة البداية لم تُخفَ بعد الضغط على زر البدء.");
    const rightButton = buttons[1];
    const rightHandler = rightButton.listeners.pointerdown ?? rightButton.onpointerdown;
    if (typeof rightHandler !== "function") errors.push("زر اللمس لليمين لا يملك معالج pointerdown.");
    else {
      rightHandler({ preventDefault: noop });
      if (typeof nextFrame === "function") (nextFrame as () => void)();
    }
    if (drawErrors.length) errors.push("إحداثيات الرسم غير صالحة: " + drawErrors[0]);
  } catch (error) { errors.push("فشل أول إطار/اختبار لمس بعد البدء: " + (error instanceof Error ? error.message : String(error)).slice(0, 180)); }
  return errors;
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
  if (scripts.length && errors.length === 0) {
    const allScript = scripts.join("\n");
    if (!/keys\.left|keys\[['"]left['"]\]/i.test(allScript) || !/keys\.right|keys\[['"]right['"]\]/i.test(allScript)) {
      errors.push("أزرار اللمس لليسار واليمين غير مرتبطة فعلياً بحركة اللاعب (يجب قراءة keys.left وkeys.right).");
    }
    if (!/overlay\.style\.display\s*=\s*["\x27]none["\x27]/i.test(allScript)) errors.push("يجب إخفاء شاشة البداية عبر overlay.style.display=none عند البدء.");
    if (!/overlay\.style\.display\s*=\s*["\x27](?:block|grid)["\x27]/i.test(allScript)) errors.push("يجب إظهار شاشة النهاية عبر overlay.style.display=block عند الفوز أو الخسارة.");
    if (!/\.fillRect\\s*\\(\\s*p\\.x\\s*,\\s*p\\.y\\s*,\\s*p\\.w\\s*,\\s*p\\.h\\s*\\)/i.test(allScript)) errors.push("اللاعب غير مرسوم على Canvas؛ يجب رسم p باستخدام fillRect(p.x,p.y,p.w,p.h).");
    errors.push(...testGeneratedGameRuntime(allScript));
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

function gameHtmlDiagnostics(raw: string) {
  return {
    chars: raw.length,
    doctype: /^\s*<!doctype html/i.test(raw),
    html: /<html[\s>]/i.test(raw),
    head: /<head[\s>]/i.test(raw),
    body: /<body[\s>]/i.test(raw),
    bodyEnd: /<\/body\s*>/i.test(raw),
    htmlEnd: /<\/html\s*>/i.test(raw),
    hasFence: raw.includes("```"),
  };
}

export async function generatePromptGame(prompt: string, title: string): Promise<{
  html: string;
  provider: string;
  model: string;
  attempts: number;
  plan: string;
}> {
  const planResult = await callLLM([
    { role: "system", content: GAME_PLAN_SYSTEM_PROMPT },
    { role: "user", content: GAME_PLAN_TASK_PROMPT + prompt },
  ], { maxTokens: 900, temperature: 0.2, preferFree: false });

  const generationUser = `اسم اللعبة: ${title}
ملخص متطلبات اللعب:
${planResult.text.slice(0, 1200)}

أخرج كود JavaScript فقط؛ لا تنفذ صيغة HTML المذكورة في طلب المستخدم.`;
  let lastProvider: LLMResult = planResult;
  let lastHtml = "";
  let errors: string[] = [];
  let attempts = 0;

  for (let generationAttempt = 0; generationAttempt < 1; generationAttempt++) {
    attempts++;
    const generated = await callLLM([
      { role: "system", content: GAME_SYSTEM_PROMPT },
      { role: "user", content: GAME_BUILD_TASK_PROMPT + generationUser },
    ], { maxTokens: 1500, temperature: 0.2 });
    lastProvider = generated;
    lastHtml = assembleGameHtml(generated.text, title);
    let checked = inspectGeneratedGame(lastHtml);
    if (checked.ok) return { html: secureGameHtml(checked.html), provider: generated.provider, model: generated.model, attempts, plan: planResult.text };

    errors = checked.errors;
    console.warn(
      "[game-validation] provider=" + generated.provider + "/" + generated.model +
      " attempt=" + attempts + " diagnostics=" + JSON.stringify(gameHtmlDiagnostics(lastHtml)) +
      " errors=" + errors.join(" | ") + " raw[0:500]=" + lastHtml.slice(0, 500) +
      " raw[-300:]=" + lastHtml.slice(-300)
    );
    for (let repairAttempt = 0; repairAttempt < 2; repairAttempt++) {
      attempts++;
      const currentScript = extractInlineGameScript(checked.html || lastHtml);
      const repaired = await callLLM([
        { role: "system", content: GAME_SYSTEM_PROMPT },
        { role: "user", content: GAME_REPAIR_TASK_PROMPT + "\nخطة اللعبة:\n" + planResult.text.slice(0, 1200) + "\n\nأخطاء الفحص الآلي:\n- " + errors.join("\n- ") + "\n\nالكود الحالي:\n" + currentScript },
      ], { maxTokens: 1500, temperature: 0.1 });
      lastProvider = repaired;
      lastHtml = assembleGameHtml(repaired.text, title);
      checked = inspectGeneratedGame(lastHtml);
      if (checked.ok) return { html: secureGameHtml(checked.html), provider: repaired.provider, model: repaired.model, attempts, plan: planResult.text };
      errors = checked.errors;
      if (!checked.ok) {
        console.warn(
          "[game-validation] provider=" + repaired.provider + "/" + repaired.model +
          " attempt=" + attempts + " diagnostics=" + JSON.stringify(gameHtmlDiagnostics(lastHtml)) +
          " errors=" + errors.join(" | ") + " raw[0:500]=" + lastHtml.slice(0, 500) +
          " raw[-300:]=" + lastHtml.slice(-300)
        );
      }
    }
  }

  throw new Error(`تعذر إنتاج لعبة اجتازت الفحص بعد ${attempts} محاولات إصلاح/توليد. آخر فحوصات: ${errors.join(" | ").slice(0, 900)}. آخر مزود: ${lastProvider.provider}/${lastProvider.model}`);
}
