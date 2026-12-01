# Third-party material

## msitarzewski/agency-agents (MIT)
Role playbooks in `src/lib/role-playbooks.ts` are condensed excerpts (core mission, critical rules, workflow) from https://github.com/msitarzewski/agency-agents, each tagged with its source file.

Arabic versions used where available: https://github.com/jnMetaCode/agency-agents-ar (MIT, Copyright (c) 2025 Michael Sitarzewski for the original English version, Copyright (c) 2026 jnMetaCode for the translation).

MIT License. Copyright (c) 2025 AgentLand Contributors.
Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED. (Full text: the LICENSE file of the source repository.)

## wshobson/agents (MIT)
`ROLE_SKILL_LIBRARY` in `src/lib/role-playbooks.ts` holds condensed excerpts of SKILL.md files from https://github.com/wshobson/agents (MIT License, see the LICENSE file of that repository). Each excerpt is tagged with its source path.

## CloudAI-X/threejs-skills (MIT)
Three.js skill excerpts (fundamentals, interaction, lighting, animation, materials, shaders, geometry, textures, performance) from https://github.com/CloudAI-X/threejs-skills (Copyright (c) 2026 CloudAI-X, MIT License, see the LICENSE file of that repository). Each excerpt in `ROLE_SKILL_LIBRARY` is tagged with its source path.
Not used (no license found): PlayableIntelligence/game-creator, openai/plugins phaser-2d-game, Yakoub-ai/phaser4-gamedev.

## VoltAgent/awesome-claude-code-subagents (MIT)
Condensed excerpts of subagent definitions (react-specialist, typescript-pro, nextjs-developer, backend-developer, api-designer, postgres-pro, mobile-developer, flutter-expert, devops-engineer, security-engineer, sre-engineer, qa-expert, test-automator, architect-reviewer, code-reviewer, debugger, llm-architect, ai-engineer, game-developer, javascript-pro, performance-engineer, ui-designer, python-pro) from https://github.com/VoltAgent/awesome-claude-code-subagents (MIT License, see the LICENSE file of that repository), each tagged with its source path in `ROLE_SKILL_LIBRARY`.

## VoltAgent/awesome-claude-code-subagents (MIT)
Condensed excerpts of subagent definitions (react-specialist, typescript-pro, nextjs-developer, backend-developer, api-designer, postgres-pro, mobile-developer, flutter-expert, devops-engineer, security-engineer, sre-engineer, qa-expert, test-automator, architect-reviewer, code-reviewer, debugger, llm-architect, ai-engineer, game-developer, javascript-pro, performance-engineer, ui-designer, python-pro) from https://github.com/VoltAgent/awesome-claude-code-subagents (MIT License, see the LICENSE file of that repository), each tagged with its source path in `ROLE_SKILL_LIBRARY`.

## sickn33/agentic-awesome-skills (MIT code, CC BY 4.0 content)
Excerpts of 39 skills in `src/lib/role-skills-extra.ts` from https://github.com/sickn33/agentic-awesome-skills (code MIT, written content CC BY 4.0, see LICENSE and LICENSE-CONTENT of that repository). Only skills marked as community or self sourced were used; skills copied from other upstream repositories, and offensive-security skills, were left out. Attribution: sickn33 and contributors.

## QwenLM/Qwen-Agent (Apache-2.0)
Only ideas (tool-call then verify, plan revision, memory summarising, retrieval before guessing) are paraphrased in the shared agent rules in `src/lib/agent-skills.ts`. No code was copied.

## Reviewed, not merged
VoltAgent/awesome-agent-skills (MIT, a link list only), jnMetaCode/agency-agents-zh and sscodeai/agency-agents-ja (MIT, translations of the same roles; Chinese/Japanese text conflicts with the Arabic-only rule), sarvamai/skills (Apache-2.0, Indic speech and translation), ankitjh4/indic-ai-skills (MIT, Indian consumer apps).

## aliyun/ai-agent-handbook (Apache-2.0)
https://github.com/aliyun/ai-agent-handbook. المصدر صيني. اتأخدت منه أفكار تقنية (حلقة الكود الداخلية والخارجية، فصل الكاتب عن المراجع، عقد الأداة، Badcase إلى تجربة، مكتبة الخبرة) وأعدنا صياغتها بالعربي في src/lib/role-techniques.ts. مفيش نص صيني منقول.

## kangarooking/system-prompt-skills (MIT)
https://github.com/kangarooking/system-prompt-skills. أفكار فقط (التفويض، إدارة السياق، خطة ثم تنفيذ، الذاكرة) بصياغة عربية جديدة في src/lib/role-techniques.ts.

## جلسة بحث المنصات الصينية: راجعناها ولم ندمجها
- modelscope/ms-agent و modelscope-skills (Apache-2.0): إطار Python للمهارات، لا ينطبق على تطبيقنا.
- kangarooking/cangjie-skill (MIT) و HeiGeAi/200-agent (MIT) و xwh630/ai-agent-handbook (MIT): محتوى صيني عام، متدمجش لقاعدة العربي فقط.
- goehou/learn-agent: بدون ترخيص، لم يُنسخ.

## nibzard/awesome-agentic-patterns (Apache-2.0)
https://github.com/nibzard/awesome-agentic-patterns. اتأخدت منه أنماط (عقد قائمة الميزات، بوابة الواجهة، التغذية الراجعة الغنية، ذاكرة العمل بقائمة مهام، قاطع الدائرة، إعادة المحاولة بالأخطاء، تطوير المهارات، ذاكرة الاختبار، تصميم معيار صعب الغش، طقس بدء الجلسة) بصياغة عربية جديدة في src/lib/role-techniques.ts.

## gotalab/cc-sdd (MIT)
https://github.com/gotalab/cc-sdd. المصدر ياباني (إنجليزي ويابانية). اتأخدت أفكار: متطلبات EARS ثم تصميم ثم مهام مرتبة، ودورة RED→GREEN لكل مهمة مع مراجع مستقل، بصياغة عربية.

## مقالات Zenn/Qiita اليابانية: أفكار فقط
مقالات Zenn وQiita حقوقها محفوظة لمؤلفيها ومفيش ترخيص مفتوح، فمنسخناش نص. استلهمنا فكرتين عامتين (ذاكرتان بقراءة انتقائية، وتحميل المهارة المناسبة فقط) من https://zenn.dev/takotyan00/articles/claude-code-two-tier-memory و https://zenn.dev/c_a_p_engineer/articles/ai-agent-skill-routing، وكتبناها من الصفر.

## جلسة اليابان والهند: راجعناها ولم ندمجها
- sarvamai/skills و sarvam-ai-cookbook (Apache-2.0)، BharatSkills (MIT): تطبيقات هندية (GST وUPI وصوت)، مش لشغلنا.
- Infosys/Infosys-Agentic-Foundry (MIT) و KarmaloopAI/Jiva (MIT): أطر تشغيل كاملة، مش محتوى مهارات.
- ConardLi/garden-skills و j5ik2o/okite-ai (MIT) و agency-agents-ja: محتوى صيني أو ياباني، متدمجش لقاعدة العربي فقط.
- mayurrathi/awesome-agent-skills و pravidhi-net/skills: بدون ترخيص، لم تُنسخ.

## gamedev-skills/awesome-gamedev-agent-skills (Apache-2.0)
https://github.com/gamedev-skills/awesome-gamedev-agent-skills. المؤلف: Abhishek Barali والمساهمون (حقوق 2026، انظر NOTICE في الريبو). مقتطفات قصيرة من مهارات Phaser 4 وThree.js والفيزياء وتحسين الإحساس باللعب والكاميرا والإدخال والحفظ والأداء والـshaders بتخدم زين وملك وجنى وياسين في src/lib/role-skills-web.ts. أسماء المحركات علامات تجارية لأصحابها.

## obra/superpowers (MIT)
https://github.com/obra/superpowers. مقتطفات من مهارات التصحيح المنهجي (systematic-debugging) وTDD والتحقق قبل الإعلان عن الإنجاز وكتابة الخطط ومراجعة الكود والتنفيذ بوكلاء فرعيين، في src/lib/role-skills-web.ts.

## جلسة الويب الأوسع: مقالات مراجعة، أفكار فقط
مقالات harness engineering (Google Developers Blog، Martin Fowler، HumanLayer، HuggingFace agentic-evals) حقوقها لأصحابها، وسجّلنا مصدرها كإلهام لقاعدة تقييم المسار والنتيجة معاً بدون نقل نص.

## مصادر ويب عامة (أفكار فقط، بلا نقل نص)
مقالات عن فرق الوكلاء والألعاب: hellonunc.com، nativefirst.ai، gamesradar.com، resources.rework.com. وصلتنا كمحتوى خارجي غير مُتحقق منه ومحتواها محفوظ لأصحابه، فاستخدمنا الأفكار العامة فقط (عقد التسليم، ملكية الملفات، قائمة ختام المهمة، فحص بلقطة شاشة، ألعاب بلا ملفات خارجية، قرارات المالك، فريق أصغر) بصياغة جديدة في src/lib/role-techniques.ts وفي قواعد الفريق بـsrc/lib/agent-skills.ts. أرقام المقالات (نسب الفشل وتكلفة التوكنز) لم نتحقق منها.

## الجولات 2 و3: مراجعة تشغيل وامتثال وسوق (أفكار فقط)
- مقالات (go5.si، makegamewithai.com، promise.legal، pocketgamer.biz): محتوى خارجي غير مُتحقق منه، حقوقه لأصحابه، استخدمنا الأفكار العامة بصياغة جديدة (مرحلة التحقق بتشغيل ولقطة شاشة، لعب تجريبي آلي، توثيق الإبداع البشري، موقع السوق).
- قائمة إفصاح الذكاء الاصطناعي في الألعاب: الحقيقة الوحيدة المتحقق منها هي إن التزامات الشفافية في المادة 50 من قانون الذكاء الاصطناعي الأوروبي بدأت في 2 أغسطس 2026 (صفحة المفوضية الأوروبية الرسمية). باقي النقاط (ستيم، أبل وجوجل، الصين، أمريكا) غير متحقق منها ومُعلّمة كذلك. القائمة تذكير وليست استشارة قانونية.

## الجولة 4: أفكار من GitHub (بدون نقل كود)
قرينا README ومهارات من leigest519/OpenGame (Apache-2.0)، وOpenBMB/ChatDev (Apache-2.0)، وseb1n/awesome-ai-agent-skills (MIT)، وتأكدنا من ملف LICENSE في كل مستودع. استخرجنا الأفكار العامة بس (حلقة تشخيص وإصلاح، نقاط تفتيش بين المراحل، تقييم بمعايير وبوابة إصدار) وأعدنا صياغتها بالعربي من الصفر في src/lib/role-skills-loop.ts. لم نطّلع على أو ننسخ kobay وplaywright وغيرها (مذكورة كأفكار من محتوى خارجي غير متحقق منه). Tencent/Game-Creation-Agents رخصتها غير واضحة فلم تُستخدم.

## Course material ingested as lesson text (round 5)
- The Rust Programming Language (rust-lang/book), chapters 4.1, 4.2, 9.2 and 11.1. Dual MIT / Apache-2.0 (LICENSE-MIT and LICENSE-APACHE read in the repo). Copyright The Rust Project Developers. Stored in the local database through /api/courses, not in this repository.
- Course lessons written by the owner (source label "011-original", license "own-original"): the owner confirmed on 2026-11-30 that they are his and free to use. Stored in the local database only.
- Link-only entries (no text kept): sources whose license is not MIT, Apache-2.0 or CC BY, or is unverified.
- Also ingested as text (license read from each repo or README): godotengine/godot-docs selected pages (CC BY 3.0, attributed to Juan Linietsky, Ariel Manzur and the Godot community, classes/ folder excluded), rust-lang/rustlings (MIT), rust-lang/rust-by-example (Apache-2.0 or MIT), google/comprehensive-rust (Apache-2.0 and CC BY 4.0), rust-lang/async-book (MIT), mmcgrana/gobyexample (CC BY 3.0, Mark McGranaghan), quii/learn-go-with-tests (MIT), swiftlang/swift-book (Apache-2.0 per GitHub license detection), erincatto/box2d docs (MIT), AnthonyCalandra/modern-cpp-features (MIT). Only selected pages from each.
- Link only because the license is outside MIT, Apache-2.0, CC BY or is unverified: golang/tour (BSD-3-Clause), RandyGaul/ImpulseEngine (Zlib), rust-unofficial/patterns (MPL-2.0), rust-embedded/book (conflicting), kotlin-koans (repo not found), OpenStax books (confirmed CC BY-NC-SA 4.0 from each book's front matter; never ingested, permanently link-only, no re-admission path), MIT OCW and other NC-SA courses.

## Round 6 (CS map batch)
- Ingested as text, license read from the repo: reactjs/react.dev learn pages (CC-BY-4.0, Meta Platforms, Inc. and affiliates), TheAlgorithms/Python selected files (MIT, TheAlgorithms contributors).
- Verified but not ingested (generic content): twelve-factor/twelve-factor (CC-BY-4.0), github/docs (CC BY 4.0 for content), docker/docs (Apache-2.0), a11yproject/a11yproject.com (Apache-2.0).
- Link only: vuejs/docs and donnemartin/system-design-primer (repo showed no clear license), SQLite docs (public domain), PostgreSQL docs (PostgreSQL license), freeCodeCamp (BSD-3) because these are not on the allowed list MIT / Apache-2.0 / CC BY / own-original, and all CC BY-SA, NC and ND sources.

## Rounds 7 to 9 (courses-14 to courses-92)
Licenses read from each repo's LICENSE file (or API for the ones marked). Each row in data/training/courses-*.jsonl carries its source URL and license.
- CC0-1.0: RayTracing/raytracing.github.io (Ray Tracing in One Weekend series), atcoder/ac-library (English docs).
- Apache-2.0: rust-lang/nomicon, rust-lang/reference, JetBrains/kotlin-web-site (docs/topics), microsoft/playwright (docs/src), prometheus/docs, swiftlang/swift-evolution (proposals), apple/swift-argument-parser, google-deepmind/open_spiel (docs), KhronosGroup/Vulkan-Samples, google/filament, galaxykate/tracery.
- MIT: rust-unofficial/too-many-lists, dgkanatsios/CKAD-exercises, conventional-commits/conventionalcommits.org, KennethWangDotDev/TypographyHandbook, adr/adr.github.io, iluwatar/java-design-patterns, TheAlgorithms Java / Go / Kotlin / Lua, inkle/ink, YarnSpinnerTool/YarnSpinner, mxgmn/WaveFunctionCollapse, mxgmn/MarkovJunior, BorisTheBrave/DeBroglie, Auburn/FastNoiseLite, hundredrabbits/Orca, HaliteChallenge/Halite, sotrh/learn-wgpu, microsoft/DirectX-Graphics-Samples.
- CC BY 4.0: kubernetes/website (Kubernetes Basics), open-telemetry/opentelemetry.io (concepts), github/docs (Actions get-started), dotnet/docs (C# pages), microsoft/DirectX-Specs.
- zlib: recastnavigation/recastnavigation (markdown docs).
- Earlier rounds, no record yet: Bevy website (MIT), JoltPhysics (MIT), matter-js (MIT).
- Not ingested: TheAlgorithms/C-Sharp (GPL-3.0), tinyrenderer (custom license, unclear), behaviac and webgpu-samples (BSD-3, code only), docs without a repo license.
- Art manifest (data/art): ambientCG, Poly Haven and Kenney, all CC0, read at the sources' license pages. No images are stored, only metadata and captions.

## Rounds 10 to 12 (courses-93 to courses-131)
Licenses read from each repo's LICENSE file. Every row carries its source URL and license.
- Audio and Game Boy: mackron/miniaudio (MIT-0 option of its dual Unlicense/MIT-0 license), Tonejs/Tone.js (MIT), google/oboe (Apache-2.0), GoogleChrome/developer.chrome.com audio-worklet posts (CC BY 4.0), gbdev/pandocs (CC0-1.0).
- Go: golang/go doc pages such as the language spec (BSD-3-Clause, The Go Authors).
- Netcode: SystemsApproach/book (CC BY 4.0), webrtc-for-the-curious (CC0-1.0), pond3r/ggpo (MIT), colyseus/docs (MIT), MirrorNetworking/Mirror (MIT), googleforgames/agones and open-match (Apache-2.0), heroiclabs/nakama READMEs (Apache-2.0), geckosio/geckos.io, mas-bandwidth/yojimbo and netcode, ValveSoftware/GameNetworkingSockets (BSD-3-Clause), RevenantX/LiteNetLib (MIT), skywind3000/kcp (MIT).
- Graphics and tools: sotrh/learn-wgpu (MIT), microsoft/DirectX-Specs (CC BY 4.0), microsoft/DirectX-Graphics-Samples (MIT), KhronosGroup/Vulkan-Samples and google/filament (Apache-2.0).
- Game source (batch 21): louishobson/Checkers, marcomelilli/four-in-a-row-js-minimax, nenslen/connect-four, James-P-D/Connect4Minimax, ahr9n/unbeatable-tic-tac-toe, nongaap/minimax, taniarascia/memory, mmenavas/memory-game, gitChaoslord/Basic-Javascript-Memory-Card-Game, einaregilsson/cards.js, kbjr/node-cards, oakmac/chessboardjs, boardgameio/boardgame.io, jakesgordon/javascript-pong (all MIT), igapyon/klondike (Apache-2.0), jhlywa/chess.js (BSD-2-Clause).
- Human-written check: for game source repos we only took projects whose license year is 2022 or earlier (or long-lived projects), to avoid model-written code. Skipped for that reason or for no license: johnmorrisdotca/domino, felipersteles/checkers-with-ai, jhatzimalis/solitaire, space-rodeo/playingcards, PedroVillasBoas/Domino-But-Web, bberkay/chess, ppyne/dominoes, loks0n/rapid-draughts, kubowania/memory-game.
- Earlier rounds (courses-10 to courses-13): bevyengine/bevy-website (MIT), jrouwe/JoltPhysics docs (MIT), liabru/matter-js README (MIT), all read at the repo.
- Not ingested for license: Unity netcode (Unity Companion License), TheAlgorithms/C-Sharp (GPL-3.0), tinyrenderer (custom).

## Rounds 13 to 15 (courses-132 to courses-176)
- golang/website doc pages (BSD-3-Clause, The Go Authors).
- dotnet/docs C# language reference, LINQ and async pages (CC BY 4.0, Microsoft).
- JetBrains/kotlin-web-site docs/topics, further pages (Apache-2.0).
- godotengine/godot-demo-projects GDScript files (MIT, Godot Engine contributors).
- GDQuest/learn-gdscript GDScript source code only (MIT; its art assets are CC BY 4.0 and are not used).
- winterbe/java8-tutorial Java files (MIT).
- swiftlang/swift-package-manager docs and swiftlang/swift-testing docs (Apache-2.0).
- LuaLS/lua-language-server Lua source (MIT).
- excaliburjs/Excalibur engine source (BSD-2-Clause), kaplayjs/kaplay examples (MIT), pixijs/pixijs source (MIT), dimforge/rapier.js TypeScript sources (Apache-2.0).


## Round 16 (courses-177..195)

Licence read from each repo's LICENSE file at ingestion.

- rust-lang/book (src/*.md): MIT (LICENSE-MIT, dual with Apache-2.0). Row licence: MIT.
- rust-lang/rust-by-example (src/*.md): MIT (LICENSE-MIT, dual with Apache-2.0). Row licence: MIT.
- vuejs/docs (src/*.md): CC BY 4.0 for everything except image files (images not ingested). Row licence: CC BY 4.0.

## Round 17 (courses-196..212)

- vitejs/vite (docs/*.md): MIT.
- vuejs/router (packages/docs, English guide, data loaders, file-based routing and API pages): MIT.
- rust-lang/cargo (doc/book/src/*.md, The Cargo Book): MIT (LICENSE-MIT, dual with Apache-2.0).

## Round 18 (courses-213..224)

Licence read from each repo's LICENSE file at ingestion.

- rust-lang/edition-guide (src/*.md): MIT (LICENSE-MIT, dual with Apache-2.0).
- rust-lang/async-book (src/*.md): MIT (LICENSE file).
- rust-lang/rustc-dev-guide (src/*.md): MIT (LICENSE-MIT, dual with Apache-2.0).

## Rounds 19 to 25 (courses-225..232 re-add of 213..221 rows, 233..281)

Licence read from each repo's LICENSE file at ingestion. Row licence is listed per repo.

- vuejs/pinia (packages/docs, English): MIT.
- tokio-rs/website (content/tokio): MIT.
- sveltejs/svelte (documentation/docs) and sveltejs/kit (documentation/docs): MIT.
- microsoft/TypeScript-Website (packages/documentation/copy/en): CC BY 4.0.
- django/django (docs/intro, topics, howto) and pallets/flask (docs): BSD-3-Clause.
- psf/requests (docs/user, docs/api): Apache-2.0.
- fastapi/fastapi (docs/en/docs) and pydantic/pydantic (docs): MIT.
- reduxjs/redux (docs): MIT.
- pandas-dev/pandas (doc/source/user_guide) and pytorch/tutorials (beginner_source): BSD-3-Clause.
- microsoft/Web-Dev-For-Beginners, microsoft/ML-For-Beginners, microsoft/Data-Science-For-Beginners, microsoft/AI-For-Beginners (lesson README files, translations folders excluded): MIT. Possible later edits: these four repos now contain an AGENTS.md file, so some later edits may have had model help. The ingested text is the original 2020 to 2022 curriculum. No lessons added after 2023 are taken from these repos. generative-ai-for-beginners is not ingested.

## Round 26 (courses-282..293)

- kubernetes/website (content/en/docs: workloads, services-networking, configuration, kubernetes-basics tutorial, run-application tasks): CC BY 4.0 (LICENSE file). Row licence: CC BY 4.0.
- microsoft/IoT-For-Beginners (lesson README files, translations excluded): MIT. Possible later edits: original 2021 curriculum text; no lessons added after 2023.

## Round 27 (complete small games, single projects; MIT)

Each repo's LICENSE file was read at the exact commit ingested. Source URLs in rows point to that commit. Only commits dated before 2023-01-01 were used, and no repo with an AGENTS.md, CLAUDE.md, .cursorrules or similar marker was taken. Test, vendor, minified and library files were skipped.

- MJ10/Minimax-Chess-AI, kbjorklu/chess, zeyu2001/chess-ai (chess with AI opponents).
- louishobson/Checkers, smitc29/Checkers_HTML-Javascript (checkers).
- sadeqsheikhi/reversi_python_ai, eigenfoo/otto-othello (Reversi and Othello with AI).
- dionyziz/canvas-tetris, llop/classic-tetris-js, parzibyte/tetris-javascript, simonlc/tetr.js (Tetris).
- binaryluke/Minesweeper (Minesweeper), gabrielecirulli/2048 (2048), completejavascript/tic-tac-toe (Tic-tac-toe).
- Squirrelbear/Uno (Uno), Simon-Lee-UK/blackjack-game (Blackjack).
- mmenavas/memory-game, taniarascia/memory (memory card game), dbrizov/PySnake (Snake), ourcade/sidescrolling-platformer-template-phaser3 (platformer template).

## Round 28 (more complete games; MIT)

Same checks as round 27 (LICENSE read at the ingested commit, commits before 2023-01-01, no AI-assistant marker files, tests/vendor/minified skipped).

- skyler-myers-db/Dominoes (dominoes), joeframbach/battleship-ai (Battleship AI), rlg2161/Backgammon (Backgammon), dsanno/mancala (Mancala).
- pooky1955/connect4AI, jotaen/connect4-ai, marcomelilli/four-in-a-row-js-minimax (Connect 4 / four in a row AI).
- Russell-A/gomoku-ai, junxiaosong/AlphaZero_Gomoku (Gomoku AI; no trained model files taken, text and code only).
- SirRender00/texasholdem (Texas Hold'em engine), remarkablegames/flappy-bird (Flappy Bird clone), lucasmends/GameAI (game AI).

## Round 29 (templates and demos; leads from a second-account pack, every licence re-read at the source)

The pack was used as leads only. Each LICENSE was read in the repo at the ingested commit; commits before 2023-01-01 only; no AI marker files; code only (no art, audio or models); tests, vendor and minified files skipped.

- defold/sample-pixel-line-platformer (MIT), pmndrs/racing-game (MIT), godotengine/godot-demo-projects (MIT, .gd, C# and Go demo code only).
- NiklasEi/bevy_game_template (CC0-1.0), raysan5/raylib-game-template (zlib), rustwasm/wasm-pack-template (MIT or Apache-2.0).
- Not ingested because the repo did not exist before 2023: phaserjs/template-vite, template-vite-ts, template-react-ts, pixijs/create-pixi, pixijs/open-games (also AGENTS.md), pmndrs/ecctrl, heagandev/threejs-agent-starter. Link-only: defold/defold, JonFermin/babylon-template, turbokirichenko/pixijs-typescript-vite-template, excaliburjs/template-ts-webpack, Unity-Technologies/UniversalRenderingExamples (see links.json).

## Round 30 (larger complete multi-file apps and games)

Every LICENSE was read in the repo at the ingested commit (all MIT); commits before 2023-01-01 only; no AI marker files; code only; tests, vendor and minified files skipped. One file with a hard-coded signing secret was left out.

- kevinbeaty/flask-todomvc (Flask TodoMVC), rtzll/flask-todolist (Flask todo list app), Varun-Hegde/Conduit_NodeJS (Conduit REST API), vandenn/fullstack-react-blog (React blog), TonyMckes/conduit-realworld-example-app (React and Express Conduit).
- nohponex/snake.js (Snake), thesam73/wordle (Wordle), robatron/sudoku.js and remarkablegames/sudoku (Sudoku).

## Round 31 (larger complete games and apps)

Every LICENSE was read in the repo at the ingested commit (all MIT); commits before 2023-01-01 only; no AI marker files; code only; tests, vendor and minified files skipped. One settings file with a hard-coded Django secret key was left out.

- llop/classic-tetris-js, bangjelkoski/tetris-js (Tetris), philipptrenz/pacman, chatton/Pacman (Pac-Man).
- rofr/2048js, jparish9/2048-Autoplay (2048, the latter from Gabriele Cirulli's MIT code), zeyu2001/chess-ai (Chess AI).
- haku-kiro/poll-app-django-tut (Django polls), hanoak/simple-todo-mern-stack-app (MERN todo), themud2001/React-Todo-App (React todo).

## Round 32 (complete games, apps and libraries; leads from a second-account pack, every licence re-read at the source)

The pack was used as leads only. For each repo the LICENSE, commit date and absence of AI marker files were checked at the exact ingested commit (all commits before 2023-01-01). Code only; art, audio, models, tests, vendored third-party libraries, snapshots and minified files skipped. Only environment-variable references were found by the secrets scan, no literal secrets.

- MIT: gabrielecirulli/2048 (fc1ef4f), jakesgordon/javascript-racer (79198ab), jakesgordon/javascript-tetris (ff7354b), BKcore/HexGL (6addc95, game code only: libs/, geometries and audio left out; audio/LICENSE is separate), owenashurst/agar.io-clone (8c8d26c).
- MIT: vuejs/vue-hackernews-2.0 (98399b5), umami-software/umami (f3879c9), pmndrs/react-spring (83b58b1), pmndrs/react-three-fiber (dd6975a), react-hook-form/react-hook-form (1647bb2), konvajs/react-konva (8dfa515), ng-bootstrap/ng-bootstrap (7f2146d), swimlane/ngx-charts (5538c39), ngx-translate/core (5d04bd8), angular/components (638be65, representative subset).
- Apache-2.0: nebez/floppybird (383fe08), filebrowser/filebrowser (11e9202), atlassian/react-beautiful-dnd (468c710).
- BSD-3-Clause: wayou/t-rex-runner (5455bfa; only the README and index.css fit the size limits, the CSS header is a Chromium BSD-style notice).

## Round 33 (more complete games and web apps)

Every LICENSE was read in the repo at the ingested commit (all MIT); commits before 2023-01-01 only; no AI marker files; code only (art, audio, tilesets and models left out); tests, vendor and minified files skipped. The secrets scan found only environment-variable references and placeholders; one README row with a sample secret value was left out.

- davidpomerenke/checkers, felipeap92/othello-game, krzkaczor/Chess.ai.js, eliascotto/JsChess (board games and chess AI).
- tung/ruggrogue (Rust roguelike; the CC0 tileset is not ingested), EdwardDunn/Platform-Game (Java platform game).
- benmccann/realworld-1 (RealWorld), alstojanovic/nodejs-rest-api, DilipCoder/node-express-starter, annahowell/Laravel-Blog-API, davidesaporita/laravel-basic-blog, hayriaral/spring-boot-rest-example, rhamedy/sample-rest-service (web app and API examples).

## Round 34 (emulators, engines and web apps)

Every LICENSE was read in the repo at the ingested commit (all MIT); commits before 2023-01-01 only; no AI marker files; code only; tests, vendor and minified files skipped. Rows with literal development secret keys or placeholder cookie secrets were left out.

- taniarascia/chip8, alessandrocuzzocrea/chip-8-emulator-js (CHIP-8 emulators), juchi/gameboy.js (Game Boy emulator), arthurb123/Lynx2D (2D game engine).
- ybkuroki/go-webapp-sample, mkdika/go-rest-api (Go), rafrasenberg/svelte-kanban (Svelte), esausilva/live-markdown-editor (React), miguelgrinberg/microblog-2018 (Flask), shivangmedhekar/eCommerce-Website-Django (Django).
- Not taken: JetBrains/sample_rails_app (mixed Rails Tutorial licence), mhartl/hello_app_original, RailsApps/learn-rails, 7h1b0/todos (no LICENSE), Timendus/chip-8 (GPL).

## Round 35 (more complete games and apps)

Every LICENSE was read in the repo at the ingested commit (all MIT); commits before 2023-01-01 only; no AI marker files; code only (art, audio and models left out); tests, vendor and minified files skipped. Rows with literal development secret keys were left out.

- caleb531/connect-four, IEEE-VIT/tic-tac-toe-react, ldgit/react-tic-tac-toe (board games), MoritzKn/ggez-snake, yds12/rusnake (Rust Snake), daltonbr/Undercooked (Unity C# game code only).
- taniarascia/takenote (React notes app), mesili/react-shopping-cart, cyface/simplest-django-rest-framework-example, juanbeniteza/django-rest-framework-crud.
- Not taken: tyson-tlo/vue3-vuex-shopping-cart, nweat/shopping-cart-react-redux, marcusbuffett/bevy_snake, intramuros/tetris-ggez (no LICENSE), turtiesocks/rustris (first commit after 2022).

## Round 36 (Angular, Elixir, .NET, PHP and game apps)

Every LICENSE was read in the repo at the ingested commit (all MIT); commits before 2023-01-01 only; no AI marker files; code only (art, audio and models left out); tests, vendor and minified files skipped. Rows with literal development secret keys or database passwords were left out.

- r-park/todo-angular-ngrx, tomastrajan/angular-ngrx-material-starter (Angular).
- gothinkster/elixir-phoenix-realworld-example-app, shankardevy/mango (Elixir Phoenix).
- iammukeshm/CleanArchitecture.WebApi, kgrzybek/sample-dotnet-core-cqrs-api (ASP.NET Core), slashfan/symfony-realworld-example-app (Symfony).
- matthias-schuetz/webgl-platforms-game (WebGL game), simondiep/node-multiplayer-snake (Node multiplayer Snake).
- Not taken: gothinkster/slim-php-realworld-example-app, Pobermeier/battleship, statist32/bomberman_multiplayer (no LICENSE), hrashid13/texas-holdem (first commit after 2022).

## Round 37 (Flutter, Swift, NestJS, Pygame, Java and C games and apps)

Every LICENSE was read in the repo at the ingested commit (all MIT); commits before 2023-01-01 only; no AI marker files; code only (art, audio, fonts and models left out); tests, vendor and minified files skipped. The secrets scan found only env references and placeholder names.

- tylersavery/flutter-cardgame, martinoyovo/flutter-banking-app, suragch/minimalist_state_management_timer_app (Flutter), IEEE-VIT/ToDo-iOS (Swift).
- mutoe/nestjs-realworld-example-app, Example-Collection/NestJS-TypeORM-Example (NestJS).
- 000Nobody/Pygame-Platformer-Shooter (Pygame), harismuneer/Minesweeper-Desktop-Game, armin-reichert/pacman (Java), tsoding/nothing (C), milesturin/SDL2-Falling-Sand-Game (SDL2).
- Not taken: tim-hub/nestjs-typeorm-typescript-starter, krystiankaluzny/Tanks, PolyMarsDev/Cursor-Custodian, kubowania/space-invaders (no LICENSE), gitmitllc/nextjs-blog (licence not clearly the repo's own).

## Round 38 (Lua, Godot, Go, Vue, Android and Haskell games and apps)

Every LICENSE was read in the repo at the ingested commit; commits before 2023-01-01 only; no AI marker files; code only (art, audio, fonts and models left out); tests, vendor and minified files skipped. Vendored third-party libraries (legend-of-lua libraries/, godot-metroidvania-2d addons) were left out because they carry their own licences. Rows with literal signing secrets or API keys were left out.

- MIT: challacade/legend-of-lua, skrolikowski/2d-platformer, dotmobo/runner-game (Love2D Lua games), gdquest-demos/godot-3-beginner-2d-platformer, GDQuest/godot-metroidvania-2d (Godot GDScript; GDQuest art and audio are under separate licences and are not ingested).
- MIT: realworld-apps/golang-gin-realworld-example-app, mutoe/vue3-realworld-example-app, davidtakac/prognoza (Kotlin Android), AndrewBastin/Drizzle (Android), eckyputrady/haskell-scotty-realworld-example-app.
- Apache-2.0: wisnukurniawan/Compose-ToDo, cmota/wwweather (Android Kotlin).
- Not taken: adr1enbe4udou1n/fastapi-realworld-example-app, rhoboro/async-fastapi-sqlalchemy, fairingrey/actix-realworld-example-app, wolf4ood/realworld-axum (no LICENSE).

## Round 39 (popular libraries, frameworks and engines)

Every LICENSE was read in the repo at the ingested commit; commits before 2023-01-01 only (the last commit up to 2022-12-30); no AI marker files at that commit; code only (docs, tests, configs, art, audio and models left out); vendored third-party libraries skipped. Rows with literal keys or secrets were left out.

- MIT: bvaughn/react-window, vercel/swr, downshift-js/downshift, pmndrs/zustand, JedWatson/react-select, react-dnd/react-dnd, ngrx/platform, vuejs/vuex, PanJiaChen/vue-element-admin, vueuse/vueuse, bootstrap-vue/bootstrap-vue, typicode/json-server, koajs/koa, winstonjs/winston, expressjs/express, fastify/fastify, pythonarcade/arcade, gin-gonic/gin, go-chi/chi, labstack/echo, ggez/ggez, primefaces/primeng, melonjs/melonJS, photonstorm/phaser, playcanvas/engine, kitao/pyxel.
- Dual licensed, taken under MIT: BurntSushi/ripgrep (MIT or Unlicense), sharkdp/bat (MIT or Apache-2.0), not-fl3/macroquad (MIT or Apache-2.0).
- Apache-2.0: jaredpalmer/formik, spf13/cobra, hajimehoshi/ebiten, libgdx/libgdx.
- BSD-3-Clause: encode/httpx, pallets/click.
- zlib: raysan5/raylib.
- Not taken (already ingested in earlier rounds): psf/requests, pallets/flask, vuejs/pinia, godotengine/godot-demo-projects, excaliburjs/Excalibur, pixijs/pixijs, bevyengine/bevy. valor-software/ng2-charts is link-only (ISC is not on the allowed list).

## Round 40 (apps, tools and 3D libraries)

Every LICENSE was read in the repo at the ingested commit; commits up to 2022-12-30 only; no AI marker files at that commit; code only (docs, tests, configs, art, audio and models left out); vendored third-party libraries skipped. Rows with literal keys or secrets were left out.

- MIT: sveltejs/realworld, vercel/commerce, koel/koel, hoppscotch/hoppscotch, excalidraw/excalidraw, getgrav/grav, facebook/docusaurus (code only; the separate LICENSE-docs file covers its docs and none are ingested), tldraw/tldraw, mrdoob/three.js, medusajs/medusa, pmndrs/drei.
- Apache-2.0: mozilla/pdf.js, supabase/supabase, appsmithorg/appsmith.
- BSD-3-Clause: saleor/saleor, wagtail/wagtail.
- Not taken: TryGhost/Ghost (the pre-2023 snapshot has no root LICENSE), strapi/strapi (portions under a separate licence), tastejs/todomvc (mixed licences), clumsy-bird (GPL), lichess lila-ws (AGPL), payload and laravel/laravel (no LICENSE file at that commit).

## Round 41 (web, Python, Rust, Go and Java frameworks and libraries)

Every LICENSE was read in the repo at the ingested commit; commits up to 2022-12-30 only; no AI marker files at that commit; code only (docs, tests, configs left out); vendored third-party libraries skipped; content secret scan on every file.

- MIT: facebook/react, nuxt/nuxt, nestjs/nest, TanStack/query, reduxjs/redux-toolkit, axios/axios, trpc/trpc, tiangolo/fastapi, psf/black, pytest-dev/pytest, sqlalchemy/sqlalchemy, gofiber/fiber, tokio-rs/tokio.
- Dual licensed MIT or Apache-2.0, taken under MIT (LICENSE-MIT read at the commit): clap-rs/clap, actix/actix-web, SergioBenitez/Rocket.
- Apache-2.0: spring-projects/spring-boot, spring-projects/spring-petclinic, google/guava.
- BSD-3-Clause: gorilla/mux, pallets/jinja, scrapy/scrapy.
- Not taken (already ingested or not clean): vuejs/core, vite, vue-router, vue-cli, redux, svelte, django (earlier rounds); tokio-rs/axum, socket.io (no LICENSE file at the pre-2023 commit).

## Round 42 (CLI tools, web and Python libraries, Java and Rust)

Every LICENSE was read in the repo at the ingested commit; commits up to 2022-12-30 only; no AI marker files at that commit; code only (docs, tests, configs left out); vendored third-party libraries skipped; content secret scan on every file.

- MIT: ajeetdsouza/zoxide, Textualize/rich, junegunn/fzf, chartjs/Chart.js, lodash/lodash, date-fns/date-fns, tailwindlabs/tailwindcss, traefik/traefik, jesseduffield/lazygit, cli/cli, prettier/prettier, immerjs/immer, rust-lang/rustlings, pmndrs/jotai. sharkdp/fd is dual licensed MIT or Apache-2.0 and was taken under MIT (LICENSE-MIT read at the commit).
- Apache-2.0: caddyserver/caddy, square/okhttp, gohugoio/hugo, ReactiveX/RxJava, aio-libs/aiohttp, alacritty/alacritty, square/retrofit.
- BSD-3-Clause: pallets/werkzeug, encode/django-rest-framework, httpie/httpie, celery/celery, encode/starlette.
- Not taken: tauri-apps/tauri (licence file is an SPDX manifest, not read as a plain licence), remix-run/react-router (no LICENSE file at the commit), mui/material-ui (too large), and the repos already ingested in earlier rounds.

## Round 43 (JavaScript tooling, UI libraries and Android/Java libraries)

Every LICENSE was read in the repo at the ingested commit; commits up to 2022-12-30 only; no AI marker files at that commit; code only (docs, tests, configs left out); vendored third-party libraries skipped; content secret scan on every file.

- MIT: gothinkster/react-redux-realworld-example-app, Dogfalo/materialize, mochajs/mocha, ColorlibHQ/AdminLTE, ionic-team/capacitor, ionic-team/ionic-framework, framer/motion, twbs/bootstrap, jestjs/jest, webpack/webpack, expressjs/multer, rollup/rollup (its own code only), gulpjs/gulp, sindresorhus/got, moment/moment, mobxjs/mobx.
- Apache-2.0: puppeteer/puppeteer, home-assistant/core, square/moshi, google/gson.
- BSD-2-Clause: motdotla/dotenv.
- Not taken: flutter/flutter (no root LICENSE file at the pre-2023 commit), photonstorm/phaser3-examples and greensock/GSAP and kittykatattack/learningPixi (no LICENSE file), and the repos already ingested in earlier rounds.

## Round 44 (C and C++ libraries, Python data and ML libraries, Go and Rust tools)

Every LICENSE was read in the repo at the ingested commit; commits up to 2022-12-30 only; no AI marker files at that commit; code only (docs, tests, configs left out); vendored third-party directories skipped; content secret scan on every file. Large C and Python repos can carry a few small files with their own permissive notices in the file header; those headers are kept in the rows.

- MIT: spf13/viper, fdehau/tui-rs, crossterm-rs/crossterm, stretchr/testify, openai/gym, fastapi/typer, urfave/cli, fmtlib/fmt, plotly/dash, nlohmann/json, Textualize/textual, gabime/spdlog. diesel-rs/diesel is dual licensed MIT or Apache-2.0 and was taken under MIT.
- Apache-2.0: keras-team/keras, streamlit/streamlit, docker/cli, huggingface/transformers.
- BSD-3-Clause: jupyter/notebook, redis/redis, scikit-learn/scikit-learn, numpy/numpy.
- zlib: glfw/glfw, SFML/SFML, libsdl-org/SDL.
- Not taken: neovim/neovim (mixed Apache and Vim licences), tensorflow/tensorflow (too large), and the repos already ingested in earlier rounds.

## Round 45 (frameworks, engines and apps: 3D, UI, PHP, .NET, Ruby, Rust, Go, Dart)

Every LICENSE was read in the repo at the ingested commit; commits up to 2022-12-30 only; no AI marker files at that commit; code only (docs, tests, configs, art, audio and models left out); vendored third-party directories skipped; content secret scan on every file.

- MIT: ant-design/ant-design, uber-go/zap, JamesNK/Newtonsoft.Json, laravel/framework, symfony/symfony, jekyll/jekyll, nesbox/TIC-80 (code and demo scripts), AvaloniaUI/Avalonia, Automattic/mongoose, rubocop/rubocop, slimphp/Slim, sinatra/sinatra, hyperium/hyper, guzzle/guzzle, flame-engine/flame, sequelize/sequelize.
- Apache-2.0: BabylonJS/Babylon.js, serilog/serilog, DapperLib/Dapper (its License.txt states Apache 2.0 and links the licence text; the Dapper logo is not ingested).
- BSD-3-Clause: encode/uvicorn.
- zlib: love2d/love (the LICENSE for the LOVE source; only src/common files were taken, no bundled libraries).
- Not taken: ktorio/ktor, Kotlin/kotlinx.coroutines, grpc/grpc-go, eslint/eslint (already partly ingested), cocos2d/cocos2d-x (bundles code under other licences in external/), square/okhttp and mui/material-ui (excluded earlier), and the repos already ingested in earlier rounds (three.js, redux, vue core, django, fastapi, sqlalchemy, fiber, tokio, spring-boot, SFML, retrofit, webpack, prettier, jest, numpy, pandas, celery, scrapy, rich, viper, testify, mux, clap, Rocket, actix-web, diesel).

## Round 46 (large apps, engines and games: .NET, Elixir, Swift, Android, C++, Rust, PHP, Go, Ruby)

Every LICENSE was read in the repo at the ingested commit; commits up to 2022-12-30 only; no AI marker files at that commit; code only (docs, tests, configs, art, audio and models left out); vendored third-party directories skipped; content secret scan on every file.

- MIT: dotnet/aspnetcore, dotnet/efcore, AutoMapper/AutoMapper, phoenixframework/phoenix, vapor/vapor, Alamofire/Alamofire, godotengine/godot (engine source only; thirdparty/ skipped), OGRECave/ogre, FyroxEngine/Fyrox, ppy/osu (code only; osu-resources not ingested), fogleman/Craft, CorsixTH/CorsixTH (its LICENSE.txt is an MIT licence), chatwoot/chatwoot (files outside enterprise/ only; the enterprise/ directory is under a separate licence and was not ingested), BookStackApp/BookStack, pocketbase/pocketbase, gotify/server, huginn/huginn, getzola/zola.
- Apache-2.0: elixir-lang/elixir, android/compose-samples, miniflux/v2.
- BSD-3-Clause: appwrite/appwrite.
- Not taken: TryGhost/Ghost (no root LICENSE found at the ingested snapshot by the build check), android/architecture-samples (nothing matched the code filter), excalidraw/excalidraw and mui/material-ui (excluded), and the repos already ingested in earlier rounds.

## Round 47 (engines, games, editors, infra and ML libraries: C, C++, Go, Rust, JS, Python)

Every LICENSE was read in the repo at the ingested commit; commits up to 2022-12-30 only; no AI marker files at that commit; code only (docs, tests, configs, art, audio, maps and models left out); vendored and third-party directories skipped (for example Extras/ThirdPartyLibs in bullet3); content secret scan on every file.

- MIT: erincatto/box2d, iamkun/dayjs, fabricjs/fabric.js, paperjs/paper.js, microsoft/monaco-editor, sirupsen/logrus, DLR-RM/stable-baselines3, explosion/spaCy, smogon/pokemon-showdown (code only), mitmproxy/mitmproxy, and the dual-licensed rayon-rs/rayon, crossbeam-rs/crossbeam and dtolnay/anyhow (LICENSE-MIT read at the commit).
- Apache-2.0: nats-io/nats-server, helm/helm, containerd/containerd.
- BSD-3-Clause: google/googletest, google/leveldb, memcached/memcached (bipbuffer files with their own licence not ingested).
- BSD-2-Clause: gorilla/websocket, redis/go-redis.
- zlib: bulletphysics/bullet3 (own source only), DDNet/ddnet and teeworlds/teeworlds (code only; art, sound and maps not ingested).
- Not taken: opencv/opencv (rows came only from 3rdparty/), nginx/nginx (no root LICENSE file), scipy/scipy (bundled third-party licences), duckdb/duckdb and excalidraw/excalidraw (flagged, link-only), and the repos already ingested in earlier rounds or partly ingested (SDL, glfw, redis, transformers, keras, gym, axios, lodash, gorm, werkzeug, jinja, pytest, black, scikit-learn, nlohmann/json, imgui, spdlog, protobuf, Chart.js, JoltPhysics, open_spiel, traefik, caddy, prometheus).

## Round 48 (physics, math, science and quantum libraries, plus Go and JS projects: C++, Python, Go, JS)

Every LICENSE was read in the repo at the ingested commit; commits up to 2022-12-30 only; no AI marker files at that commit; code only (docs, tests, configs, art, audio and models left out); vendored and third-party directories skipped; content secret scan on every file.

- MIT: emberjs/ember.js, pyvista/pyvista.
- Apache-2.0: deepmind/mujoco, taichi-dev/taichi, quantumlib/Cirq, Qiskit/qiskit-terra, etcd-io/etcd.
- BSD-3-Clause: NVIDIAGameWorks/PhysX (its LICENSE.md is the NVIDIA BSD 3-clause text), sympy/sympy, networkx/networkx, xtensor-stack/xtensor, astropy/astropy, rdkit/rdkit, qutip/qutip.
- BSD-2-Clause: dartsim/dart (LICENSE is the BSD 2-clause text), sunpy/sunpy.
- Not taken: Unity-Technologies/ml-agents (no rows left after keeping only the package and trainer source), tauri-apps/tauri (root LICENSE is an SPDX manifest), scikit-image/scikit-image (LICENSE.txt is a per-file copyright manifest with mixed licences), and repos already partly ingested (alacritty, hugo, fzf, lazygit, jquery, nuxt).

## Round 49 (coding exercises and algorithm collections: Rust, Go, C++, Java)

Every LICENSE was read in the repo at the ingested commit; commits up to 2022-12-30 only; no AI marker files at that commit; code only; vendored directories skipped; content secret scan on every file.

- MIT: exercism/rust, exercism/go, exercism/cpp, exercism/java, TheAlgorithms/C-Plus-Plus, TheAlgorithms/Rust.
- Not taken: TheAlgorithms/C and TheAlgorithms/JavaScript (GPL-3.0), TheAlgorithms/Go and TheAlgorithms/Java (already partly ingested), OpenStax (CC BY-NC-SA 4.0), Python Data Science Handbook (text is CC BY-NC-ND), fastai/course22 (no licence file at the commit), hendrycks/math (contest problem rights unconfirmed).

## Round 50 (science, chemistry, quantum, signals and robotics libraries: Python and C++)

Every LICENSE was read in the repo at the ingested commit; commits up to 2022-12-30 only; no AI marker files at that commit; code only (docs, notebooks prose, tests, configs and data left out); vendored and third-party directories skipped; content secret scan on every file. RobotLocomotion/drake: the LICENSE says some portions may carry other permissive licences, so every ingested file was checked and none carries another copyright or licence header.

- MIT: AtsushiSakai/PythonRobotics, deepchem/deepchem.
- Apache-2.0: pyscf/pyscf, quantumlib/OpenFermion, Qiskit/qiskit-tutorials.
- BSD-3-Clause: RobotLocomotion/drake, psi4/psi4numpy, scikit-bio/scikit-bio, mne-tools/mne-python, python-control/python-control.
- Not taken: biopython (Biopython License Agreement is outside the allowed list), rlabbe/Kalman-and-Bayesian-Filters-in-Python (only a license.html at the commit), swcarpentry/python-novice-inflammation (no root LICENSE file at the commit), NxRLab/ModernRobotics (no rows matched the code filter), volkamerlab/teachopencadd and galaxyproject/training-material (prose and notebooks, deferred), and OpenMM, pymatgen, wrangling-genomics (upstream skips).

## Round 51 (secret audit removal)

A literal-key audit of every ingested row removed 4 rows that contained example secret keys: one row from SergioBenitez/Rocket (examples/config/Rocket.toml, a demo secret_key) and three rows from pallets/flask (docs/config.rst, example SECRET_KEY values). No other row matched.

## Round 52 (re-pin of branch-pinned rows to pre-2023 commits)

An audit found that rows snapshotted from main/master branches had drifted to 2026 content, breaking the pre-2023 rule. Every branch-pinned row was re-pinned: each source file was pinned to its repo's last commit before 2022-12-30; a row was kept only if its file's content at that commit matches verbatim (source URL updated to the pinned commit), rebuilt from the old tree with the same licence gates and secret scan when the file had changed, and dropped when the file did not exist at that commit or could not be rebuilt. LICENSE files were re-read at the pinned commits.

- Phase 1, docs and website repos (37 repos): 10824 -> 5502 rows. Total dataset 31,503 -> 26,180 rows; 25 emptied course files were removed.
- Phase 2, code repos (88 repos): 7968 -> 4152 rows, plus swiftlang/swift-testing (117 rows) and igapyon/klondike (44 rows) dropped entirely (both repos created after 2022; no pre-2023 commit exists). Total dataset 26,180 -> 22,203 rows; 25 more emptied course files were removed.
- Repos fully dropped during the re-pin (no usable rows at the pinned commit): adr/adr.github.io, atcoder/ac-library, github/docs, google/filament, pixijs/pixijs, prometheus/docs, pydantic/pydantic, rust-lang/cargo, sveltejs/svelte.
- Licence corrections from re-reading LICENSE at the pinned commits: vuejs/docs is MIT (rows were mislabeled CC BY 4.0); GoogleChrome/developer.chrome.com is Apache-2.0. colyseus/docs was dropped (no LICENSE file at the pinned commit).

## Round 53 (science/math libraries, batch 30)

1,701 rows from 14 science/math libraries, each verified at the pinned pre-2023 commit (LICENSE text read at that commit; no AI-assistant marker files in the pinned trees; per-file content scan; one pywt row dropped for an example password literal in util/refguide_check.py).

- nschloe/meshio MIT 0138cc86 (2022-03-11): 132 rows
- kinnala/scikit-fem BSD-3-Clause a583d3f8 (2022-12-23): 69 rows
- hgrecco/pint BSD-3-Clause f89e183e (2022-12-29): 92 rows
- lmfit/uncertainties BSD-3-Clause 804adccf (2022-08-23): 44 rows
- PyWavelets/pywt MIT cef09e7f (2022-09-17): 130 rows
- biotite-dev/biotite BSD-3-Clause fe697efb (2022-12-15): 177 rows (doc/static/fonts excluded - SIL OFL fonts; the one fonts.css row was dropped)
- geoopt/geoopt Apache-2.0 27a1e6fd (2022-11-28): 134 rows
- pymc-devs/pytensor BSD-3-Clause 9ae4895c (2022-12-30): 210 rows (licence text lives in doc/LICENSE.txt; root LICENSE.txt is a pointer)
- HIPS/autograd MIT c6d81ce7 (2022-09-29): 70 rows
- joblib/joblib BSD-3-Clause 6836640a (2022-11-25): 171 rows
- simpeg/discretize MIT 69e2d6fb (2022-12-07): 192 rows
- pydy/pydy BSD-3-Clause 2a274c0d (2022-12-05): 111 rows
- lmfit/lmfit-py BSD-3-Clause c2de93ca (2022-11-27): 56 rows
- poliastro/poliastro MIT f06d50d8 (2022-11-07): 113 rows

scikit-bio and python-control from the same batch were already ingested in round 50 and were not re-ingested. scikit-bio's FASTQ test data remains excluded by its special terms (and .fastq is outside the code-file set, so no FASTQ content was ever ingested). cvxpy and xarray were excluded upstream.

## Round 54 (science/math/visualization libraries, batch 31)

1,849 rows from 15 libraries, each verified at the pinned pre-2023 commit (LICENSE text read at that commit; no AI-assistant marker files in the pinned trees; per-file content scan; one yt row dropped for a token-like literal in yt/config.py).

- Unidata/MetPy BSD-3-Clause b1cf2ba8 (2022-12-29): 74 rows (wx_symbols.ttf excluded - CC BY 4.0 font requiring attribution; font files are outside the code set and no wx_symbols rows were ingested)
- dipy/dipy BSD-3-Clause 089a02ad (2022-12-21): 208 rows
- has2k1/plotnine MIT 4d60b353 (2022-12-31): 107 rows
- lightkurve/lightkurve MIT 843f0b5f (2022-11-23): 199 rows
- lmcinnes/umap BSD-3-Clause 3f19ce19 (2022-12-28): 102 rows
- mwaskom/seaborn BSD-3-Clause 10c3ed87 (2022-12-30): 42 rows
- nilearn/nilearn BSD-3-Clause f40ecbae (2022-12-13): 108 rows
- pyproj4/pyproj MIT 52cba958 (2022-12-27): 134 rows
- pyro-ppl/pyro Apache-2.0 e082c09c (2022-12-29): 135 rows
- scikit-learn-contrib/hdbscan BSD-3-Clause e55f9574 (2022-11-10): 85 rows
- scikit-learn-contrib/imbalanced-learn MIT 8a42dfc7 (2022-12-28): 96 rows
- shapely/shapely BSD-3-Clause 9105bd32 (2022-12-28): 163 rows (ci/wheelbuilder/ excluded - GEOS/MSVC notices; no rows came from it)
- statsmodels/statsmodels BSD-3-Clause e2dc74a6 (2022-12-28): 113 rows
- tensorly/tensorly BSD-3-Clause 0db7d20b (2022-12-31): 119 rows
- yt-project/yt BSD-3-Clause 9725a7da (2022-12-30): 164 rows (yt/frontends/artio/artio_headers/ excluded - LGPL-3 headers; no rows came from it)

pydicom is OUT and link-only: its project-specific MIT-style license is not on the allowed license list (same ruling as Biopython). astroquery, dask, geopandas, nibabel, pysal and rasterio are link-only pending confirmation of the upstream scan flags.

## Round 55 (GSM8K, miniF2F, mathlib4)

15,110 rows. GSM8K and miniF2F are TRAINING-ONLY: every row carries training_only=true and they must never be used in any eval set.

- openai/grade-school-math (GSM8K) MIT 3101c7d5 (2021-11-19): 14,946 rows - train.jsonl (7,473) and train_socratic.jsonl (7,473) only; the test splits are excluded permanently so the benchmark stays usable. Rows are question -> step-by-step answer with calculator annotations stripped and the #### final marker kept.
- facebookresearch/miniF2F MIT 876a7fa8 (2022-11-25): 38 rows - Lean sources only (lean/src/minif2f_import.lean, test.lean, valid.lean), chunked code rows, TRAINING-ONLY. hollight/isabelle/metamath skipped.
- leanprover-community/mathlib4 Apache-2.0 70c3e2a (pre-2023): 126 rows - normal .lean code rows.

## Round 56 (ML/data libraries, batch 32)

2,524 rows from 18 libraries, each verified at the pinned pre-2023 commit (LICENSE text read at that commit; no AI-assistant marker files; per-file content scan; one bokeh row from release/credentials.py dropped for a credential-shaped literal). Submodule gitlinks (xgboost cub/dmlc-core/gputreeshap, LightGBM external_libs, cantera eigen/fmt/sundials and others) are commit pointers, not file content, and produced zero rows.

- albumentations-team/albumentations MIT 2a1826d4 (2022-12-21): 180 rows
- arviz-devs/arviz Apache-2.0 a2bdfda1 (2022-12-28): 171 rows
- bokeh/bokeh BSD-3-Clause 54d01a9b (2022-12-29): 63 rows (bokehjs/test/assets/fonts excluded - SIL OFL; no font rows were produced)
- deepmind/dm-haiku Apache-2.0 9c9624a5 (2022-12-22): 95 rows
- dmlc/xgboost Apache-2.0 9a98c372 (2022-12-29): 99 rows
- google/jax Apache-2.0 8df97ff2 (2022-12-30): 78 rows
- holoviz/holoviews BSD-3-Clause 1077a7cc (2022-12-30): 251 rows
- kornia/kornia Apache-2.0 5842c1bc (2022-12-31): 116 rows
- microsoft/LightGBM MIT 80f5666c (2022-12-30): 210 rows
- nltk/nltk Apache-2.0 a199b8e9 (2022-12-31): 250 rows
- pyg-team/pytorch_geometric MIT abc3ad21 (2022-12-31): 62 rows
- pymc-devs/pymc Apache-2.0 a7f361bd (2022-12-29): 201 rows
- pyqtgraph/pyqtgraph MIT b2de5fc5 (2022-12-31): 138 rows
- pytorch/vision BSD-3-Clause 32d254bb (2022-12-21): 145 rows
- scverse/anndata BSD-3-Clause 312e6ff7 (2022-12-20): 86 rows
- scverse/scanpy BSD-3-Clause d7e13025 (2022-11-03): 175 rows
- xgcm/xgcm MIT 8ef57b6d (2022-12-13): 57 rows
- Cantera/cantera BSD-3-Clause 2ce92eac (2022-12-15): 147 rows

Link-only, never ingested: librosa (ISC license is not on the allowed list), matplotlib (PSF license plus bundled fonts), optuna (unconfirmed upstream scan hit), Open3D (mixed third-party licenses).

## Round 57 (tutorial notebooks and course code, queue round)

736 rows from 8 teaching repositories, each verified at the pinned pre-2023 commit (LICENSE read at that commit; no AI-assistant marker files; content secret scan clean). Rows are code cells from Jupyter notebooks (code cells only, notebook outputs excluded) and, for PennyLaneAI/qml, the tutorial .py modules; notebook prose (markdown cells) is not ingested.

- PennyLaneAI/qml Apache-2.0 0e76f071 (2022-09-23): 307 rows
- ageron/handson-ml3 Apache-2.0 72a54664 (2022-12-12): 222 rows (code cells only)
- astropy/astropy-tutorials BSD-3-Clause 29edb599 (2022-11-09): 57 rows
- barbagroup/AeroPython BSD-3-Clause (software) and CC BY 4.0 (instructional text) 06894fc2 (2022-06-30): 48 rows
- karpathy/nn-zero-to-hero MIT 74aac39a (2022-11-28): 32 rows
- huggingface/deep-rl-class Apache-2.0 5a411763 (2022-12-15): 32 rows
- barbagroup/CFDPython BSD-3-Clause (software) and CC BY 3.0 (instructional text) 92c82200 (2022-08-03): 23 rows
- huggingface/diffusion-models-class Apache-2.0 ba9e79ed (2022-12-01): 15 rows

## Round 58 (large apps and game engines, discovery wave 1)

2,526 rows from 22 large applications and game engines/frameworks, each verified at the pinned pre-2023 commit (LICENSE text read and classified at that commit; no AI-assistant marker files; per-file content scan). 9 home-assistant rows from auth/oauth modules were dropped for credential-shaped literals per the content-scan rule. Submodule gitlinks (libgdx, ddnet) are commit pointers and produced zero rows.

- godotengine/godot MIT ea11ffc8 (2022-12-30): 362 rows
- home-assistant/core Apache-2.0 d9aff9d7 (2022-12-29): 309 rows
- melonjs/melonJS MIT bfc83573 (2022-12-30): 172 rows
- zulip/zulip Apache-2.0 9c18641e (2022-12-27): 163 rows
- vector-im/element-web Apache-2.0 b034ada6 (2022-12-29): 159 rows
- excaliburjs/Excalibur BSD-2-Clause e96e9af5 (2022-12-02): 139 rows
- libgdx/libgdx Apache-2.0 28223b61 (2022-12-28): 128 rows
- OpenLoco/OpenLoco MIT 45d9fb29 (2022-12-29): 122 rows
- go-gitea/gitea MIT a609cae9 (2022-12-30): 112 rows
- BabylonJS/Babylon.js Apache-2.0 901e370c (2022-12-29): 105 rows
- DDNet/ddnet zlib 2847d0f6 (2022-12-30): 100 rows
- RocketChat/Rocket.Chat MIT 350a5233 (2022-12-29): 95 rows
- pixijs/pixijs MIT d13ade4a (2022-12-19): 88 rows
- louislam/uptime-kuma MIT 5554432b (2022-12-29): 76 rows
- photonstorm/phaser MIT e737db21 (2022-12-27): 73 rows
- miniflux/v2 Apache-2.0 c071201e (2022-12-29): 65 rows
- BookStackApp/BookStack MIT 5393465e (2022-12-16): 63 rows
- immich-app/immich MIT befd0f6e (2022-12-29): 61 rows
- MovingBlocks/Terasology Apache-2.0 ecf17d98 (2022-12-18): 58 rows
- getgrav/grav MIT 720a965c (2022-12-02): 50 rows
- node-red/node-red Apache-2.0 f7371626 (2022-12-29): 26 rows

Godot demo projects (godotengine/godot-demo-projects MIT d3cc6be6, 2022-12-19) were vetted and built (55 rows) but fully deduplicated against existing corpus content; no new rows were added. OUT: jgraph/drawio (default-branch history was squashed and no reachable commit predates 2023, so the pre-2023-commit gate cannot be satisfied).

## Round 59 (scientific/ML libraries, batch 33)

2,332 rows from 20 libraries, each verified at the 011-pinned pre-2023 commit (LICENSE text read and classified at that commit; no AI-assistant marker files; content secret scan clean; zero dedupe losses). Vendored paths produced zero rows (napari _vendor/ and utils/colormaps/vendored/ are excluded by the builder's vendor filter; their bundled licenses - MIT/BSD-style - were not needed). scvi/external/ and dm_control/third_party/ were excluded as vendored/third-party (1 scvi/external/__init__.py row dropped; dm_control kinova models carry a non-allowlisted "all rights reserved" notice but are XML-only and produced no rows; dm_control ant models are MIT). Gitlinks (awkward awkward-cpp/rapidjson, scvi-tools docs/tutorials/notebooks) are commit pointers and produced zero rows. PettingZoo: the relayed MIT+Apache dual-license claim did not map to the tree at this commit - the root LICENSE is Apache-2.0, it is the only license file, and no MIT headers were found in any .py file; ingested as Apache-2.0.

- cggh/scikit-allel MIT 0abf7ff9 (2021-11-24): 200 rows
- sktime/sktime BSD-3-Clause 8144769c (2022-12-31): 180 rows
- unit8co/darts Apache-2.0 fab7ddf7 (2022-12-29): 169 rows
- scikit-rf/scikit-rf BSD-3-Clause 0f2fbc6e (2022-12-06): 165 rows
- scverse/squidpy BSD-3-Clause 04eda27e (2022-12-26): 164 rows
- scikit-hep/awkward BSD-3-Clause 42ec00bf (2022-12-31): 141 rows
- tslearn-team/tslearn BSD-2-Clause a5157a65 (2022-12-22): 138 rows
- deepmind/dm_control Apache-2.0 ae85a288 (2022-12-15): 131 rows
- scikit-optimize/scikit-optimize BSD-3-Clause a2369ddb (2021-10-12): 126 rows
- scikit-hep/vector BSD-3-Clause 182743d6 (2022-12-27): 114 rows
- scikit-learn-contrib/category_encoders BSD-3-Clause 1def4282 (2022-12-29): 113 rows
- blue-yonder/tsfresh MIT da062749 (2022-12-31): 103 rows
- scverse/scvi-tools BSD-3-Clause 8b5c2aaa (2022-12-31): 98 rows
- cclib/cclib BSD-3-Clause 49b0cd60 (2022-12-18): 96 rows
- SALib/SALib MIT f993e457 (2022-12-25): 95 rows
- Pyomo/pyomo BSD-3-Clause fe7f9d89 (2022-12-30): 85 rows
- Farama-Foundation/PettingZoo Apache-2.0 d90483c4 (2022-12-28): 73 rows
- napari/napari BSD-3-Clause 562cc7f8 (2022-12-27): 50 rows
- anyoptimization/pymoo Apache-2.0 4be9cb01 (2022-12-21): 47 rows
- yzhao062/pyod BSD-2-Clause b2d66066 (2022-12-21): 44 rows

Link-only, never ingested: pysam (GPL-entangled), iminuit (LGPL), cellpose, nipype, ignite, uproot4, stardist, pyhf (unconfirmed upstream scan hits).

## Round 60 (game engines and large apps, discovery wave 2)

2,161 rows from 21 projects, each verified at the pinned pre-2023 commit (LICENSE text read and classified at that commit, including nonstandard license filenames; no AI-assistant marker files; content secret scan). 16 rows dropped by the secret scan (credential-shaped literals in config/auth/test-hook files across actual, superset, filebrowser, redash, synapse and others). 247 rows deduped against the corpus; filebrowser/filebrowser (Apache-2.0, 11e92021, 2022-12-26) was built and vetted but fully deduplicated - all 53 rows were already present - so it contributes no new rows. SFML extlibs/ (53 rows) excluded as third-party headers; GDevelop ThirdParty and love2d src/libraries produced zero rows (structurally excluded). Gitlinks (superset x8, mumble x8) are commit pointers and produced zero rows.

- stride3d/stride MIT c2108c84 (2022-12-29): 214 rows
- o3de/o3de Apache-2.0 c9368cc6 (2022-12-29): 184 rows
- phacility/phabricator Apache-2.0 9426765a (2022-06-14): 166 rows
- libsdl-org/SDL zlib 98678b5d (2022-12-29): 165 rows
- 4ian/GDevelop MIT (license.txt: core, engine, IDE, extensions) f0151b2e (2022-12-29): 140 rows
- apache/superset Apache-2.0 9c0d6c51 (2022-12-29): 125 rows
- jMonkeyEngine/jmonkeyengine BSD-3-Clause 7f927f0c (2022-12-28): 122 rows
- matrix-org/synapse Apache-2.0 044fa1a1 (2022-12-29): 116 rows
- liballeg/allegro5 BSD-3-Clause d53cc974 (2022-12-16): 109 rows
- mumble-voip/mumble BSD-3-Clause cc5a5705 (2022-12-28): 105 rows
- playcanvas/engine MIT 94b4303c (2022-12-23): 103 rows
- FyroxEngine/Fyrox MIT 9cdda152 (2022-12-29): 100 rows
- jitsi/jitsi-meet Apache-2.0 77e02a09 (2022-12-22): 90 rows
- raysan5/raylib zlib dbdbbea6 (2022-12-28): 76 rows
- saleor/saleor BSD-3-Clause 36c0a202 (2022-12-29): 67 rows
- actualbudget/actual MIT 88030948 (2022-12-29): 57 rows
- bevyengine/bevy MIT b027d402 (2022-12-29): 56 rows
- getredash/redash BSD-2-Clause 32809913 (2022-10-06): 48 rows
- love2d/love zlib 456f8976 (2022-12-29): 44 rows
- SFML/SFML zlib 5e9bb60d (2022-12-29): 38 rows
- medusajs/medusa MIT eda26f6e (2022-12-29): 36 rows

OUT this wave: pretix/pretix (LICENSE at the pinned commit is AGPLv3, not Apache as assumed - link-only), TryGhost/Ghost (no usable pre-2023 tree on the default branch; root of the pinned commit is not the application).

## Round 61 (C/C++ game-dev libraries, batch 35)

2,845 rows from 18 libraries, each verified at the 011-pinned pre-2023 commit (LICENSE text read and classified at that commit; no AI-assistant marker files; content secret scan clean; zero dedupe losses). bx tests/url_test.cpp contains a URL-parser test vector with a placeholder password (scheme://username:password@host.rs) - clearly test data, kept per the relayed instruction. assimp contrib/ and test/models*/ and bgfx 3rdparty/ (glslang carries GPL-3 components) produced zero rows (assimp contrib and bgfx 3rdparty are vendored third-party; the builder's selection and the explicit filters kept them out). pyglet website/ excluded (CC BY icon). libtcod vcpkg gitlink produced zero rows. glad: LICENSE at the pin is MIT for the glad source code with generated code under the Khronos/Apache-2.0 terms - both allowlisted; the repo's checked-in generated code was ingested as ordinary rows. glm: dual "Happy Bunny License or MIT" - ingested under the MIT option. wgpu: LICENSE-MIT + LICENSE-APACHE dual, ingested under MIT (both allowlisted). stb: MIT or public domain per file header, ingested under MIT. panda3d: LICENSE text confirmed as a BSD-3-Clause variant (sender's "Modified BSD"); its CC BY 3.0 sample grass texture is outside the code set.

- gfx-rs/wgpu MIT 224ff389 (2022-12-27): 250 rows
- nothings/stb MIT 163fa11f (2022-12-28): 212 rows
- SanderMertens/flecs MIT fd73b868 (2022-12-30): 208 rows
- microsoft/DirectXTK MIT 80e64bc3 (2022-12-27): 207 rows
- bkaradzic/bgfx BSD-2-Clause 5f435ea5 (2022-12-28): 195 rows
- g-truc/glm MIT fc8f4bb4 (2022-10-26): 193 rows
- assimp/assimp BSD-3-Clause 05279f8b (2022-12-31): 174 rows
- recastnavigation/recastnavigation zlib b43c82c8 (2022-12-29): 167 rows
- libtcod/libtcod BSD-3-Clause 405889de (2022-12-25): 164 rows
- bkaradzic/bx BSD-2-Clause aed1086c (2022-11-15): 161 rows
- panda3d/panda3d BSD-3-Clause b9cff340 (2022-12-28): 159 rows
- pyglet/pyglet BSD-3-Clause fdf5fe24 (2022-12-28): 156 rows
- slembcke/Chipmunk2D MIT fac6c342 (2022-04-26): 146 rows
- tinyobjloader/tinyobjloader MIT 45f683cb (2022-12-13): 116 rows
- fmtlib/fmt MIT 6056e071 (2022-12-30): 96 rows
- Dav1dde/glad MIT (source) / Apache-2.0 (Khronos generated) f237a2bf (2022-10-28): 93 rows
- Zulko/moviepy MIT 6b852307 (2022-10-16): 85 rows
- moderngl/moderngl MIT 1c33db79 (2022-12-22): 63 rows

Link-only, never ingested: filament (real-looking private key in old examples), entt (credential-like pattern in a deploy workflow, unconfirmed).

## Round 62 (Python libraries, batch 36)

2,123 rows from 22 libraries, each verified at the pinned pre-2023 commit (LICENSE text read and classified at that commit; no AI-assistant marker files; content secret scan clean; dedupe by source+instruction against the corpus). Secret-scan judgments this round: peewee examples/twitter/app.py contains a hardcoded Flask SECRET_KEY literal, so that one row was dropped; urllib3 docstring proxy credentials, alembic docstring postgres user:pass@host placeholder, and the starlette password-mask in URL.__repr__ are all placeholders, kept. isort _vendored/ caught by the vendored-path filter (zero rows from it); jedi typeshed + django-stubs and lark nearley gitlinks produced zero rows. httpx re-audit outcome (batch 23 follow-up): the corpus's 58 httpx rows re-pinned to 10a3b68a scan clean (0 hits), and the flagged hits at 4cbf13e were all user:pass@host placeholders in docs/docstrings/tests - false alarm, nothing dropped. Reclassified this round per the re-read at these pins: starlette, alembic and peewee moved from link-only to ingested (placeholder/test credentials only); aiohttp ingested with examples/server.key excluded by the file-selection filter (the 27-line RSA demo key is never ingested; the rest of the aiohttp rows scan clean).

- sqlalchemy/alembic MIT 7cda8187: 218 rows
- aio-libs/aiohttp Apache-2.0 ed04b4da: 213 rows
- urllib3/urllib3 MIT 6cfdca58: 176 rows
- PyCQA/isort MIT 64c983ec: 129 rows
- sdispater/pendulum MIT b20874b8: 128 rows
- davidhalter/jedi MIT 66e97e5b: 126 rows
- coleifer/peewee MIT 965f06fc: 125 rows
- python-poetry/poetry MIT 7105971f: 120 rows
- lark-parser/lark MIT f3d79040: 107 rows
- yaml/pyyaml MIT 957ae4d4: 102 rows
- tiangolo/typer MIT 35c63685: 88 rows
- pytoolz/toolz BSD-3-Clause 9fef85aa: 86 rows
- python-attrs/attrs MIT 88d2a377: 84 rows
- ijl/orjson MIT 45ad4a45: 75 rows
- python-attrs/cattrs MIT 9ff744f1: 64 rows
- encode/starlette BSD-3-Clause 008e3a51: 64 rows
- marshmallow-code/marshmallow MIT 0b0bdd36: 57 rows
- arrow-py/arrow Apache-2.0 74a759b8: 52 rows
- Delgan/loguru MIT 6196ab6d: 48 rows
- grantjenks/python-sortedcontainers Apache-2.0 92ef5001: 24 rows
- jcrist/msgspec BSD-3-Clause c8e316fa: 20 rows
- more-itertools/more-itertools MIT 401a2c11: 17 rows


## Round 63 (apps and game engines, discovery wave 3)

1,998 rows from 21 projects, each verified at the pinned pre-2023 commit (LICENSE text read and classified at that commit; no AI-assistant marker files; content secret scan clean; dedupe by source+instruction against the corpus). wallabag COPYING.md, concrete5 LICENSE.TXT and CorsixTH LICENSE.txt each resolve to the MIT terms text; teeworlds license.txt is zlib. Secret-scan judgments: keystone docs Header.tsx carries a published Algolia docsearch key (search-only, public by design) - that row was dropped as a literal key string; vendure dev-server dev-config.ts postgres admin/secret on 127.0.0.1 and wekan api.py testtest/testtest are local dev/test placeholders, kept. Lychee 1 gitlink and ct-js 4 gitlinks produced zero rows; corona 21 gitlinks produced zero rows (no submodule content ingested). OUT forever: octobercms/october (proprietary EULA at the pinned commit), SFTtech/openage (GPLv3+ at the pinned commit), mapeditor/tiled (COPYING maps src/tiled and src/plugins to GPL; only the small libtiled dirs are BSD-2, not worth a partial ingest).

- LWJGL/lwjgl3 BSD-3-Clause ee2dc3bb: 272 rows
- coronalabs/corona MIT 11763100: 170 rows
- concrete5/concrete5 MIT 629088a1: 145 rows
- wekan/wekan MIT 55913192: 136 rows
- CorsixTH/CorsixTH MIT ebf48979: 122 rows
- teeworlds/teeworlds zlib d10829d7: 117 rows
- aframevr/aframe MIT e3912e50: 109 rows
- keystonejs/keystone MIT b52713b1: 103 rows
- mrdoob/three.js MIT 4fa01465: 103 rows
- ct-js/ct-js MIT c1d5f688: 101 rows
- gogs/gogs MIT c53b7e96: 77 rows
- vendure-ecommerce/vendure MIT f904b855: 65 rows
- Sylius/Sylius MIT 83ee7d38: 64 rows
- LycheeOrg/Lychee MIT 27ba2b2c: 63 rows
- kimai/kimai MIT 95e06746: 63 rows
- AdamsLair/duality MIT ed635393: 62 rows
- bagisto/bagisto MIT 716cc2ee: 50 rows
- kanboard/kanboard MIT 7c0a239e: 50 rows
- replit/kaboom MIT c28a93b9: 48 rows
- wallabag/wallabag MIT a6cb4e7b: 45 rows
- huginn/huginn MIT d72301b4: 33 rows


## Round 64 (large applications and game engines, discovery wave 4)

1,681 rows from 11 projects, each verified at the pinned pre-2023 commit (license text read and classified at that commit; no AI-assistant marker files; content secret scan clean with zero hits; dedupe by source+instruction against the corpus). rails/rails carries its MIT terms in MIT-LICENSE (root has no LICENSE file) - MIT. urho3d/Urho3D is MIT per README pointing at licenses/urho3d/LICENSE; its Source/ThirdParty/ vendored tree (25 bundled libraries with separate licenses) produced zero rows. openfl and heaps are thin trees with most content in submodules, hence their low row counts. drawio produced no rows (clone failed); llama.cpp, api-platform, payload, refine, code-server, matter.js, Crafty and hextris were not built this round.

- apache/httpd Apache-2.0 f0bdbce5: 304 rows
- meilisearch/meilisearch MIT 776acb5e: 262 rows
- kivy/kivy MIT 3c173616: 224 rows
- qdrant/qdrant Apache-2.0 7b59d2b4: 170 rows
- weaviate/weaviate BSD-3-Clause f9423e63: 163 rows
- restic/restic BSD-2-Clause 0de3b247: 161 rows
- rclone/rclone MIT c6c67a29: 158 rows
- urho3d/Urho3D MIT bd3d97f7: 139 rows
- rails/rails MIT 29afcac5: 80 rows
- openfl/openfl MIT 0ada5b9e: 16 rows
- HeapsIO/heaps MIT 7cdb887c: 4 rows


## Round 65 (Rust and Go libraries and tools, batch 37)

3,411 rows from 25 projects, each verified at the pinned pre-2023 commit (LICENSE text read at that commit; no AI-assistant marker files; own content secret scan; dedupe by source+instruction plus output text against the corpus). Dual-licensed Rust crates (MIT or Apache-2.0) are ingested under the license named per row; rustls offers Apache-2.0, ISC and MIT and its rows are labelled MIT. chrono LICENSE.txt carries both MIT and Apache-2.0 terms. Excluded or zero-row paths: chi testdata/key.pem, rustls bogo/keys/*.pem, smol examples certificate and identity files (not code extensions), image tests/images/tga/testsuite/, bat tests/syntax-tests/source/, bat 82 gitlinks (zero rows), test directories generally. Secret-scan judgments: reqwest src/proxy.rs test proxy URLs (foo:bar, username:password) are placeholders, kept; reqwest src/tls.rs has a PEM header test string with an empty body, no key material, kept; cli/cli liveshare test server key is under a test path and produced no rows. bat: the corpus already held bat at b6b9d3a6 (30 rows); the batch-37 pin 4e34b362 is a different commit, so only rows with output text not already in the corpus were added (126). chi: 33 rows already in the corpus at the same commit were skipped. Not ingested: tokio-rs/axum (no root LICENSE file at the pinned commit; MIT LICENSE files exist only inside the axum, axum-core, axum-extra and axum-macros crate dirs; held for a decision), rust-lang/regex (link-only).

- dandavison/delta MIT 5cef3872: 310 rows
- image-rs/image MIT b34c9c97: 306 rows
- chronotope/chrono MIT 7c5e631f: 264 rows
- rustls/rustls MIT 6087246d: 228 rows
- time-rs/time MIT b5c4bc1a: 196 rows
- prometheus/client_golang Apache-2.0 27f0506d: 193 rows
- seanmonstar/reqwest MIT cdbf84fe: 181 rows
- rust-random/rand MIT b9e7d84c: 176 rows
- rust-ndarray/ndarray MIT 2c0ae321: 175 rows
- PyO3/pyo3 Apache-2.0 8af48bbb: 174 rows
- nushell/nushell MIT ececca7a: 170 rows
- sharkdp/bat MIT 4e34b362: 126 rows
- tower-rs/tower MIT 6f305061: 116 rows
- cli/cli MIT 6618baaf: 112 rows
- dimforge/nalgebra Apache-2.0 b2da4609: 111 rows
- charmbracelet/bubbletea MIT b63a0ae3: 97 rows
- sharkdp/hyperfine MIT 4fe8db41: 84 rows
- dimforge/rapier Apache-2.0 68d7cedf: 73 rows
- tokio-rs/tracing MIT b28c9351: 72 rows
- urfave/cli MIT 8c0fb2db: 61 rows
- go-chi/chi MIT 528cd326: 60 rows
- bitflags/bitflags MIT 89f03d5c: 38 rows
- smol-rs/smol MIT f5c45807: 34 rows
- sharkdp/fd MIT de611c88: 30 rows
- ajeetdsouza/zoxide MIT 7af4da1d: 24 rows


## Round 66 (JavaScript and TypeScript libraries, batch 38, plus axum)

2,509 rows from 25 projects, each verified at the pinned pre-2023 commit (root LICENSE text read at that commit; no AI-assistant marker files; own content secret scan; dedupe by source+instruction plus output text against the corpus). rollup: LICENSE.md and LICENSE-CORE.md are MIT; the bundled-package notices in LICENSE.md are for untracked bundled packages and none of those packages are in the pinned tree. mocha: docs/ excluded (CC BY 4.0 attribution content, 22 rows dropped); source ingested under MIT. typeorm: sample and src files use localhost placeholder DB logins (root/admin, test/test), kept; two sample files with LAN-host example passwords (sample1-simple-entity/app.ts, sample4-many-to-many/app.ts) were dropped. ajv and date-fns gitlinks produced zero rows. tokio-rs/axum has no root LICENSE at the pinned commit, so by the owner's decision only the four crate directories axum/, axum-core/, axum-extra/ and axum-macros/ were ingested, each of which carries its own MIT LICENSE file at the pin (axum/LICENSE, axum-core/LICENSE, axum-extra/LICENSE, axum-macros/LICENSE); examples/ and everything else skipped (the TLS example key.pem files are never ingested). Link-only/OUT unchanged.

- tokio-rs/axum MIT 978ae633: 349 rows
- evanw/esbuild MIT d59ca108: 211 rows
- terser/terser BSD-2-Clause b90215a1: 177 rows
- sinonjs/sinon BSD-3-Clause ef76b5bb: 123 rows
- apache/echarts Apache-2.0 eaa332bb: 120 rows
- postcss/postcss MIT 1d4c509c: 111 rows
- josdejong/mathjs Apache-2.0 61a21da6: 107 rows
- tj/commander.js MIT 5f3f004b: 104 rows
- less/less Apache-2.0 eefe33a4: 103 rows
- ajv-validator/ajv MIT 35034b6b: 101 rows
- tailwindlabs/tailwindcss MIT 8b13ecfe: 98 rows
- typeorm/typeorm MIT 15a4eb94: 97 rows
- gulpjs/gulp MIT 85896d4f: 94 rows
- moment/moment MIT 000ac180: 89 rows
- cheeriojs/cheerio MIT 0e1a9789: 84 rows
- rollup/rollup MIT 87f20273: 75 rows
- chaijs/chai MIT 84abea19: 71 rows
- SBoudrias/Inquirer.js MIT 898ad75d: 70 rows
- immerjs/immer MIT 5721bb7c: 65 rows
- mochajs/mocha MIT 202e9b8b: 61 rows
- node-fetch/node-fetch MIT 55a4870a: 59 rows
- uuidjs/uuid MIT 62ef29ee: 50 rows
- date-fns/date-fns MIT fadbd4eb: 47 rows
- sass/dart-sass MIT 288bbdde: 30 rows
- chalk/chalk MIT a370f468: 13 rows


## Round 67 (JavaScript and TypeScript libraries, batch 38 follow-up)

684 rows from 7 projects, each verified at a pre-2023 commit (root LICENSE text read at that commit; no AI-assistant marker files; own content secret scan; dedupe by source+instruction plus output text). These seven were first marked link-only on unconfirmed scan hits and re-read afterwards; the hits were public search or map keys in website config files and placeholder DB or broker logins. Files dropped as literal key strings: immutable-js website/src/DocSearch.tsx, redux-toolkit website/docusaurus.config.js (2 rows), puppeteer website/docusaurus.config.js (3 rows) and packages/testserver/key.pem, Leaflet docs/_layouts/v2.html, plotly.js tasks/util/constants.js (the last four produced no rows through the builder's file filters). pino docs transports examples use guest:guest@localhost and username:password placeholders, kept. knex example and test DB logins are placeholders, kept. simple-statistics stays out (ISC).

- knex/knex MIT 962bb0a6: 137 rows
- puppeteer/puppeteer Apache-2.0 29a50764: 112 rows
- immutable-js/immutable-js MIT 7e33ca96: 105 rows
- pinojs/pino MIT 86c7b3ac: 104 rows
- plotly/plotly.js MIT 16aa4be5: 87 rows
- Leaflet/Leaflet BSD-2-Clause 9f351794: 73 rows
- reduxjs/redux-toolkit MIT 6a7879f2: 66 rows

## Round 68 (Julia scientific libraries, mlpack and doctest, batch 39)

3554 rows from 29 projects, each verified at a pre-2023 commit (root LICENSE text read at that commit; no AI-assistant marker files; own content secret scan with zero hits; dedupe by source+instruction plus output text). Path exclusions: StaticArrays src/eigen.jl (Boost license) and Interpolations src/lanczos/ (code ported from OpenCV under its own license). Nested licenses read: RecipesBase and RecipesPipeline (MIT), the YaoAPI, YaoArrayRegister, YaoBlocks and YaoSym libs (Apache-2.0), mlpack std_backport (Apache-2.0) and CMake Armadillo files (Apache-2.0).

- SciML/OrdinaryDiffEq.jl MIT 891622a7: 404 rows
- JuliaData/DataFrames.jl MIT f7b4769b: 362 rows
- JuliaPlots/Plots.jl MIT 3fe21ae4: 313 rows
- SciML/ModelingToolkit.jl MIT cfe34e3e: 250 rows
- JuliaMolSim/Molly.jl MIT 08662399: 167 rows
- QuantumBFS/Yao.jl Apache-2.0 a88f5e08: 166 rows
- FluxML/Flux.jl MIT ee78ce3c: 148 rows
- JuliaStats/Distributions.jl MIT 432a7f93: 142 rows
- JuliaAstro/SPICE.jl MIT b8520532: 139 rows
- JuliaCollections/DataStructures.jl MIT cb7ccdc8: 128 rows
- TuringLang/Turing.jl MIT 5baed013: 123 rows
- JuliaStats/StatsBase.jl MIT 0b64a9c8: 121 rows
- JuliaMath/SpecialFunctions.jl MIT 2cbb4ae6: 96 rows
- JuliaMath/Interpolations.jl MIT d1ce83ec: 95 rows
- BioJulia/BioSequences.jl MIT 1cfea08e: 94 rows
- JuliaLinearAlgebra/IterativeSolvers.jl MIT 4c4754c0: 89 rows
- JuliaArrays/StaticArrays.jl MIT 0aefabe8: 79 rows
- doctest/doctest MIT 86892fc4: 75 rows
- JuliaAstro/AstroLib.jl MIT 826e5d81: 71 rows
- JuliaDynamics/DynamicalSystems.jl MIT e7b7e566: 70 rows
- JuliaPhysics/Measurements.jl MIT daa1ad28: 65 rows
- mlpack/mlpack BSD-3-Clause e0db8a7e: 64 rows
- JuliaDiff/ForwardDiff.jl MIT 6a195548: 63 rows
- JuliaGeometry/GeometryBasics.jl MIT db65c41f: 58 rows
- qojulia/QuantumOptics.jl MIT 64108bab: 55 rows
- JuliaImages/Images.jl MIT 401d1465: 52 rows
- JuliaStats/Distances.jl MIT aae27b25: 33 rows
- SciML/DifferentialEquations.jl MIT c9632cc3: 18 rows
- JuliaGeo/Proj.jl MIT 86b8b095: 14 rows

## Round 69 (JVM, .NET, PHP, Ruby, Swift and OCaml libraries, batch 40)

4147 rows from 37 projects, each verified at a pre-2023 commit (license text read at that commit; no AI-assistant marker files; own content secret scan; dedupe by source+instruction plus output text). Path exclusions: dune vendor/ (LGPL-2.1) and glide samples/flickr/.../api/Api.java (hardcoded API key). Licence corrections from the read text: moq4 is MIT (not BSD-3) and glide's root LICENSE is the 2-clause BSD form; devise keeps its MIT text in MIT-LICENSE. Public map/search keys in docs and website configs were not selected by the file filters.

- assertj/assertj-core Apache-2.0 6c85bd33: 286 rows
- apache/commons-lang Apache-2.0 78b4f09d: 278 rows
- onevcat/Kingfisher MIT 3e091ee9: 212 rows
- FasterXML/jackson-core Apache-2.0 1531fac1: 211 rows
- nunit/nunit MIT dd0f1b8d: 196 rows
- google/guava Apache-2.0 dd4a93a2: 161 rows
- elm/compiler BSD-3-Clause 047d5026: 137 rows
- ocaml/dune MIT b1ae0c77: 136 rows
- google/gson Apache-2.0 1a2170b9: 129 rows
- apache/commons-io Apache-2.0 7c9c5e4d: 126 rows
- nikic/PHP-Parser BSD-3-Clause 8ad41294: 125 rows
- bumptech/glide BSD-2-Clause 4f362632: 125 rows
- PhilJay/MPAndroidChart Apache-2.0 0550d3f7: 124 rows
- airbnb/lottie-android Apache-2.0 7479ebb2: 114 rows
- JetBrains/Exposed Apache-2.0 367babcb: 107 rows
- pointfreeco/swift-composable-architecture MIT 43291b21: 105 rows
- xunit/xunit Apache-2.0 2b1f75b3: 104 rows
- symfony/console MIT f453070a: 102 rows
- briannesbitt/Carbon MIT fea280e2: 100 rows
- Seldaek/monolog MIT 1387e026: 96 rows
- FluentValidation/FluentValidation Apache-2.0 f97553ae: 94 rows
- Humanizr/Humanizer MIT 25179e90: 92 rows
- square/moshi Apache-2.0 6f9223af: 86 rows
- heartcombo/devise MIT 41003bf5: 85 rows
- realm/SwiftLint MIT 470d471e: 81 rows
- google/dagger Apache-2.0 8aa7afe7: 80 rows
- coil-kt/coil Apache-2.0 d47622bd: 79 rows
- google/guice Apache-2.0 294065cc: 74 rows
- ReactiveX/RxJava Apache-2.0 47d413d5: 70 rows
- square/picasso Apache-2.0 00bc2a4b: 65 rows
- mockito/mockito MIT ffb294c0: 64 rows
- rspec/rspec-core MIT 522b7727: 63 rows
- SnapKit/SnapKit MIT 58320fe8: 62 rows
- faker-ruby/faker MIT a037265c: 57 rows
- moq/moq4 MIT d5861e8b: 55 rows
- Kotlin/kotlinx.serialization Apache-2.0 33104957: 40 rows
- JakeWharton/timber Apache-2.0 9954d94a: 26 rows

## Round 70 (netty and composer)

525 rows from 2 projects, verified at pre-2023 commits (Apache-2.0 and MIT read at those commits; no AI-assistant marker files; own content secret scan; dedupe by source+instruction plus output text). Path exclusions for netty: handler/src/main/java/io/netty/handler/ssl/OpenSsl.java and microbench/src/main/resources/io/netty/microbench/handler/ssl/test_unencrypted.pem; netty test-resource key files and rows carrying inline key material are excluded by the test-path filter and the content scan. Composer ingested as-is.

- composer/composer MIT f07614f1: 297 rows
- netty/netty Apache-2.0 bc49c4b1: 228 rows

## Round 71 (ML and data infrastructure libraries, batch 41)

3758 rows from 26 projects, each verified at a pre-2023 commit (root LICENSE text read at that commit; no AI-assistant marker files; own content secret scan; dedupe by source+instruction plus output text). netcdf4-python carries plain MIT wording. Path exclusions: gradio test/test_external.py; distributed test TLS key files and other test paths are excluded by the builder's test filter. diffusers scan hits were placeholder_token CLI flags, not secrets.

- huggingface/diffusers Apache-2.0 62608a91: 315 rows
- imageio/imageio BSD-2-Clause 4658049b: 256 rows
- huggingface/accelerate Apache-2.0 e60f3cab: 237 rows
- google/trax Apache-2.0 a8fc2ce0: 227 rows
- dask/distributed BSD-3-Clause b5a2078f: 224 rows
- ipython/ipython BSD-3-Clause 6a4bff46: 192 rows
- gradio-app/gradio Apache-2.0 f706dbdf: 175 rows
- pyro-ppl/numpyro Apache-2.0 f7b70800: 166 rows
- onnx/onnx Apache-2.0 ee7d2cdf: 158 rows
- huggingface/tokenizers Apache-2.0 9b155b57: 148 rows
- cupy/cupy MIT 309d0027: 148 rows
- google/flax Apache-2.0 f3333ce1: 144 rows
- rapidsai/cudf Apache-2.0 1b8c771f: 135 rows
- huggingface/datasets Apache-2.0 310cdddd: 131 rows
- deepmind/optax Apache-2.0 5f72d226: 130 rows
- pydata/bottleneck BSD-2-Clause a825e209: 124 rows
- zarr-developers/zarr-python MIT 4e633ad9: 122 rows
- pydata/numexpr MIT 62cc0514: 121 rows
- h5py/h5py BSD-3-Clause b3697ab2: 111 rows
- jupyterlab/jupyterlab BSD-3-Clause edc294b0: 108 rows
- streamlit/streamlit Apache-2.0 2dd9d682: 104 rows
- PyAV-Org/PyAV BSD-3-Clause bc4eedd5: 67 rows
- marcotcr/lime BSD-2-Clause fd7eb2e6: 66 rows
- jupyter/notebook BSD-3-Clause 840b4256: 60 rows
- Unidata/netcdf4-python MIT 0e1d3369: 55 rows
- Blosc/python-blosc BSD-3-Clause 0466e71c: 34 rows

## Round 72 (mlflow and captum, batch 41 follow-up)

412 rows from 2 projects, each verified at a pre-2023 commit (root LICENSE text read at that commit; no AI-assistant marker files; own content secret scan with zero hits; dedupe by source+instruction plus output text). captum website/siteConfig.js excluded (docs search key). mlflow test and docker-compose logins are placeholders and not selected by the builder's test filter.

- pytorch/captum BSD-3-Clause b398d52e: 229 rows
- mlflow/mlflow Apache-2.0 aef0936a: 183 rows

## Round 73 (scientific libraries, batch 42)

4998 rows from 43 projects, each verified at a pre-2023 commit (license text read at that commit; no AI-assistant marker files; own content secret scan with zero hits; dedupe by source+instruction plus output text). specutils license read from licenses/LICENSE.rst (BSD-3). starry vendor/ (Eigen and Boost) is excluded by the builder's vendor path filter. Left out after reading the text: ARM-DOE/pyart (Argonne license adds a modification-marking paragraph before the BSD terms, project-specific) and mdshw5/pyfaidx (BSD-3 text with a customised name clause for Johns Hopkins; held for a ruling).

- snakemake/snakemake MIT e03a3b42: 257 rows
- tskit-dev/tskit MIT ec992daa: 226 rows
- NCAR/wrf-python Apache-2.0 98931ec0: 210 rows
- hackingmaterials/matminer BSD-3-Clause e1b83b3a: 209 rows
- astropy/photutils BSD-3-Clause 52e0e303: 201 rows
- SimPEG/simpeg MIT 5dc044af: 183 rows
- hackingmaterials/atomate BSD-3-Clause e3ca65ca: 181 rows
- atztogo/spglib BSD-3-Clause 00df16d2: 157 rows
- open2c/cooler BSD-3-Clause db9478a3: 150 rows
- giswqs/geemap MIT a11ba3ad: 150 rows
- atztogo/phonopy BSD-3-Clause 945eed50: 148 rows
- open2c/pairtools MIT 4a6a76ec: 135 rows
- atomistic-machine-learning/schnetpack MIT 23699dd7: 133 rows
- nextflow-io/nextflow Apache-2.0 326b3839: 131 rows
- zqfang/GSEApy BSD-3-Clause 3ae736ff: 130 rows
- fatiando/verde BSD-3-Clause 0a4478ad: 130 rows
- SINGROUP/dscribe Apache-2.0 686065bd: 127 rows
- chemprop/chemprop MIT dce031f8: 124 rows
- sncosmo/sncosmo BSD-3-Clause a18a8e54: 123 rows
- aiqm/torchani MIT 3f99e405: 123 rows
- GenericMappingTools/pygmt BSD-3-Clause b1cc11b2: 121 rows
- datamol-io/datamol Apache-2.0 6571e705: 120 rows
- intake/intake BSD-2-Clause e0fd3c37: 117 rows
- astropy/regions BSD-3-Clause bcd3e9a7: 114 rows
- tanghaibao/goatools BSD-2-Clause 8e098296: 111 rows
- rodluger/starry MIT b72dff08: 108 rows
- marcelm/cutadapt MIT 20d5c46a: 103 rows
- dfm/george MIT 769a7136: 96 rows
- deeptools/pyBigWig MIT 4f5bdb43: 95 rows
- daler/pybedtools MIT c83d48b7: 92 rows
- exoplanet-dev/exoplanet MIT a20a9b7e: 89 rows
- dfm/celerite MIT 4ea7dee3: 83 rows
- corteva/rioxarray Apache-2.0 ca313645: 74 rows
- fatiando/harmonica BSD-3-Clause 6e1419f0: 69 rows
- mordred-descriptor/mordred BSD-3-Clause c9de906f: 64 rows
- astropy/reproject BSD-3-Clause d39de23b: 64 rows
- fatiando/pooch BSD-3-Clause c77fd013: 52 rows
- astropy/ccdproc BSD-3-Clause b91533d0: 50 rows
- dfm/emcee MIT 6c41b069: 48 rows
- pangeo-data/xESMF MIT c5e62a77: 35 rows
- swolock/scrublet MIT 67f8ecba: 33 rows
- dfm/corner.py BSD-2-Clause fccea83b: 28 rows
- astropy/specutils BSD-3-Clause afa148cd: 4 rows

## Round 74 (pyfaidx follow-up, batch 42)

32 rows from mdshw5/pyfaidx at a pre-2023 commit (license text read at that commit; no AI-assistant marker files; own content secret scan with zero hits; dedupe by source+instruction plus output text). Its BSD-3 clause 3 names the copyright holder and the affiliated Johns Hopkins institutions and adds no obligation beyond non-endorsement, so it is accepted as BSD-3-Clause.

- mdshw5/pyfaidx BSD-3-Clause 2a14a6cd: 32 rows

## Round 76 (embedded, hardware description, scientific Python and C++ binding libraries, batch 44)

2708 rows from 21 projects, each verified at a pre-2023 commit (license text read at that commit; no AI-assistant marker files; own content secret scan with zero hits; dedupe by source+instruction plus output text). jwst license text read: BSD-3-Clause with a standard non-endorsement clause for AURA. cocotb _vendor and ibex vendor/eembc_coremark are excluded (custom terms); ibex vendor/google_riscv-dv (Apache-2.0) is kept. boule doc/_static/readme-banner.svg is not ingested (key-shaped string in embedded image data). Gitlinks (FreeRTOS-Kernel port dirs, freud extern and doc examples, platformio-core docs and examples) give no rows.

- FreeRTOS/FreeRTOS-Kernel MIT 6d65558b: 331 rows
- pybind/pybind11 BSD-3-Clause 60f02f5f: 197 rows
- jax-md/jax-md Apache-2.0 434be0a7: 195 rows
- cocotb/cocotb BSD-3-Clause 9ac78016: 179 rows
- dask/dask-ml BSD-3-Clause 2381adf9: 167 rows
- pyserial/pyserial BSD-3-Clause b0732c76: 160 rows
- spacetelescope/jwst BSD-3-Clause 4c60b35e: 156 rows
- enjoy-digital/litex BSD-2-Clause f8d2f1ad: 156 rows
- Qiskit/qiskit-aer Apache-2.0 0f98dd47: 146 rows
- pydata/sparse BSD-3-Clause 10612ea9: 144 rows
- amaranth-lang/amaranth BSD-2-Clause e3b2ba43: 137 rows
- mpmath/mpmath BSD-3-Clause e2341c76: 108 rows
- platformio/platformio-core Apache-2.0 d0ca4866: 94 rows
- lowRISC/ibex Apache-2.0 ec32fb1a: 93 rows
- zfit/zfit BSD-3-Clause dd66a79b: 87 rows
- m-labs/migen BSD-2-Clause 12eb563e: 80 rows
- glotzerlab/freud BSD-3-Clause 8b67fa39: 71 rows
- dfm/tinygp MIT dd5c5d4b: 68 rows
- skyfielders/python-skyfield MIT 33aec1aa: 67 rows
- pyvista/pyvistaqt MIT 9df3c4bc: 44 rows
- fatiando/boule BSD-3-Clause aa97c274: 28 rows

## Round 77 (algorithms, interview, ML teaching and language-port repositories, batches 45 and 46)

1486 rows from 26 projects, each verified at a pre-2023 commit (license text read at that commit; no AI-assistant marker files; own content secret scan with one placeholder-only hit kept; dedupe by source+instruction plus output text). Per-repo cap about 200 rows. rasbt/mlxtend is ingested as code under its BSD-3-Clause license file only; docs/ is excluded. python_koans libs/colorama (BSD-3) is a vendored path and is not ingested. Excluded paths: williamfiset references/ and slides/, halfrost website/, ML-For-Beginners sketchnotes/. Gitlinks (aima-python, geekcomputers) give no rows.

- aimacode/aima-python MIT 61d695b3: 200 rows
- kamyu104/LeetCode-Solutions MIT 3763ab7b: 115 rows
- rasbt/python-machine-learning-book MIT 17e037be: 111 rows
- TheAlgorithms/Julia MIT 96a0c2e8: 87 rows
- OmkarPathak/pygorithm MIT be358137: 87 rows
- rasbt/mlxtend BSD-3-Clause 0bf0821d: 73 rows
- williamfiset/Algorithms MIT 3a2764d8: 67 rows
- halfrost/LeetCode-Go MIT ed716f02: 63 rows
- trekhleb/javascript-algorithms MIT a123b901: 57 rows
- gregmalcolm/python_koans MIT 71bc3306: 56 rows
- AllAlgorithms/python MIT 7f12f2c9: 53 rows
- geekcomputers/Python MIT f0496491: 44 rows
- donnemartin/interactive-coding-challenges Apache-2.0 358f2cc6: 43 rows
- microsoft/ML-For-Beginners MIT 799efa62: 42 rows
- TheAlgorithms/Dart MIT 754bb7ca: 41 rows
- TheAlgorithms/Ruby MIT d731f18a: 41 rows
- TheAlgorithms/PHP MIT 2ebd0e65: 41 rows
- keon/algorithms MIT 52b9408c: 41 rows
- TheAlgorithms/TypeScript MIT 55cd754f: 40 rows
- mission-peace/interview Apache-2.0 94be5deb: 40 rows
- realpython/python-scripts MIT cb448c2d: 35 rows
- rust-lang/rustlings MIT 6cee9972: 31 rows
- TheAlgorithms/Scala MIT a54b6341: 29 rows
- ageron/handson-ml2 Apache-2.0 58e00c65: 25 rows
- TheAlgorithms/Elixir MIT c24511e9: 18 rows
- TheAlgorithms/Kotlin MIT e57a8888: 6 rows

## Round 78 (docstring-to-body verified pairs, Python)

288 rows from 5 projects, a new row type: instruction carries the function signature plus its docstring, output is the verified function body. Each repo verified at a pre-2023 commit (license text read at that commit; no AI-assistant marker files; own content secret scan, benign algorithm text only). Extracted from re-cloned raw files at the pinned commits, never from corpus chunks. Every accepted pair is doctest-verified in isolated subprocesses (2 passing runs each). 13-gram decontamination (n=13) against HumanEval (164 tasks) and MBPP (974 tasks) applied before acceptance: 104 TheAlgorithms candidates and 28 library candidates dropped as contaminated. Per-repo cap 200 rows. Dedupe by source+instruction plus output text against the existing corpus: 0 dropped.

- TheAlgorithms/Python MIT c6223c71: 200 rows
- more-itertools/more-itertools MIT 401a2c11: 41 rows
- mahmoud/boltons BSD-3-Clause 13724343: 26 rows
- pytoolz/toolz BSD-3-Clause 9fef85aa: 20 rows
- mpmath/mpmath BSD-3-Clause e2341c76: 1 row

## Round 79 (teaching code, kata and video-sample repositories, batch 47)

422 rows from 10 projects, each verified at a pre-2023 commit (license text read at that commit; no AI-assistant marker files; own content secret scan with zero hits; dedupe by source+instruction plus output text, 25 boilerplate duplicates dropped). Per-repo cap about 200 rows. realpython/materials excludes python-menus-toolbars/resources/ and qt-designer-python/sample_editor/ui/resources/ (GPL-3.0 icons); its nested tic-tac-toe library LICENSE is MIT matching the root, and directory-tree-generator/hello/LICENSE is empty. fluentpython/example-code (1e) and example-code-2e overlap was deduped by output text.

- tensorflow/examples Apache-2.0 6ae97eaf: 104 rows
- mCodingLLC/VideosSampleCode MIT d089f12e: 44 rows
- fluentpython/example-code MIT d5133ad6: 43 rows
- realpython/materials MIT 235c1ad5: 43 rows
- emilybache/Tennis-Refactoring-Kata MIT 88c805c5: 42 rows
- emilybache/Racing-Car-Katas MIT 68b14e37: 41 rows
- fluentpython/example-code-2e MIT 3f9c8955: 39 rows
- emilybache/GildedRose-Refactoring-Kata MIT 415a3945: 35 rows
- karpathy/minGPT MIT 7218bcfa: 27 rows
- karpathy/micrograd MIT c911406e: 4 rows

## Round 80 (Exercism Python track)

54 rows from exercism/python at a pre-2023 commit (MIT license text read at that commit; no AI-assistant marker files; own content secret scan with zero hits; no nested license files; dedupe by source+instruction plus output text, 0 dropped).

- exercism/python MIT 5d384f23: 54 rows

## Round 81 (kata tests and problem-solution repositories, batch 48)

315 rows from 15 projects, each verified at a pre-2023 commit (MIT license text read at that commit; no AI-assistant marker files; own content secret scan with zero hits; dedupe by source+instruction plus output text, 18 duplicate test-harness files dropped). Per-repo cap about 200 rows. Selection rule for the 11 kata repos (emilybache x10, scalasm): only test/spec/approval-test and clean solution files ingested; deliberately dirty legacy skeleton code excluded. The three solution repositories (sraaphorst, rambasnet, thundergolfer) include their test files alongside solutions.

- sraaphorst/daily-coding-problem MIT 5981e971: 45 rows
- thundergolfer/interview-with-python MIT b5ce31c8: 43 rows
- rambasnet/Kattis-Demos-Testing MIT 79823015: 42 rows
- emilybache/DiamondKata MIT 018180dd: 32 rows
- emilybache/Lift-Kata MIT fbd767ab: 27 rows
- emilybache/SupermarketReceipt-Refactoring-Kata MIT 36c12dcc: 25 rows
- emilybache/Yatzy-Refactoring-Kata MIT 8deccfef: 24 rows
- emilybache/Parrot-Refactoring-Kata MIT d49d5f3a: 18 rows
- emilybache/Theatrical-Players-Refactoring-Kata MIT f37dc011: 14 rows
- emilybache/product-export-refactoring-kata MIT 00e1137d: 14 rows
- emilybache/IceCreamForecasting-Refactoring-Kata MIT 1c13537f: 11 rows
- scalasm/my-python-kata MIT 83f0dca6: 11 rows
- emilybache/katatrainreservation MIT 683db200: 4 rows
- emilybache/TirePressure-Kata MIT 4495c205: 3 rows
- emilybache/GildedRose-Approval-Kata MIT 5cea937c: 2 rows

## Round 82 (docstring-to-body verified pairs, sweep wave)

20 rows from 2 projects, same new row type as round 78: instruction carries the function signature plus its docstring, output is the verified function body. Each repo verified at a pre-2023 commit (license text read at that commit; no AI-assistant marker files; own content secret scan, zero hits). Every pair doctest-verified in isolated subprocesses and passed 13-gram decontamination against HumanEval and MBPP. Dedupe by source+instruction plus output text: 0 dropped. Sweep drops: prakhar1989/Algorithms (WTFPL, not on the license allowlist), qiwsir/algorithm (no LICENSE), paras-malhotra/cs161-algorithms (no pre-2023 commit); jilljenn/tryalgo and nryoung/algorithms passed vetting but yielded zero verified pairs.

- ZoranPandovski/al-go-rithms CC0-1.0 79943aa2: 12 rows
- tommyod/PythonAlgorithms MIT f0a0f67b: 8 rows

## Round 83 (Advent of Code, cryptopals, Rosalind, LeetCode and interview solutions, batch 49)

600 rows from 13 projects, each verified at a pre-2023 commit (MIT license text read at that commit; no AI-assistant marker files; own content secret scan with zero hits; dedupe by source+instruction plus output text, 2 dropped). Per-repo cap about 200 rows. Advent of Code personal puzzle input files are not covered by the repo licenses and are excluded, verified by path at each pin: MoeFourtyTwo data/ (19 paths), SolenLeRoux */inputs/ (23), derailed-dash src/AoC_*/*/input/ (241), marcelblijleven src/adventofcode/inputs/ (137). andrewdoss book data *.txt files (69, no separate license) excluded.

- andrewdoss/algorithms_illuminated MIT 671ae4a4: 72 rows
- Skrekulko/cryptopals-crypto-challenges MIT c5faa365: 64 rows
- derailed-dash/advent-of-code MIT 29dae1ef: 64 rows
- marcelblijleven/adventofcode MIT 92f204b9: 54 rows
- MoeFourtyTwo/advent-of-code MIT c070e56f: 42 rows
- tqa236/leetcode-solutions MIT 55614798: 41 rows
- wiseaidev/awesome-code MIT 788df852: 41 rows
- danhalligan/rosalind.info MIT a4e7ddc1: 40 rows
- huajianmao/pyleet MIT fd6bb9fe: 40 rows
- kyclark/tiny_python_projects MIT 0e73a0d1: 40 rows
- vinta/fuck-coding-interviews MIT 915ff559: 40 rows
- SolenLeRoux/AdventOfCode MIT ae8773e1: 39 rows
- sir-gon/algorithm-exercises-py MIT 66925073: 23 rows
## Round 84 (kata, competitive-programming and algorithm exercise solutions, batch 50)

933 rows from 22 projects, each verified at a pre-2023 commit by UTC (license text read at that commit: 19 MIT, 3 Apache-2.0; no AI-assistant marker files; own content secret scan with zero hits; dedupe by source+instruction plus output text, 36 dropped as duplicates). Per-repo cap about 200 rows. Exclusions verified by path at each pin: the-zebulan/CodeWars README.md (code-only; Codewars problem text is not license-covered), lincode/SICP-Exercise Source/test-manager/ (21 files, GPL-3), yosupo06/library-checker-problems common/testlib.h (no license grant at the pin) and all 165 .md problem statements (code-only). All other repos: every .md file dropped. lincode/SICP-Exercise contributed 0 rows (Scheme sources outside the format map).

- competitive-verifier/competitive-verifier MIT be486a1b: 89 rows
- online-judge-tools/template-generator MIT c0e74ba6: 84 rows
- online-judge-tools/verification-helper MIT 5f110cdd: 82 rows
- knuu/contest_library MIT 0d3bff34: 76 rows
- yosupo06/library-checker-problems Apache-2.0 2a1ddf9a: 68 rows
- jilljenn/tryalgo MIT 0e73d70e: 67 rows
- the-zebulan/CodeWars MIT 1eafd124: 67 rows
- rvrheenen/OpenKattis MIT 53e3dd06: 64 rows
- cheran-senthil/PyRival Apache-2.0 cecb6231: 58 rows
- deniscostadsc/playground MIT 047c5ad7: 54 rows
- AncientMariner/TDD-Katas MIT 95846819: 53 rows
- reala10n/cptk Apache-2.0 e500d948: 38 rows
- djeada/Algorithms-And-Data-Structures MIT cad2d06b: 30 rows
- Akshive/Exercism-Python-Solutions MIT 1d26e3ef: 24 rows
- clair3st/code-katas MIT 213bfc66: 24 rows
- musflood/code-katas MIT 43691af3: 18 rows
- ukBaz/python-practice-with-unittests MIT 72235a58: 11 rows
- Thavarshan/python-code-katas MIT 496d9224: 11 rows
- ewjoachim/pyler MIT e672f790: 8 rows
- ivandelcz/katas MIT b7d9a979: 5 rows
- mu-hun/SICP-Exercise MIT 3fda5c21: 2 rows
- lincode/SICP-Exercise MIT 372a5999: 0 rows
## Round 85 (Python teaching, TDD, algorithms and numerical methods code, batch 51)

870 rows from 15 projects, each verified at a pre-2023 commit by UTC (license text read at that commit: 12 MIT, 2 Apache-2.0, 1 BSD-3-Clause with plain non-endorsement; no AI-assistant marker files; own content secret scan with zero hits; dedupe by source+instruction plus output text, 32 dropped as duplicates). Per-repo cap about 200 rows. Exclusions verified by path at each pin: python/mypy mypyc/lib-rt/pythonsupport.h, getargs.c, getargsfast.c (PSF license, not allowlisted), 41 vendored googletest paths and vendored typeshed files; mithi/simple-cryptography all 9 data/ files (2 mp4, 2 png, 5 txt sample payloads). Every .md file dropped in all repos (code-only).

- python/mypy MIT 9183b284: 211 rows
- rspivak/lsbasi MIT 07e1a145: 161 rows
- probabilistic-numerics/probnum MIT 30cdee31: 129 rows
- pgorecki/python-ddd MIT d3e8b999: 60 rows
- koei-kaji/design-patterns-python MIT 8ae40ef6: 51 rows
- jciskey/pygraph MIT 14c1250c: 42 rows
- chen0040/pyalgs BSD-3-Clause 11b9ea37: 36 rows
- exterkamp/python-data-structures Apache-2.0 8594ed93: 35 rows
- mithi/simple-cryptography MIT 13559f8b: 32 rows
- djeada/Numerical-Methods MIT 5df163e1: 30 rows
- luozhouyang/python-string-similarity MIT 3563d003: 23 rows
- PacktPublishing/-Hands-on-Test-Driven-Development-with-Python MIT 92a15420: 20 rows
- mhozza/string_algorithms MIT 88a77f96: 18 rows
- martiusweb/asynctest Apache-2.0 4b1284d6: 14 rows
- talkpython/getting-started-with-pytest-course MIT 012b6949: 8 rows
## Round 86 (Python katas, course and book exercises, data structures, batch 52)

305 rows from 12 projects, each verified at a pre-2023 commit by UTC (license text read at that commit: 10 MIT, 2 Apache-2.0; no AI-assistant marker files; own content secret scan with zero hits; dedupe by source+instruction plus output text, 0 dropped). Per-repo cap about 200 rows. Exclusions verified by path at each pin: andersy005/artificial-intelligence all 11 notebooks (code only), donsheehy/datastructures all of docs/ (119 paths, Sphinx build output including OFL Lato fonts), gardncl/elements-of-programming-interviews eopi.jpg, reikamoon/CS_1.3 Lessons/assets/ (9 course images), jashburn8020/the-python-tutorial README.md (PSF-derived notes). Every .md file dropped in all repos (code-only).

- dsysoev/fun-with-algorithms MIT c4d3344b: 66 rows
- donsheehy/datastructures MIT 7b9cd1c0: 52 rows
- gardncl/elements-of-programming-interviews MIT 3684e4ff: 50 rows
- reikamoon/CS_1.3_Core_Data_Structures MIT df7dae34: 37 rows
- DALPy-Developers/DALPy MIT 7877f118: 26 rows
- jkratz55/game-of-life-kata Apache-2.0 ef1fad1f: 24 rows
- ZordoC/py_bank MIT 51e915da: 21 rows
- andersy005/artificial-intelligence MIT dcf5ebb1: 12 rows
- jashburn8020/the-python-tutorial Apache-2.0 025e2b93: 6 rows
- JFF-Bohdan/tdd-kata MIT 2b113d31: 5 rows
- georgezlei/algorithm-prep-py MIT 6302a005: 5 rows
- trekhleb/learn-python MIT 8344a56d: 1 rows
## Round 87 (Python exercises, katas and book code, batch 53)

252 rows from 11 projects, each verified at a pre-2023 commit by UTC (license text read at that commit: 9 MIT, 2 Apache-2.0; no AI-assistant marker files; own content secret scan with zero hits; dedupe by source+instruction plus output text, 0 dropped). Per-repo cap about 200 rows. Exclusions verified by path at each pin: aalhour/Assembler.hack assets/ (diagram images), pandrei7/cptest tests/loaders/data/ (10 saved third-party judge HTML pages) and img/, packtworkshops/the-python-workshop Datasets/ and all csv/xlsx/json/pkl/dat data files (19 paths, third-party data). Every .md file dropped in all repos (code-only). tangowithcode/tango_with_django_2_code contributed 0 rows (all code under progress_tests paths, excluded by the test-path filter).

- SimeonChifligarov/SoftUni_Judge_Python_Problems MIT 2d99beb6: 51 rows
- packtpublishing/clean-code-in-python MIT 54029f5d: 51 rows
- SimeonChifligarov/Algorithms_with_Python MIT 73d90d8e: 45 rows
- JCPedroza/algorithms-and-data-structures-py MIT ad81fb8e: 36 rows
- orfeasa/data-structure-problems MIT 62bf26ad: 18 rows
- packtworkshops/the-python-workshop MIT b5299959: 18 rows
- nyu-devops/lab-flask-tdd Apache-2.0 02834696: 13 rows
- healeycodes/andoma MIT 0863acb9: 11 rows
- aalhour/Assembler.hack MIT 86fc08f5: 7 rows
- pandrei7/cptest MIT e1e481dd: 1 rows
- automationpanda/tau-pytest-bdd Apache-2.0 9b4f790c: 1 rows
## Round 88 (book and course exercise solutions, batch 54)

74 rows from 3 projects, each verified at a pre-2023 commit by UTC (MIT license text read at that commit; no AI-assistant marker files; own content secret scan with zero hits; dedupe by source+instruction plus output text, 4 dropped as duplicates). Per-repo cap about 200 rows. Exclusions verified by path at each pin: hanzhi713/thinkcs-python3-solutions all data/ folders and media under Chapter */ (38 paths: pgm, ttf, mp3, images, third-party), PacktPublishing/SciPy-Recipes Chapter*/data/ and all data files (23 paths), eigenhombre/smallscheme smallscheme.jpg. Every .md file dropped in all repos (code-only).

- hanzhi713/thinkcs-python3-solutions MIT 290b34df: 55 rows
- eigenhombre/smallscheme MIT 4045b012: 18 rows
- PacktPublishing/SciPy-Recipes MIT 470a6b03: 1 rows
## Round 89 (extended selection from round 83 repos, batch 55)

175 new rows from 2 projects already vetted in round 83, re-verified at the same pre-2023 pins (MIT license text read at each pin; no AI-assistant marker files; own content secret scan with zero hits). Extended per-file selection; round-83 rows deduped out by source+instruction plus output text (80 dropped). Exclusions verified by path at each pin: kyclark/tiny_python_projects 90 paths (all txt/pdf/zip incl. 07_gashlycrumb third-party texts, 16_scrambler/intro.txt, inputs/issa.txt, spiders.txt, words.txt.zip, PDF docs, and all .md), danhalligan/rosalind.info 278 paths (rosalind/resources/test-data/, blosum62.txt, pam250.txt, images/logo.png, and all .md). No round-83 row came from an excluded path (excluded files are outside the code format map).

- danhalligan/rosalind.info MIT a4e7ddc1: 165 new rows
- kyclark/tiny_python_projects MIT 0e73a0d1: 10 new rows
## Round 90 (TDD practice code, batch 56)

27 new rows from 3 projects, each verified at a pre-2023 commit by UTC (MIT license text read at each pin; no AI-assistant marker files; own content secret scan with zero hits; dedupe by source+instruction plus output text, 26 dropped - all of them the sir-gon rows already ingested in round 83, whose selectable set is unchanged). Exclusions verified by path at each pin: thejessleigh/test_driven_python font/, fonts/, js/, css/, assets/ (third-party Materialize/Roboto site framework, including the CC BY-SA font license directory) plus credits.html and index.html; lipegomes/python-tdd-unittest assets/ screenshots. Every .md file dropped in all repos (code-only).

- thejessleigh/test_driven_python MIT db6f99df: 25 new rows
- lipegomes/python-tdd-unittest MIT ea41247c: 2 new rows
- sir-gon/algorithm-exercises-py MIT 66925073: 0 new rows
