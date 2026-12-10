import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import { loadEngine, ROOT } from "./lib/practice-build.mjs";
const E=loadEngine(),id="t5-increasing-decreasing/two-rising-levels-gap/equation";
E.useCatalogue(JSON.parse(readFileSync(ROOT+"/assets/js/question-types.js","utf8").match(/window.QB_TYPES = (.*);/)[1]));
for(const c of ["aa-sl","aa-hl","ai-sl","ai-hl"]){
  let count=0;
  for(let seed=1;seed<=60;seed++){
    const result=E.worksheet({course:c,scope:["5.2"],types:{"5.2":["t5-increasing-decreasing"]},count:5,levels:{3:1},seed,real:{}});
    assert.equal(result.items.length,5);
    for(const row of result.items){
      if(row.question?.generator!==id)continue;
      const q=row.question,{h,k,d,n}=q.params,p=q.parts[3];
      assert.equal(q.marks,7);assert.equal(q.calculator,false);
      for(const [i,x] of [2*k*(h-n),h,d+k*h*h].entries())assert.ok(E.mark(q,q.parts[i].label,x).correct);
      assert.ok(E.mark(q,p.label,p.answer.values.indexOf("smaller-gap")).correct);
      assert.match(E.mark(q,p.label,p.answer.values.indexOf("larger-gap")).misconception,/depends on which/);
      count++;
    }
  }
  assert.ok(count>=30);
  console.log(c+": 60 scoped five-question worksheets; "+count+" matched items checked.");
}
