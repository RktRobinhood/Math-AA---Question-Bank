import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {loadEngine,ROOT} from "./lib/practice-build.mjs";
const E=loadEngine(),id="t1-arithmetic-sequence/two-omitted-records-with-gap/words";
E.useCatalogue(JSON.parse(readFileSync(ROOT+"/assets/js/question-types.js","utf8").match(/window.QB_TYPES = (.*);/)[1]));
for(const course of ["ai-sl","ai-hl"])assert.throws(()=>E.make({course,generator:id,level:3,seed:1}),/not offered/);
for(const course of ["aa-sl","aa-hl"]){
  const directions=new Set();
  let selected=0;
  for(let seed=1;seed<=60;seed++){
    const sheet=E.worksheet({course,scope:["1.2"],types:{"1.2":["t1-arithmetic-sequence"]},count:5,levels:{3:1},seed,real:{}});
    assert.equal(sheet.items.length,5);
    for(const item of sheet.items){
      if(item.question?.generator!==id)continue;
      const q=item.question,{n,d,first,gap,observed}=q.params, total=(first+(first+(n-1)*d))*n/2;
      const j=1+(total-observed-2*first-gap*d)/(2*d);
      const opts=q.parts[3].answer.values;
      assert.equal(q.calculator,false);assert.equal(q.marks,7);
      [total-observed,j,j+gap,opts.indexOf("no")].forEach((value,i)=>assert.ok(E.mark(q,q.parts[i].label,value).correct));
      assert.match(E.mark(q,"b",j-1).misconception,/first day/);
      assert.match(E.mark(q,"d",opts.indexOf("yes")).misconception,/pair sums/);
      directions.add(Math.sign(d));selected++;
    }
  }
  assert.ok(selected>=30);assert.equal(directions.size,2);
  console.log(course+": 60 scoped five-question worksheets; "+selected+" matching exercises, both change directions.");
}
