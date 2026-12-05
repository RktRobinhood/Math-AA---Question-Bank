import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {loadEngine} from "./lib/practice-build.mjs";
const E=loadEngine();
const data=readFileSync(new URL("../assets/js/question-types.js",import.meta.url),"utf8");
const catalogue=JSON.parse(data.match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/,""));
E.useCatalogue(catalogue);
const register="t1-ai-matrix-algebra/audit-a-recurrence-register-order/equation";
const sensors="fn-ai-sinusoidal-model/overlap-of-two-sensor-threshold-intervals/graph";
const val=(q,i)=>{const a=q.parts[i].answer;return a.kind==="choice"?a.values[a.correct]:a.value;};
const make=(generator,seed,course)=>E.make({course,generator,level:4,seed});

for (const course of ["aa-sl","aa-hl","ai-sl","ai-hl"]) {
  for (const [generator,codes,offered] of [[register,["1.14"],course==="ai-hl"],[sensors,["2.6","2.5"],course.startsWith("ai")]]) {
    const [main]=codes;
    const def=E.generators({course,syllabus:main,primary:true,level:4}).find(g=>g.id===generator);
    assert.equal(Boolean(def),offered);
    assert.ok(!E.generators({course,level:5}).some(g=>g.id===generator));
    if (!def) continue;
    const q=make(generator,93,course);
    assert.deepEqual(q.syllabus,codes);
    assert.equal(q.calculator,true);
    const sheet=E.worksheet({course,scope:[main],types:{[main]:[def.type]},count:12,levels:{4:1},seed:32});
    assert.ok(sheet.items.some(x=>x.question?.generator===generator && x.question.level===4));
  }
}
const matrix=make(register,261,"ai-hl");
assert.deepEqual(matrix.params,{a:1,b:2,previous:2,current:5});
assert.equal(matrix.parts[0].answer.kind,"self");
assert.equal(matrix.parts[1].answer.kind,"self");
assert.match(matrix.parts[0].answer.display,/1 & 2.+1 & 0/);
assert.match(matrix.parts[1].answer.display,/0 & 1.+2 & 1/);
assert.deepEqual([val(matrix,2),val(matrix,3)],[[[9,5],[5,9]],[12,2]]);
const controls=make(sensors,6067,"ai-sl");
assert.deepEqual(controls.params,{period:12,H:10,models:[{kind:"sin",amp:4,base:8},{kind:"cos",amp:4,base:8}]});
assert.deepEqual(controls.parts.map((_,i)=>val(controls,i)),[[[1,5]],[[0,2],[10,12]],1,"threshold"]);
assert.ok(controls.parts[2].working.some(s=>s.includes("$1\\le t\\le 2$")));
const shapes=new Set(), orientations=new Set();
for(let seed=0;seed<100;seed++) {
  const q=make(sensors,seed,"ai-hl");
  shapes.add([val(q,0).length,val(q,1).length].join(","));
  orientations.add(q.params.models.map(m=>m.kind).join(","));
}
assert.ok(shapes.size>=3);
assert.equal(orientations.size,2);
assert.ok(E.generators({course:"ai-sl",syllabus:"2.5",primary:true,level:4}).some(g=>g.id.includes("compare-threshold-time-across-observation-windows")));
console.log("Practice wave R13-B/R17-B: exact ledger examples, two constructed matrices, interval order and component variety, and Exam scope and worksheets.");
