import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadEngine } from "./lib/practice-build.mjs";
const E=loadEngine();
const js=readFileSync(new URL("../assets/js/question-types.js",import.meta.url),"utf8");
const catalogue=JSON.parse(js.match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/,""));
E.useCatalogue(catalogue);
const warm="fn-ai-test-model/shared-exponential-ceiling-from-two-measurement-bands/table";
const bayes="t4-ahl-bayes/normal-tails-reverse-the-more-likely-source/table";
const value=(q,i)=>{const a=q.parts[i].answer;return a.kind==="choice"?a.values[a.correct]:a.value;};
const make=(course,generator,seed)=>E.make({course,generator,seed,level:5});
for(const course of ["aa-sl","aa-hl","ai-sl","ai-hl"]) {
  const gen=E.generators({course,level:5});
  assert.equal(gen.some(g=>g.id===warm),course==="ai-sl");
  assert.equal(gen.some(g=>g.id===bayes),course==="aa-hl");
}
for(const [course,generator,scope,calculator] of [
  ["ai-sl",warm,["2.6","2.5","1.6"],true], ["aa-hl",bayes,["4.13","4.9"],false]
]) {
  const q=make(course,generator,205);
  assert.deepEqual(q.syllabus,scope); assert.equal(q.calculator,calculator);
  const learner=E.learner.createLearner({course,catalogue,backend:{getItem:()=>null,setItem:()=>{}},now:()=>1});
  assert.ok(learner.luckyAvailable(scope,{levels:[5]}));
  let found=false;
  for(let i=0;i<80;i++){
    const it=learner.pickLucky(scope,{levels:[5],mixUnits:true});
    found ||= it?.question?.generator===generator;
    const missing=learner.pickLucky(scope.slice(0,-1),{levels:[5],mixUnits:true});
    assert.notEqual(missing?.question?.generator,generator);
    if(found) break;
  }
  assert.ok(found, generator+" missing from Challenge pool");
  assert.ok(E.worksheet({course,scope,count:18,levels:{5:1},seed:32}).items.some(it=>it.question?.generator===generator));
}
const cases=new Set(), capCases=new Set(), priors=new Set();
for(let seed=1;seed<=300;seed++){
  const q=make("ai-sl",warm,seed);
  cases.add(value(q,2));
  capCases.add(value(q,3)>0);
  const w=make("aa-hl",bayes,seed);
  const p=w.params.u/w.params.v;
  priors.add(p<value(w,4)?"low":p>value(w,5)?"high":p===value(w,4)||p===value(w,5)?"tie":"middle");
}
assert.deepEqual([...cases].sort(),["many","none","one"]);
assert.equal(capCases.size,2);
assert.deepEqual([...priors].sort(),["high","low","middle","tie"]);
console.log("Practice Wave 2 W2-18/W2-19: separate courses, full Challenge selection, worksheet engine, overlap/point/disjoint, zero tolerance and strict Bayes boundary cases.");
