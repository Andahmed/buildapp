# Training data for the BuildApp model

Status: data and a draft script only. No model has been trained yet, and no quality claim is made. Quality will be measured on held-out scored tasks and reported as measured numbers.

## Files
- `courses-01.jsonl` ... `courses-06.jsonl`: lesson text in instruction format (instruction, input, output, lang, source, license). Only text whose license is MIT, Apache-2.0, CC BY, or "own-original" (written by the repo owner, who confirmed it is his and free to use on 2026-11-30). Each row carries its source and license.
- `links.json`: sources whose license is not on the allowed list or is unverified. Links and claimed licenses only, no text.
- Model-generated datasets are NOT used. Rows from CodeAlpaca, Magicoder-style and code-instructions sets were removed on the owner's instruction (human-written data only). They remain in git history of this branch.
- `pass.jsonl`: scored employee runs that passed every automatic check (excludes blind exam runs and anything that looks like a secret).
- `../agents/employees.json`: the in-app team definitions (name, role, department, personality, system prompt, skills, tools).
- `../../docs/THIRD_PARTY_LICENSES.md`: attribution for every ingested source.
- `../../docs/FINE_TUNING_PLAN.md`: plan, model licenses and evaluation method.
- `../../scripts/finetune_kaggle.py`: draft QLoRA script (untested).

## Rules
- Blind exam tasks are never stored here.
- Do not add text from a source before reading its license from the source itself.
- Re-export with `GET /api/courses?export=1` and `GET /api/dataset?split=pass` on a running app, then split into files under about 200 KB.

## Attribution (details in docs/THIRD_PARTY_LICENSES.md)
The Rust Programming Language, Rust by Example, Asynchronous Programming in Rust, rustlings (The Rust Project Developers); Comprehensive Rust (Google); Go by Example (Mark McGranaghan, CC BY 3.0); Learn Go with Tests (Chris James); The Swift Programming Language book; Box2D docs (Erin Catto); modern-cpp-features (Anthony Calandra); Godot documentation (Juan Linietsky, Ariel Manzur and the Godot community, CC BY 3.0).
