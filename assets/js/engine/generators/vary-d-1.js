/* More kinds of question for the AI SL statements 1.6 to 1.8, 2.5 and 2.6, which AA SL does not have.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-d-1.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, frac, signed, br, paren, poly, lin, factor, point, sf, dp, coef, expr, surd, piFrac, list } = fmt;
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (value, text, why) => ({ value, text, why });
  const M = (s) => `$${s}$`;
  const until = (make) => { for (let i = 0; i < 3000; i++) { const r = make(); if (r) return r; } throw new Error("no parameters found"); };
  // keeps an answer away from a rounding boundary at three significant figures
  const edge = (v) => { if (Math.abs(v) < 1e-9) return true; const s = Math.abs(v) / Math.pow(10, Math.floor(Math.log10(Math.abs(v))) - 2); return Math.abs(s - Math.floor(s) - 0.5) < 0.03; };
  const r9 = (x) => Number(x.toFixed(9)), C = true, N = false; // C: calculator; N: set to be done by hand
  // a choice from a set of options {key: O(...)}: the one called k is right, the others keep their reasons
  const pickOne = (rng, set, k) => ans.choice(rng, set[k], Object.keys(set).filter((x) => x !== k).map((x) => set[x]));
  const add = (type, unknown, representation, level, calc, code, skills, title, build, extra) =>
    E.registerAll({ home: "ai-sl", format: "value", calculator: () => calc }, [Object.assign({ type, unknown, representation, levels: [level], syllabus: [code], skills: skills.split(" ").map((s) => `AI-SL${code}.${s}`), title, build }, extra)]);

  // ======== 1.6 approximation ========
  add("t1-vary-ai-undo-rounding", "possible-exact-value", "words", 1, N, "1.6", "write-bounds round-to-accuracy", "Which exact value could have been rounded to this?", ({ rng }) => {
    const [u, acc, d] = rng.pick([[10, "to the nearest ten", 0], [1, "to the nearest whole number", 1], [0.1, "to one decimal place", 2], [0.01, "to two decimal places", 3]]), k = rng.int(12, 97);
    const what = rng.pick(["The mass of a parcel, in kilograms,", "The length of a cable, in metres,", "The time for a journey, in minutes,", "The volume of water in a tub, in litres,"]);
    const t = (f) => r9(u * (k + f)), r = t(0), good = t(rng.pick([0.4, -0.5, -0.4, 0.3, -0.3])), show = (x) => M(u < 1 ? dp(x, d) : u === 1 ? dp(x, 1) : num(x));
    return { params: { u, r }, stem: `${what} is recorded as $${u < 1 ? dp(r, d - 1) : num(r)}$, correct ${acc}.`, parts: [
      P("Which of these could be the exact value?", 1, ans.choice(rng, O(good, show(good)), [O(t(0.5), show(t(0.5)), "A value exactly halfway rounds up, so this gives the next value."), O(t(-0.6), show(t(-0.6)), "This rounds down to the value below."), O(t(0.9), show(t(0.9)), "Look at the next digit. This rounds up.")]), `The exact value $x$ satisfies $${num(t(-0.5))} \\le x < ${num(t(0.5))}$.`, `Only ${show(good)} is in this interval.`),
    ] };
  });
  add("t1-vary-ai-direct-percentage-error", "percentage-error-of-a-report", "words", 1, N, "1.6", "percentage-error", "Percentage error when the exact value is known", ({ rng }) => {
    const { v, a, e } = until(() => { const v = 10 * rng.int(4, 90), e = rng.int(2, 25), a = r9(v * (1 + (rng.sign() * e) / 100)); return Number.isInteger(a) && { v, a, e }; });
    const s = rng.pick([`A bridge is exactly $${v}$ metres long. A guidebook says that it is $${a}$ metres long.`, `There are exactly $${v}$ seats in a theatre. A visitor estimates that there are $${a}$ seats.`, `A parcel has a mass of exactly $${v}$ grams. A kitchen scale shows $${a}$ grams.`, `A jar holds exactly $${v}$ sweets. In a competition, one person guesses $${a}$ sweets.`]);
    const wrong = r9((100 * Math.abs(a - v)) / a);
    return { params: { v, a }, stem: s, parts: [
      P(`Find the percentage error in the value $${a}$.`, 2, ans.int(e, { misconceptions: Math.abs(wrong - e) > 0.01 ? [{ value: wrong, text: "Divide by the exact value, not by the approximate one." }] : [] }), `The error is $${Math.abs(a - v)}$, and the exact value is $${v}$.`, `$\\dfrac{${Math.abs(a - v)}}{${v}} \\times 100\\% = ${e}\\%$`),
    ] };
  });
  add("t1-vary-ai-sensible-result", "estimate-then-judge", "words", 1, N, "1.6", "round-to-accuracy whole-items-in-context", "Estimate, then choose the calculator result that makes sense", ({ rng }) => {
    const { d, x, est, val } = until(() => {
      const d = [rng.int(2, 9) * 10 ** rng.int(0, 2), rng.int(2, 9) * 10 ** rng.int(0, 2), rng.int(2, 9) * 10 ** rng.int(-1, 1)], est = r9((d[0] * d[1]) / d[2]);
      const x = d.map((v) => r9(v * (1 + (rng.sign() * rng.int(1, 4)) / 100))), val = (x[0] * x[1]) / x[2];
      return Number.isInteger(est) && est >= 10 && est <= 9000 && !edge(val) && { d: d.map(r9), x, est, val };
    });
    const from = rng.int(-3, 0), opts = [0, 1, 2, 3].map((i) => from + i).map((k) => O(k, M(sf(val * 10 ** k)), k < 0 ? "This is much smaller than your estimate." : "This is much larger than your estimate."));
    return { params: { x }, stem: `Four students use a calculator to work out $\\dfrac{${num(x[0])} \\times ${num(x[1])}}{${num(x[2])}}$. Only one of them enters it correctly.`, parts: [
      P("Round each number to one significant figure and use these values to estimate the result.", 1, ans.int(est), `$\\dfrac{${num(d[0])} \\times ${num(d[1])}}{${num(d[2])}} = ${num(est)}$`),
      P("The four results are given to three significant figures. Which one is correct?", 1, ans.choice(rng, opts.find((o) => o.value === 0), opts.filter((o) => o.value !== 0)), `The correct result must be close to the estimate $${num(est)}$, so it is $${sf(val)}$.`),
    ] };
  });
  add("t1-vary-ai-guaranteed-pieces", "number-that-can-be-guaranteed", "words", 2, C, "1.6", "bounds-of-calculation write-bounds whole-items-in-context", "How many pieces can be guaranteed from rounded lengths?", ({ rng }) => {
    const { L, p, n } = until(() => { const L = rng.int(18, 90), p = rng.int(12, 39) / 10, q = (L - 0.5) / (p + 0.05), n = Math.floor(q); return n !== Math.floor(L / p + 1e-9) && q - n > 0.03 && q - n < 0.97 && { L, p, n }; });
    const w = rng.pick([["A roll of cable", "pieces"], ["A roll of ribbon", "strips"], ["A coil of rope", "pieces"], ["A roll of fencing wire", "sections"]]);
    return { params: { L, p }, stem: `${w[0]} has a length of $${L}$ metres, correct to the nearest metre. It is cut into ${w[1]}. Each one has the same length, $${num(p)}$ metres correct to one decimal place.`, parts: [
      P(`Write down the upper bound of the length of one of the ${w[1]}, in metres.`, 1, ans.dec(r9(p + 0.05)), `$${num(p)} + 0.05 = ${num(r9(p + 0.05))}$`),
      P(`Find the greatest number of ${w[1]} that is certain to be possible.`, 3, ans.int(n, { misconceptions: [{ value: Math.floor(L / p + 1e-9), text: "This uses the rounded lengths. To be certain, use the shortest possible roll and the longest possible piece." }] }), "To be certain, take the least total length and the greatest length of each piece.", `$\\dfrac{${num(L - 0.5)}}{${num(r9(p + 0.05))}} = ${sf((L - 0.5) / (p + 0.05), 4)}$`, `Round down to a whole number: $${n}$`),
    ] };
  });
  add("t1-vary-ai-worst-rounding-error", "greatest-percentage-error", "words", 2, C, "1.6", "max-percentage-error write-bounds", "The greatest percentage error that rounding can cause", ({ rng }) => {
    const { u, m, v } = until(() => { const u = rng.pick([1, 5, 10, 0.1]), m = r9(u * rng.int(4, 60)), v = (50 * u) / (m - u / 2); return !edge(v) && v < 15 && { u, m, v }; });
    const [w, un] = rng.pick([["The mass of a sack", "kilograms"], ["The width of a doorway", "centimetres"], ["The time for a chemical reaction", "seconds"], ["The volume of a bottle", "millilitres"]]), lo = r9(m - u / 2), w0 = (50 * u) / m;
    return { params: { u, m }, stem: `${w} is given as $${num(m)}$ ${un}, correct to the nearest ${u === 1 ? un.replace(/s$/, "") : `$${num(u)}$ ${un}`}. The exact value is not known.`, parts: [
      P("Write down the lower bound of the exact value.", 1, ans.dec(lo), `$${num(m)} - ${num(u / 2)} = ${num(lo)}$`),
      P(`Find the greatest possible percentage error when $${num(m)}$ is used in place of the exact value.`, 3, ans.sf(v, 3, { misconceptions: v - w0 < 0.02 * v ? [] : [{ value: w0, text: "Divide by the exact value. The percentage error is greatest when the exact value is the lower bound." }] }), `The greatest error is $${num(u / 2)}$. The percentage error is greatest when the exact value is smallest, at $${num(lo)}$.`, `$\\dfrac{${num(u / 2)}}{${num(lo)}} \\times 100\\%$`, `$= ${sf(v)}\\%$`),
    ] };
  });
  add("t1-vary-ai-compare-estimates", "which-estimate-is-more-accurate", "words", 2, C, "1.6", "percentage-error", "Decide which of two estimates is more accurate", ({ rng }) => {
    const { v, a, w, b, e, f } = until(() => { const v = rng.int(31, 95), a = v + rng.sign() * rng.int(2, 6), w = rng.int(310, 990), b = w + rng.sign() * rng.int(8, 75), e = (100 * Math.abs(a - v)) / v, f = (100 * Math.abs(b - w)) / w; return Math.abs(e - f) > 0.8 && !edge(e) && !edge(f) && Math.abs(a - v) < Math.abs(b - w) && { v, a, w, b, e, f }; });
    const [p, q] = rng.pick([["the number of cars in a small car park", "the number of cars in a large car park"], ["the number of pages in a short story", "the number of pages in a long novel"], ["the height of a bush, in centimetres", "the height of a tree, in centimetres"]]);
    const set = { first: O("first", "The first estimate", "Compare the two percentage errors."), second: O("second", "The second estimate", "Compare the two percentage errors."), same: O("same", "They are equally accurate", "Work out both percentage errors.") };
    return { params: { v, a, w, b }, stem: `Two estimates are made. The first is $${a}$, for ${p}. The exact value is $${v}$. The second is $${b}$, for ${q}. The exact value is $${w}$.`, parts: [
      P("Find the percentage error of the first estimate.", 2, ans.sf(e), `$\\dfrac{${Math.abs(a - v)}}{${v}} \\times 100\\%$`, `$= ${sf(e)}\\%$`),
      P("Which estimate has the smaller percentage error?", 2, pickOne(rng, set, e < f ? "first" : "second"), `The percentage error of the second estimate is $\\dfrac{${Math.abs(b - w)}}{${w}} \\times 100\\% = ${sf(f)}\\%$.`, `Compare $${sf(e)}\\%$ with $${sf(f)}\\%$: the ${e < f ? "first" : "second"} is smaller.`),
    ] };
  });
  add("t1-vary-ai-certain-of-speeding", "least-speed-and-verdict", "words", 2, C, "1.6", "bounds-of-calculation write-bounds", "Can we be certain that the speed limit was broken?", ({ rng }) => {
    const sure = rng.bool(), { d, t, L, v } = until(() => { const d = 50 * rng.int(8, 40), t = rng.int(18, 90), L = rng.pick([50, 60, 80, 90, 100, 120]), v = (3.6 * d) / (t + 0.5), m = (3.6 * d) / t; return (sure ? v > L + 0.2 && v < L + 12 : v < L - 0.1 && m > L + 0.1) && !edge(v) && { d, t, L, v }; });
    const set = { yes: O("yes", "Yes, because even the least possible speed is above the limit", "Compare the least possible speed with the limit."), no: O("no", "No, because the least possible speed is below the limit", "Compare the least possible speed with the limit."), never: O("never", "No, because a rounded time can never prove anything", "The bounds of the time give definite bounds for the speed.") };
    return { params: { d, t, L }, stem: `A camera records a car over a distance of exactly $${num(d)}$ metres. The time taken is $${t}$ seconds, correct to the nearest second. The speed limit is $${L}\\text{ km h}^{-1}$.`, parts: [
      P("Write down the upper bound of the time, in seconds.", 1, ans.dec(t + 0.5), `$${t} + 0.5 = ${num(t + 0.5)}$`),
      P("Find the least possible average speed of the car, in $\\text{km h}^{-1}$.", 2, ans.sf(v), "The least speed comes from the greatest time.", `$\\dfrac{${num(d)}}{${num(t + 0.5)}} \\times 3.6 = ${sf(v)}$`),
      P("Is it certain that the average speed was above the limit?", 1, pickOne(rng, set, sure ? "yes" : "no"), `Compare the least possible speed, $${sf(v)}\\text{ km h}^{-1}$, with $${L}\\text{ km h}^{-1}$.`),
    ] };
  });
  add("t1-vary-ai-suitable-accuracy", "accuracy-justified-by-bounds", "words", 4, C, "1.6", "bounds-of-calculation write-bounds round-to-accuracy", "Use bounds to give a result to a suitable accuracy", ({ rng }) => {
    const { m, v, lo, hi, n } = until(() => { const m = rng.int(1200, 4800) / 10, v = rng.int(120, 480) / 10, lo = (m - 0.05) / (v + 0.05), hi = (m + 0.05) / (v - 0.05), R = (x, n) => Number(x.toPrecision(n)); const n = R(lo, 3) === R(hi, 3) ? 3 : R(lo, 2) === R(hi, 2) ? 2 : 1; return (hi - lo) / lo < 0.012 && n > 1 && !edge(lo) && !edge(hi) && sf(lo) !== sf(hi) && lo > 2 && lo < 25 && { m, v, lo, hi, n }; });
    const [s, u] = rng.pick([["A block of metal has a mass of", "density"], ["A small metal statue has a mass of", "density"], ["An old coin collection is melted into a bar with a mass of", "density"]]);
    return { params: { m, v }, stem: `${s} $${dp(m, 1)}$ grams and a volume of $${dp(v, 1)}\\text{ cm}^{3}$. Both values are correct to one decimal place. The ${u} is the mass divided by the volume.`, parts: [
      P("Find the lower bound of the density, in $\\text{g cm}^{-3}$.", 2, ans.sf(lo), "Use the least mass and the greatest volume.", `$\\dfrac{${dp(m - 0.05, 2)}}{${dp(v + 0.05, 2)}} = ${sf(lo, 5)}$, which is $${sf(lo)}$ to three significant figures.`),
      P("Find the upper bound of the density, in $\\text{g cm}^{-3}$.", 2, ans.sf(hi), "Use the greatest mass and the least volume.", `$\\dfrac{${dp(m + 0.05, 2)}}{${dp(v - 0.05, 2)}} = ${sf(hi, 5)}$, which is $${sf(hi)}$ to three significant figures.`),
      P("Both bounds give the same value when they are rounded to two significant figures. Write down this value of the density.", 1, ans.dec(Number(lo.toPrecision(2))), `$${sf(lo, 5)}$ and $${sf(hi, 5)}$ both round to $${sf(lo, 2)}$.`, "This is the most accurate value that the measurements can support in significant figures."),
    ] };
  }, { niceOk: true });

  // ======== 1.7 amortization and annuities ========
  add("t1-vary-ai-rate-from-statement", "interest-and-rate-from-balances", "table", 1, N, "1.7", "outstanding-balance find-rate-or-principal", "Work out the interest rate from one line of a loan statement", ({ rng }) => {
    const { b, r, i, p } = until(() => { const b = 200 * rng.int(10, 90), r = rng.pick([0.4, 0.5, 0.6, 0.75, 0.8, 1, 1.25, 1.5]), i = r9((b * r) / 100), p = i + 10 * rng.int(8, 40); return Number.isInteger(i) && { b, r, i, p }; });
    return { params: { b, p, c: b + i - p }, stem: "The table shows one month of a loan statement, in euros. Interest is added to the balance, and then the payment is taken off.", table: { head: ["Balance at the start", "Payment", "Balance at the end"], rows: [[M(num(b)), M(num(p)), M(num(b + i - p))]] }, parts: [
      P("Find the interest charged in this month, in euros.", 1, ans.int(i, { misconceptions: [{ value: p, text: "That is the payment. Part of the payment covers the interest." }] }), `The balance went down by $${num(b)} - ${paren(b + i - p)} = ${num(p - i)}$ euros.`, `The rest of the payment was interest: $${num(p)} - ${num(p - i)} = ${num(i)}$`),
      P("Find the interest rate for one month, as a percentage.", 1, ans.dec(r), `$\\dfrac{${num(i)}}{${num(b)}} \\times 100\\% = ${num(r)}\\%$`),
    ] };
  });
  add("t1-vary-ai-solver-entries", "number-and-rate-entries", "words", 1, N, "1.7", "number-of-payments find-payment", "Choose the entries for a finance solver", ({ rng }) => {
    const [per, adv, k] = rng.pick([["month", "monthly", 12], ["month", "monthly", 12], ["quarter", "quarterly", 4], ["half-year", "half-yearly", 2]]), y = rng.pick([3, 4, 5, 6, 7, 8, 10, 2.5, 3.5, 4.5, 7.5]), r = rng.pick([2.4, 3.6, 4.8, 5.4, 6, 7.2, 8.4]), pv = 500 * rng.int(8, 70);
    return { params: { k, y, r }, stem: `A loan of $${num(pv)}$ euros has a nominal annual interest rate of $${num(r)}\\%$, compounded ${adv}. It is repaid in equal payments at the end of each ${per} for $${num(y)}$ years. In a finance solver, $\\text{P/Y} = ${k}$ and $\\text{C/Y} = ${k}$.`, parts: [
      P("Write down the value of $\\text{N}$, the total number of payments.", 1, ans.int(k * y, { misconceptions: Number.isInteger(y) ? [{ value: y, text: "That is the number of years. Count the payments." }] : [] }), `$${k} \\times ${num(y)} = ${k * y}$`),
      P("Which value is entered for $\\text{I\\%}$?", 1, ans.choice(rng, O(r, M(num(r))), [O(r9(r / k), M(num(r9(r / k))), "The solver divides by the number of periods itself, because $\\text{C/Y}$ is set."), O(r9(r * k), M(num(r9(r * k))), "The rate is already an annual rate."), O(r9(r / 100), M(num(r9(r / 100))), "Enter the percentage itself, not its decimal form.")]), "Enter the nominal annual rate as a percentage.", `$\\text{I\\%} = ${num(r)}$`),
    ] };
  });
  add("t1-vary-ai-payment-large-enough", "does-the-debt-fall", "words", 1, N, "1.7", "outstanding-balance compare-interpret", "Is the monthly payment large enough?", ({ rng }) => {
    const { b, r, i } = until(() => { const b = 500 * rng.int(4, 40), r = rng.pick([0.5, 1, 1.5, 2, 0.8]), i = r9((b * r) / 100); return Number.isInteger(i) && i >= 20 && { b, r, i }; });
    const kind = rng.pick(["falls", "same", "grows"]), p = kind === "same" ? i : kind === "falls" ? i + rng.int(1, 4) * 5 : i - rng.int(1, 3) * 5, W = "Compare the payment with the interest.";
    return { params: { b, r, p }, stem: `A person owes $${num(b)}$ euros on a loan. Each month, interest of $${num(r)}\\%$ of the amount owed is added, and then a payment of $${num(p)}$ euros is made.`, parts: [
      P("Find the interest added in the first month, in euros.", 1, ans.int(i), `$${num(b)} \\times ${num(r9(r / 100))} = ${num(i)}$`),
      P("How does the amount owed after the first payment compare with the amount borrowed?", 1, pickOne(rng, { falls: O("falls", "It is less", W), same: O("same", "It is the same", W), grows: O("grows", "It is more", W) }, kind), `The interest adds $${num(i)}$ euros and the payment takes off $${num(p)}$ euros.`, kind === "same" ? "These are equal, so the debt never changes." : kind === "falls" ? "The payment is greater than the interest, so the debt goes down." : "The payment is less than the interest, so the debt goes up."),
    ] };
  });
  const pay = (i, n) => (Math.pow(1 + i, n) - 1) / i; // value of n end-of-period deposits of 1
  const solver = (o) => Object.entries(o).map(([k, v]) => `$\\text{${k.replace("I", "I\\%").replace("PMT", "PMT")}} = ${v}$`).join(", ");
  add("t1-vary-ai-deposit-for-target", "deposit-needed", "words", 2, C, "1.7", "find-payment total-interest", "Find the regular deposit that reaches a savings target", ({ rng }) => {
    const T = 500 * rng.int(8, 60), r = rng.int(18, 60) / 10, y = rng.int(3, 10), n = 12 * y, d = Number((T / pay(r / 1200, n)).toFixed(2)), g = rng.pick(["a car", "a deposit on a flat", "a year of study", "a boat", "a new roof"]);
    return { params: { T, r, n }, stem: `A family wants to have $${num(T)}$ euros in $${y}$ years to pay for ${g}. An equal amount is paid into an account at the end of each month. The account starts empty and pays a nominal annual interest rate of $${num(r)}\\%$, compounded monthly.`, parts: [
      P("Find the amount paid in each month, in euros, correct to two decimal places.", 2, ans.dp(d, 2), `Finance solver: ${solver({ N: n, I: num(r), PV: 0, FV: num(T), "P/Y": 12, "C/Y": 12 })}`, `Solving for the payment gives $${dp(d, 2)}$ euros.`),
      P(`Find the interest earned over the $${y}$ years, in euros, to three significant figures.`, 2, ans.sf(T - n * d), `Total paid in: $${n} \\times ${dp(d, 2)} = ${dp(n * d, 2)}$`, `Interest: $${num(T)} - ${dp(n * d, 2)} = ${dp(T - n * d, 2)}$, which is $${sf(T - n * d)}$ to three significant figures.`),
    ] };
  });
  add("t1-vary-ai-how-long-fund-lasts", "full-withdrawals-and-remainder", "words", 2, C, "1.7", "number-of-payments outstanding-balance", "How long will a fund pay a fixed amount?", ({ rng }) => {
    const { F, r, w, n, left } = until(() => { const F = 1000 * rng.int(20, 90), r = rng.int(20, 60) / 10, w = 50 * rng.int(8, 40), i = r / 1200; if (F * i > 0.6 * w) return null; let b = F, n = 0; while (b * (1 + i) >= w) { b = b * (1 + i) - w; n++; } return n > 24 && n < 200 && b > 0.06 * w && b * (1 + i) < 0.94 * w && !edge(b) && { F, r, w, n, left: b }; });
    const x = -Math.log(1 - (F * r) / 1200 / w) / Math.log(1 + r / 1200);
    return { params: { F, r, w }, stem: `A retired teacher has $${num(F)}$ euros in a fund. The fund earns a nominal annual interest rate of $${num(r)}\\%$, compounded monthly. The teacher takes out $${num(w)}$ euros at the end of every month.`, parts: [
      P(`Find the number of times that the full $${num(w)}$ euros can be taken out.`, 2, ans.int(n), `Finance solver: ${solver({ I: num(r), PV: "-" + num(F), PMT: num(w), FV: 0, "P/Y": 12, "C/Y": 12 })}`, `$\\text{N} = ${sf(x, 4)}$, so there are $${n}$ full withdrawals.`),
      P("Find the amount left in the fund immediately after the last full withdrawal, in euros, to three significant figures.", 2, ans.sf(left), `Set $\\text{N} = ${n}$ and solve for $\\text{FV}$.`, `$\\text{FV} = ${dp(left, 2)}$, which is $${sf(left)}$ to three significant figures.`),
    ] };
  });
  add("t1-vary-ai-clear-loan-faster", "larger-payment-and-saving", "words", 4, C, "1.7", "number-of-payments total-interest compare-interpret", "Pay more each month: the last payment and the money saved", ({ rng }) => {
    const { F, r, y, p, q, n, last } = until(() => { const F = 1000 * rng.int(8, 40), r = rng.int(30, 90) / 10, y = rng.int(4, 8), i = r / 1200, p = Number(((F * i) / (1 - (1 + i) ** (-12 * y))).toFixed(2)), q = 50 * Math.ceil((p * rng.int(115, 160)) / 5000); let b = F, n = 0; while (b * (1 + i) > q) { b = b * (1 + i) - q; n++; } const last = b * (1 + i); return last > 0.08 * q && last < 0.92 * q && n < 12 * y - 5 && !edge(12 * y * p - n * q - last) && { F, r, y, p, q, n, last }; });
    const save = 12 * y * p - n * q - last, s = rng.pick(["a van", "new kitchen equipment", "a tractor", "a set of solar panels"]);
    return { params: { F, r, y, q }, stem: `A loan of $${num(F)}$ euros pays for ${s}. The nominal annual interest rate is $${num(r)}\\%$, compounded monthly. The plan is to repay the loan in $${y}$ years with equal payments at the end of each month.`, parts: [
      P("Find the monthly payment in this plan, in euros, correct to two decimal places.", 2, ans.dp(p, 2), `Finance solver: ${solver({ N: 12 * y, I: num(r), PV: num(F), FV: 0, "P/Y": 12, "C/Y": 12 })}`, `The payment is $${dp(p, 2)}$ euros.`),
      P(`Instead, $${num(q)}$ euros is paid every month until one smaller, final payment clears the loan. Find the number of payments of $${num(q)}$ euros.`, 2, ans.int(n), `Set $\\text{PMT} = -${num(q)}$ and solve for $\\text{N}$.`, `$\\text{N}$ is between $${n}$ and $${n + 1}$, so there are $${n}$ full payments and one smaller payment.`),
      P("The final payment is made one month after the last full payment. Find how much less is paid in total than in the first plan, in euros, to three significant figures.", 3, ans.sf(save), `Set $\\text{N} = ${n}$ and $\\text{PMT} = -${num(q)}$, and solve for $\\text{FV}$: the balance is $${dp(last / (1 + r / 1200), 2)}$ euros.`, `Add one month of interest: $${dp(last / (1 + r / 1200), 2)} \\times \\left(1 + \\dfrac{${num(r / 100)}}{12}\\right) = ${dp(last, 2)}$`, `Total: $${n} \\times ${num(q)} + ${dp(last, 2)} = ${dp(n * q + last, 2)}$`, `Saving: $${12 * y} \\times ${dp(p, 2)} - ${dp(n * q + last, 2)} = ${dp(save, 2)}$, which is $${sf(save)}$ to three significant figures.`),
    ] };
  });

  // ======== 1.8 systems and polynomial equations ========
  add("t1-vary-ai-box-root-choice", "roots-that-fit-a-box", "words", 1, N, "1.8", "select-roots", "Choose between the roots of a box equation", ({ rng }) => {
    const { w, l, R, V } = until(() => { const w = rng.int(12, 24), l = rng.int(w + 2, 36), x = rng.int(1, 5), V = x * (w - 2 * x) * (l - 2 * x); if (2 * x >= w) return null; const s = (w + l) / 2 - x, D = s * s - V / x; if (D <= 0) return null; const R = [x, (s - Math.sqrt(D)) / 2, (s + Math.sqrt(D)) / 2]; return R[1] > 0 && Math.abs(x - R[1]) > 0.8 && 2 * R[1] < w - 1 && 2 * R[2] > w && { w, l, R: R.map((v) => Number(sf(v))), V }; });
    const hi = Math.max(R[0], R[1]), o = R.slice().sort((a, b) => a - b).map(num);
    return { params: { w, l, V }, stem: `Equal squares of side $x$ cm are cut from the corners of a sheet of card that measures $${w}$ cm by $${l}$ cm. The sides are folded up to make an open box of height $x$ cm. For a volume of $${num(V)}\\text{ cm}^{3}$, a calculator gives three roots: $x = ${o[0]}$, $x = ${o[1]}$ and $x = ${o[2]}$. Decimals are given to three significant figures.`, parts: [
      P("Write down the root that is impossible for this box.", 1, ans.dec(R[2]), `Two squares are cut from the side of length $${w}$ cm, so $2x < ${w}$ and $x < ${num(w / 2)}$.`, `$x = ${num(R[2])}$ is too large.`),
      P("The box must be as tall as possible. Write down the value of $x$.", 1, ans.dec(hi), `The height of the box is $x$ cm, so take the larger of the two possible roots: $${num(hi)}$`),
    ] };
  });
  add("t1-vary-ai-standard-form-entries", "coefficients-to-enter", "equation", 1, N, "1.8", "set-up-system solve-system", "Rearrange an equation before entering it in a solver", ({ rng }) => {
    const { a, b, c, k, f } = until(() => { const a = rng.int(2, 9), b = rng.nonzero(-9, 9), c = rng.nonzero(-20, 20), k = rng.nonzero(-9, 9), f = rng.int(0, 2); return c + k !== 0 && Math.abs(b) > 1 && { a, b, c, k, f }; });
    const eq = [`${lin(a, k)} = ${expr([[-b, "y"], [c + k, ""]])}`, `${lin(b, k, "y")} = ${expr([[-a, "x"], [c + k, ""]])}`, `${coef(a, "x")} = ${expr([[c, ""], [-b, "y"]])}`][f];
    return { params: { a, b, c, k, f }, stem: `A calculator solves systems of linear equations written as $px + qy = r$. One of the equations is $${eq}$. The value entered for $p$ is $${a}$.`, parts: [
      P("Write down the value entered for $q$.", 1, ans.int(b, { misconceptions: f === 1 ? [] : [{ value: -b, text: "The $y$ term changes sign when it moves to the other side." }] }), "Collect the $x$ and $y$ terms on the left and the constants on the right.", `$${expr([[a, "x"], [b, "y"]])} = ${num(c)}$, so $q = ${num(b)}$.`),
      P("Write down the value entered for $r$.", 1, ans.int(c), `The constant on the right is $r = ${num(c)}$.`),
    ] };
  });
  add("t1-vary-ai-block-dimensions", "build-and-solve-a-cubic", "words", 2, C, "1.8", "polynomial-equation select-roots", "Build a cubic from a volume and solve it", ({ rng }) => {
    const { a, b, V, x } = until(() => { const a = rng.int(1, 6), b = rng.int(a + 1, 12), V = 10 * rng.int(8, 150), f = (x) => x * (x + a) * (x + b) - V; let u = 0, v = 40; for (let i = 0; i < 80; i++) { const m = (u + v) / 2; if (f(m) > 0) v = m; else u = m; } return u > 1.5 && !edge(u) && Math.abs(u - Math.round(u)) > 0.03 && { a, b, V, x: u }; });
    const w = rng.pick(["A storage box", "A block of ice", "A fish tank", "A concrete block"]);
    return { params: { a, b, V }, stem: `${w} is a cuboid. Its height is $x$ cm. Its width is $${a}$ cm more than its height, and its length is $${b}$ cm more than its height. Its volume is $${num(V)}\\text{ cm}^{3}$. This gives the equation $x^{3} + cx^{2} + dx - ${num(V)} = 0$.`, parts: [
      P("Find the value of $c$.", 1, ans.int(a + b), `$x(x + ${a})(x + ${b}) = ${num(V)}$`, `$x^{3} + ${a + b}x^{2} + ${a * b}x = ${num(V)}$, so $c = ${a + b}$.`),
      P("Write down the value of $d$.", 1, ans.int(a * b), `From the same expansion, $d = ${a * b}$.`),
      P("Find the height of the cuboid, in centimetres.", 2, ans.sf(x), "Solve the cubic equation with technology.", `The only positive root is $x = ${sf(x)}$.`),
    ] };
  });
  add("t1-vary-ai-mixture", "amounts-in-a-mixture", "words", 2, C, "1.8", "set-up-system solve-system", "Set up and solve equations for a mixture", ({ rng }) => {
    const { p, q, T, m, x } = until(() => { const p = 5 * rng.int(1, 6), q = p + 5 * rng.int(3, 9), m = rng.int(p + 3, q - 3), T = 5 * rng.int(4, 24), x = (T * (q - m)) / (q - p); return Math.abs(x - T / 2) > 1 && !edge(x) && !edge(T - x) && { p, q, T, m, x }; });
    const [s, u, v] = rng.pick([["salt solution", "salt", "litres"], ["fruit drink", "juice", "litres"], ["cleaning liquid", "alcohol", "millilitres"]]), d = (k) => dp(k / 100, 2), R = r9((m * T) / 100);
    return { params: { p, q, T, m }, stem: `One ${s} is $${p}\\%$ ${u} and another is $${q}\\%$ ${u}. A technician mixes $x$ ${v} of the first with $y$ ${v} of the second to make $${T}$ ${v} that is $${m}\\%$ ${u}. One equation is $x + y = ${T}$.`, parts: [
      P(`Which is the other equation, for the amount of ${u}?`, 1, ans.choice(rng, O("ok", M(`${d(p)}x + ${d(q)}y = ${num(R)}`)), [O("noT", M(`${d(p)}x + ${d(q)}y = ${d(m)}`), `The right-hand side must be the amount of ${u} in the whole mixture.`), O("swap", M(`${d(q)}x + ${d(p)}y = ${num(R)}`), "The two strengths are matched with the wrong amounts."), O("pc", M(`${p}x + ${q}y = ${num(R)}`), "The left-hand side uses percentages but the right-hand side is an amount.")]), `The amount of ${u} in the mixture is $${d(m)} \\times ${T} = ${num(R)}$.`),
      P("Find the value of $x$.", 2, ans.sf(x), "Solve the two equations with technology.", `$x = ${sf(x)}$`),
      P("Write down the value of $y$.", 1, ans.sf(T - x), `$y = ${sf(T - x)}$`),
    ] };
  });
  add("t1-vary-ai-whole-number-root", "integer-root-in-context", "words", 2, N, "1.8", "polynomial-equation select-roots", "Solve a quadratic and keep the root that counts things", ({ rng }) => {
    const n = rng.int(7, 28), a = rng.int(2, 9), k = rng.int(0, 2), [s, f, eq, S, w, z, u] = [
      [`A theatre has $n$ rows of seats. Each row has $${a}$ more seats than the number of rows. There are $S$ seats in total.`, "rows", (S) => [1, a, -S], n * (n + a), "seats in each row", n + a, `n(n + ${a})`],
      [`In a chess club with $n$ players, every player plays one game against each of the other players. There are $S$ games in total.`, "players", (S) => [1, -1, -2 * S], (n * (n - 1)) / 2, "games that each player plays", n - 1, "\\dfrac{n(n - 1)}{2}"],
      [`A rectangular garden has $n$ rows of plants. Each row has $${a}$ fewer plants than twice the number of rows. There are $S$ plants in total.`, "rows", (S) => [2, -a, -S], n * (2 * n - a), "plants in each row", 2 * n - a, `n(2n - ${a})`]][k], c = eq(S), other = -c[1] / c[0] - n;
    return { params: { k, a, S }, stem: s.replace("$S$", `$${num(S)}$`), parts: [
      P("Find the value of $n$.", 2, ans.int(n), `$${u} = ${num(S)}$, so $${poly(c, "n")} = 0$.`, `The roots are $n = ${n}$ and $n = ${num(other)}$. The number of ${f} must be positive, so $n = ${n}$.`),
      P(`Find the number of ${w}.`, 1, ans.int(z), `$${[`${n} + ${a}`, `${n} - 1`, `2 \\times ${n} - ${a}`][k]} = ${z}$`),
    ] };
  });
  add("t1-vary-ai-cubic-from-roots", "coefficients-from-three-roots", "equation", 3, N, "1.8", "polynomial-equation solve-system", "Rebuild a cubic from its three roots", ({ rng }) => {
    const { r, k } = until(() => { const r = [rng.nonzero(-4, -1), rng.int(1, 3), rng.int(4, 6)], k = rng.int(-3, 8), s = r[0] + r[1] + r[2]; return s && !r.includes(k) && k && r[0] * (r[1] + r[2]) + r[1] * r[2] && { r, k }; });
    const b = -(r[0] + r[1] + r[2]), c = r[0] * r[1] + r[0] * r[2] + r[1] * r[2], d = -r[0] * r[1] * r[2], v = (k - r[0]) * (k - r[1]) * (k - r[2]);
    return { params: { r, k }, stem: `The equation $x^{3} + bx^{2} + cx + d = 0$ has exactly three roots: $x = ${num(r[0])}$, $x = ${r[1]}$ and $x = ${r[2]}$. Let $f(x) = x^{3} + bx^{2} + cx + d$.`, parts: [
      P("Find the value of $d$.", 2, ans.int(d), `$f(x) = ${factor(r[0])}${factor(r[1])}${factor(r[2])}$`, `$d = f(0) = ${paren(-r[0])} \\times ${paren(-r[1])} \\times ${paren(-r[2])} = ${num(d)}$`),
      P("Find the value of $b$.", 2, ans.int(b), `$${factor(r[1])}${factor(r[2])} = ${poly([1, -r[1] - r[2], r[1] * r[2]])}$`, `Multiply by $${factor(r[0])}$. The $x^{2}$ terms are $${expr([[-r[1] - r[2], "x^{2}"], [-r[0], "x^{2}"]])}$, so $b = ${num(b)}$.`),
      P("Find the value of $c$.", 1, ans.int(c), `The $x$ terms are $${expr([[r[1] * r[2], "x"], [r[0] * (r[1] + r[2]), "x"]])}$, so $c = ${num(c)}$.`),
      P(`Find the value of $f(${num(k)})$.`, 1, ans.int(v), `$${r.map((x) => `(${num(k)} ${signed(-x)})`).join("")} = ${num(v)}$`),
    ] };
  });
  add("t1-vary-ai-break-even-range", "whole-number-range-for-profit", "words", 4, C, "1.8", "polynomial-equation select-roots", "Find how many items give a profit", ({ rng }) => {
    const root = (f, a, b) => { for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } return (a + b) / 2; };
    const { a, b, F, p, lo, hi } = until(() => { const a = rng.int(2, 9) / 1000, b = rng.int(4, 20), F = 50 * rng.int(4, 20), p = b + rng.int(10, 40), f = (x) => (p - b) * x - a * x ** 3 - F, top = Math.sqrt((p - b) / 3 / a); if (f(top) < 0.1 * F) return null; const lo = root(f, 0, top), hi = root(f, top, 3 * top); const g = (x) => Math.abs(x - Math.round(x)) > 0.06; return g(lo) && g(hi) && !edge(lo) && !edge(hi) && lo > 5 && hi < 200 && { a, b, F, p, lo, hi }; });
    const s = rng.pick(["lamps", "rucksacks", "garden chairs", "clocks"]), n = Math.floor(hi) - Math.ceil(lo) + 1;
    return { params: { a, b, F, p }, stem: `A workshop makes $x$ ${s} in a week. The weekly cost, in euros, is modelled by $C = ${num(a)}x^{3} + ${b}x + ${F}$. All of the ${s} are sold for $${p}$ euros each.`, parts: [
      P("Find the smaller value of $x$ for which the cost is equal to the income from sales.", 3, ans.sf(lo), `$${num(a)}x^{3} + ${b}x + ${F} = ${p}x$`, `$${num(a)}x^{3} - ${p - b}x + ${F} = 0$`, `The positive roots are $x = ${sf(lo)}$ and $x = ${sf(hi)}$. The smaller is $${sf(lo)}$.`),
      P(`Find the greatest number of ${s} that can be made in a week without a loss.`, 1, ans.int(Math.floor(hi)), `Use the other positive root, $x = ${sf(hi)}$, and round down: $${Math.floor(hi)}$`),
      P("Find how many different whole-number values of $x$ give a profit.", 2, ans.int(n), `There is a profit from $x = ${Math.ceil(lo)}$ to $x = ${Math.floor(hi)}$.`, `$${Math.floor(hi)} - ${Math.ceil(lo)} + 1 = ${n}$`),
    ] };
  }, { niceOk: true });

  // ======== 2.5 models ========
  add("fn-vary-ai-start-and-limit", "initial-and-long-term-values", "words", 1, N, "2.5", "exponential-model horizontal-asymptote", "Read the start and the long-term value of an exponential model", ({ rng }) => {
    const c = rng.int(14, 27), up = rng.bool(0.4), k = up ? -c - rng.int(2, 18) : rng.int(30, 75), a = rng.pick([1.05, 1.08, 1.1, 1.2, 1.25, 1.3]);
    const s = up ? rng.pick(["A cold drink is taken out of a freezer", "Some food is taken out of a freezer"]) : rng.pick(["A cup of tea is left to cool", "A hot pan is left in a kitchen", "A metal bar is taken out of an oven"]);
    return { params: { k, a, c }, stem: `${s}. After $t$ minutes its temperature is $T$ degrees Celsius, where $T = ${c} ${signed(k)} \\times ${num(a)}^{-t}$.`, parts: [
      P("Find the temperature at the start, in degrees Celsius.", 1, ans.int(c + k, { misconceptions: [{ value: k, text: "At the start $t = 0$, and the constant term is still there." }] }), `At $t = 0$, $${num(a)}^{0} = 1$.`, `$T = ${c} ${signed(k)} = ${num(c + k)}$`),
      P("Write down the value that $T$ approaches after a long time.", 1, ans.int(c), `As $t$ increases, $${num(a)}^{-t}$ approaches $0$, so $T$ approaches $${c}$.`),
    ] };
  });
  add("fn-vary-ai-parabola-symmetry", "time-of-greatest-height", "words", 1, N, "2.5", "quadratic-model", "Use the symmetry of a quadratic model", ({ rng }) => {
    const p = rng.int(1, 14) / 2, q = p + rng.int(2, 12) / 2, s = rng.pick(["A ball is thrown into the air", "A toy rocket is launched", "A water balloon is fired upwards", "A small stone is thrown upwards"]);
    return { params: { p, q }, stem: `${s} from ground level at time $t = 0$ seconds and later lands on the ground. Its height is a quadratic function of $t$. It is at the same height at $t = ${num(p)}$ and at $t = ${num(q)}$.`, parts: [
      P("Find the value of $t$ when it is at its greatest height.", 1, ans.dec((p + q) / 2), "The graph is symmetrical about a vertical line through its highest point.", `$t = \\dfrac{${num(p)} + ${num(q)}}{2} = ${num((p + q) / 2)}$`),
      P("Find the value of $t$ when it lands.", 1, ans.dec(p + q), "The time from the highest point to the landing is equal to the time from the launch to the highest point.", `$t = 2 \\times ${num((p + q) / 2)} = ${num(p + q)}$`),
    ] };
  });

  // ======== 2.6 modelling ========
  add("fn-vary-ai-model-stops", "greatest-sensible-input", "words", 1, N, "2.6", "domain limitations", "Find where a linear model stops making sense", ({ rng }) => {
    const r = rng.pick([2, 3, 4, 5, 6, 8, 12, 15]), T = rng.int(6, 40), S = r * T;
    const s = rng.pick([`Water leaks out of a tank. After $t$ hours, the volume left is modelled by $V = ${S} - ${r}t$ litres.`, `A runner crosses a field. After $t$ seconds, the distance still to run is modelled by $D = ${S} - ${r}t$ metres.`, `A shop sells tickets for a show. After $t$ minutes, the number of tickets left is modelled by $N = ${S} - ${r}t$.`, `A lift goes down to the ground. After $t$ seconds, its height is modelled by $h = ${S} - ${r}t$ metres.`]);
    return { params: { S, r }, stem: s, parts: [
      P("Find the greatest value of $t$ for which this model makes sense.", 2, ans.int(T, { misconceptions: [{ value: S, text: "That is the starting value. Find when the model reaches zero." }] }), "The quantity cannot be negative, so the model stops when it reaches zero.", `$${S} - ${r}t = 0$, so $t = ${T}$.`),
    ] };
  });
  add("fn-vary-ai-match-family", "family-from-description", "words", 1, N, "2.6", "choose-model", "Match a situation with a type of model", ({ rng }) => {
    const k = rng.pick(["add", "times", "wave", "arch"]), n = rng.int(3, 18), set = { add: O("add", "Linear", "A linear model changes by the same amount in each equal step."), times: O("times", "Exponential", "An exponential model is multiplied by the same number in each equal step."), wave: O("wave", "Sinusoidal", "A sinusoidal model repeats the same pattern again and again."), arch: O("arch", "Quadratic", "A quadratic model has one turning point and does not repeat.") };
    const text = { add: [`The charge for hiring a bicycle goes up by $${n}$ euros for each extra day.`, `The level of water in a well falls by $${n}$ centimetres every week.`, `A plant grows $${n}$ millimetres taller every day.`], times: [`The value of a machine falls by $${n}\\%$ every year.`, `The number of people who have seen a video grows by $${n}\\%$ every hour.`, `The mass of a drug in the blood falls by $${n}\\%$ every hour.`], wave: [`A seat on a big wheel goes up and down, taking $${n}$ minutes for each full turn.`, `The depth of water in a harbour rises and falls, and the pattern repeats every $${n}$ hours.`, `A weight on a spring moves up and down, and each full movement takes $${n}$ seconds.`], arch: [`A football is kicked. It rises to a height of $${n}$ metres and then falls to the ground.`, `Water from a fountain rises $${n}$ metres and comes down again in a smooth curve.`, `The profit rises to a maximum when the price is $${n}$ euros and then falls.`] }[k];
    return { params: { k, n }, stem: rng.pick(text), parts: [P("Which type of model is the most suitable?", 1, pickOne(rng, set, k), { add: "The change is the same amount in each step, so the model is linear.", times: "The change is the same percentage in each step, so the model is exponential.", wave: "The pattern repeats regularly, so the model is sinusoidal.", arch: "There is one highest point and no repeat, so the model is quadratic." }[k])] };
  });
  add("fn-vary-ai-vertex-model", "constant-from-vertex-and-start", "words", 2, N, "2.6", "find-parameters test-model", "Fit a quadratic model from its highest point and starting point", ({ rng }) => {
    const { s, a, h, k, y0, x } = until(() => { const s = rng.pick(["A jet of water leaves a hose", "A basketball leaves a player's hand", "A ball leaves a throwing machine"]), ball = s.includes("basket"), a = rng.pick(ball ? [-0.1, -0.2, -0.25, -0.15, -0.3] : [-0.1, -0.2, -0.25, -0.5, -0.05, -0.4]), h = rng.int(3, 12), y0 = ball ? rng.int(18, 25) / 10 : rng.int(3, 5) / 2, k = r9(y0 - a * h * h), x = rng.int(2, 2 * h - 1); return Math.abs(k * 10 - Math.round(k * 10)) < 1e-9 && k < 16 && (!ball || (k >= 4 && k <= 6)) && x !== h && r9(a * (x - h) ** 2 + k) > 0.2 && { s, a, h, k, y0, x }; });
    const y = r9(a * (x - h) ** 2 + k);
    return { params: { h, k, y0, x }, stem: `${s} at a height of $${num(y0)}$ metres. It reaches its greatest height, $${num(k)}$ metres, at a horizontal distance of $${h}$ metres. At a horizontal distance of $x$ metres its height is modelled by $y = a(x - ${h})^{2} + ${num(k)}$.`, parts: [
      P("Find the value of $a$.", 2, ans.dec(a), `At $x = 0$, $y = ${num(y0)}$, so $${h * h}a + ${num(k)} = ${num(y0)}$.`, `$a = \\dfrac{${num(r9(y0 - k))}}{${h * h}} = ${num(a)}$`),
      P(`Find the height that the model gives at a horizontal distance of $${x}$ metres.`, 2, ans.dec(y), `$y = ${num(a)}(${x} - ${h})^{2} + ${num(k)}$`, `$y = ${num(a)} \\times ${(x - h) ** 2} + ${num(k)} = ${num(y)}$`),
    ] };
  });
  add("fn-vary-ai-change-time-unit", "base-for-a-new-time-unit", "words", 2, C, "2.6", "find-parameters predict-reliability", "Rewrite an exponential model for a different unit of time", ({ rng }) => {
    const [u, v, n] = rng.pick([["days", "week", 7], ["months", "year", 12], ["hours", "day", 24], ["minutes", "hour", 60]]), { b, g } = until(() => { const b = 1 + rng.sign() * rng.int(1, n > 12 ? 4 : 9) / (n > 20 ? 200 : 100), g = b ** n, p = 100 * Math.abs(g - 1); return !edge(g) && !edge(p) && p > 5 && g < 9 && { b: r9(b), g }; }), up = b > 1, A = 10 * rng.int(12, 90);
    const s = up ? rng.pick(["The number of members of an online club", "The number of users of an app"]) : rng.pick(["The number of fish in a polluted lake", "The number of visitors to an old website"]);
    return { params: { b, n }, stem: `${s} is modelled by $N = ${A} \\times ${num(b)}^{t}$, where $t$ is the time in ${u}. The model is rewritten as $N = ${A} \\times k^{w}$, where $w$ is the time in ${v}s. There are $${n}$ ${u} in a ${v}.`, parts: [
      P("Find the value of $k$.", 2, ans.sf(g), `After $w$ ${v}s, $t = ${n}w$, so $${num(b)}^{t} = \\left(${num(b)}^{${n}}\\right)^{w}$.`, `$k = ${num(b)}^{${n}} = ${sf(g)}$`),
      P(`Find the percentage by which $N$ ${up ? "increases" : "decreases"} in each ${v}.`, 2, ans.sf(100 * Math.abs(g - 1)), `$N$ is multiplied by $${sf(g, 5)}$ in each ${v}.`, `$${up ? `(${sf(g, 5)} - 1)` : `(1 - ${sf(g, 5)})`} \\times 100\\% = ${sf(100 * Math.abs(g - 1))}\\%$`),
    ] };
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
