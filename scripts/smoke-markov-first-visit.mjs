import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import { loadEngine, ROOT } from "./lib/practice-build.mjs";
const E=loadEngine(),id="t4-ai-markov/first-visit-versus-location/equation";
E.useCatalogue(JSON.parse(readFileSync(ROOT+"/assets/js/question-types.js","utf8").match(/window.QB_TYPES = (.*);/)[1]));
for(const c of ["aa-sl","aa-hl","ai-sl"])assert.throws(()=>E.make({course:c,generator:id,level:4,seed:1}),/not offered/);
let count=0;
for(let seed=1;seed<=60;seed++){
  const result=E.worksheet({course:"ai-hl",scope:["4.19"],types:{"4.19":["t4-ai-markov"]},count:5,levels:{4:1},seed,real:{}});
  assert.equal(result.items.length,5);
  for(const row of result.items){
    if(row.question?.generator!==id)continue;
    const q=row.question,[a,b,c,d]=q.parts;
    assert.equal(q.marks,7);
    assert.ok(q.calculator);
    assert.ok(E.mark(q,b.label,b.answer.values.indexOf("lock-C")).correct);
    assert.match(E.mark(q,c.label,a.answer.value.toPrecision(3)).misconception,/end of the last day/);
    assert.match(E.mark(q,d.label,c.answer.value.toPrecision(3)).misconception,/previous day/);
    assert.ok(E.mark(q,d.label,d.answer.value.toPrecision(3)).correct);
    count++;
  }
}
assert.ok(count>=30);
console.log("AI HL: 60 scoped five-question worksheets; "+count+" matched items checked.");
