import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import { loadEngine, ROOT } from "./lib/practice-build.mjs";
import { resolve } from "node:path";
const E=loadEngine(), id="t4-ai-spearman/tied-ranks-and-significance/table";
const raw=readFileSync(resolve(ROOT,"assets/js/question-types.js"),"utf8");
const catalogue=JSON.parse(raw.slice(raw.indexOf("window.QB_TYPES = ")+18,raw.lastIndexOf(";")));
E.useCatalogue(catalogue);
const type=catalogue.types.find(t=>t.id==="t4-ai-spearman");
assert.doesNotMatch(JSON.stringify({skills:type.skills,constraints:type.constraints}),/rs-test|critical value/);
assert.match(type.unknowns.find(t=>t.id==="tied-ranks-and-significance").asked,/Pearson/);
for(const c of ["aa-sl","aa-hl"])assert.throws(()=>E.make({course:c,generator:id,level:4,seed:1}),/not offered/);
for(const course of ["ai-sl","ai-hl"]){
  E.make({course,generator:id,level:4,seed:1});
  let count=0;
  for(let seed=1;seed<=60;seed++){
    const result=E.worksheet({course,scope:["4.10"],types:{"4.10":["t4-ai-spearman"]},count:5,levels:{4:1},seed,real:{}});
    for(const row of result.items){
      if(row.question?.generator!==id)continue;
      const q=row.question,b=q.parts[1],c=q.parts[2],d=q.parts[3];
      assert.equal(q.marks,6);
      assert.equal(q.calculator,true);
      assert.match(c.prompt,/Pearson/);
      assert.doesNotMatch(JSON.stringify(q.parts),/critical value|significant evidence/);
      assert.ok(E.mark(q,b.label,b.answer.value.toPrecision(3)).correct);
      assert.ok(E.mark(q,c.label,c.answer.value.toPrecision(3)).correct);
      assert.ok(!E.mark(q,c.label,b.answer.value.toPrecision(3)).correct);
      assert.ok(E.mark(q,d.label,d.answer.correct).correct);
      assert.match(d.working.join(" "),/Pearson uses the measurements/);
      count++;
    }
  }
  assert.ok(count>=60);
  console.log(course+": "+count+" native worksheet instances; both coefficient inputs and rank-preserving correction checked.");
}
