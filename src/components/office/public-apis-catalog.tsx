"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ExternalLink, Loader2, RefreshCw, Search } from "lucide-react";

type ApiEntry = {
  name: string;
  description: string;
  auth: string;
  https: boolean | null;
  cors: string;
  category: string;
  url: string;
  source: string;
};
type CatalogResponse = {
  updatedAt: string;
  stale: boolean;
  total: number;
  categories: string[];
  items: ApiEntry[];
  error?: string;
};

export function PublicApisCatalog() {
  const [data, setData] = useState<CatalogResponse | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (category) params.set("category", category);
      const response = await fetch(`/api/catalog/public-apis?${params.toString()}`, { cache: "no-store" });
      const json = await response.json() as CatalogResponse;
      if (!response.ok) throw new Error(json.error || "تعذر تحميل الكتالوج");
      setData(json);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر تحميل الكتالوج");
    } finally {
      setLoading(false);
    }
  }, [query, category]);

  useEffect(() => { void load(); }, [load]);

  const items = useMemo(() => data?.items ?? [], [data]);

  return (
    <main dir="rtl" className="mx-auto max-w-6xl space-y-5 p-4 md:p-8">
      <header className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">BuildApp · Developer Resources</p>
        <h1 className="text-2xl font-black text-stone-900 md:text-3xl">كتالوج Public APIs</h1>
        <p className="max-w-3xl text-sm leading-7 text-stone-600">
          اكتشف واجهات API عامة يمكن ربطها بمشروعاتك. الكتالوج مصدره مجتمع Public APIs؛ راجع شروط كل مزود وحصته ومتطلبات المفتاح قبل الاستخدام.
        </p>
      </header>

      <section className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm md:grid-cols-[1fr_260px_auto]">
        <label className="relative block">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث عن API أو وصف أو مجال..." className="w-full rounded-xl border border-stone-200 py-3 pl-3 pr-10 text-sm outline-none focus:border-emerald-500" />
        </label>
        <select value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-xl border border-stone-200 bg-white px-3 py-3 text-sm outline-none focus:border-emerald-500">
          <option value="">كل المجالات</option>
          {(data?.categories ?? []).map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <button onClick={() => void load()} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3 text-sm font-bold text-white disabled:opacity-50">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} تحديث
        </button>
      </section>

      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {data?.stale && <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">المصدر غير متاح حاليًا؛ المعروض نسخة مخزنة قد تكون قديمة.</p>}
      <div className="flex items-center justify-between text-xs text-stone-500">
        <span>{data ? `${data.total} نتيجة` : "جاري تحميل النتائج"}</span>
        {data?.updatedAt && <span>آخر تحديث: {new Date(data.updatedAt).toLocaleString("ar-EG")}</span>}
      </div>

      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <article key={item.url} className="flex min-w-0 flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="truncate text-base font-extrabold text-stone-900">{item.name}</h2>
                <p className="mt-1 text-[11px] text-emerald-700">{item.category}</p>
              </div>
              <span className="shrink-0 rounded-full bg-stone-100 px-2 py-1 text-[10px] text-stone-600">{item.auth || "Auth غير محدد"}</span>
            </div>
            <p className="line-clamp-3 flex-1 text-sm leading-6 text-stone-600">{item.description}</p>
            <div className="flex flex-wrap gap-2 text-[10px] text-stone-500">
              <span className="rounded-md bg-stone-100 px-2 py-1">HTTPS: {item.https === null ? "غير محدد" : item.https ? "نعم" : "لا"}</span>
              <span className="rounded-md bg-stone-100 px-2 py-1">CORS: {item.cors || "غير محدد"}</span>
            </div>
            <a href={item.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 hover:underline">
              فتح وثائق API <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </article>
        ))}
      </section>
      {!loading && data && items.length === 0 && <p className="rounded-xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500">مفيش نتائج مطابقة للبحث.</p>}
      <footer className="text-[11px] leading-6 text-stone-500">
        المصدر: <a className="underline" href="https://github.com/public-apis/public-apis" target="_blank" rel="noopener noreferrer">public-apis/public-apis</a> (MIT). وجود API في القائمة لا يعني أنه مجاني أو مناسب للاستخدام التجاري؛ راجع سياسة المزود.
      </footer>
    </main>
  );
}
