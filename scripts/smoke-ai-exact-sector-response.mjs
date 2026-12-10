import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import { loadEngine, ROOT } from "./lib/practice-build.mjs";
const E=loadEngine(),id="t3-ai-sector-degrees/exact-arc-area-perimeter/diagram";
E.useCatalogue(JSON.parse(readFileSync(ROOT+"/assets/js/question-types.js","utf8").match(/window.QB_TYPES = (.*);/)[1]));
for(const c of ["aa-sl","aa-hl"])assert.throws(()=>E.make({course:c,generator:id,level:3,seed:1}),/not offered/);
for(const course of ["ai-sl","ai-hl"]){
  let count=0;
  for(let seed=1;seed<=60;seed++){
    const result=E.worksheet({course,scope:["3.4"],types:{"3.4":["t3-ai-sector-degrees"]},count:5,levels:{3:1},seed,real:{}});
    assert.equal(result.items.length,5);
    for(const row of result.items){
      if(row.question?.generator!==id)continue;
      const q=row.question,{r,th}=q.params,p=q.parts[2];
      assert.equal(q.marks,5);
      assert.ok(E.mark(q,"a",r*th+"/180").correct);
      assert.ok(E.mark(q,"b",r*r*th+"/360").correct);
      assert.ok(E.mark(q,"c",p.answer.values.indexOf(2*r)).correct);
      assert.match(E.mark(q,"c",p.answer.values.indexOf(r)).misconception,/two straight radii/);
      count++;
    }
  }
  assert.ok(count>=30);
  console.log(course+": 60 scoped five-question worksheets; "+count+" matched items checked.");
}
