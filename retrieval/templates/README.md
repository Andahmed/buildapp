# Templates (retrieval only)

These files are a retrieval set, not training rows. Do not mix them into data/training. Each row is one code file (or one 6000 character part of a long file) from an open-source game template, with its source URL (which includes the exact commit) and its license. Files are templates-01..08.jsonl.

Row fields (same as data/training): instruction, input, output, lang, source, license. The source URL carries the exact commit.

Included (all MIT, LICENSE read in the repo at the listed commit, file contents checked byte for byte against the git blob of that commit, code files only, no images, audio, models or fonts, no tests):

- phaserjs/template-vite-ts at d1d7d58acfcf, phaserjs/template-vite at bf90a1f4940d, phaserjs/template-react-ts at c7265972c856
- pixijs/create-pixi at 1c874f743e24
- pixijs/open-games at cf9a69b4cdca: bubbo-bubbo and puzzling-potions only (each has its own MIT LICENSE), plus the top-level README
- pmndrs/racing-game at 7816a5d954b7
- defold/sample-rive-game at 49acfb7a033d (Defold game scripts and project files, 12 rows in templates-08; game.collection left out because it is longer than one row)

Left out on purpose:

- heagandev/threejs-agent-starter and pixijs/open-games/kuzushi: contain AGENTS.md and agent prompt or skill files.
- pixijs/open-games/night-run and trash-panda-royale: 2026 projects, left out as a precaution for the human-written rule.
- All art, audio, models and fonts. A repo LICENSE covers its code; bundled assets can carry other licenses.

These repos are newer than the 2023 cutoff used for the training files, which is why they are kept apart. The manifest and zips came from a second account and were used as leads only.
