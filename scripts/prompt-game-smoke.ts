import { mkdir, writeFile } from "node:fs/promises";
import { generatePromptGame } from "../src/lib/games/pipeline";

const prompt = `أنشئ لعبة منصات عربية أصلية للموبايل، باسم "رحلة حارس النيل".

المطلوب:
- لعبة منصات جانبية برسومات Canvas أصلية وتصميم عربي RTL.
- ثلاث مراحل كاملة ومختلفة بصرياً وفي الصعوبة.
- المرحلة الأولى: قرية نيلية، قفز فوق الحواجز وجمع المفاتيح.
- المرحلة الثانية: معبد قديم، منصات متحركة وأعداء ومصائد.
- المرحلة الثالثة: قلعة الظلال، مواجهة زعيم نهائي له أنماط هجوم متعددة.
- تحكم لمس ظاهر وكبير للموبايل، وتحكم WASD والأسهم ولوحة المفاتيح.
- شاشة بداية، شرح للتحكم، HUD للصحة والنقاط والمرحلة، شاشة انتقال، فوز وخسارة، وإعادة لعب.
- حركة سلسة، تصادمات عادلة، مؤثرات بصرية، وتدرج صعوبة متوازن.
- ملف HTML واحد مستقل، يعمل دون شبكة أو موارد خارجية.
- لا تستخدم مكتبات أو CDN.`;

await mkdir("artifacts", { recursive: true });
await writeFile("artifacts/prompt.txt", prompt, "utf8");

try {
  const result = await generatePromptGame(prompt, "رحلة حارس النيل");
  await writeFile("artifacts/prompt-game.html", result.html, "utf8");
  const metadata = {
    success: true,
    provider: result.provider,
    model: result.model,
    pipelineAttempts: result.attempts,
    repairAttempts: result.attempts <= 3 ? result.attempts - 1 : result.attempts - 2,
    validation: "passed",
    plan: result.plan,
    htmlBytes: Buffer.byteLength(result.html, "utf8"),
  };
  await writeFile("artifacts/result.json", JSON.stringify(metadata, null, 2), "utf8");
  console.log("PROMPT_GAME_RESULT=" + JSON.stringify(metadata));
  console.log("PROMPT_GAME_HTML_BEGIN");
  console.log(result.html);
  console.log("PROMPT_GAME_HTML_END");
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  const metadata = { success: false, error: message };
  await writeFile("artifacts/result.json", JSON.stringify(metadata, null, 2), "utf8");
  console.error("PROMPT_GAME_RESULT=" + JSON.stringify(metadata));
  throw error;
}
