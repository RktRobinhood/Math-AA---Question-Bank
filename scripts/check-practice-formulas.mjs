import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { loadEngine } from './lib/practice-build.mjs';
const require = createRequire(import.meta.url);
const { forQuestion } = require('../assets/js/practice-formulas.js');
const katex = require('../assets/vendor/katex/katex.min.js');
const ids = opts => forQuestion(opts).map(([id]) => id);
const expectedGeometry = ['cosine-side','cosine-angle','sine','triangle-area','distance','midpoint'];
for (const course of ['aa-sl','aa-hl','ai-sl','ai-hl']) {
  const item = {kind:'generated'};
  const question = {course, calculator:false, level:3, paper:'P1',
    skills:['SL3.2.cosine-rule-angle','SL3.2.cosine-rule-angle','SL3.2.area-sine','SL3.2']};
  const test = {item, question, course};
  assert.deepEqual(ids(test), ['cosine-angle','triangle-area']);
  assert.deepEqual(ids({...test, question:{...question,calculator:true,paper:'P2'}}),ids(test));
  assert.deepEqual(ids({...test, item:{kind:'real'}}),[]);
  assert.deepEqual(ids({...test, tab:'worksheet'}),[]);
  assert.deepEqual(ids({...test, tab:'progress'}),[]);
  assert.deepEqual(ids({...test, course:'other'}),[]);
  const fixtures=['SL3.2.cosine-rule-side','SL3.2.cosine-rule-angle','SL3.2.sine-rule','SL3.2.area-sine','SL3.1.distance-3d','SL3.1.midpoint-3d'];
  assert.deepEqual(ids({...test,question:{...question,skills:fixtures}}),expectedGeometry);
  for(const [, ,tex,,source] of forQuestion({...test,question:{...question,skills:fixtures}})) {
    assert.match(katex.renderToString(tex,{throwOnError:true}), /katex/);
    assert.equal(source.family,course.slice(0,2));
    assert.equal(source.pdfPage,7);
  }
  assert.deepEqual(ids({...test,question:{...question,skills:['SL3.2.some-other-skill'],stem:'Cosine rule'}}),[]);
  assert.deepEqual(ids({...test,question:{...question,skills:['SL3.4.convert'],stem:'Arc length and sector area'}}),[]);
}
const engine = loadEngine();
const courseData = JSON.parse(readFileSync(new URL('../assets/js/question-types.js', import.meta.url), 'utf8').match(/window.QB_TYPES = (.*);/)[1]);
engine.useCatalogue(courseData);
const opts=q=>({item:{kind:'generated'},question:q,course:q.course});
const make=(course,generator,level,seed=1)=>engine.make({course,generator,level,seed});
const specs=q=>forQuestion(opts(q));
const all=new Map();
const expectIds=(q,expected)=>{
  const entries=specs(q);
  assert.deepEqual(entries.map(row=>row[0]),expected,q.generator+' '+q.course);
  for(const row of entries){
    all.set(row[0],row);
    assert.match(katex.renderToString(row[2],{throwOnError:true}),/katex/);
  }
  return entries;
};
for (const course of ['aa-sl','aa-hl','ai-sl','ai-hl']) {
  expectIds(make(course,'t3-sine-cosine-rule/angle-cosine-rule/words',2), ['cosine-angle']);
  const linked=expectIds(make(course,'t3-sine-cosine-rule/side-cosine-rule/equation',4),['cosine-side','triangle-area']);
  assert.deepEqual(linked.map(x=>x[4].section),['SL 3.2','SL 3.2']);
  expectIds(make(course,'t3-sine-cosine-rule/side-sine-rule/words',2),['sine']);
  expectIds(make(course,'t3-bearings-elevation/angle-from-bearing/words',2),[]);
  expectIds(make(course,'t3-bearings-elevation/two-leg-distance/words',4),['cosine-side','sine']);
  expectIds(make(course,'t3-distance-midpoint/distance-2d/equation',1),['distance-plane']);
  expectIds(make(course,'t3-distance-midpoint/distance-two-points/words',3),['midpoint','distance']);
}
for (const course of ['aa-sl', 'aa-hl']) {
  expectIds(make(course,'w4-t3-fraction-turn-to-degrees/result/words',0),[]);
  const sector=expectIds(make(course,'t3-arc-sector/sector-area/equation',3),['arc','sector']);
  assert.ok(sector.every(x=>x[3].includes('radians')&&x[4].section==='SL 3.4'));
}
for(const course of ['ai-sl','ai-hl']){
  const sector=expectIds(make(course,'t3-ai-sector-degrees/area-and-perimeter/diagram',2),['sector-degrees','arc-degrees']);
  assert.ok(sector.every(x=>x[2].includes('{360}')&&x[3].includes('degrees')&&x[4].pdfPage===7));
}
// Check the real registered exercises for every course that offers each one.
const seqTasks = new Map([
 ['t1-arithmetic-sequence/two-omitted-records-with-gap/words',['arith-sum','arith-term']],
 ['t1-arithmetic-sequence/n-from-term/equation',['arith-term','arith-sum']],
 ['t1-arithmetic-sequence/d-from-two-terms/equation',['arith-term','arith-sum']],
 ['t1-arithmetic-in-context/first-total-past/words',['arith-term','arith-sum']],
 ['t1-arithmetic-sequence/n-from-sum/notation',['arith-sum','arith-term']],
 ['t1-scale-alternating-geometric/negative-ratio-from-odd-gap/equation',['geo-term','geo-sum']],
 ['t1-sequence-proof/term-from-sum/equation',[]],
]);
const sequenceFixtures = new Set();
for (const course of ['aa-sl','aa-hl','ai-sl','ai-hl']) {
 for (const g of engine.generators({course})) {
  if (!seqTasks.has(g.id)) continue;
  sequenceFixtures.add(g.id);
  for (const level of g.levels) for (const seed of [1,15,51]) {
   const q=make(course,g.id,level,seed);
   assert.ok(q, g.id+' '+course);
   expectIds(q,seqTasks.get(g.id));
  }
 }
}
assert.equal(sequenceFixtures.size,seqTasks.size);
const rightTriangleTasks = new Map([
 ['t3-ambiguous-case/triangle-count-threshold/words',['right-sine','sine']],
 ['t3-3d-angle/cuboid-diagonal-base/words',['pythagoras','right-tangent']],
 ['t3-ext-rung-drone-lines-of-sight/connect-bearing-elevation-and-space-angle/words',['right-tangent','pythagoras','distance','cosine-angle']],
]);
const seenRightTriangle=new Set();
for(const course of ['aa-sl','aa-hl','ai-sl','ai-hl']){
 for(const g of engine.generators({course})){
  if(!rightTriangleTasks.has(g.id))continue;
  seenRightTriangle.add(g.id);
  for(const seed of [1,9,47])for(const level of g.levels){
   const q=make(course,g.id,level,seed);
   const entries=expectIds(q,rightTriangleTasks.get(g.id));
   assert.deepEqual(entries[0][4],{supplement:true});
   assert.deepEqual(specs({...q,parts:[],stem:'Nothing to inspect'}),entries);
  }
 }
}
assert.equal(seenRightTriangle.size,rightTriangleTasks.size);
const radians=expectIds(make('ai-hl','t3-ai-radian-measure/arc-sector/diagram',2),['arc','sector']);
assert.ok(radians.every(x=>!x[2].includes('{360}')&&x[3].includes('radians')&&x[4].section==='AHL 3.7'&&x[4].pdfPage===8));
const variantKinds=new Set();
for(let seed=1;seed<=25;seed++){
  const q=make('ai-hl','t5-ai-derivative-rules/product-quotient/equation',3,seed);
  const id=['lnx','xover'].includes(q.params.fam)?'quotient':'product';
  variantKinds.add(id);
  expectIds(q,[id]);
}
assert.equal(variantKinds.size,2);
const changed=make('aa-sl','t3-sine-cosine-rule/side-cosine-rule/equation',4,19);
assert.deepEqual(specs(changed),specs({...changed,parts:[{prompt:'Quadratic',answer:'do not copy',working:['do not copy']}]}));
for(const course of ['aa-sl','aa-hl','ai-sl','ai-hl']){
 const source=specs({course,skills:['SL4.8.binomial-in-context']})[0][4];
 assert.deepEqual(source,{supplement:true},'The PMF is a useful reference but is not printed as an equation in the booklet.');
}
assert.doesNotMatch(readFileSync(new URL('../index.html',import.meta.url),'utf8'),/practice-formulas\.js/);
assert.doesNotMatch(readFileSync(new URL('../assets/css/practice-formulas.css',import.meta.url),'utf8'),/overflow(?:-[xy])?:\s*auto/);
console.log('Practice references: task ordering, both AI units, booklet provenance, multi-part and structural cases, no answer inference or formula scrollbar.');
