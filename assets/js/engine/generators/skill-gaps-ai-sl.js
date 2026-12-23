/* AI SL skills that had no generated practice below Challenge (skill coverage audit, December 2026).
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/skill-gaps-ai-sl.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, sf, dp, pct, list, unit } = fmt;
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (value, text, why) => ({ value, text, why });
  const reg = (def) => E.registerAll({ home: "ai-sl", format: "value", calculator: (level) => level !== 3 }, [def])[0];
  const M = (s) => `$${s}$`;
  // true when a value sits too close to a 3 s.f. rounding boundary
  const edge = (v) => { if (Math.abs(v) < 1e-9) return true; const s = Math.abs(v) / Math.pow(10, Math.floor(Math.log10(Math.abs(v))) - 2); return Math.abs(s - Math.floor(s) - 0.5) < 0.03; };
  const r2 = (x) => Math.round(x * 100) / 100, halfCent = (x) => Math.abs((x * 100) % 1 - 0.5) < 0.02;
  const pmt = (pv, i, n) => (pv * i) / (1 - Math.pow(1 + i, -n)), worth = (pay, i, n) => (pay * (1 - Math.pow(1 + i, -n))) / i;
  const rateOf = (pv, pay, n) => { let l = 1e-7, h = 0.05; for (let k = 0; k < 200; k++) { const x = (l + h) / 2; if (pmt(pv, x, n) < pay) l = x; else h = x; } return 1200 * ((l + h) / 2); };
  const solver = (o) => `Finance solver: ${Object.entries(o).map(([k, v]) => `$${k === "I" ? "\\text{I\\%}" : `\\text{${k}}`} = ${v}$`).join(", ")}, with $12$ payments and $12$ compounding periods each year.`;

  // ---- 1.7 rate or principal ----
  const GOODS = [["a motorbike", 4, 12, [2, 3, 4]], ["a car", 9, 30, [3, 4, 5]], ["a camper van", 25, 60, [5, 6, 8]], ["a kitchen", 6, 20, [2, 3, 5]]];
  reg({ type: "t1-gap-finance-solver", unknown: "rate-from-payments", representation: "words", levels: [2], syllabus: ["1.7"],
    skills: ["AI-SL1.7.find-rate-or-principal", "AI-SL1.7.total-interest"], title: "Find the interest rate from the monthly payment",
    build({ rng }) {
      let g, pv, n, pay, rate; do { g = rng.pick(GOODS); pv = 500 * rng.int(2 * g[1], 2 * g[2]); n = 12 * rng.pick(g[3]); pay = Math.round(pmt(pv, rng.int(30, 95) / 12000, n)); rate = rateOf(pv, pay, n); } while (edge(rate) || rate < 2.5);
      return { params: { pv, n, pay }, stem: `A shop offers a loan of $${num(pv)}$ euros for ${g[0]}. The loan is repaid in $${n}$ equal monthly payments of $${num(pay)}$ euros, at the end of each month.`,
        parts: [
          P("Find the total interest paid, in euros.", 1, ans.int(pay * n - pv), `$${n} \\times ${num(pay)} - ${num(pv)} = ${num(pay * n - pv)}$`),
          P("Find the nominal annual interest rate, compounded monthly, as a percentage.", 3, ans.sf(rate), solver({ N: n, PV: num(pv), PMT: num(-pay), FV: 0 }), `Solving for $\\text{I\\%}$ gives $${sf(rate)}$, so the rate is $${sf(rate)}\\%$.`),
        ] };
    } });
  reg({ type: "t1-gap-finance-solver", unknown: "largest-loan-and-rate", representation: "words", levels: [4], syllabus: ["1.7"],
    skills: ["AI-SL1.7.find-rate-or-principal", "AI-SL1.7.total-interest", "AI-SL1.7.compare-interpret"], title: "Find the largest affordable loan and a rival rate",
    build({ rng }) {
      let pay, rate, n, pv, n2, pay2, rate2;
      do { pay = 25 * rng.int(12, 60); rate = rng.int(24, 79) / 10; n = 12 * rng.int(4, 12); pv = worth(pay, rate / 1200, n); n2 = n + 12 * rng.int(1, 4); pay2 = Math.round(pmt(r2(pv), (rate + rng.pick([-0.6, -0.4, 0.4, 0.7])) / 1200, n2)); rate2 = rateOf(r2(pv), pay2, n2); } while (halfCent(pv) || edge(rate2) || pay2 >= pay || Math.abs(rate2 - rate) < 0.1 || rate2 < 1.5);
      const loan = r2(pv), interest = r2(pay * n - loan), low = rate2 < rate;
      return { params: { pay, rate, n, n2, pay2 }, stem: `Amara can afford to repay $${num(pay)}$ euros at the end of each month for $${n / 12}$ years. Bank A lends at a nominal annual rate of $${pct(rate)}$, compounded monthly.`,
        parts: [
          P("Find the largest amount Amara can borrow from Bank A, in euros, correct to two decimal places.", 2, ans.dp(loan, 2), solver({ N: n, I: num(rate), PMT: num(-pay), FV: 0 }), `Solving for $\\text{PV}$ gives $${dp(loan, 2)}$.`),
          P("Find the total interest on this loan, in euros.", 1, ans.dp(interest, 2), `$${n} \\times ${num(pay)} - ${dp(loan, 2)} = ${dp(interest, 2)}$`),
          P(`Bank B lends the same amount for $${n2 / 12}$ years, with monthly payments of $${num(pay2)}$ euros. Find the nominal annual rate at Bank B, compounded monthly, as a percentage.`, 3, ans.sf(rate2), solver({ N: n2, PV: dp(loan, 2), PMT: num(-pay2), FV: 0 }), `Solving for $\\text{I\\%}$ gives $${sf(rate2)}$.`),
          P("Which bank charges the lower annual rate?", 1, ans.choice(rng, low ? O("B", "Bank B") : O("A", "Bank A"), [low ? O("A", "Bank A", "Compare the two annual rates, not the total interest.") : O("B", "Bank B", "A lower monthly payment can come from a longer loan, not a lower rate."), O("same", "The rates are the same.", "Compare the unrounded rate for Bank B with the rate for Bank A.")]), `Compare $${pct(rate)}$ with $${sf(rate2)}\\%$.`),
        ] };
    } });

  // ---- 1.6 rounding and percentage error at exam level ----
  reg({ type: "t1-gap-rounding-error", unknown: "effect-of-rounding-inputs", representation: "words", levels: [4], syllabus: ["1.6", "3.1"],
    skills: ["AI-SL1.6.round-to-accuracy", "AI-SL1.6.percentage-error", "SL3.1.volume-solids"], title: "Effect of rounding the measurements of a tank",
    build({ rng }) {
      let r, h, V, R, H, W, e; const one = (x) => Number(x.toPrecision(1));
      do { r = rng.int(112, 890) / 100; h = rng.int(112, 890) / 100; R = one(r); H = one(h); V = Math.PI * r * r * h; W = Math.PI * R * R * H; e = (Math.abs(W - V) / V) * 100; } while (R === r || H === h || edge(V) || edge(W) || edge(e) || e < 2 || e > 45);
      return { params: { r, h }, stem: `A cylindrical water tank has radius $${unit(r, "m")}$ and height $${unit(h, "m")}$.`,
        parts: [
          P("Find the volume of the tank, in cubic metres.", 2, ans.sf(V), `$\\pi(${num(r)})^{2}(${num(h)}) = ${sf(V)}$`),
          P("Round the radius and the height to one significant figure, and use these values to estimate the volume, in cubic metres.", 2, ans.sf(W), `The rounded values are $${R}$ and $${H}$.`, `$\\pi(${R})^{2}(${H}) = ${sf(W)}$`),
          P("Find the percentage error in the estimate, compared with the volume in part (a).", 2, ans.sf(e), "Use the unrounded volumes: divide the size of the difference by the exact value.", `$\\left\\lvert \\dfrac{${sf(W, 5)} - ${sf(V, 5)}}{${sf(V, 5)}} \\right\\rvert \\times 100\\% = ${sf(e)}\\%$`),
        ] };
    } });

  // ---- 2.5 variation at exam level ----
  const VARY = [["The light intensity, $I$, measured in lux, at a distance of $d$ metres from a lamp", "I", "d", -2, "metres", "intensity", (r) => r.int(35, 480)], ["The mass, $m$, in grams, of a metal ball with radius $r$ centimetres", "m", "r", 3, "centimetres", "mass", (r, x) => Math.round((r.int(27, 110) / 10) * (4 / 3) * Math.PI * x ** 3)], ["The wind force, $F$, in newtons, on a sail when the wind speed is $v$ metres per second", "F", "v", 2, "metres per second", "force", (r, x) => Math.round(0.6 * r.int(20, 60) * x * x)], ["The time, $T$, in hours, taken to paint a hall when paint is sprayed at a rate of $n$ litres per hour", "T", "n", -1, "litres per hour", "time", (r) => r.int(4, 40)]];
  reg({ type: "fn-gap-variation", unknown: "form-use-invert", representation: "words", levels: [4], syllabus: ["2.5"],
    skills: ["AI-SL2.5.variation"], title: "Form a variation model, use it and work backwards",
    build({ rng }) {
      let s, x0, y0, k, x1, y1, y2, x2, up, change;
      do { s = rng.pick(VARY); x0 = rng.int(12, 60) / 10; y0 = s[6](rng, x0); k = y0 / x0 ** s[3]; x1 = Math.round(x0 * rng.int(12, 25)) / 10; y1 = k * x1 ** s[3]; y2 = Math.round(y0 * rng.int(3, 25)) / 10; x2 = (y2 / k) ** (1 / s[3]); up = 5 * rng.int(2, 8); change = ((1 + up / 100) ** s[3] - 1) * 100; } while (x1 === x0 || edge(k) || edge(y1) || edge(x2) || edge(change) || Math.abs(y2 - y0) < 0.1 * y0);
      const [text, Y, X, p, un, noun] = s, kind = p > 0 ? { 2: "directly proportional to the square of", 3: "directly proportional to the cube of" }[p] : { "-1": "inversely proportional to", "-2": "inversely proportional to the square of" }[p];
      const model = (c) => (p > 0 ? `${c}${X}^{${p}}` : `\\dfrac{${c}}{${X}${p === -1 ? "" : "^{2}"}}`);
      return { params: { p, x0, y0, x1, y2, up }, stem: `${text}, is ${kind} $${X}$. When $${X} = ${num(x0)}$, $${Y} = ${num(y0)}$.`,
        parts: [
          P(`The model is $${Y} = ${model("k")}$. Find the value of $k$.`, 2, ans.sf(k), `Substitute the given pair of values: $${num(y0)} = ${p > 0 ? `k(${num(x0)})^{${p}}` : `\\dfrac{k}{${p === -1 ? num(x0) : `${num(x0)}^{2}`}}`}$.`, `$k = ${sf(k)}$`),
          P(`Find the value of $${Y}$ when $${X} = ${num(x1)}$.`, 1, ans.sf(y1), `Use the unrounded value of $k$: $${Y} = ${sf(y1)}$.`),
          P(`Find the value of $${X}$, in ${un}, when $${Y} = ${num(y2)}$.`, 2, ans.sf(x2), `Solve $${num(y2)} = ${model(sf(k))}$ for the positive value of $${X}$.`, `$${X} = ${sf(x2)}$`),
          P(`The value of $${X}$ increases by $${up}\\%$. Find the percentage ${change > 0 ? "increase" : "decrease"} in the ${noun}.`, 2, ans.sf(Math.abs(change)), `$${X}$ is multiplied by $${num(1 + up / 100)}$, so $${Y}$ is multiplied by $${num(1 + up / 100)}^{${p}} = ${sf(1 + change / 100, 4)}$.`, `This is ${change > 0 ? "an increase" : "a decrease"} of $${sf(Math.abs(change))}\\%$.`),
        ] };
    } });

  // ---- 4.10 test with a critical value ----
  const CV = { 7: 0.714, 8: 0.643, 9: 0.6, 10: 0.564 }; // one-tailed, 5 % level
  const SETS = [["Two judges rank the same dancers.", "First judge", "Second judge", "the two judges tend to agree"], ["A teacher ranks the same students in mathematics and in music.", "Mathematics", "Music", "the two subjects have similar rankings"], ["Two critics rank the same films.", "First critic", "Second critic", "the two critics tend to agree"]];
  const pearson = (x, y) => { const n = x.length, a = x.reduce((s, v) => s + v, 0) / n, b = y.reduce((s, v) => s + v, 0) / n; let c = 0, u = 0, w = 0; x.forEach((v, i) => { c += (v - a) * (y[i] - b); u += (v - a) ** 2; w += (y[i] - b) ** 2; }); return c / Math.sqrt(u * w); };
  const mix = (rng, n) => { const y = Array.from({ length: n }, (_, i) => i + 1), t = rng.int(2, 9); for (let k = 0; k < t; k++) { const i = rng.int(0, n - 2), j = Math.min(n - 1, i + rng.int(1, 3)); [y[i], y[j]] = [y[j], y[i]]; } return y; };
  const HEADS = "ABCDEFGHIJ".split("").map((c) => M(`\\mathrm{${c}}`));
  const verdict = (rng, sig) => { const yes = O("yes", "There is significant evidence of a positive association between the rankings."), no = O("no", "There is not enough evidence of a positive association between the rankings."); return ans.choice(rng, sig ? yes : no, [Object.assign({}, sig ? no : yes, { why: "Compare the coefficient with the critical value. It is significant only when it is greater." }), O("cause", "A high position in one ranking causes a high position in the other.", "Correlation does not show a cause."), O("none", "The two rankings are the same.", "That would need a coefficient of exactly one.")]); };
  reg({ type: "t4-gap-rank-test", unknown: "compare-with-critical-value", representation: "table", levels: [2], syllabus: ["4.10"], calculator: true,
    skills: ["AI-SL4.10.rs-test", "AI-SL4.10.calculate-rs"], title: "Compare Spearman's coefficient with a critical value",
    build({ rng }) {
      const n = rng.int(7, 9), s = rng.pick(SETS); let x, y, rs; do { x = rng.shuffle(Array.from({ length: n }, (_, i) => i + 1)); const m = mix(rng, n); y = x.map((v) => m[v - 1]); rs = pearson(x, y); } while (rs > 0.98 || rs < 0.2 || Math.abs(rs - CV[n]) < 0.02 || edge(rs));
      return { params: { x, y, cv: CV[n] }, table: { head: ["Ranking", ...HEADS.slice(0, n)], rows: [[s[1], ...x.map((v) => M(v))], [s[2], ...y.map((v) => M(v))]] },
        stem: `${s[0]} The table shows the rankings. For a test at the $5\\%$ significance level that the rankings have a positive association, the critical value of Spearman's rank correlation coefficient is $${num(CV[n])}$.`,
        parts: [
          P("Find Spearman's rank correlation coefficient, $r_{s}$.", 2, ans.sf(rs), "The data are already ranks. Enter the two lists and find the correlation coefficient.", `$r_{s} = ${sf(rs)}$`),
          P("What is the conclusion of the test?", 1, verdict(rng, rs > CV[n]), `$${sf(rs)} ${rs > CV[n] ? ">" : "<"} ${num(CV[n])}$, so the result is ${rs > CV[n] ? "" : "not "}significant.`),
        ] };
    } });
  const RAW = [["the height above sea level, $h$ metres, and the mean January temperature, $T$ degrees Celsius, of some towns", "$h$", "$T$", [40, 1900, 10], [-90, 140, 0.1], -1], ["the age, $a$ years, and the price, $p$ euros, of some used bicycles", "$a$", "$p$", [1, 25, 0.5], [40, 900, 5], -1], ["the daily screen time, $s$ minutes, and the hours of sleep, $h$, of some students", "$s$", "$h$", [40, 420, 5], [50, 95, 0.1], -1], ["the distance from the city centre, $d$ kilometres, and the monthly rent, $r$ euros, of some flats", "$d$", "$r$", [5, 190, 0.1], [450, 1900, 5], -1]];
  reg({ type: "t4-gap-rank-test", unknown: "rank-raw-data-and-test", representation: "table", levels: [4], syllabus: ["4.10"],
    skills: ["AI-SL4.10.rs-test", "AI-SL4.10.rank-data", "AI-SL4.10.calculate-rs"], title: "Rank measured data and test for association",
    build({ rng }) {
      const n = rng.int(7, 9), s = rng.pick(RAW); let xs, ys, rx, ry, rs;
      const val = ([lo, hi, step]) => { const u = rng.int(0, Math.floor((hi - lo) / (step < 1 ? 1 : step))); return step < 1 ? (lo + u) * step : lo + u * step; };
      const pickSet = (spec) => { const o = new Set(); while (o.size < n) o.add(Number(val(spec).toFixed(1))); return [...o].sort((a, b) => a - b); };
      do { const sx = pickSet(s[3]), sy = pickSet(s[4]), order = rng.shuffle(Array.from({ length: n }, (_, i) => i)), m = mix(rng, n); xs = order.map((i) => sx[i]); ys = order.map((i) => sy[n - m[i]]); const rank = (v, all) => all.filter((w) => w < v).length + 1; rx = xs.map((v) => rank(v, xs)); ry = ys.map((v) => rank(v, ys)); rs = pearson(rx, ry); } while (rs < -0.98 || rs > -0.2 || Math.abs(-rs - CV[n]) < 0.02 || edge(rs));
      const sig = -rs > CV[n], pos = rng.pick(rx.map((_, i) => i).filter((i) => rx[i] > 1 && rx[i] < n));
      return { params: { xs, ys, cv: CV[n], pos }, table: { head: [s[1], ...xs.map((v) => M(num(v)))], rows: [[s[2], ...ys.map((v) => M(num(v)))]] },
        stem: `The table shows ${s[0]}. A researcher tests at the $5\\%$ significance level whether there is a negative association. The critical value is $${num(-CV[n])}$: the result is significant if $r_{s}$ is less than this.`,
        parts: [
          P(`The smallest value of ${s[1]} is given rank $1$. Find the rank of the value $${num(xs[pos])}$.`, 1, ans.int(rx[pos]), `In increasing order the values are ${list(xs.slice().sort((a, b) => a - b).map((v) => M(num(v))))}.`),
          P("Find Spearman's rank correlation coefficient, $r_{s}$, for the data.", 3, ans.sf(rs), `Ranks of ${s[1]}: ${list(rx.map((v) => M(v)))}.`, `Ranks of ${s[2]}: ${list(ry.map((v) => M(v)))}.`, `The correlation coefficient of the ranks is $r_{s} = ${sf(rs)}$.`),
          P("What is the conclusion of the test?", 1, ans.choice(rng, sig ? O("yes", "There is significant evidence of a negative association.") : O("no", "There is not enough evidence of a negative association."), [sig ? O("no", "There is not enough evidence of a negative association.", "The coefficient is less than the critical value.") : O("yes", "There is significant evidence of a negative association.", "The coefficient is not less than the critical value."), O("cause", "An increase in one variable causes a decrease in the other.", "Correlation does not show a cause."), O("pos", "There is significant evidence of a positive association.", "The coefficient is negative.")]), `$${sf(rs)} ${sig ? "<" : ">"} ${num(-CV[n])}$, so the result is ${sig ? "" : "not "}significant.`),
          P(`The greatest value of ${s[1]} was recorded wrongly. The correct value is even greater. What happens to $r_{s}$?`, 1, ans.choice(rng, O("same", "It does not change."), [O("up", "It increases.", "The rank of this value is unchanged."), O("down", "It decreases.", "The rank of this value is unchanged."), O("unknown", "It cannot be decided without the correct value.", "Only the order of the values matters.")]), "It is still the greatest value, so every rank stays the same."),
        ] };
    } });

  // ---- 4.10 an unfamiliar coefficient, fully defined ----
  reg({ type: "t4-gap-rank-coefficient", unknown: "count-agreeing-pairs", representation: "table", levels: [4], syllabus: ["4.10"], niceOk: true,
    skills: ["AI-SL4.10.unfamiliar-rank-coefficient"], title: "Use a new rank correlation coefficient defined in the question",
    build({ rng }) {
      const n = rng.int(5, 6), s = rng.pick(SETS.filter((x) => x[1] !== "Mathematics")); let y, C, D; const total = (n * (n - 1)) / 2;
      do { y = mix(rng, n); C = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (y[j] > y[i]) C++; D = total - C; } while (D < 2 || C === D);
      const x = y.map((_, i) => i + 1), h = HEADS.slice(0, n);
      return { params: { y }, table: { head: ["Ranking", ...h], rows: [[s[1], ...x.map((v) => M(v))], [s[2], ...y.map((v) => M(v))]] },
        stem: `${s[0]} The table shows the rankings. A pair of items is concordant if both rankings place the same item of the pair higher, and discordant otherwise. Let $u$ be the number of concordant pairs and $v$ the number of discordant pairs. A coefficient is defined by $t = \\dfrac{u - v}{u + v}$.`,
        parts: [
          P("Find the total number of pairs of items.", 1, ans.int(total), `Each of the $${n}$ items pairs with $${n - 1}$ others, and each pair is counted twice: $\\dfrac{${n} \\times ${n - 1}}{2} = ${total}$.`),
          P("Find the value of $v$.", 3, ans.int(D), `The first ranking is in order, so count the pairs in the second row where a greater number comes before a smaller one.`, `There are $${D}$ such pairs, so $v = ${D}$ and $u = ${C}$.`),
          P("Find the value of $t$.", 1, ans.frac(C - D, total), `$t = \\dfrac{${C} - ${D}}{${total}} = ${fmt.frac(C - D, total)}$`),
          P("What does $t = 1$ mean?", 1, ans.choice(rng, O("same", "The two rankings are the same."), [O("reverse", "One ranking is the reverse of the other.", "Then every pair would disagree and $t$ would be negative."), O("none", "There is no association.", "That would give a value near zero."), O("half", "Half of the pairs agree.", "Then $u$ and $v$ would be equal, so $t$ would be zero.")]), "$t = 1$ needs $v = 0$, so every pair is in the same order in both rankings."),
        ] };
    } });
})(typeof window !== "undefined" ? window : globalThis);
