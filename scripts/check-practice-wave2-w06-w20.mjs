import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadEngine } from "./lib/practice-build.mjs";
const E = loadEngine();
const js = readFileSync(new URL("../assets/js/question-types.js", import.meta.url), "utf8");
const catalogue = JSON.parse(js.match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/, ""));
E.useCatalogue(catalogue);
const cycle = "fn-ai-choose-model/decide-between-identical-fit-models-by-cycle/table";
const plans = "t4-binomial/compare-equal-mean-plans-under-two-tail-constraints/table";
const value = (q, i) => {
  const x = q.parts[i].answer;
  return x.kind === "choice" ? x.values[x.correct] : x.value;
};
const types = Object.fromEntries([[cycle,["2.6","2.5",4]], [plans,["4.8",null,5]]]);
for (const course of ["aa-sl","aa-hl","ai-sl","ai-hl"]) for (const [generator,[main,alt,level]] of Object.entries(types)) {
  const present = E.generators({course,syllabus:main,primary:true,level}).some(x => x.id === generator);
  assert.equal(present, course === "ai-sl");
  if (course !== "ai-sl") continue;
  const type = generator.split("/")[0], scope = alt ? [main,alt] : [main];
  const q = E.make({course,generator,level,seed:205});
  assert.deepEqual(q.syllabus,scope); assert.ok(q.calculator);
  const learner = E.learner.createLearner({course,catalogue,backend:{getItem:()=>null,setItem:()=>{}},now:()=>1});
  assert.ok(learner.luckyAvailable(scope,{levels:[level],types:alt?{[main]:[type]}:{},mixUnits:true}));
  const seen = new Set();
  for (let seed=1;seed<48;seed++) {
    for (const item of E.worksheet({course,scope,types:alt?{[main]:[type]}:{},count:8,levels:{[level]:1},seed}).items) {
      if (item.question) seen.add(item.question.generator);
    }
    if (seen.has(generator)) break;
  }
  assert.ok(seen.has(generator), generator + " missing from worksheet engine");
}
let plain, tie, insufficient;
const first = new Set(), second = new Set(), amplitudes = new Set(), hValues = new Set();
for (let seed=1;seed<=300;seed++) {
  const c = E.make({course:"ai-sl",generator:cycle,level:4,seed});
  amplitudes.add(Math.sign(c.params.a)); hValues.add(c.params.h);
  first.add(c.params.periodicFirst);
  const q = E.make({course:"ai-sl",generator:plans,level:5,seed});
  const byTrials = n => q.params.plans.find(p=>p.n===n).id;
  second.add(value(q,4));
  if (q.params.m === 2 && q.params.cap === 0.1) {
    plain = true;
    assert.equal(value(q,3), byTrials(5));
    assert.equal(value(q,4), byTrials(4));
  }
  if (q.params.m === 2 && q.params.cap === 0.08704) {
    tie = true;
    assert.equal(value(q,3), byTrials(5), "both equality limits must count");
    assert.equal(value(q,4), byTrials(4), "cap equality must count");
  }
  if (q.params.m === 2 && q.params.cap === 0.12) {
    insufficient = true;
    assert.equal(value(q,3), byTrials(8));
    assert.equal(value(q,4), "none");
  }
}
assert.ok(plain && tie && insufficient); assert.equal(first.size,2);
assert.equal(second.size,4); assert.equal(amplitudes.size,2); assert.equal(hValues.size,5);
console.log("Practice Wave 2 W2-06/W2-20: AI SL only, level and scope, worksheet discovery, swapped candidates, tied inclusive thresholds and no-feasible case.");
