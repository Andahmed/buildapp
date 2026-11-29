"use client";

import { useEffect, useState } from "react";

type Row = {
  name: string;
  role: string;
  sources: { title: string; repo: string; license: string }[];
  trainings: string[];
  lessons: number;
};

/** كارت "اتعلموا إيه ومن فين": كل موظف ومراجعه المفتوحة وترخيصها وتدريب نور */
export function LearningCard() {
  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => {
    fetch("/api/learning")
      .then((r) => (r.ok ? r.json() : { employees: [] }))
      .then((d) => setRows(d.employees ?? []))
      .catch(() => setRows([]));
  }, []);
  if (rows.length === 0) return null;
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-sm font-extrabold text-stone-800">اتعلموا إيه ومن فين</h3>
      <div className="max-h-80 space-y-1 overflow-y-auto">
        {rows.map((r) => (
          <details key={r.name} className="rounded-lg bg-stone-50 px-2.5 py-1.5 text-[11px]">
            <summary className="cursor-pointer font-bold text-stone-700">
              {r.name} <span className="font-normal text-stone-500">· {r.sources.length} مرجع</span>
            </summary>
            <div className="mt-1 space-y-0.5 text-stone-600">
              {r.sources.map((s, i) => (
                <div key={i}>
                  {s.title} <span className="text-stone-400">({s.repo} · {s.license})</span>
                </div>
              ))}
              {r.trainings.length > 0 && <div className="text-amber-800">آخر تدريب: {r.trainings.join("، ")}</div>}
              {r.lessons > 0 && <div className="text-emerald-800">دروس محفوظة من نور: {r.lessons}</div>}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
