import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {loadEngine,ROOT} from "./lib/practice-build.mjs";
const E=loadEngine();
E.useCatalogue(JSON.parse(readFileSync(ROOT+"/assets/js/question-types.js","utf8").match(/window.QB_TYPES = (.*);/)[1]));
const cases=[
 ["3.5","t3-ambiguous-case","triangle-count-threshold/words",q=>[q.params.k,0,1,2,1]],
 ["5.9","t5-kinematics-motion","stop-or-reverse/equation",q=>{const{touch,cross,a}=q.params;return [Math.min(touch,cross),Math.max(touch,cross),cross,a*(cross-touch)**2]}]
];
for(const [code,type,tail,answers] of cases){
 const id=type+"/"+tail, counts={};
 for(const c of ["aa-sl","aa-hl"]){
  let count=0;
  for(let seed=1;seed<=60;seed++){
   const sheet=E.worksheet({course:c,scope:[code],types:{[code]:[type]},count:5,levels:{3:1},seed,real:{}});
   assert.equal(sheet.items.length,5);
   for(const row of sheet.items){
    if(row.question?.generator!==id)continue;
    const q=row.question;
    assert.equal(q.marks,7);assert.equal(q.calculator,false);
    answers(q).forEach((value,i)=>assert.ok(E.mark(q,q.parts[i].label,value).correct));
    count++;
   }
  }
  assert.ok(count>=30);counts[c]=count;
 }
 for(const c of ["ai-sl","ai-hl"])assert.throws(()=>E.make({course:c,generator:id,level:3,seed:1}),/not offered/);
 console.log(code,JSON.stringify(counts),"120 five-question worksheets, AI courses excluded");
}
