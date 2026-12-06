import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadEngine } from "./lib/practice-build.mjs";
const E=loadEngine(), js=readFileSync(new URL("../assets/js/question-types.js",import.meta.url),"utf8");
const catalogue=JSON.parse(js.match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/,""));
E.useCatalogue(catalogue);
const specs=[
  ["t4-regression-x-on-y/audit-two-reports-with-plausible-outputs/table",4,["aa-sl","aa-hl"],["4.10","4.4"],true,7],
  ["t5-ahl-by-parts/choose-a-coefficient-to-cancel-the-logarithmic-term/equation",5,["aa-hl"],["5.16","5.15"],false,10],
];
for(const [id,level,routes,codes,calculator,marks] of specs){
  const type=id.split("/")[0], primary=codes[0];
  for(const course of ["aa-sl","aa-hl","ai-sl","ai-hl"]){
    assert.equal(E.generators({course,syllabus:primary,primary:true,level}).some(g=>g.id===id),routes.includes(course),course);
    if(!routes.includes(course)) continue;
    const scope=level===5?codes:[primary],types=level===5?{}:{[primary]:[type]};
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
      assert.deepEqual(q.syllabus,codes);assert.equal(q.calculator,calculator);assert.equal(q.marks,marks);
      const p=q.params;
      variants.add(level===5?p.m:p.ordered);
      orientations.add(level===5?p.k:Math.sign(p.xs.at(-1)-p.xs[0]));
    }
    assert.equal(variants.size,2);assert.equal(orientations.size,level===5?6:2);
  }
}
console.log("Practice Wave 2 W2-14/W2-15: exact AA routes, worksheet eligibility, both fit/report orientations and both exact angle bounds.");
