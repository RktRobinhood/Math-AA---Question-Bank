import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadEngine, ROOT } from "./lib/practice-build.mjs";
import verify from "./engine-checks/ai-hl-binomial-two-limits.mjs";

const E=loadEngine(),id="t4-ai-critical-region/design-with-two-error-limits/table";
const catalogue=JSON.parse(readFileSync(ROOT+"/assets/js/question-types.js","utf8").match(/window.QB_TYPES = (.*);/)[1]);
E.useCatalogue(catalogue);
for(const course of ["aa-sl","aa-hl","ai-sl"]){
  assert.throws(()=>E.make({course,generator:id,level:4,seed:1}),/not offered/);
}
const shapes=new Set(), numbers=new Set();
for(let seed=1;seed<=300;seed++){
  const q=E.make({course:"ai-hl",generator:id,level:4,seed});
  const expected=verify[id](q,{require:(ok,message)=>assert.ok(ok,message)});
  const [a,b,c,d]=q.parts;
  assert.ok(E.mark(q,a.label,String(expected.a)).correct);
  assert.ok(E.mark(q,b.label,String(expected.b)).correct);
  assert.ok(E.mark(q,c.label,c.answer.values.indexOf(expected.c.optionValue)).correct);
  assert.ok(E.mark(q,d.label,expected.d.toPrecision(3)).correct);
  assert.equal(q.marks,7);
  shapes.add(q.params.up+":"+expected.c.optionValue);
  numbers.add(JSON.stringify(q.params));
}
assert.equal(shapes.size,6,"both tail directions cover none, one, and several cutoff cases");
assert.ok(numbers.size>=100,"generate varied inputs beyond the six scenario shapes");
let found=0;
for(let seed=1;seed<=30;seed++){
  const r=E.worksheet({course:"ai-hl",scope:["4.18"],types:{"4.18":["t4-ai-critical-region"]},count:8,levels:{4:1},seed,real:{}});
  assert.equal(r.items.length,8);
  found+=r.items.filter(row=>row.question?.generator===id).length;
}
assert.ok(found>30,"the new form appears in scoped exam-level worksheets");
console.log("AI HL 4.18: 300 exact variants, six decision shapes, "+numbers.size+" sets of inputs, "+found+" worksheet instances.");
