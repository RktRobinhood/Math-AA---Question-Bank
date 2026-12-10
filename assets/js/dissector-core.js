/* dissector-core.js — the Question Dissector's rules, with no DOM.
   A student takes a real exam question apart without solving it (docs/question-dissector.md,
   docs/adr/0007-dissect-exam-questions-without-working.md). Everything here works from the
   reviewed per-part tags in the data bundle; nothing reads a markscheme or an answer.

   Recognition depth: 1 topic, 2 syllabus statement (quick-fire: one answer per question, on its
   opening part); 3 skill, 4 start-point (dissection: every part, in printed order).
   Statements are matched by their permanent id, so a question shared by SL and HL is read in the
   codes of the course the student is studying. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.QBDissector = factory();
})(typeof window === 'undefined' ? globalThis : window, function () {
  'use strict';

  const DEPTHS = Object.freeze([
    { id: 1, name: 'Topic', mode: 'quick', about: 'Quick-fire. Which topic is this question about?' },
    { id: 2, name: 'Syllabus statement', mode: 'quick', about: 'Quick-fire. The topic, then the syllabus statement the question opens with.' },
    { id: 3, name: 'Skill', mode: 'dissect', about: 'Dissection. The topic, then for every part its syllabus statement and the skill it assesses.' },
    { id: 4, name: 'Start-point', mode: 'dissect', about: 'Dissection. As for skill, then the rule that starts each part and why it fits.' },
    { id: 5, name: 'Walk-through', mode: 'dissect', adaptive: true, about: 'One quick question per part, at your level: the syllabus statement first, then the skill or the rule that starts the part once you recognise the statement.' },
    // Focus options: one kind of step only, for a student who wants to drill one thing.
    { id: 6, name: 'Statements only', mode: 'dissect', only: 'statement', about: 'Focus. For every part, only its syllabus statement.' },
    { id: 7, name: 'Skills only', mode: 'dissect', only: 'skill', about: 'Focus. For every part, only the skill it assesses.' },
    { id: 8, name: 'First step only', mode: 'dissect', only: 'rule', about: 'Focus. Only the rule that starts a part and why it fits, on questions that have one.' },
    { id: 9, name: 'First step: triangles', mode: 'dissect', only: 'rule', group: 'triangle', about: 'Focus. Right-triangle ratios, Pythagoras, sine rule, cosine rule or area: which one starts the part.' },
    { id: 10, name: 'First step: sequences', mode: 'dissect', only: 'rule', group: 'sequence', about: 'Focus. Arithmetic or geometric, a term or a sum: which one starts the part.' },
    { id: 11, name: 'First step: differentiation', mode: 'dissect', only: 'rule', group: 'derivative', about: 'Focus. Chain, product or quotient rule: which one starts the part.' },
  ]);

  /* Start-points: the rule that begins a part, and what the part must give for that rule to fit.
     Rules that students confuse with one another share a group, and a group's rules are each
     other's wrong options. `formula` names an entry of the Practice reference registry
     (assets/js/practice-formulas.js); `tex` is used where the registry has no single entry.
     `needs` is the short reason offered as an option and `why` the full sentence shown after the
     answer; neither mentions a value from any question. `credit` is the wording markschemes use
     for the method mark that choosing the rule earns; it is the same for every question. */
  const R = String.raw;
  const START = Object.freeze({
    right: { group: 'triangle', label: 'Right-triangle ratios (SOH CAH TOA)',
      tex: R`\sin\theta=\frac{\text{opp}}{\text{hyp}}\quad\cos\theta=\frac{\text{adj}}{\text{hyp}}\quad\tan\theta=\frac{\text{opp}}{\text{adj}}`,
      needs: 'Right angle; an angle and two sides', why: 'It is a right-angled triangle, and the part involves an angle together with two of the sides.', credit: 'attempt to use a trigonometric ratio in a right-angled triangle' },
    pythagoras: { group: 'triangle', label: 'Pythagoras’ theorem', formula: 'pythagoras',
      needs: 'Right angle; sides only, no angle', why: 'It is a right-angled triangle, and the part involves its side lengths only, with no angle.', credit: 'attempt to use Pythagoras’ theorem' },
    sine: { group: 'triangle', label: 'Sine rule', formula: 'sine',
      needs: 'A side and its opposite angle are known', why: 'The triangle need not be right-angled. A side and the angle opposite it are both known, along with one other side or angle.', credit: 'attempt to use the sine rule' },
    'cosine-side': { group: 'triangle', label: 'Cosine rule, to find a side', formula: 'cosine-side',
      needs: 'Two sides and the angle between; side wanted', why: 'The triangle need not be right-angled. Two sides and the angle between them are known, and the third side is asked for.', credit: 'attempt to use the cosine rule' },
    'cosine-angle': { group: 'triangle', label: 'Cosine rule, to find an angle', formula: 'cosine-angle',
      needs: 'Three sides known; angle wanted', why: 'The triangle need not be right-angled. All three sides are known, and an angle is asked for.', credit: 'attempt to use the cosine rule' },
    'triangle-area': { group: 'triangle', label: 'Triangle area', formula: 'triangle-area',
      needs: 'Area, with two sides and the angle between', why: 'The part gives or asks for the area of a triangle, and involves two sides and the angle between them.', credit: 'attempt to use the area of a triangle formula' },
    'arith-term': { group: 'sequence', label: 'Arithmetic sequence, nth term', formula: 'arith-term',
      needs: 'Same amount added each time; one term', why: 'The terms go up or down by the same amount each time (a common difference), and the part is about one term: its value or its position.', credit: 'attempt to use the nth term of an arithmetic sequence' },
    'arith-sum': { group: 'sequence', label: 'Arithmetic series, sum', formula: 'arith-sum',
      needs: 'Same amount added each time; a total', why: 'The terms go up or down by the same amount each time (a common difference), and the part is about the total of several terms.', credit: 'attempt to use the sum of an arithmetic sequence' },
    'geo-term': { group: 'sequence', label: 'Geometric sequence, nth term', formula: 'geo-term',
      needs: 'Same multiplier each time; one term', why: 'Each term is the previous one multiplied by the same number (a common ratio), and the part is about one term: its value or its position.', credit: 'attempt to use the nth term of a geometric sequence' },
    'geo-sum': { group: 'sequence', label: 'Geometric series, sum', formula: 'geo-sum',
      needs: 'Same multiplier each time; a total', why: 'Each term is the previous one multiplied by the same number (a common ratio), and the part is about the total of several terms.', credit: 'attempt to use the sum of a geometric sequence' },
    chain: { group: 'derivative', label: 'Chain rule', formula: 'chain',
      needs: 'A function inside a function', why: 'The expression to differentiate is one function inside another, such as a bracket raised to a power.', credit: 'attempt to use the chain rule' },
    product: { group: 'derivative', label: 'Product rule', formula: 'product',
      needs: 'Two expressions multiplied', why: 'The expression to differentiate is two expressions in the variable multiplied together.', credit: 'attempt to use the product rule' },
    quotient: { group: 'derivative', label: 'Quotient rule', formula: 'quotient',
      needs: 'One expression divided by another', why: 'The expression to differentiate is one expression in the variable divided by another.', credit: 'attempt to use the quotient rule' },
  });
  const SKILL_START = Object.freeze({
    'SL3.2.right-ratio': 'right', 'SL3.2.right-side': 'right', 'SL3.2.right-angle': 'right',
    'SL3.2.sine-rule': 'sine', 'SL3.2.cosine-rule-side': 'cosine-side', 'SL3.2.cosine-rule-angle': 'cosine-angle',
    'SL3.2.area-sine': 'triangle-area',
    'SL1.2.nth-term': 'arith-term', 'SL1.2.sum': 'arith-sum', 'SL1.3.nth-term': 'geo-term', 'SL1.3.sum': 'geo-sum',
    'SL5.6.chain-rule': 'chain', 'SL5.6.product-rule': 'product', 'SL5.6.quotient-rule': 'quotient',
    'AI-AHL5.9.chain-rule': 'chain', 'AI-AHL5.9.product-rule': 'product', 'AI-AHL5.9.quotient-rule': 'quotient',
  });
  const groupOf = id => Object.keys(START).filter(k => START[k].group === START[id].group);

  // ── random, seeded so a check can replay a draw ──────────────────────────
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(list, rand) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const uniq = list => [...new Set(list)];
  const codeOrder = (a, b) => a.code.localeCompare(b.code, 'en', { numeric: true });

  // ── the course's questions, read in the course's own codes ───────────────
  // How a part starts. The skill tags name the rules a part uses; where its markscheme has been
  // read (firstMarks: {questionId: {partLabel: [first, rules, or?]}}), the rules the markscheme
  // accepts as a start replace them, and a part whose markscheme starts with none has no start-point.
  // A start-point can be asked only when some rule of its group is not an accepted start.
  const startable = p => p.start.length > 0 && groupOf(p.start[0]).some(id => !p.start.includes(id));
  // Whether a part has a start-point a focus option asks about (any group, or the one it names).
  const focused = (p, d) => startable(p) && (!d.group || START[p.start[0]].group === d.group);
  function startOf(q, p, firstMarks) {
    const tagged = uniq((p.sub || []).map(s => SKILL_START[s.id]).filter(Boolean));
    const read = tagged.length && firstMarks && firstMarks[q.id] && firstMarks[q.id][p.label || ''];
    if (!read) return { start: tagged, first: null };
    return { start: read[1].filter(id => START[id]), first: { step: read[0], or: read[2] || [] } };
  }
  function prepare(data, courseId, firstMarks) {
    const course = data.courses.find(c => c.id === courseId);
    if (!course) throw new Error('Unknown course ' + courseId);
    const statements = course.statements.slice().sort(codeOrder);
    const byId = new Map(statements.map(s => [s.id, s]));
    const homeIds = new Map(data.courses.map(c => [c.id, new Map(c.statements.map(s => [s.code, s.id]))]));
    const skillHome = new Map();
    for (const s of statements) for (const t of s.subtags || []) skillHome.set(t.id, s);
    const questions = [];
    for (const q of data.questions) {
      if (!q.courses.includes(courseId) || !q.parts || !q.parts.length) continue;
      const home = homeIds.get(q.course);
      const parts = q.parts.map((p, index) => {
        const st = uniq(p.syllabus.map(s => home.get(s.split(' ')[0]))).map(id => byId.get(id));
        return { index, label: p.label, marks: p.marks, anchor: p.anchor || null,
          statements: st, topics: st.every(Boolean) ? uniq(st.map(s => String(s.topic))) : [],
          skills: (p.sub || []).map(s => ({ id: s.id, name: s.name })),
          ...startOf(q, p, firstMarks) };
      });
      // A part the course's syllabus cannot name, or with no skill, cannot be checked: leave the question out.
      if (parts.some(p => !p.statements.length || !p.statements.every(Boolean) || !p.skills.length)) continue;
      const seen = (q.appearances || []).find(a => a.course === courseId);
      questions.push({ origin: 'real', calculator: q.calculator === true, id: q.id, title: (seen && seen.title) || q.title, url: q.url, marks: q.marks,
        images: q.paperImages || [], end: q.end || null, parts });
    }
    const topics = uniq(statements.map(s => String(s.topic))).map(t => ({ id: t, name: (data.topics && data.topics[t]) || 'Topic ' + t }));
    return { course, statements, byId, skillHome, topics, questions, generated: [], lessons: [] };
  }

  /* Generated exercises from Practice, as a second and separately labelled source. A generator
     is tagged as a whole, not part by part, so its exercise is dissected as one piece.
     descriptors: QBEngine.generators({course}). Left out: multiple-choice forms (their options
     are not shown here), forms above level 4, and any generator whose statements or skills the
     course's syllabus cannot name or that carries more than three skills. */
  function generated(ctx, descriptors) {
    const out = [];
    for (const d of descriptors || []) {
      if (!['value', 'self'].includes(d.format)) continue;
      const levels = (d.levels || []).filter(l => l >= 1 && l <= 4);
      const st = uniq(d.statements || []).map(id => ctx.byId.get(id));
      const skills = uniq(d.skills || []).map(id => ({ id, home: ctx.skillHome.get(id) }));
      if (!levels.length || !st.length || !st.every(Boolean) || !skills.length || skills.length > 3 || !skills.every(s => s.home)) continue;
      const names = new Map(st.concat(skills.map(s => s.home)).flatMap(s => s.subtags || []).map(t => [t.id, t.name]));
      out.push({ origin: 'generated', id: 'generated:' + d.id, generator: d.id, levels, title: d.title, url: null, marks: null, images: [], end: null,
        parts: [{ index: 0, label: '', marks: null, anchor: null, statements: st, topics: uniq(st.map(s => String(s.topic))),
          skills: skills.map(s => ({ id: s.id, name: names.get(s.id) })),
          start: uniq(skills.map(s => SKILL_START[s.id]).filter(Boolean)) }] });
    }
    return out;
  }

  /* Calculator Skills lessons, from the library's own catalogue (CalculatorGuideModel.courseRows).
     A lesson is linked to syllabus statements, not to single questions, so the step that uses
     these asks which lesson goes with a part's statement; it does not claim the part needs it. */
  function lessons(rows) {
    const seen = new Set();
    return (rows || []).filter(r => r && r.title && r.href && Array.isArray(r.codes) && r.codes.length && !seen.has(r.href) && seen.add(r.href))
      .map(r => ({ id: r.href, title: r.title, about: r.description || '', codes: r.codes.slice() }));
  }
  const lessonsFor = (ctx, part) => ctx.lessons.filter(l => part.statements.some(s => l.codes.includes(s.code)));
  // Asked only where a calculator is allowed, and only when there are lessons to tell apart.
  function calcStep(ctx, part) {
    const mine = lessonsFor(ctx, part);
    return mine.length > 0 && ctx.lessons.length - mine.length >= 2;
  }

  // ── which questions may be served ────────────────────────────────────────
  // learned: a Set of the course's syllabus codes. Every part must sit inside it.
  const inside = (q, learned) => q.parts.every(p => p.statements.every(s => learned.has(s.code)));
  const learnedTopics = (ctx, learned) => ctx.topics.filter(t => ctx.statements.some(s => String(s.topic) === t.id && learned.has(s.code)));
  // source: 'real' (exam questions), 'generated' (Practice exercises) or 'both'.
  // `known` holds the ids of statements the student no longer needs the easy steps for (Practice
  // rank at the recognition cap or above). A part wholly on known statements is not asked its topic
  // or statement, and quick-fire, which asks nothing else, does not serve such a question.
  const knows = (part, known) => Boolean(known && known.size) && part.statements.every(s => known.has(s.id));
  function eligible(ctx, learned, depth, source, known) {
    const from = source === 'generated' ? ctx.generated : source === 'both' ? ctx.questions.concat(ctx.generated) : ctx.questions;
    const pool = from.filter(q => inside(q, learned));
    if (depth === 1) return learnedTopics(ctx, learned).length < 2 ? [] : pool.filter(q => q.parts[0].topics.length === 1 && !knows(q.parts[0], known));
    if (depth === 2) return learned.size < 2 ? [] : pool.filter(q => q.parts[0].statements.length === 1 && !knows(q.parts[0], known));
    if (depth === 4) return pool.filter(q => q.parts.some(startable));
    const d = DEPTHS[depth - 1];
    if (d.only === 'rule') return pool.filter(q => q.parts.some(p => focused(p, d)));
    if (d.only === 'statement') return learned.size < 2 ? [] : pool;
    return pool;
  }
  // Why a pool is empty, in the student's words.
  function emptyReason(ctx, learned, depth, source, known) {
    if (!learned.size) return 'Tick what you have learned so far in the list.';
    if (depth <= 2 && known && known.size && eligible(ctx, learned, depth, source).length) return 'You already recognise everything ticked at this depth. Choose a deeper depth, or do the mathematics in Practice.';
    const what = source === 'generated' ? 'generated exercise' : source === 'both' ? 'question' : 'exam question';
    if (depth === 1 && learnedTopics(ctx, learned).length < 2) return 'Recognising the topic needs at least two topics ticked. Tick more, or choose a deeper recognition depth.';
    if (depth === 4 || DEPTHS[depth - 1].only === 'rule') return `No ${what} inside what you have ticked has a start-point yet. Start-points cover triangle trigonometry, sequences and the differentiation rules so far.`;
    return `No ${what} sits wholly inside what you have ticked. Tick more of the syllabus.`;
  }

  // ── steps ────────────────────────────────────────────────────────────────
  const partName = (p, q) => (p.label ? `part (${p.label})` : q && q.origin === 'generated' ? 'this exercise' : 'this question');
  /* The steps of one question at a depth. Each depth drills down from the top:
       1  topic
       2  topic, then statement                      (quick-fire: the opening part only)
       3  topic, then for every part: statement, skill
       4  the same, then the rule and why it fits where the part has a start-point
     The topic is asked once, about the opening. A part's statement is asked only when it differs
     from the statements already asked in this question, so a run of parts on one statement is not
     the same answer five times. opts.from (1 to 3) starts the drill-down further in. opts: { ctx, learned } lets a step be left out when the learned
     selection gives nothing to tell apart; { ctx, allowed } adds, in a dissection, one Calculator
     Skills step for each new set of lessons the parts bring. */
  function plan(q, depth, opts) {
    const o = opts || {};
    const quick = DEPTHS[depth - 1].mode === 'quick';
    const parts = quick ? [q.parts[0]] : q.parts;
    // from: the depth the drill-down starts at, for a student who no longer needs the first steps.
    const from = Math.min(Math.max(Number(o.from) || 1, 1), Math.min(depth, 3));
    const canTopic = !(o.ctx && o.learned) || learnedTopics(o.ctx, o.learned).length >= 2;
    const canStatement = p => !(o.ctx && o.learned) || o.ctx.statements.some(s => o.learned.has(s.code) && !p.statements.includes(s));
    const statementsAsked = new Set(), lessonsAsked = new Set();
    // The walk-through asks one thing per part, where the student is: the statement until it is
    // recognised (Practice rank at the cap), then how the part starts, or its skill when it has
    // no start-point. Nothing is repeated for a run of parts on one statement.
    const focus = DEPTHS[depth - 1];
    if (focus.only) {
      return parts.flatMap(p => {
        if (focus.only === 'rule') return focused(p, focus) ? [{ part: p.index, kind: 'rule', quick: false }, { part: p.index, kind: 'match', quick: false }] : [];
        if (focus.only === 'skill') return [{ part: p.index, kind: 'skill', quick: false }];
        const key = p.statements.map(s => s.id).sort().join('|');
        if (!canStatement(p) || statementsAsked.has(key)) return [];
        statementsAsked.add(key);
        return [{ part: p.index, kind: 'statement', quick: false }];
      });
    }
    if (DEPTHS[depth - 1].adaptive) {
      return parts.map(p => {
        const key = p.statements.map(s => s.id).sort().join('|');
        if (!knows(p, o.known) && canStatement(p) && !statementsAsked.has(key)) { statementsAsked.add(key); return { part: p.index, kind: 'statement', quick: false }; }
        return { part: p.index, kind: knows(p, o.known) && startable(p) ? 'rule' : 'skill', quick: false };
      });
    }
    return parts.flatMap(p => {
      const steps = [];
      const known = knows(p, o.known);
      if (from <= 1 && p.index === 0 && canTopic && !known) steps.push('topic');
      const key = p.statements.map(s => s.id).sort().join('|');
      if (from <= 2 && depth >= 2 && canStatement(p) && !known && !statementsAsked.has(key)) { statementsAsked.add(key); steps.push('statement'); }
      if (depth >= 3) steps.push('skill');
      if (depth >= 4 && startable(p)) steps.push('rule', 'match');
      if (!quick && o.allowed && o.ctx && calcStep(o.ctx, p)) {
        const set = lessonsFor(o.ctx, p).map(l => l.id).sort().join('|');
        if (!lessonsAsked.has(set)) { lessonsAsked.add(set); steps.push('calc'); }
      }
      return steps.map(kind => ({ part: p.index, kind, quick }));
    });
  }

  // Wrong options never include a tag the part carries, and come from what the student has learned.
  function build(ctx, q, spec, learned, rand, chosenRule) {
    const part = q.parts[spec.part];
    const where = partName(part, q);
    const whole = q.parts.length > 1 ? 'the opening of this question' : where;
    if (spec.kind === 'topic') {
      const options = learnedTopics(ctx, learned).map(t => ({ id: t.id, label: t.name }));
      return { ...spec, multi: false, prompt: 'Which topic?', options, correct: part.topics.slice() };
    }
    if (spec.kind === 'statement') {
      const own = new Set(part.statements.map(s => s.id));
      const others = ctx.statements.filter(s => learned.has(s.code) && !own.has(s.id));
      const near = shuffle(others.filter(s => part.topics.includes(String(s.topic))), rand);
      const far = shuffle(others.filter(s => !part.topics.includes(String(s.topic))), rand);
      // One of the part's statements is offered; any it carries would be right, and none is ever a wrong option.
      const shown = shuffle(part.statements, rand)[0];
      const picked = [shown, ...near.concat(far).slice(0, 2)].sort(codeOrder);
      return { ...spec, multi: false, prompt: 'Which syllabus statement?',
        options: picked.map(s => ({ id: s.id, code: s.code, label: clip(s.title), full: s.title })), correct: [shown.id] };
    }
    if (spec.kind === 'skill') {
      const own = new Set(part.skills.map(s => s.id));
      const from = list => list.flatMap(s => s.subtags || []).filter(t => !own.has(t.id));
      const learnedSt = ctx.statements.filter(s => learned.has(s.code));
      const sibling = shuffle(from(part.statements), rand);
      const near = shuffle(from(learnedSt.filter(s => !part.statements.includes(s) && part.topics.includes(String(s.topic)))), rand);
      const far = shuffle(from(learnedSt.filter(s => !part.topics.includes(String(s.topic)))), rand);
      // One of the part's skills is offered against two it does not carry: one quick choice, however
      // many skills the part has. The rest are shown after the answer.
      const wrong = uniqBy(sibling.concat(near, far), t => t.id).slice(0, 2);
      const shown = shuffle(part.skills, rand)[0];
      const options = shuffle([shown, ...wrong.map(t => ({ id: t.id, name: t.name }))], rand).map(t => ({ id: t.id, label: t.name }));
      return { ...spec, multi: false, prompt: own.size > 1 ? 'Which of these is a skill here?' : 'Which skill?', options, correct: [shown.id] };
    }
    if (spec.kind === 'calc') {
      const mine = lessonsFor(ctx, part);
      const shown = shuffle(mine, rand)[0];
      const titles = new Set(mine.map(l => l.title));
      const wrong = shuffle(ctx.lessons.filter(l => !mine.includes(l) && !titles.has(l.title)), rand).slice(0, 2);
      return { ...spec, multi: false, lessons: mine, prompt: 'Which Calculator Skill goes with this?',
        options: shuffle([shown, ...wrong], rand).map(l => ({ id: l.id, label: l.title })), correct: [shown.id] };
    }
    const group = groupOf(part.start[0]);
    const correct = part.start.filter(id => group.includes(id));
    if (spec.kind === 'rule') {
      let shown;
      return { ...spec, multi: false, prompt: 'Which rule earns the method mark?',
        options: (shown = rivals(group, shuffle(correct, rand), rand, correct)).map(id => ({ id, label: START[id].label, formula: START[id].formula || null, tex: START[id].tex || null })),
        correct: correct.filter(id => shown.includes(id)), accepted: correct };
    }
    const rule = correct.includes(chosenRule) ? chosenRule : correct[0];
    return { ...spec, multi: false, rule, prompt: `Why “${START[rule].label}”?`,
      options: shuffle(rivals(group, [rule], rand), rand).map(id => ({ id, label: START[id].needs })), correct: [rule] };
  }
  // Three options at most: the right ones and the rules most often reached for by mistake. In the
  // triangle group the right-triangle ratios are always among them.
  function rivals(group, right, rand, never = right) {
    const others = shuffle(group.filter(id => !never.includes(id)), rand);
    const first = others.filter(id => id === 'right'), rest = others.filter(id => id !== 'right');
    const kept = right.slice(0, 2);
    const picked = [...kept, ...first.concat(rest).slice(0, 3 - kept.length)];
    return group.filter(id => picked.includes(id));
  }
  // A long syllabus title is cut at a word so an option reads at a glance; the full title is shown after.
  const clip = t => t.length <= 46 ? t : t.slice(0, 46).replace(/[\s,;:]+\S*$/, '') + '…';
  function uniqBy(list, key) { const seen = new Set(); return list.filter(x => !seen.has(key(x)) && seen.add(key(x))); }

  // One choice: any of the part's tags is right. Several: exactly the part's tags.
  function mark(step, chosen) {
    const picked = uniq(chosen);
    if (!step.multi) return picked.length === 1 && step.correct.includes(picked[0]);
    return picked.length === step.correct.length && picked.every(id => step.correct.includes(id));
  }

  // The page from a part's anchor to the next part's anchor, for marking where the student is.
  function regions(q, index) {
    const from = q.parts[index].anchor;
    if (!from || !q.images.length) return [];
    const next = q.parts[index + 1];
    const to = (next && next.anchor) || q.end || { image: q.images.length - 1, y: 1 };
    const out = [];
    for (let im = from.image; im <= to.image; im++) {
      const y0 = im === from.image ? from.y : 0, y1 = im === to.image ? to.y : 1;
      if (y1 > y0) out.push({ image: im, y0, y1 });
    }
    return out;
  }

  return Object.freeze({ DEPTHS, START, SKILL_START, rng, shuffle, prepare, generated, lessons, lessonsFor, eligible, emptyReason, inside, plan, build, mark, regions, partName, startable });
});
