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
    { id: 3, name: 'Skill', mode: 'dissect', about: 'Dissection. The topic, then for each part its part of the syllabus, the skill it tests, what its wording tells you and, for a part worth 4 marks or more, the plan.' },
    { id: 4, name: 'Start-point', mode: 'dissect', about: 'Dissection. As for skill, but where a part starts with a rule you choose the rule and say why it fits.' },
    { id: 5, name: 'Walk-through', mode: 'dissect', adaptive: true, about: 'For each part: spot what the wording tells you, then choose the first move. No syllabus codes to name, and nothing to solve.' },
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
    // read[3] is set only where a teacher has checked the reading against the markscheme.
    return { start: read[1].filter(id => START[id]), first: { step: read[0], or: read[2] || [], reviewed: read[3] === 1 } };
  }
  function prepare(data, courseId, firstMarks, responses) {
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
        const evidence = responses?.[q.id]?.[p.label];
        const response = evidence?.marks === p.marks ? evidence : null;
        return { index, label: p.label, marks: p.marks, anchor: p.anchor || null, response, method: String(p.skill || '').trim(), signals: p.signals || [],
          statements: st, topics: st.every(Boolean) ? uniq(st.map(s => String(s.topic))) : [],
          skills: (p.sub || []).map(s => ({ id: s.id, name: said.get(s.id) || s.name })),
          ...startOf(q, p, firstMarks) };
      });
      // A part the course's syllabus cannot name, or with no skill, cannot be checked: leave the question out.
      if (parts.some(p => !p.statements.length || !p.statements.every(Boolean) || !p.skills.length)) continue;
      const seen = (q.appearances || []).find(a => a.course === courseId);
      questions.push({ origin: 'real', calculator: q.calculator === true, id: q.id, title: (seen && seen.title) || q.title, url: q.url, marks: q.marks,
        images: q.paperImages || [], end: q.end || null, introSignals: q.introSignals || [], parts });
    }
    const topics = uniq(statements.map(s => String(s.topic))).map(t => ({ id: t, name: (data.topics && data.topics[t]) || 'Topic ' + t }));
    // Every big part's plan, as the pool the wrong plans are drawn from.
    const plans = questions.flatMap(q => q.parts.filter(hasPlan).map(p => ({ id: `${q.id}#${p.index}`, q: q.id, method: p.method, part: p })));
    return { course, statements, byId, skillHome, topics, questions, plans, generated: [], lessons: [] };
  }

  /* Generated exercises from Practice, as a second and separately labelled source. A generator
     is tagged as a whole, not part by part, so its exercise is dissected as one piece.
     A level-five family is admitted only by an authored, Challenge-only reading route.
     Quick-fire and the ordinary generated pool keep the existing eligibility rules. */
  function generated(ctx, descriptors, routes) {
    const out = [];
    for (const d of descriptors || []) {
      if (!['value', 'self'].includes(d.format)) continue;
      const st = uniq(d.statements || []).map(id => ctx.byId.get(id));
      const skills = uniq(d.skills || []).map(id => ({ id, home: ctx.skillHome.get(id) }));
      if (!st.length || !st.every(Boolean) || !skills.length || !skills.every(s => s.home)) continue;
      // A reading route is used only when every skill it credits is one of the generator's own.
      const route = routes && routes[d.id];
      const routed = route && route.decisions.every(x => x.skills.every(id => skills.some(s => s.id === id))) ? route : null;
      const challenge = Boolean(routed?.challenge && d.levels?.includes(5));
      const levels = challenge ? [5] : (d.levels || []).filter(l => l >= 1 && l <= 4);
      if (!levels.length || (!challenge && skills.length > 3)) continue;
      const names = new Map(st.concat(skills.map(s => s.home)).flatMap(s => s.subtags || []).map(t => [t.id, skillWords(t)]));
      out.push({ origin: 'generated', id: 'generated:' + d.id, generator: d.id, levels, title: d.title, url: null, marks: null, images: [], end: null, challenge, route: routed?.challenge && !challenge ? null : routed,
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

  /* Signal words: wording in a question that tells the student something before any mathematics
     is done, such as "given that" for conditional probability or "hence" for using the previous
     result. The words are found in the question's own text (data/question-text.json, read from
     the images by OCR) when the site is built, so a step quotes what is printed in the part or
     in the opening. `find` is what to look for, `means` is the answer offered as an option and
     `says` the sentence shown after; `cue` names the wording, for telling a student who chose
     another signal's meaning which words that meaning goes with. A signal with `skills` counts only where a tagged skill
     matches, so "given that f(1) = 3" is not read as conditional probability; one without is a
     command term and counts wherever it is printed. */
  const SIGNALS = Object.freeze([
    ['given-that', /given that/i, 'Conditional probability', 'Only the cases where the condition holds count: divide by the probability of the condition.', /conditional/, '“given that”'],
    ['roots-count', /(two|2) (distinct|different|equal)[a-z ]{0,12}(roots|solutions|zeros)|equal roots|no real (roots|solutions)|exactly (one|two) [a-z ]{0,12}(root|solution|point)|(one|two|no) (real )?(solutions?|roots?)|does not (intersect|meet|cross)|is (a )?tangent to/i, 'Use the discriminant', 'How many roots there are is decided by b² − 4ac: zero for equal roots, positive for two, negative for none.', /discriminant/, '“two equal roots” or “no real roots”'],
    ['at-least', /at least|at most|more than|fewer than|less than|no more than|not more than/i, 'A cumulative probability: a range of outcomes', 'A range of outcomes, so use the cumulative command. Check whether the end value is included.', /4\.8\.cumulative-probability/, '“at least” or “at most”'],
    ['exactly-r', /exactly/i, 'The probability of one single outcome', 'One outcome only, so the probability of that one value.', /4\.8\.exact-probability/, '“exactly”'],
    ['independent', /independent/i, 'Multiply the probabilities', 'For independent events P(A and B) = P(A) × P(B).', /4\.6\.independent/, '“independent”'],
    ['binomial-frame', /independent(ly)? of|independently/i, 'A binomial: fixed trials, same probability', 'A fixed number of independent trials with the same probability each time is a binomial distribution.', /4\.8\./, '“independently”'],
    ['normal-frame', /normally distributed|normal distribution/i, 'Use the given mean and standard deviation', 'The opening hands you the mean and the standard deviation. Sketch the curve and shade what is asked.', /4\.9\.|4\.12\.|normal/, '“normally distributed”'],
    ['without-replacement', /without replac/i, 'The probabilities change after each pick', 'Nothing is put back, so the totals drop by one for the next pick.', /4\.6\.|4\.5\.|4\.11\./, '“without replacement”'],
    ['mutually-exclusive', /mutually exclusive/i, 'P(A and B) = 0', 'The events cannot both happen, so P(A or B) is just P(A) + P(B).', /4\.6\./, '“mutually exclusive”'],
    ['arith-frame', /(increas|decreas|ris|fall|grow|add)\w* by \$?\d[\d,.]*(?!\s?%)[ a-z$]{0,24}(each|every|per)\b|arithmetic (sequence|series|progression)/i, 'Add the same amount each time', 'A fixed amount added each time is an arithmetic sequence: that amount is d.', /1\.2\./, '“increases by the same amount each year”'],
    ['geom-frame', /(increas|decreas|ris|fall|grow)\w* by \d[\d.]*\s?%[ a-z]{0,24}(each|every|per)\b|geometric (sequence|series|progression)/i, 'Multiply by the same ratio each time', 'A fixed percentage change each time is a geometric sequence: the multiplier is r.', /1\.3\.|1\.4\.|1\.8\.|exp/, '“increases by a percentage each year”'],
    ['rate', /rate of change|how fast|rate at which/i, 'Differentiate', 'A rate of change is a derivative: differentiate, then substitute.', /interpret-derivative|related-rates|5\.1\.|5\.3\./, '“rate of change”'],
    ['greatest', /greatest|least|maximum|minimum|largest|smallest|maximi[sz]e|minimi[sz]e/i, 'Set the derivative to zero', 'Check where the derivative is zero or undefined, and any endpoints in the domain. Compare candidates when the question asks for the overall maximum or minimum.', /optimi|optimal-input|optimum-value|max-speed|stationary/, '“greatest”, “least” or “maximum”'],
    ['total-distance', /total distance/i, 'Integrate speed, not velocity', 'Distance counts every movement, so integrate |v|. Displacement can cancel out.', /total-distance/, '“total distance”'],
    ['at-rest', /changes direction|at rest|comes to rest|instantaneously at rest/i, 'The velocity is zero', 'Solve v = 0 for candidate times. Being at rest only requires zero velocity. To show a change of direction, check that the velocity changes sign.', /5\.9\.|kinemat|velocity|3\.12\./, '“at rest” or “changes direction”'],
    ['forever', /sum to infinity|infinite (geometric )?(sequence|series)|in the long (run|term)|eventually/i, 'Find the limit of the running total', 'The terms shrink, so the total approaches u₁ ÷ (1 − r). It needs |r| < 1.', /sum-to-infinity|1\.8\./, '“sum to infinity” or “in the long run”'],
    ['tangent', /tangent/i, 'Its gradient is the derivative at the point', 'The tangent has the gradient of the curve at that point: the derivative there.', /tangent-equation|tangent-gradient|tangent-meets|read-from-tangent/, '“tangent”'],
    ['normal', /\bnormal\b/i, 'Gradient is −1 ÷ the derivative', 'For a finite nonzero tangent gradient, take its negative reciprocal. If the tangent is horizontal, the normal is vertical.', /normal-equation/, '“normal” to a curve'],
    ['perp-vectors', /perpendicular|right angle|orthogonal/i, 'The dot product is zero', 'Perpendicular vectors have a dot product of zero.', /perpendicular-test/, '“perpendicular” vectors'],
    ['perp-lines', /perpendicular/i, 'The gradients multiply to −1', 'For lines with defined gradients, perpendicular gradients multiply to −1. A horizontal and a vertical line are also perpendicular.', /parallel-perpendicular|parallel-or-perpendicular|bisector-gradient|bisector-equation/, '“perpendicular” lines'],
    ['increasing', /increasing|decreasing/i, 'Look at the sign of the first derivative', 'Increasing where the derivative is positive, decreasing where it is negative.', /increasing-decreasing|sign-at-point/, '“increasing” or “decreasing”'],
    ['concave', /concave|inflexion|inflection/i, 'Use the second derivative', 'Concavity is the sign of the second derivative; it changes sign at a point of inflexion.', /concavity|points-of-inflexion/, '“concave” or “point of inflexion”'],
    ['expected-number', /expected number|expect/i, 'Number of trials × probability', 'Multiply how many times it is tried by the probability each time.', /expected-occurrences/, '“expected number”'],
    ['fair', /\bfair\b/i, 'The expected gain is zero', 'For a fair game, expected net gain is zero. If the random variable is the payout before the entry fee, set its expectation equal to the fee.', /fair-game/, 'a “fair” game'],
    ['depreciates', /depreciat|loses? [\d.]+\s?%|decreases? by [\d.]+\s?%/i, 'A multiplier below 1 each year', 'A fall by a percentage each year is a geometric sequence with ratio 1 − r.', /depreciation/, '“depreciates”'],
    ['compounded', /compounded (annually|yearly|half-yearly|quarterly|monthly|weekly|daily)/i, 'How many times a year interest is added', 'Annually is once a year, half-yearly 2, quarterly 4, monthly 12. That number is k in the formula, or C/Y on the Finance Solver.', /1\.4\./, '“compounded monthly”'],
    ['steady', /long[- ]term|steady[- ]state|long run/i, 'A state unchanged by the next step', 'The state that no longer changes when multiplied by the transition matrix.', /steady-state/, '“steady state” or “long term”'],
    ['significance', /significance level|level of significance/i, 'Compare the p-value with it', 'A p-value smaller than the significance level means reject the null hypothesis.', /chi-squared|goodness-of-fit|t-test|mean-test|paired-test|proportion-test|poisson-test|correlation-test|test-conditions|hypotheses/, '“significance level”'],
    ['bearing', /bearing/i, 'An angle clockwise from north', 'A bearing is measured clockwise from north. Draw the north line first.', /bearings/, '“bearing”'],
    ['elevation', /angle of (elevation|depression)/i, 'An angle measured from the horizontal', 'Both are measured from the horizontal: up for elevation, down for depression.', /elevation/, '“angle of elevation”'],
    ['inverse', /inverse/i, 'Swap x and y, then rearrange', 'Swap x and y, then rearrange for y. Its domain is the range of f.', /find-inverse|inverse-undo/, '“inverse”'],
    ['enclosed', /enclosed|bounded by|shaded region|area of the region/i, 'A definite integral', 'Use the region’s boundaries for the limits. For area between curves, subtract the lower curve from the upper one and split where their order changes.', /area-between-curves|area-expression|area-positive|area-with-negative/, '“enclosed” or “bounded by”'],
    ['arranged', /arrang|in a row|in a line|different orders?/i, 'Order matters: count arrangements', 'Order matters, so count arrangements (permutations).', /\.permutations|restricted-arrangements/, '“arranged” or “in a row”'],
    ['chosen', /chosen|selected|committee|choose/i, 'Order does not matter: count selections', 'Only who is picked matters, so count selections (combinations).', /\.combinations/, '“chosen” or “selected”'],
    ['initially', /initial(ly)?|at the start/i, 'Substitute t = 0', 'The starting value is what the model gives at t = 0.', /exp-model|exponential-model|find-parameters|5\.9\./, '“initially”'],
    ['outlier', /outlier/i, 'Check the 1.5 × IQR fences', 'An outlier is more than 1.5 × IQR below Q1 or above Q3.', /outlier-test/, '“outlier”'],
    ['rotated', /rotated|revolved|revolution/i, 'The volume of the resulting solid', 'Rotating a region about an axis makes a solid: π times the integral of the radius squared.', /volume-x-axis|volume-y-axis|5\.17\.|5\.12\./, '“rotated”'],
    // Command terms: these count wherever they are printed.
    ['hence-otherwise', /hence or otherwise/i, 'Use the earlier result, or another valid way', 'An earlier result is the intended route and usually the shortest, but any correct method earns the marks.', null, '“hence or otherwise”'],
    ['hence', /\bhence\b(?! or otherwise)/i, 'You must use a result already found', 'Use a result you have already found in this question, usually the part just before. A fresh method that ignores it can lose the marks, even with a right answer.', null, '“hence”'],
    ['show-that', /show that|prove that/i, 'Prove the result from what you know', 'The printed result is your target, not a starting assumption. Begin with a definition, a given fact or a result proved earlier. Show the key steps that make the target follow.', null, '“show that”'],
    ['write-down', /write down/i, 'No working needed', 'Read it off, or take it straight from the calculator. It is worth few marks for a reason.', null, '“write down”'],
    ['exact', /\bexact\b/i, 'Keep the full value without rounding', 'Do not round. Keep fractions, surds, π, e or ln as they are. A decimal is fine only when it is the whole value (0.125 is exact; 0.333 is not).', null, '“exact”'],
    ['values', /value\(s\)|values of|possible values|all (the )?values/i, 'There may be more than one answer', 'The plural is a warning: look for every value that works, not just the first.', null, '“values of”'],
    ['in-terms-of', /in terms of/i, 'The answer is an expression, not a number', 'Leave the letters in: the answer is a formula in the letters named.', null, '“in terms of”'],
    ['sketch', /\bsketch\b/i, 'Right shape and key points, not plotted', 'Show the shape with intercepts, turning points and asymptotes labelled. It is not an accurate plot.', null, '“sketch”'],
    ['justify', /justify|give a reason|explain why/i, 'A number alone earns nothing: say why', 'The mark is for the reason. Quote the values you compared.', null, '“justify”'],
    ['rounding', /correct to|significant figures|decimal places|nearest/i, 'Round as instructed, not to 3 s.f.', 'The instruction replaces the usual three significant figures. Round only at the end.', null, '“correct to” or “to the nearest”'],
  ].map(([id, find, means, says, skills, cue]) => Object.freeze({ id, find, means, says, skills, cue })));
  const SIGNAL = new Map(SIGNALS.map(c => [c.id, c]));
  /* The signals printed in a piece of text, for the build: [{ id, quote }] in table order, where
     quote is the wording as printed. skillIds are the skills the text may be read against. */
  function findSignals(text, skillIds) {
    const out = [];
    for (const c of SIGNALS) {
      if (c.skills && !skillIds.some(id => c.skills.test(id))) continue;
      const t = String(text || ''), m = t.match(c.find);
      if (!m) continue;
      // The quote runs to whole words: "arrang" is quoted as "arranged".
      let from = m.index, to = m.index + m[0].length;
      while (from > 0 && /[a-z]/i.test(t[from - 1])) from--;
      while (to < t.length && /[a-z]/i.test(t[to])) to++;
      out.push({ id: c.id, quote: t.slice(from, to).replace(/\s+/g, ' ').trim().toLowerCase() });
    }
    return out;
  }
  // Wrong meanings: other signals not printed here. A command term is set against command terms;
  // a skill's signal against signals from what the student has learned, the part's topic first.
  // Compare operations rather than the category printed in the exam opening.
  const sequenceFrame = id => id === 'arith-frame' || id === 'geom-frame';
  function sequenceReading(q, spec, rand) {
    // Teacher-reviewed application of the clue to the two terms in this opening.
    const twoSteps = q.id === 'aa-sl-2026-may-tz1-p1-q04' && spec.part === 0 && spec.intro && spec.signal === 'geom-frame';
    const options = twoSteps ? [
      { id: spec.signal, label: 'Multiply by the common ratio twice' },
      { id: 'sequence-once', label: 'Multiply by the common ratio once', reason: 'One multiplication moves one term forward. Count the two index steps between the terms given.' },
      { id: 'sequence-add', label: 'Add the common ratio twice', reason: 'A common ratio multiplies the term at each step; it is not an amount to add.' },
    ] : [
      { id: 'geom-frame', label: SIGNAL.get('geom-frame').means, reason: 'Multiplying by a fixed factor keeps the ratio between consecutive terms constant.' },
      { id: 'arith-frame', label: SIGNAL.get('arith-frame').means, reason: 'Adding a fixed amount keeps the difference between consecutive terms constant.' },
      { id: 'sequence-vary', label: 'Use a different multiplier at each step', reason: 'This pattern uses a fixed rule, not a changing multiplier.' },
    ];
    return { ...spec, reading: true, multi: false,
      prompt: twoSteps ? 'Look at the two terms given. How do you get from the earlier term to the later term?'
        : spec.intro ? 'Look at the opening. What rule links one term to the next?'
        : 'Look at this part. What rule links one term to the next?',
      says: twoSteps ? 'There are two steps between the given terms. Multiply by the same ratio once for each step.' : SIGNAL.get(spec.signal).says,
      options: shuffle(options, rand), correct: [spec.signal] };
  }
  // Read against the actual printed parts. Keep the starting move and the later use separate;
  // never store the numeric result or claim an unreviewed link to the preceding part.
  const EXAM_READINGS = {
    'aa-sl-2026-may-tz1-p1-q05': {
      a: ['show-that', 'Which rewrite lets you compare the log terms directly?',
        'Rewrite the base-25 log in base 5',
        'A shared base lets you split the logarithm with the power and product laws. You can also start in exponential form and translate back.',
        ['Change the base of only one term after splitting', 'When you change base, the factor applies to the whole logarithm.'],
        ['Treat the log of a product as a product of logs', 'A log of a product splits into a sum of logs, not a product.']],
      b: ['hence', 'Where can you use the result from part (a)?',
        'Replace the base-25 log in this equation',
        'Part (a) gives an equivalent base-5 expression. Use it where the base-25 log appears so you can combine terms with a common base.',
        ['Set the two logs in part (a) equal to each other', 'The identity gives a sum; its individual terms are not being set equal.'],
        ['Drop the logs while the right side is still a difference', 'First combine or rearrange the logs. You can compare arguments once each side is a single log of the same base.'], 'a'],
    },
    'aa-sl-2026-may-tz2-p1-q04': {
      a: ['show-that', 'Which expression do you put inside the other?',
        'Put the expression for g into f',
        'In f(g(x)), g gives the input for f. Replace every x in f before you expand. The printed formula is there to check where you end up.',
        ['Put the expression for f into g', 'That reverses the order and gives g(f(x)).'],
        ['Multiply the two functions at the same x', 'Composition feeds one output into the other function. It is not multiplication.']],
      b: ['hence', 'How can part (a) simplify the next equation?',
        'Use the expansion and group the exponential terms',
        'The printed expression from part (a) can be used even if you got stuck proving it. The square of the exponential and the exponential itself now behave like the terms of a quadratic. Any candidate for the exponential must be positive.',
        ['Take logs of each term in the sum', 'A logarithm does not distribute over addition. Look for a common exponential first.'],
        ['Substitute the target output for x', 'The given number is the target output, not the input. Set the expression equal to it.'], 'a'],
    },
    'aa-sl-2026-may-tz3-p1-q04': {
      a: ['show-that', 'How can you get from logs to a relation between p and r?',
        'Combine the logs and rewrite as a power',
        'The logs use the same base. Use a log law to collect them, then use what a logarithm means to get a relation between p and r.',
        ['Move the logs together by subtracting their arguments', 'A difference of logs is the log of a quotient, not of a difference.'],
        ['Raise p and r to the power 3', 'The number in the log equation tells you the exponent of the base, not an exponent to apply to each variable.']],
      b: ['hence', 'Which two pieces can you put together first?',
        'Use the relation from part (a) and rewrite the other log as a power',
        'Writing both relations without logs gives two expressions for the same variable. Equate them before trying to find either variable.',
        ['Use the relation from part (a) by itself to find both variables', 'One relation does not determine both values here. The other equation still matters.'],
        ['Replace the variable base of the second log with the base in part (a)', 'The second base is one of the unknowns. Keep it when you convert the equation.'], 'a'],
    },
    'aa-sl-2026-may-tz3-p2-q07': {
      c: ['show-that', 'What lets you write the surface area using only x?',
        'Use the fixed volume to write the height in terms of x',
        'Write the volume as base area times height. Isolate the height, then use it in the sum of the three pairs of faces. The printed area expression is what your working should lead to.',
        ['Solve the fixed-volume equation for x without using the height', 'The volume depends on both dimensions. Rearrange it to eliminate the height rather than expecting one value of x.'],
        ['Set the area equal to the fixed volume', 'Area and volume measure different things. Use the fixed volume as a constraint, not as the surface area.']],
      d: ['greatest', 'Which expression should you use to start the minimization?',
        'Differentiate the surface area in x from part (c)',
        'Part (c) turns this into a one-variable problem. Set the first derivative to zero to find a stationary candidate, then use the second derivative there to justify the minimum.',
        ['Differentiate the fixed volume and set its derivative to zero', 'The volume stays fixed. It is the surface area that you are minimizing.'],
        ['Set the second derivative to zero to find the minimum', 'A stationary point is found using the first derivative. The second derivative is used here to classify it.'], 'c'],
    },
    'aa-hl-2026-may-tz2-p1-q11': {
      c: ['show-that', 'How could you get a quadratic approximation from the fractions?',
        'Rewrite each denominator as a constant times 1 plus a multiple of x',
        'The partial fractions from part (a) give two separate reciprocals. Put each into a form you can expand with exponent −1, then combine like powers up to the requested degree.',
        ['Apply the finite binomial formula directly to the whole rational function', 'A reciprocal has exponent −1. Its series is not a finite polynomial; keep only the orders requested.'],
        ['Expand the denominators and invert each coefficient separately', 'Inverting individual coefficients does not give the reciprocal of a sum.'], 'a'],
      d: ['hence', 'How can the approximation from part (c) help with the integral?',
        'Integrate the polynomial from part (c) term by term',
        'Use the earlier polynomial on the same interval. Keep the signed integral separate from the positive area requested in the next subpart.',
        ['Integrate the original function again and call it the approximation', 'That would give the exact integral, not the result of using the series.'],
        ['Evaluate the polynomial only at the two endpoints and subtract', 'The endpoint subtraction uses an antiderivative, not the original polynomial.'], 'c'],
    },
    'ai-sl-2026-may-tz3-p2-q05': {
      c: ['show-that', 'Which lengths let you find the cone’s vertical height?',
        'Use the radius and slant height as sides of a right triangle',
        'The slant height is the hypotenuse. Find the vertical height with Pythagoras and use the radius in terms of the angle so the volume depends on one input.',
        ['Use the slant height as the vertical height in the volume formula', 'The slant follows the side of the cone. The height is perpendicular to the base.'],
        ['Use the remaining arc as the cone’s vertical height', 'The remaining arc wraps around the base; it does not measure height.'], 'b'],
      d: ['greatest', 'What should the calculator graph to find the best angle?',
        'Graph the printed volume against the angle',
        'Part (c) already gives the one-variable volume function. Find its highest point over the feasible angles. The input is the angle; the output is the volume.',
        ['Graph the cone radius and find its highest point', 'The angle giving the largest radius need not give the largest volume: the height changes too.'],
        ['Enter the printed volume as a constant', 'The expression changes with the angle. Graph it as a function rather than as one value.'], 'c'],
    },
    'ai-hl-2021-nov-tz0-p1-q17': {
      a: ['show-that', 'For a horizontal slice, what gives the radius of the water?',
        'Solve the curve equation for x in terms of the height y',
        'The bowl is formed around the y-axis. The radius is the horizontal distance to that axis, so square x as a function of y and integrate the disk areas up to the water height.',
        ['Use the height y as the disk radius', 'The height locates a slice. Its radius is measured sideways from the y-axis.'],
        ['Use y as a function of x and integrate disks about the x-axis', 'The bowl is formed around the y-axis, so the disks are stacked vertically.']],
      b: ['hence', 'What does “maximum capacity” tell you about the input?',
        'Use the full bowl height in the printed volume formula',
        'The bowl is full when the water reaches the top of the stated height range. Added slices have positive area, so capacity is the volume at that endpoint.',
        ['Set the derivative of the volume to zero first', 'This volume grows as more slices are added. The maximum here is an endpoint, not a stationary point.'],
        ['Use the bowl’s radius as the input to the volume formula', 'The input to the printed formula is the water height, not its radius.'], 'a'],
    },
    'aa-sl-2026-may-tz2-p1-q05': {
      a: ['show-that', 'What rewrite lets you see what cancels?',
        'Turn the sum of logs into the log of a product',
        'Rewrite each argument as a fraction. In the product the denominator of one factor matches the numerator of the next. The endpoints survive; the middle factors cancel.',
        ['Combine the logs by adding their arguments', 'Adding logarithms corresponds to multiplying, not adding, their arguments.'],
        ['Try to cancel the fractions inside separate logarithms', 'The matching factors can cancel once they are in one product. They cannot cancel across an addition sign.']],
      b: ['hence', 'What changes when the upper limit gets larger?',
        'The last uncancelled factor changes; the same cancellation works',
        'Part (a) shows a pattern, not just a value for one upper limit. Keep the same starting index and check which factor is left at the new upper end.',
        ['Every term now needs to be evaluated separately', 'The intermediate factors still cancel in pairs; their number is not what matters.'],
        ['Multiply the earlier sum by the number of additional terms', 'The summands differ. The useful feature is how adjacent factors cancel.'], 'a'],
    },
    'aa-hl-2026-may-tz3-p2-q12': {
      b: ['show-that', 'What should you do with the given substitution first?',
        'Differentiate the relation between the two unknown functions',
        'Both unknowns depend on x. Differentiate using the chain rule, replace the original derivative using the given equation, then use the substitution to collect terms in the new unknown.',
        ['Substitute only for y and leave the derivative unchanged', 'The equation must also express the derivative in the new variable. Differentiating the relation gives that link.'],
        ['Treat the new unknown as a constant when differentiating', 'It depends on x just as the original unknown does.']],
      c: ['hence', 'How do you use the transformed equation to start?',
        'Solve the linear equation first, then return to the original variable',
        'Use the equation printed in part (b), even if you did not finish its derivation. An integrating factor works. A further substitution to get a separable equation also works. Use the initial condition and convert back to the requested form.',
        ['Use the original equation as a separable equation', 'Its terms mix x and y. The transformed equation is linear and gives a direct route.'],
        ['Use the approximation from part (a) as the exact solution', 'The approximation is a numerical estimate at one input. It cannot supply an exact solution function.'], 'b'],
    },
    'ai-hl-2023-may-tz2-p1-q17': {
      b: ['show-that', 'If the numerical method cannot start, what can you still do?',
        'Separate the variables away from the initial point',
        'Group terms by variable and integrate where the equation is defined. Use the initial value to fix the resulting relation and the stated range of y to select the square-root branch.',
        ['Reject the initial value and choose a different one', 'The initial value still identifies the solution branch and constant; it cannot be replaced arbitrarily.'],
        ['Start Euler’s method by treating an undefined gradient as zero', 'An undefined expression is not a zero slope. Use an algebraic route instead.']],
      c: ['hence', 'How can you find the requested value without restarting Euler’s method?',
        'Put the requested input into the explicit solution',
        'The expression printed in part (b) gives y directly from x. Even if you could not derive it, use it here to evaluate the requested value.',
        ['Substitute the input into the differential equation and report its slope', 'The differential equation describes a rate of change. This part asks for the value of y, not its gradient.'],
        ['Choose a new starting point for Euler’s method', 'A different starting point is not needed: the printed solution can be evaluated directly.'], 'b'],
    },
    'ai-hl-2025-nov-tz0-p2-q07': {
      c: ['show-that', 'What condition produces the characteristic equation?',
        'Set the determinant of the shifted matrix equal to zero',
        'An eigenvector is nonzero. After shifting by an eigenvalue times the identity, the matrix must send a nonzero vector to zero, so that matrix is singular.',
        ['Set the determinant of the original matrix equal to zero', 'The eigenvalue enters through the shift. The determinant without the shift cannot give the characteristic equation.'],
        ['Subtract the eigenvalue from every entry of the matrix', 'The shift is a multiple of the identity. Only its diagonal entries change.']],
      d: ['values', 'How can you verify the eigenvector without solving for the eigenvalue?',
        'Multiply both sides out and use part (c) to replace the squared term',
        'The characteristic equation gives an equality the eigenvalue already satisfies. Use that equality to compare matching components; no decimal approximation or exact root is needed.',
        ['Solve the characteristic equation and substitute a decimal root', 'The instruction asks for a symbolic check without finding the eigenvalue. Use the equation it obeys.'],
        ['Compare the sum of the two vector components on each side', 'Equal sums do not show vectors are equal. Compare each component.'], 'c'],
      f: ['show-that', 'What makes the high matrix power manageable?',
        'Raise the diagonal entries to the power before multiplying in order',
        'Use the diagonal matrix and change-of-basis matrices from part (e). Only the diagonal matrix carries the power. The requested sequence term is one component of the resulting column.',
        ['Raise the entries of all three matrices to the power', 'The power is on the diagonal matrix. The other matrices change the basis and change it back.'],
        ['Swap the two outside matrices to simplify the product', 'The order of matrix multiplication matters. Keep the order given.'], 'e'],
      g: ['hence', 'How do the two earlier results give a formula in n alone?',
        'Find the roots using part (c) and put both into the formula from part (f)',
        'The characteristic equation gives the exact eigenvalues. The printed expression from part (f) is already a formula in those values and n, so substitute instead of repeating the matrix multiplication.',
        ['Replace the eigenvalues with the first two sequence terms', 'The eigenvalues are roots of the characteristic equation, not terms of the sequence.'],
        ['Use one eigenvalue and leave the other as an unknown', 'The printed formula includes both eigenvalues. Replace both to leave only n.'], 'f'],
    },
    'ai-sl-2025-may-tz1-p2-q05': {
      a: ['hence', 'Which two results belong in the equation of the edge?',
        'A point at the midpoint and the perpendicular gradient',
        'The edge is part of the perpendicular bisector. Use the midpoint from (i) as the point and the gradient from (ii) as the slope in a line equation.',
        ['The midpoint with the gradient between the two stations', 'That slope follows the segment, not the perpendicular bisector.'],
        ['One station with the perpendicular gradient', 'A station is a site, not a point on the edge. The midpoint lies on the edge.']],
      c: ['show-that', 'How can you check the distance from the reported location to station B?',
        'Use the two coordinate differences between the location and B',
        'Use horizontal and vertical differences in the distance formula. For the three-way tie, reason from the intersection of the perpendicular bisectors or check all three distances; matching two alone is not enough.',
        ['Compare the reported location’s x-coordinate with the x-coordinate of B', 'Distance uses the differences in both directions.'],
        ['Measure directly from the drawing and round to six significant figures', 'A reading from the drawing cannot justify that precision. Use the coordinates.']],
      d: ['hence', 'How do you turn the area from (d)(i) into actual area?',
        'Apply the length scale in both dimensions',
        'The earlier result is the area in grid square units from (d)(i), not the distance in part (c). A scale for length must be squared when converting an area.',
        ['Multiply the area once by the length scale', 'That converts only one dimension. Area has two dimensions.'],
        ['Square the grid area and multiply by the length scale once', 'Square the conversion factor, not the area you already calculated.']],
    },
    'aa-sl-2024-may-tz1-p2-q09': {
      b: ['show-that', 'How can the known area help you eliminate a term from the cosine rule?',
        'Express the side product using the area formula',
        'Both formulas use the two sides enclosing the known angle. The area formula gives their product. Replace that product in the cosine-rule expression for the fixed fence length.',
        ['Use the fence length as a perpendicular height in the area formula', 'The diagram does not make the fence perpendicular to either adjacent side.'],
        ['Use the sine rule to find a side without a known opposite pair', 'No known side–opposite angle pair is supplied for this small triangle. Use the included angle and the fixed area.']],
      c: ['hence', 'What second relation can you pair with the result from part (b)?',
        'The product of the two sides obtained from the fixed area',
        'Part (b) gives the sum of their squares, not the individual sides. Use the fixed area for the product, solve the two relations and check which lengths fit the geometry.',
        ['Assume the two sides are equal and split the sum of squares equally', 'Nothing says the two sides are equal. Using the fixed area supplies the missing relation.'],
        ['Treat the sum of the squares as the square of the sum', 'Squaring the sum would also introduce twice the product. You still need that second relation.'], 'b'],
    },
    'ai-hl-2025-may-tz1-p1-q09': {
      a: [null, 'What goes from the travel-time model into the year-long model?',
        'The unrounded chance of being late on one day',
        'Travel time is continuous. Use the actual cutoff and shade the upper tail. Then count late days with a binomial model. Stuck on the calculator? Draw and label that tail, then write the binomial setup using your daily probability.',
        ['The chance from a normal tail with the cutoff shifted to the next whole minute', 'Whole-minute boundaries do not change this continuous cutoff.'],
        ['The daily tail rounded to the final-answer precision', 'Round at the end. The binomial model uses the daily chance as its input.']],
      b: [null, 'What counts as a success in the new binomial model?',
        'Being late and having it recorded',
        'Keep the earlier daily chance, not the year-long answer. Adjust for correct recording and write the requested upper tail before evaluating.',
        ['Being late whether or not it was recorded', 'The detention rule depends on the record, not lateness alone.'],
        ['Being marked on time despite being late', 'That is a missed record, not a count toward detention.'], 'a'],
    },
    'aa-sl-2025-may-tz1-p1-q09': {
      a: ['show-that', 'In the triangle, what does the side BC measure?',
        'The diameter of the cylinder’s base',
        'The triangle has the sphere diameter as its hypotenuse and the cylinder diameter adjacent to the marked angle. The height is opposite. Use these lengths when choosing each trig ratio.',
        ['The cylinder radius, measured from its central axis to the rim', 'The named side spans both sides of the axis, so it is the full diameter.'],
        ['The sphere diameter, from one contact point to the other', 'That is the slanted hypotenuse, not the width of the cylinder’s base.']],
      b: ['hence-otherwise', 'How can the earlier lengths help you build the total surface area?',
        'Substitute into the curved side area and both circular ends',
        'Part (a) gives the radius and height in usable terms. Add the curved surface and the two ends before simplifying. “Or otherwise” allows another valid derivation.',
        ['Substitute only into the curved side area', 'That omits the two circular ends. This asks for total surface area.'],
        ['Substitute the sphere radius for the cylinder radius', 'They are different radii in the diagram. Use the cylinder’s actual dimensions.'], 'a'],
      c: ['show-that', 'What would you substitute before working with the angle?',
        'Put the expression from part (b) in for the cylinder area',
        'Use the printed cylinder expression from part (b) in the new surface-area relationship. Simplify the resulting trig equation and keep only angles that fit the nonzero cylinder.',
        ['Substitute the angle implied by the result you are asked to show', 'That assumes the target. Start with the area relationship instead.'],
        ['Use the expression from part (b) for the area of the sphere', 'Part (b) describes the cylinder. The sphere needs its own area formula.'], 'b'],
    },
    'aa-sl-2025-may-tz2-p1-q06': {
      a: ['show-that', 'What two lengths go into the distance from the origin?',
        'The horizontal coordinate and the curve’s height at that coordinate',
        'The graph point has coordinates x and f(x). Use these as the perpendicular components in the distance formula, then simplify the square of the height.',
        ['Only the curve’s height, since the starting point is the origin', 'A graph point usually differs from the origin in both coordinates.'],
        ['The coordinate and the slope of the graph there', 'A slope describes direction, not the second distance component.']],
      b: ['hence', 'What can you minimize to avoid differentiating the outer square root?',
        'The squared distance from part (a)',
        'Distance is nonnegative, so squaring keeps the order of the distances. Use the printed expression to form the simpler objective, then check where the minimum actually occurs.',
        ['The height of the point above the x-axis', 'A lower point can also be farther to the right and farther from the origin. Both components matter.'],
        ['The slope of the curve at the point', 'The question minimizes distance, not slope. Use the distance expression as the objective.'], 'a'],
    },
    'aa-sl-2021-nov-tz0-p1-q04': {
      a: [null, 'Which two routes contribute to the requested chance?',
        'Red from box 1 and red from box 2, each weighted by the box choice',
        'The box is selected first. A tree can show both routes to a red draw. Multiply along each route and add the two separate routes.',
        ['Add the two red chances without using either box choice', 'The chance from a particular box assumes it was selected. Multiply by the chance of selecting that box before adding.'],
        ['Use only the box with the higher chance of drawing red', 'Either box can be selected. Both routes contribute.']],
      b: ['independent', 'What comparison would test whether knowing the box matters?',
        'Compare the chance of red from box 1 with the overall chance of red',
        'Use the overall chance from part (a). If being told box 1 changes that chance, the events are not independent. Comparing the joint chance with the product of the individual chances also works.',
        ['Compare the chance of choosing box 1 with the chance of drawing red', 'These are probabilities of different events. Independence asks whether conditioning on one changes the chance of the other.'],
        ['Check whether both boxes contain some red balls', 'That makes both routes possible but says nothing about whether the chances are the same.'], 'a'],
    },
    'aa-sl-2026-may-tz1-p1-q06': {
      a: ['show-that', 'Which regions contribute to the probability of A?',
        'The A-only region and the overlap, each included once',
        'A includes everything inside its circle, regardless of whether B also happens. Add the two disjoint regions inside A.',
        ['The A-only region, leaving out the overlap', 'An outcome in the overlap still belongs to A.'],
        ['Both A’s and B’s full circles, counting the overlap just once', 'That is the union. It also includes the B-only region, which does not belong to A.']],
      b: ['values', 'How can you make an equation for the unknown from these probabilities?',
        'Equate the overlap to the product of the two whole-circle probabilities',
        'Use the supplied expression for A from part (a). Build B by adding its disjoint regions, then use the independence condition. Check any candidate against the stated interval.',
        ['Multiply the A-only and B-only regions and equate that to the overlap', 'Independence is a condition on the complete events, not on their exclusive regions.'],
        ['Set the two whole-circle probabilities equal', 'Independent events need not be equally likely. The condition involves the overlap.'], 'a'],
    },
    'aa-sl-2023-may-tz2-p2-q09': {
      b: ['show-that', 'How would you build the probability in this part?',
        'Multiply the first red chance by the red chance from what remains',
        'The first red draw removes one red ball. Update both the red count and the total before using the second chance. The printed probability is a check, not a starting assumption.',
        ['Square the first red probability', 'That treats the counts as unchanged. Here the ball is not returned.'],
        ['Reduce the total after the first red draw but keep the red count', 'The item taken out was red. Both counts must decrease.']],
      c: [null, 'How can you use the result from part (b) for one more draw?',
        'Extend the two-red path using the red chance after two reds',
        'You can start with the two-red probability printed in (b), even if you did not prove it. Multiply it by the red chance based on the bag now missing two red balls.',
        ['Multiply by the chance of red before any ball is drawn', 'The third draw starts from the bag left after two reds, not the original bag.'],
        ['Multiply the two-red probability by itself', 'That does not extend the same path by one draw. It combines two separate two-red events.'], 'b'],
      d: [null, 'Which single outcome can you rule out instead of listing all the wanted paths?',
        'All of the first three draws are red',
        'A path has no green exactly when all three draws are red. Use the result from part (c), subtracting it from the whole probability.',
        ['All of the first three draws are green', 'That outcome satisfies the question. It is not the event excluded.'],
        ['Exactly one of the first three draws is green', 'Exactly one is only one of several ways to get at least one.'], 'c'],
      e: ['without-replacement', 'How should you combine the chances for the scoring outcomes?',
        'Weight each possible score by the chance of first reaching green on its draw',
        'For a scoring path, every earlier pick must be red. Update the bag within each game, then use the per-game expectation for repeated games because the balls are returned between games.',
        ['Use the chance of green on each scoring draw without checking the earlier draws', 'An earlier green means that the later green is not the first one and does not earn that score.'],
        ['Keep reducing the same bag across all games', 'The draws change the bag within one game, but the balls are returned before the next game.']],
    },
    'aa-sl-2025-may-tz1-p2-q09': {
      c: [null, 'What do you read from the function to find the two line equations?',
        'The excluded input and the limiting output',
        'The vertical line fixes an input, so write x = … . The horizontal line fixes an output, so write y = … . Neither is an intercept.',
        ['The intercepts on the two axes', 'An intercept is a point on the curve, not a line it approaches.'],
        ['The numerator and denominator zeros', 'A numerator zero may give a curve intercept; use end behaviour for the horizontal line.']],
      d: [null, 'Without rearranging the formula, what does self-inverse tell you to compare?',
        'The constants in the two asymptote equations',
        'Reflection in y = x swaps the two asymptotes. For the graph to stay the same, they must swap onto each other. Finding the inverse algebraically also works.',
        ['The two axis intercepts and the limiting height', 'The asymptotes already give the two lines that must swap. The limiting height is not an intercept.'],
        ['The vertical asymptote and the line y = x', 'The diagonal is the mirror. It is not where the curve blows up.'], 'c'],
    },
    'aa-sl-2021-may-tz2-p1-q06': {
      '': [null, 'How could you use the given angle information before finding the area?',
        'Relate the opposite side to the two sides beside the angle',
        'The cosine rule links those sides directly using the cosine already given. Pythagoras is also possible after constructing a right triangle: extend BC beyond B and drop a perpendicular; the printed triangle is not itself right-angled.',
        ['Apply Pythagoras directly to the triangle shown', 'The printed triangle has no right angle. Pythagoras first needs a right-triangle construction.'],
        ['Use the cosine in place of the sine in the triangle area formula', 'The area formula needs the sine of the included angle. A given cosine cannot simply replace it.']],
    },
    'aa-sl-2021-nov-tz0-p1-q05': {
      a: ['write-down', 'Where would you read the requested value?',
        'The coefficient of x in the tangent equation',
        'The derivative at the point is the tangent’s gradient. Here the gradient is already in the line equation. Write the value clearly in the answer space; no working or box is required for this instruction.',
        ['The constant term in the tangent equation', 'That is the line’s y-intercept, not its gradient.'],
        ['The x-coordinate where the tangent touches the curve', 'That tells you where to read the gradient, not what the gradient is.']],
      b: [null, 'What changes in this part even though it also carries one mark?',
        'Use the tangent equation at the point of contact to get the height',
        'Now the question asks for the function value rather than the gradient. The curve and tangent have the same height at the contact point. A short substitution is enough to show how you got it.',
        ['Read the coefficient of x again', 'The coefficient gives the gradient, which is what part (a) asked for.'],
        ['Use the y-intercept as the curve’s height at the contact point', 'The intercept is the line’s height at x = 0, not at the given point.']],
      c: [null, 'Which calculation tells you what to feed into the outer function?',
        'Evaluate the inner function at the given input',
        'Use the value from g as the input to f. Check if that lets you reuse the function value from part (b), instead of trying to find a formula for the entire curve.',
        ['Evaluate only the outer function at the original input', 'That skips the inner function. The answer can happen to match here, but the method does not show why.'],
        ['Feed the value of the outer function into the inner function', 'That is the opposite composition order. The definition of h tells you which goes first.'], 'b'],
      d: ['hence', 'What will you need in order to write the new tangent equation?',
        'The point from part (c) and the slope of the composite function',
        'The previous part gives the height of the point. For the slope, use the chain rule: the derivative of f at the inner value times the derivative of g at the input. The derivative from part (a) is useful again.',
        ['The point from part (c) and the original tangent slope unchanged', 'The original slope only supplies one factor. The inner function also changes the slope.'],
        ['The derivative of the inner function alone', 'That omits the outer derivative and does not give the new tangent’s point.'], 'c'],
    },
  };
  function examReading(q, part, signal) {
    const card = q.origin === 'real' && EXAM_READINGS[q.id]?.[part.label];
    return card && card[0] === signal ? card : null;
  }
  const EVIDENCE_READINGS = {
    'show-that': [
      'The result is printed. What should your first line use?',
      'A given fact, definition or result already proved',
      SIGNAL.get('show-that').says + ' If a later part needs this result, you can still use the printed result there even if you got stuck proving it.',
      ['The printed result, treated as a fact to prove itself', 'Using the target as your only premise does not establish that it follows.'],
      ['The same result copied without any reasoning', 'Repeating what you were asked to show does not explain why it follows.'],
    ],
    'without-replacement': [
      'After one item is picked, what should the next calculation use?',
      'The items that remain after that pick',
      'The first pick removes one item. Update the total and the count of that kind before finding the next probabilities. On a tree, do this separately on each first branch.',
      ['The original counts, even on the next pick', 'These counts would apply if the item had been put back.'],
      ['A smaller total but the same count of every kind', 'The total drops because an item of a particular kind is gone. That count has to change too.'],
    ],
    'given-that': [
      'Which outcomes count as the starting group?',
      'Only the outcomes that satisfy the given condition',
      'Treat the given condition as the new whole group. Within that group, look for outcomes that also satisfy the event you are asked about.',
      ['Every outcome in the original group', 'That would not reflect the extra information supplied by the condition.'],
      ['Only the outcomes that satisfy the event you are asked about', 'That reverses the roles of the event and the condition. Start with what you already know happened.'],
    ],
  };
  function commandReading(q, part, spec, rand, card) {
    const [prompt, right, says, a, b, earlier] = card ? card.slice(1) : EVIDENCE_READINGS[spec.signal];
    const answerId = spec.signal ?? 'exam-reading-right';
    const back = earlier && q.parts.find(p => p.label === earlier && p.index < part.index);
    return { ...spec, reading: true, multi: false, reviewed: Boolean(card), prompt, says, back: back ? back.index : null,
      options: shuffle([{ id: answerId, label: right }, { id: 'command-near-a', label: a[0], reason: a[1] },
        { id: 'command-near-b', label: b[0], reason: b[1] }], rand), correct: [answerId] };
  }
  function signalRivals(ctx, part, learned, own, found) {
    // "Hence" and "hence or otherwise" differ in one thing, whether another method is allowed, and
    // that is what a student has to read: each is always set against the other.
    const family = id => id.split('-')[0];
    const not = new Set(found.map(f => f.id)), pool = SIGNALS.filter(c => !not.has(c.id) && c.id !== 'write-down' && c.means !== own.means);
    if (!own.skills) {
      const twin = c => family(own.id) === 'hence' && family(c.id) === 'hence';
      return [pool.filter(twin), pool.filter(c => !c.skills && !twin(c))];
    }
    const homes = c => [...ctx.skillHome].filter(([id, st]) => learned.has(st.code) && c.skills.test(id)).map(([, st]) => String(st.topic));
    const skilled = pool.filter(c => c.skills).map(c => ({ c, topics: homes(c) })).filter(x => x.topics.length);
    const near = x => x.topics.some(t => part.topics.includes(t));
    return [skilled.filter(near).map(x => x.c), skilled.filter(x => !near(x)).map(x => x.c)];
  }
  /* The signal steps of one question: up to two from the opening, then one for each part, a
     skill's signal before a command term, and no signal twice in a question. */
  function signalSteps(ctx, q, parts, learned, hideGenericProof) {
    const asked = new Set(), out = new Map();
    const take = (part, found, max, intro) => {
      const steps = [];
      for (const f of found) {
        const bespoke = !intro && examReading(q, part, f.id);
        if (f.id === 'write-down' && !bespoke) continue;
        if (hideGenericProof && f.id === 'show-that' && !bespoke) continue;
        if (steps.length >= max || (!bespoke && asked.has(f.id)) || !SIGNAL.has(f.id)) continue;
        if (sequenceFrame(f.id) && found.some(other => other.id !== f.id && sequenceFrame(other.id))) continue;
        if (!bespoke && !EVIDENCE_READINGS[f.id] && !sequenceFrame(f.id) && signalRivals(ctx, part, learned, SIGNAL.get(f.id), found).flat().length < 2) continue;
        asked.add(f.id); steps.push({ signal: f.id, quote: f.quote, intro });
      }
      return steps;
    };
    const bySkillFirst = list => list.filter(f => SIGNAL.has(f.id) && SIGNAL.get(f.id).skills).concat(list.filter(f => SIGNAL.has(f.id) && !SIGNAL.get(f.id).skills));
    const opening = parts[0] === q.parts[0] ? take(parts[0], bySkillFirst(q.introSignals || []).filter(f => SIGNAL.get(f.id).skills), 2, true) : [];
    for (const p of parts) out.set(p.index, (p === parts[0] ? opening : []).concat(take(p, [...(p.signals || []).filter(f => examReading(q, p, f.id)), ...bySkillFirst(p.signals || [])], 1, false)));
    return out;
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
  // 'challenge' offers only authored level-five routes and only in the walk-through.
  // `known` holds the ids of statements the student no longer needs the easy steps for (Practice
  // rank at the recognition cap or above). A part wholly on known statements is not asked its topic
  // or statement, and quick-fire, which asks nothing else, does not serve such a question.
  // focus: 'big' keeps, in a dissection, only the exam questions that have a part worth BIG marks or more.
  const knows = (part, known) => Boolean(known && known.size) && part.statements.every(s => known.has(s.id));
  function eligible(ctx, learned, depth, source, known, focus) {
    const ordinary = ctx.generated.filter(q => !q.challenge);
    const from = source === 'challenge' ? ctx.generated.filter(q => q.challenge && DEPTHS[depth - 1].adaptive)
      : source === 'generated' ? ordinary : source === 'both' ? ctx.questions.concat(ordinary) : ctx.questions;
    const pool = from.filter(q => inside(q, learned) && (focus !== 'big' || depth < 3 || q.origin !== 'real' || q.parts.some(isBig)));
    if (depth === 1) return learnedTopics(ctx, learned).length < 2 ? [] : pool.filter(q => q.parts[0].topics.length === 1 && !knows(q.parts[0], known));
    if (depth === 2) return learned.size < 2 ? [] : pool.filter(q => q.parts[0].statements.length === 1 && !knows(q.parts[0], known));
    if (depth === 4) return pool.filter(q => q.parts.some(startable));
    const d = DEPTHS[depth - 1];
    if (d.only === 'rule') return pool.filter(q => q.parts.some(p => focused(p, d)));
    if (d.only === 'statement') return learned.size < 2 ? [] : pool;
    return pool;
  }
  // Why a pool is empty, in the student's words.
  function emptyReason(ctx, learned, depth, source, known, focus) {
    if (!learned.size) return 'Tick what you have learned so far in the list.';
    if (source === 'challenge') return 'No Challenge reading route fits these topics yet. Tick more topics or switch sources.';
    if (depth <= 2 && known && known.size && eligible(ctx, learned, depth, source).length) return 'You already recognise everything ticked at this depth. Choose a deeper depth, or do the mathematics in Practice.';
    const what = source === 'generated' ? 'generated exercise' : source === 'both' ? 'question' : 'exam question';
    if (depth === 1 && learnedTopics(ctx, learned).length < 2) return 'Recognising the topic needs at least two topics ticked. Tick more, or choose a deeper recognition depth.';
    if (depth === 4 || DEPTHS[depth - 1].only === 'rule') return `No ${what} inside what you have ticked has a start-point yet. Start-points cover triangle trigonometry, sequences and the differentiation rules so far.`;
    if (focus === 'big' && depth >= 3 && source === 'real') return `No exam question with a part worth ${BIG} marks or more sits wholly inside what you have ticked. Tick more of the syllabus, or ask about every part.`;
    return `No ${what} sits wholly inside what you have ticked. Tick more of the syllabus.`;
  }

  // ── steps ────────────────────────────────────────────────────────────────
  const partName = (p, q) => (p.label ? `part (${p.label})` : q && q.origin === 'generated' ? 'this exercise' : 'this question');
  /* The steps of one question at a depth. Each depth drills down from the top:
       1  topic
       2  topic, then statement                      (quick-fire: the opening part only)
       3  topic, then for every part: statement, skill
       4  the same, but a part with a start-point is asked its rule and why it fits, not its skill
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
    const statementsAsked = new Set(), lessonsAsked = new Set();
    // What the wording says and, for a big part, the plan: asked in a full dissection and in the
    // walk-through, never in a one-kind focus.
    const extras = !DEPTHS[depth - 1].only && depth >= 3 && o.ctx && o.learned;
    const signals = extras ? signalSteps(o.ctx, q, parts, o.learned, DEPTHS[depth - 1].adaptive) : new Map();
    const said = (p, intro) => (signals.get(p.index) || []).filter(x => Boolean(x.intro) === intro).map(x => ({ part: p.index, kind: 'signal', quick: false, ...x }));
    const planOf = p => (extras && planStep(o.ctx, p, o.learned) ? [{ part: p.index, kind: 'plan', quick: false }] : []);
    // The walk-through is clue, then first move: what the wording of the opening and of the part
    // tells you, then the rule that starts the part, or its skill when it has no start-point. It
    // never asks for a topic or a syllabus statement; those are shown with the answer.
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
      // A generated exercise with a reading route is read through its authored decisions (Notice,
      // Choose, Check) in place of the one skill step.
      if (q.route) return q.route.decisions.map((x, n) => ({ part: 0, kind: 'decision', n, quick: false }));
      let showedProofTip = false;
      return parts.flatMap(p => {
        const local = said(p, false);
        if (examReading(q, p, null)) return [{ part: p.index, kind: 'exam-decision', quick: false }];
        // The reviewed decision already uses the source; a preceding generic clue can give it away.
        if (local.some(s => examReading(q, p, s.signal))) return local;
        const proofTip = !showedProofTip && q.origin === 'real' && p.signals.some(f => f.id === 'show-that');
        if (proofTip) showedProofTip = true;
        const step = { part: p.index, kind: startable(p) ? 'rule' : 'skill', quick: false, ...(proofTip ? { proofTip } : {}) };
        return [...said(p, true), ...local, step, ...planOf(p)];
      });
    }
    return parts.flatMap(p => {
      const steps = [];
      const known = knows(p, o.known);
      if (from <= 1 && p === parts[0] && canTopic && !known) steps.push('topic');
      const key = p.statements.map(s => s.id).sort().join('|');
      if (from <= 2 && depth >= 2 && canStatement(p) && !known && !statementsAsked.has(key)) { statementsAsked.add(key); steps.push('statement'); }
      // The rule and the skill name each other ("Cosine rule: find a side"), so a part is asked one
      // of them: whichever came second would have been given away by the first.
      const byRule = depth >= 4 && startable(p);
      if (depth >= 3) steps.push(...(byRule ? ['rule', 'match'] : ['skill']));
      const mine = signals.get(p.index) || [];
      // What the opening says comes before the skill; what the part says comes after it.
      const at = steps.indexOf(byRule ? 'rule' : 'skill');
      steps.splice(at, 0, ...mine.filter(x => x.intro));
      steps.push(...mine.filter(x => !x.intro));
      if (extras && planStep(o.ctx, p, o.learned)) steps.push('plan');
      if (!quick && o.allowed && o.ctx && calcStep(o.ctx, p)) {
        const set = lessonsFor(o.ctx, p).map(l => l.id).sort().join('|');
        if (!lessonsAsked.has(set)) { lessonsAsked.add(set); steps.push('calc'); }
      }
      return steps.map(x => (typeof x === 'string' ? { part: p.index, kind: x, quick } : { part: p.index, kind: 'signal', quick, ...x }));
    });
  }

  // Wrong options never include a tag the part carries, and come from what the student has learned.
  function build(ctx, q, spec, learned, rand, chosenRule) {
    const part = q.parts[spec.part];
    if (spec.kind === 'exam-decision') return commandReading(q, part, spec, rand, examReading(q, part, null));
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
    if (spec.kind === 'decision') {
      const x = q.route.decisions[spec.n];
      // The first decision of a route is thought about before the choices are shown.
      return { ...spec, multi: false, stage: x.stage, at: x.at, think: spec.n === 0, prompt: x.prompt, because: x.because, skills: x.skills,
        options: shuffle(x.options, rand).map(o => ({ id: o.id, label: o.label, why: o.why || null })), correct: x.correct.slice() };
    }
    if (spec.kind === 'signal') {
      if (sequenceFrame(spec.signal)) return sequenceReading(q, spec, rand);
      const card = !spec.intro && examReading(q, part, spec.signal);
      if (card || EVIDENCE_READINGS[spec.signal]) return commandReading(q, part, spec, rand, card);
      const own = SIGNAL.get(spec.signal);
      const found = (spec.intro ? q.introSignals : part.signals) || [];
      const wrong = signalRivals(ctx, part, learned, own, found).flatMap(l => shuffle(l, rand)).slice(0, 2);
      const said = spec.intro ? 'The opening' : part.label ? `Part (${part.label})` : 'The question';
      return { ...spec, multi: false, says: own.says, prompt: `${said} says “${spec.quote}”. What does that tell you?`,
        options: shuffle([own, ...wrong], rand).map(c => ({ id: c.id, label: c.means })), correct: [own.id] };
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
      let shown;
      // `needs` is what each rule asks of the part: shown on request before answering, and after a wrong choice.
      return { ...spec, multi: false, prompt: 'Which rule gets you started?',
        options: (shown = rivals(group, shuffle(correct, rand), rand, correct)).map(id => ({ id, label: START[id].label, formula: START[id].formula || null, tex: START[id].tex || null, needs: START[id].needs })),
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
  // The student wording of a statement and of a skill. Without one, a long syllabus title is cut
  // at a word so an option reads at a glance; the full title is shown after.
  const clip = t => t.length <= 46 ? t : t.slice(0, 46).replace(/[\s,;:]+\S*$/, '') + '…';
  const statementWords = s => s.plain || clip(s.title);
  const skillWords = t => t.plain || t.name;
  function uniqBy(list, key) { const seen = new Set(); return list.filter(x => !seen.has(key(x)) && seen.add(key(x))); }

  /* What in a question points to a skill, in general words with no value from any question. A
     skill linked to a start-point uses that rule's condition; the rest are written here, starting
     with the probability diagrams, which share one syllabus statement and are told apart only by
     what the question describes. Shown with the answer, so a wrong choice is explained by what
     the question would have had to say. Not yet reviewed by a teacher. */
  const CLUES = Object.freeze({
    'SL4.6.tree': 'Things happen one after another (two picks, two days), and each stage has its own probabilities: one set of branches for each stage.',
    'SL4.6.venn': 'One person or item can be in two groups at once (plays both sports). The overlap is “both”: fill it in first.',
    'SL4.6.sample-space-grid': 'Two things happen together and every pair of outcomes is equally likely (two dice): list the pairs in a grid.',
    'SL4.6.union': 'It asks for A or B. Add the two probabilities, then take off the overlap so it is not counted twice.',
    'SL4.6.mutually-exclusive': 'The two events cannot both happen, so there is no overlap to take off.',
    'SL4.6.independent': 'One event does not change the chance of the other, so the probabilities multiply.',
    'SL4.6.conditional-diagram': 'A condition narrows what counts: read only that part of the diagram, and divide by its total.',
    'SL4.11.conditional-formula': 'A condition is stated in symbols or words (“given that”): divide the probability of both by the probability of the condition.',
    'SL4.11.test-independence': 'It asks whether two events are independent: compare P(A and B) with P(A) × P(B).',
    'SL4.5.complement': 'Counting the cases directly is long (“at least one”): find the chance it does not happen and subtract from one.',
  });
  const clue = id => CLUES[id] || (SKILL_START[id] ? START[SKILL_START[id]].why : null);

  /* The syllabus statements a right answer to a step actually showed: the statement named, the
     home of the skill offered, or the home of the skills behind the rule chosen. Recognition
     credit goes to these only, never to a tag of the part that was not asked about. */
  function shown(ctx, part, step) {
    const mine = st => (st && part.statements.includes(st) ? [st] : []);
    if (step.kind === 'statement') return mine(ctx.byId.get(step.correct[0]));
    if (step.kind === 'skill') return mine(ctx.skillHome.get(step.correct[0]));
    if (step.kind === 'decision') return uniq(step.skills.flatMap(id => mine(ctx.skillHome.get(id))));
    if (step.kind === 'rule') return uniq(part.skills.filter(s => (step.accepted || []).includes(SKILL_START[s.id])).flatMap(s => mine(ctx.skillHome.get(s.id))));
    return [];
  }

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

  return Object.freeze({ DEPTHS, START, SKILL_START, rng, shuffle, prepare, generated, lessons, lessonsFor, statementWords, SIGNALS, findSignals, BIG, PLAN_MAX, isBig, hasPlan, chunks, clue, shown, SIGNAL: id => SIGNAL.get(id), eligible, emptyReason, inside, plan, build, mark, regions, partName, startable });
});
