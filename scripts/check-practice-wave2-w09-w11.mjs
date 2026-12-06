import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadEngine } from "./lib/practice-build.mjs";
const E=loadEngine(), js=readFileSync(new URL("../assets/js/question-types.js",import.meta.url),"utf8");
const catalogue=JSON.parse(js.match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/,""));
E.useCatalogue(catalogue);
const specs=[
  ["t1-ai-annuity/earliest-withdrawal-with-a-fixed-top-up/words",5,["ai-sl"],["1.7"],true],
  ["t4-probability-basic/reverse-overall-ranking-by-changing-the-group-mix/table",5,["aa-sl","ai-sl"],["4.6"],false],
];
for(const [id,level,routes,codes,calculator] of specs){
  const type=id.split("/")[0], primary=codes[0];
  for(const course of ["aa-sl","aa-hl","ai-sl","ai-hl"]){
    assert.equal(E.generators({course,syllabus:primary,primary:true,level}).some(g=>g.id===id),routes.includes(course));
    if(!routes.includes(course)) continue;
    const scope=level===5?codes:[primary], types=level===5?{}:{[primary]:[type]};
    const learner=E.learner.createLearner({course,catalogue,backend:{getItem:()=>null,setItem:()=>{}},now:()=>1});
    assert.ok(learner.luckyAvailable(scope,{levels:[level],types}));
    let present=false;
    for(let seed=1;seed<=20&&!present;seed++){
      const ws=E.worksheet({course,scope,types,count:18,levels:{[level]:1},seed});
      present=ws.items.some(it=>it.question?.generator===id);
    }
    assert.ok(present,course+" workbook selector missed "+id);
    const variants=new Set(), orientations=new Set();
    for(let seed=1;seed<=300;seed++){
      const q=E.make({course,generator:id,level,seed});
      assert.deepEqual(q.syllabus,codes);assert.equal(q.calculator,calculator);
      assert.equal(q.marks,9);
      if(calculator){
        variants.add(q.params.month);orientations.add(q.params.start<=q.params.month);
        assert(q.parts[2].answer.value>q.params.first && q.parts[3].answer.value>0);
      }else{
        variants.add(q.parts[2].answer.value);
        orientations.add(q.params.au-q.params.bu===q.params.al-q.params.bl);
        assert(q.parts[0].answer.value>q.parts[1].answer.value && q.parts[3].answer.value>0);
      }
    }
    assert(variants.size>=4);assert.equal(orientations.size,2);
  }
}
console.log("Practice Wave 2 W2-09/W2-11: exact Challenge routes, workbook eligibility, cash-flow timing and mix reversals.");
