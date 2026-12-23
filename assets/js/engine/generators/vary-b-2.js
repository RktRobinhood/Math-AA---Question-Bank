/* More kinds of question for long sessions on one subtopic: statistics and probability, 4.7 to 4.9.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-b-2.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, frac, signed, paren, br, lin, poly, coef, gcd, sf } = fmt;
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (value, text, why) => ({ value, text, why });
  const add = (level, calculator) => (id, unknown, representation, code, skills, title, build) =>
    E.registerAll({ home: "aa-sl", format: "value", calculator: () => calculator, niceOk: true }, [{ type: id, unknown, representation, levels: [level], syllabus: [code], skills: skills.map((s) => `SL${code}.${s}`), title, build }]);
  const L1 = add(1, false), L2 = add(2, false), L3 = add(3, false), L4 = add(4, true), L2c = add(2, true), L1c = add(1, true);
  const until = (make) => { for (let i = 0; i < 60000; i++) { const r = make(); if (r) return r; } throw new Error("no parameters found"); };
  // likely wrong answers with the reason, without any that happen to equal the right one
  const mis = (right, ...list) => ({ misconceptions: list.filter(([v]) => Math.abs(v - right) > 0.02 * Math.abs(right) + 1e-9).map(([value, text]) => ({ value, text })) });
  const sum = (a) => a.reduce((s, x) => s + x, 0);
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  // a fraction as counted, then reduced when it can be
  const red = (a, b) => (gcd(a, b) > 1 ? `\\dfrac{${a}}{${b}} = ${frac(a, b)}` : frac(a, b));
  const nCr = (n, r) => { let c = 1; for (let i = 1; i <= r; i++) c = (c * (n - r + i)) / i; return Math.round(c); };
  const pmf = (n, p, k) => nCr(n, k) * p ** k * (1 - p) ** (n - k);
  const cdfB = (n, p, k) => { let s = 0; for (let i = 0; i <= k; i++) s += pmf(n, p, i); return s; };
  const pdf = (z) => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
  const phi = (z) => { let t = z, s = z; for (let k = 1; k < 200; k++) { t *= (z * z) / (2 * k + 1); s += t; } return 0.5 + pdf(z) * s; };
  const inv = (p) => { let a = -6, b = 6; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (phi(m) < p) a = m; else b = m; } return (a + b) / 2; };
  const PR = (s) => `\\mathrm{P}\\left(${s}\\right)`, Pr = (s) => `\\mathrm{P}(${s})`, EX = "\\mathrm{E}(X)";
  const r2 = (x) => Number(x.toFixed(4));

  // ======== 4.7 ========
  L1("t4-vary-valid-distribution", "choose-valid-list", "words", "4.7", ["find-k"], "Decide which list can be a probability distribution", ({ rng }) => {
    const list = (total, neg) => until(() => { const v = [0, 0, 0].map(() => rng.int(1, 5)), d = total - sum(v), w = rng.shuffle([...v, d]); return (neg ? d < 0 && d > -4 : d > 0 && d < 7) && new Set(w).size > 2 && w; });
    const ok = list(10), neg = list(10, true), t = (v) => `$${v.map((x) => num(x / 10)).join(",\\; ")}$`, val = (v) => v.map((x) => x / 10);
    return { params: {}, stem: "A discrete random variable $X$ can only take the values $1$, $2$, $3$ and $4$. Four students each write a list of the probabilities of these values, in order.", parts: [
      P("Which list can be correct?", 1, ans.choice(rng, O(val(ok), t(ok)), [neg].map((v) => O(val(v), t(v), "These add to $1$, but a probability cannot be negative.")).concat([11, 9].map((s) => { const v = list(s); return O(val(v), t(v), `These add to $${num(s / 10)}$. The probabilities must add to $1$.`); }))), "Every probability must be between $0$ and $1$, and the probabilities must add to $1$.", `$${ok.map((x) => num(x / 10)).join(" + ")} = 1$`),
    ] };
  });
  L1("t4-vary-possible-values", "values-of-x", "words", "4.7", ["build-distribution"], "List the values that a random variable can take", ({ rng }) => {
    const [text, f] = rng.pick([["the sum of the two scores", (x, y) => x + y], ["the product of the two scores", (x, y) => x * y], ["the larger score minus the smaller score, or $0$ if the scores are equal", (x, y) => Math.abs(x - y)], ["twice the first score plus the second score", (x, y) => 2 * x + y]]);
    const a = rng.int(3, 5), b = rng.int(3, 5), v = [...new Set([...Array(a)].flatMap((_, i) => [...Array(b)].map((__, j) => f(i + 1, j + 1))))].sort((x, y) => x - y);
    return { params: { a, b, kind: text }, stem: `One spinner shows the scores $1$ to $${a}$ and another spinner shows the scores $1$ to $${b}$. Both spinners are spun once. The random variable $X$ is ${text}.`, parts: [
      P("Write down the greatest possible value of $X$.", 1, ans.int(v[v.length - 1]), text.startsWith("the larger") ? `The greatest difference is between a score of $1$ on one spinner and $${Math.max(a, b)}$ on the other: $${v[v.length - 1]}$` : `Both scores are as large as possible, $${a}$ and $${b}$: $${v[v.length - 1]}$`),
      P("Find the number of different values that $X$ can take.", 1, ans.int(v.length, mis(v.length, [a * b, "That is the number of outcomes. Different outcomes can give the same value of $X$."])), `The possible values are $${v.join(",\\; ")}$.`, `There are $${v.length}$ different values.`),
    ] };
  });
  const LISTS = { 3: [[2, 3, 5], [1, 3, 6], [5, 4, 1], [6, 3, 1], [1, 2, 7], [7, 2, 1], [3, 2, 5], [2, 6, 2], [4, 1, 5], [1, 5, 4]] };
  L1("t4-vary-mean-of-small-table", "expected-value-direct", "table", "4.7", ["expected-value"], "Expected value from a short table", ({ rng }) => {
    const { x, p, e } = until(() => { const x = rng.sample([0, 1, 2, 3, 4, 5, 6, 8, 10], 3).sort((a, b) => a - b), p = rng.pick(LISTS[3]), e = sum(x.map((v, i) => v * p[i])) / 10; return Math.abs(e - sum(x) / 3) > 0.25 && { x, p, e: r2(e) }; });
    return { params: { x, p: p.map((v) => v / 10) }, stem: "The table shows the probability distribution of a discrete random variable $X$.", table: { head: ["$x$", ...x.map((v) => `$${v}$`)], rows: [[`$${Pr("X = x")}$`, ...p.map((v) => `$${num(v / 10)}$`)]] }, parts: [
      P(`Find $${EX}$.`, 2, ans.dec(e, mis(e, [sum(x) / 3, "The values are not equally likely, so multiply each value by its probability."])), "Multiply each value by its probability, then add.", `$${EX} = ${x.map((v, i) => `${v} \\times ${num(p[i] / 10)}`).join(" + ")}$`, `$= ${num(e)}$`),
    ] };
  });
  L1("t4-vary-net-gain", "gain-from-prize", "words", "4.7", ["fair-game", "build-distribution"], "Write the possible gains in a game", ({ rng }) => {
    const [stem] = [rng.pick([(c, w) => `A player pays $${c}$ euros to play a game once. A winner receives a prize of $${w}$ euros. A loser receives nothing.`, (c, w) => `A ticket for a prize draw costs $${c}$ euros. A winning ticket can be exchanged for $${w}$ euros. A losing ticket is worth nothing.`, (c, w) => `At a school fair it costs $${c}$ euros to throw one ball at a target. A player who hits the target receives $${w}$ euros. A player who misses receives nothing.`])];
    const c = rng.int(2, 9), w = c + rng.int(3, 30);
    return { params: { c, w }, stem: `${stem(c, w)} Let $X$ euros be the player's gain, after the cost has been taken off. A loss is a negative gain.`, parts: [
      P("Write down the value of $X$ for a player who wins.", 1, ans.int(w - c, mis(w - c, [w, "Take off the cost of playing."])), `$X = ${w} - ${c} = ${w - c}$`),
      P("Write down the value of $X$ for a player who does not win.", 1, ans.int(-c, mis(-c, [c, "This is a loss, so $X$ is negative."])), `The player has paid $${c}$ euros and receives nothing, so $X = 0 - ${c} = -${c}$.`),
    ] };
  });
  L2("t4-vary-distribution-from-draws", "build-from-two-draws", "words", "4.7", ["build-distribution", "expected-value"], "Build a distribution for two draws without replacement", ({ rng }) => {
    const [box, thing, A, B] = rng.pick([["A bag contains", "counters", "red", "blue"], ["A box contains", "pens", "black", "green"], ["A jar contains", "sweets", "lemon", "orange"], ["A pile contains", "cards", "gold", "silver"]]), { R, W } = until(() => { const R = rng.int(2, 6), W = rng.int(2, 6); return R !== W && R + W < 11 && { R, W }; }), N = R + W, D = N * (N - 1);
    return { params: { R, W }, stem: `${box} $${R}$ ${A} ${thing} and $${W}$ ${B} ${thing}. Two of the ${thing} are taken at random without replacement. The random variable $X$ is the number of ${A} ${thing} taken.`, parts: [
      P(`Find $${Pr("X = 0")}$.`, 1, ans.frac(W * (W - 1), D), `Both are ${B}: $\\dfrac{${W}}{${N}} \\times \\dfrac{${W - 1}}{${N - 1}} = ${red(W * (W - 1), D)}$`),
      P(`Find $${Pr("X = 1")}$.`, 2, ans.frac(2 * R * W, D, mis((2 * R * W) / D, [(R * W) / D, `There are two orders: ${A} then ${B}, and ${B} then ${A}.`])), `Exactly one is ${A}, in either order: $2 \\times \\dfrac{${R}}{${N}} \\times \\dfrac{${W}}{${N - 1}}$`, `$= ${red(2 * R * W, D)}$`),
      P(`Find $${EX}$.`, 1, ans.frac(2 * R, N), `$${Pr("X = 2")} = \\dfrac{${R}}{${N}} \\times \\dfrac{${R - 1}}{${N - 1}} = ${red(R * (R - 1), D)}$`, `$${EX} = 1 \\times ${frac(2 * R * W, D)} + 2 \\times ${frac(R * (R - 1), D)} = ${frac(2 * R, N)}$`),
    ] };
  });
  L2("t4-vary-value-from-mean", "missing-value-of-x", "table", "4.7", ["find-k", "unknowns-from-mean"], "Find a missing value of X from the expected value", ({ rng }) => {
    const { x, p, a, e, i } = until(() => { const x = rng.sample([1, 2, 3, 4, 5, 6], 3).sort((u, v) => u - v), p = [rng.int(1, 5), rng.int(1, 5), rng.int(1, 5)]; p.push(10 - sum(p)); const a = x[2] + rng.int(1, 9), e = (sum(x.map((v, i) => v * p[i])) + a * p[3]) / 10; return p[3] > 0 && p[3] < 6 && new Set(p).size > 2 && { x, p, a, e: r2(e), i: rng.int(0, 2) }; });
    const known = r2(sum(x.map((v, j) => v * p[j])) / 10);
    return { params: { x, p: p.map((v, j) => (j === i ? null : v / 10)), e }, stem: `The table shows the probability distribution of a discrete random variable $X$, where $a$ and $k$ are constants. It is given that $${EX} = ${num(e)}$.`, table: { head: ["$x$", ...x.map((v) => `$${v}$`), "$a$"], rows: [[`$${Pr("X = x")}$`, ...p.map((v, j) => (j === i ? "$k$" : `$${num(v / 10)}$`))]] }, parts: [
      P("Find the value of $k$.", 1, ans.dec(p[i] / 10), "The probabilities add to $1$.", `$k = 1 - ${p.filter((_, j) => j !== i).map((v) => num(v / 10)).join(" - ")} = ${num(p[i] / 10)}$`),
      P("Find the value of $a$.", 3, ans.int(a), `$${x.map((v, j) => `${v} \\times ${num(p[j] / 10)}`).join(" + ")} + ${num(p[3] / 10)}a = ${num(e)}$`, `$${num(known)} + ${num(p[3] / 10)}a = ${num(e)}$`, `$${num(p[3] / 10)}a = ${num(r2(e - known))}$`, `$a = ${a}$`),
    ] };
  });
  L3("t4-vary-quadratic-probabilities", "reject-negative-root", "table", "4.7", ["find-k", "expected-value"], "Solve a quadratic to find the constant in a distribution", ({ rng }) => {
    const { a, b, u, v, cn, cd } = until(() => { const v = rng.int(2, 6), u = rng.int(1, v - 1), a = rng.int(1, 4), b = rng.int(1, 3), cd = v * v, cn = cd - a * u * u - b * u * v; return gcd(u, v) === 1 && cn > 0 && a * u * u !== b * u * v && { a, b, u, v, cn, cd }; });
    const x = rng.pick([[0, 1, 2], [1, 2, 3], [2, 3, 5], [0, 2, 5], [1, 2, 4], [1, 3, 4]]), en = x[0] * a * u * u + x[1] * b * u * v + x[2] * cn, s = a * u + b * v, A = coef(a, "k^{2}"), B = coef(b, "k"), g = gcd(gcd(a * cd, b * cd), cd - cn);
    return { params: { a, b, cn, cd, x }, stem: "The table shows the probability distribution of a discrete random variable $X$, where $k$ is a constant.", table: { head: ["$x$", ...x.map((t) => `$${t}$`)], rows: [[`$${Pr("X = x")}$`, `$${A}$`, `$${B}$`, `$${frac(cn, cd)}$`]] }, parts: [
      P("Find the value of $k$.", 4, ans.frac(u, v, { misconceptions: [{ value: -s / (a * v), text: `This solves the equation, but then $${Pr(`X = ${x[1]}`)}$ is negative.` }] }), "The probabilities add to $1$.", `$${A} + ${B} + ${frac(cn, cd)} = 1$`, `$${fmt.poly([(a * cd) / g, (b * cd) / g, -(cd - cn) / g], "k")} = 0$`, `$k = ${frac(u, v)}$ or $k = ${frac(-s, a * v)}$`, `A probability cannot be negative, so $${B} \\ge 0$ and $k = ${frac(u, v)}$.`),
      P(`Find $${EX}$.`, 2, ans.frac(en, cd), `The probabilities are $${frac(a * u * u, cd)}$, $${frac(b * u * v, cd)}$ and $${frac(cn, cd)}$.`, `$${EX} = ${x.map((t, i) => `${t} \\times ${frac([a * u * u, b * u * v, cn][i], cd)}`).join(" + ")} = ${frac(en, cd)}$`),
    ] };
  });
  L4("t4-vary-stop-when-you-win", "profit-from-early-stop", "words", "4.7", ["build-distribution", "expected-value", "fair-game"], "Find the expected profit from a game that stops at the first success", ({ rng }) => {
    const [act, hit] = rng.pick([["throws a ball at a target", "hits the target"], ["spins a wheel", "gets a star"], ["rolls a ball towards a gap", "gets the ball through the gap"], ["throws a ring at a post", "gets the ring on the post"]]);
    const { p, A, B, C, c, e, M } = until(() => { const p = rng.pick([0.15, 0.2, 0.25, 0.3, 0.35, 0.4]), A = rng.int(6, 15), B = rng.int(3, A - 2), C = rng.int(1, B - 1), e = A * p + B * p * (1 - p) + C * p * (1 - p) ** 2, c = Math.ceil(e) + rng.int(0, 1); return c - e > 0.3 && { p, A, B, C, c, e, M: rng.pick([80, 120, 150, 200, 250]) }; }), q = num(r2(1 - p)), pp = num(p);
    return { params: { p, A, B, C, c, M }, stem: `In a game, a player ${act} up to three times and stops after the first success. A success is when the player ${hit}. On each try the probability of a success is $${pp}$, independently of the other tries. The prize is $${A}$ euros for a success on the first try, $${B}$ euros on the second try and $${C}$ ${C === 1 ? "euro" : "euros"} on the third try. A player with no success receives nothing.`, parts: [
      P(`Find the probability that a player receives $${C}$ ${C === 1 ? "euro" : "euros"}.`, 2, ans.sf(p * (1 - p) ** 2), "The first two tries fail and the third one succeeds.", `$${q}^{2} \\times ${pp} = ${sf(p * (1 - p) ** 2)}$`),
      P("Find the expected prize for one player, in euros.", 3, ans.sf(e), `The probability of the prize of $${A}$ euros is $${pp}$, and the probability of the prize of $${B}$ euros is $${q} \\times ${pp} = ${num(r2(p * (1 - p)))}$.`, `$${A} \\times ${pp} + ${B} \\times ${num(r2(p * (1 - p)))} + ${C} \\times ${num(Number((p * (1 - p) ** 2).toFixed(6)))} = ${sf(e)}$`),
      P(`Each player pays $${c}$ euros to play. Find the expected total profit, in euros, for the organiser when $${M}$ people play once each.`, 2, ans.sf(M * (c - e)), `The expected profit from one player in euros is $${c} - ${sf(e, 5)} = ${sf(c - e, 4)}$.`, `$${M} \\times ${sf(c - e, 4)} = ${sf(M * (c - e))}$`),
    ] };
  });

  // ======== 4.8 ========
  L1("t4-vary-binomial-or-not", "choose-binomial-situation", "words", "4.8", ["identify"], "Recognise a situation that a binomial distribution can model", ({ rng }) => {
    const n = () => rng.int(5, 15), up = "The number of trials is not fixed.", dep = "Without replacement, the probability changes from one draw to the next.", many = "The variable must count successes in trials with two outcomes.";
    const yes = [(k) => `A fair die is rolled $${k}$ times. $X$ is the number of sixes.`, (k) => `A fair coin is thrown $${k}$ times. $X$ is the number of tails.`, (k) => `A card is drawn from a pack, noted and put back. This is done $${k}$ times. $X$ is the number of hearts.`, (k) => `A student guesses the answers to $${k}$ questions with four options each. $X$ is the number of correct answers.`];
    const A = [() => "A fair die is rolled until a six appears. $X$ is the number of rolls.", () => "A fair coin is thrown until it shows heads twice. $X$ is the number of throws.", () => "A player takes shots until the first miss. $X$ is the number of shots."], B = [(k) => `$${k}$ cards are drawn from a pack without replacement. $X$ is the number of hearts.`, (k) => `$${k}$ students are chosen from a class of $25$ for a team. $X$ is the number of girls chosen.`, () => "A bag has five red and seven blue counters. Four are drawn without replacement. $X$ is the number of red ones."], C = [(k) => `A fair die is rolled $${k}$ times. $X$ is the sum of the scores.`, (k) => `$${k}$ people are chosen at random. $X$ is their mean height.`, (k) => `A fair die is rolled $${k}$ times. $X$ is the highest score.`];
    const good = rng.pick(yes)(n()), sa = rng.pick(A)(n()), sb = rng.pick(B)(n()), sc = rng.pick(C)(n()), name = (t) => `"${t.split(". $X$")[0].split(". This")[0]}"`;
    return { params: {}, stem: "Four situations are described, each with a random variable $X$.", parts: [
      P("In which situation does $X$ have a binomial distribution?", 1, ans.choice(rng, O([1, 1, 1], good), [O([0, 1, 1], sa, up), O([1, 0, 1], sb, dep), O([1, 1, 0], sc, many)]), "A binomial variable counts the successes in a fixed number of independent trials, each with the same probability of success.", `${name(sa)}: the number of trials is not fixed.`, `${name(sb)}: there is no replacement, so the probability changes from one draw to the next.`, `${name(sc)}: $X$ does not count successes.`, `${name(good)}: all the conditions are met, so this is the binomial situation.`),
    ] };
  });
  L1("t4-vary-state-n-and-p", "parameters-from-words", "words", "4.8", ["identify"], "Write down n and p from a description", ({ rng }) => {
    const [stem, a, b] = rng.pick([[(q, n) => `A machine makes light bulbs, and $${q}\\%$ of them are faulty. The bulbs are faulty independently of each other. They are sold in boxes of $${n}$.`, "faulty bulbs in a box", "bulbs in a box that are not faulty"], [(q, n) => `In a large city, $${q}\\%$ of adults cycle to work. A random sample of $${n}$ adults is chosen.`, "adults in the sample who cycle to work", "adults in the sample who do not cycle to work"], [(q, n) => `A plant shop knows that $${q}\\%$ of a type of seed do not grow. A gardener plants $${n}$ of these seeds, and each seed grows or fails independently.`, "seeds that do not grow", "seeds that grow"], [(q, n) => `A website finds that $${q}\\%$ of its visitors buy something. The next $${n}$ visitors act independently.`, "these visitors who buy something", "these visitors who do not buy anything"]]);
    const q = rng.pick([2, 3, 4, 5, 6, 8, 12, 15, 18, 22]), n = rng.pick([8, 10, 12, 15, 20, 24, 25, 30, 40]), c = rng.bool(0.65), v = c ? (100 - q) / 100 : q / 100;
    return { params: { q, n, c }, stem: `${stem(q, n)} Let $X$ be the number of ${c ? b : a}. Then $X \\sim \\mathrm{B}(n,\\, p)$.`, parts: [
      P("Write down the value of $n$.", 1, ans.int(n), `$n$ is the number of trials: $n = ${n}$`),
      P("Write down the value of $p$.", 1, ans.dec(v, mis(v, [1 - v, `Read again what $X$ counts.`])), `$p$ is the probability of what $X$ counts.`, c ? `$p = 1 - ${num(q / 100)} = ${num(v)}$` : `$p = ${num(v)}$`),
    ] };
  });
  L1("t4-vary-cumulative-form", "words-to-calculator-form", "words", "4.8", ["cumulative-probability"], "Write a probability in the form that a calculator needs", ({ rng }) => {
    const [ctx, v] = rng.pick([["the number of goals when a player takes $20$ penalties", "goals"], ["the number of heads when a coin is thrown $20$ times", "heads"], ["the number of correct answers when a student guesses in a test with $20$ questions", "correct answers"], ["the number of late trains out of $20$ trains chosen at random", "late trains"], ["the number of prizes won with $20$ tickets", "prizes"]]), k = rng.int(3, 12), w = rng.pick([["at least", 1, k - 1], ["more than", 1, k], ["fewer than", 0, k - 1], ["at most", 0, k]]);
    const o = (c, j) => O([c, j], c ? `$1 - ${Pr(`X \\le ${j}`)}$` : `$${Pr(`X \\le ${j}`)}$`, c !== w[1] ? `Think about whether the event contains the large values or the small values of $X$.` : `Check whether the value $${k}$ itself belongs to the event.`);
    const yes = w[1] ? `$X \\ge ${w[2] + 1}$` : `$X \\le ${w[2]}$`;
    return { params: { word: w[0], k }, stem: `A binomial random variable $X$ is ${ctx}. A calculator gives values of $${Pr("X \\le x")}$.`, parts: [
      P(`Which expression is the probability of ${w[0]} $${k}$ ${v}?`, 1, ans.choice(rng, o(w[1], w[2]), [o(0, k - 1), o(0, k), o(1, k - 1), o(1, k)].filter((z) => z.value[0] !== w[1] || z.value[1] !== w[2])), `"${cap(w[0])} $${k}$" means ${yes}.`, w[1] ? `The opposite is $X \\le ${w[2]}$, so the probability is $1 - ${Pr(`X \\le ${w[2]}`)}$.` : `So the probability is $${Pr(`X \\le ${w[2]}`)}$.`),
    ] };
  });
  L2("t4-vary-binomial-by-hand", "exact-fraction", "words", "4.8", ["exact-probability", "cumulative-probability"], "Exact binomial probabilities without a calculator", ({ rng }) => {
    const { n, a, b, r } = until(() => { const b = rng.int(2, 5), a = rng.int(1, b - 1), n = b < 4 ? rng.int(3, 5) : 3, r = rng.int(2, n - 1); return gcd(a, b) === 1 && { n, a, b, r }; }), D = b ** n, q = b - a, c = nCr(n, r);
    const col = rng.pick(["red", "green", "yellow", "purple"]);
    return { params: { n, a, b, r }, stem: `Each time a spinner is spun, the probability that it stops on ${col} is $${frac(a, b)}$. The spinner is spun $${n}$ times. Let $X$ be the number of times that it stops on ${col}.`, parts: [
      P(`Find $${Pr(`X = ${r}`)}$.`, 2, ans.frac(c * a ** r * q ** (n - r), D, mis((c * a ** r * q ** (n - r)) / D, [(a ** r * q ** (n - r)) / D, `Multiply by the number of orders, $${c}$.`])), `$${Pr(`X = ${r}`)} = \\dbinom{${n}}{${r}}\\left(${frac(a, b)}\\right)^{${r}}\\left(${frac(q, b)}\\right)${n - r === 1 ? "" : `^{${n - r}}`}$`, `$= ${c} \\times \\dfrac{${a ** r}}{${b ** r}} \\times \\dfrac{${q ** (n - r)}}{${b ** (n - r)}} = ${red(c * a ** r * q ** (n - r), D)}$`),
      P(`Find $${Pr("X \\ge 1")}$.`, 2, ans.frac(D - q ** n, D), `$${Pr("X \\ge 1")} = 1 - ${Pr("X = 0")} = 1 - \\left(${frac(q, b)}\\right)^{${n}}$`, `$= 1 - \\dfrac{${q ** n}}{${D}} = \\dfrac{${D - q ** n}}{${D}}$`),
    ] };
  });
  L2c("t4-vary-boxes-of-items", "expected-number-of-boxes", "words", "4.8", ["cumulative-probability", "binomial-in-context"], "Use a binomial probability to find an expected number of boxes", ({ rng }) => {
    const [thing, bad, box] = rng.pick([["eggs", "cracked", "boxes"], ["pencils", "broken", "packets"], ["glasses", "chipped", "crates"], ["biscuits", "broken", "tins"]]), n = rng.pick([6, 10, 12, 15, 18, 20, 24]), p = rng.pick([0.02, 0.03, 0.04, 0.05, 0.06, 0.07]), k = rng.int(1, 2), M = rng.pick([150, 200, 250, 300, 400, 500]), v = cdfB(n, p, k), w = 1 - v;
    return { params: { n, p, k, M }, stem: `A company packs ${thing} in ${box} of $${n}$. The probability that any one of the ${thing} is ${bad} is $${num(p)}$, independently of the others. The company rejects any of the ${box} that contain more than $${k}$ ${bad} ${k === 1 ? { eggs: "egg", pencils: "pencil", glasses: "glass", biscuits: "biscuit" }[thing] : thing}.`, parts: [
      P(`Find the probability that one of the ${box}, chosen at random, is rejected.`, 2, ans.sf(w, 3, mis(w, [v, "That is the probability of not being rejected."])), `Let $X \\sim \\mathrm{B}(${n},\\, ${num(p)})$ be the number of ${bad} ${thing}.`, `$${Pr(`X > ${k}`)} = 1 - ${Pr(`X \\le ${k}`)} = ${sf(w)}$`),
      P(`The company packs $${M}$ ${box} in one day. Find the expected number that are rejected.`, 1, ans.sf(M * w), `$${M} \\times ${sf(w, 5)} = ${sf(M * w)}$`),
    ] };
  });
  L3("t4-vary-ratio-of-probabilities", "p-from-ratio", "equation", "4.8", ["find-n-or-p", "exact-probability", "mean-variance"], "Find p from the ratio of two binomial probabilities", ({ rng }) => {
    const { n, r, a, b, k } = until(() => { const n = rng.int(4, 9), r = rng.int(1, n - 2), b = rng.int(2, 6), a = rng.int(1, b - 1), k = ((n - r) * a) / ((r + 1) * (b - a)); return gcd(a, b) === 1 && Number.isInteger(k) && k < 9 && { n, r, a, b, k }; }), c1 = nCr(n, r), c2 = nCr(n, r + 1), g = gcd(c2, k * c1), A = c2 / g, B = (k * c1) / g;
    const pw = (s, e) => (e === 1 ? s : `${s}^{${e}}`);
    return { params: { n, r, k }, stem: `The random variable $X$ has the distribution $\\mathrm{B}(${n},\\, p)$, where $0 < p < 1$. It is given that $${Pr(`X = ${r + 1}`)} = ${k === 1 ? "" : k}${Pr(`X = ${r}`)}$.`, parts: [
      P("Find the value of $p$.", 4, ans.frac(a, b), `$${c2}${pw("p", r + 1)}${pw("(1 - p)", n - r - 1)} = ${k === 1 ? "" : k + " \\times "}${c1}${pw("p", r)}(1 - p)^{${n - r}}$`, `Since $0 < p < 1$, divide both sides by $${pw("p", r)}${pw("(1 - p)", n - r - 1)}$: $${c2}p = ${k * c1}(1 - p)$`, `$${coef(A, "p")} = ${B === 1 ? "1 - p" : `${B} - ${B}p`}$`, `$${A + B}p = ${B}$, so $p = ${frac(a, b)}$.`),
      P(`Find $${EX}$.`, 1, ans.frac(n * a, b), `$${EX} = np = ${n} \\times ${frac(a, b)} = ${frac(n * a, b)}$`),
      P("Find $\\mathrm{Var}(X)$.", 1, ans.frac(n * a * (b - a), b * b), `$\\mathrm{Var}(X) = np(1 - p) = ${frac(n * a, b)} \\times ${frac(b - a, b)} = ${frac(n * a * (b - a), b * b)}$`),
    ] };
  });
  L3("t4-vary-p-from-at-least-one", "p-from-complement", "words", "4.8", ["find-n-or-p", "exact-probability"], "Find p from the probability of at least one success", ({ rng }) => {
    const { n, q, d } = until(() => { const d = rng.int(2, 10), q = rng.int(1, d - 1), n = d > 5 ? 2 : d > 3 ? rng.int(2, 3) : rng.int(3, 4); return gcd(q, d) === 1 && !(d === 2 && n < 4) && { n, q, d }; }), D = d ** n, a = d - q;
    const [who, act, s] = rng.pick([["An archer", "shoots", "arrows"], ["A basketball player", "takes", "shots"], ["A student", "answers", "questions"], ["A footballer", "takes", "penalties"]]), suc = { arrows: "hits the target", shots: "scores", questions: "is correct", penalties: "is scored" }[s], one = { arrows: "arrow", shots: "shot", questions: "answer", penalties: "penalty" }[s];
    return { params: { n, num: D - q ** n, den: D }, stem: `${who} ${act} $${n}$ ${s}. Each ${one} ${suc === "scores" ? "is successful" : suc} with probability $p$, independently of the others. The probability that at least one ${one} ${suc === "scores" ? "is successful" : suc} is $${frac(D - q ** n, D)}$.`, parts: [
      P("Find the value of $p$.", 3, ans.frac(a, d, mis(a / d, [q / d, "That is the probability of a failure, $1 - p$."])), `The probability that none succeed is $(1 - p)^{${n}} = 1 - ${frac(D - q ** n, D)} = ${frac(q ** n, D)}$.`, `$1 - p = ${frac(q, d)}$, since $1 - p$ is positive.`, `$p = ${frac(a, d)}$`),
      P(`Find the probability that exactly one ${one} ${suc === "scores" ? "is successful" : suc}.`, 2, ans.frac(n * a * q ** (n - 1), D), `$${n} \\times ${frac(a, d)} \\times ${n === 2 ? frac(q, d) : `\\left(${frac(q, d)}\\right)^{${n - 1}}`}$`, `$= ${frac(n * a * q ** (n - 1), D)}$`),
      P(`Find the expected number of successes in $${n * d}$ ${s} of the same kind.`, 1, ans.int(n * a), `$${n * d} \\times ${frac(a, d)} = ${n * a}$`),
    ] };
  });
  L4("t4-vary-too-many-tickets", "largest-n-with-small-risk", "words", "4.8", ["cumulative-probability", "exact-probability", "find-n-or-p"], "Find how many tickets can be sold with a small risk", ({ rng }) => {
    const [stem, who, seat] = rng.pick([[(S) => `A small plane has $${S}$ seats.`, "passenger", "seat"], [(S) => `A restaurant has $${S}$ tables, and each booking is for one table.`, "customer", "table"], [(S) => `A hotel has $${S}$ rooms, and each booking is for one room.`, "guest", "room"], [(S) => `A boat trip has places for $${S}$ people.`, "visitor", "place"]]);
    const { S, p, n, best, risk } = until(() => { const S = rng.int(18, 48), p = rng.pick([0.82, 0.84, 0.86, 0.88, 0.9, 0.91, 0.92]), n = S + rng.int(3, 6), over = (m) => 1 - cdfB(m, p, S), risk = over(n); let best = S; while (over(best + 1) < 0.05) best++; return risk > 0.03 && risk < 0.6 && best > S + 1 && best !== n && over(best + 1) > 0.052 && over(best) < 0.049 && { S, p, n, best, risk }; });
    const a = 1 - cdfB(best, p, S), b = 1 - cdfB(best + 1, p, S);
    return { params: { S, p, n }, stem: `${stem(S)} Each ${who} who books arrives with probability $${num(p)}$, independently of the others. The company accepts more bookings than it has ${seat === "place" ? "places" : seat + "s"}.`, parts: [
      P(`The company accepts $${n}$ bookings. Find the probability that every ${seat} is used and no ${who} is turned away.`, 2, ans.sf(pmf(n, p, S)), `Let $X \\sim \\mathrm{B}(${n},\\, ${num(p)})$ be the number who arrive.`, `$${Pr(`X = ${S}`)} = ${sf(pmf(n, p, S))}$`),
      P(`For $${n}$ bookings, find the probability that at least one ${who} is turned away.`, 2, ans.sf(risk), `This happens when $X > ${S}$.`, `$${Pr(`X \\ge ${S + 1}`)} = 1 - ${Pr(`X \\le ${S}`)} = ${sf(risk)}$`),
      P(`Find the greatest number of bookings for which the probability that at least one ${who} is turned away is less than $0.05$.`, 3, ans.int(best), `Let $n$ be the number of bookings. Test values of $n$ in $1 - ${Pr(`X \\le ${S}`)}$, where $X \\sim \\mathrm{B}(n,\\, ${num(p)})$.`, `For $n = ${best}$ the probability is $${sf(a)}$, and for $n = ${best + 1}$ it is $${sf(b)}$.`, `The greatest number is $${best}$.`),
    ] };
  });

  // ======== 4.9 ========
  const NCTX = [["the mass, in grams, of an apple", 120, 200, 8, 20], ["the height, in centimetres, of an adult", 160, 180, 5, 10], ["the time, in minutes, of a train journey", 40, 90, 2, 8], ["the length, in millimetres, of a leaf", 50, 100, 4, 10], ["the volume, in millilitres, of juice in a bottle", 300, 520, 3, 8]];
  const nctx = (rng) => { const c = rng.pick(NCTX); return { t: c[0], mu: rng.int(c[1], c[2]), s: rng.int(c[3], c[4]) }; };
  L1("t4-vary-read-normal-notation", "sd-from-notation", "equation", "4.9", ["properties"], "Read the mean and standard deviation from the notation", ({ rng }) => {
    const { t, mu, s } = nctx(rng);
    return { params: { mu, v: s * s }, stem: `The random variable $X$ is ${t}. It is modelled by $X \\sim \\mathrm{N}(${mu},\\, ${s * s})$.`, parts: [
      P("Write down the mean of $X$.", 1, ans.int(mu), `The first number is the mean, so $\\mu = ${mu}$.`),
      P("Find the standard deviation of $X$.", 1, ans.int(s, mis(s, [s * s, "The second number in the notation is the variance, $\\sigma^{2}$."])), `The second number is the variance: $\\sigma^{2} = ${s * s}$`, `$\\sigma = \\sqrt{${s * s}} = ${s}$`),
    ] };
  });
  L1("t4-vary-parameters-from-band", "mean-and-sd-from-interval", "words", "4.9", ["properties", "central-interval"], "Work back from a central interval to the mean and standard deviation", ({ rng }) => {
    const { t, mu, s } = nctx(rng), [k, pc] = rng.pick([[1, 68], [2, 95], [3, 99.7]]);
    return { params: { a: mu - k * s, b: mu + k * s, pc }, stem: `A normal random variable $X$ is ${t}. Approximately $${pc}\\%$ of the values lie between $${mu - k * s}$ and $${mu + k * s}$, and this interval is symmetrical about the mean.`, parts: [
      P("Find the mean of $X$.", 1, ans.int(mu), "The mean is in the middle of the interval.", `$\\dfrac{${mu - k * s} + ${mu + k * s}}{2} = ${mu}$`),
      P("Find the standard deviation of $X$.", 1, ans.int(s, mis(s, [2 * k * s, "That is the width of the whole interval."], [k * s, `The interval goes $${k}$ standard deviations to each side.`])), `Approximately $${pc}\\%$ of values are within $${k}$ standard ${k === 1 ? "deviation" : "deviations"} of the mean.`, k === 1 ? `$\\sigma = ${mu + s} - ${mu} = ${s}$` : `$${k}\\sigma = ${mu + k * s} - ${mu} = ${k * s}$, so $\\sigma = ${s}$.`),
    ] };
  });
  L1("t4-vary-order-by-area", "extreme-probability", "words", "4.9", ["properties", "symmetry-probability"], "Compare normal probabilities by thinking about areas", ({ rng }) => {
    const { t, mu, s } = nctx(rng), big = rng.bool(), f = rng.sign(), d = s, e = 2 * s, I = Infinity;
    const T = (l, h) => O([l === -I ? null : l, h === I ? null : h], `$${Pr(l === -I ? `X < ${h}` : h === I ? `X > ${l}` : `${l} < X < ${h}`)}$`), side = (l, h) => (f > 0 ? T(mu + l, mu + h) : T(mu - h, mu - l));
    const most = side(-I, d), half = rng.bool() ? side(-I, 0) : side(0, I), mid = side(0, d), tail = rng.bool() ? side(e, I) : side(-I, -e), why = "Sketch the curve and shade each area. Compare how much of the curve each one covers.";
    const right = big ? most : tail, rest = [most, half, mid, tail].filter((o) => o !== right).map((o) => ({ ...o, why }));
    return { params: { mu, s, big }, stem: `The random variable $X$ is ${t}. It is modelled by $X \\sim \\mathrm{N}(${mu},\\, ${s}^{2})$.`, parts: [
      P(`Without calculating, decide which probability is the ${big ? "greatest" : "smallest"}.`, 1, ans.choice(rng, right, rest), `The curve is symmetrical about the mean $${mu}$, so half of the area lies on each side of it.`, big ? `${right.text} is the area of one whole half and part of the other half, so it is more than $0.5$ and is the greatest.` : `$${tail.value[0] === null ? tail.value[1] : tail.value[0]}$ is $2$ standard deviations ${tail.value[0] === null ? "below" : "above"} the mean, so ${tail.text} is approximately $2.5\\%$.`, ...(big ? [] : [`${mid.text} is approximately $34\\%$, because it goes from the mean to one standard deviation from it. Each of the other two is at least $50\\%$.`])),
    ] };
  });
  const bellGraph = (mu, s, shade) => ({ x: [mu - 4 * s, mu + 4 * s], y: [0, 0.48 / s], xStep: s, yStep: 1, yLabel: " ", functions: [{ fn: { type: "pwl", points: [...Array(161)].map((_, i) => { const x = mu - 4 * s + (i * s) / 20; return [x, pdf((x - mu) / s) / s]; }) } }], regions: [{ fn: 0, x: shade }], alt: "A normal curve with part of the area under it shaded" });
  L1("t4-vary-name-shaded-area", "probability-of-shaded-region", "graph", "4.9", ["properties", "normal-probability"], "Say which probability a shaded area shows", ({ rng }) => {
    const s = rng.pick([2, 3, 4, 5, 10]), mu = s * rng.int(6, 14), k = rng.pick([-2, -1, 1, 2]), a = mu + k * s, m = mu - k * s, lo = Math.min(a, mu), hi = Math.max(a, mu), kind = rng.pick(["left", "right", "mid"]);
    const all = { left: O([null, a], `$${Pr(`X < ${a}`)}$`), right: O([a, null], `$${Pr(`X > ${a}`)}$`), mid: O([lo, hi], `$${Pr(`${lo} < X < ${hi}`)}$`), mirror: O([null, m], `$${Pr(`X < ${m}`)}$`) }, why = { left: `This is the area to the left of $${a}$.`, right: `This is the area to the right of $${a}$.`, mid: `This is only the area between $${lo}$ and $${hi}$.`, mirror: `This area ends at $${m}$, on the other side of the mean.` };
    const sh = { left: [mu - 4 * s, a], right: [a, mu + 4 * s], mid: [lo, hi] }[kind];
    return { params: { mu, s }, graph: bellGraph(mu, s, sh), stem: `The graph shows the distribution of a normal random variable $X$ with mean $${mu}$. Part of the area under the curve is shaded.`, parts: [
      P("Which probability is represented by the shaded area?", 1, ans.choice(rng, all[kind], Object.keys(all).filter((x) => x !== kind).map((x) => ({ ...all[x], why: why[x] }))), kind === "mid" ? `The shaded area starts at $${lo}$ and ends at $${hi}$.` : `The shaded area is everything to the ${kind} of $${a}$.`, `It represents ${all[kind].text}.`),
    ] };
  });
  L2("t4-vary-between-two-tails", "middle-from-tails", "words", "4.9", ["symmetry-probability", "normal-probability", "properties"], "Combine two given tail probabilities of a normal distribution", ({ rng }) => {
    const { t, mu, s } = nctx(rng), { p, r, a, b, M } = until(() => { const p = rng.int(5, 40), r = rng.int(5, 40), a = Math.round(mu + s * inv(p / 100)), b = Math.round(mu - s * inv(r / 100)), M = rng.pick([50, 200, 300, 400, 500]); return Math.abs(p - r) > 7 && b - a > 2 && Math.abs(Math.abs(a - mu) - Math.abs(b - mu)) > 1 && Number.isInteger((M * (100 - p - r)) / 100) && { p, r, a, b, M }; });
    const near = r > p ? b : a, far = r > p ? a : b, w = 100 - p - r;
    return { params: { p: p / 100, r: r / 100, a, b, M }, stem: `A normal random variable $X$ is ${t}. It is given that $${Pr(`X < ${a}`)} = ${num(p / 100)}$ and $${Pr(`X > ${b}`)} = ${num(r / 100)}$.`, parts: [
      P(`Find $${Pr(`X < ${b}`)}$.`, 1, ans.dec((100 - r) / 100), `$1 - ${num(r / 100)} = ${num((100 - r) / 100)}$`),
      P(`Find $${Pr(`${a} < X < ${b}`)}$.`, 1, ans.dec(w / 100), "The total area under the curve is $1$.", `$1 - ${num(p / 100)} - ${num(r / 100)} = ${num(w / 100)}$`),
      P("Which statement about the mean of $X$ is correct?", 1, ans.choice(rng, O(near === a ? -1 : 1, `The mean is closer to $${near}$ than to $${far}$.`), [O(near === a ? 1 : -1, `The mean is closer to $${far}$ than to $${near}$.`, "The larger tail probability belongs to the value that is closer to the mean."), O(0, `The mean is exactly halfway between $${a}$ and $${b}$.`, "That is true only when the two tail probabilities are equal.")]), "The smaller the tail, the further its boundary is from the mean.", `The tail with probability $${num(Math.max(p, r) / 100)}$ is larger, so $${near}$ is closer to the mean.`),
      P(`Out of $${M}$ random values of $X$, find the expected number that lie between $${a}$ and $${b}$.`, 1, ans.int((M * w) / 100), `$${M} \\times ${num(w / 100)} = ${(M * w) / 100}$`),
    ] };
  });
  L4("t4-vary-grade-boundaries", "boundaries-then-binomial", "words", "4.9", ["inverse-normal", "normal-probability"], "Set boundaries from percentages, then use them for a group", ({ rng }) => {
    const [thing, best, group, top, next, least, lo, hi, sl, sh] = rng.pick([["scores in an examination", "highest", "scores", "given a distinction", "given a merit", (w) => `Find the lowest score that is ${w}.`, 52, 66, 9, 14], ["lifetimes, in hours, of batteries", "longest-lasting", "batteries", "given a gold label", "given a silver label", (w) => `Find the shortest lifetime, in hours, of a battery that is ${w}.`, 60, 90, 7, 12], ["masses, in grams, of pears", "heaviest", "pears", "labelled extra large", "labelled large", (w) => `Find the least mass, in grams, of a pear that is ${w}.`, 150, 190, 12, 22], ["lengths, in centimetres, of fish in a lake", "longest", "fish", "marked in red", "marked in blue", (w) => `Find the shortest length, in centimetres, of a fish that is ${w}.`, 28, 40, 4, 7]]);
    const mu = rng.int(lo, hi), s = rng.int(sl, sh), p = rng.pick([6, 8, 10, 12, 15]), r = rng.pick([18, 20, 22, 25, 30]), n = rng.int(4, 8), A = mu + s * inv(1 - p / 100), B = mu + s * inv(1 - (p + r) / 100), q = pmf(n, p / 100, 1);
    return { params: { mu, s, p, r, n }, stem: `The ${thing} are normally distributed with mean $${mu}$ and standard deviation $${s}$. The ${best} $${p}\\%$ of the ${group} are ${top}, and the next $${r}\\%$ are ${next}.`, parts: [
      P(least(top), 2, ans.sf(A), `The value $a$ satisfies $${Pr("X < a")} = ${num((100 - p) / 100)}$.`, `Using the inverse normal function on the GDC, $a = ${sf(A)}$.`),
      P(least(next), 2, ans.sf(B, 3, mis(B, [mu + s * inv(1 - r / 100), `The values above this one are the highest $${p}\\%$ together with the next $${r}\\%$.`])), `In total $${p + r}\\%$ of the values are above this boundary, so $${Pr("X < b")} = ${num((100 - p - r) / 100)}$.`, `$b = ${sf(B)}$`),
      P(`From a large number of ${group}, $${n}$ are chosen at random. Find the probability that exactly one of them is ${top}.`, 2, ans.sf(q), `The number that are ${top} has the distribution $\\mathrm{B}(${n},\\, ${num(p / 100)})$.`, `$${n} \\times ${num(p / 100)} \\times ${num((100 - p) / 100)}^{${n - 1}} = ${sf(q)}$`),
    ] };
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
