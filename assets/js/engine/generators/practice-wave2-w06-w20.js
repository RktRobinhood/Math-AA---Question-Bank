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
      const mechanism = rng.pick(["The brightness of a theatre light follows a repeating pattern.", "The brightness of a lamp in a display follows a repeating pattern.", "The brightness of a light in an art gallery follows a repeating pattern."]);
      return {
        params: { h, a, base, periodicFirst, times, observations },
        stem: mechanism + " The pattern repeats exactly every " + N(period) + " minutes. The table shows the brightness at three times " + M("t") + ", in minutes. " +
          "Two models for the brightness at time " + M("t") + " are given below. Both models fit all the values in the table. " + labels.join(" "),
        table: { head: ["Time in minutes", "Brightness"], rows: times.map((t, i) => [N(t), N(observations[i])]) },
        parts: [
          P("Write down the actual brightness of the light at " + M("t=" + period) + ".", 1, ans.int(base), [
            "One full pattern later the brightness returns to its value at " + M("t=0") + ", which is " + N(base) + ".",
          ]),
          ...["A", "B"].map(key => P("Find the brightness predicted by Model " + key + " at " + M("t=" + period) + ".", 1, ans.int(atPeriod[key]), key === f ? [
            "The angle at that time is " + M("360^{\\circ}") + ", whose sine is zero. The predicted brightness is " + N(base) + ".",
          ] : [
            "At that time the expression in the bracket is equal to " + N(3) + ".",
            "The prediction is " + M(num(base + a) + " " + signed(-a) + "(3)^{2}=" + num(atPeriod[key])) + ".",
          ])),
          P("Which conclusion is supported by the table and the repeating pattern?", 2, reasons(rng,
            opt("periodic", "Use Model " + f + ": its predicted brightness repeats every " + N(period) + " minutes."),
            [
              opt("quadratic", "Use Model " + g + ": a model with the correct maximum or minimum point must repeat.", "A turning point is not evidence that the whole pattern repeats."),
              opt("tie", "Both models are equally suitable because they fit all three values in the table.", "Fitting the values in the table does not show what happens at later times."),
              opt("positive", "Neither model can be rejected because both predictions are positive.", "The repeating pattern gives one exact value for the brightness, not just a positive value."),
            ]), [
              "Both models fit the values in the table. They make different predictions at " + M("t=" + period) + ", and both predictions are positive.",
              "The sine model is periodic with the correct period. Only Model " + f + " returns to the starting brightness after " + N(period) + " minutes.",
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
      const good = (v) => v === "none" ? "No plan is suitable." : "Plan " + v;
      const select = (limit) => {
        const right = best(limit);
        return reasons(rng, opt(right, good(right)),
          ["A", "B", "C", "none"].filter(id => id !== right).map(id => {
            const plan = plans.find(p => p.id === id);
            const why = !plan ? "At least one plan meets both conditions." :
              compare(mass(plan, m), floor) < 0 ? "For this plan, the probability of having enough material is too small." :
              compare(mass(plan, 2 * m), limit) > 0 ? "For this plan, the probability of having too much material is too large." :
              "This plan is suitable, but another suitable plan costs less.";
            return opt(id, good(id), why);
          }));
      };
      const choiceWorking = (limit) => {
        const shown = qualified(limit).map(p => p.id).join(", ");
        const selection = best(limit);
        return selection === "none" ?
          "No plan meets both conditions." :
          "Suitable plans: " + shown + ". Plan " + selection + " has the lowest cost among them.";
      };
      const first = plans[0], lowerFirst = prob(mass(first, m)), upperFirst = prob(mass(first, 2 * m));
      const allTails = plans.map(plan => "Plan " + plan.id + ": " +
        M("\\mathrm{P}(X\\ge " + m + ")\\approx " + sf(prob(mass(plan, m)), 4)) + " and " +
        M("\\mathrm{P}(X\\ge " + 2 * m + ")\\approx " + sf(prob(mass(plan, 2 * m)), 4)) + ".");
      return {
        params: { m, plans, floor, cap, tight },
        stem: "A workshop makes a material in batches and must choose one of the plans in the table. In each plan, the batches succeed independently of each other, all with the same probability. " +
          "Let " + M("X") + " be the number of batches that succeed. The workshop has enough material if at least " + N(m) + " batches succeed. " +
          "It has too much material to store if at least " + N(2 * m) + " batches succeed. " +
          "A plan is suitable if the probability of having enough material is at least " + M(exactBound(floor)) + " and the probability of having too much material is at most " + M(exactBound(cap)) + ". Use unrounded probabilities to compare the plans.",
        table: { head: ["Plan", "Number of batches", "Probability that a batch succeeds", "Cost (euros)"], rows: plans.map(p => [p.id, N(p.n), N(p.p[0] / p.p[1]), N(p.cost)]) },
        parts: [
          P("The expected number of batches that succeed is the same for all three plans. Find this number.", 1, ans.int(m), [
            "Multiply the number of batches by the probability that a batch succeeds. This gives " + M("\\mathrm{E}(X)=" + m) + " for every plan.",
          ]),
          P("For Plan A, find the probability that the workshop has enough material.", 1, ans.sf(lowerFirst), [
            "Use " + M("1-\\mathrm{P}(X\\le " + (m - 1) + ")") + ", because exactly " + N(m) + " batches is enough.",
          ]),
          P("For Plan A, find the probability that the workshop has too much material to store.", 1, ans.sf(upperFirst), [
            "Use " + M("1-\\mathrm{P}(X\\le " + (2 * m - 1) + ")") + ", because exactly " + N(2 * m) + " batches is already too much.",
          ]),
          P("Which suitable plan has the lowest cost?", 3, select(cap), [...allTails, choiceWorking(cap)]),
          P("The workshop now needs the probability of having too much material to be at most " + M(exactBound(tight)) + ". The other condition does not change. Which suitable plan now has the lowest cost?", 2, select(tight), [
            "Keep the first condition and compare each probability of having too much material with the new limit. A probability equal to the limit is allowed.",
            choiceWorking(tight),
          ]),
          P("Why is the expected number of successful batches not enough to choose a plan?", 1, reasons(rng,
            opt("different-tails", "Plans with the same mean can have different probabilities of having enough material and of having too much."),
            [
              opt("same-tails", "Plans with the same mean always have the same two probabilities.", "Binomial distributions with the same mean are different if the number of batches and the probability of success are different."),
              opt("mean-limit", "The mean must be compared with the two limits for the probabilities.", "An expected number is not a probability."),
              opt("cost-only", "Because the means are equal, the plan with the lowest cost is always suitable.", "The cheapest plan may not meet one or both of the conditions."),
            ]), ["The two conditions are about probabilities at different ends of the distribution. Plans with the same mean can have different values of these probabilities."]),
        ],
      };
    },
  }]);
})(typeof globalThis !== "undefined" ? globalThis : this);
