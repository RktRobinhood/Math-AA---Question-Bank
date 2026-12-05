import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadEngine } from "./lib/practice-build.mjs";

const E = loadEngine();
const data = readFileSync(new URL("../assets/js/question-types.js", import.meta.url), "utf8");
const catalogue = JSON.parse(data.match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/, ""));
E.useCatalogue(catalogue);
const r16 = "t4-ai-normal-combination/mode-weighted-tail-decision/words";
const r14 = "t5-ai-trapezoidal/flow-limit-from-one-sided-estimate/words";
const ai = ["ai-sl", "ai-hl"];

for (const course of ["aa-sl", "aa-hl", ...ai]) {
  const challenge = E.generators({course, level: 5}).find(g => g.id === r16);
  const exam = E.generators({course, level: 4, syllabus: "5.8"}).find(g => g.id === r14);
  assert.equal(Boolean(challenge), course === "ai-hl");
  assert.equal(Boolean(exam), ai.includes(course));
  assert.ok(!E.generators({course, level: 4}).some(g => g.id === r16));
  if (challenge) assert.deepEqual(challenge.syllabus, ["4.15", "4.6"]);
  if (exam) assert.deepEqual(exam.syllabus, ["5.8"]);
}

const state = new Map(), backend = { getItem: k => state.get(k) ?? null, setItem: (k,v) => state.set(k,v) };
const L = E.learner.createLearner({ course: "ai-hl", catalogue, backend, now: () => 1 });
L.state.salt = "r16-r14-worksheet-scope";
const scope = ["4.15", "4.6"], mode = { levels: [5], mixUnits: true };
assert.equal(L.next(["4.15"], mode).kind, "none", "the current Challenge selector must not bypass the missing secondary tag");
assert.equal(L.next(["4.6"], mode).kind, "none", "the current Challenge selector must not bypass the missing primary tag");
assert.ok(L.luckyAvailable(scope, mode));
const item = L.next(scope, mode);
assert.equal(item.question.generator, r16);
assert.deepEqual(item.question.syllabus, scope);
assert.equal(item.question.calculator, true);
assert.equal(L.pickLucky(scope, { ...mode, avoid: E.signature(item.question) }).question.generator, r16);
assert.equal(state.size, 0, "looking at a new Challenge question should not save advancement");

// The worksheet engine accepts explicit level weights even though the print UI exposes levels 1–4 only.
const sheet = E.worksheet({course: "ai-hl", scope, count: 5, levels: {5: 1}, seed: 39});
assert.equal(sheet.items.length, 5);
const r16Items = sheet.items.filter(it => it.question?.generator === r16);
assert.ok(r16Items.length && r16Items.every(it => it.question.level === 5 && it.question.parts.length === 6));
for (const course of ai) {
  const normalSheet = E.worksheet({course, scope:["5.8"], types:{"5.8":["t5-ai-trapezoidal"]}, count: 8, levels:{4:1}, seed: 17});
  assert.ok(normalSheet.items.some(it => it.question?.generator === r14));
}
const decisions = new Set();
for (let seed = 0; seed < 100; seed++) {
  const a = E.make({course:"ai-hl", generator:r16, level:5, seed}).parts.at(-1).answer;
  decisions.add(a.values[a.correct]);
}
assert.deepEqual([...decisions].sort(), ["actual", "shortcut"], "both possible decision directions should appear across seeds");
console.log("Practice wave R16-B/R14-A: exact course and tags, both real decision directions, dual-scope Challenge choice, and worksheet generation.");
