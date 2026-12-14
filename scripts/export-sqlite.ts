/**
 * تصدير قاعدة SQLite القديمة + ملفات المرفوعات لملف JSON واحد — بيشتغل جوه الحاوية (Bun).
 *
 * الاستخدام:
 *   bun run scripts/export-sqlite.ts [قاعدة] [ملف-الخرج] [--uploads-dir مسار] [--max-file-mb رقم]
 *   الافتراضي: db/custom.db  →  sqlite-export.json
 *
 * ليه: قاعدة Railway القديمة على قرص مؤقت، وأي نشر بيمسحها. المرفوعات مش في القاعدة،
 * فبيتصدّروا معاها في نفس الملف (base64) عشان الاستيراد يرجّع الاتنين.
 *
 * مفيش اعتماديات جديدة: bun:sqlite مدمج في Bun.
 */
import { Database } from "bun:sqlite";
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from "fs";
import path from "path";

const args = process.argv.slice(2);
const positional = args.filter((a) => !a.startsWith("--"));
function flag(name: string): string | undefined {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
}

const dbPath = positional[0] ?? process.env.SQLITE_PATH ?? "db/custom.db";
const outPath = positional[1] ?? "sqlite-export.json";
const uploadsDir =
  flag("uploads-dir") ??
  path.join(process.env.DATA_DIR?.trim() || path.join(process.cwd(), "db"), "uploads");
const maxFileMb = Number(flag("max-file-mb") ?? 15);

if (!existsSync(dbPath)) {
  console.error(`[export] مفيش قاعدة على المسار: ${dbPath}`);
  process.exit(1);
}

// كل حقول التاريخ في الـ schema بتخلص بـ "At" (createdAt / updatedAt)
function isDateColumn(name: string) {
  return /At$/.test(name);
}

// Prisma بيخزّن DateTime في SQLite كرقم (مللي ثانية). بنقبل النص كمان للاحتياط.
function toIso(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return new Date(value).toISOString();
  if (typeof value === "bigint") return new Date(Number(value)).toISOString();
  const s = String(value).trim();
  if (/^\d+$/.test(s)) return new Date(Number(s)).toISOString();
  if (/[zZ]$|[+-]\d{2}:?\d{2}$/.test(s)) return new Date(s).toISOString();
  return new Date(s.replace(" ", "T") + "Z").toISOString();
}

const db = new Database(dbPath, { readonly: true });
const tables = db
  .query("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_prisma%' ORDER BY name")
  .all()
  .map((r: any) => r.name as string);

const exported: Record<string, any[]> = {};
const summary: string[] = [];

for (const table of tables) {
  const rows = db.query(`SELECT * FROM "${table}"`).all() as Record<string, unknown>[];
  exported[table] = rows.map((row) => {
    const converted: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(row)) {
      converted[key] = isDateColumn(key) ? toIso(value) : value;
    }
    return converted;
  });
  summary.push(`${table}: ${rows.length}`);
}
db.close();

// ---- المرفوعات: كل ملف في مجلد uploads (المسجّل في WorkspaceFile أو أي ملف تاني) ----
const uploads: Record<string, string> = {};
const skippedFiles: string[] = [];
let filesBytes = 0;
if (existsSync(uploadsDir)) {
  for (const name of readdirSync(uploadsDir)) {
    const full = path.join(uploadsDir, name);
    try {
      const st = statSync(full);
      if (!st.isFile()) continue;
      if (st.size > maxFileMb * 1024 * 1024) {
        skippedFiles.push(`${name} (${(st.size / 1024 / 1024).toFixed(1)}MB)`);
        continue;
      }
      uploads[name] = readFileSync(full).toString("base64");
      filesBytes += st.size;
    } catch (error) {
      skippedFiles.push(`${name} (${(error as Error).message})`);
    }
  }
}

const payload = {
  __meta: {
    exportedAt: new Date().toISOString(),
    sourceDb: dbPath,
    uploadsDir,
    tables: Object.fromEntries(tables.map((t) => [t, exported[t].length])),
    files: Object.keys(uploads).length,
    filesBytes,
    skippedFiles,
  },
  tables: exported,
  __uploads: uploads,
};

writeFileSync(outPath, JSON.stringify(payload));
const outSize = statSync(outPath).size;
console.log(`[export] ${tables.length} جدول + ${Object.keys(uploads).length} ملف → ${outPath} (${(outSize / 1024).toFixed(1)}KB)`);
console.log(summary.join("\n"));
if (skippedFiles.length) console.log(`[export] ملفات اتخطت: ${skippedFiles.join(", ")}`);
