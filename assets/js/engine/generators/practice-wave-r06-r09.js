/* Original Exam-level forms from the verified Practice research ledger #319, R06-B and R09-A. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, sf, signed } = fmt;
  const P = (prompt, marks, answer, working) => ({ prompt, marks, answer, working });

  E.registerAll({ home: "ai-sl", calculator: true }, [{
    type: "t1-ai-percentage-error", unknown: "true-value-from-reading", representation: "words",
    format: "value", levels: [4], niceOk: true, // Exact, inclusive bounds are deliberate.
    syllabus: ["1.6"], skills: ["AI-SL1.6.reverse-percentage-error", "AI-SL1.6.write-bounds"],
    title: "Work backwards from a measurement and its percentage error",
    build({ rng }) {
      // The reading is divisible by both reduced denominators after multiplying by n.
      // Moving half a unit of scale below either true bound puts the two candidates in
      // opposite disagreement regions of the correct and reading-centred intervals.
      const n = rng.pick([4, 5, 8, 10, 20]), scale = rng.int(1, 80);
      const reading = (n ** 2 - 1) * scale, percent = 100 / n;
      const lo = n * (n - 1) * scale, hi = n * (n + 1) * scale;
      const lowCandidate = lo - scale / 2, highCandidate = hi - scale / 2;
      const pct = (v) => sf((Math.abs(reading - v) / v) * 100, 3);
      const factorLo = num(1 - 1 / n), factorHi = num(1 + 1 / n);
      const text = (v) => '$' + num(v) + '\\text{ g}$';
      const correct = { text: text(highCandidate) + " only", value: "high" };
      const options = [
        { text: text(lowCandidate) + " only", value: "low", why: "The percentage is relative to the true mass, not the reading. Using the reading as the reference moves both bounds too low." },
        { text: "Both masses", value: "both", why: "Check each proposed mass against both bounds. One is below the lower bound." },
        { text: "Neither mass", value: "neither", why: "A possible true mass may exceed the reading. Check whether it is still within the upper bound." },
      ];
      return {
        params: { reading, percent, lowCandidate, highCandidate },
        stem: 'A scale gives a reading of ' + text(reading) + '. The difference between the reading and the true mass is at most $' + num(percent) + '\\%$ of the true mass $m$, in grams.',
        parts: [
          P("Find the least possible true mass, in grams.", 2, ans.int(lo), [
            '$\\left|' + num(reading) + '-m\\right|\\le ' + num(1 / n) + 'm$ gives $' + factorLo + 'm\\le ' + num(reading) + '\\le ' + factorHi + 'm$.',
            'Use $' + num(reading) + '\\le ' + factorHi + 'm$: $m\\ge \\dfrac{' + num(reading) + '}{' + factorHi + '}=' + num(lo) + '$.',
          ]),
          P("Find the greatest possible true mass, in grams.", 2, ans.int(hi), [
            'Use $' + factorLo + 'm\\le ' + num(reading) + '$: $m\\le \\dfrac{' + num(reading) + '}{' + factorLo + '}=' + num(hi) + '$.',
            'The full interval is $' + num(lo) + '\\le m\\le ' + num(hi) + '$. The limits are included because the difference can equal the stated percentage.',
          ]),
          P("Two possible true masses are proposed: " + text(lowCandidate) + " and " + text(highCandidate) + ". Which could give this reading?", 2, ans.choice(rng, correct, options, 4), [
            'Only ' + text(highCandidate) + ' is in the interval. Its percentage error is about $' + pct(highCandidate) + '\\%$, compared with about $' + pct(lowCandidate) + '\\%$ for ' + text(lowCandidate) + '.',
            'Taking the percentage of the reading instead would give $' + num(reading * (1 - 1 / n)) + '\\le m\\le ' + num(reading * (1 + 1 / n)) + '$ and reverse the two decisions. The error limit uses the true mass.',
          ]),
        ],
      };
    },
  }]);

  E.registerAll({ home: "aa-sl", calculator: false, notFor: ["aa-hl"] }, [{
    type: "fn-quadratic-from-conditions", unknown: "parameter-from-minimum-and-decrease", representation: "words",
    format: "value", levels: [3], syllabus: ["2.6"], skills: ["SL2.6.complete-square", "SL2.6.vertex"],
    title: "Choose a quadratic parameter using its minimum and where it decreases",
    build({ rng }) {
      const q = rng.int(2, 9), sign = rng.pick([-1, 1]), minimum = rng.int(-15, 11);
      const constant = minimum + q ** 2;
      // Either candidate graph fits the minimum. The interval lies strictly between
      // their axes, so the left-hand vertex is impossible for a decreasing graph.
      const left = rng.int(-q + 1, q - 2), right = rng.int(left + 1, q - 1);
      const chosen = -sign * q, rejected = sign * q;
      const expr = 'x^2 ' + (sign < 0 ? '- 2ax' : '+ 2ax') + (constant ? ' ' + signed(constant) : '');
      const square = '(x ' + (sign < 0 ? '- a' : '+ a') + ')^2 - a^2' + (constant ? ' ' + signed(constant) : '');
      const axis = sign < 0 ? 'a' : '-a';
      const interval = '$' + left + '\\le x\\le ' + right + '$';
      return {
        params: { sign, minimum, constant, left, right },
        stem: 'The function $f$ is defined by $f(x)=' + expr + '$ for $x\\in\\mathbb{R}$, where $a$ is a real constant. The minimum value of $f(x)$ is $' + minimum + '$.',
        parts: [
          P("Find the positive value of $a$ that gives this minimum.", 2, ans.int(q), [
            'Complete the square: $f(x)=' + square + '$.',
            'At $x=' + axis + '$ the square is zero. Equating the minimum to $' + minimum + '$ gives $a^2=' + q ** 2 + '$.',
            'The positive solution is $a=' + q + '$.',
          ]),
          P("Find the other value of $a$ that gives the same minimum.", 1, ans.int(-q), [
            'The equation $a^2=' + q ** 2 + '$ has two roots. The second is $a=' + (-q) + '$.',
          ]),
          P("The function is decreasing throughout " + interval + ". Which value of $a$ satisfies this condition?", 3, ans.int(chosen), [
            'This upward-opening parabola is decreasing to the left of its vertex, which is at $x=' + axis + '$.',
            'When $a=' + rejected + '$, the vertex is at $x=' + (-q) + '$, to the left of the whole interval. This graph is increasing there.',
            'When $a=' + chosen + '$, the vertex is at $x=' + q + '$, to the right of the whole interval. This graph is decreasing there, so $a=' + chosen + '$.',
          ]),
        ],
      };
    },
  }]);
})(typeof globalThis !== "undefined" ? globalThis : this);
