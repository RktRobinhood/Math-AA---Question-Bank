import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadEngine } from "./lib/practice-build.mjs";
const E=loadEngine(), js=readFileSync(new URL("../assets/js/question-types.js",import.meta.url),"utf8");
const catalogue=JSON.parse(js.match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/,""));
E.useCatalogue(catalogue);
const specs=[
  ["t3-scale-sector-cone-liner/compare-card-and-capacity-across-two-sector-patterns/table",["ai-sl","ai-hl"],["3.4","3.1"],true],
  ["t3-cuboid-surface-route/compare-three-unfolded-strips-and-explain-ties/table",["aa-sl","aa-hl"],["3.1"],false],
];
const correct=part=>part.answer.values[part.answer.correct];
for(const [id,routes,codes,calculator] of specs){
  for(const course of ["aa-sl","aa-hl","ai-sl","ai-hl"]){
    assert.equal(E.generators({course,level:5}).some(g=>g.id===id),routes.includes(course));
    if(!routes.includes(course)) continue;
    const learner=E.learner.createLearner({course,catalogue,backend:{getItem:()=>null,setItem:()=>{}},now:()=>1});
    assert.ok(learner.luckyAvailable(codes,{levels:[5]}));
    let present=false;
    for(let seed=1;seed<=20&&!present;seed++){
      present=E.worksheet({course,scope:codes,count:18,levels:{5:1},seed})
        .items.some(it=>it.question?.generator===id);
    }
    assert.ok(present,course+" worksheet selector missed "+id);
    const variants=new Set(), rankings=new Set();
    for(let seed=1;seed<=300;seed++){
      const q=E.make({course,generator:id,level:5,seed});
      assert.deepEqual(q.syllabus,codes);assert.equal(q.calculator,calculator);
      assert.equal(q.marks,calculator?10:9);
      variants.add(calculator?correct(q.parts[5]):correct(q.parts[3]).length);
      if(calculator) rankings.add(correct(q.parts[4]));
    }
    assert.equal(variants.size,calculator?4:3);
    if(calculator) assert.equal(rankings.size,2);
  }
}
console.log("Practice Wave 2 W2-07/W2-08: four course routes, surface geometry outcomes, calculator flags and Challenge worksheet selection.");
