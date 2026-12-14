// تعريفات محلية لـ bun:sqlite — scripts/export-sqlite.ts بيتشغل بـ Bun،
// والـ tsc بتاع المشروع مش محمّل bun-types، فبنعرّف اللي بنستخدمه بس.
declare module "bun:sqlite" {
  export class Database {
    constructor(filename: string, options?: { readonly?: boolean; create?: boolean });
    query<T = Record<string, unknown>>(sql: string): {
      all(...params: unknown[]): T[];
    };
    close(): void;
  }
}
