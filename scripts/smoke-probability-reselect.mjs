import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import { loadEngine, ROOT } from "./lib/practice-build.mjs";
import { resolve } from "node:path";
const E=loadEngine(),id="t4-independence/keep-or-reselect-tray/table";
E.useCatalogue(JSON.parse(readFileSync(resolve(ROOT,"assets/js/question-types.js"),"utf8").match(/window.QB_TYPES = (.*);/)[1]));
for(const course of ["ai-sl","ai-hl"])assert.throws(()=>E.make({course,generator:id,level:3,seed:1}),/not offered/);
for(const course of ["aa-sl","aa-hl"]){
  let count=0;
  for(let seed=1;seed<=60;seed++){
    const result=E.worksheet({course,scope:["4.11"],types:{"4.11":["t4-independence"]},count:5,levels:{3:1},seed,real:{}});
    assert.equal(result.items.length,5);
    for(const row of result.items){
      if(row.question?.generator!==id)continue;
      const q=row.question,[a,b,c,d,e]=q.parts;
      assert.equal(q.calculator,false);
      assert.equal(q.marks,7);
      const show=p=>p.answer.display.match(/\{(\d+)\}\{(\d+)\}/).slice(1).join("/");
      assert.ok(E.mark(q,b.label,show(b)).correct);
      assert.ok(!E.mark(q,b.label,show(d)).correct);
      assert.ok(!E.mark(q,c.label,show(a)).correct);
      assert.match(E.mark(q,e.label,e.answer.values.indexOf("both")).misconception,/same hidden tray/);
      assert.ok(E.mark(q,e.label,e.answer.correct).correct);
      count++;
    }
  }
  assert.ok(count>=60);
  console.log(course+": 60 scoped five-question worksheets; "+count+" matched items checked.");
}
