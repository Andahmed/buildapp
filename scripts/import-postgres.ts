/**
 * استيراد ملف sqlite-export.json (جداول + مرفوعات) في قاعدة Postgres (Supabase).
 *
 * الاستخدام:
 *   DATABASE_URL=postgresql://... bun run scripts/import-postgres.ts [ملف] [--skip-files]
 *
 * - بيقرا أسماء/أنواع الحقول من Prisma DMMF نفسه، فمفيش قايمة يدوية تتقادم.
 * - الترتيب أب قبل الابن (مفاتيح أجنبية).
 * - skipDuplicates: تشغيله مرتين مش بيكرر حاجة.
 * - الـ ids محفوظة زي ما هي (cuid نصوص) فمفيش مشكلة sequences.
 * - المرفوعات بتتكتب في DATA_DIR/uploads بنفس أسماء الملفات.
 */
import { PrismaClient, Prisma } from "@prisma/client";
import { readFileSync, existsSync, mkdirSync, writeFileSync } from "fs";
import path from "path";

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--")) ?? "sqlite-export.json";
const skipFiles = args.includes("--skip-files");
const replaceEmployees = args.includes("--replace-employees");

if (!existsSync(file)) {
  console.error(`[import] مفيش ملف على المسار: ${file}`);
  process.exit(1);
}

const raw = JSON.parse(readFileSync(file, "utf8")) as Record<string, any>;
// الشكل الجديد: { __meta, tables, __uploads }. الشكل القديم: { Employee: [...], ... }
const tablesData: Record<string, any[]> = raw.tables ?? raw;
const uploads: Record<string, string> = raw.__uploads ?? {};
const meta = raw.__meta ?? {};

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
  console.log(`[import] ملف: ${file} (اتصدّر ${meta.exportedAt ?? "?"})`);

  // التطبيق بيزرع الـ19 موظف أول ما أول طلب يوصله. لو حد فتح الموقع قبل الاستيراد،
  // هنلاقي موظفين مزروعين بids تانية — استيرادهم فوقهم بيعمل نسخة مكررة من الشركة.
  const exportedEmployees: any[] = Array.isArray(tablesData.Employee) ? tablesData.Employee : [];
  if (exportedEmployees.length) {
    const existing = await db.employee.findMany({ select: { id: true, name: true } });
    const exportedIds = new Set(exportedEmployees.map((e) => e.id));
    const foreign = existing.filter((e) => !exportedIds.has(e.id));
    if (foreign.length) {
      if (!replaceEmployees) {
        console.error(
          `[import] القاعدة فيها ${foreign.length} موظف مش من الملف (اتزرعوا أوتوماتيك).\n` +
            `  الاستيراد فوقهم هيعمل شركة مكررة. شغّل تاني بـ --replace-employees` +
            ` لو عايز تشيلهم (بيشيل أي موظف id مش موجود في الملف، ومعاهم ذاكرتهم ومهامهم).`
        );
        process.exit(2);
      }
      const removed = await db.employee.deleteMany({ where: { id: { notIn: [...exportedIds] } } });
      console.log(`[import] اتشال ${removed.count} موظف مزروع مش موجود في الملف`);
    }
  }

  const tables = ORDER.filter((t) => Array.isArray(tablesData[t]));
  const unknown = Object.keys(tablesData).filter((t) => !ORDER.includes(t) && !t.startsWith("__"));
  if (unknown.length) console.log(`[import] جداول مش في القايمة (اتخطت): ${unknown.join(", ")}`);

  const client = db as unknown as Record<string, any>;

  for (const table of tables) {
    const rows = tablesData[table];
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

  // ---- المرفوعات ----
  if (!skipFiles) {
    const uploadsDir = path.join(
      process.env.DATA_DIR?.trim() || path.join(process.cwd(), "db"),
      "uploads"
    );
    const names = Object.keys(uploads);
    if (names.length) {
      mkdirSync(uploadsDir, { recursive: true });
      let bytes = 0;
      for (const name of names) {
        const safe = path.basename(name);
        const buffer = Buffer.from(uploads[name], "base64");
        writeFileSync(path.join(uploadsDir, safe), buffer);
        bytes += buffer.length;
      }
      console.log(`[import] المرفوعات: ${names.length} ملف (${(bytes / 1024).toFixed(1)}KB) → ${uploadsDir}`);
    } else {
      console.log("[import] المرفوعات: مفيش ملفات في الملف");
    }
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
