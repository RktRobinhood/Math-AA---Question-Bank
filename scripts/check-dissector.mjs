// Checks the Question Dissector's rules (assets/js/dissector-core.js) against the built data bundle.
// Run by `npm run check`. See docs/question-dissector.md and ADR-0007.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
globalThis.window = {};
require('../assets/js/data.js');
const DATA = globalThis.window.AASL_DATA;
const RAW = JSON.parse(readFileSync(new URL('../data/dissector-first-marks.json', import.meta.url), 'utf8'));
const FIRST = Object.fromEntries(Object.entries(RAW).map(([id, parts]) => [id, Object.fromEntries(Object.entries(parts).map(([l, e]) => [l, [e.first, e.rules, e.or || []]]))]));
const D = require('../assets/js/dissector-core.js');
const F = require('../assets/js/practice-formulas.js');

let steps = 0;
for (const course of ['aa-sl', 'aa-hl', 'ai-sl', 'ai-hl']) {
  const ctx = D.prepare(DATA, course, FIRST);
  const all = new Set(ctx.statements.map(s => s.code));
  assert.ok(ctx.questions.length > 300, `${course}: questions`);
  for (const depth of [1, 2, 3, 4]) {
    const pool = D.eligible(ctx, all, depth);
    assert.ok(pool.length > 50, `${course} depth ${depth}: a usable pool (${pool.length})`);
    const rand = D.rng(depth * 7 + 1);
    for (const q of pool) {
      const plan = D.plan(q, depth);
      // Quick-fire asks once; a dissection covers every part, in printed order, from the first.
      // Every depth drills down from the topic: quick-fire stays on the opening part.
      assert.equal(plan[0].kind, 'topic', `${q.id}: the drill-down starts with the topic`);
      assert.equal(plan.filter(s => s.kind === 'topic').length, 1, `${q.id}: the topic is asked once`);
      if (depth <= 2) assert.deepEqual(plan.map(s => [s.part, s.kind]), depth === 1 ? [[0, 'topic']] : [[0, 'topic'], [0, 'statement']], `${q.id}: quick-fire drill-down`);
      else {
        for (const p of q.parts) {
          const mine = plan.filter(s => s.part === p.index).map(s => s.kind).filter(k => k !== 'topic');
          // A part with a start-point is asked its rule and why it fits, not its skill: the two name
          // each other, so whichever came second would have been given away.
          const want = [...(mine[0] === 'statement' ? ['statement'] : []), ...(depth === 4 && D.startable(p) ? ['rule', 'match'] : ['skill'])];
          assert.deepEqual(mine, want, `${q.id} ${p.label}: statement, then the skill or the start-point`);
        }
        const asked = plan.filter(s => s.kind === 'statement').map(s => q.parts[s.part].statements.map(x => x.id).sort().join('|'));
        assert.equal(new Set(asked).size, asked.length, `${q.id}: a statement set is asked once`);
        assert.equal(new Set(q.parts.map(p => p.statements.map(x => x.id).sort().join('|'))).size, asked.length, `${q.id}: every new statement set is asked`);
      }
      // Starting further in drops exactly the earlier steps, and never empties the question.
      for (const from of [2, 3]) {
        const cut = D.plan(q, depth, { from }), drop = from === 2 || depth < 3 ? ['topic'] : ['topic', 'statement'];
        if (depth === 1) assert.deepEqual(cut, plan, `${q.id}: depth 1 cannot skip its only step`);
        else assert.deepEqual(cut, plan.filter(s => !(from > depth ? ['topic'] : drop).includes(s.kind)), `${q.id}: start at ${from}`);
        assert.ok(cut.length, `${q.id}: something is always asked`);
      }
      if (depth > 2) assert.deepEqual([...new Set(plan.map(s => s.part))], q.parts.map(p => p.index), `${q.id}: every part in order`);
      for (const spec of plan) {
        const part = q.parts[spec.part];
        const step = D.build(ctx, q, spec, all, rand, null);
        steps++;
        const ids = step.options.map(o => o.id);
        assert.equal(new Set(ids).size, ids.length, `${q.id} ${spec.kind}: distinct options`);
        assert.ok(ids.length >= 2, `${q.id} ${spec.kind}: a real choice`);
        assert.ok(step.correct.length && step.correct.every(id => ids.includes(id)), `${q.id} ${spec.kind}: the answer is offered`);
        const wrong = ids.filter(id => !step.correct.includes(id));
        assert.ok(wrong.length, `${q.id} ${spec.kind}: at least one wrong option`);
        // No tag the part carries is ever a wrong option.
        const carried = new Set([...part.topics, ...part.statements.map(s => s.id), ...part.skills.map(s => s.id), ...part.start]);
        // A topic id and a start-point id can share a name with nothing else; compare within the step's own kind.
        const carriedHere = spec.kind === 'topic' ? new Set(part.topics) : spec.kind === 'statement' ? new Set(part.statements.map(s => s.id)) : carried;
        if (spec.kind !== 'match') assert.ok(wrong.every(id => !carriedHere.has(id)), `${q.id} ${spec.kind}: a carried tag was offered as wrong`);
        assert.equal(step.multi, false, `${q.id} ${spec.kind}: every step is one quick choice`);
        // Rapid fire: three options at most (topics: the learned topics), a short prompt, short reasons.
        if (spec.kind !== 'topic') assert.ok(step.options.length <= 3, `${q.id} ${spec.kind}: at most three options`);
        assert.ok(step.prompt.length <= 60, `${q.id} ${spec.kind}: the prompt is short`);
        if (spec.kind === 'match' || spec.kind === 'statement') assert.ok(step.options.every(o => o.label.length <= 48), `${q.id} ${spec.kind}: options read at a glance`);
        // Student wording: a statement is offered by its short classroom title, never a cut-off syllabus
        // title, and the syllabus title is kept to show with the answer. A skill is one short line.
        if (spec.kind === 'statement') for (const o of step.options) {
          const st = ctx.byId.get(o.id);
          assert.equal(o.label, st.plain, `${q.id}: ${o.code} is offered in student wording`);
          assert.equal(o.full, st.title, `${q.id}: ${o.code} keeps its syllabus title`);
          assert.ok(!o.label.includes('…'), `${q.id}: ${o.code} is not cut off`);
        }
        if (spec.kind === 'skill') {
          assert.ok(step.options.every(o => o.label.length <= 44), `${q.id}: skills read at a glance`);
          assert.equal(new Set(step.options.map(o => o.label)).size, step.options.length, `${q.id}: no two skills read the same`);
        }
        assert.ok(D.mark(step, step.multi ? step.correct : [step.correct[0]]), `${q.id} ${spec.kind}: the answer is accepted`);
        for (const id of wrong) assert.ok(!D.mark(step, [id]), `${q.id} ${spec.kind}: a wrong option was accepted`);
        if (step.multi) {
          assert.ok(!D.mark(step, step.correct.slice(1)), `${q.id}: part of the skills is not all of them`);
          assert.ok(!D.mark(step, [...step.correct, wrong[0]]), `${q.id}: an extra skill is not accepted`);
        }
        assert.ok(!D.mark(step, []), `${q.id} ${spec.kind}: no answer is not right`);
      }
    }
  }
}

// What has been learned: only questions wholly inside it, and wrong options only from it.
{
  const ctx = D.prepare(DATA, 'aa-sl', FIRST);
  const learned = new Set(ctx.statements.filter(s => ['1', '2'].includes(String(s.topic))).map(s => s.code));
  const pool = D.eligible(ctx, learned, 3);
  assert.equal(pool.length, 115, 'AA SL topics 1–2: questions wholly inside');
  const rand = D.rng(11);
  for (const q of pool) {
    assert.ok(q.parts.every(p => p.statements.every(s => learned.has(s.code))), `${q.id}: a part is outside what was learned`);
    for (const spec of D.plan(q, 3, { ctx, learned }).filter(s => s.kind === 'skill')) {
      for (const o of D.build(ctx, q, spec, learned, rand).options) assert.ok(learned.has(ctx.skillHome.get(o.id).code), `${q.id}: an option from outside what was learned`);
    }
  }
  for (const q of D.eligible(ctx, learned, 2)) {
    for (const o of D.build(ctx, q, D.plan(q, 2)[1], learned, rand).options) assert.ok(learned.has(o.code), `${q.id}: a statement from outside what was learned`);
  }
  for (const q of D.eligible(ctx, learned, 1).slice(0, 20)) assert.equal(D.build(ctx, q, D.plan(q, 1)[0], learned, rand).options.length, 2, 'only learned topics are offered');
  // Must not work.
  assert.equal(D.eligible(ctx, new Set(), 3).length, 0, 'nothing learned, nothing served');
  const one = new Set(ctx.statements.filter(s => String(s.topic) === '3').map(s => s.code));
  assert.equal(D.eligible(ctx, one, 1).length, 0, 'one topic learned: recognising the topic is not a question');
  assert.ok(D.emptyReason(ctx, one, 1).includes('two topics'));
  // With one topic learned there is nothing to tell the topic apart from, so a dissection skips that step.
  const q3 = D.eligible(ctx, one, 3)[0];
  assert.ok(D.plan(q3, 3, { ctx, learned: one }).every(s => s.kind !== 'topic'), 'one topic learned: no topic step');
  assert.equal(D.plan(q3, 3, { ctx, learned: new Set(ctx.statements.map(s => s.code)) })[0].kind, 'topic');
  const noStart = new Set(ctx.statements.filter(s => String(s.topic) === '4').map(s => s.code));
  assert.equal(D.eligible(ctx, noStart, 4).length, 0, 'no start-point data, no depth 4 question');
}

// A question shared by SL and HL is read in the HL course's own statements.
{
  const hl = D.prepare(DATA, 'aa-hl', FIRST);
  const shared = hl.questions.find(q => q.id.startsWith('aa-sl-'));
  assert.ok(shared, 'AA HL serves shared SL questions');
  assert.ok(shared.parts.every(p => p.statements.every(s => hl.statements.includes(s))));
}

// Start-points: every rule has a formula to show and a condition that quotes no question.
for (const [id, rule] of Object.entries(D.START)) {
  assert.ok(rule.tex || F.formulas[rule.formula], `${id}: a formula`);
  assert.ok(rule.needs && !/\d/.test(rule.needs) && rule.why && !/\d/.test(rule.why), `${id}: the condition must not contain a value`);
  assert.ok(/^attempt to use /.test(rule.credit) && !/\d/.test(rule.credit), `${id}: the method-mark wording must be the general one`);
  assert.ok(Object.values(D.START).filter(r => r.group === rule.group).length >= 3, `${id}: a group of at least three`);
}
for (const [skill, id] of Object.entries(D.SKILL_START)) assert.ok(D.START[id], `${skill}: unknown start-point`);
const known = new Set(DATA.courses.flatMap(c => c.statements.flatMap(s => (s.subtags || []).map(t => t.id))));
for (const skill of Object.keys(D.SKILL_START)) assert.ok(known.has(skill), `${skill}: not a skill in any syllabus`);

// Calculator Skills step: only in a dissection, only where a calculator is allowed, and only naming
// lessons the library itself links to the part's statement.
{
  const dir = new URL('../', import.meta.url);
  const w = globalThis.window = globalThis;
  w.location = w.location || { search: '' };
  for (const file of ['calculator-skills/guide-links.js', 'calculator-skills/lessons-data.js', 'calculator-skills/handheld-catalog-routes.js',
    'calculator-skills/guide-launch-scope.js', 'calculator-skills/guide-course-scope.js', 'explainers/syllabus-index.js',
    'calculator-skills/guide-syllabus-scope.js', 'calculator-skills/guide-model.js']) (0, eval)(readFileSync(new URL(file, dir), 'utf8'));
  let asked = 0;
  for (const course of ['aa-sl', 'aa-hl', 'ai-sl', 'ai-hl']) {
    const ctx = D.prepare(DATA, course, FIRST);
    ctx.lessons = D.lessons(w.CalculatorGuideModel.courseRows(course));
    assert.ok(ctx.lessons.length >= 20, `${course}: Calculator Skills lessons (${ctx.lessons.length})`);
    for (const l of ctx.lessons) assert.ok(existsSync(new URL('calculator-skills/' + l.id, dir)), `${course}: ${l.id} is a lesson page`);
    const all = new Set(ctx.statements.map(s => s.code));
    const rand = D.rng(9);
    for (const q of ctx.questions) {
      for (const depth of [1, 2]) assert.ok(D.plan(q, depth, { ctx, allowed: true }).every(s => s.kind !== 'calc'), `${q.id}: quick-fire never asks about the calculator`);
      assert.ok(D.plan(q, 3, { ctx, allowed: false }).every(s => s.kind !== 'calc'), `${q.id}: no calculator, no Calculator Skills step`);
      assert.deepEqual(D.plan(q, 3), D.plan(q, 3, { ctx, allowed: false }));
      const plan = D.plan(q, 3, { ctx, allowed: true });
      const sets = plan.filter(s => s.kind === 'calc').map(s => D.lessonsFor(ctx, q.parts[s.part]).map(l => l.id).sort().join('|'));
      assert.equal(new Set(sets).size, sets.length, `${q.id}: the same lessons are asked about once`);
      for (const spec of plan.filter(s => s.kind === 'calc')) {
        const part = q.parts[spec.part], step = D.build(ctx, q, spec, all, rand, null);
        asked++;
        const mine = new Set(D.lessonsFor(ctx, part).map(l => l.id));
        assert.equal(step.correct.length, 1);
        assert.ok(mine.has(step.correct[0]) && step.options.some(o => o.id === step.correct[0]), `${q.id}: the lesson offered belongs to the part's statement`);
        const wrong = step.options.filter(o => o.id !== step.correct[0]);
        assert.ok(wrong.length >= 2 && wrong.every(o => !mine.has(o.id)), `${q.id}: a lesson for this statement was offered as wrong`);
        assert.ok(D.mark(step, step.correct) && wrong.every(o => !D.mark(step, [o.id])));
      }
    }
  }
  console.log(`Question Dissector: ${asked} Calculator Skills steps checked.`);
}

// The markscheme readings: every entry names a real part, in words only, with known rules.
{
  const byId = new Map(DATA.questions.map(q => [q.id, q]));
  let n = 0;
  for (const [id, parts] of Object.entries(RAW)) {
    const q = byId.get(id);
    assert.ok(q, `${id}: a reading for a question that is not in the archive`);
    for (const [label, e] of Object.entries(parts)) {
      n++;
      assert.ok(q.parts.some(p => (p.label || '') === label), `${id} (${label}): no such part`);
      for (const text of [e.first, ...(e.or || [])]) assert.ok(text && !/\d/.test(text) && text.length <= 90, `${id} (${label}): words only, short: ${text}`);
      for (const r of [...e.rules, ...e.used]) assert.ok(D.START[r], `${id} (${label}): unknown rule ${r}`);
    }
  }
  // Where a markscheme was read, it decides the start-point; the skill tags no longer do.
  const ctx = D.prepare(DATA, 'aa-sl', FIRST), plain = D.prepare(DATA, 'aa-sl');
  const read = ctx.questions.flatMap(q => q.parts).filter(p => p.first);
  assert.ok(read.length > 100, `aa-sl parts with a reading (${read.length})`);
  assert.ok(plain.questions.flatMap(q => q.parts).filter(p => p.start.length).length >= read.length);
  for (const q of ctx.questions) for (const p of q.parts) if (p.first) assert.deepEqual(p.start, RAW[q.id][p.label || ''].rules.filter(r => D.START[r]));
  console.log(`Question Dissector: ${n} markscheme readings checked.`);
}

// What points to a skill: skills under one statement are told apart by the question, not the tag.
{
  const ctx = D.prepare(DATA, 'aa-sl', FIRST);
  assert.equal(ctx.skillHome.get('SL4.6.tree'), ctx.skillHome.get('SL4.6.venn'), 'tree and Venn share a syllabus statement');
  assert.ok(D.clue('SL4.6.tree') && D.clue('SL4.6.venn') && D.clue('SL4.6.tree') !== D.clue('SL4.6.venn'), 'tree and Venn have different clues');
  assert.equal(D.clue('SL3.2.cosine-rule-side'), D.START['cosine-side'].why, 'a skill with a start-point uses the rule\'s condition');
  for (const id of known) { const c = D.clue(id); if (c) assert.ok(!/\d/.test(c), `${id}: a clue holds no value`); }
  // Recognition credit goes only to what an answer showed, never to a tag that was not asked about.
  const rand = D.rng(3), all = new Set(ctx.statements.map(s => s.code));
  let two = 0;
  for (const q of ctx.questions) for (const p of q.parts) {
    for (const kind of ['statement', 'skill', ...(D.startable(p) ? ['rule'] : [])]) {
      const step = D.build(ctx, q, { part: p.index, kind }, all, rand), got = D.shown(ctx, p, step);
      assert.ok(got.every(st => p.statements.includes(st)), `${q.id} ${p.label} ${kind}: credit stays inside the part's statements`);
      if (kind !== 'rule') assert.ok(got.length <= 1, `${q.id} ${p.label} ${kind}: one choice shows one statement`);
      if (kind === 'statement') assert.deepEqual(got.map(st => st.id), step.correct);
      if (kind === 'skill') assert.deepEqual(got, [ctx.skillHome.get(step.correct[0])].filter(st => p.statements.includes(st)));
      if (p.statements.length > 1 && kind !== 'rule') two++;
    }
    for (const kind of ['signal', 'plan', 'topic']) assert.deepEqual(D.shown(ctx, p, { kind, correct: ['x'] }), [], `${kind}: shows no statement by itself`);
  }
  assert.ok(two > 50, `parts with two statements checked (${two})`);
  // A reading is attributed to the markscheme only once a teacher has checked it.
  assert.ok(ctx.questions.flatMap(q => q.parts).filter(p => p.first).every(p => p.first.reviewed === false), 'no reading is marked reviewed yet');
  const [qid, parts] = Object.entries(FIRST).find(([id]) => ctx.questions.some(q => q.id === id)), label = Object.keys(parts)[0];
  const checked = D.prepare(DATA, 'aa-sl', { ...FIRST, [qid]: { ...parts, [label]: [...parts[label].slice(0, 3), 1] } });
  assert.equal(checked.questions.find(q => q.id === qid).parts.find(p => (p.label || '') === label).first.reviewed, true, 'a checked reading is marked reviewed');
  const page = readFileSync(new URL('../assets/js/dissector.js', import.meta.url), 'utf8');
  assert.ok(/part\.first\.reviewed \? 'This markscheme credits first: ' : 'One way to start: '/.test(page), 'the page attributes only a reviewed reading to the markscheme');
}

// ADR-0007: the page has no markscheme, calculator, Scratchpad, lesson or formula panel.
for (const file of ['dissect.html', 'assets/js/dissector.js', 'assets/js/dissector-core.js', 'assets/js/dissector-routes.js']) {
  const src = readFileSync(new URL('../' + file, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  for (const banned of ['markschemeImages', 'practice-calculator', 'QBPracticeCalculator', 'forQuestion', '.mount('])
    assert.ok(!src.includes(banned), `${file} must not use ${banned}`);
  // The Practice save is touched in one way only: capped recognition credit. No attempt, answer or reset.
  for (const banned of ['.record(', '.importJSON(', '.reset(', '.resetCourse(', 'qb_practice_v1']) assert.ok(!src.includes(banned), `${file} must not use ${banned}`);
  // A generated exercise is shown as asked: its solution and its answer are never read.
  assert.ok(!/\.(working|answer)\b/.test(src), `${file} must not read a worked solution or an answer`);
}

// Generated exercises from Practice: a second source, tagged per exercise and dissected as one piece.
{
  const dir = new URL('../assets/js/', import.meta.url);
  const load = file => (0, eval)(readFileSync(new URL(file, dir), 'utf8'));
  const window = globalThis.window = globalThis;
  for (const file of ['question-types.js', 'engine/engine.js', 'engine/graph.js']) load(file);
  for (const file of readdirSync(new URL('engine/generators/', dir)).filter(f => f.endsWith('.js')).sort()) load('engine/generators/' + file);
  load('engine/learner.js');
  const E = window.QBEngine;
  // Recognition credit: it reaches rank 3 and stops, and never looks like an attempt.
  {
    const L = E.learner, lr = L.createLearner({ course: 'aa-sl', catalogue: window.QB_TYPES, backend: L.memoryBackend() });
    assert.equal(lr.recognise('99.9'), null, 'a code the course does not have earns nothing');
    assert.equal(lr.recognised('3.2'), false, 'a fresh subtopic still gets the easy steps');
    let last, n = 0;
    while (!(last = lr.recognise('3.2')).capped && n < 50) n++;
    assert.equal(last.to, L.CONFIG.recogniseCap, 'recognition stops at the cap');
    assert.ok(n >= 4, `one recognised part is not enough to rise (${n + 1})`);
    assert.equal(lr.recognised('3.2'), true);
    const before = JSON.stringify(lr.state.courses['aa-sl'].units['3.2']);
    for (let i = 0; i < 20; i++) assert.equal(lr.recognise('3.2').to, L.CONFIG.recogniseCap, 'recognition never passes the cap');
    assert.equal(JSON.stringify(lr.state.courses['aa-sl'].units['3.2']), before, 'at the cap recognition changes nothing');
    const u = lr.state.courses['aa-sl'].units['3.2'];
    assert.equal(u.attempts, 0); assert.equal(u.started, false); assert.equal(lr.state.attempts.length, 0, 'recognition is not an attempt');
    assert.equal(lr.summary(['3.2'])[0].level, 3, 'Practice then serves the subtopic at level 3');
    // A subtopic already past the cap in Practice is left alone.
    lr.state.courses['aa-sl'].units['1.2'] = Object.assign({}, u, { mastery: { rank: 5, score: 40, wins: 1, misses: 0, forms: [] } });
    assert.equal(lr.recognise('1.2').to, 5); assert.equal(lr.state.courses['aa-sl'].units['1.2'].mastery.score, 40, 'a higher rank is untouched');
    // Known statements lose the easy steps, and quick-fire does not serve them.
    const ctx = D.prepare(DATA, 'aa-sl', FIRST), all = new Set(ctx.statements.map(s => s.code));
    const known = new Set(ctx.statements.filter(s => lr.recognised(s.code)).map(s => s.id));
    assert.equal(known.size, 2);
    const q = ctx.questions.find(x => x.parts.length > 1 && x.parts.every(p => p.statements.every(st => st.code === '3.2')));
    assert.ok(q, 'a question wholly on 3.2');
    assert.deepEqual([...new Set(D.plan(q, 3, { ctx, learned: all, known }).map(x => x.kind))], ['skill'], 'only the skill is asked once the statement is known');
    assert.ok(D.plan(q, 3, { ctx, learned: all }).some(x => x.kind === 'topic'), 'without the credit the topic is asked');
    for (const depth of [1, 2]) {
      assert.ok(D.eligible(ctx, all, depth, 'real', known).every(x => !x.parts[0].statements.every(st => known.has(st.id))), 'quick-fire leaves known openings out');
      assert.ok(D.eligible(ctx, all, depth, 'real', known).length < D.eligible(ctx, all, depth, 'real').length);
    }
    const only = new Set(['3.2', '1.2']);
    assert.match(D.emptyReason(ctx, only, 2, 'real', known), /already recognise/, 'an emptied quick-fire pool says why');
  }
  // The walk-through: clue, then first move. One decision per part, and never a syllabus label.
  {
    const ctx = D.prepare(DATA, 'aa-sl', FIRST), all = new Set(ctx.statements.map(s => s.code));
    const everything = new Set(ctx.statements.map(s => s.id));
    let rules = 0;
    for (const q of D.eligible(ctx, all, 5, 'real')) {
      // Signal and plan steps are added around the one step per part; they are checked further down.
      const reviewed = s => s.kind === 'exam-decision' || (s.kind === 'signal' && D.build(ctx, q, s, all, D.rng(9)).reviewed);
      const core = list => list.filter(s => reviewed(s) || (s.kind !== 'signal' && s.kind !== 'plan'));
      const walk = D.plan(q, 5, { ctx, learned: all });
      assert.ok(walk.findIndex(s => s.kind === 'plan') !== 0 && walk.filter(s => s.kind === 'plan').every(s => D.isBig(q.parts[s.part])), `${q.id}: the walk-through asks only big parts for the plan`);
      const fresh = core(walk), known = core(D.plan(q, 5, { ctx, learned: all, known: everything }));
      assert.deepEqual(fresh.map(s => s.part), q.parts.map(p => p.index), `${q.id}: one step per part, in order`);
      assert.ok(walk.every(s => s.kind !== 'topic' && s.kind !== 'statement' && s.kind !== 'match'), `${q.id}: the walk-through never asks for a topic or a syllabus statement`);
      assert.deepEqual(fresh.map(s => s.kind), q.parts.map(p => fresh.find(s => s.part === p.index && reviewed(s))?.kind || (D.startable(p) ? 'rule' : 'skill')), `${q.id}: the first move of each part`);
      assert.deepEqual(known, fresh, `${q.id}: the walk-through is the same whatever the Practice rank`);
      // The clue comes before the move: what a part's wording says is asked before its decision.
      for (const p of q.parts) {
        if (fresh.some(s => s.part === p.index && reviewed(s))) continue;
        const mine = walk.filter(s => s.part === p.index).map(s => s.kind), at = mine.findIndex(k => k === 'rule' || k === 'skill');
        assert.ok(mine.lastIndexOf('signal') < at, `${q.id} ${p.label}: the clue is asked before the first move`);
        assert.ok(!mine.includes('plan') || mine.indexOf('plan') > at, `${q.id} ${p.label}: the plan comes after the first move, so it cannot give it away`);
      }
      rules += known.filter(s => s.kind === 'rule').length;
      for (const spec of known) { const step = D.build(ctx, q, spec, all, D.rng(5)); assert.ok(step.options.length >= 2 && step.options.length <= 3); }
    }
    assert.ok(rules > 80, `walk-through rule steps (${rules})`);
  }
  // Focus options ask one kind of step only.
  {
    const ctx = D.prepare(DATA, 'aa-sl', FIRST), all = new Set(ctx.statements.map(s => s.code));
    for (const d of D.DEPTHS.filter(x => x.only)) {
      const pool = D.eligible(ctx, all, d.id, 'real');
      assert.ok(pool.length >= 10, `${d.name}: questions to ask (${pool.length})`);
      for (const q of pool) {
        const plan = D.plan(q, d.id, { ctx, learned: all });
        assert.ok(plan.length, `${q.id} ${d.name}: something is asked`);
        assert.ok(plan.every(s => d.only === 'rule' ? s.kind === 'rule' || s.kind === 'match' : s.kind === d.only), `${q.id} ${d.name}: only that kind`);
        if (d.group) for (const s of plan) assert.equal(D.START[q.parts[s.part].start[0]].group, d.group, `${q.id}: only the ${d.group} group`);
        for (const spec of plan) assert.ok(D.build(ctx, q, spec, all, D.rng(7)).options.length >= 2);
      }
    }
    assert.equal(D.eligible(ctx, new Set(), 8, 'real').length, 0, 'nothing ticked, nothing served');
  }
  let made = 0;
  for (const course of ['aa-sl', 'aa-hl', 'ai-sl', 'ai-hl']) {
    const ctx = D.prepare(DATA, course, FIRST);
    ctx.generated = D.generated(ctx, E.generators({ course }));
    const all = new Set(ctx.statements.map(s => s.code));
    assert.ok(ctx.generated.length > 100, `${course}: generated exercises (${ctx.generated.length})`);
    assert.equal(D.eligible(ctx, all, 3, 'real').length, ctx.questions.length, `${course}: exam questions only when asked`);
    assert.ok(D.eligible(ctx, all, 3, 'generated').every(q => q.origin === 'generated'), `${course}: generated only when asked`);
    assert.equal(D.eligible(ctx, all, 3, 'both').length, ctx.questions.length + ctx.generated.length);
    assert.ok(ctx.questions.every(q => q.origin === 'real'), 'an exam question never loses its origin');
    const rand = D.rng(5);
    for (const g of ctx.generated) {
      assert.equal(g.parts.length, 1, `${g.id}: dissected as one piece`);
      assert.ok(g.parts[0].skills.every(s => s.name) && g.parts[0].skills.length <= 3, `${g.id}: named skills`);
      const q = E.make({ generator: g.generator, course, level: g.levels[0], seed: 3 });
      made++;
      assert.notEqual(q.format, 'mcq', `${g.id}: multiple choice is left out`);
      assert.deepEqual([...new Set(q.skills)].sort(), g.parts[0].skills.map(s => s.id).sort(), `${g.id}: the exercise carries its generator's skills`);
      assert.deepEqual([...new Set(q.syllabus)].sort(), g.parts[0].statements.map(s => s.code).sort(), `${g.id}: the exercise carries its generator's statements`);
      for (const depth of [1, 2, 3, 4]) {
        if (!D.eligible(ctx, all, depth, 'generated').includes(g)) continue;
        for (const spec of D.plan(g, depth)) {
          const step = D.build(ctx, g, spec, all, rand, null);
          const ids = step.options.map(o => o.id);
          assert.ok(step.correct.every(id => ids.includes(id)) && ids.length > step.correct.length, `${g.id} ${spec.kind}: a real choice`);
          assert.ok(!/question/.test(step.prompt), `${g.id}: never called a question`);
        }
      }
    }
  }
  // Reading routes: authored decisions (Notice, Choose, Check) for some generators, used by the
  // walk-through in place of the one skill step. Every line must hold for every exercise the
  // generator can make, so it carries no value, and the wording it leans on must be printed.
  {
    const ROUTES = require('../assets/js/dissector-routes.js');
    const ORDER = ['notice', 'choose', 'check'];
    const served = new Set();
    let decisions = 0, exercises = 0;
    for (const [id, route] of Object.entries(ROUTES)) {
      assert.ok(route.area && route.idea && Array.isArray(route.contrast), `${id}: an area, an idea and a contrast list`);
      assert.ok(route.decisions.length >= 2 && route.decisions.length <= 3, `${id}: two or three decisions`);
      assert.equal(route.decisions[0].stage, 'notice', `${id}: starts by noticing`);
      const at = route.decisions.map(x => ORDER.indexOf(x.stage));
      assert.ok(at.every((n, i) => n >= 0 && (!i || n >= at[i - 1])), `${id}: Notice, then Choose, then Check`);
      assert.ok(at.some(n => n > 0), `${id}: more than noticing`);
      assert.equal(new Set(route.decisions.map(x => x.prompt)).size, route.decisions.length, `${id}: each decision asks something different`);
      for (const x of route.decisions) {
        decisions++;
        assert.equal(x.options.length, 3, `${id}: three choices`);
        assert.equal(new Set(x.options.map(o => o.label.toLowerCase())).size, 3, `${id}: no two choices read the same`);
        assert.deepEqual(x.correct, ['right'], `${id}: one right choice`);
        assert.ok(x.because && x.options.filter(o => o.id !== 'right').every(o => o.why), `${id}: the right choice and every near miss is explained`);
        assert.ok(x.skills.length, `${id}: a decision shows at least one skill`);
        for (const text of [x.prompt, x.because, ...x.options.flatMap(o => [o.label, o.why || ''])]) {
          assert.ok(!/\d/.test(text), `${id}: no value in “${text}”`);
          assert.ok(!/\b(hint|question|markscheme|worked (answer|solution))\b/i.test(text), `${id}: wording kept out of the Dissector in “${text}”`);
          assert.ok(text.length <= 190, `${id}: short enough to read at a glance: “${text}”`);
        }
      }
      for (const other of route.contrast) assert.ok(ROUTES[other] && other !== id && ROUTES[other].area === route.area, `${id}: contrast ${other} is a routed exercise in the same area`);
    }
    for (const course of ['aa-sl', 'aa-hl', 'ai-sl', 'ai-hl']) {
      const ctx = D.prepare(DATA, course, FIRST);
      const plain = D.generated(ctx, E.generators({ course }));
      ctx.generated = D.generated(ctx, E.generators({ course }), ROUTES);
      const all = new Set(ctx.statements.map(s => s.code));
      assert.ok(plain.every(g => !g.route), 'no route unless the routes are given');
      const routed = ctx.generated.filter(g => g.route);
      const walk = D.DEPTHS.find(d => d.adaptive).id;
      const challenge = D.eligible(ctx, all, walk, 'challenge');
      assert.ok(challenge.length, `${course}: at least one Challenge reading route`);
      assert.deepEqual(challenge.map(g => g.generator), routed.filter(g => g.route.challenge).map(g => g.generator),
        `${course}: the Challenge source offers authored Challenge routes only`);
      for (const d of D.DEPTHS.filter(d => !d.adaptive)) assert.deepEqual(D.eligible(ctx, all, d.id, 'challenge'), [],
        `${course}: Challenge never becomes a label quiz`);
      for (const source of ['real', 'both', 'generated']) assert.ok(D.eligible(ctx, all, walk, source).every(g => !g.challenge),
        `${course}: Challenge is opt-in`);
      for (const g of challenge) {
        assert.deepEqual(g.levels, [5], `${g.id}: a Challenge source never draws a lower level`);
        assert.equal(g.challenge, true);
        const wanted = new Set(g.parts[0].statements.map(st => st.code));
        for (const code of wanted) assert.ok(!D.eligible(ctx, new Set([...all].filter(s => s !== code)), walk, 'challenge').includes(g),
          `${g.id}: Challenge never bypasses syllabus scope`);
        for (const id of g.route.contrast) assert.ok(ROUTES[id].challenge, `${g.id}: contrast must stay in the Challenge source`);
        assert.ok(g.route.decisions.every(x => x.evidence), `${g.id}: each Challenge decision has a printed clue to anchor it`);
      }
      for (const g of ctx.generated) if (ROUTES[g.generator]) assert.ok(g.route, `${course} ${g.generator}: its route credits only the generator's own skills`);
      for (const g of routed) {
        served.add(g.generator);
        const walk = D.DEPTHS.find(d => d.adaptive).id;
        const plan = D.plan(g, walk, { ctx, learned: all });
        assert.ok(plan.length === g.route.decisions.length && plan.every(s => s.kind === 'decision'), `${g.id}: the walk-through asks its decisions and nothing else`);
        for (const depth of [1, 2, 3, 4]) assert.ok(D.plan(g, depth, { ctx, learned: all }).every(s => s.kind !== 'decision'), `${g.id}: decisions belong to the walk-through only`);
        assert.ok(g.route.decisions.some(x => x.skills.some(sk => g.parts[0].statements.includes(ctx.skillHome.get(sk)))), `${g.id}: some decision shows a statement of the exercise`);
        const steps = plan.map(spec => D.build(ctx, g, spec, all, D.rng(11), null));
        assert.ok(steps[0].think && steps.slice(1).every(s => !s.think), `${g.id}: only the first decision is thought about before the choices`);
        for (const step of steps) {
          assert.ok(D.mark(step, ['right']) && !D.mark(step, ['near1']) && !D.mark(step, ['near2']), `${g.id}: one choice is right`);
          const showed = D.shown(ctx, g.parts[0], step);
          // A skill whose home statement the exercise is not tagged with earns nothing.
          const homes = [...new Set(step.skills.map(sk => ctx.skillHome.get(sk)))].filter(st => g.parts[0].statements.includes(st));
          assert.deepEqual(showed.map(st => st.id).sort(), homes.map(st => st.id).sort(), `${g.id}: credit for the skills of that decision only`);
        }
        // Printed parts and the wording each decision leans on, for every level and many seeds.
        for (const level of g.levels) for (let seed = 1; seed <= (g.challenge ? 128 : 25); seed++) {
          const q = E.make({ generator: g.generator, course, level, seed });
          exercises++;
          if (g.challenge) {
            assert.equal(q.level, 5);
            assert.ok(q.parts.length >= 3, `${g.id}: a multi-part Challenge`);
            assert.deepEqual([...new Set(q.syllabus)].sort(), g.parts[0].statements.map(s => s.code).sort());
            assert.deepEqual([...new Set(q.skills)].sort(), g.parts[0].skills.map(s => s.id).sort());
          }
          const labels = g.route.decisions.map(x => x.at === 'stem' ? -1 : q.parts.findIndex(p => p.label === x.at));
          assert.ok(labels.every((n, i) => !i || n >= labels[i - 1]), `${g.id}: printed parts are revealed in order`);
          for (const x of g.route.decisions) {
            const printed = x.at === 'stem' ? q.stem : (q.parts.find(p => p.label === x.at) || {}).prompt;
            assert.ok(printed, `${g.id} level ${level} seed ${seed}: part ${x.at} is printed`);
            if (x.evidence) assert.ok(printed.includes(x.evidence), `${g.id} level ${level} seed ${seed}: “${x.evidence}” is printed in ${x.at}`);
          }
        }
        for (const other of g.route.contrast) if (course === 'aa-sl') assert.ok(routed.some(r => r.generator === other) || !E.generators({ course }).some(d => d.id === other), `${g.id}: its contrast ${other} is served too`);
      }
    }
    assert.deepEqual(Object.keys(ROUTES).filter(id => !served.has(id)), [], 'every route is served in some course');
    console.log(`Question Dissector: ${Object.keys(ROUTES).length} reading routes with ${decisions} decisions checked against ${exercises} generated exercises.`);
  }
  console.log(`Question Dissector: ${made} generated exercises checked.`);
}

// Big parts: the focus setting and the plan step.
{
  let plans = 0;
  for (const course of ['aa-sl', 'aa-hl', 'ai-sl', 'ai-hl']) {
    const ctx = D.prepare(DATA, course, FIRST);
    ctx.generated = [{ origin: 'generated', id: 'generated:x', parts: [{ index: 0, label: '', marks: null, method: '', statements: [ctx.statements[0]], topics: [String(ctx.statements[0].topic)], skills: [{ id: 'x', name: 'x' }], start: [] }] }];
    const all = new Set(ctx.statements.map(s => s.code)), rand = D.rng(11);
    const bigPool = D.eligible(ctx, all, 3, 'real', null, 'big');
    assert.ok(bigPool.length > 150 && bigPool.length < ctx.questions.length, `${course}: big-part questions (${bigPool.length})`);
    assert.ok(bigPool.every(q => q.parts.some(D.isBig)), `${course}: a big-parts dissection only serves questions with a big part`);
    assert.equal(D.eligible(ctx, all, 2, 'real', null, 'big').length, D.eligible(ctx, all, 2, 'real').length, `${course}: quick-fire ignores the focus`);
    assert.ok(D.eligible(ctx, all, 3, 'generated', null, 'big').length === 1, `${course}: a generated exercise has no marks and is kept`);
    assert.ok(D.plan(ctx.generated[0], 3, { ctx, learned: all, focus: 'big' }).every(s => s.kind !== 'plan'), `${course}: no plan step on a generated exercise`);
    for (const q of ctx.questions) {
      const every = D.plan(q, 3, { ctx, learned: all }), focused = D.plan(q, 3, { ctx, learned: all, focus: 'big' });
      const big = q.parts.filter(D.isBig);
      // The focus only chooses parts: it asks about the big ones, or about everything when there are none.
      assert.deepEqual([...new Set(focused.map(s => s.part))], (big.length ? big : q.parts).map(p => p.index), `${q.id}: parts asked with the focus on big parts`);
      assert.equal(focused[0].kind, 'topic', `${q.id}: a focused dissection still starts with the topic`);
      assert.deepEqual(D.plan(q, 2, { ctx, learned: all, focus: 'big' }), D.plan(q, 2, { ctx, learned: all }), `${q.id}: quick-fire plan ignores the focus`);
      for (const p of q.parts) {
        const kinds = every.filter(s => s.part === p.index).map(s => s.kind);
        if (!D.isBig(p)) { assert.ok(!kinds.includes('plan'), `${q.id} ${p.label}: only a big part asks for the plan`); continue; }
        if (!kinds.includes('plan')) continue;
        assert.ok(kinds.indexOf('plan') > kinds.indexOf('skill'), `${q.id} ${p.label}: the plan follows the skill`);
        const step = D.build(ctx, q, every.find(s => s.part === p.index && s.kind === 'plan'), all, rand);
        plans++;
        assert.equal(step.prompt, 'What is the plan?');
        assert.equal(step.options.length, 3, `${q.id} ${p.label}: three plans to choose from`);
        assert.deepEqual(step.correct, ['own']);
        assert.equal(step.options.find(o => o.id === 'own').label, p.method, `${q.id} ${p.label}: the right plan is the part's reviewed method line`);
        assert.equal(new Set(step.options.map(o => o.label.toLowerCase())).size, 3, `${q.id} ${p.label}: plans read differently`);
        const own = new Set(p.skills.map(x => x.id));
        for (const o of step.options) {
          assert.ok(o.label.length <= D.PLAN_MAX, `${q.id} ${p.label}: a plan option is at most ${D.PLAN_MAX} characters`);
          if (o.id === 'own') continue;
          const other = ctx.plans.find(x => x.id === o.id).part;
          assert.ok(!other.skills.some(x => own.has(x.id)), `${q.id} ${p.label}: a wrong plan shares no skill with the part`);
        }
        assert.ok(step.chunks.length >= 1 && step.chunks.every(c => c.length > 0), `${q.id} ${p.label}: plan chunks`);
        assert.ok(D.mark(step, ['own']) && !D.mark(step, [step.options.find(o => o.id !== 'own').id]));
      }
    }
    // Wrong plans come only from what was learned.
    const some = new Set(ctx.statements.filter(s => String(s.topic) === ctx.topics[0].id).map(s => s.code));
    for (const q of D.eligible(ctx, some, 3, 'real', null, 'big')) for (const spec of D.plan(q, 3, { ctx, learned: some, focus: 'big' }).filter(s => s.kind === 'plan'))
      for (const o of D.build(ctx, q, spec, some, rand).options) if (o.id !== 'own') assert.ok(ctx.plans.find(x => x.id === o.id).part.statements.every(st => some.has(st.code)), `${q.id}: a wrong plan from outside what was learned`);
  }
  // Signal words: wording found in the question's own text, on a part of any size or in the opening.
  let signals = 0, openings = 0;
  assert.equal(new Set(D.SIGNALS.map(c => c.id)).size, D.SIGNALS.length, 'signal ids are unique');
  for (const c of D.SIGNALS) assert.ok(c.means.length <= 46, `${c.id}: a signal's meaning is a chunk (${c.means.length})`);
  for (const c of D.SIGNALS) assert.ok(c.cue && c.cue.includes('“'), `${c.id}: the wording it goes with, for explaining a wrong choice`);
  // "Exact" is about not rounding. A decimal that is the whole value is exact, so nothing says a decimal loses the mark.
  { const exact = D.SIGNALS.find(c => c.id === 'exact'); assert.ok(/round/i.test(exact.means) && !/no decimals/i.test(exact.means) && !/decimal loses/i.test(exact.says), 'exact: do not round, not "no decimals"'); }
  assert.deepEqual(D.findSignals('Hence or otherwise, solve the equation.', []).map(f => f.id), ['hence-otherwise'], '"hence or otherwise" is not also read as "hence"');
  assert.deepEqual(D.findSignals('Find the probability, given that it rains.', ['SL4.6.conditional-formula']).map(f => f.id), ['given-that']);
  assert.deepEqual(D.findSignals('Given that f(1) = 3, find c.', ['SL5.5.boundary-condition']), [], 'a signal with skills needs one of them tagged');
  assert.deepEqual(D.findSignals('Hence find the exact value.', []).map(f => f.id), ['hence', 'exact'], 'command terms count wherever printed');
  const text = JSON.parse(readFileSync(new URL('../data/question-text.json', import.meta.url), 'utf8')).questions;
  const usedSignals = new Set();
  for (const course of ['aa-sl', 'aa-hl', 'ai-sl', 'ai-hl']) {
    const ctx = D.prepare(DATA, course, FIRST), all = new Set(ctx.statements.map(s => s.code)), rand = D.rng(5);
    let small = 0, withText = 0;
    for (const q of ctx.questions) {
      const t = text[q.id];
      if (t && (t.intro || t.parts.some(p => p.text))) withText++;
      assert.ok(D.plan(q, 3, { ctx, allowed: true }).every(s => s.kind !== 'signal') && D.plan(q, 2, { ctx, learned: all }).every(s => s.kind !== 'signal'), `${q.id}: no signal step in quick-fire`);
      const specs = D.plan(q, 3, { ctx, learned: all }), mine = specs.filter(s => s.kind === 'signal');
      const generic = mine.filter(s => !D.build(ctx, q, s, all, D.rng(9)).reviewed);
      assert.equal(new Set(generic.map(s => s.signal)).size, generic.length, `${q.id}: a signal is asked once`);
      assert.ok(mine.filter(s => s.intro).length <= 2 && mine.filter(s => s.intro).every(s => s.part === 0), `${q.id}: at most two signals from the opening, asked with the first part`);
      for (const p of q.parts) assert.ok(mine.filter(s => !s.intro && s.part === p.index).length <= 1, `${q.id} ${p.label}: one signal per part`);
      for (const spec of mine) {
        const p = q.parts[spec.part], own = D.SIGNALS.find(c => c.id === spec.signal);
        // The words quoted are printed in the question: in the opening, or in this part.
        const source = spec.intro ? t.intro : t.parts[spec.part].text;
        assert.ok(source.toLowerCase().replace(/\s+/g, ' ').includes(spec.quote), `${q.id} ${p.label}: “${spec.quote}” is in the text read from the question`);
        if (own.skills) assert.ok((spec.intro ? q.parts : [p]).some(x => x.skills.some(k => own.skills.test(k.id))), `${q.id} ${p.label}: the signal's skill is tagged`);
        const step = D.build(ctx, q, spec, all, rand);
        assert.equal(step.options.length, 3);
        assert.deepEqual(step.correct, [spec.signal]);
        assert.equal(new Set(step.options.map(o => o.label)).size, 3, `${q.id} ${p.label}: meanings read differently`);
        const printed = new Set((spec.intro ? q.introSignals : p.signals).map(f => f.id));
        assert.ok(step.options.every(o => o.id === spec.signal || !printed.has(o.id)), `${q.id} ${p.label}: no wrong option is another signal printed there`);
        if (step.reading && (step.reviewed || ['show-that', 'without-replacement', 'given-that'].includes(spec.signal))) {
          assert.ok(step.options.filter(o => !step.correct.includes(o.id)).every(o => o.reason));
          assert.ok(!step.prompt.includes('What does that tell you?'));
        } else if (step.reading) {
          assert.ok(['arith-frame', 'geom-frame'].includes(spec.signal));
          assert.ok(!step.prompt.includes(spec.quote), 'sequence reading does not give the label away');
          assert.ok(step.options.every(o => !/^(?:arithmetic|geometric)[: ]/i.test(o.label)), 'sequence choices describe operations, not categories');
          assert.ok(step.options.filter(o => !step.correct.includes(o.id)).every(o => o.reason), 'every near-miss has a reason');
          if (q.id === 'aa-sl-2026-may-tz1-p1-q04' && spec.part === 0 && spec.intro) {
            assert.equal(step.options.find(o => o.id === spec.signal).label, 'Multiply by the common ratio twice');
            assert.ok(step.options.some(o => o.label === 'Multiply by the common ratio once'), 'one step is a plausible competing action');
            assert.ok(!/6\.4|1\.6|r =/.test(step.says), 'opening feedback does not solve for r');
          }
        } else assert.ok(step.prompt.includes(`“${spec.quote}”`) && step.prompt.endsWith('What does that tell you?'));
        // "Hence" and "hence or otherwise" are always set against each other.
        { const twin = spec.signal === 'hence' ? 'hence-otherwise' : 'hence';
          // (Unless the part prints both, when neither can be a wrong reading of it.)
          if (/^hence/.test(spec.signal) && !step.reviewed && !printed.has(twin)) assert.ok(step.options.some(o => o.id === twin), `${q.id} ${p.label}: hence is contrasted with hence or otherwise`); }
        signals++; usedSignals.add(spec.signal); if (spec.intro) openings++; else if (!D.isBig(p)) small++;
      }
    }
    assert.ok(withText > ctx.questions.length * 0.98, `${course}: questions with text read (${withText} of ${ctx.questions.length})`);
    assert.ok(small > 150, `${course}: signal steps reach parts under ${D.BIG} marks (${small})`);
  }
  const unused = D.SIGNALS.filter(c => !usedSignals.has(c.id)).map(c => c.id);
  assert.deepEqual(unused, [], 'every signal is found in some question');
  console.log(`Question Dissector: ${signals} signal steps checked against the text of the questions, ${openings} of them from an opening.`);
  assert.deepEqual(D.chunks('Find the third angle by angle sum, then apply the sine rule for the diagonal'), ['Find the third angle by angle sum', 'Apply the sine rule for the diagonal']);
  console.log(`Question Dissector: ${plans} plan steps checked on parts worth ${D.BIG} marks or more.`);
}

console.log(`Question Dissector: ${steps} steps checked across four courses.`);

// The reviewed proof-to-application chain does not quiz the same first move twice.
{
  for (const [id, proof, use, prior] of [
    ['aa-sl-2026-may-tz1-p1-q05', 'a', 'b'],
    ['aa-sl-2026-may-tz2-p1-q04', 'a', 'b'],
    ['aa-sl-2026-may-tz3-p1-q04', 'a', 'b'],
    ['aa-sl-2026-may-tz3-p2-q07', 'c', 'd'],
    ['aa-hl-2026-may-tz2-p1-q11', 'c', 'd', 'a'],
    ['ai-sl-2026-may-tz3-p2-q05', 'c', 'd', 'b'],
    ['ai-hl-2021-nov-tz0-p1-q17', 'a', 'b'],
  ]) {
    const ctx = D.prepare(DATA, id.slice(0, 5), FIRST), learned = new Set(ctx.statements.map(s => s.code));
    const q = ctx.questions.find(q => q.id === id);
    const cards = D.plan(q, 5, { ctx, learned }).map(spec => D.build(ctx, q, spec, learned, D.rng(41))).filter(s => s.reviewed);
    assert.deepEqual(cards.map(s => q.parts[s.part].label), [proof, use], id);
    assert.equal(cards[0].back == null ? null : q.parts[cards[0].back].label, prior || null, id);
    assert.equal(q.parts[cards[1].back].label, proof, id);
    assert.equal(cards[0].signal, 'show-that', id);
    assert.notEqual(cards[0].says, cards[1].says, id);
    for (const card of cards) for (const option of card.options)
      assert.equal(D.mark(card, [option.id]), card.correct.includes(option.id));
  }
  const ctx = D.prepare(DATA, 'aa-sl', FIRST), learned = new Set(ctx.statements.map(s => s.code));
  const q = ctx.questions.find(q => q.id === 'aa-sl-2026-may-tz2-p1-q04');
  const big = D.plan(q, 5, { ctx, learned, focus: 'big' }).map(spec => D.build(ctx, q, spec, learned, D.rng(41)));
  assert.equal(big.length, 1, 'short mode skips the proof without losing the handoff');
  assert.equal(q.parts[big[0].back].label, 'a', 'short mode links the printed result in the skipped part');
  console.log('Question Dissector: seven reviewed proof-to-application pairs, including short-mode handoff.');
}

// Dependency cases from the next archival batch, including a non-consecutive and a cross-page link.
{
  for (const [id, expected] of [
    ['aa-sl-2026-may-tz2-p1-q05', { a: null, b: 'a' }],
    ['aa-hl-2026-may-tz3-p2-q12', { b: null, c: 'b' }],
    ['ai-hl-2023-may-tz2-p1-q17', { b: null, c: 'b' }],
    ['ai-hl-2025-nov-tz0-p2-q07', { c: null, d: 'c', f: 'e', g: 'f' }],
  ]) {
    const ctx = D.prepare(DATA, id.slice(0, 5), FIRST), learned = new Set(ctx.statements.map(s => s.code));
    const q = ctx.questions.find(q => q.id === id);
    const plan = D.plan(q, 5, { ctx, learned });
    const cards = plan.map(s => D.build(ctx, q, s, learned, D.rng(9))).filter(s => s.reviewed);
    assert.deepEqual(Object.fromEntries(cards.map(s => [q.parts[s.part].label, s.back == null ? null : q.parts[s.back].label])), expected, id);
    for (const card of cards) {
      assert.equal(plan.filter(s => s.part === card.part && !s.intro).length, 1, 'no second quiz of the reviewed move');
      assert.equal(card.options.length, 3);
      assert.ok(card.options.filter(o => !card.correct.includes(o.id)).every(o => o.reason));
    }
  }
  console.log('Question Dissector: 10 additional source-reviewed choices and exact proof handoffs.');
}

// Diagram questions: "hence" can point inside the same lettered part.
{
  for (const [id, expected] of [
    ['ai-sl-2025-may-tz1-p2-q05', { a: null, c: null, d: null }],
    ['aa-sl-2024-may-tz1-p2-q09', { b: null, c: 'b' }],
    ['aa-sl-2025-may-tz1-p1-q09', { a: null, b: 'a', c: 'b', d: 'c' }],
    ['aa-sl-2025-may-tz2-p1-q06', { a: null, b: 'a' }],
  ]) {
    const ctx = D.prepare(DATA, id.slice(0, 5), FIRST), learned = new Set(ctx.statements.map(s => s.code));
    const q = ctx.questions.find(q => q.id === id);
    const cards = D.plan(q, 5, { ctx, learned }).map(s => D.build(ctx, q, s, learned, D.rng(9))).filter(s => s.reviewed);
    assert.deepEqual(Object.fromEntries(cards.map(s => [q.parts[s.part].label, s.back == null ? null : q.parts[s.back].label])), expected, id);
    for (const card of cards) {
      assert.equal(card.options.length, 3);
      assert.ok(card.options.filter(o => !card.correct.includes(o.id)).every(o => o.reason));
    }
    if (id.startsWith('ai-sl')) {
      assert.match(cards[2].says, /from \(d\)\(i\)/);
      assert.match(cards[2].says, /squared/);
    }
    if (id === 'aa-sl-2025-may-tz1-p1-q09') assert.match(cards[1].says, /another valid derivation/);
  }
  console.log('Question Dissector: 10 additional source-reviewed diagram decisions and handoffs.');
}

// Reviewed structural clues need not come from a command word read by OCR.
{
  const ctx = D.prepare(DATA, 'aa-sl', FIRST), learned = new Set(ctx.statements.map(s => s.code));
  for (const [id, expected] of [
    ['aa-sl-2021-nov-tz0-p1-q04', { a: null, b: 'a' }],
    ['aa-sl-2026-may-tz1-p1-q06', { a: null, b: 'a' }],
    ['aa-sl-2023-may-tz2-p2-q09', { b: null, c: 'b', d: 'c', e: null }],
    ['aa-sl-2025-nov-tz3-p1-q04', { a: null, b: 'a' }],
    ['aa-sl-2021-may-tz2-p1-q06', { '': null }],
  ]) {
    const q = ctx.questions.find(q => q.id === id);
    const cards = D.plan(q, 5, { ctx, learned }).map(s => D.build(ctx, q, s, learned, D.rng(9))).filter(s => s.reviewed);
    assert.deepEqual(Object.fromEntries(cards.map(s => [q.parts[s.part].label, s.back == null ? null : q.parts[s.back].label])), expected, id);
    for (const card of cards.filter(s => s.kind === 'exam-decision')) {
      assert.equal(card.correct.length, 1);
      assert.ok(D.mark(card, card.correct));
      assert.ok(card.options.filter(o => !card.correct.includes(o.id)).every(o => o.reason && !D.mark(card, [o.id])));
      assert.deepEqual(D.shown(ctx, q.parts[card.part], card), []);
    }
    assert.ok(D.plan(q, 3, { ctx, learned }).every(s => s.kind !== 'exam-decision'));
  }
  console.log('Question Dissector: nine reviewed representation and dependency choices.');
}

// A generic definition is not evidence that the student understood this particular proof.
{
  let oriented = 0, reviewed = 0;
  for (const id of ['aa-sl', 'aa-hl', 'ai-sl', 'ai-hl']) {
    const ctx = D.prepare(DATA, id, FIRST), learned = new Set(ctx.statements.map(s => s.code));
    for (const q of D.eligible(ctx, learned, 5, 'real')) {
      const plan = D.plan(q, 5, { ctx, learned });
      const cards = plan.map(s => D.build(ctx, q, s, learned, D.rng(9)));
      const tips = cards.filter(s => s.proofTip);
      assert.ok(tips.length <= 1, q.id);
      for (const tip of tips) {
        assert.ok(q.parts[tip.part].signals.some(f => f.id === 'show-that'), q.id);
        assert.ok(['rule', 'skill'].includes(tip.kind), q.id);
        oriented++;
      }
      for (const card of cards.filter(s => s.signal === 'show-that')) {
        assert.ok(card.reviewed, q.id + ': no generic scored command in the walkthrough');
        reviewed++;
      }
    }
  }
  assert.ok(oriented > 200 && reviewed > 12, `proof tips: ${oriented}; reviewed proofs: ${reviewed}`);
  console.log(`Question Dissector: ${oriented} optional proof tips and ${reviewed} item-specific proof decisions across course appearances.`);
}

// Same marks, different mathematical actions: direct reading versus brief substitution.
{
  let uses = 0;
  for (const id of ['aa-sl', 'aa-hl', 'ai-sl', 'ai-hl']) {
    const ctx = D.prepare(DATA, id, FIRST), learned = new Set(ctx.statements.map(s => s.code));
    for (const q of D.eligible(ctx, learned, 5, 'real')) for (const depth of [3, 5]) {
      for (const s of D.plan(q, depth, { ctx, learned }).filter(s => s.kind === 'signal')) {
        const card = D.build(ctx, q, s, learned, D.rng(9));
        if (s.signal === 'write-down') { assert.ok(card.reviewed, q.id); uses++; }
        else assert.ok(!card.options.some(o => o.id === 'write-down'), q.id + ': no unrelated command-word foil');
      }
    }
  }
  assert.ok(uses > 0);
  const ctx = D.prepare(DATA, 'aa-sl', FIRST), learned = new Set(ctx.statements.map(s => s.code));
  const q = ctx.questions.find(q => q.id === 'aa-sl-2021-nov-tz0-p1-q05');
  const cards = D.plan(q, 5, { ctx, learned }).map(s => D.build(ctx, q, s, learned, D.rng(61)));
  assert.deepEqual(cards.map(s => s.part), [0, 1, 2, 3], 'no earlier tangent clue gives away the first reviewed step');
  assert.deepEqual(q.parts.map(p => p.marks), [1, 1, 2, 3]);
  for (const course of ['aa-sl', 'aa-hl']) {
    const shared = D.prepare(DATA, course, FIRST).questions.find(item => item.id === q.id);
    assert.deepEqual(shared.parts[0].skills.map(s => s.id), ['SL5.4.tangent-gradient']);
    assert.deepEqual(shared.parts[1].skills.map(s => s.id), ['SL2.2.evaluate-notation']);
    assert.deepEqual(shared.parts[2].skills.map(s => s.id), ['SL2.5.composite-value']);
    assert.ok(shared.parts[3].skills.some(s => s.id === 'SL5.6.chain-rule'));
    assert.ok(shared.parts[3].skills.some(s => s.id === 'SL5.4.tangent-equation'));
  }
  assert.ok(cards.every(s => s.reviewed));
  assert.match(cards[0].says, /no working or box/);
  assert.match(cards[1].says, /short substitution/);
  assert.equal(cards[3].back, 2);
  console.log('Question Dissector: removed generic Write down questions; source-checked the reported four-part item.');
}

// Response evidence is attached to verified real parts only, and a stale count fails closed.
{
  require('../assets/js/dissector-response-evidence.js');
  const response = window.QB_RESPONSE_EVIDENCE;
  const ctx = D.prepare(DATA, 'aa-sl', FIRST, response);
  const fixtures = {
    'aa-sl-2021-nov-tz0-p1-q05': ['a', 'b', 'c', 'd'],
    'aa-sl-2021-nov-tz0-p1-q04': ['a', 'b'],
    'aa-sl-2026-may-tz2-p1-q04': ['a'],
    'aa-sl-2026-may-tz3-p2-q07': ['d'],
    'ai-sl-2026-may-tz3-p2-q05': ['c', 'd'],
    'ai-hl-2021-nov-tz0-p1-q17': ['a', 'b'],
    'aa-hl-2026-may-tz3-p2-q12': ['b', 'c'],
    'ai-hl-2025-nov-tz0-p2-q07': ['c', 'd', 'f', 'g'],
  };
  for (const [id, labels] of Object.entries(fixtures)) for (const label of labels)
    assert.ok(response[id]?.[label], `Missing baseline evidence: ${id} ${label}`);
  for (const [id, rows] of Object.entries(response)) {
    const current = D.prepare(DATA, id.slice(0, 5), FIRST, response);
    const scope = new Set(current.statements.map(s => s.code));
    const q = current.questions.find(q => q.id === id);
    assert.ok(q, id);
    const plan = D.plan(q, 5, { ctx: current, learned: scope });
    for (const [label, row] of Object.entries(rows)) {
      const part = q.parts.find(p => p.label === label);
      assert.equal(part.response, row, id);
      assert.ok(Boolean(row.evidence) !== Boolean(row.routes), id + ': flat or alternative, not both');
      for (const route of row.routes || [row]) {
        assert.equal(route.evidence.reduce((total, [, count]) => total + count, 0), part.marks, id);
        assert.ok(!('source' in route), 'crop metadata is not exposed');
      }
      assert.ok(plan.filter(s => s.part === part.index).some(s => D.build(current, q, s, scope, D.rng(9)).reviewed), id);
      assert.ok(!('source' in row), 'crop metadata is not exposed');
    }
  }
  const id = 'aa-sl-2021-nov-tz0-p1-q05';
  const [a, b, c, d] = ctx.questions.find(q => q.id === id).parts;
  assert.equal(a.response.demand, 'read');
  assert.equal(b.response.demand, 'evaluate');
  assert.deepEqual(c.response.evidence.map(([code]) => code), ['M', 'A']);
  assert.deepEqual(d.response.evidence.map(([code]) => code), ['M', 'A', 'A']);
  const grouped = ctx.questions.find(q => q.id === 'aa-sl-2021-nov-tz0-p1-q04').parts[1].response;
  assert.deepEqual(grouped.evidence.map(([code, count]) => [code, count]), [['A', 2]]);
  assert.equal(c.marks, grouped.marks, 'same mark total, different evidence');
  const matrices = response['ai-hl-2025-nov-tz0-p2-q07'];
  assert.deepEqual(matrices.d.evidence.map(([code]) => code), ['A', 'A']);
  assert.deepEqual(matrices.f.evidence.map(([code]) => code), ['M', 'A', 'A', 'A']);
  assert.match(matrices.f.write, /do not change the order/);
  const ode = response['aa-hl-2026-may-tz3-p2-q12'].c;
  assert.equal(ode.routes.length, 2);
  assert.notEqual(ode.routes[0].title, ode.routes[1].title);
  for (const route of ode.routes) {
    assert.equal(route.evidence.filter(e => e[3] === 'implied').length, 2);
    assert.deepEqual(route.evidence.map(([code]) => code), ['M','A','A','A','M','M','A']);
  }
  const stale = D.prepare(DATA, 'aa-sl', FIRST, { [id]: { a: { ...a.response, marks: 2 } } });
  assert.equal(stale.questions.find(q => q.id === id).parts[0].response, null);
  assert.equal(stale.questions.find(q => q.id === id).parts[1].response, null);
  console.log('Question Dissector: verified response evidence, two equal-total demand contrasts, and no fabricated fallback.');
}
