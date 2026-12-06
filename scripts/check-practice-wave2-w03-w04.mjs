import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadEngine } from "./lib/practice-build.mjs";
const E=loadEngine(), js=readFileSync(new URL("../assets/js/question-types.js",import.meta.url),"utf8");
const catalogue=JSON.parse(js.match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/,""));
E.useCatalogue(catalogue);
const specs=[
  ["t4-ai-critical-region/extra-trial-only-when-the-decision-is-open/words",5,["ai-hl"],["4.18","4.8"],true],
  ["t3-ambiguous-case/choose-a-measurement-to-distinguish-two-triangles/equation",3,["aa-sl","aa-hl"],["3.5","3.2"],false],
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
    const variants=new Set();
    for(let seed=1;seed<=300;seed++){
      const q=E.make({course,generator:id,level,seed});
      assert.deepEqual(q.syllabus,codes);assert.equal(q.calculator,calculator);
      assert.equal(q.marks,calculator?13:7);
      variants.add(calculator?q.params.a+"/"+q.params.d:q.params.isNear);
    }
    assert.equal(variants.size,calculator?6:2);
  }
}
console.log("Practice Wave 2 W2-03/W2-04: exact course, paper, lucky/worksheet eligibility and structural decisions.");
