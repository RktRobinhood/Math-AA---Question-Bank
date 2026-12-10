import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {loadEngine} from "./lib/practice-build.mjs";
const E=loadEngine();
const data=readFileSync(new URL("../assets/js/question-types.js",import.meta.url),"utf8");
const catalogue=JSON.parse(data.match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/,""));
E.useCatalogue(catalogue);
const threshold="fn-domain-range/threshold-with-an-increasing-input/equation";
const copied="t4-ai-sample-mean/independent-average-versus-copied-reading/words";
const val=(q,i)=>{const a=q.parts[i].answer;return a.kind==="choice"?a.values[a.correct]:a.value;};
const make=(generator,seed,course,level)=>E.make({course,generator,level,seed});
for (const course of ["aa-sl","aa-hl","ai-sl","ai-hl"]) {
  for (const [generator,code,level,offered] of [[threshold,"2.6",3,course==="aa-sl"],[copied,"4.15",4,course==="ai-hl"]]) {
    const def=E.generators({course,syllabus:code,primary:true,level}).find(g=>g.id===generator);
    assert.equal(Boolean(def),offered);
    assert.ok(!E.generators({course,level:5}).some(g=>g.id===generator));
    if (!def) continue;
    const q=make(generator,93,course,level);
    assert.deepEqual(q.syllabus,[code]);
    assert.equal(q.calculator,level===4);
    const sheet=E.worksheet({course,scope:[code],types:{[code]:[def.type]},count:12,levels:{[level]:1},seed:32});
    assert.ok(sheet.items.some(x=>x.question?.generator===generator && x.question.level===level));
  }
}
const para=make(threshold,30264,"aa-sl",3);
assert.deepEqual(para.params,{a:1,h:4,k:-5,l:2,r:5});
assert.deepEqual(para.parts.map((_,i)=>val(para,i)),["right",-5,-4,"strict"]);
assert.equal(para.parts[3].answer.options[para.parts[3].answer.correct],"$c>-5$");
const rates=make(copied,861,"ai-hl",4);
assert.deepEqual(rates.params,{mu:40,sd:6,n:4,cut:46});
assert.deepEqual([val(rates,0),val(rates,1)],[3,6]);
assert.ok(Math.abs(val(rates,2)-0.022750131948)<1e-10);
assert.ok(Math.abs(val(rates,3)-0.158655253931)<1e-10);
assert.equal(val(rates,4),"b");
const sides=new Set(), rankings=new Set();
for(let seed=0;seed<100;seed++) {
  const p=make(threshold,seed,"aa-sl",3), c=make(copied,seed,"ai-hl",4);
  sides.add(val(p,0));rankings.add(val(c,4));
  const options=p.parts[3].answer;
  assert.ok(!E.mark(p,"d",options.options[options.values.indexOf("inclusive")]).correct);
}
assert.deepEqual([...sides].sort(),["left","right"]);
assert.deepEqual([...rankings].sort(),["a","b"]);
console.log("Practice wave R09-B/R16-A: exact ledger examples, both quadratic orientations, both tail rankings, strict threshold, courses and worksheets.");
