import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {loadEngine} from "./lib/practice-build.mjs";
const E=loadEngine();
const data=readFileSync(new URL("../assets/js/question-types.js",import.meta.url),"utf8");
const catalogue=JSON.parse(data.match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/,""));
E.useCatalogue(catalogue);
const trials="t4-binomial/least-trials-for-at-least-two-successes/words";
const trap="t5-ai-trapezoidal/cancellation-of-trapezoidal-error/equation";
const val=(q,i)=>{const a=q.parts[i].answer;return a.kind==="choice"?a.values[a.correct]:a.value;};
const make=(generator,seed,course,level)=>E.make({course,generator,level,seed});
for (const course of ["aa-sl","aa-hl","ai-sl","ai-hl"]) {
  const t=E.generators({course,syllabus:"4.8",primary:true,level:4}).find(g=>g.id===trials);
  const c=E.generators({course,syllabus:"5.8",primary:true,level:5}).find(g=>g.id===trap);
  assert.equal(Boolean(t),course.startsWith("aa"));
  assert.equal(Boolean(c),course.startsWith("ai"));
  assert.ok(!E.generators({course,level:5}).some(g=>g.id===trials));
  assert.ok(!E.generators({course,level:4}).some(g=>g.id===trap));
  if(t) {
    const q=make(trials,93,course,4);
    assert.deepEqual(q.syllabus,["4.8"]);assert.equal(q.calculator,true);
    const sheet=E.worksheet({course,scope:["4.8"],types:{"4.8":[t.type]},count:16,levels:{4:1},seed:32});
    assert.ok(sheet.items.some(x=>x.question?.generator===trials && x.question.level===4));
  }
  if(c) {
    const q=make(trap,93,course,5);
    assert.deepEqual(q.syllabus,["5.8","5.5"]);assert.equal(q.calculator,true);
    const L=E.learner.createLearner({course,catalogue,backend:{getItem:()=>null,setItem:()=>{}},now:()=>1});
    const mode={levels:[5],mixUnits:true};
    assert.equal(L.next(["5.8"],mode).kind,"none");
    assert.equal(L.next(["5.5"],mode).kind,"none");
    assert.ok(L.luckyAvailable(["5.8","5.5"],mode));
    assert.equal(L.next(["5.8","5.5"],mode).question.generator,trap);
    const sheet=E.worksheet({course,scope:["5.8","5.5"],count:8,levels:{5:1},seed:32});
    assert.ok(sheet.items.some(x=>x.question?.generator===trap && x.question.level===5));
  }
}
const binomial=make(trials,240,"aa-sl",4);
assert.deepEqual(binomial.params,{p:0.25,limit:0.95});
assert.deepEqual(binomial.parts.map((_,i)=>val(binomial,i)),["zero-and-one",18,0.949887,0.960536,"monotone"]);
assert.equal(binomial.parts[2].answer.value.toPrecision(3),"0.950");
assert.ok(!E.mark(binomial,"c","0.950").correct);
const cubic=make(trap,1793,"ai-sl",5);
assert.deepEqual(cubic.params,{center:0,b:1,k:5,L:-1,R:2});
assert.deepEqual(cubic.parts.map((_,i)=>val(cubic,i)),[4.5,5.5,4.75,5.25,"exact",19.5,18.75,"extra"]);
const shapes=new Set(), signs=new Set(), nCounts=new Set();
for(let seed=0;seed<100;seed++) {
  const q=make(trap,seed,"ai-hl",5);
  shapes.add(q.params.R-q.params.center);
  signs.add(Math.sign(val(q,5)-val(q,6)));
  nCounts.add(val(make(trials,seed,"aa-hl",4),1));
}
assert.deepEqual([...shapes].sort(),[1,2]);
assert.deepEqual([...signs].sort(),[-1,1]);
assert.ok(nCounts.size>=20);
console.log("Practice wave R21-A/R14-B: exact ledger examples, rounding trap, both cubic extensions and error signs, existing dual-tag Challenge and worksheet engine scope.");
