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
    for(const code of [g.syllabus[0],g.syllabus[1]]) {
      const attempts = L.state.attempts.length;
      assert.equal(L.luckyAvailable([code],opts),true,'single selected assessed tag has a manual pool');
      const match = L.next([code],opts);
      assert.equal(match.level,5);
      assert.equal(match.unit,code,'anchor is selected even for secondary-only scope');
      assert.ok(match.question.syllabus.includes(code));
      assert.equal(L.state.attempts.length,attempts,'serving or skipping does not mark mastery');
      const dice = L.pickLucky([code],{...opts,avoid:E.signature(match.question)});
      assert.equal(dice.unit,code);
      assert.notEqual(E.signature(dice.question),E.signature(match.question));
    }
    const narrowing = L.typesOf(g.syllabus[0]).find(t=>!existing.some(row=>row.type===t.id && row.syllabus.includes(g.syllabus[0])));
    if (narrowing && L.typesOf(g.syllabus[0]).length>1) {
      assert.equal(L.next([g.syllabus[0]],{...opts,types:{[g.syllabus[0]]:[narrowing.id]}}).kind,'none');
      assert.equal(L.luckyAvailable([g.syllabus[0]],{...opts,types:{[g.syllabus[0]]:[narrowing.id]}}),false);
    }
  }
  const untouched = scope.filter(code => !first.question.syllabus.includes(code));
  const snapshots = L.summary(untouched);
  const {mastery} = L.record(first,{correct:true});
  assert.ok(mastery.every(step => step.to === step.from && step.delta > 0),'a single stretch win counts without jumping a rank');
  assert.deepEqual(L.summary(untouched),snapshots,'unrelated subtopics are unchanged');
  assert.equal(L.state.attempts.at(-1).level,5,'Challenge still logs the attempt');
  assert.ok([3,4].includes(L.pickLucky(scope,{levels:[3,4]}).level));
}
console.log('Challenge stays at level 5 and in course, respects an active tag/type, and records stretch evidence.');


const DAY = 86400000;
for (const course of ['aa-sl', 'aa-hl', 'ai-sl', 'ai-hl']) {
  let now = 100;
  const backend = E.learner.memoryBackend();
  const opts = {course, catalogue, backend, now: () => now, config: {attemptCap: 1}};
  let l = E.learner.createLearner(opts);
  const challenge = E.generators({course, level:5});
  const g = challenge.find(g => g.syllabus.length > 1);
  assert.ok(g, course + ' needs a multi-topic fixture');
  const scope = g.syllabus;
  const codes = catalogue.statements[course].map(s => s.code);
  assert.equal(l.next(scope, {levels:[5]}).level, 5, 'manual always available');
  const fresh = l.next(scope, {levels:[5]});
  l.record(fresh, {correct:true});
  assert.ok(l.summary(scope).every(row => row.milestone < 5), 'early fixed attempts do not skip regular progress');

  const c = l.state.courses[course];
  function setReady(code, ready) {
    c.units[code] = {level:4, rung: ready ? 'exam' : 'generated', started:true, recent:[], lastSeen:0,
      nextReview: ready ? now + 30*DAY : null, reviewStage:0, refresh:null, realSeen:[], attempts:8, correct:7};
  }
  for (const code of scope) setReady(code, true);
  l.store.save(l.state);
  const saved = l.exportJSON();
  l = E.learner.createLearner(opts);
  assert.deepEqual(JSON.parse(l.exportJSON()), JSON.parse(saved), 'old save loads without rewriting any existing state');
  assert.ok(l.summary(scope).every(row => row.milestone === 5 && row.nextReview === now + 30*DAY));
  const other = codes.find(code => !scope.includes(code) && l.levelsOf(code).length);
  assert.ok(other);
  const first = l.next([...scope, other], {mixUnits:true});
  assert.equal(first.level, 5, 'a developing unrelated topic does not suppress a ready Challenge');
  assert.equal(first.reason,'synoptic');
  assert.ok(first.question.syllabus.every(code => scope.includes(code)));
  assert.notEqual(l.next([...scope, other], {mixUnits:true}).level, 5, 'skipping a Challenge does not immediately serve another');
  const dueCode = scope[0], savedDue = l.state.courses[course].units[dueCode].nextReview;
  l.state.courses[course].units[dueCode].nextReview = now;
  assert.equal(l.next(scope, {}).reason, 'review', 'due review keeps priority');
  l.state.courses[course].units[dueCode].nextReview = savedDue;
  const roster = l.state.courses[course].units;
  for (const code of scope) roster[code].rung = 'generated';
  assert.notEqual(l.next(scope, {}).level, 5, 'Adapt does not offer unready Challenge');
  for (const code of scope) roster[code].rung = 'exam';

  const pair = challenge.flatMap(a => challenge.filter(b => b.type !== a.type).flatMap(b =>
    a.syllabus.filter(code => b.syllabus.includes(code)).map(code => [a,b,code])))[0];
  assert.ok(pair, course + ' needs two forms with a shared topic for the persistence test');
  const [a,b,code] = pair;
  for (const k of new Set([...a.syllabus,...b.syllabus])) {
    roster[k] = {level:4, rung:'exam', started:true, recent:[], lastSeen:0,
      nextReview:now+30*DAY, reviewStage:1, refresh:null, realSeen:[], attempts:8, correct:7};
  }
  function answer(form, seed, reason='fixed', correct=true) {
    const question = E.make({course,generator:form.id,level:5,seed});
    l.record({course,unit:question.syllabus[0],level:5,reason,kind:'generated',question,request:question.request,type:question.type},{correct});
  }
answer(a,'first');
  assert.equal(l.summary([code])[0].milestone, 5);
  answer(a,'second');
  assert.equal(l.summary([code])[0].milestone, 5);
  const failed = l.next([code], {levels:[4]});
  assert.equal(failed.unit,code);
  l.record(failed,{correct:false});
  answer(a,'restart-1');
  l.record(l.next([code], {levels:[4]}),{correct:true});
  answer(a,'restart-2');
  assert.equal(l.summary([code])[0].milestone, 5, 'a miss resets the series');
  answer(a,'restart-3');
  assert.equal(l.summary([code])[0].milestone, 6, 'regular wins between Challenges do not break their streak');
  for (let i=0;i<5;i++) answer(a,'same-form-'+i);
  assert.equal(l.summary([code])[0].milestone, 6,'numeric variants do not establish the top milestone');
  answer(b,'distinct','synoptic');
  assert.equal(l.summary([code])[0].milestone, 7);
  assert.equal(roster[code].reviewStage,1);
  assert.equal(l.state.attempts.length,1, 'fixture uses a one-attempt cap');
  l = E.learner.createLearner(opts);
  assert.equal(l.summary([code])[0].milestone,7,'mastery survives reload after attempt history is pruned');
  const imported = E.learner.createLearner({...opts, backend:E.learner.memoryBackend()});
  imported.importJSON(l.exportJSON());
  assert.equal(E.learner.createLearner({...opts, store:imported.store}).summary([code])[0].milestone,7);
}
console.log('Weighted mastery: old saves retained, consecutive results, Challenge diversity, spacing of prompts, reload and import verified.');

const applyEvidence=(state, difficulty, correct, form) => E.learner.masteryEvidence(state,
  {difficulty, correct, form, challenge:difficulty===6});
const freshRank=(rank)=>({rank,score:0,wins:0,misses:0,forms:[]});
for(const rank of [2,3,4,5]){
  const snap=freshRank(rank);
  const winLow=applyEvidence(snap,rank-1,true), winSame=applyEvidence(snap,rank,true), winHigh=applyEvidence(snap,rank+1,true);
  const missLow=applyEvidence(snap,rank-1,false), missSame=applyEvidence(snap,rank,false), missHigh=applyEvidence(snap,rank+1,false);
  assert.ok(winLow.delta<winSame.delta && winSame.delta<winHigh.delta);
  assert.ok(missLow.delta<missSame.delta && missSame.delta<missHigh.delta);
  assert.ok([winLow,winSame,winHigh,missLow,missSame,missHigh].every(x=>x.state.rank===rank),'one result can never move a rank');
}
const low=freshRank(1);
const stretch=applyEvidence(applyEvidence(low,6,true,'a').state,6,true,'a').state;
assert.equal(stretch.rank,2,'two stretch successes make a bounded single-rank advance');
let repeats=freshRank(5);
for(let i=0;i<80;i++) repeats=applyEvidence(repeats,1,true).state;
assert.equal(repeats.rank,5,'easy practice cannot buy a promotion');
let top=freshRank(7);
top=applyEvidence(top,1,false).state;
assert.equal(top.rank,7);
assert.equal(applyEvidence(top,1,false).state.rank,6);
assert.equal(applyEvidence(applyEvidence(freshRank(4),6,false).state,6,false).state.rank,4,'a stretch is safe to try');
