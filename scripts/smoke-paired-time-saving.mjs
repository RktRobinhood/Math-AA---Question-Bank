import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import { loadEngine, ROOT } from "./lib/practice-build.mjs";
const E=loadEngine(),id="t4-ai-confidence-interval/paired-time-saving/table";
E.useCatalogue(JSON.parse(readFileSync(ROOT+"/assets/js/question-types.js","utf8").match(/window.QB_TYPES = (.*);/)[1]));
for(const c of ["aa-sl","aa-hl","ai-sl"])assert.throws(()=>E.make({course:c,generator:id,level:4,seed:1}),/not offered/);
let count=0;const modes=new Set();
for(let seed=1;seed<=60;seed++){
  const result=E.worksheet({course:"ai-hl",scope:["4.16"],types:{"4.16":["t4-ai-confidence-interval"]},count:5,levels:{4:1},seed,real:{}});
  assert.equal(result.items.length,5);
  for(const row of result.items){
    if(row.question?.generator!==id)continue;
    const q=row.question,{before,after}=q.params,[p,L,Lo,Hi,last]=q.parts;
    const dif=before.map((v,i)=>v-after[i]),mean=dif.reduce((a,b)=>a+b)/dif.length;
    const outcome=Lo.answer.value>0?"positive":"unclear";
    assert.equal(q.marks,7);assert.ok(q.calculator);
    assert.ok(E.mark(q,"b",mean).correct);
    assert.match(E.mark(q,"a",p.answer.values.indexOf("separate")).misconception,/same person/);
    assert.ok(E.mark(q,"c",Lo.answer.value.toPrecision(3)).correct);
    assert.ok(E.mark(q,"d",Hi.answer.value.toPrecision(3)).correct);
    assert.ok(E.mark(q,"e",last.answer.values.indexOf(outcome)).correct);
    modes.add(outcome);count++;
  }
}
assert.deepEqual([...modes].sort(),["positive","unclear"]);
assert.ok(count>=30);
console.log("AI HL: 60 scoped five-question worksheets; "+count+" matched items checked, both conclusions present.");
