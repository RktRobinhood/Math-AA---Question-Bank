import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadEngine } from './lib/practice-build.mjs';

const E = loadEngine();
const catalogue = JSON.parse(readFileSync(new URL('../assets/js/question-types.js', import.meta.url), 'utf8').match(/window.QB_TYPES = (.*);/s)[1].replace(/;\s*$/,''));
function learner(course) {
  const data = new Map(), backend = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  const L = E.learner.createLearner({ course, catalogue, backend, now: () => 1 });
  L.state.salt = 'lucky-regression';
  return { L, data };
}
const scope = ['1.1','1.2','1.3'];
for (const course of ['aa-sl','aa-hl','ai-sl','ai-hl']) {
  const { L, data } = learner(course);
  assert.equal(L.luckyAvailable([], { levels: [1,2] }), false);
  assert.equal(L.luckyAvailable(['not-a-code'], { levels: [1,2] }), false);
  assert.equal(L.luckyAvailable(scope, { levels: [0] }), false);
  const fixed = { levels: [1,2], mixUnits: true };
  const before = JSON.stringify(L.summary(scope));
  assert.ok(L.luckyAvailable(scope, fixed));
  let it = L.next(scope, fixed), units = [it.unit];
  for (let i=0;i<2;i++) {
    const avoid = E.signature(it.question);
    it = L.pickLucky(scope, { ...fixed, avoid });
    assert.equal(it.kind,'generated');
    assert.equal(it.course,course);
    assert.equal(it.question.syllabus[0],it.unit);
    assert.ok(fixed.levels.includes(it.level));
    assert.notEqual(E.signature(it.question),avoid);
    units.push(it.unit);
  }
  assert.equal(new Set(units).size,scope.length,'next/roll/roll should share one mixed round');
  assert.equal(JSON.stringify(L.summary(scope)),before,'rolling does not change mastery, attempts or unit status');
  assert.equal(L.state.attempts.length,0);
  assert.equal(data.size,0,'rolling does not call save');
}
const { L, data } = learner('aa-sl');
const range = [3,4], code='3.2';
const goodType = L.typesOf(code).find(t=>t.levels.some(x=>range.includes(x))).id;
const rejected = L.typesOf(code).find(t=>t.levels.every(x=>!range.includes(x))).id;
const narrow = { levels: range, types: {[code]: [goodType]} };
assert.equal(L.luckyAvailable([code], {levels:range, types: {[code]: [rejected]}}),false);
assert.equal(L.pickLucky([code], {levels:range, types: {[code]: [rejected]}}).kind,'none');
const q = L.pickLucky([code],narrow);
assert.equal(q.type,goodType);
let item = L.next([code],{levels:[1,2]});
assert.ok(item.question);
const unit = L.state.courses['aa-sl'].units[code];
unit.level=4;unit.started=true;unit.rung='exam';unit.nextReview=1;
const before = JSON.stringify(L.summary([code]));
const eligible = L.pickLucky([code],{avoid:E.signature(item.question)});
assert.equal(eligible.level,4);
assert.equal(JSON.stringify(L.summary([code])),before,'dice at the exam rung leaves its due review intact');
assert.equal(data.size,0);
const status = L.summary([code])[0].status;
L.record(eligible,{correct:true});
assert.equal(L.summary([code])[0].status,status,'an optional answer does not replace or complete a mastery review');
assert.equal(L.state.attempts.length,1);
console.log('Practice dice: exact bands, course/subtopic/types, shared shuffle, stale/no-pool guard, fresh question and unchanged mastery until marking.');

// Opt-in Challenge uses only existing level-five generators. Unlike ordinary
// ranges it must not fall through to an adjacent level or to an exam paper.
for (const course of ['aa-sl', 'aa-hl', 'ai-sl', 'ai-hl']) {
  const { L } = learner(course);
  const scope = catalogue.statements[course].map(s => s.code);
  const opts = { levels: [5], mixUnits: true };
  const existing = E.generators({ course, level: 5 });
  console.log(course, existing.length, 'existing Challenge structures');
  assert.equal(L.luckyAvailable(scope, opts), existing.length > 0);
  const first = L.next(scope, opts);
  if (!existing.length) { assert.equal(first.kind,'none'); continue; }
  assert.equal(first.kind,'generated');
  assert.equal(first.level,5);
  assert.equal(first.reason,'fixed');
  assert.equal(first.course, course);
  assert.ok(first.question.syllabus.every(code=>scope.includes(code)));
  assert.equal(L.pickLucky(scope,{...opts,avoid:E.signature(first.question)}).level,5);
  assert.equal(L.next(['not-a-code'],opts).kind,'none');
  const g = existing.find(row=>row.syllabus.length>1);
  if (g) {
    if (!existing.some(row=>row.syllabus.length===1 && row.syllabus[0]===g.syllabus[0]))
      assert.equal(L.next([g.syllabus[0]],opts).kind,'none');
    const narrowing = L.typesOf(g.syllabus[0])[0];
    if (narrowing && L.typesOf(g.syllabus[0]).length>1)
      assert.equal(L.next(g.syllabus,{...opts,types:{[g.syllabus[0]]:[narrowing.id]}}).kind,'none');
  }
  const mastery = () => L.summary(scope).map(({code,level,status,nextReview})=>({code,level,status,nextReview}));
  const snapshots = mastery();
  L.record(first,{correct:true});
  assert.deepEqual(mastery(),snapshots,'Challenge leaves adaptive mastery unchanged');
  assert.equal(L.state.attempts.at(-1).level,5,'Challenge still logs the attempt');
  assert.ok([3,4].includes(L.pickLucky(scope,{levels:[3,4]}).level));
}
console.log('Challenge practice stays at level 5, in course and scope, and does not change mastery.');
