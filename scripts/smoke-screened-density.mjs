import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {loadEngine,ROOT} from "./lib/practice-build.mjs";
const E=loadEngine(),id="t4-ahl-continuous-rv/median-of-screened-density/equation";
E.useCatalogue(JSON.parse(readFileSync(ROOT+"/assets/js/question-types.js","utf8").match(/window.QB_TYPES = (.*);/)[1]));
for(const course of ["aa-sl","ai-sl","ai-hl"])assert.throws(()=>E.make({course,generator:id,level:3,seed:1}),/not offered/);
let count=0;const side=new Set();
for(let seed=1;seed<=60;seed++){
  const sheet=E.worksheet({course:"aa-hl",scope:["4.14"],types:{"4.14":["t4-ahl-continuous-rv"]},count:5,levels:{3:1},seed,real:{}});
  assert.equal(sheet.items.length,5);
  for(const item of sheet.items){
    if(item.question?.generator!==id)continue;
    const q=item.question,{cut,split,end,w,v}=q.params;
    const total=split*w+(end-split)*v,left=(split-cut)*w,late=(end-split)*v;
    const med=left>late?cut+(left+late)/(2*w):split+(late-left)/(2*v);
    assert.equal(q.calculator,false);assert.equal(q.marks,7);
    [1/total,(left+late)/total,late/(left+late),med].forEach((value,i)=>assert.ok(E.mark(q,q.parts[i].label,value).correct));
    assert.match(E.mark(q,"c",late/total).misconception,/denominator/);
    side.add(Math.sign(med-split));count++;
  }
}
assert.ok(count>=30);assert.equal(side.size,2);
console.log("AA HL: 60 scoped five-question worksheets; "+count+" matched items; conditioned median on both sides of the break.");
