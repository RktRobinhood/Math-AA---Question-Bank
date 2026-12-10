import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadEngine } from "./lib/practice-build.mjs";

const E=loadEngine();
const js=readFileSync(new URL("../assets/js/question-types.js",import.meta.url),"utf8");
const catalogue=JSON.parse(js.match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/,""));
E.useCatalogue(catalogue);
const sides=[
 {course:"aa-hl",type:"t5-cw5-rational-response-audit",scope:["5.6","5.8"],modes:["height-conflict","inside","left","lower-boundary","right","upper-boundary"],calc:false},
 {course:"ai-hl",type:"t5-cw5-saddle-sensor-recovery",scope:["1.15","5.17"],modes:["converge","negative-cross","negative-no-cross","positive-cross","positive-no-cross"],calc:true}
];
for(const {course,type,scope,modes,calc} of sides) {
  const gen=E.generators({course,level:5}).find(g=>g.type===type);
  assert.ok(gen);
  assert.equal(gen.calculator[5],calc);
  assert.deepEqual(gen.syllabus,scope);
  assert.ok(catalogue.types.some(t=>t.id===type && t.syllabus.join()===scope.join()));
  for(const other of ["aa-sl","aa-hl","ai-sl","ai-hl"].filter(c=>c!==course)) {
    assert.ok(!E.generators({course:other,level:5}).some(g=>g.type===type));
  }
  for(const level of [1,2,3,4]) assert.ok(!E.generators({course,level}).some(g=>g.type===type));
  const types=Object.fromEntries(scope.map(c=>[c,[type]]));
  for(const code of scope) {
    const learner=E.learner.createLearner({course,catalogue,backend:{getItem:()=>null,setItem:()=>{}},now:()=>1});
    const practice=learner.next([code],{levels:[5],types});
    assert.equal(practice.question?.generator,gen.id);
    assert.deepEqual(practice.question.syllabus,scope);
    const opts={course,scope:[code],count:20,levels:{5:1},seed:31,types};
    const strict=E.worksheet(opts);
    assert.equal(strict.items.length,0);
    const related=E.worksheet({...opts,related:true});
    assert.equal(related.items.length,20);
    assert.ok(related.items.every(it=>it.question.generator===gen.id&&it.code===code));
    const full=E.worksheet({...opts,scope});
    assert.equal(full.items.length,20);
    assert.ok(full.items.every(it=>it.question.generator===gen.id));
    const signature=it=>[it.question.stem,it.question.table,it.question.graph,it.question.parts.map(p=>[p.prompt,p.answer.options?.slice().sort()])];
    assert.equal(new Set(related.items.map(it=>JSON.stringify(signature(it)))).size,20);
  }
  const qs=Array.from({length:400},(_,i)=>E.make({course,generator:gen.id,level:5,seed:i+1}));
  assert.deepEqual([...new Set(qs.map(q=>q.params.mode))].sort(),modes);
  assert.ok(new Set(qs.map(q=>JSON.stringify(q.params))).size>=70);
  for(let i=0;i<qs[0].parts.length;i++){
    const choices=qs.map(q=>q.parts[i].answer).filter(a=>a.kind==="choice");
    for(const n of new Set(choices.map(a=>a.options.length))) {
       assert.equal(new Set(choices.filter(a=>a.options.length===n).map(a=>a.correct)).size,n);
    }
  }
}
console.log("Wave 5 second pair: course and level scopes, either anchor in Practice, 20 distinct worksheet questions per eligible configuration, strict and related filtering, all reasoning modes and shuffled choices.");
