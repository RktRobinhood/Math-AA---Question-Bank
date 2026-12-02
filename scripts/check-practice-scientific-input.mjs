import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {loadEngine,ROOT} from "./lib/practice-build.mjs";
const E=loadEngine();
E.useCatalogue(JSON.parse(readFileSync(ROOT+"/assets/js/question-types.js","utf8").match(/window.QB_TYPES = (.*);/)[1]));
for(const [input,n] of [["2.4e-6",2.4e-6],["-2.4E+6",-2.4e6],["2,4 × 10^−6",2.4e-6],["+2.4x10^(-6)",2.4e-6],["-2.4*10^(+6)",-2.4e6],["0e0",0],[".5e3",500],["3/4",.75],["-1,5",-1.5]])assert.equal(E.parseNumber(input),n,input);
for(const str of ["2e","e3","2e3+2","3×2^7","3e2/4","3x10^(","3x10^(-3","3x10^-3)","1e600","5e-9999","Infinity","2×10^1.5"])assert.ok(Number.isNaN(E.parseNumber(str)),str);
const spec=E.registry.find(g=>g.unknown==="normalise-after-subtraction"&&g.syllabus.includes("1.1"));
assert.ok(spec);
for(let seed=1;seed<=600;seed++){
  const q=E.make({course:"aa-sl",generator:spec.id,level:3,seed});
  for(const p of q.parts){
    const value=p.answer.value.toExponential(), [m,e]=value.split("e");
    assert.ok(E.mark(q,p.label,value).correct,value);
    assert.ok(E.mark(q,p.label,m+" × 10^"+e).correct,value);
    assert.equal(E.mark(q,p.label,m+"e"+(Number(e)+1)).correct,false);
    assert.equal(E.mark(q,p.label,value+"+1").invalid,true);
  }
}
console.log("600 existing standard-form exercises, 1,200 answers in both notations; wrong exponents and malformed syntax rejected; decimal/comma/fraction preserved.");
