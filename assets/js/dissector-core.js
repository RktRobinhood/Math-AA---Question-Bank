/* dissector-core.js — the Question Dissector's rules, with no DOM.
   A student takes a question apart without solving it (docs/question-dissector.md,
   docs/adr/0007-dissect-exam-questions-without-working.md).

   There is one way through a question. A part is asked about only where there is something to
   teach, and each step is one of four kinds:
     - a signal: what wording printed in the question tells you ("hence", "given that");
     - a first move: rules or skills that students confuse, told apart by what the part gives;
     - a plan, for a part worth 4 marks or more;
     - a reviewed decision, written for one printed part.
   Where a step answers an error the IB subject reports keep naming, it carries that as `report`
   (docs/research/ib-subject-report-common-errors.md), shown with the answer.
   Statements are matched by their permanent id, so a question shared by SL and HL is read in the
   codes of the course the student is studying. Skills are offered in student wording
   (data/student-wording.json, carried in the bundle as `plain`). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.QBDissector = factory();
})(typeof window === 'undefined' ? globalThis : window, function () {
  'use strict';

  /* What examiners report, session after session, in the IB subject reports: the error a step is
     there to head off. Paraphrased from docs/research/ib-subject-report-common-errors.md (the E
     numbers are that table's rows); no report is quoted. Shown after the answer. */
  const REPORT = Object.freeze({
    triangle: 'Examiners report SOH CAH TOA being used in triangles with no right angle, in every course. Look for a right angle before you choose.', // E9–E11
    derivative: 'Examiners report the chain rule being missed more than any other: check for a function inside a function before you choose.', // E34
    conditional: 'Examiners report the condition being ignored: the probability is found out of everything, not out of the cases where the condition holds.', // E2
    independent: 'Examiners report independent being mixed up with mutually exclusive. Independent events can happen together; mutually exclusive events cannot.', // E17
    testIndependence: 'Examiners report independence being assumed in order to prove it. Test it: compare P(A and B) with P(A) × P(B).', // E17
    binomial: 'Examiners report the binomial not being recognised when it is described in words and not named.', // E16
    normal: 'Examiners report the inverse normal not being used when a probability is given and a value is wanted.', // E18
    bounds: 'Examiners report the wrong end value on the calculator: “at least 5” starts at 5, “more than 5” starts at 6.', // E19
    byHand: 'On a calculator paper, examiners report long differentiation by hand where the graph gives the maximum or minimum directly.', // E5
    speed: 'Examiners report the largest velocity being given when the greatest speed is asked.', // E14
    distance: 'Examiners report displacement being given for distance travelled: without |v|, moving back cancels moving forward.', // E15
    bearing: 'Examiners report bearings not being measured clockwise from north.', // E12
    elevation: 'Examiners report these angles being measured from the vertical.', // E12
    inverse: 'Examiners report f⁻¹ being read as the reciprocal, or as the derivative.', // E33
    finance: 'Examiners report Finance Solver slips here: payments and compounding periods per year not set, and money paid out not given the opposite sign to money received.', // E7
    conclusion: 'Examiners report conclusions with no reason and no context: state the comparison, then say what it means for the situation.', // E8
    hence: 'Examiners report “hence” being ignored and the part started again from nothing.', // E21
    showThat: 'Examiners report “show that” being answered by working back from the printed result, or by putting it in and checking.', // E6
    exact: 'Examiners report a calculator decimal being given where an exact value is asked.', // E23
    rounding: 'Examiners report the stated accuracy being ignored and three significant figures given anyway.', // E24
    sketch: 'Examiners report sketches without intercepts, turning points, asymptotes or the ends of the domain.', // E29
    justify: 'Examiners report vague reasons, with no values and no context.', // E46
    plan: 'Examiners report big parts left blank, and on calculator papers a bare answer with no working. Either way a slip then scores nothing.', // E27 and the reports' recommendations
  });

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
      needs: 'Two sides and the angle between; side wanted', why: 'The triangle need not be right-angled. Two sides and the angle between them are known, and the third side is asked for. With an angle that is not between them, the same rule gives a quadratic for the third side.', credit: 'attempt to use the cosine rule' },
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
    arc: { group: 'circle', label: 'Arc length', tex: R`l=r\theta\ (\text{radians})\qquad l=\tfrac{\theta}{360}\cdot 2\pi r\ (\text{degrees})`,
      needs: 'A length along the curved edge', why: 'The part is about a length measured along the curve, which may be one piece of a perimeter.', credit: 'attempt to use the arc length formula' },
    sector: { group: 'circle', label: 'Sector area', tex: R`A=\tfrac12 r^2\theta\ (\text{radians})\qquad A=\tfrac{\theta}{360}\cdot \pi r^2\ (\text{degrees})`,
      needs: 'An area bounded by two radii and an arc', why: 'The part is about an area with two radii and an arc as its edges, or a region made only of such areas.', credit: 'attempt to use the sector area formula' },
    segment: { group: 'circle', label: 'Segment: sector minus triangle', tex: R`A=\tfrac12 r^2(\theta-\sin\theta)\ (\text{radians})`,
      needs: 'An area between a chord and an arc', why: 'The region lies between a chord and an arc, so it is the sector with the triangle taken away.', credit: 'attempt to use the sector area minus the triangle area' },
    'log-form': { group: 'log', label: 'Swap log form and exponential form', tex: R`a^x=b\iff x=\log_a b`,
      needs: 'One log, or one power, equal to a value', why: 'A single logarithm or a single power is equal to something, so writing it in the other form frees the unknown.', credit: 'attempt to use the exponential form of a logarithm' },
    'log-combine': { group: 'log', label: 'Product or quotient law', tex: R`\log_a xy=\log_a x+\log_a y\qquad \log_a\tfrac{x}{y}=\log_a x-\log_a y`,
      needs: 'Logs added or subtracted, same base', why: 'Logarithms with the same base are added or subtracted, or one logarithm holds a product or a quotient.', credit: 'attempt to use the product or quotient law of logarithms' },
    'log-power': { group: 'log', label: 'Power law', tex: R`\log_a x^m=m\log_a x`,
      needs: 'A multiple of a log, or a power inside it', why: 'A number multiplies a logarithm, or the logarithm holds a power, and moving it makes the rest simpler.', credit: 'attempt to use the power law of logarithms' },
    'log-base': { group: 'log', label: 'Change of base', tex: R`\log_a x=\frac{\log_b x}{\log_b a}`,
      needs: 'Logs with different bases', why: 'The logarithms, or the logarithm and the values given, have different bases.', credit: 'attempt to use the change of base rule' },
  });
  /* The circle and logarithm rules have no entry in SKILL_START. Their skill tags do not say which
     rule starts a part (one tag covers all the laws of logarithms, and most sector exercises carry
     both the arc and the area tag), so only a markscheme reading gives these start-points. */
  const SKILL_START = Object.freeze({
    'SL3.2.right-ratio': 'right', 'SL3.2.right-side': 'right', 'SL3.2.right-angle': 'right',
    'SL3.2.sine-rule': 'sine', 'SL3.2.cosine-rule-side': 'cosine-side', 'SL3.2.cosine-rule-angle': 'cosine-angle',
    'SL3.2.area-sine': 'triangle-area',
    'SL1.2.nth-term': 'arith-term', 'SL1.2.sum': 'arith-sum', 'SL1.3.nth-term': 'geo-term', 'SL1.3.sum': 'geo-sum',
    'SL5.6.chain-rule': 'chain', 'SL5.6.product-rule': 'product', 'SL5.6.quotient-rule': 'quotient',
    'AI-AHL5.9.chain-rule': 'chain', 'AI-AHL5.9.product-rule': 'product', 'AI-AHL5.9.quotient-rule': 'quotient',
  });
  const groupOf = id => Object.keys(START).filter(k => START[k].group === START[id].group);
  const SIGNAL_REPORT = Object.freeze({ 'given-that': 'conditional', 'at-least': 'bounds', independent: 'independent', 'mutually-exclusive': 'independent', 'binomial-frame': 'binomial', 'normal-frame': 'normal',
    speed: 'speed', greatest: 'byHand', 'total-distance': 'distance', bearing: 'bearing', elevation: 'elevation', inverse: 'inverse', compounded: 'finance', significance: 'conclusion',
    hence: 'hence', 'show-that': 'showThat', exact: 'exact', rounding: 'rounding', sketch: 'sketch', justify: 'justify' });
  const SKILL_REPORT = Object.freeze({ 'SL4.6.independent': 'independent', 'SL4.6.mutually-exclusive': 'independent', 'SL4.6.conditional-diagram': 'conditional', 'SL4.11.conditional-formula': 'conditional', 'SL4.11.test-independence': 'testIndependence' });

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
  // How a part starts. The skill tags name most of the rules a part uses; where its markscheme has been
  // read (firstMarks: {questionId: {partLabel: [first, rules, or?]}}), the rules the markscheme
  // accepts as a start replace them, and a part whose markscheme starts with none has no start-point.
  // A start-point can be asked only when some rule of its group is not an accepted start.
  const startable = p => p.start.length > 0 && groupOf(p.start[0]).some(id => !p.start.includes(id));
  function startOf(q, p, firstMarks) {
    const tagged = uniq((p.sub || []).map(s => SKILL_START[s.id]).filter(Boolean));
    const read = firstMarks && firstMarks[q.id] && firstMarks[q.id][p.label || ''];
    if (!read) return { start: tagged, first: null };
    // read[3] is set only where the reading has been checked against the markscheme a second time.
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
        return { index, label: p.label, marks: p.marks, anchor: p.anchor || null, top: p.top ?? null, response, method: String(p.skill || '').trim(), signals: p.signals || [],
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
    return { course, statements, byId, skillHome, topics, questions, plans, generated: [] };
  }

  /* Generated exercises from Practice, as a second and separately labelled source. A generator
     is tagged as a whole, not part by part, so its exercise is dissected as one piece.
     A level-five family is admitted only by an authored, Challenge-only reading route.
     An exercise is served only where it has a reading route or a first move to choose. */
  function generated(ctx, descriptors, routes) {
    const out = [];
    for (const d of descriptors || []) {
      if (!['value', 'self'].includes(d.format)) continue;
      const st = uniq(d.statements || []).map(id => ctx.byId.get(id));
      const skills = uniq(d.skills || []).map(id => ({ id, home: ctx.skillHome.get(id) }));
      if (!st.length || !st.every(Boolean) || !skills.length || !skills.every(s => s.home)) continue;
      // A reading route is used only when every skill its decisions name is one of the generator's own.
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

  /* Signal words: wording in a question that tells the student something before any mathematics
     is done, such as "given that" for conditional probability or "hence" for using the previous
     result. The words are found in the question's own text (data/question-text.json, read from
     the images by OCR) when the site is built, so a step quotes what is printed in the part or
     in the opening. `find` is what to look for, `means` is the answer offered as an option and
     `says` the sentence shown after; `report` is what examiners report about it, where they do; `cue` names the wording, for telling a student who chose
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
    ['speed', /\bspeed\b/i, 'The size of the velocity, never negative', 'Speed is |v|. The greatest speed can come where the velocity is most negative, so compare sizes, not signs.', /5\.9\.max-speed/, '“speed”'],
    ['greatest', /greatest|least|maximum|minimum|largest|smallest|maximi[sz]e|minimi[sz]e/i, 'Set the derivative to zero', 'Check where the derivative is zero or undefined, and any endpoints in the domain. Compare candidates when the question asks for the overall maximum or minimum.', /optimi|optimal-input|optimum-value|stationary/, '“greatest”, “least” or “maximum”'],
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
  ].map(([id, find, means, says, skills, cue]) => Object.freeze({ id, find, means, says, skills, cue, report: REPORT[SIGNAL_REPORT[id]] || null })));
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
      a: ['show-that', 'What does BC measure?',
        'The diameter of the cylinder’s base',
        'Label the triangle: sphere diameter across from the right angle, cylinder diameter next to the marked angle, height opposite it.',
        ['The radius of the cylinder’s base', 'BC spans the whole base, not half.'],
        ['The diameter of the sphere', 'The sphere diameter is the slanted side, AB.']],
      b: ['hence-otherwise', 'Which surfaces need the lengths from (a)?',
        'The curved side and both circular ends',
        'Use the lengths from (a) or find them by another valid derivation.',
        ['The curved side and one circular end', 'The other end counts too.'],
        ['The curved side only', 'Total surface area includes both ends.'], 'a'],
      c: ['show-that', 'What makes it safe to cancel the sine factor?',
        'The cylinder has positive height',
        'Write the area equation first. Positive height rules out zero sine.',
        ['The two surface areas are both positive', 'Check the factor itself, not just the areas.'],
        ['The tangent value is printed in the question', 'That is the target to prove, not a starting fact.'], 'b'],
      d: [null, 'How do you get exact sine and cosine ratios for the volume?',
        'Build a right triangle from the tangent ratio',
        'Use the printed result from (c), even if your proof stalled.',
        ['Use the tangent ratio for sine and cosine', 'Tangent compares the legs, not a leg with the hypotenuse.'],
        ['Use the surface-area formula from (b)', 'Reuse the dimensions, not the area formula.'], 'c'],
    },
    'aa-sl-2025-nov-tz3-p1-q04': {
      a: [null, 'Which two probabilities give the overlap?',
        'The chance of B and the chance of A given B',
        'Start inside B. Use the chance of A within that group, not the overall chance of A.',
        ['The overall chances of A and B, multiplied', 'Multiplying those assumes independence; the given conditional chance differs.'],
        ['The overall chances of A and B, added', 'The overlap counts both events together, not either one.']],
      b: [null, 'How can the overlap from (a) help with the new condition?',
        'Take it out of A; compare with all outcomes outside B',
        'The condition is outside B. The numerator is the part of A in that group.',
        ['Keep the overlap; compare with all outcomes outside B', 'The overlap is inside B. It cannot count.'],
        ['Take the overlap out of A; compare with all of A', 'That conditions on A instead of on the complement of B.'], 'a'],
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
      'The result is printed. Where does your working start?',
      'From what is given or already found, ending on the result',
      SIGNAL.get('show-that').says + ' If a later part needs this result, you can still use the printed result there even if you got stuck proving it.',
      ['From the printed result, working back to something true', 'Working back shows the result only if every step can be reversed. Plan backwards if it helps, then write it forwards.'],
      ['Put the printed result in and check that it works', 'Checking that the result fits does not show why it must be true. Start from what you are given.'],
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
    // A reviewed decision is about this part's own mathematics, so the general finding for its
    // command term is left off; “hence” is kept, because using the earlier result is the decision.
    return { ...spec, reading: true, multi: false, reviewed: Boolean(card), prompt, says, back: back ? back.index : null, report: ((!card || spec.signal === 'hence') && spec.signal && SIGNAL.get(spec.signal)?.report) || null,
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
  function signalSteps(ctx, q, parts, learned) {
    const asked = new Set(), out = new Map();
    const take = (part, found, max, intro) => {
      const steps = [];
      for (const f of found) {
        const bespoke = !intro && examReading(q, part, f.id);
        if (f.id === 'write-down' && !bespoke) continue;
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
  /* A part is asked about only where there is something to teach: a reviewed decision, a signal
     word, rules or skills that are confused with one another, or a plan. A part that offers none
     of these is shown on the page and not asked about, and a question with no such part is not
     served. `teaches` is the quick test used to list questions; `plan` is the full answer. */
  const clued = p => p.skills.some(s => CLUES[s.id]);
  const worded = (q, list) => (list || []).some(f => f.id !== 'write-down' && SIGNAL.has(f.id));
  const teaches = (q, p) => Boolean((q.origin === 'real' && EXAM_READINGS[q.id]?.[p.label]) || startable(p) || clued(p) || hasPlan(p) || worded(q, p.signals) || (p.index === 0 && worded(q, (q.introSignals || []).filter(f => SIGNAL.get(f.id)?.skills))));
  // source: 'real', 'generated', 'both', or 'challenge' (authored level-five reading routes only).
  // focus: 'big' keeps only the exam questions that have a part worth BIG marks or more.
  function eligible(ctx, learned, source, focus) {
    const ordinary = ctx.generated.filter(q => !q.challenge);
    const from = source === 'challenge' ? ctx.generated.filter(q => q.challenge)
      : source === 'generated' ? ordinary : source === 'both' ? ctx.questions.concat(ordinary) : ctx.questions;
    return from.filter(q => inside(q, learned) && (q.route || (focus === 'big' && q.origin === 'real' ? q.parts.filter(isBig) : q.parts).some(p => teaches(q, p))));
  }
  // Why a pool is empty, in the student's words.
  function emptyReason(ctx, learned, source, focus) {
    if (!learned.size) return 'Tick what you have learned so far in the list.';
    if (source === 'challenge') return 'No Challenge reading route fits these topics yet. Tick more topics or switch sources.';
    const what = source === 'generated' ? 'generated exercise' : source === 'both' ? 'question' : 'exam question';
    if (focus === 'big' && source === 'real') return `No exam question with a part worth ${BIG} marks or more sits wholly inside what you have ticked. Tick more of the syllabus, or ask about every part.`;
    return `No ${what} sits wholly inside what you have ticked. Tick more of the syllabus.`;
  }

  // ── steps ────────────────────────────────────────────────────────────────
  const partName = (p, q) => (p.label ? `part (${p.label})` : q && q.origin === 'generated' ? 'this exercise' : 'this question');
  /* The steps of one question, part by part in printed order: clue, then first move, then plan.
       - what a signal word in the opening or the part tells you;
       - the rule that starts the part, where rules are confused; or its skill, where the skill has
         a clue that tells it apart from its neighbours;
       - for a part worth BIG marks or more, the plan, after the first move so it cannot give it away.
     A part with a reviewed decision is asked that instead. A generated exercise with a reading
     route is asked its authored decisions (Notice, Choose, Check). Nothing asks for a topic or a
     syllabus statement: those are shown with the answer and in the summary.
     opts: { ctx, learned }; focus 'big' asks only about the parts worth BIG marks or more. */
  function plan(q, opts) {
    const o = opts || {};
    if (q.route) return q.route.decisions.map((x, n) => ({ part: 0, kind: 'decision', n }));
    const big = o.focus === 'big' ? q.parts.filter(isBig) : [];
    const parts = big.length || (o.focus === 'big' && q.origin === 'real') ? big : q.parts;
    const signals = o.ctx && o.learned ? signalSteps(o.ctx, q, parts, o.learned) : new Map();
    const said = (p, intro) => (signals.get(p.index) || []).filter(x => Boolean(x.intro) === intro).map(x => ({ part: p.index, kind: 'signal', ...x }));
    return parts.flatMap(p => {
      const local = said(p, false);
      if (examReading(q, p, null)) return [{ part: p.index, kind: 'exam-decision' }];
      // The reviewed decision already uses the source; a preceding generic clue can give it away.
      if (local.some(s => examReading(q, p, s.signal))) return local;
      const move = startable(p) ? [{ part: p.index, kind: 'rule' }] : clued(p) ? [{ part: p.index, kind: 'skill' }] : [];
      const planned = o.ctx && o.learned && planStep(o.ctx, p, o.learned) ? [{ part: p.index, kind: 'plan' }] : [];
      return [...said(p, true), ...local, ...move, ...planned];
    });
  }

  // Wrong options never include a tag the part carries, and come from what the student has learned.
  function build(ctx, q, spec, learned, rand, chosenRule) {
    const part = q.parts[spec.part];
    if (spec.kind === 'exam-decision') return commandReading(q, part, spec, rand, examReading(q, part, null));
    if (spec.kind === 'skill') {
      const own = new Set(part.skills.map(s => s.id));
      const from = list => list.flatMap(s => s.subtags || []).filter(t => !own.has(t.id));
      const learnedSt = ctx.statements.filter(s => learned.has(s.code));
      // Neighbours first, and among them the ones with a clue, so a wrong choice can be explained.
      const cluedFirst = list => list.filter(t => CLUES[t.id]).concat(list.filter(t => !CLUES[t.id]));
      const sibling = cluedFirst(shuffle(from(part.statements), rand));
      const near = cluedFirst(shuffle(from(learnedSt.filter(s => !part.statements.includes(s) && part.topics.includes(String(s.topic)))), rand));
      const far = shuffle(from(learnedSt.filter(s => !part.topics.includes(String(s.topic)))), rand);
      // One of the part's skills that has a clue is offered against two the part does not carry.
      // A wrong option never reads the same as a skill the part carries, or as another option.
      const mine = new Set(part.skills.map(s => s.name));
      const wrong = uniqBy(uniqBy(sibling.concat(near, far), t => t.id).filter(t => !mine.has(skillWords(t))), skillWords).slice(0, 2);
      const shown = shuffle(part.skills.filter(s => CLUES[s.id]), rand)[0] || shuffle(part.skills, rand)[0];
      const options = shuffle([shown, ...wrong.map(t => ({ id: t.id, name: skillWords(t) }))], rand).map(t => ({ id: t.id, label: t.name }));
      return { ...spec, multi: false, prompt: `What does ${partName(part, q)} call for?`, report: REPORT[SKILL_REPORT[shown.id]] || null, options, correct: [shown.id] };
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
      return { ...spec, multi: false, says: own.says, report: own.report, prompt: `${said} says “${spec.quote}”. What does that tell you?`,
        options: shuffle([own, ...wrong], rand).map(c => ({ id: c.id, label: c.means })), correct: [own.id] };
    }
    if (spec.kind === 'plan') {
      const wrong = uniqBy(planRivals(ctx, part, learned).flatMap(l => shuffle(l, rand)), x => x.method.toLowerCase()).slice(0, 2);
      const options = shuffle([{ id: 'own', label: part.method }, ...wrong.map(x => ({ id: x.id, label: x.method }))], rand);
      return { ...spec, multi: false, marks: part.marks, chunks: chunks(part.method), prompt: 'What is the plan?', options, correct: ['own'] };
    }
    const group = groupOf(part.start[0]);
    const correct = part.start.filter(id => group.includes(id));
    let shown;
    // `needs` is what each rule asks of the part: shown on request before answering, and after a wrong choice.
    return { ...spec, multi: false, prompt: 'Which rule gets you started?', report: REPORT[START[group[0]].group] || null,
      options: (shown = rivals(group, shuffle(correct, rand), rand, correct)).map(id => ({ id, label: START[id].label, formula: START[id].formula || null, tex: START[id].tex || null, needs: START[id].needs })),
      correct: correct.filter(id => shown.includes(id)), accepted: correct };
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
     the question would have had to say. */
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

  // One choice: any of the part's tags is right. Several: exactly the part's tags.
  function mark(step, chosen) {
    const picked = uniq(chosen);
    if (!step.multi) return picked.length === 1 && step.correct.includes(picked[0]);
    return picked.length === step.correct.length && picked.every(id => step.correct.includes(id));
  }

  // The Practice page's scripts that make exercises, as attribute lists, from practice.html's text.
  const ENGINE_FILES = ['practice-load.js', 'practice-bundle/catalogue.js', 'engine/engine.js', 'engine/graph.js'];
  function engineScripts(html) {
    const tags = [...html.matchAll(/<script\b([^>]*\bsrc="[^"]*"[^>]*)><\/script>/g)].map(m => [...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(a => [a[1], a[2]]));
    return ENGINE_FILES.map(file => {
      const tag = tags.find(attributes => attributes.some(([name, value]) => name === 'src' && value.split('?')[0] === 'assets/js/' + file));
      if (!tag) throw new Error('practice.html does not load ' + file);
      return tag;
    });
  }

  // Where a part starts on the page: its letter's line, or the text above it that introduces it.
  const startAt = p => p.anchor && p.top != null ? { image: p.anchor.image, y: p.top } : p.anchor;
  // The page from a part's start to the next part's start, for marking where the student is.
  function regions(q, index) {
    const from = startAt(q.parts[index]);
    if (!from || !q.images.length) return [];
    const next = q.parts[index + 1];
    const to = (next && startAt(next)) || q.end || { image: q.images.length - 1, y: 1 };
    const out = [];
    for (let im = from.image; im <= to.image; im++) {
      const y0 = im === from.image ? from.y : 0, y1 = im === to.image ? to.y : 1;
      if (y1 > y0) out.push({ image: im, y0, y1 });
    }
    return out;
  }

  return Object.freeze({ START, SKILL_START, REPORT, rng, shuffle, prepare, generated, teaches, statementWords, SIGNALS, findSignals, BIG, PLAN_MAX, isBig, hasPlan, chunks, clue, SIGNAL: id => SIGNAL.get(id), eligible, emptyReason, inside, plan, build, mark, regions, startAt, engineScripts, partName, startable });
});
