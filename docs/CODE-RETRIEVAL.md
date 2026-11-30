# Code retrieval (off by default)

Pulls the top few relevant code snippets from our collected data into the employee prompt at run time, so a small model can copy proven patterns. No GPU, no paid service, no dependencies: an in-memory BM25 index built on first use from `data/training/*.jsonl` (about 14 s for 20k rows, then cached).

Flags (all unset = behaviour unchanged):
- `CODE_RETRIEVAL=1` enable.
- `CODE_RETRIEVAL_TOP` snippets per run, 1-5, default 3.
- `CODE_RETRIEVAL_CHARS` chars per snippet, default 1800.
- `CODE_RETRIEVAL_EXTRA_DIRS` comma list of extra dirs (default `retrieval/templates`, set empty to disable) with `.jsonl` rows (same fields: instruction, output, lang, source, license). Rows from these dirs are flagged retrieval-only and never belong in `data/training`. Use for permissive templates that fail the training rules (post-2022, AI marker files).

Rules: a row without a source URL or with a license outside the permissive list is never indexed. Every snippet in the prompt shows its source and license. Hook: `src/lib/agent.ts` (executeRun, appended to agentContext). Test: `tsx scripts/test-code-retrieval.ts "dominoes game"`.
