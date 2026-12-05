import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {loadEngine} from "./lib/practice-build.mjs";
const E=loadEngine();
const data=readFileSync(new URL("../assets/js/question-types.js",import.meta.url),"utf8");
const catalogue=JSON.parse(data.match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/,""));
E.useCatalogue(catalogue);
const trig="t3-ahl-trig-symmetry/compare-heights-at-reflected-inputs/equation";
const vor="w3-functions-geometry-voronoi-added-edge/trim-old-edge-after-site-insertion/graph";
const val=(q,i)=>{const a=q.parts[i].answer;return a.kind==="choice"?a.values[a.correct]:a.value;};
const make=(generator,seed,course,level)=>E.make({course,generator,level,seed});
for (const course of ["aa-sl","aa-hl","ai-sl","ai-hl"]) {
  for (const [generator,code,level,offered] of [[trig,"3.11",3,course==="aa-hl"],[vor,"3.6",4,course.startsWith("ai")]]) {
    const def=E.generators({course,syllabus:code,primary:true,level}).find(g=>g.id===generator);
    assert.equal(Boolean(def),offered);
    assert.ok(!E.generators({course,level:5}).some(g=>g.id===generator));
    if (!def) continue;
    const q=make(generator,93,course,level);
    assert.deepEqual(q.syllabus,[code]);
    assert.equal(q.calculator,level===4);
    const sheet=E.worksheet({course,scope:[code],types:{[code]:[def.type]},count:12,levels:{[level]:1},seed:32});
    assert.ok(sheet.items.some(x=>x.question?.generator===generator && x.question.level===level));
  }
}
function fixture(generator,course,level,match) {
  for(let seed=0;seed<10000;seed++) {
    const q=make(generator,seed,course,level);
    if(match(q.params)) return q;
  }
  assert.fail("Exact research fixture was not generated");
}
const single=fixture(trig,"aa-hl",3,({p,d,q,angle})=>p===1&&d===2&&q===1&&angle===60);
assert.deepEqual(single.parts.map((_,i)=>val(single,i)),["remaining",4,"no"]);
assert.ok(single.parts[0].answer.options[single.parts[0].answer.correct].includes("\\dfrac{2}{\\cos x}"));
const trim=fixture(vor,"ai-sl",4,({m,n,a,b})=>m===3&&n===3&&a===4&&b===4);
assert.deepEqual(trim.parts.map((_,i)=>val(trim,i)),[3,1,"lower","d-closer"]);
assert.ok(trim.parts[1].working.some(s=>s.includes("8-8y")));
assert.deepEqual(trim.graph.shapes[0],{type:"line",from:[3,0],to:[3,3],dashed:true});
const values=new Set(), signs=new Set();
for(let seed=0;seed<100;seed++) {
  values.add(val(make(vor,seed,"ai-sl",4),1));
  signs.add(Math.sign(val(make(trig,seed,"aa-hl",3),1)));
}
assert.ok(values.size>=6);
assert.deepEqual([...signs].sort(),[-1,1]);
assert.ok(E.generators({course:"ai-sl",level:2}).some(g=>g.type==="w3-functions-geometry-voronoi-added-edge"));
assert.ok(E.generators({course:"aa-hl",level:5}).some(g=>g.id.includes("centres-of-a-two-harmonic-graph")));
console.log("Practice wave R03-A/R10-A: exact geometry fixtures, distinct existing precursors, varied thresholds and reflection signs, and worksheet placement.");
