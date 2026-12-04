import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {loadEngine,ROOT} from "./lib/practice-build.mjs";
const katex=createRequire(import.meta.url)("../assets/vendor/katex/katex.min.js");
const E=loadEngine(),id="t3-ahl-vector-product/area-to-oriented-coordinate/equation";
E.useCatalogue(JSON.parse(readFileSync(ROOT+"/assets/js/question-types.js","utf8").match(/window.QB_TYPES = (.*);/)[1]));
for(const course of ["aa-sl","ai-sl","ai-hl"])assert.throws(()=>E.make({course,generator:id,level:4,seed:1}),/not offered/);
const dirs=new Set(),variants=new Set();
const dot=(u,v)=>u.reduce((n,x,i)=>n+x*v[i],0),sub=(u,v)=>u.map((x,i)=>x-v[i]);
function verify(q){
 const {A,B,C,areaNumerator}=q.params, u=sub(B,A), norm2=dot(u,u);
 const valid=[];
 for(let h=-30;h<=30;h++){
  const v=sub([C[0],C[1],h],A);
  if(norm2*dot(v,v)-dot(u,v)**2===areaNumerator**2)valid.push(h);
 }
 assert.equal(valid.length,2);
 const [smaller,bigger]=valid;
 const z=u[0]*(C[1]-A[1])-u[1]*(C[0]-A[0]);
 assert.equal(q.marks,7);assert.equal(q.calculator,false);
 const sign=h=>u[1]*(h-A[2]),great=sign(bigger)>0;
 dirs.add(great);
 const [selected,alternate]=great?[bigger,smaller]:[smaller,bigger];
 assert.ok(sign(selected)>0&&sign(alternate)<0);
 [z,bigger,selected].forEach((value,i)=>assert.ok(E.mark(q,q.parts[i].label,String(value)).correct));
 assert.match(E.mark(q,"a",String(-z)).misconception,/reverse order/);
 assert.match(E.mark(q,"b",String(smaller)).misconception,/smaller root/);
 assert.match(E.mark(q,"c",String(alternate)).misconception,/same area/);
 for(const line of [q.stem,...q.parts.flatMap(p=>[p.prompt,...p.working])])
  for(const [,math] of line.matchAll(/\$([^$]+)\$/g))katex.renderToString(math,{throwOnError:true,strict:"error"});
 variants.add(JSON.stringify(q.params));
}
for(let seed=1;seed<=600;seed++)verify(E.make({course:"aa-hl",generator:id,level:4,seed}));
let matches=0;
for(let seed=1;seed<=60;seed++){
 const sheet=E.worksheet({course:"aa-hl",scope:["3.16"],types:{"3.16":["t3-ahl-vector-product"]},count:5,levels:{4:1},seed,real:{}});
 assert.equal(sheet.items.length,5);
 for(const row of sheet.items)if(row.question?.generator===id){verify(row.question);matches++;}
}
assert.ok(matches>=60);assert.equal(dirs.size,2);assert.ok(variants.size>550);
console.log("AA HL only: 600 independent bounded area checks, both orientations, strict math and "+matches+" generated worksheet items.");
