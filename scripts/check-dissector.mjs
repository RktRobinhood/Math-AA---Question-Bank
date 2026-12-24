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
const FIRST = Object.fromEntries(Object.entries(RAW).map(([id, parts]) => [id, Object.fromEntries(Object.entries(parts).map(([l, e]) => [l, [e.first, e.rules, e.or || [], ...(e.reviewed === true ? [1] : [])]]))]));
const D = require('../assets/js/dissector-core.js');
const F = require('../assets/js/practice-formulas.js');

// One way through a question. A part is asked about only where there is something to teach, and
// every step is a signal, a first move, a plan or a reviewed decision.
const KINDS = new Set(['signal', 'rule', 'skill', 'plan', 'exam-decision']);
const REPORTS = new Set(Object.values(D.REPORT));
let steps = 0, reported = 0;
for (const course of ['aa-sl', 'aa-hl', 'ai-sl', 'ai-hl']) {
  const ctx = D.prepare(DATA, course, FIRST);
  const all = new Set(ctx.statements.map(s => s.code));
  assert.ok(ctx.questions.length > 300, `${course}: questions`);
  const pool = D.eligible(ctx, all, 'real');
  assert.ok(pool.length > ctx.questions.length * 0.8 && pool.length < ctx.questions.length, `${course}: most questions have something to teach, not all (${pool.length})`);
  const rand = D.rng(8);
  for (const q of ctx.questions) {
    const plan = D.plan(q, { ctx, learned: all });
    // The quick test that lists the questions agrees with the steps actually asked.
    assert.equal(plan.length > 0, pool.includes(q), `${q.id}: served exactly when something is asked`);
    assert.ok(plan.every(s => KINDS.has(s.kind)), `${q.id}: never a topic, a syllabus statement or a lesson to name`);
    const order = plan.map(s => s.part);
    assert.deepEqual(order, order.slice().sort((a, b) => a - b), `${q.id}: parts in printed order`);
    for (const p of q.parts) {
      const mine = plan.filter(s => s.part === p.index).map(s => s.kind);
      const at = mine.findIndex(k => k === 'rule' || k === 'skill');
      assert.ok(mine.filter(k => k === 'rule' || k === 'skill' || k === 'exam-decision').length <= 1, `${q.id} ${p.label}: one first move at most`);
      // The clue comes before the move, and the plan after it so it cannot give the move away.
      if (at >= 0) assert.ok(mine.lastIndexOf('signal') < at, `${q.id} ${p.label}: the clue is asked before the first move`);
      if (mine.includes('plan')) assert.ok(D.isBig(p) && mine.indexOf('plan') === mine.length - 1, `${q.id} ${p.label}: the plan is for a big part, and comes last`);
      if (mine.includes('rule')) assert.ok(D.startable(p), `${q.id} ${p.label}: a rule only where rules can be confused`);
      // Naming a skill label teaches nothing; a skill is asked only where a clue tells it apart.
      if (mine.includes('skill')) assert.ok(!D.startable(p) && p.skills.some(s => D.clue(s.id)), `${q.id} ${p.label}: a skill only where a clue tells it apart`);
    }
    for (const spec of plan) {
      const part = q.parts[spec.part];
      const step = D.build(ctx, q, spec, all, rand);
      steps++;
      if (step.report) { reported++; assert.ok(REPORTS.has(step.report), `${q.id} ${spec.kind}: an examiner note comes from the one list`); }
      const ids = step.options.map(o => o.id);
      assert.equal(new Set(ids).size, ids.length, `${q.id} ${spec.kind}: distinct options`);
      assert.ok(ids.length >= 2 && ids.length <= 3, `${q.id} ${spec.kind}: two or three options`);
      assert.ok(step.correct.length && step.correct.every(id => ids.includes(id)), `${q.id} ${spec.kind}: the answer is offered`);
      const wrong = ids.filter(id => !step.correct.includes(id));
      assert.ok(wrong.length, `${q.id} ${spec.kind}: at least one wrong option`);
      // No tag the part carries is ever a wrong option.
      const carried = new Set([...part.skills.map(s => s.id), ...part.start]);
      if (spec.kind === 'rule' || spec.kind === 'skill') assert.ok(wrong.every(id => !carried.has(id)), `${q.id} ${spec.kind}: a carried tag was offered as wrong`);
      assert.equal(step.multi, false, `${q.id} ${spec.kind}: every step is one choice`);
      if (spec.kind === 'skill') {
        assert.ok(D.clue(step.correct[0]), `${q.id}: the skill offered has a clue to explain it`);
        assert.ok(step.options.every(o => o.label.length <= 44), `${q.id}: skills read at a glance`);
        assert.equal(new Set(step.options.map(o => o.label)).size, step.options.length, `${q.id}: no two skills read the same`);
      }
      assert.ok(D.mark(step, [step.correct[0]]), `${q.id} ${spec.kind}: the answer is accepted`);
      for (const id of wrong) assert.ok(!D.mark(step, [id]), `${q.id} ${spec.kind}: a wrong option was accepted`);
      assert.ok(!D.mark(step, []), `${q.id} ${spec.kind}: no answer is not right`);
    }
  }
}

// What has been learned: only questions wholly inside it, and wrong options only from it.
{
  const ctx = D.prepare(DATA, 'aa-sl', FIRST);
  for (const topics of [['1', '2'], ['4']]) {
    const learned = new Set(ctx.statements.filter(s => topics.includes(String(s.topic))).map(s => s.code));
    const pool = D.eligible(ctx, learned, 'real');
    assert.ok(pool.length > 40, `AA SL topics ${topics}: questions wholly inside (${pool.length})`);
    const rand = D.rng(11);
    for (const q of pool) {
      assert.ok(q.parts.every(p => p.statements.every(s => learned.has(s.code))), `${q.id}: a part is outside what was learned`);
      for (const spec of D.plan(q, { ctx, learned }).filter(s => s.kind === 'skill')) {
        for (const o of D.build(ctx, q, spec, learned, rand).options) assert.ok(learned.has(ctx.skillHome.get(o.id).code), `${q.id}: an option from outside what was learned`);
      }
    }
  }
  // Must not work.
  assert.equal(D.eligible(ctx, new Set(), 'real').length, 0, 'nothing learned, nothing served');
  assert.match(D.emptyReason(ctx, new Set(), 'real'), /Tick what you have learned/);
}

// Subject reports: the notes are short, say whose finding they are, and reach the steps that
// answer the most repeated errors.
{
  for (const [id, text] of Object.entries(D.REPORT)) assert.ok(/xaminers report/.test(text) && text.length <= 190, `${id}: an examiner note is one or two short sentences`);
  const noted = new Set(D.SIGNALS.filter(c => c.report).map(c => c.id));
  for (const id of ['show-that', 'hence', 'exact', 'rounding', 'given-that', 'independent', 'total-distance', 'speed', 'at-least']) assert.ok(noted.has(id), `${id}: carries what examiners report`);
  assert.ok(!noted.has('hence-otherwise'), 'another method is allowed there, so the “hence” note does not apply');
  const ctx = D.prepare(DATA, 'aa-sl', FIRST), all = new Set(ctx.statements.map(s => s.code));
  const tri = ctx.questions.flatMap(q => q.parts.map(p => [q, p])).find(([, p]) => D.startable(p) && D.START[p.start[0]].group === 'triangle');
  assert.equal(D.build(ctx, tri[0], { part: tri[1].index, kind: 'rule' }, all, D.rng(2)).report, D.REPORT.triangle, 'a triangle rule step says what examiners report');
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
  // Arc, sector, segment and logarithm rules come from a reading only: a tag does not say which one starts the part.
  const groupsOf = c => new Set(c.questions.flatMap(q => q.parts).filter(D.startable).map(p => D.START[p.start[0]].group));
  assert.deepEqual([...groupsOf(ctx)].sort(), ['circle', 'derivative', 'log', 'sequence', 'triangle']);
  assert.ok(!groupsOf(plain).has('circle') && !groupsOf(plain).has('log'), 'no circle or logarithm start-point without a reading');
  // Every rule a reading accepts as a start is in one group, so no accepted rule is dropped from the options.
  for (const [id, parts] of Object.entries(RAW)) for (const [label, e] of Object.entries(parts)) {
    if (e.rules.some(x => ['circle', 'log'].includes(D.START[x].group))) assert.equal(new Set(e.rules.map(x => D.START[x].group)).size, 1, `${id} (${label}): rules from two groups`);
  }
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
  const all = new Set(ctx.statements.map(s => s.code));
  // A reading is attributed to the markscheme only once it has been checked a second time. All have been.
  assert.ok(ctx.questions.flatMap(q => q.parts).filter(p => p.first).every(p => p.first.reviewed === true), 'every reading is marked reviewed');
  const [qid, parts] = Object.entries(FIRST).find(([id]) => ctx.questions.some(q => q.id === id)), label = Object.keys(parts)[0];
  const checked = D.prepare(DATA, 'aa-sl', { ...FIRST, [qid]: { ...parts, [label]: parts[label].slice(0, 3) } });
  assert.equal(checked.questions.find(q => q.id === qid).parts.find(p => (p.label || '') === label).first.reviewed, false, 'a new reading is not marked reviewed');
  const page = readFileSync(new URL('../assets/js/dissector.js', import.meta.url), 'utf8');
  assert.ok(/part\.first\.reviewed \? 'This markscheme credits first: ' : 'One way to start: '/.test(page), 'the page attributes only a reviewed reading to the markscheme');
}

// ADR-0007: the page has no markscheme, calculator, Scratchpad, lesson or formula panel.
for (const file of ['dissect.html', 'assets/js/dissector.js', 'assets/js/dissector-core.js', 'assets/js/dissector-routes.js']) {
  const src = readFileSync(new URL('../' + file, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  for (const banned of ['markschemeImages', 'practice-calculator', 'QBPracticeCalculator', 'forQuestion', '.mount('])
    assert.ok(!src.includes(banned), `${file} must not use ${banned}`);
  // The Practice save is never opened: no recognition credit, attempt, answer or reset.
  for (const banned of ['.record(', '.recognise(', 'createLearner', '.importJSON(', '.reset(', '.resetCourse(', 'qb_practice_v1']) assert.ok(!src.includes(banned), `${file} must not use ${banned}`);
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
  const E = window.QBEngine;
  let made = 0;
  for (const course of ['aa-sl', 'aa-hl', 'ai-sl', 'ai-hl']) {
    const ctx = D.prepare(DATA, course, FIRST);
    ctx.generated = D.generated(ctx, E.generators({ course }));
    const all = new Set(ctx.statements.map(s => s.code));
    assert.ok(ctx.generated.length > 100, `${course}: generated exercises (${ctx.generated.length})`);
    // Only an exercise with a first move to choose is served: naming its skill label is not asked.
    const real = D.eligible(ctx, all, 'real'), gen = D.eligible(ctx, all, 'generated');
    assert.ok(real.every(q => q.origin === 'real'), `${course}: exam questions only when asked`);
    assert.ok(gen.length >= 20 && gen.length < ctx.generated.length && gen.every(q => q.origin === 'generated'), `${course}: generated only when asked (${gen.length})`);
    assert.equal(D.eligible(ctx, all, 'both').length, real.length + gen.length);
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
      const plan = D.plan(g, { ctx, learned: all });
      assert.equal(plan.length > 0, gen.includes(g), `${g.id}: served exactly when something is asked`);
      for (const spec of plan) {
        const step = D.build(ctx, g, spec, all, rand);
        const ids = step.options.map(o => o.id);
        assert.ok(step.correct.every(id => ids.includes(id)) && ids.length > step.correct.length, `${g.id} ${spec.kind}: a real choice`);
        assert.ok(!/question|\bpart\b/.test(step.prompt), `${g.id}: never called a question`);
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
      const challenge = D.eligible(ctx, all, 'challenge');
      assert.ok(challenge.length, `${course}: at least one Challenge reading route`);
      assert.deepEqual(challenge.map(g => g.generator), routed.filter(g => g.route.challenge).map(g => g.generator),
        `${course}: the Challenge source offers authored Challenge routes only`);
      for (const source of ['real', 'both', 'generated']) assert.ok(D.eligible(ctx, all, source).every(g => !g.challenge),
        `${course}: Challenge is opt-in`);
      for (const g of challenge) {
        assert.deepEqual(g.levels, [5], `${g.id}: a Challenge source never draws a lower level`);
        assert.equal(g.challenge, true);
        const wanted = new Set(g.parts[0].statements.map(st => st.code));
        for (const code of wanted) assert.ok(!D.eligible(ctx, new Set([...all].filter(s => s !== code)), 'challenge').includes(g),
          `${g.id}: Challenge never bypasses syllabus scope`);
        for (const id of g.route.contrast) assert.ok(ROUTES[id].challenge, `${g.id}: contrast must stay in the Challenge source`);
        assert.ok(g.route.decisions.every(x => x.evidence), `${g.id}: each Challenge decision has a printed clue to anchor it`);
      }
      for (const g of ctx.generated) if (ROUTES[g.generator]) assert.ok(g.route, `${course} ${g.generator}: its route names only the generator's own skills`);
      for (const g of routed) {
        served.add(g.generator);
        const plan = D.plan(g, { ctx, learned: all });
        assert.ok(plan.length === g.route.decisions.length && plan.every(s => s.kind === 'decision'), `${g.id}: a routed exercise is asked its decisions and nothing else`);
        assert.ok(g.route.decisions.some(x => x.skills.some(sk => g.parts[0].statements.includes(ctx.skillHome.get(sk)))), `${g.id}: some decision shows a statement of the exercise`);
        const steps = plan.map(spec => D.build(ctx, g, spec, all, D.rng(11), null));
        assert.ok(steps[0].think && steps.slice(1).every(s => !s.think), `${g.id}: only the first decision is thought about before the choices`);
        for (const step of steps) {
          assert.ok(D.mark(step, ['right']) && !D.mark(step, ['near1']) && !D.mark(step, ['near2']), `${g.id}: one choice is right`);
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
    const bigPool = D.eligible(ctx, all, 'real', 'big');
    assert.ok(bigPool.length > 150 && bigPool.length < ctx.questions.length, `${course}: big-part questions (${bigPool.length})`);
    assert.ok(bigPool.every(q => q.parts.some(D.isBig)), `${course}: big parts only serves questions with a big part`);
    assert.ok(D.plan(ctx.generated[0], { ctx, learned: all, focus: 'big' }).every(s => s.kind !== 'plan'), `${course}: no plan step on a generated exercise`);
    for (const q of ctx.questions) {
      const every = D.plan(q, { ctx, learned: all }), focused = D.plan(q, { ctx, learned: all, focus: 'big' });
      // The focus only chooses parts: it asks about the big ones and nothing else.
      assert.ok(focused.every(s => D.isBig(q.parts[s.part])), `${q.id}: only big parts are asked with the focus on big parts`);
      if (bigPool.includes(q)) assert.ok(focused.length, `${q.id}: a big-parts question asks something`);
      for (const p of q.parts) {
        const kinds = every.filter(s => s.part === p.index).map(s => s.kind);
        if (!D.isBig(p)) { assert.ok(!kinds.includes('plan'), `${q.id} ${p.label}: only a big part asks for the plan`); continue; }
        if (!kinds.includes('plan')) continue;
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
    for (const q of D.eligible(ctx, some, 'real', 'big')) for (const spec of D.plan(q, { ctx, learned: some, focus: 'big' }).filter(s => s.kind === 'plan'))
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
      const specs = D.plan(q, { ctx, learned: all }), mine = specs.filter(s => s.kind === 'signal');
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

console.log(`Question Dissector: ${steps} steps checked across four courses, ${reported} with what examiners report.`);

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
    const cards = D.plan(q, { ctx, learned }).map(spec => D.build(ctx, q, spec, learned, D.rng(41))).filter(s => s.reviewed);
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
  const big = D.plan(q, { ctx, learned, focus: 'big' }).map(spec => D.build(ctx, q, spec, learned, D.rng(41)));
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
    const plan = D.plan(q, { ctx, learned });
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
    const cards = D.plan(q, { ctx, learned }).map(s => D.build(ctx, q, s, learned, D.rng(9))).filter(s => s.reviewed);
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
    const cards = D.plan(q, { ctx, learned }).map(s => D.build(ctx, q, s, learned, D.rng(9))).filter(s => s.reviewed);
    assert.deepEqual(Object.fromEntries(cards.map(s => [q.parts[s.part].label, s.back == null ? null : q.parts[s.back].label])), expected, id);
    for (const card of cards.filter(s => s.kind === 'exam-decision')) {
      assert.equal(card.correct.length, 1);
      assert.ok(D.mark(card, card.correct));
      assert.ok(card.options.filter(o => !card.correct.includes(o.id)).every(o => o.reason && !D.mark(card, [o.id])));
    }
  }
  console.log('Question Dissector: nine reviewed representation and dependency choices.');
}

// "Show that" is the command term the subject reports name most. Where a part has no reviewed
// decision the general question is asked, once per question, with the two reported errors as the
// near misses; a reviewed decision still asks about that part's own mathematics.
{
  let general = 0, reviewed = 0;
  for (const id of ['aa-sl', 'aa-hl', 'ai-sl', 'ai-hl']) {
    const ctx = D.prepare(DATA, id, FIRST), learned = new Set(ctx.statements.map(s => s.code));
    for (const q of D.eligible(ctx, learned, 'real')) {
      const cards = D.plan(q, { ctx, learned }).map(s => D.build(ctx, q, s, learned, D.rng(9))).filter(s => s.signal === 'show-that');
      assert.ok(cards.filter(s => !s.reviewed).length <= 1, q.id + ': the general question is asked once');
      for (const card of cards) {
        // The general finding goes with the general question, not with a reviewed decision.
        assert.equal(card.report, card.reviewed ? null : D.REPORT.showThat, q.id);
        if (card.reviewed) { reviewed++; continue; }
        general++;
        const wrong = card.options.filter(o => !card.correct.includes(o.id));
        assert.ok(wrong.length === 2 && wrong.every(o => o.reason), q.id);
        assert.ok(wrong.some(o => /working back/.test(o.label)) && wrong.some(o => /check that it works/.test(o.label)), q.id + ': the near misses are the reported errors');
      }
    }
  }
  assert.ok(general > 200 && reviewed > 12, `show that: ${general} general, ${reviewed} reviewed`);
  console.log(`Question Dissector: “show that” asked ${general} times in general and ${reviewed} times as a reviewed decision, across course appearances.`);
}

// Same marks, different mathematical actions: direct reading versus brief substitution.
{
  let uses = 0;
  for (const id of ['aa-sl', 'aa-hl', 'ai-sl', 'ai-hl']) {
    const ctx = D.prepare(DATA, id, FIRST), learned = new Set(ctx.statements.map(s => s.code));
    for (const q of D.eligible(ctx, learned, 'real')) {
      for (const s of D.plan(q, { ctx, learned }).filter(s => s.kind === 'signal')) {
        const card = D.build(ctx, q, s, learned, D.rng(9));
        if (s.signal === 'write-down') { assert.ok(card.reviewed, q.id); uses++; }
        else assert.ok(!card.options.some(o => o.id === 'write-down'), q.id + ': no unrelated command-word foil');
      }
    }
  }
  assert.ok(uses > 0);
  const ctx = D.prepare(DATA, 'aa-sl', FIRST), learned = new Set(ctx.statements.map(s => s.code));
  const q = ctx.questions.find(q => q.id === 'aa-sl-2021-nov-tz0-p1-q05');
  const cards = D.plan(q, { ctx, learned }).map(s => D.build(ctx, q, s, learned, D.rng(61)));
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
    const plan = D.plan(q, { ctx: current, learned: scope });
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

// The page finds the Practice engine through practice.html. When Practice changed what it loads, the
// Dissector lost its generated exercises without any check failing, so both ends are checked here:
// the scripts are found, and loading them the way the page does gives the same exercises.
{
  const page = readFileSync(new URL('../practice.html', import.meta.url), 'utf8');
  const scripts = D.engineScripts(page).map(list => Object.fromEntries(list));
  const file = src => new URL('../' + src.split('?')[0], import.meta.url);
  for (const course of ['aa-sl', 'aa-hl', 'ai-sl', 'ai-hl']) {
    const files = scripts[0]['data-' + course].split(' ');
    assert.ok(files.length >= 3 && files.every(src => existsSync(file(src))), `${course}: Practice generator files listed on the loader`);
    const window = { QB_PRACTICE_PARTS: [] };
    const run = src => new Function('window', 'globalThis', 'QB_PRACTICE_PARTS', readFileSync(file(src), 'utf8')).call(window, window, window, window.QB_PRACTICE_PARTS);
    for (const s of scripts.slice(1)) run(s.src);
    files.forEach(run);
    const globalEngine = globalThis.QBEngine;
    globalThis.QBEngine = window.QBEngine;
    try { for (const [, register] of window.QB_PRACTICE_PARTS.sort((a, b) => a[0] - b[0])) register(); }
    finally { globalThis.QBEngine = globalEngine; }
    const ids = list => list.map(g => g.id).sort();
    assert.deepEqual(ids(window.QBEngine.generators({ course })), ids(globalEngine.generators({ course })), `${course}: the page's bundles hold every generator`);
  }
  assert.throws(() => D.engineScripts('<script src="assets/js/practice.js"></script>'), /practice-load/);
  console.log('Question Dissector: generated exercises load from the files practice.html lists, for each course.');
}

// A part starts at the text that introduces it, and the part before it stops there.
{
  const q = D.prepare(DATA, 'aa-sl', FIRST).questions.find(x => x.id === 'aa-sl-2026-may-tz1-p1-q07');
  const [b, c] = [q.parts[1], q.parts[2]];
  assert.ok(c.top < c.anchor.y - 0.02, 'the line "Consider the function g" belongs to (c)');
  assert.equal(D.regions(q, 2)[0].y0, c.top);
  assert.equal(D.regions(q, 1).at(-1).y1, c.top);
  for (const x of DATA.questions) x.parts.forEach((p, i) => {
    if (p.top === undefined) return;
    const before = x.parts[i - 1]?.anchor;
    assert.ok(before && p.top < p.anchor.y && (before.image < p.anchor.image || before.y < p.top), `${x.id} ${p.label}: a lead-in sits between two parts`);
  });
}
