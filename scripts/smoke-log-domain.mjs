import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import { loadEngine, ROOT } from "./lib/practice-build.mjs";
import { resolve } from "node:path";
const E=loadEngine(),id="t1-log-laws/sum-or-product-domain/equation";
E.useCatalogue(JSON.parse(readFileSync(resolve(ROOT,"assets/js/question-types.js"),"utf8").match(/window.QB_TYPES = (.*);/)[1]));
for(const course of ["ai-sl","ai-hl"])assert.throws(()=>E.make({course,generator:id,level:3,seed:1}),/not offered/);
for(const course of ["aa-sl","aa-hl"]){
  let count=0;
  for(let seed=1;seed<=60;seed++){
    const result=E.worksheet({course,scope:["1.7"],types:{"1.7":["t1-log-laws"]},count:5,levels:{3:1},seed,real:{}});
    assert.equal(result.items.length,5);
    for(const row of result.items){
      if(row.question?.generator!==id)continue;
      const q=row.question,[a,b,c,d,e]=q.parts;
      assert.equal(q.calculator,false);
      assert.equal(q.marks,6);
      assert.ok(E.mark(q,b.label,String(b.answer.value)).correct);
      assert.ok(E.mark(q,c.label,String(c.answer.value)).correct);
      assert.ok(!E.mark(q,d.label,String(b.answer.value)).correct);
      assert.ok(E.mark(q,d.label,String(c.answer.value)).correct);
      assert.match(E.mark(q,a.label,a.answer.values.indexOf("outside")).misconception,/logarithm of the product/);
      assert.match(E.mark(q,e.label,e.answer.values.indexOf("same-all")).misconception,/does not erase/);
      count++;
    }
  }
  assert.ok(count>=30);
  console.log(course+": 60 scoped five-question worksheets; "+count+" matched items checked.");
}
