import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadEngine } from "./lib/practice-build.mjs";

const E=loadEngine();
const data=readFileSync(new URL("../assets/js/question-types.js",import.meta.url),"utf8");
const catalogue=JSON.parse(data.match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/,""));
E.useCatalogue(catalogue);
const bounds="t1-ai-approx-bounds/rounded-area-claim-and-witness/words";
const window="fn-ai-sinusoidal-model/compare-threshold-time-across-observation-windows/graph";
const val=(q,i)=>{const a=q.parts[i].answer;return a.kind==="choice"?a.values[a.correct]:a.value;};
const make=(generator,seed,course="ai-sl")=>E.make({course,generator,level:4,seed});

for (const course of ["aa-sl","aa-hl","ai-sl","ai-hl"]) {
  for (const [g,scope] of [[bounds,["1.6"]],[window,["2.5","2.6"]]]) {
    const [main]=scope;
    const def=E.generators({course,syllabus:main,primary:true,level:4}).find(x=>x.id===g);
    assert.equal(Boolean(def),course.startsWith("ai"));
    assert.ok(!E.generators({course,level:5}).some(x=>x.id===g));
    if (!def) continue;
    const q=make(g,93,course);
    assert.deepEqual(q.syllabus,scope);
    assert.equal(q.calculator,true);
    const sheet=E.worksheet({course,scope:[main],types:{[main]:[def.type]},count:12,levels:{4:1},seed:32});
    assert.ok(sheet.items.some(x=>x.question?.generator===g && x.question.level===4));
  }
}
// Reproduce the exact published research examples, not just analogous seeded answers.
const panel=make(bounds,39);
assert.deepEqual(panel.params,{l:10,w:8,claims:[89.25,71.25,80]});
assert.deepEqual(panel.parts.map((_,i)=>val(panel,i)),[71.25,89.25,"impossible","guaranteed","possible",[10,8],[9.5,7.5]]);
const sensor=make(window,336834);
assert.deepEqual(sensor.params,{periods:[48,24],h1:20,h2:32,H:10,amps:[4,4],baselines:[8,8]});
assert.deepEqual(sensor.parts.map((_,i)=>val(sensor,i)),[1/3,2,1,2,3,"a-b"]);
assert.ok(Math.abs(E.graph.evaluate(sensor.graph.functions[0].fn,2)-10)<1e-10);
assert.ok(Math.abs(E.graph.evaluate(sensor.graph.functions[1].fn,5)-10)<1e-10);
const rankings=new Set(), periodsSeen=new Set(), claimOrders=new Set();
for (let seed=0;seed<100;seed++) {
  const w=make(window,seed), b=make(bounds,seed);
  rankings.add(val(w,5));
  periodsSeen.add(w.params.periods.join(","));
  claimOrders.add([val(b,2),val(b,3),val(b,4)].join(","));
}
assert.deepEqual([...rankings].sort(),["a-b","b-a"]);
assert.ok(periodsSeen.size>=5 && claimOrders.size===6);
console.log("Practice wave R06-A/R17-A: both exact ledger examples, related AI tags, claim and window variety, and Exam worksheets.");
