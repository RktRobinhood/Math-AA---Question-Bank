// The full build and the standalone Practice build must serve the same scripts.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

export function practiceVersion(root, relative) {
  return createHash("sha256").update(fs.readFileSync(path.join(root, "assets", relative))).digest("hex").slice(0, 8);
}

export function practiceAsset(root, relative) {
  return "assets/" + relative + "?v=" + practiceVersion(root, relative);
}

export function practiceScripts(root) {
  const generatorFiles = fs.readdirSync(path.join(root, "assets/js/engine/generators"))
    .filter((file) => file.endsWith(".js")).sort();
  return [
    "vendor/katex/katex.min.js", "js/question-types.js", "js/engine/engine.js", "js/engine/graph.js", "js/engine/learner.js",
    ...generatorFiles.map((file) => "js/engine/generators/" + file),
    "js/basket.js", "js/generate.js", "js/practice-calculator.js", "js/practice-formulas.js", "js/practice.js",
  ].map((file) => `<script src="${practiceAsset(root, file)}"></script>`);
}

// Leave the shared application frame untouched when rebuilding only Practice.
export function syncPracticeScripts(html, scripts) {
  const block = /^    <script src="assets\/vendor\/katex\/katex\.min\.js\?v=[0-9a-f]{8}"><\/script>\r?\n(?:    <script src="assets\/[^"\r\n]+"><\/script>\r?\n)*?    <script src="assets\/js\/practice\.js\?v=[0-9a-f]{8}"><\/script>$/gm;
  if ([...html.matchAll(block)].length !== 1) throw new Error("Cannot identify the Practice script block; run the full site build.");
  const newline = html.includes("\r\n") ? "\r\n" : "\n";
  return html.replace(block, () => scripts.map((script) => "    " + script).join(newline));
}
