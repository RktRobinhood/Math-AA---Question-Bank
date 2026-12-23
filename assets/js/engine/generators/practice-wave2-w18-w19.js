/* Original Practice Challenge designs W2-18 and W2-19, from the reviewed ledger #319. */
(function (root) {
  "use strict";
  const E = root.QBEngine, { fmt, ans } = E;
  const { num, frac } = fmt;
  const P = (prompt, marks, answer, working) => ({ prompt, marks, answer, working });
  const M = tex => "$" + tex + "$";
  const N = x => M(num(x));
  const opt = (value, text, why) => ({ value, text, why });
  const absolute = (x, y) => M("\\left|" + num(x) + "-" + num(y) + "\\right|");

  E.register({
    home: "ai-sl", notFor: ["ai-hl", "aa-sl", "aa-hl"], calculator: true,
    type: "fn-ai-test-model", unknown: "shared-exponential-ceiling-from-two-measurement-bands", representation: "table",
    format: "value", levels: [5], syllabus: ["2.6", "2.5", "1.6"],
    skills: ["AI-SL2.6.test-model", "AI-SL2.5.exponential-model", "AI-SL1.6.bounds-of-calculation"],
    title: "Test an exponential model using two temperature ranges",
    build({ rng }) {
      const start = rng.int(14, 24), low = start + 4 * rng.int(6, 13), high = low + 4 * rng.int(1, 3);
      const first = [(start + low) / 2, (start + high) / 2];
      const next = [start + 3 * (low - start) / 4, start + 3 * (high - start) / 4];
      const design = rng.pick(["disjoint", "disjoint", "touch", "overlap", "inside"]);
      const where = rng.pick([-1, 1]), gap = rng.int(2, 6);
      const center = design === "inside" ? rng.int(next[0] + 1, next[1] - 1) : where < 0 ? next[0] - gap : next[1] + gap;
      const half = design === "disjoint" ? rng.int(1, gap - 1) : design === "touch" ? gap : design === "overlap" ? gap + 1 : rng.int(1, 3);
      const second = [center - half, center + half];
      const lower = Math.max(next[0], second[0]), upper = Math.min(next[1], second[1]);
      const verdict = lower > upper ? "none" : lower === upper ? "one" : "many";
      const closest = Math.max(next[0], Math.min(next[1], center)), tolerance = Math.abs(center - closest);
      const range = ([l, u]) => M("[" + num(l) + "," + num(u) + "]");
      const answerIndex = {
        none: opt("none", "No value of $C$ fits both ranges.", "The ranges at two minutes overlap or touch, so at least one value of $C$ fits both."),
        one: opt("one", "Exactly one value of $C$ fits both ranges.", "The two ranges must meet at just one endpoint for there to be exactly one value of $C$."),
        many: opt("many", "More than one value of $C$ fits both ranges.", "If the ranges do not meet there is no value of $C$, and if they meet at a single point there is only one."),
      };
      return {
        params: { start, first, center, half, second },
        stem: "A container at a temperature of " + M(start + "^{\\circ}\\mathrm{C}") + " starts to warm up. Its temperature, in degrees Celsius, after " + M("t") +
          " minutes is modelled by " + M("T(t)=C-(C-" + start + ")\\left(\\frac{1}{2}\\right)^{t}") + ", where " + M("t\\ge 0") + " and " + M("C") + " is a constant with " +
          M("C>" + start) + ". The table gives the range of possible temperatures, including the endpoints, at two times.",
        table: { head: ["Time in minutes", "Temperature range in degrees Celsius"], rows: [[N(1), range(first)], [N(2), range(second)]] },
        parts: [
          P("Using only the range at one minute, find the smallest possible value of " + M("C") + ".", 1, ans.int(low), [
            "At one minute, " + M("T(1)=\\dfrac{C+" + start + "}{2}") + ", so " + M("C=2T(1)-" + start) + ".",
            "The smallest value of " + M("C") + " comes from the lower endpoint " + N(first[0]) + ", which gives " + N(low) + ".",
          ]),
          P("Using only the range at one minute, find the greatest possible value of " + M("C") + ".", 1, ans.int(high), [
            "The greatest value comes from the upper endpoint " + N(first[1]) + ", which gives " + N(high) + ".",
          ]),
          P("Which statement is correct when both ranges are used?", 3, ans.choice(rng, answerIndex[verdict],
            Object.entries(answerIndex).filter(([id]) => id !== verdict).map(([, item]) => item), 3), [
            "At two minutes, " + M("T(2)=\\dfrac{3C+" + start + "}{4}") + ". The values of " + M("C") + " from the first range give predicted temperatures " + range(next) + ".",
            "The second range in the table is " + range(second) + ".",
            verdict === "none" ? "These ranges do not meet, so no value of $C$ works for both." :
              verdict === "one" ? "These ranges meet at one endpoint. That temperature comes from exactly one value of $C$." :
              "These ranges overlap in an interval. Each temperature in the overlap comes from a different value of $C$.",
          ]),
          P("The range at two minutes is replaced by " + M(num(center) + "\\pm d") + " degrees Celsius, where " + M("d\\ge 0") + ". The range at one minute does not change. Find the smallest value of " + M("d") + " for which at least one value of " + M("C") + " fits both ranges.", 2, ans.int(tolerance), [
            "The predicted range " + range(next) + " does not change. The closest temperature in it to " + N(center) + " is " + N(closest) + ".",
            "Use the distance " + absolute(center, closest) + ", which is " + N(tolerance) + ". The endpoints are included, so it is enough for the ranges to meet at one endpoint.",
          ]),
          P("For this value of $d$, find the exact value of $C$.", 1, ans.frac(4 * closest - start, 3), [
            "The two ranges meet at the temperature " + N(closest) + ".",
            "Solve " + M("\\dfrac{3C+" + start + "}{4}=" + num(closest)) + " to give " + M("C=" + frac(4 * closest - start, 3)) + ".",
          ]),
        ],
      };
    },
  });

  E.register({
    home: "aa-hl", calculator: false, type: "t4-ahl-bayes", unknown: "normal-tails-reverse-the-more-likely-source", representation: "table",
    format: "value", levels: [5], syllabus: ["4.13","4.9"],
    skills: ["AHL4.13.bayes-formula","AHL4.13.total-probability","SL4.9.symmetry-probability"],
    title: "Use normal distributions and Bayes’ theorem to compare two sources",
    build({ rng }) {
      const a = rng.int(8, 18), b = rng.int(23, 36), k = rng.int(18, 46);
      const i = rng.int(3, 6), j = rng.int(1, i - 1);
      const lo = [100 - b, 200 - a - b], hi = [b, a + b];
      const [u, v] = rng.pick([[2, 5], [3, 5], [3, 4], lo, hi]);
      const upperA = u * a, upperB = (v - u) * b, lowerA = u * (100 - a), lowerB = (v - u) * (100 - b);
      const pA = M(frac(a, 100)), pB = M(frac(b, 100)), p = M("p"), kx = M("X>" + k), notKx = M("X\\le " + k);
      return {
        params: { k, i, j, a, b, u, v },
        stem: "A reading " + M("X") + " comes from source A or source B. The readings from each source are normally distributed. For each source, the table shows the mean, an interval that is symmetric about the mean, and the probability that a reading from that source is in the interval." +
          " The probability that a reading comes from source A is " + M(frac(u, v)) + ".",
        table: {
          head: ["Source", "Mean", "Interval", "Probability in the interval"],
          rows: [
            ["A", N(k - i), M("[" + (k - 2 * i) + "," + k + "]"), M(frac(100 - 2 * a, 100))],
            ["B", N(k - j), M("[" + (k - 2 * j) + "," + k + "]"), M(frac(100 - 2 * b, 100))],
          ],
        },
        parts: [
          P("Given that a reading comes from source A, find the probability that " + kx + ".", 1, ans.frac(a, 100), [
            "There are two equal tails outside the interval for A. The upper one has probability " + pA + ".",
          ]),
          P("Given that a reading comes from source B, find the probability that " + kx + ".", 1, ans.frac(b, 100), [
            "Use symmetry in the same way with the probability for B, giving " + pB + ".",
          ]),
          P("Given that " + kx + ", find the probability that the reading comes from source A.", 2, ans.frac(upperA, upperA + upperB), [
            "Multiply the probability of each source by its own upper-tail probability.",
            "The two products are in the ratio " + M(num(upperA) + ":" + num(upperB)) + ". The probability of source A is " + M(frac(upperA, upperA + upperB)) + ".",
          ]),
          P("Given that " + notKx + ", find the probability that the reading comes from source A.", 2, ans.frac(lowerA, lowerA + lowerB), [
            "For each source, use the complement of the upper-tail probability. The two products are in the ratio " + M(num(lowerA) + ":" + num(lowerB)) + ".",
            "The probability of source A is " + M(frac(lowerA, lowerA + lowerB)) + ".",
          ]),
          P("The probability that a reading comes from source A is now changed to " + p + ". Find the value of " + p + " for which the two sources are equally likely, given that " + notKx + ".", 2, ans.frac(...lo), [
            "Equate the two products: " + M(num(100-a) + "p=" + num(100-b) + "(1-p)") + ". The common factor of one hundred cancels.",
            "This gives " + M("p=" + frac(...lo)) + ". For larger values of $p$, source A is more likely.",
          ]),
          P("Find the value of " + p + " for which the two sources are equally likely, given that " + kx + ".", 2, ans.frac(...hi), [
            "Equate the two products for the upper tails: " + M(num(a) + "p=" + num(b) + "(1-p)") + ".",
            "This gives " + M("p=" + frac(...hi)) + ". For smaller values of $p$, source B is more likely.",
          ]),
          P("Find the set of values of " + p + " for which source B is more likely than source A given that " + kx + ", and source A is more likely than source B given that " + notKx + ".", 1, ans.choice(rng,
            opt("strict-middle", M(frac(...lo) + "<p<" + frac(...hi))),
            [
              opt("inclusive", M(frac(...lo) + "\\le p\\le " + frac(...hi)), "At each endpoint the two sources are equally likely in one of the two cases."),
              opt("outside", M("p<" + frac(...lo)) + " or " + M("p>" + frac(...hi)), "Both comparisons have to hold, not just one."),
              opt("all", "$0<p<1$", "The more likely source changes only for some values of $p$."),
            ],4), [
              "Both conditions must hold. The endpoints are not included, because at each endpoint the two sources are equally likely in one of the cases.",
            ]),
        ],
      };
    },
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
