/**
 * Store for kit builds: Prisma when the tables exist, in-memory fallback so
 * the feature still demos if db push hasn't run yet. Every game is pinned to
 * a kit version (KitVersion row) so rebuilds stay deterministic.
 */
import { createHash } from "node:crypto";
import { db } from "@/lib/db";

export type BuildEventRow = { seq: number; stage: string; phrase: string };
export type BuildRow = {
  id: string;
  status: string;
  artifactHtml: string;
  reportJson: string;
  error: string;
  specJson: string;
  events: BuildEventRow[];
};

const mem = {
  specs: new Map<string, { id: string; specJson: string }>(),
  builds: new Map<string, BuildRow>(),
  seq: 0,
};

function id() {
  return `kit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function specHash(specJson: string): string {
  return createHash("sha256").update(specJson, "utf8").digest("hex");
}

export async function createBuild(specJson: string, kitVersion: string): Promise<string> {
  try {
    const kv = await db.kitVersion.upsert({ where: { version: kitVersion }, create: { version: kitVersion }, update: {} });
    const hash = specHash(specJson);
    const existing = await db.kitSpec.findFirst({ where: { specHash: hash } });
    const spec = existing ?? (await db.kitSpec.create({ data: { specJson, specHash: hash } }));
    const build = await db.kitBuild.create({ data: { specId: spec.id, kitVersionId: kv.id } });
    return build.id;
  } catch {
    const buildId = id();
    mem.builds.set(buildId, { id: buildId, status: "running", artifactHtml: "", reportJson: "", error: "", specJson, events: [] });
    return buildId;
  }
}

export async function addEvent(buildId: string, seq: number, stage: string, phrase: string): Promise<void> {
  try {
    if (!mem.builds.has(buildId)) await db.kitBuildEvent.create({ data: { buildId, seq, stage, phrase } });
    else mem.builds.get(buildId)!.events.push({ seq, stage, phrase });
  } catch {
    mem.builds.get(buildId)?.events.push({ seq, stage, phrase });
  }
}

export async function finishBuild(buildId: string, ok: boolean, html: string, reportJson: string, error = ""): Promise<void> {
  const status = ok ? "done" : "failed";
  try {
    if (!mem.builds.has(buildId)) {
      await db.kitBuild.update({ where: { id: buildId }, data: { status, artifactHtml: html, reportJson, error } });
      return;
    }
  } catch {
    // fall through to memory
  }
  const b = mem.builds.get(buildId);
  if (b) Object.assign(b, { status, artifactHtml: html, reportJson, error });
}

export async function getBuild(buildId: string): Promise<BuildRow | null> {
  try {
    if (!mem.builds.has(buildId)) {
      const b = await db.kitBuild.findUnique({
        where: { id: buildId },
        include: { spec: true, events: { orderBy: { seq: "asc" } } },
      });
      if (b) {
        return {
          id: b.id, status: b.status, artifactHtml: b.artifactHtml,
          reportJson: b.reportJson, error: b.error, specJson: b.spec.specJson,
          events: b.events.map((e) => ({ seq: e.seq, stage: e.stage, phrase: e.phrase })),
        };
      }
    }
  } catch {
    // fall through to memory
  }
  return mem.builds.get(buildId) ?? null;
}
