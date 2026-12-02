"use client";

import { useCallback, useEffect, useState } from "react";

type GatewayInfo = {
  token: string;
  owner: string;
  openaiBase: string;
  anthropicBase: string;
  models: { provider: string; model: string; label: string }[];
  providersCount: number;
};

// ============ صفحة بوابة الذكاء الاصطناعي المجانية ============
// نفس فكرة فيديو FreeLLMAP: صفحة واحدة فيها Base URL + مفتاح موحد + خطوات
// الربط بأي عمود خارجي — لكن بوابة المشروع نفسها على سيرفر Railway،
// ومفاتيح المزودين بتتضاف من تبويب المفاتيح في المنصة الرئيسية.

function CopyChip({ label, value, mask }: { label: string; value: string; mask?: boolean }) {
  const [copied, setCopied] = useState(false);
  const [shown, setShown] = useState(!mask);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2">
      <span className="text-xs text-zinc-400 whitespace-nowrap">{label}</span>
      <code className="text-sm text-emerald-300 font-mono flex-1 truncate" dir="ltr">
        {shown ? value : "•".repeat(Math.min(value.length, 28))}
      </code>
      {mask && (
        <button
          onClick={() => setShown((s) => !s)}
          className="text-xs text-zinc-400 hover:text-zinc-200 px-1.5"
          type="button"
        >
          {shown ? "إخفاء" : "إظهار"}
        </button>
      )}
      <button
        onClick={copy}
        className="rounded bg-emerald-600/90 hover:bg-emerald-600 text-white text-xs px-2 py-1 whitespace-nowrap"
        type="button"
      >
        {copied ? "تم النسخ ✓" : "نسخ"}
      </button>
    </div>
  );
}

export default function GatewayPage() {
  const [info, setInfo] = useState<GatewayInfo | null>(null);
  const [origin, setOrigin] = useState("");
  const [error, setError] = useState("");
  const [rotating, setRotating] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/llm/token", { cache: "no-store" });
      if (!res.ok) throw new Error(`حالة ${res.status}`);
      setInfo(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "فشل تحميل بيانات البوابة");
    }
  }, []);

  useEffect(() => {
    setOrigin(window.location.origin);
    void load();
  }, [load]);

  const rotate = async () => {
    if (!confirm("هتدوّر مفتاح البوابة؟ المفتاح القديم هيبطل فوراً وأي أداة متوصلة هتفصل.")) return;
    setRotating(true);
    try {
      const res = await fetch("/api/llm/token", { method: "POST" });
      if (!res.ok) throw new Error(`حالة ${res.status}`);
      setInfo(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "فشل التدوير");
    } finally {
      setRotating(false);
    }
  };

  const fullOpenai = origin ? `${origin}${info?.openaiBase ?? "/api/llm/v1"}` : "…";
  const fullAnthropic = origin ? `${origin}${info?.anthropicBase ?? "/api/llm"}` : "…";

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 px-4 py-8" dir="rtl">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold">بوابة الذكاء الاصطناعي المجانية</h1>
            <p className="text-sm text-zinc-400 mt-1">
              بوابة المشروع نفسها — مفتاح موحد يوصل بمفاتيحك المجانية بالدوران والفشل التسلسلي
            </p>
          </div>
          <a
            href="/"
            className="rounded-lg border border-zinc-700 px-3 py-2 text-sm hover:bg-zinc-900"
          >
            رجوع للمنصة
          </a>
        </header>

        {error && (
          <div className="rounded-lg border border-red-900 bg-red-950/50 px-4 py-3 text-sm text-red-200">
            {error} —{" "}
            <a href="/login" className="underline">
              سجّل الدخول الأول
            </a>
          </div>
        )}

        {/* بيانات الربط */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-3">
          <h2 className="font-semibold text-lg">بيانات الربط</h2>
          <CopyChip label="OpenAI-compatible Base URL" value={fullOpenai} />
          <CopyChip label="Anthropic/Claude Base URL" value={fullAnthropic} />
          <CopyChip label="مفتاح البوابة (API Key)" value={info?.token ?? "…"} mask />
          <div className="flex items-center justify-between gap-3 flex-wrap pt-1">
            <span className="text-xs text-zinc-400">
              حساب المالك المسجل: <code dir="ltr" className="text-zinc-300">{info?.owner ?? "…"}</code>
            </span>
            <button
              onClick={rotate}
              disabled={rotating || !info}
              className="rounded border border-amber-700 bg-amber-900/40 hover:bg-amber-900/70 text-amber-200 text-xs px-3 py-1.5 disabled:opacity-50"
              type="button"
            >
              {rotating ? "جاري التدوير…" : "تدوير المفتاح"}
            </button>
          </div>
        </section>

        {/* الموديلات المفعلة */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
          <h2 className="font-semibold text-lg mb-2">
            الموديلات المتاحة عبر البوابة
            <span className="text-sm font-normal text-zinc-400 mr-2">
              ({info?.providersCount ?? 0} مزوّد / {info?.models.length ?? 0} مفتاح)
            </span>
          </h2>
          {info && info.models.length > 0 ? (
            <ul className="text-sm space-y-1.5">
              {info.models.map((m, i) => (
                <li key={i} className="flex gap-2 items-baseline">
                  <span className="text-emerald-400 font-mono text-xs" dir="ltr">
                    {m.model}
                  </span>
                  <span className="text-zinc-400">
                    عبر {m.provider} {m.label ? `— ${m.label}` : ""}
                  </span>
                </li>
              ))}
              <li className="flex gap-2 items-baseline">
                <span className="text-emerald-400 font-mono text-xs" dir="ltr">auto</span>
                <span className="text-zinc-400">اختيار تلقائي بالدوران</span>
              </li>
            </ul>
          ) : (
            <p className="text-sm text-zinc-400">
              لسه مفيش مفاتيح مفعلة — أضف مفتاح مجاني من الخطوة الأولى تحت وهتظهر هنا فوراً.
            </p>
          )}
        </section>

        {/* خطوات الربط */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-4">
          <h2 className="font-semibold text-lg">خطوات التشغيل (نفس خطوات الفيديو)</h2>

          <div className="rounded-lg border border-zinc-800 p-3 space-y-1.5">
            <h3 className="font-semibold text-emerald-300">1) مفاتيح مجانية — من غير ما تدفع جنيه</h3>
            <ul className="text-sm text-zinc-300 list-disc pr-5 space-y-1">
              <li>
                <b>Google AI Studio:</b> من aistudio.google.com — Get API key → Create API key (طبقة مجانية)
              </li>
              <li>
                <b>Grok xAI:</b> من console.x.ai — API keys → New key (رصيد مجاني)
              </li>
              <li>
                <b>OpenRouter:</b> من openrouter.ai/settings/keys — Create key (حد الائتمان 0 = مجاني بس، موديلات
                زي ERNIE 4.5 Flash و Nemotron)
              </li>
            </ul>
            <p className="text-xs text-zinc-400">
              بعد ما تاخد أي مفتاح: روح للمنصة الرئيسية → تبويب المفاتيح → اختر المزوّد → الصق المفتاح →
              الحفظ بيعمل اختبار تلقائي.
            </p>
          </div>

          <div className="rounded-lg border border-zinc-800 p-3 space-y-1.5">
            <h3 className="font-semibold text-emerald-300">2) Claude Desktop — ثبات رسمي زي الفيديو بالظبط</h3>
            <ol className="text-sm text-zinc-300 list-decimal pr-5 space-y-1">
              <li>Settings → Developer → فعّل Developer Mode</li>
              <li>Settings → Capabilities → Connectors → Configure third-party inference</li>
              <li>Gateway base URL: الصق <code dir="ltr" className="text-emerald-300">{fullOpenai}</code></li>
              <li>Gateway API key: الصق مفتاح البوابة، والـ auth scheme: Bearer</li>
              <li>Apply Changes → Test connection — هتلاقي Model discovery جاب موديلاتك</li>
            </ol>
          </div>

          <div className="rounded-lg border border-zinc-800 p-3 space-y-1.5">
            <h3 className="font-semibold text-emerald-300">3) أي أداة OpenAI-compatible</h3>
            <p className="text-sm text-zinc-300">
              حط <code dir="ltr" className="text-emerald-300">base_url = {fullOpenai}</code> و{" "}
              <code dir="ltr" className="text-emerald-300">api_key = مفتاح البوابة</code> — شغال مع أي مكتبة أو
              أداة بتتكلم OpenAI.
            </p>
          </div>

          <div className="rounded-lg border border-zinc-800 p-3 space-y-1.5">
            <h3 className="font-semibold text-emerald-300">4) Claude Code / أي عمود Anthropic (طرفية)</h3>
            <pre className="bg-zinc-950 rounded-lg p-3 text-xs text-zinc-300 overflow-x-auto" dir="ltr">{`export ANTHROPIC_BASE_URL=${fullAnthropic}
export ANTHROPIC_AUTH_TOKEN=${info?.token ?? "مفتاح البوابة"}
claude "اكتب طلبك هنا"`}</pre>
            <p className="text-xs text-amber-300/90">
              ملاحظة صادقة: البوابة بتدعم النص والمحادثة والـ streaming — استدعاءات الأدوات الوكيلة
              (tool_use) لسه مش مدعومة، فمحادثات Claude العادية شغالة، والأوامر اللي محتاجة تشغيل أدوات
              ممكن تستهلك توكن أكتر أو تفشل.
            </p>
          </div>
        </section>

        {/* أمان */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
          <h2 className="font-semibold text-lg mb-1">الأمان</h2>
          <ul className="text-sm text-zinc-300 list-disc pr-5 space-y-1">
            <li>مفاتيح المزودين متخزنة مشفرة AES-256-GCM في قاعدة البيانات وبتتقنّع في أي عرض.</li>
            <li>مفتاح البوابة بيتولد عشوائي على السيرفر — ولو اتسرب، دوس «تدوير المفتاح» وهيبطل فوراً.</li>
            <li>مفيش أي كلمة سر حساب مسجلة في المشروع خالص — حسابات Claude/Google بتتدار بنفسك.</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
