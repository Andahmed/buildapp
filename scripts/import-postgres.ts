/**
 * استيراد ملف sqlite-export.json في قاعدة Postgres (Supabase).
 *
 * الاستخدام:
 *   DATABASE_URL=postgresql://... bun run scripts/import-postgres.ts [ملف]
 *
 * - بيقرا أسماء/أنواع الحقول من Prisma DMMF نفسه، فمفيش أي قايمة يدوية تتقادم.
 * - الترتيب أب قبل الابن (مفاتيح أجنبية).
 * - skipDuplicates: تشغيله مرتين مش بيكرر حاجة.
 * - الـ ids محفوظة زي ما هي (cuid نصوص) فمفيش مشكلة sequences.
 */
import { PrismaClient, Prisma } from "@prisma/client";
import { readFileSync, existsSync } from "fs";

const file = process.argv[2] ?? "sqlite-export.json";
if (!existsSync(file)) {
  console.error(`[import] مفيش ملف على المسار: ${file}`);
  process.exit(1);
}

const data = JSON.parse(readFileSync(file, "utf8")) as Record<string, any[]>;
const db = new PrismaClient();

// الأب قبل الابن — عشان المفاتيح الأجنبية
const ORDER = [
  "Employee",
  "Tool",
  "ProviderKey",
  "Meeting",
  "Message",
  "Task",
  "Training",
  "Activity",
  "AgentRun",
  "AgentStep",
  "AgentLog",
  "WorkspaceFile",
  "EmployeeMemory",
  "FileChunk",
  "AppMeta",
  "GameProject",
  "GameVersion",
  "KitVersion",
  "KitSpec",
  "KitBuild",
  "KitBuildEvent",
];

const models = new Map(Prisma.dmmf.datamodel.models.map((m) => [m.name, m]));

function convert(modelName: string, row: Record<string, any>) {
  const model = models.get(modelName);
  if (!model) throw new Error(`موديل مش معروف: ${modelName}`);
  const out: Record<string, any> = {};
  for (const field of model.fields) {
    if (field.kind !== "scalar") continue;
    if (!(field.name in row)) continue;
    const value = row[field.name];
    if (value === null || value === undefined) {
      out[field.name] = null;
      continue;
    }
    switch (field.type) {
      case "DateTime":
        out[field.name] = value instanceof Date ? value : new Date(String(value));
        break;
      case "Boolean":
        out[field.name] = typeof value === "boolean" ? value : Number(value) !== 0;
        break;
      case "Int":
      case "Float":
        out[field.name] = typeof value === "number" ? value : Number(value);
        break;
      case "BigInt":
        out[field.name] = BigInt(value);
        break;
      default:
        out[field.name] = value;
    }
  }
  return out;
}

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

async function main() {
  const tables = ORDER.filter((t) => Array.isArray(data[t]));
  const unknown = Object.keys(data).filter((t) => !ORDER.includes(t));
  if (unknown.length) console.log(`[import] جداول مش في القايمة (اتخطت): ${unknown.join(", ")}`);

  const client = db as unknown as Record<string, any>;

  for (const table of tables) {
    const rows = data[table];
    if (!rows.length) {
      console.log(`[import] ${table}: 0 (فاضي)`);
      continue;
    }
    const converted = rows.map((r) => convert(table, r));
    let inserted = 0;
    for (const part of chunk(converted, 500)) {
      const result = await client[table.charAt(0).toLowerCase() + table.slice(1)].createMany({
        data: part,
        skipDuplicates: true,
      });
      inserted += result.count;
    }
    console.log(`[import] ${table}: ${inserted}/${rows.length} صف`);
  }

  console.log("\n[import] التحقق — العدد في Postgres:");
  for (const table of tables) {
    const model = client[table.charAt(0).toLowerCase() + table.slice(1)];
    const count = await model.count();
    console.log(`  ${table}: ${count}`);
  }
}

main()
  .catch((error) => {
    console.error("[import] فشل:", error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
