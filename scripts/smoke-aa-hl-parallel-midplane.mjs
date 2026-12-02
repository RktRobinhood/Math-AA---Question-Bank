import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {loadEngine,ROOT} from "./lib/practice-build.mjs";
const E=loadEngine(),id="t3-ahl-line-plane/between-parallel-planes/equation";
E.useCatalogue(JSON.parse(readFileSync(ROOT+"/assets/js/question-types.js","utf8").match(/window.QB_TYPES = (.*);/)[1]));
for(const c of ["aa-sl","ai-sl","ai-hl"])assert.throws(()=>E.make({course:c,generator:id,level:3,seed:1}),/not offered/);
let count=0;const side=new Set();
for(let seed=1;seed<=60;seed++){
  const sheet=E.worksheet({course:"aa-hl",scope:["3.18"],types:{"3.18":["t3-ahl-line-plane"]},count:5,levels:{3:1},seed,real:{}});
  assert.equal(sheet.items.length,5);
  for(const row of sheet.items){
    if(row.question?.generator!==id)continue;
    const q=row.question,{b,c,left,right,y,z,initial}=q.params, mid=(left+right)/2-b*y-c*z, dx=initial-mid;
    const opts=q.parts[3].answer.values;
    assert.equal(q.marks,7);assert.equal(q.calculator,false);
    [(right-left)/3,mid,Math.abs(dx)/3,opts.indexOf("normal")].forEach((value,i)=>assert.ok(E.mark(q,q.parts[i].label,value).correct));
    assert.match(E.mark(q,"c",Math.abs(dx)).misconception,/not the perpendicular/);
    side.add(Math.sign(dx));count++;
  }
}
assert.ok(count>=30);assert.equal(side.size,2);
console.log("AA HL: 60 scoped five-question worksheets; "+count+" matches; P can be on either side of the middle plane.");
