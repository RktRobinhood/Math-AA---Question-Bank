/* Original AI SL Practice designs W2-06 and W2-20, reviewed in ledger #319. */
(function (root) {
  "use strict";
  const E = root.QBEngine, { ans, fmt } = E;
  const { num, signed, sf, frac } = fmt;
  const P = (prompt, marks, answer, working) => ({ prompt, marks, answer, working });
  const M = (tex) => "$" + tex + "$";
  const N = (x) => M(num(x));
  const opt = (value, text, why) => ({ value, text, why });
  const reasons = (rng, right, wrong) => ans.choice(rng, right, wrong, 4);

  E.registerAll({ home: "ai-sl", notFor: ["ai-hl", "aa-sl", "aa-hl"], calculator: true }, [{
    type: "fn-ai-choose-model", unknown: "decide-between-identical-fit-models-by-cycle", representation: "table",
    format: "value", levels: [4], niceOk: true, syllabus: ["2.6", "2.5"], // Exact observations isolate the choice of model.
    skills: ["AI-SL2.6.choose-model", "AI-SL2.5.sinusoidal-model"],
    title: "Choose between equally good fits using a known cycle",
    build({ rng }) {
      const h = rng.pick([1, 2, 3, 5, 6]), a = rng.int(2, 7) * rng.pick([-1, 1]);
      const base = rng.int(9 * Math.abs(a) + 2, 12 * Math.abs(a) + 17), period = 4 * h;
      const periodicFirst = rng.bool();
      const f = periodicFirst ? "A" : "B", g = periodicFirst ? "B" : "A";
      const expressionF = num(base) + " " + signed(a) + "\\sin\\left(" + num(90 / h) + "t^{\\circ}\\right)";
      const ratio = h === 1 ? "(t-1)" : "\\left(\\dfrac{t-" + h + "}{" + h + "}\\right)";
      const expressionG = num(base + a) + " " + signed(-a) + ratio + "^{2}";
      const atPeriod = { [f]: base, [g]: base - 8 * a };
      const labels = ["A", "B"].map(key => "Model " + key + ": " + M((key === f ? expressionF : expressionG)) + ".");
      const times = [0, h, 2 * h], observations = [base, base + a, base];
      const mechanism = rng.pick(["A theatre light is running a repeating programme.", "A kinetic display runs a repeating lighting sequence.", "A gallery installation cycles through its lighting pattern."]);
      return {
        params: { h, a, base, periodicFirst, times, observations },
        stem: mechanism + " The table shows its brightness readings at three times. Time " + M("t") + " is measured in minutes. " +
          "The controller repeats the brightness pattern exactly every " + N(period) + " minutes. Both proposed models fit all the readings in the table. " + labels.join(" "),
        table: { head: ["Time in minutes", "Brightness"], rows: times.map((t, i) => [N(t), N(observations[i])]) },
        parts: [
          P("What must the actual brightness be at " + M("t=" + period) + " if the controller runs as specified?", 1, ans.int(base), [
            "One cycle later the brightness returns to the reading at " + M("t=0") + ", which is " + N(base) + ".",
          ]),
          ...["A", "B"].map(key => P("Find the brightness Model " + key + " predicts at " + M("t=" + period) + ".", 1, ans.int(atPeriod[key]), key === f ? [
            "The angle at that time is " + M("360^{\\circ}") + ", whose sine is zero. The predicted brightness is " + N(base) + ".",
          ] : [
            "At that time the normalized time difference from the vertex is " + N(3) + ".",
            "The prediction is " + M(num(base + a) + " " + signed(-a) + "(3)^{2}=" + num(atPeriod[key])) + ".",
          ])),
          P("Which conclusion is supported by the readings and the known cycle?", 2, reasons(rng,
            opt("periodic", "Use Model " + f + ": the brightness must repeat after one full cycle."),
            [
              opt("quadratic", "Use Model " + g + ": matching the observed peak or trough guarantees a repeat.", "A turning point is not evidence that the whole pattern repeats."),
              opt("tie", "Both models are equally suitable because they fit all three readings.", "A match at sampled times does not settle what happens one cycle later."),
              opt("positive", "Neither model can be rejected because both predictions are positive.", "The known cycle specifies a particular brightness, not merely a positive one."),
            ]), [
              "Both formulas fit the measured readings. They make different predictions at " + M("t=" + period) + ", and both predictions are positive.",
              "The sine model is periodic with the specified period. Only Model " + f + " returns to the starting brightness after a full cycle.",
            ]),
        ],
      };
    },
  }, {
    type: "t4-binomial", unknown: "compare-equal-mean-plans-under-two-tail-constraints", representation: "table",
    format: "value", levels: [5], syllabus: ["4.8"],
    skills: ["SL4.8.mean-variance", "SL4.8.cumulative-probability", "SL4.8.binomial-in-context"],
    title: "Choose an equal-mean batch plan with two probability limits",
    build({ rng }) {
      // All p values and displayed thresholds are exact decimal inputs. Compare exact
      // rational masses to choose boundary-tied plans; round only reported answers.
      const m = rng.pick([2, 4, 6]), costs = [24, 20, 18].map(c => c + rng.int(0, 1) + 2 * m - 4);
      const n = [2 * m, 5 * m / 2, 4 * m], probs = [[1, 2], [2, 5], [1, 4]];
      const conditions = {
        2: [[0.65, 0.1, 0.08], [0.66304, 0.08704, 0.0625], [0.63, 0.12, 0.05]],
        4: [[0.61, 0.02, 0.008], [0.61, 0.015, 0.00390625], [0.59, 0.03, 0.003]],
        6: [[0.59, 0.003, 0.001], [0.59, 0.002, 0.000244140625], [0.57, 0.008, 0.0002]],
      };
      const [floor, cap, tight] = rng.pick(conditions[m]);
      const plans = rng.shuffle(n.map((trials, i) => ({ n: trials, p: probs[i], cost: costs[i] })))
        .map((plan, i) => ({ ...plan, id: ["A", "B", "C"][i] }));
      const mass = ({ n: count, p: [a, b] }, k) => {
        let term = 1n, total = 0n;
        for (let j = 0; j <= count; j++) {
          if (j >= k) total += term * BigInt(a) ** BigInt(j) * BigInt(b - a) ** BigInt(count - j);
          if (j < count) term = term * BigInt(count - j) / BigInt(j + 1);
        }
        return [total, BigInt(b) ** BigInt(count)];
      };
      const compare = ([top, bottom], x) => {
        const [whole, fraction = ""] = String(x).split(".");
        const v = top * 10n ** BigInt(fraction.length) - bottom * BigInt(whole + fraction);
        return v < 0n ? -1 : v > 0n ? 1 : 0;
      };
      const prob = ([a, b]) => Number(a) / Number(b);
      const exactBound = (v) => v === 1 / 4096 ? frac(1, 4096) : num(v);
      const qualified = (limit) => plans.filter(plan => compare(mass(plan, m), floor) >= 0 && compare(mass(plan, 2 * m), limit) <= 0);
      const best = (limit) => qualified(limit).sort((a, b) => a.cost - b.cost)[0]?.id || "none";
      const good = (v) => v === "none" ? "No plan qualifies." : "Plan " + v;
      const select = (limit) => {
        const right = best(limit);
        return reasons(rng, opt(right, good(right)),
          ["A", "B", "C", "none"].filter(id => id !== right).map(id => {
            const plan = plans.find(p => p.id === id);
            const why = !plan ? "At least one plan passes both limits." :
              compare(mass(plan, m), floor) < 0 ? "This plan misses the minimum probability of enough successful trials." :
              compare(mass(plan, 2 * m), limit) > 0 ? "This plan exceeds the maximum permitted probability of overload." :
              "This plan qualifies, but another qualifying plan costs less.";
            return opt(id, good(id), why);
          }));
      };
      const choiceWorking = (limit) => {
        const shown = qualified(limit).map(p => p.id).join(", ");
        const selection = best(limit);
        return selection === "none" ?
          "No plan satisfies both limits at once." :
          "Qualifying plans: " + shown + ". Plan " + selection + " has the lowest cost among them.";
      };
      const first = plans[0], lowerFirst = prob(mass(first, m)), upperFirst = prob(mass(first, 2 * m));
      const allTails = plans.map(plan => "Plan " + plan.id + ": " +
        M("\\mathrm{P}(X\\ge " + m + ")\\approx " + sf(prob(mass(plan, m)), 4)) + " and " +
        M("\\mathrm{P}(X\\ge " + 2 * m + ")\\approx " + sf(prob(mass(plan, 2 * m)), 4)) + ".");
      return {
        params: { m, plans, floor, cap, tight },
        stem: "A workshop can choose one of the batch plans in the table. Each plan uses independent trials with the same probability of success within that plan. " +
          "Let " + M("X") + " be the number of successes. Enough material is produced if at least " + N(m) + " trials succeed. " +
          "The bench is overloaded if at least " + N(2 * m) + " trials succeed. " +
          "A plan must give a probability of at least " + M(exactBound(floor)) + " of producing enough material and a probability of at most " + M(exactBound(cap)) + " of overload. Compare using unrounded probabilities.",
        table: { head: ["Plan", "Trials", "Success probability", "Cost in credits"], rows: plans.map(p => [p.id, N(p.n), N(p.p[0] / p.p[1]), N(p.cost)]) },
        parts: [
          P("Find the expected number of successes. Give one value for all three plans.", 1, ans.int(m), [
            "Multiply the number of independent trials by the success probability. This gives " + M("\\mathrm{E}(X)=" + m) + " for every row.",
          ]),
          P("For Plan A, find the probability of producing enough material.", 1, ans.sf(lowerFirst), [
            "Use " + M("1-\\mathrm{P}(X\\le " + (m - 1) + ")") + ". The endpoint " + N(m) + " counts as enough.",
          ]),
          P("For Plan A, find the probability of overload.", 1, ans.sf(upperFirst), [
            "Use " + M("1-\\mathrm{P}(X\\le " + (2 * m - 1) + ")") + ". The endpoint " + N(2 * m) + " counts as overload.",
          ]),
          P("Which qualifying plan has the lowest cost under the original limits?", 3, select(cap), [...allTails, choiceWorking(cap)]),
          P("The overload allowance drops to " + M(exactBound(tight)) + ", with the output floor unchanged. Which is now the cheapest qualifying plan?", 2, select(tight), [
            "Keep the original output floor and test each overload probability against the lower cap. An exact tie with the cap still qualifies.",
            choiceWorking(tight),
          ]),
          P("Why is the expected count alone insufficient for this decision?", 1, reasons(rng,
            opt("different-tails", "Plans with the same mean can have different probabilities of meeting both limits."),
            [
              opt("same-tails", "Equal means force both tail probabilities to match.", "The mean does not fix a binomial distribution if the number of trials and success probability differ."),
              opt("mean-limit", "The mean can be directly compared with either probability limit.", "An expected count is not a probability."),
              opt("cost-only", "Equal means guarantee that the lowest-cost plan qualifies.", "A cheap plan can still fail one or both probability conditions."),
            ]), ["The two limits are probabilities about different parts of the distribution. A common mean does not make those probabilities equal."]),
        ],
      };
    },
  }]);
})(typeof globalThis !== "undefined" ? globalThis : this);
