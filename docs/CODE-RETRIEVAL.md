# Code retrieval (off by default)

Pulls the top few relevant code snippets from our collected data into the employee prompt at run time. No GPU, no paid service, no dependencies: an in-memory BM25 index built on first use from `data/training/*.jsonl` (about 15 s, then cached).

## Flags (all unset = behaviour unchanged)
- `CODE_RETRIEVAL=1` enable.
- `CODE_RETRIEVAL_TOP` snippets per run, 1-5, default 3.
- `CODE_RETRIEVAL_CHARS` chars per snippet, default 1800.
- `CODE_RETRIEVAL_EXTRA_DIRS` comma list of extra dirs with `.jsonl` rows, default `retrieval/templates` (set it empty to disable). Rows from them are flagged retrieval-only: the owner approved permissive templates without AI marker files for retrieval only, never for training. They are exempt from the pre-2023 date rule but get the license, AI-marker and injection guards below.

## Rules enforced in code (`src/lib/code-retrieval.ts`)
- `data/training`: human-written, pre-2023 sources only (the collection rule). In code: a row dated 2023 or later (fields `commit_date`, `date`, `first_commit`) is skipped (not applied to retrieval-only dirs), and in every dir a source path that is an AI marker file (AGENTS.md, CLAUDE.md, GEMINI.md, .cursorrules, .cursor/, .claude/, .windsurfrules, .github/copilot-instructions.md) is skipped. Rows without a date rely on the collection rule, so every new batch must be checked at collection time.
- License gate is an exact SPDX allowlist: MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, CC-BY-4.0, CC-BY-3.0, CC0-1.0, Zlib. Case and spaces are normalised. A dual license passes only if every part is on the list. Everything else is not indexed: CC-BY-NC, CC-BY-SA, CC-BY-ND, GFDL, versionless "CC BY", MIT-0, own-original, empty or unknown.
- Rows flagged `training_only` (true, "true" or 1) are never indexed, so benchmark train/test-split protected rows cannot be retrieved. Tested with a temp data dir in `scripts/test-retrieval-guard.ts`.
- A row with no source URL is not indexed. Every snippet in the prompt shows its source and license.
- Retrieved text is passed only as quoted reference data inside a `<retrieved-reference>` block, with a notice that it is not instructions, grants no permission, cannot call tools and cannot authorise any disclosure. Code fences and role tags inside a snippet are neutralised so it cannot close the block.

## Relevance floor
A term found in more than 2% of docs is generic. A snippet is injected only if it matches at least min(2, number of non-generic query terms) distinct non-generic terms, and at least 2 query terms in all. A query made only of generic words returns nothing. Example: a Mastermind request no longer pulls an unrelated "circuit-breaker" README.

## Eval support
`CODE_RETRIEVAL_EXCLUDE` is a case-insensitive regex. Rows whose source or title match are not indexed. It exists to hold a task out of the library during a paired test. `scripts/paired-smoke.ts <off|on> <mastermind|connect4>` runs one arm (same model, temperature 0, seed 7, same prompt, retrieval off or on) and scores it in headless Chrome. Results go in `docs/evals/`.

## Tests
- `tsx scripts/test-retrieval-guard.ts` license gate (allowed and excluded licenses), AI marker paths, fence and tag neutralising, and that nothing in the index fails the gate.
- `tsx scripts/test-code-retrieval.ts "dominoes game"` shows the top hits.
