import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadEngine } from "./lib/practice-build.mjs";
const E=loadEngine(), js=readFileSync(new URL("../assets/js/question-types.js",import.meta.url),"utf8");
const catalogue=JSON.parse(js.match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/,""));
E.useCatalogue(catalogue);
const specs=[
  ["t4-ai-test-proportion/compare-a-directional-proportion-and-severity-association/table","ai-hl",["4.18","4.11"],11],
  ["fn-ahl-rational-quadratic/classify-range-through-a-reciprocal-coefficient/equation","aa-hl",["2.13"],11],
];
for(const [id,home,codes,marks] of specs){
  const level=5,primary=codes[0];
  for(const course of ["aa-sl","aa-hl","ai-sl","ai-hl"]){
    assert.equal(E.generators({course,syllabus:primary,primary:true,level}).some(g=>g.id===id),course===home,course);
    if(course!==home)continue;
    const learner=E.learner.createLearner({course,catalogue,backend:{getItem:()=>null,setItem:()=>{}},now:()=>1});
    assert.ok(learner.luckyAvailable(codes,{levels:[5]}));
    let present=false;
    for(let seed=1;seed<=30&&!present;seed++){
      const ws=E.worksheet({course,scope:codes,count:20,levels:{5:1},seed});
      present=ws.items.some(it=>it.question?.generator===id);
    }
    assert.ok(present,course+" workbook selector missed "+id);
    const variants=new Set(), orientations=new Set();
    for(let seed=1;seed<=300;seed++){
      const q=E.make({course,generator:id,level,seed});
      const p=q.params;
      assert.deepEqual(q.syllabus,codes);assert.equal(q.calculator,true);assert.equal(q.marks,marks);
      const c=q.parts[3].answer;
      variants.add(course==="ai-hl"?c.values[c.correct]:p.r);
      orientations.add(course==="ai-hl"?Math.sign(p.A[1]-p.B[1]):Math.sign(p.h));
    }
    assert.equal(variants.size,course==="ai-hl"?4:5); assert.equal(orientations.size,2);
  }
}
console.log("Practice Wave 2 W2-16/W2-17: correct Challenge routes, qualified worksheet engine, all four claim outcomes, both directions, five gap widths.");
