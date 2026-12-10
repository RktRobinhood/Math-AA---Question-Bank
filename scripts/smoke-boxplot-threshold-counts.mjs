import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {loadEngine,ROOT} from "./lib/practice-build.mjs";
const E=loadEngine(),id="t4-box-plot/same-box-different-count/table";
E.useCatalogue(JSON.parse(readFileSync(ROOT+"/assets/js/question-types.js","utf8").match(/window.QB_TYPES = (.*);/)[1]));
for(const c of ["aa-sl","aa-hl","ai-sl","ai-hl"]){
  const cases=new Set();let count=0;
  for(let seed=1;seed<=60;seed++){
    const sheet=E.worksheet({course:c,scope:["4.2"],types:{"4.2":["t4-box-plot"]},count:5,levels:{3:1},seed,real:{}});
    assert.equal(sheet.items.length,5);
    for(const row of sheet.items){
      if(row.question?.generator!==id)continue;
      const q=row.question,{sets:[a,b],target}=q.params, ba=a.filter(x=>x>target).length, bb=b.filter(x=>x>target).length;
      const opts=q.parts[3].answer.values;
      assert.equal(q.marks,6);assert.equal(q.calculator,false);
      [(a[6]+a[7]-a[1]-a[2])/2,ba,bb,opts.indexOf("same")].forEach((value,i)=>assert.ok(E.mark(q,q.parts[i].label,value).correct));
      assert.match(E.mark(q,"d",opts.indexOf("different")).misconception,/sixth observation/);
      cases.add(ba>bb);count++;
    }
  }
  assert.ok(count>=30);assert.equal(cases.size,2);
  console.log(c+": 60 scoped five-question worksheets; "+count+" matched items; either queue can have the greater count.");
}
