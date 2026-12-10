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
    title: "Test a shared exponential model using two uncertain readings",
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
        none: opt("none", "No single limiting temperature fits both readings.", "The output intervals overlap or touch, so at least one common limit works."),
        one: opt("one", "Exactly one limiting temperature fits both readings.", "Both closed intervals must meet at just one endpoint for there to be exactly one common limit."),
        many: opt("many", "More than one limiting temperature fits both readings.", "An empty intersection gives no common limit, and a single point gives only one."),
      };
      return {
        params: { start, first, center, half, second },
        stem: "A container starts at " + M(start + "^{\\circ}\\mathrm{C}") + " and warms over time. Its proposed temperature model, in degrees Celsius at time " + M("t") +
          " minutes, is " + M("T(t)=C-(C-" + start + ")\\left(\\frac{1}{2}\\right)^{t}") + ", with " + M("t\\ge 0") + " and one fixed limiting temperature " +
          M("C>" + start) + ". The table gives inclusive ranges for the actual temperatures at two times.",
        table: { head: ["Time in minutes", "Temperature range in degrees Celsius"], rows: [[N(1), range(first)], [N(2), range(second)]] },
        parts: [
          P("Using the first reading alone, find the smallest possible value of " + M("C") + ".", 1, ans.int(low), [
            "The first reading is " + M("T(1)=\\dfrac{C+" + start + "}{2}") + ", so " + M("C=2T(1)-" + start) + ".",
            "The smallest fitted limit comes from the lower endpoint " + N(first[0]) + ", giving " + N(low) + ".",
          ]),
          P("Using the first reading alone, find the greatest possible value of " + M("C") + ".", 1, ans.int(high), [
            "The largest comes from the upper endpoint " + N(first[1]) + ", which gives " + N(high) + ".",
          ]),
          P("What can be said about a single model fitting both readings?", 3, ans.choice(rng, answerIndex[verdict],
            Object.entries(answerIndex).filter(([id]) => id !== verdict).map(([, item]) => item), 3), [
            "At two minutes, " + M("T(2)=\\dfrac{3C+" + start + "}{4}") + ". The limits from the first reading give a predicted temperature band " + range(next) + ".",
            "The second reading allows the band " + range(second) + ".",
            verdict === "none" ? "The bands do not meet. Each reading alone allows a limit, but none works for both." :
              verdict === "one" ? "The closed bands meet at one endpoint. That temperature comes from exactly one value of the limit." :
              "The overlapping band has positive length. Every temperature in the overlap comes from a distinct feasible limit.",
          ]),
          P("Keep the first reading. Centre a new second band at " + N(center) + " degrees Celsius. Find the smallest non-negative number of degrees above and below the centre that the new band must allow so a common model exists.", 2, ans.int(tolerance), [
            "The predicted band " + range(next) + " is unchanged. The closest permitted temperature to " + N(center) + " is " + N(closest) + ".",
            "Use the distance " + absolute(center, closest) + ", which is " + N(tolerance) + ". An exact endpoint touch is allowed.",
          ]),
          P("At this smallest allowance, find the limiting temperature, in degrees Celsius.", 1, ans.frac(4 * closest - start, 3), [
            "The new range first admits the predicted temperature " + N(closest) + ".",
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
    title: "Use normal tails to find when a reading reverses the likely source",
    build({ rng }) {
      const a = rng.int(8, 18), b = rng.int(23, 36), k = rng.int(18, 46);
      const i = rng.int(3, 6), j = rng.int(1, i - 1);
      const lo = [100 - b, 200 - a - b], hi = [b, a + b];
      const [u, v] = rng.pick([[2, 5], [3, 5], [3, 4], lo, hi]);
      const upperA = u * a, upperB = (v - u) * b, lowerA = u * (100 - a), lowerB = (v - u) * (100 - b);
      const pA = M(frac(a, 100)), pB = M(frac(b, 100)), p = M("p"), kx = M("X>" + k), notKx = M("X\\le " + k);
      return {
        params: { k, i, j, a, b, u, v },
        stem: "An instrument reading " + M("X") + " comes from source A or source B. Within each source, readings are normally distributed. The table shows each mean and the probability of falling in a symmetric interval ending at " + N(k) +
          ". Initially, the probability of selecting source A is " + M(frac(u, v)) + ".",
        table: {
          head: ["Source", "Mean", "Central interval", "Probability in the interval"],
          rows: [
            ["A", N(k - i), M("[" + (k - 2 * i) + "," + k + "]"), M(frac(100 - 2 * a, 100))],
            ["B", N(k - j), M("[" + (k - 2 * j) + "," + k + "]"), M(frac(100 - 2 * b, 100))],
          ],
        },
        parts: [
          P("Find the probability of " + kx + " for a reading known to come from source A.", 1, ans.frac(a, 100), [
            "There are two equal tails outside A's central interval. The upper one has probability " + pA + ".",
          ]),
          P("Find the probability of " + kx + " for a reading known to come from source B.", 1, ans.frac(b, 100), [
            "Repeat the symmetry argument using B's central probability, giving " + pB + ".",
          ]),
          P("A reading satisfies " + kx + ". Find the probability that it came from source A.", 2, ans.frac(upperA, upperA + upperB), [
            "Multiply each source's prior probability by its own upper-tail probability.",
            "The two joint weights, scaled by a common positive constant, are " + N(upperA) + " and " + N(upperB) + ". Source A's share is " + M(frac(upperA, upperA + upperB)) + ".",
          ]),
          P("A reading instead satisfies " + notKx + ". Find the probability that it came from source A.", 2, ans.frac(lowerA, lowerA + lowerB), [
            "Within each source use the complement of the upper-tail probability. The resulting scaled joint weights are " + N(lowerA) + " and " + N(lowerB) + ".",
            "Source A's share of these two weights is " + M(frac(lowerA, lowerA + lowerB)) + ".",
          ]),
          P("Now let " + p + " be the prior probability of source A. Find the value at which the two sources are equally likely after a reading satisfying " + notKx + ".", 2, ans.frac(...lo), [
            "Equate the two joint weights: " + M(num(100-a) + "p=" + num(100-b) + "(1-p)") + ". The common factor of one hundred cancels.",
            "This gives " + M("p=" + frac(...lo)) + ". Larger priors make A more likely for this group.",
          ]),
          P("Find the value of " + p + " at which the two sources are tied after a reading satisfying " + kx + ".", 2, ans.frac(...hi), [
            "Equate the upper-tail joint weights: " + M(num(a) + "p=" + num(b) + "(1-p)") + ".",
            "This gives " + M("p=" + frac(...hi)) + ". Smaller priors make B more likely for this group.",
          ]),
          P("When is B strictly more likely above the cutoff and A strictly more likely at or below it?", 1, ans.choice(rng,
            opt("strict-middle", M(frac(...lo) + "<p<" + frac(...hi))),
            [
              opt("inclusive", M(frac(...lo) + "\\le p\\le " + frac(...hi)), "At either endpoint one of the two decisions is a tie, not a strict preference."),
              opt("outside", M("p<" + frac(...lo)) + " or " + M("p>" + frac(...hi)), "Both comparisons have to hold, not just one."),
              opt("all", "For every prior between zero and one.", "The cutoff changes the more likely source only for certain prior mixes."),
            ],4), [
              "Both strict comparisons must hold. The lower tie point is excluded because A must win at or below the cutoff; the upper is excluded because B must win above it.",
            ]),
        ],
      };
    },
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
