import { spawn } from "child_process";
import { mkdtemp, writeFile, readFile, rm, stat } from "fs/promises";
import os from "os";
import path from "path";

/**
 * لقطة شاشة آلية لصفحة HTML ناتجة من المهمة (للتحقق إنها بتفتح فعلاً).
 * الأمان: بنفتح ملف HTML من مجلد مؤقت معزول فقط، ببيئة تشغيل فاضية من أي أسرار،
 * بدون بروفايل المستخدم، ومهلة قاتلة. مفيش وصول لملفات المشروع ولا لمتغيرات البيئة.
 */
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
].filter((p): p is string => !!p);

export async function findChrome(): Promise<string | null> {
  for (const p of CHROME_CANDIDATES) {
    try { await stat(p); return p; } catch { /* جرّب اللي بعده */ }
  }
  return null;
}

export type ShotResult =
  | { ok: true; png: Buffer; consoleErrors: string[]; blankLikely: boolean }
  | { ok: false; error: string };

export async function screenshotHtml(html: string, timeoutMs = 25000): Promise<ShotResult> {
  const chrome = await findChrome();
  if (!chrome) return { ok: false, error: "مفيش متصفح (Chrome/Chromium) على السيرفر ده، فاللقطة مش ممكنة هنا. اذكر ده صراحة في التسليم ومتقولش إنك اتأكدت بصرياً." };
  const dir = await mkdtemp(path.join(os.tmpdir(), "shot-"));
  try {
    await writeFile(path.join(dir, "page.html"), html, "utf-8");
    const out = path.join(dir, "out.png");
    const args = [
      "--headless", "--disable-gpu", "--no-sandbox", "--hide-scrollbars", "--mute-audio",
      "--window-size=1000,700", "--virtual-time-budget=5000",
      `--user-data-dir=${path.join(dir, "profile")}`,
      `--screenshot=${out}`, "--enable-logging=stderr", "--v=0",
      `file://${path.join(dir, "page.html")}`,
    ];
    const stderr: string[] = [];
    await new Promise<void>((resolve) => {
      const child = spawn(chrome, args, { env: { PATH: "/usr/bin:/bin", HOME: dir } as unknown as NodeJS.ProcessEnv, stdio: ["ignore", "ignore", "pipe"] });
      const timer = setTimeout(() => { child.kill("SIGKILL"); }, timeoutMs);
      child.stderr.on("data", (d: Buffer) => { if (stderr.join("").length < 200000) stderr.push(d.toString()); });
      child.on("close", () => { clearTimeout(timer); resolve(); });
      child.on("error", () => { clearTimeout(timer); resolve(); });
    });
    let png: Buffer;
    try { png = await readFile(out); } catch { return { ok: false, error: "المتصفح اشتغل بس ما طلعتش لقطة (مهلة أو فشل تحميل)." }; }
    const consoleErrors = stderr.join("").split("\n")
      .filter((l) => /CONSOLE|Uncaught|ERR_/i.test(l) && !/DevTools|dbus|GPU|gpu_|vaapi/i.test(l))
      .map((l) => l.replace(/\s+/g, " ").trim().slice(0, 220))
      .slice(0, 12);
    return { ok: true, png, consoleErrors, blankLikely: png.length < 4000 };
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}
