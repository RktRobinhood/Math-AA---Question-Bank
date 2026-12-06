import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadEngine } from "./lib/practice-build.mjs";
const E=loadEngine();
const js=readFileSync(new URL("../assets/js/question-types.js",import.meta.url),"utf8");
const catalogue=JSON.parse(js.match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/,""));
E.useCatalogue(catalogue);
const transport="t1-ahl-partial-fractions/transport-decomposition-through-affine-input/equation";
const integrate="t5-ahl-substitution/quadratic-substitution-to-linear-partial-fractions/equation";
const make=(generator,seed)=>E.make({course:"aa-hl",generator,level:3,seed});
for (const course of ["aa-sl","aa-hl","ai-sl","ai-hl"]) {
  const gen=E.generators({course,level:3});
  for (const id of [transport,integrate]) assert.equal(gen.some(g=>g.id===id),course==="aa-hl");
}
for (const [generator,codes] of [[transport,["1.11"]],[integrate,["5.16","5.15","1.11"]]]) {
  const q=make(generator,13), main=codes[0], type=generator.split("/")[0];
  assert.deepEqual(q.syllabus,codes); assert.equal(q.calculator,false);
  const learner=E.learner.createLearner({course:"aa-hl",catalogue,backend:{getItem:()=>null,setItem:()=>{}},now:()=>1});
  assert.ok(learner.luckyAvailable([main],{levels:[3],types:{[main]:[type]}}));
  assert.ok(E.worksheet({course:"aa-hl",scope:[main],types:{[main]:[type]},count:18,levels:{3:1},seed:32}).items.some(it=>it.question?.generator===generator));
}
const signs=new Set(), fractions=new Set(), newBounds=new Set(), deltas=new Set();
for (let seed=1;seed<=300;seed++) {
 const a=make(transport,seed), b=make(integrate,seed);
 signs.add(Math.sign(a.params.m)); fractions.add(Number.isInteger(a.parts[0].answer.value));
 newBounds.add(b.parts[1].answer.value!==b.params.hi);
 deltas.add(b.params.s-b.params.r);
 assert.ok(b.parts[5].answer.value>1);
 assert.ok(a.parts[0].answer.value<a.parts[1].answer.value);
}
assert.equal(signs.size,2); assert.equal(fractions.size,2); assert.equal(newBounds.size,2); assert.equal(deltas.size,5);
console.log("Practice Wave 2 W2-01/W2-02: AA HL Paper One, scoped Exam and worksheets, affine signs/order, non-integer poles, and changed integration limits.");
