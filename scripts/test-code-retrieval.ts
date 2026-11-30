// bun run scripts/test-code-retrieval.ts "dominoes game"   (CODE_RETRIEVAL=1 to see the prompt block)
import { buildIndex, searchCode, codeRetrievalContext } from "../src/lib/code-retrieval";
const q = process.argv[2] || "اعمل لعبة دومينو dominoes game";
console.log("index", buildIndex());
for (const s of searchCode(q, 3)) console.log(s.score, s.license, s.source, "|", s.title.slice(0, 80));
console.log("flag off block length:", codeRetrievalContext(q).length);
process.env.CODE_RETRIEVAL = "1";
console.log("flag on block length:", codeRetrievalContext(q).length);
