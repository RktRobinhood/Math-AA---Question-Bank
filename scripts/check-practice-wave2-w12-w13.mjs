import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadEngine } from "./lib/practice-build.mjs";
const E=loadEngine(), js=readFileSync(new URL("../assets/js/question-types.js",import.meta.url),"utf8");
const catalogue=JSON.parse(js.match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/,""));
E.useCatalogue(catalogue);
const specs=[
  ["t3-ahl-line-plane/use-line-angle-to-check-a-forward-ray-and-bounded-panel/equation",5,["aa-hl"],["3.18"],false],
  ["t1-log-laws/reject-an-invalid-unknown-logarithm-base/equation",3,["aa-sl","aa-hl"],["1.7"],false],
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
      assert.equal(q.marks,level===5?11:7);
      if(level===5){
        variants.add(q.parts[5].answer.values[q.parts[5].answer.correct]);
        orientations.add(Math.sign(q.parts[1].answer.value));
        assert(q.parts[2].answer.value>0);
      }else{
        const {u,v}=q.params,r=u/v;
        variants.add(r===1?"repeat":r===0?"zero":r<0?"negative":r<1?"valid fraction":"valid large");
        orientations.add(q.parts[2].answer.value);
      }
    }
    assert.equal(variants.size,level===5?3:5);assert.equal(orientations.size,2);
  }
}
console.log("Practice Wave 2 W2-12/W2-13: exact no-calculator routes, workbook eligibility, real-base restrictions and bounded forward rays.");
