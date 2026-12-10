import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadEngine } from "./lib/practice-build.mjs";

const E = loadEngine();
const data = readFileSync(new URL("../assets/js/question-types.js", import.meta.url), "utf8");
const catalogue = JSON.parse(data.match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/, ""));
E.useCatalogue(catalogue);
const matrix = "t1-ai-matrix-algebra/right-inverse-and-multiply-back/equation";
const binomial = "t4-binomial/check-if-exact-moments-are-binomial/equation";
for (const course of ["aa-sl", "aa-hl", "ai-sl", "ai-hl"]) {
  const mx = E.generators({course, level:4, syllabus:"1.14"}).find(g => g.id === matrix);
  const bi = E.generators({course, level:3, syllabus:"4.8"}).find(g => g.id === binomial);
  assert.equal(Boolean(mx), course === "ai-hl");
  assert.equal(Boolean(bi), course.startsWith("aa"));
  assert.ok(!E.generators({course, level:5}).some(g => [matrix, binomial].includes(g.id)));
  for (const [g, code, lvl, calc] of [[mx,"1.14",4,true], [bi,"4.8",3,false]]) {
    if (!g) continue;
    const profile = E.make({course,generator:g.id,level:lvl,seed:42});
    assert.equal(profile.calculator, calc);
    assert.deepEqual(profile.syllabus, [code]);
    const sheet = E.worksheet({course,scope:[code],types:{[code]:[g.type]},count:12,levels:{[lvl]:1},seed:53});
    assert.ok(sheet.items.some(it => it.question?.generator === g.id && it.question.level === lvl));
  }
}
const positions = new Set(), decisions = new Set();
for (let seed=0; seed<100; seed++) {
  const mx = E.make({course:"ai-hl",generator:matrix,level:4,seed});
  positions.add(`${mx.params.i},${mx.params.j}`);
  const bi = E.make({course:"aa-sl",generator:binomial,level:3,seed});
  const choice = bi.parts.at(-1).answer;
  decisions.add(choice.values[choice.correct]);
  const invalid = bi.parts.find(p => ["b","d"].includes(p.label) && !Number.isInteger(p.answer.value));
  assert.ok(invalid && !E.mark(bi,invalid.label,String(Math.round(invalid.answer.value))).correct);
}
assert.equal(positions.size,4);
assert.deepEqual([...decisions].sort(),["first","second"]);
console.log("Practice wave R13-A/R21-B: exact course and exam modes, all matrix positions, both validity orders, integer-rounding rejection, and native worksheets.");
