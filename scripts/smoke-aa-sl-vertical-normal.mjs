import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {loadEngine,ROOT} from "./lib/practice-build.mjs";
const E=loadEngine(),t="t5-tangent-normal-equation",id=t+"/vertical-normal-intersection/equation";
E.useCatalogue(JSON.parse(readFileSync(ROOT+"/assets/js/question-types.js","utf8").match(/window.QB_TYPES = (.*);/)[1]));
for(const c of ["ai-sl","ai-hl"])assert.throws(()=>E.make({course:c,generator:id,level:3,seed:1}),/not offered/);
for(const c of ["aa-sl","aa-hl"]){
 let count=0;
 for(let seed=1;seed<=60;seed++){
  const sheet=E.worksheet({course:c,scope:["5.4"],types:{"5.4":[t]},count:5,levels:{3:1},seed,real:{}});
  assert.equal(sheet.items.length,5);
  for(const row of sheet.items){
   if(row.question?.generator!==id)continue;
   const q=row.question,{a,k,d}=q.params, qy=k+a*d*d;
   assert.equal(q.marks,7);assert.equal(q.calculator,false);
   const answer=[0,q.parts[1].answer.values.indexOf("vertical"),-1/(2*a*d),qy+1/(2*a)];
   answer.forEach((v,i)=>assert.ok(E.mark(q,q.parts[i].label,v).correct));
   assert.match(E.mark(q,"d",qy).misconception,/Move along the normal/);
   count++;
  }
 }
 assert.ok(count>=30); console.log(c,"60 worksheets;",count,"matched questions");
}
