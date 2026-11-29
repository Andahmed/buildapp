const SOURCE = "https://raw.githubusercontent.com/public-apis/public-apis/master/README.md";
const CACHE_MS = 60 * 60 * 1000;
let cached: { at: number; items: PublicApiEntry[] } | null = null;

export type PublicApiEntry = {
  name: string;
  description: string;
  auth: string;
  https: boolean | null;
  cors: string;
  category: string;
  url: string;
  source: "public-apis";
};

function cleanCell(value: string): string {
  return value.replace(/<[^>]*>/g, "").replace(/\[(.*?)\]\((https?:\/\/[^)]+)\)/g, "$1").replace(/\s+/g, " ").trim();
}

function parseCatalog(markdown: string): PublicApiEntry[] {
  const entries: PublicApiEntry[] = [];
  let category = "Uncategorized";
  for (const line of markdown.split(/\r?\n/)) {
    const heading = line.match(/^#{2,4}\s+(.+?)\s*$/);
    if (heading) { category = cleanCell(heading[1]); continue; }
    if (!line.startsWith("|") || /API\s*\|\s*Description/i.test(line) || /^\|?\s*:?-+/.test(line)) continue;
    const cells = line.split("|").slice(1, -1).map(cleanCell);
    if (cells.length < 5) continue;
    const [name, description, auth, https, cors] = cells;
    const urlMatch = line.match(/\((https?:\/\/[^)]+)\)/);
    if (!name || !urlMatch) continue;
    entries.push({
      name: name.slice(0, 120),
      description: description.slice(0, 500),
      auth: auth || "Unknown",
      https: /^yes$/i.test(https) ? true : /^no$/i.test(https) ? false : null,
      cors: cors || "Unknown",
      category: category.slice(0, 100),
      url: urlMatch[1],
      source: "public-apis",
    });
  }
  return entries;
}

export async function getPublicApiCatalog(): Promise<{ items: PublicApiEntry[]; updatedAt: string; stale: boolean }> {
  if (cached && Date.now() - cached.at < CACHE_MS) {
    return { items: cached.items, updatedAt: new Date(cached.at).toISOString(), stale: false };
  }
  try {
    const response = await fetch(SOURCE, { headers: { Accept: "text/plain" }, cache: "no-store", signal: AbortSignal.timeout(12_000) });
    if (!response.ok) throw new Error(`Public APIs source returned ${response.status}`);
    const markdown = await response.text();
    if (markdown.length > 8_000_000) throw new Error("Public APIs catalog is unexpectedly large");
    const items = parseCatalog(markdown);
    if (!items.length) throw new Error("Public APIs catalog parser returned no entries");
    cached = { at: Date.now(), items };
    return { items, updatedAt: new Date(cached.at).toISOString(), stale: false };
  } catch (error) {
    if (cached) return { items: cached.items, updatedAt: new Date(cached.at).toISOString(), stale: true };
    throw error;
  }
}
