/* dissector-core.js — the Question Dissector's rules, with no DOM.
   A student takes a real exam question apart without solving it (docs/question-dissector.md,
   docs/adr/0007-dissect-exam-questions-without-working.md). Everything here works from the
   reviewed per-part tags in the data bundle; nothing reads a markscheme or an answer.

   Recognition depth: 1 topic, 2 syllabus statement (quick-fire: one answer per question, on its
   opening part); 3 skill, 4 start-point (dissection: every part, in printed order).
   Statements are matched by their permanent id, so a question shared by SL and HL is read in the
   codes of the course the student is studying.

   Choices are offered in student wording (data/student-wording.json, carried in the bundle as
   `plain`): a statement's short classroom title and, where its catalogue name is long, a skill's
   rewording. The syllabus title is shown with the answer. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.QBDissector = factory();
})(typeof window === 'undefined' ? globalThis : window, function () {
  'use strict';

  const DEPTHS = Object.freeze([
    { id: 1, name: 'Topic', mode: 'quick', about: 'Quick-fire. Which topic is this question about?' },
    { id: 2, name: 'Syllabus statement', mode: 'quick', about: 'Quick-fire. The topic, then the part of the syllabus the question opens with.' },
    { id: 3, name: 'Skill', mode: 'dissect', about: 'Dissection. The topic, then for each part its part of the syllabus, the skill it tests, the words that signal it and, for a part worth 4 marks or more, the plan.' },
    { id: 4, name: 'Start-point', mode: 'dissect', about: 'Dissection. As for skill, then the rule that starts each part and why it fits.' },
  ]);

  /* Start-points: the rule that begins a part, and what the part must give for that rule to fit.
     Rules that students confuse with one another share a group, and a group's rules are each
     other's wrong options. `formula` names an entry of the Practice reference registry
     (assets/js/practice-formulas.js); `tex` is used where the registry has no single entry.
     `needs` is the short reason offered as an option and `why` the full sentence shown after the
     answer; neither mentions a value from any question. `credit` is the wording markschemes use
     for the method mark that choosing the rule earns; it is the same for every question. */
  const R = String.raw;
  /* Big parts. A part worth BIG marks or more has several steps of working, and is where a student
     who cannot see the end writes nothing. For these a dissection also asks for the plan: the
     part's method line from the reviewed tags, the same line the archive prints under "Question
     breakdown". It names the method in order; it is not working, an answer or the markscheme.
     A line longer than PLAN_MAX is not offered as an option. */
  const BIG = 4, PLAN_MAX = 150;
  const isBig = p => typeof p.marks === 'number' && p.marks >= BIG;
  // A method line as short chunks, in the order it is written: "A, then B and C" reads as steps.
  const chunks = line => String(line || '').split(/\s*;\s+|,?\s+then\s+|,\s+and\s+(?:then\s+)?/).map(c => c.trim().replace(/\.$/, '')).filter(Boolean)
    .map((c, i) => (i ? c.charAt(0).toUpperCase() + c.slice(1) : c));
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
  function prepare(data, courseId) {
    const course = data.courses.find(c => c.id === courseId);
    if (!course) throw new Error('Unknown course ' + courseId);
    const statements = course.statements.slice().sort(codeOrder);
    const byId = new Map(statements.map(s => [s.id, s]));
    const homeIds = new Map(data.courses.map(c => [c.id, new Map(c.statements.map(s => [s.code, s.id]))]));
    const skillHome = new Map();
    for (const s of statements) for (const t of s.subtags || []) skillHome.set(t.id, s);
    // How a skill is worded to the student, whichever course's list it sits in.
    const said = new Map(data.courses.flatMap(c => c.statements).flatMap(s => s.subtags || []).map(t => [t.id, skillWords(t)]));
    const questions = [];
    for (const q of data.questions) {
      if (!q.courses.includes(courseId) || !q.parts || !q.parts.length) continue;
      const home = homeIds.get(q.course);
      const parts = q.parts.map((p, index) => {
        const st = uniq(p.syllabus.map(s => home.get(s.split(' ')[0]))).map(id => byId.get(id));
        return { index, label: p.label, marks: p.marks, anchor: p.anchor || null, method: String(p.skill || '').trim(),
          statements: st, topics: st.every(Boolean) ? uniq(st.map(s => String(s.topic))) : [],
          skills: (p.sub || []).map(s => ({ id: s.id, name: said.get(s.id) || s.name })),
          start: uniq((p.sub || []).map(s => SKILL_START[s.id]).filter(Boolean)) };
      });
      // A part the course's syllabus cannot name, or with no skill, cannot be checked: leave the question out.
      if (parts.some(p => !p.statements.length || !p.statements.every(Boolean) || !p.skills.length)) continue;
      const seen = (q.appearances || []).find(a => a.course === courseId);
      questions.push({ origin: 'real', calculator: q.calculator === true, id: q.id, title: (seen && seen.title) || q.title, url: q.url, marks: q.marks,
        images: q.paperImages || [], end: q.end || null, parts });
    }
    const topics = uniq(statements.map(s => String(s.topic))).map(t => ({ id: t, name: (data.topics && data.topics[t]) || 'Topic ' + t }));
    // Every big part's plan, as the pool the wrong plans are drawn from.
    const plans = questions.flatMap(q => q.parts.filter(hasPlan).map(p => ({ id: `${q.id}#${p.index}`, q: q.id, method: p.method, part: p })));
    return { course, statements, byId, skillHome, topics, questions, plans, generated: [], lessons: [] };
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
      const names = new Map(st.concat(skills.map(s => s.home)).flatMap(s => s.subtags || []).map(t => [t.id, skillWords(t)]));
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

  /* Signal words: wording that exam questions use to point at a skill, such as "given that" for
     conditional probability. `words` is the wording offered as an option, `means` completes
     "Which words signal …?", and `says` is shown after the answer. A signal belongs to the skills
     whose id matches `skills`. It is general, like a start-point: the bank holds exam questions as
     images, so nothing here claims the words are printed in the question on the page. */
  const SIGNALS = Object.freeze([
    ['given-that', '“given that …”', 'conditional probability', 'Only the cases where the condition holds count: divide by the probability of the condition.', /conditional/],
    ['roots-count', '“two equal roots”, “no real roots”', 'the discriminant', 'How many roots there are is decided by b² − 4ac: zero for equal roots, positive for two, negative for none. “Value or values” warns there may be more than one answer.', /discriminant/],
    ['at-least', '“at least”, “at most”, “more than”', 'a cumulative binomial probability', 'A range of outcomes, so use the cumulative command. Check whether the end value is included.', /4\.8\.cumulative-probability/],
    ['exactly-r', '“exactly 3 of the 10”', 'a single binomial probability', 'One outcome only, so the probability of that one value.', /4\.8\.exact-probability/],
    ['independent', '“independent”', 'multiplying probabilities', 'For independent events P(A and B) = P(A) × P(B).', /4\.6\.independent/],
    ['rate', '“rate of change”, “how fast”', 'a derivative', 'A rate of change is a derivative: differentiate, then substitute.', /interpret-derivative|related-rates/],
    ['greatest', '“greatest”, “least”, “maximum”, “minimum”', 'setting the derivative to zero', 'A largest or smallest value sits where the derivative is zero, or at an end of the domain.', /optimi|optimal-input|optimum-value|max-speed/],
    ['total-distance', '“total distance travelled”', 'integrating speed, not velocity', 'Distance counts every movement, so integrate |v|. Displacement can cancel out.', /total-distance/],
    ['forever', '“sum to infinity”, “in the long run”', 'the sum to infinity', 'The terms shrink, so the total approaches u₁ ÷ (1 − r). It needs |r| < 1.', /sum-to-infinity|1\.8\.applications/],
    ['exact', '“exact value”', 'no decimals', 'Leave fractions, surds, π, e or ln in the answer. A decimal loses the mark.', /exact-special|evaluate-definite|inverse-trig-values/],
    ['show-that', '“show that”', 'the answer being given', 'The result is printed, so the marks are for every line that leads to it. Do not start from the answer.', /show-derivative-form|identity-lhs-rhs/],
    ['tangent', '“tangent to the curve at …”', 'the gradient from the derivative', 'The tangent has the gradient of the curve at that point: the derivative there.', /tangent-equation|tangent-gradient/],
    ['normal', '“normal to the curve at …”', 'the perpendicular gradient', 'The normal is perpendicular to the tangent: its gradient is −1 ÷ (the derivative there).', /normal-equation/],
    ['perp-vectors', '“perpendicular” (two vectors)', 'a dot product of zero', 'Perpendicular vectors have a dot product of zero.', /perpendicular-test/],
    ['perp-lines', '“perpendicular to the line”', 'gradients that multiply to −1', 'Perpendicular lines have gradients that multiply to −1; parallel lines share a gradient.', /parallel-perpendicular|parallel-or-perpendicular|bisector-gradient/],
    ['increasing', '“increasing”, “decreasing”', 'the sign of the first derivative', 'Increasing where the derivative is positive, decreasing where it is negative.', /increasing-decreasing|sign-at-point/],
    ['concave', '“concave up”, “point of inflexion”', 'the second derivative', 'Concavity is the sign of the second derivative; it changes sign at a point of inflexion.', /concavity|points-of-inflexion/],
    ['expected-number', '“expected number of …”', 'number of trials × probability', 'Multiply how many times it is tried by the probability each time.', /expected-occurrences/],
    ['fair', '“a fair game”', 'an expected gain of zero', 'Fair means the expected gain is zero: set E(X) equal to the cost of playing.', /fair-game/],
    ['depreciates', '“loses 12 % of its value each year”', 'a multiplier below 1', 'A fall by a percentage each year is a geometric sequence with ratio 1 − r.', /depreciation/],
    ['compounded', '“compounded monthly”, “quarterly”', 'the periods per year', 'The interest is added that many times a year: it sets k in the formula, or C/Y on the Finance Solver.', /1\.4\.(future-value|find-rate-or-pv|find-time)/],
    ['steady', '“in the long term”, “steady state”', 'a Markov chain settling down', 'The state that no longer changes when multiplied by the transition matrix.', /steady-state/],
    ['significance', '“at the 5 % significance level”', 'comparing a p-value', 'Compare the p-value with 0.05: smaller means reject the null hypothesis.', /chi-squared|goodness-of-fit|t-test|mean-test|paired-test|proportion-test|poisson-test|correlation-test/],
    ['bearing', '“on a bearing of 120°”', 'an angle clockwise from north', 'A bearing is measured clockwise from north. Draw the north line first.', /bearings/],
    ['elevation', '“angle of elevation”, “of depression”', 'an angle from the horizontal', 'Both are measured from the horizontal: up for elevation, down for depression.', /elevation/],
    ['inverse', '“f⁻¹”, “the inverse function”', 'swapping x and y', 'Swap x and y, then rearrange for y. Its domain is the range of f.', /find-inverse|inverse-undo/],
    ['enclosed', '“the area enclosed by”, “bounded by”', 'a definite integral', 'An area is a definite integral; the limits are where the graphs or axes meet.', /area-between-curves|area-expression|area-positive|area-with-negative/],
    ['arranged', '“arranged in a row”, “in order”', 'order mattering', 'Order matters, so count arrangements (permutations).', /\.permutations|restricted-arrangements/],
    ['chosen', '“a committee is chosen”, “selected”', 'order not mattering', 'Only who is picked matters, so count selections (combinations).', /\.combinations/],
    ['initially', '“initially”, “at the start”', 't = 0', 'Substitute t = 0: the starting value is the constant in front of the exponential.', /exp-model|exponential-model/],
    ['outlier', '“determine whether … is an outlier”', 'the 1.5 × IQR fences', 'An outlier is more than 1.5 × IQR below Q1 or above Q3.', /outlier-test/],
    ['top-percent', '“the top 10 %”, “the lowest 5 %”', 'the inverse normal', 'A probability is given and a value is wanted: the inverse normal, with the area to the left.', /inverse-normal/],
    ['rotated', '“rotated 360° about the x-axis”', 'a volume of revolution', 'Rotating a region about an axis makes a solid: π times the integral of the radius squared.', /volume-x-axis|volume-y-axis/],
    ['approaches', '“approaches”, “in the long term the value …”', 'a horizontal asymptote', 'The value the model gets close to but never reaches: the constant added to the exponential.', /horizontal-asymptote/],
  ].map(([id, words, means, says, skills]) => Object.freeze({ id, words, means, says, skills })));
  const signalsOf = part => SIGNALS.filter(c => part.skills.some(s => c.skills.test(s.id)));
  // The signals whose skills sit in what the student has learned, as the pool for wrong options:
  // those from the part's own topic first, so the choice is between neighbours.
  function signalRivals(ctx, part, learned) {
    const own = new Set(signalsOf(part).map(c => c.id));
    const homes = c => [...ctx.skillHome].filter(([id, st]) => learned.has(st.code) && c.skills.test(id)).map(([, st]) => String(st.topic));
    const pool = SIGNALS.filter(c => !own.has(c.id)).map(c => ({ c, topics: homes(c) })).filter(x => x.topics.length);
    const near = x => x.topics.some(t => part.topics.includes(t));
    return [pool.filter(near).map(x => x.c), pool.filter(x => !near(x)).map(x => x.c)];
  }

  // ── the plan of a big part ───────────────────────────────────────────────
  const hasPlan = p => isBig(p) && p.method.length > 0 && p.method.length <= PLAN_MAX;
  /* Wrong plans come from other big parts inside what the student has learned that share no skill
     with this part, so a wrong plan is never a second right one. Nearest first: the same
     statement, then the same topic, then anything learned. */
  function planRivals(ctx, part, learned) {
    const own = new Set(part.skills.map(s => s.id)), said = new Set([part.method.toLowerCase()]);
    const ok = ctx.plans.filter(x => x.part !== part && x.part.statements.every(s => learned.has(s.code)) && !x.part.skills.some(s => own.has(s.id)));
    const rank = x => (x.part.statements.some(s => part.statements.includes(s)) ? 0 : x.part.topics.some(t => part.topics.includes(t)) ? 1 : 2);
    return [0, 1, 2].map(r => ok.filter(x => rank(x) === r && !said.has(x.method.toLowerCase())));
  }
  const planStep = (ctx, part, learned) => hasPlan(part) && planRivals(ctx, part, learned).reduce((n, l) => n + new Set(l.map(x => x.method.toLowerCase())).size, 0) >= 2;

  // ── which questions may be served ────────────────────────────────────────
  // learned: a Set of the course's syllabus codes. Every part must sit inside it.
  const inside = (q, learned) => q.parts.every(p => p.statements.every(s => learned.has(s.code)));
  const learnedTopics = (ctx, learned) => ctx.topics.filter(t => ctx.statements.some(s => String(s.topic) === t.id && learned.has(s.code)));
  // source: 'real' (exam questions), 'generated' (Practice exercises) or 'both'.
  // focus: 'big' keeps, in a dissection, only the exam questions that have a part worth BIG marks or more.
  function eligible(ctx, learned, depth, source, focus) {
    const from = source === 'generated' ? ctx.generated : source === 'both' ? ctx.questions.concat(ctx.generated) : ctx.questions;
    const pool = from.filter(q => inside(q, learned) && (focus !== 'big' || depth < 3 || q.origin !== 'real' || q.parts.some(isBig)));
    if (depth === 1) return learnedTopics(ctx, learned).length < 2 ? [] : pool.filter(q => q.parts[0].topics.length === 1);
    if (depth === 2) return learned.size < 2 ? [] : pool.filter(q => q.parts[0].statements.length === 1);
    if (depth === 4) return pool.filter(q => q.parts.some(p => p.start.length));
    return pool;
  }
  // Why a pool is empty, in the student's words.
  function emptyReason(ctx, learned, depth, source, focus) {
    if (!learned.size) return 'Tick what you have learned so far in the list.';
    const what = source === 'generated' ? 'generated exercise' : source === 'both' ? 'question' : 'exam question';
    if (depth === 1 && learnedTopics(ctx, learned).length < 2) return 'Recognising the topic needs at least two topics ticked. Tick more, or choose a deeper recognition depth.';
    if (depth === 4) return `No ${what} inside what you have ticked has a start-point yet. Start-points cover triangle trigonometry, sequences and the differentiation rules so far.`;
    if (focus === 'big' && depth >= 3 && source === 'real') return `No exam question with a part worth ${BIG} marks or more sits wholly inside what you have ticked. Tick more of the syllabus, or ask about every part.`;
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
     Skills step for each new set of lessons the parts bring; with { ctx, learned } a big part
     also gets its plan step, and a part of any size whose skill has a signal gets the signal step. opts.focus 'big' asks, in a dissection, only about the parts worth
     BIG marks or more when the question has any; the topic is then asked about the first of them. */
  function plan(q, depth, opts) {
    const o = opts || {};
    const quick = DEPTHS[depth - 1].mode === 'quick';
    const big = !quick && o.focus === 'big' ? q.parts.filter(isBig) : [];
    const parts = quick ? [q.parts[0]] : big.length ? big : q.parts;
    // from: the depth the drill-down starts at, for a student who no longer needs the first steps.
    const from = Math.min(Math.max(Number(o.from) || 1, 1), Math.min(depth, 3));
    const canTopic = !(o.ctx && o.learned) || learnedTopics(o.ctx, o.learned).length >= 2;
    const canStatement = p => !(o.ctx && o.learned) || o.ctx.statements.some(s => o.learned.has(s.code) && !p.statements.includes(s));
    const statementsAsked = new Set(), lessonsAsked = new Set(), signalsAsked = new Set();
    return parts.flatMap(p => {
      const steps = [];
      if (from <= 1 && p === parts[0] && canTopic) steps.push('topic');
      const key = p.statements.map(s => s.id).sort().join('|');
      if (from <= 2 && depth >= 2 && canStatement(p) && !statementsAsked.has(key)) { statementsAsked.add(key); steps.push('statement'); }
      if (depth >= 3) steps.push('skill');
      // One signal per part, and each signal once in a question.
      const signal = depth >= 3 && o.ctx && o.learned && signalRivals(o.ctx, p, o.learned).flat().length >= 2 ? signalsOf(p).find(c => !signalsAsked.has(c.id)) : null;
      if (signal) signalsAsked.add(signal.id);
      if (signal) steps.push('signal');
      if (depth >= 3 && o.ctx && o.learned && planStep(o.ctx, p, o.learned)) steps.push('plan');
      if (depth >= 4 && p.start.length) steps.push('rule', 'match');
      if (!quick && o.allowed && o.ctx && calcStep(o.ctx, p)) {
        const set = lessonsFor(o.ctx, p).map(l => l.id).sort().join('|');
        if (!lessonsAsked.has(set)) { lessonsAsked.add(set); steps.push('calc'); }
      }
      return steps.map(kind => (kind === 'signal' ? { part: p.index, kind, quick, signal: signal.id } : { part: p.index, kind, quick }));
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
      return { ...spec, multi: false, prompt: 'Which part of the syllabus?',
        options: picked.map(s => ({ id: s.id, code: s.code, label: statementWords(s), full: s.title })), correct: [shown.id] };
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
      // A wrong option never reads the same as a skill the part carries, or as another option.
      const mine = new Set(part.skills.map(s => s.name));
      const wrong = uniqBy(uniqBy(sibling.concat(near, far), t => t.id).filter(t => !mine.has(skillWords(t))), skillWords).slice(0, 2);
      const shown = shuffle(part.skills, rand)[0];
      const options = shuffle([shown, ...wrong.map(t => ({ id: t.id, name: skillWords(t) }))], rand).map(t => ({ id: t.id, label: t.name }));
      return { ...spec, multi: false, prompt: own.size > 1 ? 'Which of these is a skill here?' : 'Which skill?', options, correct: [shown.id] };
    }
    if (spec.kind === 'signal') {
      const own = SIGNALS.find(c => c.id === spec.signal);
      const wrong = signalRivals(ctx, part, learned).flatMap(l => shuffle(l, rand)).slice(0, 2);
      return { ...spec, multi: false, says: own.says, words: own.words, prompt: `Which words signal ${own.means}?`,
        options: shuffle([own, ...wrong], rand).map(c => ({ id: c.id, label: c.words })), correct: [own.id] };
    }
    if (spec.kind === 'plan') {
      const wrong = uniqBy(planRivals(ctx, part, learned).flatMap(l => shuffle(l, rand)), x => x.method.toLowerCase()).slice(0, 2);
      const options = shuffle([{ id: 'own', label: part.method }, ...wrong.map(x => ({ id: x.id, label: x.method }))], rand);
      return { ...spec, multi: false, marks: part.marks, chunks: chunks(part.method), prompt: 'What is the plan?', options, correct: ['own'] };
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
      return { ...spec, multi: false, prompt: 'Which rule earns the method mark?',
        options: rivals(group, correct, rand).map(id => ({ id, label: START[id].label, formula: START[id].formula || null, tex: START[id].tex || null })), correct };
    }
    const rule = correct.includes(chosenRule) ? chosenRule : correct[0];
    return { ...spec, multi: false, rule, prompt: `Why “${START[rule].label}”?`,
      options: shuffle(rivals(group, [rule], rand, correct), rand).map(id => ({ id, label: START[id].needs })), correct: [rule] };
  }
  // Three options at most: the right ones and the rules most often reached for by mistake. In the
  // triangle group the right-triangle ratios are always among them.
  function rivals(group, right, rand, never = right) {
    const others = shuffle(group.filter(id => !never.includes(id)), rand);
    const first = others.filter(id => id === 'right'), rest = others.filter(id => id !== 'right');
    const picked = [...right, ...first.concat(rest).slice(0, Math.max(0, 3 - right.length))];
    return group.filter(id => picked.includes(id));
  }
  // The student wording of a statement and of a skill. Without one, a long syllabus title is cut
  // at a word so an option reads at a glance; the full title is shown after.
  const clip = t => t.length <= 46 ? t : t.slice(0, 46).replace(/[\s,;:]+\S*$/, '') + '…';
  const statementWords = s => s.plain || clip(s.title);
  const skillWords = t => t.plain || t.name;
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

  return Object.freeze({ DEPTHS, START, SKILL_START, rng, shuffle, prepare, generated, lessons, lessonsFor, statementWords, SIGNALS, signalsOf, BIG, PLAN_MAX, isBig, hasPlan, chunks, eligible, emptyReason, inside, plan, build, mark, regions, partName });
});
