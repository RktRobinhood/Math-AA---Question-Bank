/* dissector.js — the Question Dissector page (dissect.html).
   The rules are in dissector-core.js; this file draws them.
   - Left panel, as in Practice: the recognition depth and what the student has learned so far.
     Both are the student's choice. Nothing here is earned, unlocked or recorded as mastery:
     the panel's own settings and a tally for the visit are kept, and a correctly recognised part
     gives the Practice save a little recognition credit while its statement is below rank 3.
   - A real exam question is shown as it was printed. The student never solves it here, and this
     page has no markscheme, calculator, Scratchpad, lesson or formula panel (ADR-0007). */
(function () {
  'use strict';
  const D = window.QBDissector, DATA = window.AASL_DATA, COURSE = window.QB_COURSE;
  const app = document.getElementById('app');
  if (!D || !DATA || !app) return;
  const base = document.body.dataset.base || './';
  const KEY = 'qb-dissector';
  const FORMULAS = (window.QBPracticeFormulas && window.QBPracticeFormulas.formulas) || {};
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

  function h(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    n.append(...kids.flat().filter(Boolean));
    return n;
  }
  const chip = code => h('span', { class: `st c${String(code).split('.')[0]}`, text: code });
  function math(tex) {
    const el = h('span', { class: 'dx-math' });
    try { window.katex.render(tex, el, { throwOnError: false }); } catch (_) { el.textContent = tex; }
    return el;
  }

  // ── saved settings: per course, the depth and what has been learned ──────
  function readSaved() {
    try { const v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === 'object' && v.courses ? v : { courses: {} }; }
    catch (_) { return { courses: {} }; }
  }
  const saved = readSaved();
  function save() {
    saved.source = state.source; saved.calc = state.calc; saved.from = state.from; saved.focus = state.focus;
    saved.courses[state.course] = { depth: state.depth, learned: state.learned.size === state.ctx.statements.length ? null : [...state.learned] };
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (_) {}
  }

  const SOURCES = [['both', 'Exam questions and generated exercises'], ['real', 'Real exam questions only'], ['generated', 'Generated exercises only'], ['challenge', 'Challenge exercises only']];
  const state = { course: null, ctx: null, source: SOURCES.some(s => s[0] === saved.source) ? saved.source : 'both', engine: 'idle', calc: saved.calc !== false, from: [1, 2, 3].includes(saved.from) ? saved.from : 1, focus: saved.focus === 'big' ? 'big' : 'all', depth: 1, learned: new Set(), closed: new Set(), filter: '',
    item: null, order: [], orderKey: '', tally: { right: 0, asked: 0, credit: 0 }, known: new Set(), rand: D.rng((Date.now() ^ (Math.random() * 2 ** 31)) >>> 0) };

  function useCourse(id) {
    state.course = id;
    state.ctx = D.prepare(DATA, id, window.QB_FIRST_MARKS, window.QB_RESPONSE_EVIDENCE);
    // The Calculator Skills library's own catalogue for this course.
    try { state.ctx.lessons = D.lessons(window.CalculatorGuideModel.courseRows(id)); } catch (_) { state.ctx.lessons = []; }
    const mine = saved.courses[id] || {};
    const codes = new Set(state.ctx.statements.map(s => s.code));
    state.learned = new Set(Array.isArray(mine.learned) ? mine.learned.filter(c => codes.has(c)) : codes);
    state.depth = D.DEPTHS.some(d => d.id === mine.depth) ? mine.depth : 5;
    state.item = null; state.order = []; state.orderKey = ''; state.tally = { right: 0, asked: 0, credit: 0 }; state.known = known();
    render();
    useEngine();
  }

  /* Generated exercises come from the Practice engine. Its script list (the engine, then every
     generator file) is written into practice.html by the build, so it is read from there rather
     than kept as a second list. It is fetched only when generated exercises are wanted. */
  let engineReady = null;
  function loadEngine() {
    if (engineReady) return engineReady;
    engineReady = fetch(base + 'practice.html').then(r => { if (!r.ok) throw new Error('practice.html ' + r.status); return r.text(); }).then(html => {
      const srcs = [...html.matchAll(/<script src="(assets\/js\/(?:question-types\.js|engine\/)[^"]*)"><\/script>/g)].map(m => m[1]);
      if (srcs.length < 4) throw new Error('No Practice engine scripts found');
      return Promise.all(srcs.map(src => new Promise((ok, fail) => {
        const el = document.createElement('script');
        el.src = base + src; el.async = false; el.onload = ok; el.onerror = () => fail(new Error('Could not load ' + src));
        document.head.append(el);
      })));
    }).then(() => { if (!window.QBEngine) throw new Error('Practice engine missing'); return window.QBEngine; });
    return engineReady;
  }
  /* The Practice save, opened through the Practice engine. The Dissector only ever adds
     recognition credit (capped at rank 3 by the engine) and reads which statements have reached
     that cap, so their easy steps can be left out. It records no attempt and no answer. */
  const practice = { course: null, book: null, shared: null };
  function known() {
    const out = new Set();
    if (practice.book && practice.course === state.course) for (const s of state.ctx.statements) if (practice.book.recognised(s.code)) out.add(s.id);
    return out;
  }
  function credit(statements) {
    if (!practice.book || practice.course !== state.course) return [];
    return statements.map(s => practice.book.recognise(s.code)).filter(Boolean);
  }
  function useEngine() {
    if (practice.course === state.course && (state.source === 'real' || state.ctx.generated.length)) return;
    const course = state.course;
    if (state.source !== 'real') state.engine = 'loading';
    loadEngine().then(E => {
      if (state.course !== course) return;
      if (practice.course !== course) {
        practice.book = E.learner.createLearner({ course, catalogue: window.QB_TYPES, state: practice.shared || undefined });
        practice.shared = practice.book.state; practice.course = course;
        state.known = known();
      }
      if (state.source === 'real') return;
      state.ctx.generated = D.generated(state.ctx, E.generators({ course }), window.QB_DISSECTOR_ROUTES);
      state.engine = 'ready';
    }, () => { state.engine = 'failed'; }).then(() => { if (state.course !== course) return; if (!state.item || state.item.finished) render(); else syncPanel(); });
  }

  const pool = () => D.eligible(state.ctx, state.learned, activeDepth(), state.source, state.known, state.focus);
  const activeDepth = () => state.source === 'challenge' ? D.DEPTHS.find(d => d.adaptive).id : state.depth;
  const depthInfo = () => D.DEPTHS[activeDepth() - 1];

  // Every eligible question comes up once before any comes up again.
  function draw() {
    const list = pool();
    const key = [state.depth, state.source, state.focus, state.ctx.generated.length, state.known.size, ...[...state.learned].sort()].join('|');
    if (key !== state.orderKey || !state.order.length) {
      const last = state.item && state.item.q.id;
      state.order = D.shuffle(list.map(q => q.id), state.rand);
      if (state.order.length > 1 && state.order[state.order.length - 1] === last) state.order.reverse();
      state.orderKey = key;
    }
    // With both sources, each has an even chance, so the larger one does not crowd out the other.
    const want = state.source === 'both' && state.rand() < 0.5 ? 'generated' : 'real';
    const byId = new Map(list.map(q => [q.id, q]));
    let at = state.order.length - 1;
    if (state.source === 'both') for (let i = state.order.length - 1; i >= 0; i--) if (byId.get(state.order[i]).origin === want) { at = i; break; }
    // The walk-through leans a little toward questions with a start-point, where the first move is
    // a rule to choose and the answer can say what the part gave that made it fit.
    if (depthInfo().adaptive && state.rand() < 0.3) {
      const ready = q => q.origin === 'real' && q.parts.some(D.startable);
      for (let i = state.order.length - 1; i >= 0; i--) if (ready(byId.get(state.order[i]))) { at = i; break; }
    }
    // A generated exercise in the walk-through is more often one with a reading route, where
    // there is more than one decision to make.
    if (depthInfo().adaptive && byId.get(state.order[at])?.origin === 'generated' && !byId.get(state.order[at]).route && state.rand() < 0.6) {
      for (let i = state.order.length - 1; i >= 0; i--) if (byId.get(state.order[i]).route) { at = i; break; }
    }
    const [id] = state.order.splice(at, 1);
    return byId.get(id) || null;
  }
  // The exercise itself: a level the generator has, and a fresh set of numbers.
  function makeExercise(q) {
    const level = q.levels[Math.floor(state.rand() * q.levels.length)];
    return window.QBEngine.make({ generator: q.generator, course: state.course, level, seed: Math.floor(state.rand() * 1e6) });
  }

  // The first routed exercise a route's contrast names that the current settings allow.
  function contrastOf(q) {
    if (!q.route) return null;
    const list = pool();
    // One the student has not just come from: a chain of matched exercises does not loop.
    const seen = (state.item && state.item.chain) || [];
    for (const g of q.route.contrast) { const hit = list.find(x => x.generator === g && x.route && !seen.includes(g)); if (hit) return hit; }
    return null;
  }
  function start(chosen) {
    const matched = Boolean(chosen && chosen.origin);
    const chain = matched && state.item ? [...(state.item.chain || []), state.item.q.generator] : [];
    let q = matched ? chosen : draw(), made = null;
    for (let tries = 0; q && q.origin === 'generated' && !made && tries < 5; tries++) {
      try { made = makeExercise(q); } catch (_) { q = draw(); }
    }
    if (q && q.origin === 'generated' && !made) q = null;
    if (!q) { state.item = null; render(); return; }
    // AI allows a calculator on every paper; in AA it depends on the paper, or on the exercise.
    const allowed = state.calc && (!state.ctx.course.papers.some(p => p.calculator === false) || (made ? made.calculator === true : q.calculator));
    const specs = D.plan(q, activeDepth(), { ctx: state.ctx, learned: state.learned, allowed, from: state.from, known: state.known, focus: state.focus });
    state.item = { q, made, chain, from: state.from, focus: state.focus, depth: activeDepth(), learned: new Set(state.learned), specs, i: 0, step: null, picked: new Set(), answered: false, ok: null, helped: false, results: [], credits: [], finished: false, chosenRule: null };
    openStep();
    render();
    window.scrollTo({ top: 0 });
    focusPart();
  }
  function openStep() {
    const it = state.item;
    it.step = D.build(state.ctx, it.q, it.specs[it.i], it.learned, state.rand, it.chosenRule);
    it.picked = new Set(); it.answered = false; it.ok = null; it.helped = false; it.thought = !it.step.think;
  }
  // The choices of a route's first decision appear once the student has an answer in mind.
  function think() {
    const it = state.item;
    if (!it || it.thought) return;
    it.thought = true; render();
    const first = app.querySelector('.dx-opt'); if (first) first.focus({ preventScroll: true });
  }
  // Help before answering: what each rule on offer needs. The step can still be answered, but it
  // no longer counts as recognised alone, and the "why does it fit" step it gave away is dropped.
  function help() {
    const it = state.item;
    if (!it || it.answered || it.helped || it.step.kind !== 'rule') return;
    it.helped = true;
    const next = it.specs[it.i + 1];
    if (next && next.kind === 'match' && next.part === it.step.part) it.specs.splice(it.i + 1, 1);
    render();
    const first = app.querySelector('.dx-opt'); if (first) first.focus({ preventScroll: true });
  }
  function answer() {
    const it = state.item;
    if (it.answered || !it.picked.size) return;
    it.ok = D.mark(it.step, [...it.picked]);
    it.answered = true;
    if (it.step.kind === 'rule') it.chosenRule = [...it.picked][0];
    it.results.push({ step: it.step, ok: it.ok, helped: it.helped, picked: [...it.picked] });
    state.tally.asked++; if (it.ok) state.tally.right++;
    // A part is recognised when every step asked about it was right and none was answered with
    // help. Credit goes only to the statements those answers showed: the one named, or the home of
    // the skill or rule chosen. A tag of the part that was never asked about earns nothing.
    const nextSpec = it.specs[it.i + 1];
    if (!nextSpec || nextSpec.part !== it.step.part) {
      const part = it.q.parts[it.step.part], mine = it.results.filter(r => r.step.part === it.step.part);
      const showed = [...new Set(mine.flatMap(r => D.shown(state.ctx, part, r.step)))];
      if (mine.every(r => r.ok && !r.helped) && showed.length) {
        const got = credit(showed);
        it.credits.push(...got);
        state.tally.credit += got.filter(c => !(c.capped && c.from === c.to && !c.score)).length;
        if (got.some(c => c.capped)) state.known = known();
      }
    }
    render();
    const next = app.querySelector('.dx-next');
    if (next) next.focus({ preventScroll: true });
    // Quick-fire keeps moving: a right answer goes on by itself. A wrong one waits to be read.
    if (it.ok && D.DEPTHS[it.depth - 1].mode === 'quick') { const step = it.step; setTimeout(() => { if (state.item === it && it.step === step && it.answered) advance(); }, 900); }
  }
  function advance() {
    const it = state.item;
    if (!it || !it.answered) return;
    if (it.i + 1 < it.specs.length) { const was = it.step.part; it.i++; openStep(); render(); focusPart(it.step.part !== was); focusPrompt(); return; }
    if (D.DEPTHS[it.depth - 1].mode === 'quick') { start(); return; }
    it.finished = true; render();
    app.querySelector('.dx-summary .dx-prompt')?.focus();
  }
  function pick(id) {
    const it = state.item;
    if (!it || it.answered || !it.thought) return;
    if (!it.step.multi) { it.picked = new Set([id]); answer(); return; }
    it.picked.has(id) ? it.picked.delete(id) : it.picked.add(id);
    render();
  }
  const wide = () => matchMedia('(min-width: 1101px)').matches;
  function focusPart(newPart) {
    // Beside the card on a wide screen the marked part is brought into view. On a narrow one the
    // card is below the question: a new part is brought to the top so it is read before the
    // choices under it, and otherwise the page stays where the student is answering.
    const first = app.querySelector('.dx-paper .region.on');
    if (!first) return;
    const box = first.getBoundingClientRect();
    if (wide()) { if (box.top < 70 || box.bottom > innerHeight - 20) first.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    else if (newPart) window.scrollTo({ top: Math.max(0, scrollY + box.top - 72), behavior: 'smooth' });
  }
  // After "Next step" the keyboard and a screen reader land on the new prompt, not the page body.
  function focusPrompt() {
    const prompt = app.querySelector('.dx-prompt');
    if (prompt) prompt.focus({ preventScroll: true });
  }
  // Bring a part of the printed question into view and mark it briefly: the part a "hence" refers
  // back to, or the part being asked about when the card has scrolled away from it.
  function showPart(index) {
    const it = state.item, p = it && it.q.parts[index];
    if (!p || !p.anchor) return;
    const full = app.querySelectorAll('.dx-paper .dx-page-full')[p.anchor.image];
    if (!full) return;
    const box = full.getBoundingClientRect(), next = it.q.parts[index + 1];
    const y1 = next && next.anchor && next.anchor.image === p.anchor.image ? next.anchor.y : it.q.end && it.q.end.image === p.anchor.image ? it.q.end.y : 1;
    window.scrollTo({ top: Math.max(0, scrollY + box.top + box.height * p.anchor.y - 90), behavior: 'smooth' });
    if (index === it.step.part) return;
    app.querySelectorAll('.dx-ref').forEach(x => x.remove());
    const mark = h('span', { class: 'region on dx-ref', style: `top:${(p.anchor.y * 100).toFixed(2)}%;height:${(Math.max(y1 - p.anchor.y, 0.01) * 100).toFixed(2)}%` });
    full.append(mark);
    setTimeout(() => mark.remove(), 4000);
  }

  // ── what a part's tags are, shown after an answer ────────────────────────
  // The student wording first, then the syllabus's own title so the two can be matched up.
  function statementLine(s) {
    const said = D.statementWords(s);
    return h('span', { class: 'dx-tag' }, chip(s.code), h('span', {}, h('span', { text: said }),
      said === s.title ? null : h('span', { class: 'dx-syllabus', text: `In the syllabus: ${s.title}` })));
  }
  function ruleCard(id) {
    const rule = D.START[id], f = rule.formula && FORMULAS[rule.formula];
    const tex = rule.tex || (f && f[1]);
    return h('div', { class: 'dx-rule' }, h('b', { text: rule.label }), tex ? math(tex) : null);
  }
  function reveal(step, part) {
    const it = state.item, picked = [...it.picked][0];
    if (step.kind === 'topic') {
      const t = state.ctx.topics.find(x => x.id === part.topics[0]);
      return [h('p', { text: `Topic ${t.id}: ${t.name}` }), h('div', { class: 'dx-tags' }, part.statements.map(statementLine))];
    }
    if (step.kind === 'statement') return [h('div', { class: 'dx-tags' }, part.statements.map(statementLine))];
    // Each skill with what in a question points to it, where that has been written. After a wrong
    // choice the skill that was picked is explained the same way, so the two can be told apart.
    if (step.kind === 'skill') {
      const wrong = !it.ok && step.options.find(o => o.id === picked);
      const line = (id, name) => h('li', null, h('b', { text: name }), D.clue(id) ? h('span', { class: 'dx-clue', text: ' ' + D.clue(id) }) : null);
      return [
        h('ul', { class: 'dx-skills' }, part.skills.map(s => line(s.id, s.name))),
        wrong && D.clue(wrong.id) ? h('p', { class: 'dx-whynot' }, h('b', { text: `You chose “${wrong.label}”. ` }), `That fits when: ${D.clue(wrong.id)}`) : null,
        h('div', { class: 'dx-tags' }, part.statements.map(statementLine))];
    }
    // A decision of a reading route: why the right choice fits, and why the one picked does not.
    if (step.kind === 'decision') {
      const wrong = !it.ok && step.options.find(o => o.id === picked);
      return [h('p', { class: 'dx-right-said', text: step.options.find(o => step.correct.includes(o.id)).label + '.' }),
        h('p', { class: 'dx-fits' }, h('b', { text: 'Why: ' }), step.because),
        wrong && wrong.why ? h('p', { class: 'dx-whynot' }, h('b', { text: `You chose “${wrong.label}”. ` }), wrong.why) : null];
    }
    // How a markscheme words the method mark for choosing the rule. It is the general wording, the
    // same for every question: this question's own markscheme is never opened or quoted.
    if (step.kind === 'rule') {
      // Where the next step asks why the rule fits, the reason is not given away here.
      const asksWhy = (it.specs[it.i + 1] || {}).kind === 'match' && it.specs[it.i + 1].part === step.part;
      const wrong = !asksWhy && !it.ok && step.options.find(o => o.id === picked);
      return [...step.accepted.map(ruleCard),
        // What the part gave that makes the rule fit, and what the rule that was picked would have needed.
        asksWhy ? null : h('p', { class: 'dx-fits' }, h('b', { text: 'It fits because: ' }), step.accepted.map(id => D.START[id].why).join(' Or: ')),
        wrong ? h('p', { class: 'dx-whynot' }, h('b', { text: `You chose “${wrong.label}”. ` }), `That needs: ${wrong.needs.charAt(0).toLowerCase() + wrong.needs.slice(1)}. Check the part for that before using it.`) : null,
        h('p', { class: 'dx-examiner' }, h('b', { text: 'How it is marked. ' }),
          `“${[...new Set(step.accepted.map(id => D.START[id].credit))].join('” or “')}” (M1): a mark for choosing the rule, before any answer.`),
        // The first step read from this part's markscheme, in words only: no value, working or answer.
        // Only a reading a teacher has checked is called what the markscheme credits.
        part.first ? h('p', { class: 'dx-examiner' }, h('b', { text: part.first.reviewed ? 'This markscheme credits first: ' : 'One way to start: ' }),
          [part.first.step, ...part.first.or].map(x => `“${x}”`).join(' or ') + '.',
          part.first.reviewed ? null : h('span', { class: 'muted', text: ' Read from the markscheme by machine and not yet checked by a teacher; another correct start may also be credited.' })) : null];
    }
    // The words are quoted from the question's own text; what they mean is general exam knowledge.
    if (step.kind === 'signal' || step.kind === 'exam-decision') {
      if (step.reading) {
        const wrong = !it.ok && step.options.find(o => o.id === picked);
        const back = step.back != null ? it.q.parts[step.back] : null;
        return [h('p', { class: 'dx-fits', text: step.says }),
          back?.anchor ? h('button', { class: 'link dx-back', type: 'button', text: `Show part (${back.label})`, onclick: () => showPart(back.index) }) : null,
          wrong?.reason ? h('p', { class: 'dx-whynot', text: wrong.reason }) : null];
      }
      const wrong = !it.ok && D.SIGNAL(picked);
      // "Hence" points back at an earlier result: name the part before, and offer to show it.
      const back = /^hence/.test(step.signal) && !step.intro && part.index > 0 ? it.q.parts[part.index - 1] : null;
      return [
      h('p', null, h('b', { text: `“${step.quote}” ` }), step.says),
      wrong && wrong.cue ? h('p', { class: 'dx-whynot' }, h('b', { text: `You chose “${wrong.means}”. ` }), `That is what ${wrong.cue} would tell you.`) : null,
      back && back.label ? h('p', { class: 'dx-back' }, `Check which earlier result this part needs. You can look back at the previous part. `,
        back.anchor ? h('button', { class: 'link', type: 'button', text: `Show part (${back.label})`, onclick: () => showPart(back.index) }) : null) : null,
      h('p', { class: 'muted', text: `Find the words in ${step.intro ? 'the opening of the question' : 'the part'}. The text was read from the image by machine, so check it against the page.` })];
    }
    // The part's method line from the reviewed tags, in chunks. It names what to do, in order; the
    // working, the answer and the markscheme stay out.
    if (step.kind === 'plan') return [
      step.chunks.length > 1 ? h('ol', { class: 'dx-plan' }, step.chunks.map(c => h('li', { text: c }))) : h('p', { class: 'dx-plan-one', text: step.chunks[0] }),
      h('p', { class: 'muted', text: `${step.marks} marks, so several lines of working. Method marks are given for starting: write the first move down even if you cannot see the end yet.` })];
    // The lesson is named. Only a generated exercise links to it: nothing opens a lesson from a real exam question.
    if (step.kind === 'calc') return [
      h('p', { class: 'muted', text: `Calculator Skills taught with ${part.statements.map(s => s.code).join(' and ')}. This ${state.item.made ? 'exercise' : 'part'} may not need every one.` }),
      h('ul', { class: 'dx-skills dx-lessons' }, step.lessons.map(l => h('li', null,
        state.item.made ? h('a', { class: 'link', href: `${base}calculator-skills/${l.id}?course=${state.course}`, text: l.title }) : h('b', { text: l.title }),
        l.about ? h('span', { class: 'muted', text: ' ' + l.about }) : null)))];
    return [h('p', { text: D.START[step.rule].why })];
  }

  // ── the question as printed, with the current part marked ────────────────
  function mx(str, tag) {
    const node = document.createElement(tag || 'span');
    for (const seg of window.QBEngine.segments(String(str == null ? '' : str))) {
      if (!seg.math) { node.append(seg.text); continue; }
      const m = document.createElement('span');
      try { m.innerHTML = window.katex.renderToString(seg.text, { throwOnError: false }); } catch (_) { m.textContent = seg.text; }
      node.append(m);
    }
    return node;
  }
  // A generated exercise as Practice words it, with nothing to type and no solution.
  function exercise(g, at, revealThrough = false) {
    const table = g.table ? h('div', { class: 'dx-table-wrap' }, h('table', { class: 'dx-table' },
      g.table.head ? h('thead', null, h('tr', null, g.table.head.map(c => mx(c, 'th')))) : null,
      h('tbody', null, g.table.rows.map(r => h('tr', null, r.map((c, i) => mx(c, i ? 'td' : 'th'))))))) : null;
    let graph = null;
    if (g.graph) {
      graph = h('div', { class: 'graph', role: 'img', 'aria-label': g.graph.alt || 'Diagram' });
      try { graph.innerHTML = window.QBEngine.graph.toSVG(g.graph, g.graph.compact === true ? { width: 320, height: 240 } : { width: 420, height: 320 }); } catch (_) { graph = null; }
    }
    const lettered = g.parts.length > 1;
    const shown = revealThrough && at ? g.parts.slice(0, g.parts.findIndex(p => p.label === at) + 1) : g.parts;
    return h('div', { class: 'dx-exercise' },
      g.stem ? Object.assign(mx(g.stem, 'div'), { className: 'stem' + (at === 'stem' ? ' dx-ex-on' : '') }) : null, table, graph,
      shown.map(p => h('div', { class: 'dx-ex-part' + (at === p.label ? ' dx-ex-on' : '') }, lettered ? h('b', { text: `(${p.label})` }) : null, mx(p.prompt, 'span'), h('span', { class: 'mono dx-ex-marks', text: `[${p.marks}]` }))));
  }

  // Where each part really starts on a page. The archive anchors a part at the line that carries its
  // label, but the part also owns the lines between the previous part's marks line and that label:
  // its "(b)" heading and any lead-in text. The previous part's marks line is found by its "[n]" in
  // the right margin, and the part starts on the first blank row under it.
  const TOPS = new Map();
  function partTops(img, q, im) {
    if (TOPS.has(img.src)) return TOPS.get(img.src);
    const tops = {};
    try {
      const W = img.naturalWidth, H = img.naturalHeight;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
      const mw = Math.ceil(W * 0.05);
      const margin = g.getImageData(Math.floor(W * 0.935), 0, mw, H).data, all = g.getImageData(0, 0, W, H).data;
      const ink = (data, w, y) => { for (let x = 0, n = y * w * 4; x < w; x++, n += 4) if (data[n] * 0.299 + data[n + 1] * 0.587 + data[n + 2] * 0.114 < 140) return true; return false; };
      q.parts.forEach((p, k) => {
        const prev = k ? q.parts[k - 1].anchor : null;
        if (!prev || !p.anchor || p.anchor.image !== im) return;
        const y = Math.floor(p.anchor.y * H), lo = prev.image === im ? Math.floor(prev.y * H) : 0;
        let r = -1;
        for (let row = y - 3; row >= lo; row--) if (ink(margin, mw, row)) { r = row; break; }
        if (r < 0) { if (prev.image !== im) tops[k] = 0; return; }
        while (r < y && ink(all, W, r)) r++;
        tops[k] = r / H;
      });
    } catch (e) { /* the archive's own anchors are used instead */ }
    TOPS.set(img.src, tops);
    return tops;
  }

  function paper(q, partIndex, opening = false) {
    const pct = x => `${+(x * 100).toFixed(2)}%`;
    // While a question is being worked through, it is shown only as far as the part the student
    // is on: the setup and part (a) first, then each later part as it is reached.
    const part = partIndex === null ? null : q.parts[partIndex];
    const next = part ? q.parts[partIndex + 1] : null;
    const until = next && next.anchor ? next.anchor.image : q.end && q.end.y > 0 ? q.end.image : q.images.length - 1;
    return h('div', { class: 'real-q dx-paper' }, q.images.slice(0, until + 1).map((src, im) => {
      const page = h('div', { class: 'qpage' });
      const img = h('img', { src: base + src, alt: `Exam question, page ${im + 1}`, loading: im ? 'lazy' : null });
      const full = h('div', { class: 'dx-page-full' }, img);
      const layout = () => {
        if (!img.naturalWidth) return;
        const W = img.naturalWidth, H = img.naturalHeight, tops = partTops(img, q, im);
        // Where the page stops: at the next part while working through, otherwise just above the
        // printed working space under the question. A tightly cut image has none and is left whole.
        let stop = 1;
        if (next && next.anchor) { if (next.anchor.image === im) stop = tops[partIndex + 1] !== undefined ? tops[partIndex + 1] + 0.003 : Math.max(next.anchor.y - 0.012, 0); }
        else if (q.end && q.end.y > 0 && q.end.image === im && (1 - q.end.y) * H > 0.04 * W) stop = Math.max(q.end.y - 0.003, 0.001);
        page.hidden = stop < 0.01;
        if (stop < 1) { page.style.aspectRatio = `${W} / ${Math.max(1, Math.round(H * stop))}`; page.classList.add('dx-cropped'); }
        // The part being asked about is marked, from its first line to its last.
        full.querySelectorAll('.region').forEach(x => x.remove());
        if (opening && part?.anchor) {
          const y1 = im < part.anchor.image ? stop : im === part.anchor.image ? Math.max(part.anchor.y - 0.006, 0) : 0;
          if (y1 > 0) full.append(h('span', { class: 'region on dx-opening-region', style: `top:0;height:${pct(y1)}` }));
        } else if (part && part.anchor && im >= part.anchor.image) {
          const y0 = im > part.anchor.image ? 0 : Math.max((tops[partIndex] !== undefined ? tops[partIndex] : part.anchor.y) - 0.002, 0);
          const y1 = stop < 1 ? stop : q.end && q.end.image === im ? q.end.y : 1;
          if (y1 > y0) full.append(h('span', { class: 'region on', style: `top:${pct(y0)};height:${pct(y1 - y0)}` }));
        }
      };
      img.addEventListener('load', () => { layout(); if (im === (part && part.anchor ? part.anchor.image : -1)) focusPart(); }); layout();
      page.append(full);
      return page;
    }));
  }

  // ── the step card ────────────────────────────────────────────────────────
  const RESPONSE_TYPES = {
    read: 'Read a value', evaluate: 'Evaluate', model: 'Set up a model',
    establish: 'Show a result', construct: 'Build the requested result', justify: 'Give a reason',
  };
  const MARK_TYPES = { M: 'Method', A: 'Answer or accuracy', R: 'Reasoning' };
  function responseEvidence(row) {
    const list = entries => h('ul', { class: 'dx-answer-list' }, entries.map(([code, count, text, visibility]) =>
      h('li', null, h('b', { text: `${MARK_TYPES[code]} · ${plural(count, 'mark')}: ` }), text,
        visibility === 'implied' ? h('span', { class: 'muted', text: ' (This may be implied by other working.)' }) : null)));
    const routes = row.routes ? [
      h('p', { class: 'dx-answer-write', text: 'These are alternatives. You only need one valid method.' }),
      ...row.routes.map(route => h('details', { class: 'dx-answer-route' },
        h('summary', { text: route.title }), list(route.evidence))),
    ] : list(row.evidence);
    return h('details', { class: 'dx-help dx-answer-evidence' },
      h('summary', { text: 'What earns the marks?' }),
      h('p', { class: 'dx-answer-write' }, h('b', { text: RESPONSE_TYPES[row.demand] + ': ' }), row.write),
      routes);
  }
  function stepCard(it) {
    const step = it.step, part = it.q.parts[step.part];
    const earlier = step.back != null ? it.q.parts[step.back] : null;
    const dissect = D.DEPTHS[it.depth - 1].mode === 'dissect';
    const here = step.kind === 'decision' ? `${STAGES[step.stage]} · ${step.at === 'stem' ? 'the opening' : `part (${step.at})`} · step ${it.i + 1} of ${it.specs.length}` : `${dissect && step.kind !== 'topic' ? (part.label ? `Part (${part.label})` : it.made ? 'Exercise' : 'Question') + ' · ' + (!it.made && part.marks > 0 ? `${plural(part.marks, 'mark')} · ` : '') : ''}step ${it.i + 1} of ${it.specs.length}`;
    const options = step.options.map((o, i) => {
      const on = it.picked.has(o.id), right = step.correct.includes(o.id);
      const cls = ['opt', 'dx-opt', on && 'sel', it.answered && right && 'dx-right', it.answered && on && !right && 'dx-wrong'].filter(Boolean).join(' ');
      const f = o.formula && FORMULAS[o.formula], tex = o.tex || (f && f[1]);
      return h('button', { class: cls, type: 'button', disabled: it.answered, 'aria-pressed': String(on), 'data-option': o.id, onclick: () => pick(o.id) },
        h('b', { class: 'mono', text: String(i + 1) }),
        h('span', { class: 'dx-opt-body' + (step.kind === 'plan' ? ' dx-opt-plan' : '') }, o.code ? chip(o.code) : null, h('span', { text: o.label }), tex ? math(tex) : null,
          it.helped && o.needs ? h('span', { class: 'dx-needs', text: `Needs: ${o.needs.charAt(0).toLowerCase() + o.needs.slice(1)}` }) : null),
        it.answered && right ? h('span', { class: 'dx-mark', 'aria-label': 'correct', text: '✓' }) : null,
        it.answered && on && !right ? h('span', { class: 'dx-mark', 'aria-label': 'not this one', text: '✗' }) : null);
    });
    const last = it.i + 1 === it.specs.length;
    // Where the student is in the question: one marker per part, in printed order.
    const trail = dissect && it.q.parts.length > 1 ? h('ol', { class: 'dx-trail', 'aria-label': 'Parts of this question' }, it.q.parts.map(p => {
      const mine = it.results.filter(r => r.step.part === p.index);
      const at = !it.specs.some(x => x.part === p.index) ? 'skip' : p.index === step.part ? 'now' : p.index < step.part ? (mine.every(r => r.ok) ? 'done' : 'missed') : 'todo';
      return h('li', { class: 'dx-trail-' + at, 'aria-current': at === 'now' ? 'step' : null,
        title: at === 'skip' ? `Not asked: ${plural(p.marks, 'mark')}` : at === 'now' ? 'The part you are on' : at === 'done' ? 'Every step right' : at === 'missed' ? 'Not every step was right' : 'Still to come', text: `(${p.label})` });
    })) : null;
    return h('section', { class: 'qcard dx-card', 'aria-live': 'polite' },
      trail,
      h('div', { class: 'cap dx-where', text: here }),
      it.made || !part.anchor ? null : h('button', { class: 'link dx-toq', type: 'button', text: '↑ Back to the question', onclick: () => showPart(step.part) }),
      h('h2', { class: 'dx-prompt', tabindex: '-1', text: step.prompt }),
      !it.answered && earlier?.anchor ? h('button', { class: 'link dx-back', type: 'button', text: `Show part (${earlier.label})`, onclick: () => showPart(earlier.index) }) : null,
      step.proofTip && !it.answered ? h('details', { class: 'dx-help dx-proof-tip' },
        h('summary', { text: 'What does “show that” mean?' }),
        h('p', { text: 'The result is a target, not a premise. Start from what is given. If you work backwards, check that each step is reversible or write the reasoning forward.' }),
        h('p', { text: 'If a later part needs the printed result, use it there even if you could not prove it.' })) : null,
      it.thought ? h('div', { class: 'opts dx-opts' }, options)
        : h('div', { class: 'dx-think' }, h('p', { class: 'muted', text: 'Look at the marked part of the exercise and decide on your own answer first.' }),
          h('button', { class: 'btn dx-show', type: 'button', text: 'I have an answer · show the choices', onclick: think })),
      step.kind === 'rule' && !it.answered ? (it.helped
        ? h('p', { class: 'muted dx-helped', text: 'Shown: what each rule needs. This step now counts as answered with help.' })
        : h('button', { class: 'link dx-help', type: 'button', text: 'Not sure? Show what each rule needs', onclick: help })) : null,
      step.multi && !it.answered ? h('button', { class: 'btn dx-check', type: 'button', disabled: it.picked.size === 0, text: 'Check', onclick: answer }) : null,
      it.answered ? h('div', { class: 'dx-feedback' },
        h('p', { class: `verdict ${it.ok ? 'ok' : 'no'}`, text: it.ok ? (it.helped ? 'Yes, with help.' : 'Yes.') : step.multi ? 'Not quite. This part is tagged:' : step.kind === 'calc' ? 'Not this time.'
          : step.kind === 'rule' && part.first && !part.first.reviewed ? 'Not the start we have for this part. We have:' : (step.kind === 'decision' || step.kind === 'exam-decision') ? 'Not this time.' : 'Not this time. It is:' }),
        reveal(step, part),
        !it.made && D.DEPTHS[it.depth - 1].adaptive && step.reviewed && part.response ? responseEvidence(part.response) : null,
        h('div', { class: 'dx-after' },
          h('button', { class: 'btn dx-next', type: 'button', text: !last ? 'Next step' : dissect ? 'Review dissection' : 'Next question', onclick: advance }))) : null);
  }

  // What the recognised parts added to Practice, one line per statement.
  function creditLines(it) {
    const by = new Map();
    for (const c of it.credits) by.set(c.unit, c);
    if (!by.size) return null;
    return h('ul', { class: 'dx-credit' }, [...by.values()].map(c => h('li', null, chip(c.unit), ' ',
      c.capped ? (c.to > c.from ? `Practice rank ${c.to} reached. ` : '') + 'Recognition adds nothing more here: do the mathematics in Practice to go further.'
        : `Recognition credit: ${c.score} of ${c.need} toward Practice rank ${c.to + 1}.`)));
  }
  const STAGES = { notice: 'Notice', choose: 'Choose', check: 'Check' };
  function reviewDecision(r) {
    const { step, picked, ok, helped } = r;
    const correct = step.options.filter(o => step.correct.includes(o.id));
    const selected = picked.map(id => step.options.find(o => o.id === id)).filter(Boolean);
    const reason = step.because || step.says
      || (step.kind === 'skill' ? D.clue(correct[0]?.id) : null)
      || (step.kind === 'rule' ? (step.accepted || []).map(id => D.START[id].why).join(' Or: ') : null)
      || (step.kind === 'match' ? D.START[step.rule]?.why : null);
    const near = selected.filter(o => !step.correct.includes(o.id)).map(o => o.reason || o.why).filter(Boolean);
    const labels = (options, separator) => options.map(o => o.label).join(separator);
    const verdict = !ok ? 'Needs review' : helped ? 'Right with help' : 'Correct';
    return h('li', { class: 'dx-review-step ' + (!ok ? 'dx-review-missed' : helped ? 'dx-review-assisted' : 'dx-review-correct') },
      h('div', { class: 'dx-review-line' },
        h('b', { text: step.prompt }),
        h('span', { class: !ok ? 'dx-bad' : helped ? 'dx-helpedmark' : 'dx-good', text: verdict })),
      !ok && selected.length ? h('p', { class: 'dx-review-choice' }, h('b', { text: 'You chose: ' }), labels(selected, '; ')) : null,
      correct.length ? h('p', null, h('b', { text: correct.length > 1 ? (step.multi ? 'Correct choices: ' : 'Valid choices: ') : 'What fits: ' }),
        labels(correct, step.multi ? '; ' : ' or ')) : null,
      reason ? h('p', { class: 'dx-review-reason', text: reason }) : null,
      near.length ? h('p', { class: 'dx-review-reason', text: near.join(' ') }) : null);
  }

  function summary(it) {
    const next = contrastOf(it.q);
    const right = it.results.filter(r => r.ok && !r.helped).length;
    const helped = it.results.filter(r => r.ok && r.helped).length;
    const missed = it.results.filter(r => !r.ok).length;
    const rows = it.q.parts.map(p => {
      const mine = it.results.filter(r => r.step.part === p.index);
      const covered = mine.length > 0;
      const title = p.label ? `Part (${p.label})` : it.made ? 'Exercise' : 'Question';
      return h('li', { class: 'dx-sum-part' + (covered ? '' : ' dx-sum-skipped') },
        h('div', { class: 'dx-sum-head' }, h('h3', { text: title + (!it.made && p.marks > 0 ? ` · ${plural(p.marks, 'exam mark')}` : '') }),
          covered ? null : h('span', { class: 'muted', text: 'Not covered in this round' })),
        covered ? h('ol', { class: 'dx-review-steps' }, mine.map(reviewDecision)) : null,
        !it.made && covered && D.DEPTHS[it.depth - 1].adaptive && p.response && mine.some(r => r.step.reviewed) ? responseEvidence(p.response) : null);
    });
    return h('section', { class: 'qcard dx-card dx-summary' },
      h('h2', { class: 'dx-prompt', tabindex: '-1', text: 'Dissection review' }),
      h('p', { class: 'dx-review-total', text: [`${right} correct`, ...(helped ? [`${helped} right with help`] : []), `${missed} to review`].join(' · ') }),
      h('ol', { class: 'dx-sum', 'aria-label': 'Review by question part' }, rows),
      it.q.route?.idea ? h('p', { class: 'dx-idea' }, h('b', { text: 'Takeaway: ' }), it.q.route.idea) : null,
      creditLines(it),
      // A matched exercise: it looks like this one, and one of the decisions comes out differently.
      next ? h('div', { class: 'dx-contrast' }, h('p', null, h('b', { text: 'Now try one that looks similar. ' }), 'Same area, but the reading is not the same: decide what has changed before you choose.'),
        h('button', { class: 'btn dx-contrast-go', type: 'button', text: 'Try the matched exercise', onclick: () => start(next) })) : null,
      h('div', { class: 'dx-after' },
        it.made ? null : h('a', { class: 'link', href: base + it.q.url, text: 'Open this question in the archive →' }),
        h('button', { class: (next ? 'btn ghost' : 'btn') + ' dx-next', type: 'button', text: 'Next question', onclick: () => start() })));
  }

  // ── the left panel ───────────────────────────────────────────────────────
  let syncPanel = () => {};
  function panel() {
    const ctx = state.ctx;
    const count = h('em', {});
    const poolLine = h('p', { class: 'dx-pool' });
    const about = h('p', { class: 'muted dx-depth-about' });
    const depth = h('select', { class: 'select', 'aria-label': 'Recognition depth', onchange: e => { state.depth = Number(e.target.value); changed(); } },
      [['Recommended', D.DEPTHS.filter(d => d.adaptive)], ['Depth', D.DEPTHS.filter(d => !d.adaptive && !d.only)], ['Focus on one thing', D.DEPTHS.filter(d => d.only)]]
        .map(([label, list]) => h('optgroup', { label }, list.map(d => h('option', { value: d.id, text: d.adaptive ? `${d.name} · clue, then first move` : d.only ? d.name : `${d.id} · ${d.name}`, selected: d.id === state.depth })))));
    // Where the drill-down starts: the student's own choice, for steps they no longer need.
    const from = h('select', { class: 'select', 'aria-label': 'Where the drill-down starts', onchange: e => { state.from = Number(e.target.value); changed(); } });
    const fromRow = h('label', { class: 'mode-pick' }, h('span', { class: 'cap', text: 'Start at' }), from);
    // Which parts of an exam question a dissection asks about. Every part is the default: a small
    // part can need as much decoding as a big one. Only the plan step is kept to big parts.
    const focus = h('select', { class: 'select', 'aria-label': 'Which parts are asked about', onchange: e => { state.focus = e.target.value; changed(); } },
      [['all', 'Every part'], ['big', `Big parts only (${D.BIG}+ marks)`]].map(([id, text]) => h('option', { value: id, text, selected: id === state.focus })));
    const focusRow = h('label', { class: 'mode-pick' }, h('span', { class: 'cap', text: 'Parts' }), focus);
    const source = h('select', { class: 'select', 'aria-label': 'Where the questions come from', onchange: e => { state.source = e.target.value; useEngine(); changed(); } },
      SOURCES.map(([id, text]) => h('option', { value: id, text, selected: id === state.source })));
    const groups = ctx.topics.map(t => {
      const subs = ctx.statements.filter(s => String(s.topic) === t.id);
      const g = { t, subs, rows: [] };
      g.all = h('input', { type: 'checkbox', 'aria-label': `Use all of ${t.name}`, onchange: e => toggle(subs.map(s => s.code), e.target.checked) });
      g.count = h('span', { class: 'n' });
      g.node = h('details', { class: 'scope-topic', open: !state.closed.has(t.id), ontoggle: e => { e.target.open ? state.closed.delete(t.id) : state.closed.add(t.id); } },
        h('summary', { class: 'trow' }, h('span', { class: `dot bg${t.id}`, 'aria-hidden': 'true' }), h('span', { class: 'tn', text: t.name }), g.count,
          h('label', { class: 'scope-check', title: `Tick or clear all of ${t.name}`, onclick: e => e.stopPropagation() }, g.all)),
        subs.map(s => {
          const input = h('input', { type: 'checkbox', 'aria-label': `Use ${s.code} ${D.statementWords(s)}`, onchange: e => toggle([s.code], e.target.checked) });
          const row = h('div', { class: 'scope-row sub' }, h('label', { class: 'scope-main' }, chip(s.code), h('span', { class: 't', title: s.title, text: D.statementWords(s) }), h('span', { class: 'scope-check' }, input)));
          g.rows.push({ s, input, row });
          return h('div', { class: 'scope-sub' }, row);
        }));
      return g;
    });
    function toggle(codes, on) { for (const c of codes) on ? state.learned.add(c) : state.learned.delete(c); changed(); }
    function changed() { save(); sync(); if (!state.item || state.item.finished) render(); else updateStatus(); }
    function sync() {
      for (const g of groups) {
        let n = 0;
        for (const r of g.rows) { const on = state.learned.has(r.s.code); r.input.checked = on; r.row.classList.toggle('on', on); if (on) n++; }
        g.all.checked = n === g.rows.length; g.all.indeterminate = n > 0 && n < g.rows.length;
        g.count.textContent = `${n}/${g.rows.length}`;
      }
      count.textContent = `${state.learned.size} of ${ctx.statements.length}`;
      depth.value = activeDepth();
      depth.disabled = state.source === 'challenge';
      about.textContent = state.source === 'challenge' ? 'Read a multi-part Challenge and choose how to start. No calculations needed.' : depthInfo().about;
      const last = Math.min(state.depth, 3), start = Math.min(state.from, last);
      from.replaceChildren(...D.DEPTHS.slice(0, last).map(d => h('option', { value: d.id, text: d.name, selected: d.id === start })));
      fromRow.hidden = last < 2 || Boolean(depthInfo().adaptive || depthInfo().only);
      focusRow.hidden = state.depth < 3 || state.source === 'challenge';
      const list = pool(), real = list.filter(q => q.origin === 'real').length, made = list.length - real;
      const waiting = state.source !== 'real' && state.engine === 'loading', failed = state.source !== 'real' && state.engine === 'failed';
      const counts = [real && plural(real, 'exam question'), made && (state.source === 'challenge' ? plural(made, 'Challenge reading route') : plural(made, 'kind') + ' of generated exercise')].filter(Boolean).join(' and ');
      poolLine.textContent = (list.length ? `${counts} fit this.` : waiting ? '' : D.emptyReason(ctx, state.learned, activeDepth(), state.source, state.known, state.focus))
        + (waiting ? ' Loading generated exercises…' : failed ? ' Generated exercises could not be loaded.' : '');
      poolLine.classList.toggle('dx-pool-empty', !list.length && !waiting);
    }
    syncPanel = sync;
    sync();
    return h('aside', { class: 'side practice-side dx-side no-print', 'aria-label': 'Question Dissector settings' },
      h('div', { class: 'practice-filter-body' },
        h('div', { class: 'side-fixed' },
          h('label', { class: 'mode-pick' }, h('span', { class: 'cap', text: 'Depth' }), depth),
          about,
          fromRow,
          focusRow,
          h('label', { class: 'mode-pick' }, h('span', { class: 'cap', text: 'Source' }), source),
          ctx.lessons.length ? h('label', { class: 'dx-toggle' },
            h('input', { type: 'checkbox', checked: state.calc, onchange: e => { state.calc = e.target.checked; changed(); } }),
            h('span', { text: 'In a dissection, also ask which Calculator Skill fits' })) : null,
          h('div', { class: 'cap syl-head' }, h('span', { text: 'Topics to use' }), count,
            h('button', { class: 'practice-drawer-close', type: 'button', 'aria-label': 'Close settings', text: '×', onclick: () => closeDrawer() })),
          h('div', { class: 'practice-picked-tools' },
            h('button', { class: 'link', type: 'button', text: 'Everything', onclick: () => toggle(ctx.statements.map(s => s.code), true) }),
            h('button', { class: 'link', type: 'button', text: 'Clear', onclick: () => toggle(ctx.statements.map(s => s.code), false) })),
          poolLine),
        h('div', { class: 'tree practice-filter-tree' }, groups.map(g => g.node))),
      h('div', { class: 'practice-side-foot' },
        h('p', { class: 'muted', text: 'Tick what you have covered so far. Only questions wholly inside what is ticked are used. Changes apply to the next question.' }),
        h('button', { class: 'btn practice-filter-done', type: 'button', text: 'Done', onclick: () => closeDrawer() })));
  }

  // ── page ─────────────────────────────────────────────────────────────────
  const phone = matchMedia('(max-width: 860px)');
  let closeDrawer = () => {}, updateStatus = () => {};
  function exponentialPrep() {
    // This original welcome example is not an exam item or a scored step.
    const equation = tex => h('li', { class: 'dx-prep-pair dx-prep-equation' }, math(tex));
    const firstMove = (label, operation, bothSides, isolated, why) => h('li', { class: 'dx-prep-pair dx-prep-step' },
      h('p', { class: 'cap', text: label }),
      h('p', null, h('b', { text: operation })),
      h('p', { class: 'dx-prep-working' }, math(bothSides)),
      h('p', { class: 'dx-prep-working' }, math(isolated)),
      h('p', { text: why }));
    return h('details', { class: 'dx-example dx-prep' },
      h('summary', { text: 'Example: where to start with an exponential equation' }),
      h('div', { class: 'dx-prep-body' },
        h('p', { text: 'Original example · not scored', class: 'muted dx-prep-origin' }),
        h('p', { text: 'How would you get the exponential term on its own in each equation?' }),
        h('ul', { class: 'dx-prep-grid', 'aria-label': 'Equations to compare' },
          equation(String.raw`3\times 2^x=15`), equation(String.raw`3+2^x=15`)),
        h('details', { class: 'dx-prep-reveal' },
          h('summary', { text: 'Show the first moves' }),
          h('ul', { class: 'dx-prep-grid', 'aria-label': 'First moves' },
            firstMove('Multiplication', 'Divide both sides by 3:', String.raw`\dfrac{3\cdot 2^x}{3}=\dfrac{15}{3}`, String.raw`2^x=5`, 'The 3 multiplies the whole exponential term.'),
            firstMove('Addition', 'Subtract 3 from both sides:', String.raw`3+2^x-3=15-3`, String.raw`2^x=12`, 'The 3 is added, not multiplied.')),
          h('p', { class: 'dx-prep-stop', text: 'Stop here: the exponential term is on its own. A graph or logarithms can help you find x next, but you do not need to solve it here.' }))));
  }
  const prepExample = exponentialPrep();
  function render() {
    closeDrawer();
    const prepFocus = prepExample.contains(document.activeElement) ? document.activeElement : null;
    const it = state.item, info = depthInfo();
    const settings = h('button', { class: 'btn ghost practice-filter-trigger', type: 'button', 'aria-haspopup': 'dialog', text: 'Settings', onclick: () => openDrawer() });
    const pending = h('p', { class: 'practice-filter-status', role: 'status', hidden: true });
    const tally = state.tally.asked ? h('span', { class: 'dx-tally', title: 'The tally is for this visit only. Recognition credit is kept in your Practice progress.', text: `${state.tally.right} of ${state.tally.asked} this visit${state.tally.credit ? ` · ${state.tally.credit} recognition credit${state.tally.credit === 1 ? '' : 's'}` : ''}` }) : null;
    let body;
    if (!it) {
      const n = pool().length;
      body = [h('section', { class: 'dx-welcome' },
        h('p', { class: 'dx-lead', text: 'Take a question apart without solving it.' }),
        h('ol', { class: 'dx-how' },
          h('li', null, h('b', { text: 'Read the question. ' }), 'A real exam question or a generated exercise, always labelled.'),
          h('li', null, h('b', { text: 'Notice. ' }), 'What am I asked for, and what do the wording and the figure tell me?'),
          h('li', null, h('b', { text: 'Choose. ' }), 'What is a valid first move, and why does it fit here?'),
          h('li', null, h('b', { text: 'Check. ' }), 'Is there a limit, an earlier result or a condition that changes the answer? The drill stops before solving: no worked answer or markscheme.')),
        h('p', { class: 'dx-example' }, h('span', { class: 'cap', text: 'For example' }),
          h('span', null, 'A triangle with two sides and the angle between them, and no right angle. SOH CAH TOA does not fit; the cosine rule does. Choosing that is the first move.')),
        h('p', { class: 'muted dx-depths' }, h('b', { text: info.name + '. ' }), info.about, ' Other ways to drill, and which topics are used, are under Settings.'),
        n ? h('button', { class: 'btn dx-start', type: 'button', text: info.mode === 'quick' ? `Start quick-fire · ${info.name.toLowerCase()}` : `Start a dissection · ${info.name.toLowerCase()}`, onclick: () => start() })
          : h('p', { class: 'verdict info', text: state.source !== 'real' && state.engine === 'loading' ? 'Loading generated exercises…' : D.emptyReason(state.ctx, state.learned, activeDepth(), state.source, state.known, state.focus) }),
        prepExample)];
    } else {
      const current = it.finished ? null : it.step.part;
      body = [h('div', { class: 'dx-work' },
        it.made
          ? h('div', { class: 'dx-paper-col' }, h('p', { class: 'muted dx-source' }, h('span', { class: 'chip dx-origin', text: it.q.challenge ? 'Generated exercise · Challenge (level 5)' : 'Generated exercise' }), ' Written for practice in the style of the course. Not an IB exam question.'), exercise(it.made, !it.finished && it.step.kind === 'decision' ? it.step.at : null, Boolean(it.q.route)))
          : h('div', { class: 'dx-paper-col' }, h('p', { class: 'muted dx-source' }, h('span', { class: 'chip dx-origin dx-origin-real', text: 'Real exam question' }), ` ${state.ctx.course.short} · ${it.q.title}`), paper(it.q, it.q.parts.length > 1 ? current : null, !it.finished && it.step.kind === 'signal' && it.step.reading && it.step.intro)),
        h('div', { class: 'dx-card-col' }, it.finished ? summary(it) : stepCard(it),
          it.finished ? null : h('button', { class: 'link dx-skip', type: 'button', text: 'Skip this question', onclick: () => start() })))];
    }
    const main = h('main', { class: 'prac practice-work dx-main' },
      h('div', { class: 'page-head' }, h('h1', { text: 'Question Dissector' }), h('span', { class: 'muted', text: `${state.ctx.course.short} · ${info.adaptive || info.only ? info.name.toLowerCase() : `depth ${info.id}, ${info.name.toLowerCase()}`}` }), tally, settings),
      pending, body);
    const side = panel();
    const drawer = h('dialog', { id: 'practice-filter-dialog', class: 'practice-filter-dialog', 'aria-label': 'Question Dissector settings' });
    const shell = h('div', { class: 'shell practice-shell' }, side, main, drawer);
    closeDrawer = () => { if (!drawer.open) return; drawer.close(); shell.prepend(side); };
    const openDrawer = () => { if (!phone.matches || drawer.open) return; drawer.append(side); drawer.showModal(); };
    drawer.addEventListener('cancel', e => { e.preventDefault(); closeDrawer(); });
    updateStatus = () => {
      const sourceFits = it && (it.q.challenge ? state.source === 'challenge'
        : state.source === 'both' || it.q.origin === state.source);
      const stale = it && !it.finished && (it.depth !== activeDepth() || it.from !== state.from || it.focus !== state.focus || !sourceFits || it.learned.size !== state.learned.size || [...it.learned].some(c => !state.learned.has(c)));
      pending.textContent = stale ? 'Settings updated. They apply to the next question.' : '';
      pending.hidden = !stale;
    };
    updateStatus();
    app.classList.add('practice-with-sidebar');
    app.replaceChildren(shell);
    if (prepFocus?.isConnected) prepFocus.focus({ preventScroll: true });
  }

  document.addEventListener('keydown', e => {
    const it = state.item;
    if (!it || it.finished || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (document.querySelector('dialog[open]')) return;
    if (!it.thought) { if (e.key === 'Enter' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') { e.preventDefault(); think(); } return; }
    if (/^[1-9]$/.test(e.key) && !it.answered) {
      const o = it.step.options[Number(e.key) - 1];
      if (o) { e.preventDefault(); pick(o.id); }
    } else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') {
      e.preventDefault();
      it.answered ? advance() : answer();
    }
  });

  useCourse(COURSE ? COURSE.get() : 'aa-sl');
  if (COURSE) COURSE.onChange(useCourse);
})();
