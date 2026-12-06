import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadEngine } from "./lib/practice-build.mjs";
const E=loadEngine(), js=readFileSync(new URL("../assets/js/question-types.js",import.meta.url),"utf8");
const catalogue=JSON.parse(js.match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/,""));
E.useCatalogue(catalogue);
const specs=[
  ["t3-ai-matrix-transformations/rebuild-nearest-station-regions-after-map-calibration/table",5,["ai-hl"],["3.9","3.6"],true],
  ["t5-definite-integral-area/find-where-signed-area-returns-to-zero/equation",3,["aa-sl","aa-hl"],["5.11"],false],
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
      assert.equal(q.marks,calculator?11:7);
      if(calculator){
        variants.add(q.params.s);orientations.add(q.params.w);
        assert(q.parts[2].answer.value<q.parts[3].answer.value && q.parts[5].answer.value>0);
      }else{
        variants.add(Number.isInteger(q.parts[1].answer.value));orientations.add(Math.sign(q.parts[0].answer.value));
        assert(q.parts[1].answer.value>q.params.c && q.parts[2].answer.value>0);
      }
    }
    assert.equal(variants.size,2);assert.equal(orientations.size,calculator?3:2);
  }
}
console.log("Practice Wave 2 W2-05/W2-10: exact route, calculator and workbook coverage, switch and cancellation variants.");
