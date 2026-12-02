/**
 * Dependency resolution over module manifests: closure of requires,
 * conflict detection, and a stable topological order (ties broken by id,
 * so the output never depends on filesystem order).
 */
import { MODULE_MAPPING, registry } from "./registry.js";

export class ResolveError extends Error {}

/** Ordered module id list for a validated spec. */
export function planModules(spec) {
  const reg = registry();
  const base = (MODULE_MAPPING[spec.genre] || {})[spec.mode];
  if (!base) throw new ResolveError(`لا يوجد mapping لـ ${spec.genre}/${spec.mode}`);

  const needed = new Set();
  const visit = (id, stack) => {
    if (needed.has(id)) return;
    const mod = reg.get(id);
    if (!mod) throw new ResolveError(`موديول غير موجود: ${id} (مطلوب من ${stack.join(" <- ") || "الـ mapping"})`);
    for (const req of mod.manifest.requires || []) visit(req, [...stack, id]);
    needed.add(id);
  };
  for (const id of base) visit(id, []);

  // Conflict check over the closed set.
  for (const id of needed) {
    for (const conflict of reg.get(id).manifest.conflicts || []) {
      if (needed.has(conflict)) throw new ResolveError(`تعارض بين ${id} و ${conflict}`);
    }
  }

  // Stable topo sort: repeatedly emit available nodes in id order.
  const depsOf = (id) => (reg.get(id).manifest.requires || []).filter((r) => needed.has(r));
  const remaining = new Set(needed);
  const order = [];
  while (remaining.size) {
    const ready = [...remaining].filter((id) => depsOf(id).every((d) => !remaining.has(d))).sort();
    if (!ready.length) throw new ResolveError("دائرة dependencies بين الموديولات");
    for (const id of ready) {
      order.push(id);
      remaining.delete(id);
    }
  }
  return order;
}
