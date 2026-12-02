import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import { loadEngine, ROOT } from "./lib/practice-build.mjs";
import { resolve } from "node:path";
const E=loadEngine(),id="t3-ai-graph-algorithms/mst-tie-and-switch/table";
E.useCatalogue(JSON.parse(readFileSync(resolve(ROOT,"assets/js/question-types.js"),"utf8").match(/window.QB_TYPES = (.*);/)[1]));
for(const course of ["aa-sl","aa-hl","ai-sl"])assert.throws(()=>E.make({course,generator:id,level:3,seed:1}),/not offered/);
let count=0;
for(let seed=1;seed<=60;seed++){
  const result=E.worksheet({course:"ai-hl",scope:["3.16"],types:{"3.16":["t3-ai-graph-algorithms"]},count:5,levels:{3:1},seed,real:{}});
  assert.equal(result.items.length,5);
  for(const row of result.items){
    if(row.question?.generator!==id)continue;
    const q=row.question,[a,b,c,d,e]=q.parts;
    assert.equal(q.calculator,false);
    assert.equal(q.marks,6);
    assert.ok(E.mark(q,b.label,String(b.answer.value)).correct);
    assert.ok(!E.mark(q,b.label,String(q.params.high)).correct);
    assert.match(E.mark(q,d.label,d.answer.values.indexOf("both-links")).misconception,/make a cycle/);
    assert.ok(E.mark(q,d.label,d.answer.correct).correct);
    assert.ok(!E.mark(q,e.label,String(a.answer.value)).correct);
    count++;
  }
}
assert.ok(count>=35);
console.log("AI HL: 60 scoped five-question worksheets; "+count+" matched items checked.");
