/**
 * تصدير قاعدة SQLite القديمة لملف JSON — بيشتغل جوه الحاوية القديمة (Bun).
 *
 * الاستخدام:
 *   bun run scripts/export-sqlite.ts [مسار-القاعدة] [ملف-الخرج]
 *   الافتراضي: db/custom.db  →  sqlite-export.json
 *
 * ليه بنعمل كده: قاعدة Railway القديمة كانت على قرص مؤقت، فأي نشر بيمسحها.
 * لازم نصدّر قبل النشر بأي حال، وبعدين نستورد في Postgres بالـ scripts/import-postgres.ts.
 *
 * مفيش أي اعتماديات جديدة: bun:sqlite مدمج في Bun.
 */
import { Database } from "bun:sqlite";
import { writeFileSync, existsSync } from "fs";

const dbPath = process.argv[2] ?? process.env.SQLITE_PATH ?? "db/custom.db";
const outPath = process.argv[3] ?? "sqlite-export.json";

if (!existsSync(dbPath)) {
  console.error(`[export] مفيش قاعدة على المسار: ${dbPath}`);
  process.exit(1);
}

// كل حقول التاريخ في الـ schema بتخلص بـ "At" (createdAt / updatedAt)
function isDateColumn(name: string) {
  return /At$/.test(name);
}

function toIso(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return new Date(value).toISOString();
  if (typeof value === "bigint") return new Date(Number(value)).toISOString();
  const s = String(value).trim();
  if (/^\d+$/.test(s)) return new Date(Number(s)).toISOString();
  if (/[zZ]$|[+-]\d{2}:?\d{2}$/.test(s)) return new Date(s).toISOString();
  // "2026-12-01 10:00:00" → UTC (Prisma بيكتب التوقيت UTC)
  return new Date(s.replace(" ", "T") + "Z").toISOString();
}

const db = new Database(dbPath, { readonly: true });
const tables = db
  .query("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_prisma%' ORDER BY name")
  .all()
  .map((r: any) => r.name as string);

const out: Record<string, any[]> = {};
const summary: string[] = [];

for (const table of tables) {
  const rows = db.query(`SELECT * FROM "${table}"`).all() as Record<string, unknown>[];
  out[table] = rows.map((row) => {
    const converted: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(row)) {
      converted[key] = isDateColumn(key) ? toIso(value) : value;
    }
    return converted;
  });
  summary.push(`${table}: ${rows.length}`);
}

db.close();
writeFileSync(outPath, JSON.stringify(out));
console.log(`[export] ${tables.length} جدول → ${outPath}`);
console.log(summary.join("\n"));
