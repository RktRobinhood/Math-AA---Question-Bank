/* More ways of practising AA HL subtopics, part 7: Bayes' theorem, random variables, limits and continuity.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-c-7.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, frac, signed, br, paren, poly, lin, factor, surd, sf, expr, coef, piFrac, gcd } = fmt;
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (value, text, why) => ({ value, text, why });
  const I = "\\mathrm{i}", EX = "\\mathrm{e}", V = (s) => `\\boldsymbol{${s}}`, D = (y, x) => `\\dfrac{\\mathrm{d}${y}}{\\mathrm{d}${x}}`;
  const INT = (a, b, f, x = "x") => `\\displaystyle\\int${a === null ? "" : `_{${a}}^{${b}}`} ${f}\\,\\mathrm{d}${x}`;
  const NZ = (lo, hi) => { const a = []; for (let v = lo; v <= hi; v++) if (v) a.push(v); return a; };
  const col = (...v) => `\\begin{pmatrix} ${v.map((x) => (typeof x === "string" ? x : num(x))).join(" \\\\ ")} \\end{pmatrix}`;
  const pt = (...v) => `(${v.map((x) => (typeof x === "string" ? x : num(x))).join(",\\, ")})`;
  const cx = (a, b) => expr([[a, ""], [b, I]]);
  // a signed term to join on: sb(-1, "x") = "- x"; k(1) = "" for a factor that need not be written
  const sb = (c, body) => `${c < 0 ? "-" : "+"} ${Math.abs(c) === 1 ? "" : num(Math.abs(c))}${body}`, k1 = (c) => (c === 1 ? "" : c === -1 ? "-" : num(c));
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len2 = (a) => dot(a, a);
  // n sqrt(rad) / d in lowest terms, as LaTeX
  const rq = (n, rad, d) => { const p = fmt.sqrtParts(rad), t = n * p.out, g = gcd(t, d) || 1, a = t / g, b = d / g; if (t === 0 || p.in === 1) return frac(t, d); const top = coef(Math.abs(a), `\\sqrt{${p.in}}`); return (a < 0 ? "-" : "") + (b === 1 ? top : `\\dfrac{${top}}{${b}}`); };
  const rv = (n, rad, d) => (n * Math.sqrt(rad)) / d;
  // exact ratios of the angle n pi / d, as [numerator, number under the root, denominator]
  const COS = { "0/1": [1, 1, 1], "1/6": [1, 3, 2], "1/4": [1, 2, 2], "1/3": [1, 1, 2], "1/2": [0, 1, 1], "2/3": [-1, 1, 2], "3/4": [-1, 2, 2], "5/6": [-1, 3, 2], "1/1": [-1, 1, 1] };
  const cosAt = (n, d) => { const q = fmt.Q(n, d); let m = ((q.n % (2 * q.d)) + 2 * q.d) % (2 * q.d); if (m > q.d) m = 2 * q.d - m; const r = fmt.Q(m, q.d); return COS[`${r.n}/${r.d}`]; };
  const sinAt = (n, d) => cosAt(2 * n - d, 2 * d);
  const until = (make, ok = () => true) => { for (let i = 0; i < 3000; i++) { const r = make(); if (r && ok(r)) return r; } throw new Error("no parameters found"); };
  // a calculator answer that is not close to a rounding boundary
  const safe = (v) => { if (!isFinite(v) || Math.abs(v) < 1e-3) return false; const s = Math.abs(v) / 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2); return Math.abs(s - Math.floor(s) - 0.5) > 0.03; };
  const G = (type, unknown, level, code, skills, title, build, opt = {}) => E.registerAll({ home: "aa-hl", format: "value", calculator: () => (opt.calc === undefined ? level === 4 : opt.calc) }, [{ type, unknown, representation: opt.rep || "equation", levels: [level], syllabus: [].concat(code), skills: skills.split(" ").map((s) => (/^A?H?SL|^AHL/.test(s) ? s : `AHL${[].concat(code)[0]}.${s}`)), title, build, ...(opt.niceOk ? { niceOk: true } : {}) }]);

  const pr = (e) => `\\mathrm{P}(${e})`, NAMES = ["Ana", "Bilal", "Carla", "Deniz", "Emil", "Freya"];
  // probabilities kept as whole numbers out of 100, so that all fractions are exact
  const q2 = (n, d) => frac(n, d), dq = (n) => num(n / 100);
  // area under the standard normal curve to the left of z
  const phi = (z) => { const n = 400, h = z / n; let s = 1 + Math.exp((-z * z) / 2); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * Math.exp(-((i * h) ** 2) / 2); return 0.5 + (s * h) / 3 / Math.sqrt(2 * Math.PI); };

  // ======== 4.13 ========
  G("t4-vary-bayes-from-counts", "total-and-conditional-from-table", 1, "4.13", "total-probability bayes-formula", "Reverse a conditional probability with a table of counts", ({ rng }) => {
    const [x, y, bad, good, thing] = rng.pick([["Machine A", "Machine B", "Faulty", "Not faulty", "machine parts"], ["Morning", "Evening", "Late", "On time", "trains"], ["Farm A", "Farm B", "Damaged", "Not damaged", "boxes of fruit"], ["Team A", "Team B", "Wrong", "Correct", "data entries"]]), a = rng.int(2, 18), c = rng.int(2, 18), b = rng.int(30, 90), d = rng.int(30, 90), i = rng.int(0, 1), n = [a, c][i];
    return { params: { a, b, c, d, i }, stem: `The table shows the records of ${thing} for one week.`, table: { head: ["Source", bad, good], rows: [[x, `$${a}$`, `$${b}$`], [y, `$${c}$`, `$${d}$`]] }, parts: [
      P(`A record is chosen at random. Find the probability that it is in the column "${bad}".`, 1, ans.frac(a + c, a + b + c + d), `There are $${a} + ${c} = ${a + c}$ in this column, out of $${a + b + c + d}$.`, `The probability is $${q2(a + c, a + b + c + d)}$.`),
      P(`The chosen record is in the column "${bad}". Find the probability that it is in the row "${[x, y][i]}".`, 1, ans.frac(n, a + c), `Look only at this column: $${n}$ of the $${a + c}$ are in the row.`, `The probability is $${q2(n, a + c)}$.`),
    ] };
  }, { rep: "table" });
  G("t4-vary-choose-bayes-calculation", "choose-calculation", 1, "4.13", "bayes-formula", "Choose the calculation that reverses a conditional probability", ({ rng }) => {
    const p = 10 * rng.pick([2, 3, 4, 6, 7, 8]), a = rng.int(1, 9) * 5, b = until(() => { const v = rng.int(1, 9) * 5, A = p * a, B = (100 - p) * v, S = A + B, x = [A / S, B / S, a / (a + v), v / (a + v), A / 1e4, B / 1e4]; return v !== a && new Set(x.map((t) => t.toFixed(4))).size === 6 && v; }), P1 = dq(p), P2 = dq(100 - p), A = dq(a), B = dq(b), F = (n, d) => `$\\dfrac{${n}}{${d}}$`, D = `${P1} \\times ${A} + ${P2} \\times ${B}`, [item, s1, s2, ev] = rng.pick([["parcels", "the first depot", "the second depot", "arrives late"], ["light bulbs", "the first factory", "the second factory", "is faulty"], ["emails", "the first server", "the second server", "is spam"]]), one = item.slice(0, -1), i = rng.bool();
    return { params: { p, a, b, i }, stem: `Of all ${item}, $${p}\\%$ come from ${s1} and the rest come from ${s2}. From ${s1}, $${a}\\%$ of ${item} have a problem, and from ${s2}, $${b}\\%$ do. One ${one} is chosen at random and it has a problem.`, parts: [
      P(`Which calculation gives the probability that this ${one} came from ${i ? s1 : s2}?`, 2, ans.choice(rng, O("ok", F(i ? `${P1} \\times ${A}` : `${P2} \\times ${B}`, D)), [O("other", F(i ? `${P2} \\times ${B}` : `${P1} \\times ${A}`, D), `This is the probability that it came from ${i ? s2 : s1}.`), O("cond", F(i ? A : B, `${A} + ${B}`), "This ignores the share of each source."), O("joint", `$${i ? `${P1} \\times ${A}` : `${P2} \\times ${B}`}$`, "This is the probability of both events, before we know that there is a problem.")]), `The probability of a problem is $${D}$.`, `Divide the part that comes from ${i ? s1 : s2} by this total.`),
    ] };
  }, { rep: "words" });
  G("t4-vary-weighted-total", "total-probability-value", 1, "4.13", "total-probability bayes-tree", "Find a total probability from two cases", ({ rng }) => {
    const p = 10 * rng.int(1, 9), a = 5 * rng.int(1, 19), b = until(() => { const v = 5 * rng.int(1, 19); return v !== a && v; }), T = (p * a + (100 - p) * b) / 10000;
    return { params: { p, a, b }, stem: `The events $A$ and $B$ satisfy $${pr("A")} = ${dq(p)}$, $${pr("B \\mid A")} = ${dq(a)}$ and $${pr("B \\mid A'")} = ${dq(b)}$.`, parts: [
      P(`Find $${pr("B")}$.`, 2, ans.dec(T), `$${pr("B")} = ${pr("A")}${pr("B \\mid A")} + ${pr("A'")}${pr("B \\mid A'")}$`, `$= ${dq(p)} \\times ${dq(a)} + ${dq(100 - p)} \\times ${dq(b)} = ${num(T)}$`),
    ] };
  });
  G("t4-vary-after-a-negative-result", "probability-after-negative", 2, "4.13", "bayes-tree total-probability", "Use Bayes' theorem after a negative test result", ({ rng }) => {
    const p = 10 * rng.int(1, 4), s = 10 * rng.int(6, 9), f = 10 * rng.int(1, 3), [w, y, n] = rng.pick([["A smoke detector is tested in rooms", "smoke", "alarm"], ["A sensor checks bottles", "a crack", "warning"], ["A scanner checks bags", "metal", "signal"]]), miss = p * (100 - s), clear = (100 - p) * (100 - f), T = miss + clear;
    return { params: { p, s, f }, stem: `${w}. There is ${y} in $${p}\\%$ of the cases. When there is ${y}, the probability of ${n === "alarm" ? "an" : "a"} ${n} is $${dq(s)}$. When there is no ${y.replace("a ", "")}, the probability of ${n === "alarm" ? "an" : "a"} ${n} is $${dq(f)}$.`, parts: [
      P(`Find the probability that there is no ${n}.`, 2, ans.dec(T / 10000), `$${dq(p)} \\times ${dq(100 - s)} + ${dq(100 - p)} \\times ${dq(100 - f)} = ${num(T / 10000)}$`),
      P(`There is no ${n}. Find the exact probability that there is ${y}. Give your answer as a fraction.`, 2, ans.frac(miss, T), `The probability of ${y} and no ${n} is $${dq(p)} \\times ${dq(100 - s)} = ${num(miss / 10000)}$.`, `Divide by the total: $\\dfrac{${num(miss / 10000)}}{${num(T / 10000)}} = ${q2(miss, T)}$`),
    ] };
  }, { rep: "words" });
  G("t4-vary-missing-false-alarm-rate", "unknown-conditional", 2, "4.13", "bayes-formula", "Find an unknown conditional probability from a reversed one", ({ rng }) => {
    const { p, a, b, r } = until(() => { const p = 10 * rng.int(2, 8), a = 10 * rng.int(3, 9), b = 5 * rng.int(1, 16), r = fmt.Q(p * a, p * a + (100 - p) * b); return r.d < 14 && a !== b && { p, a, b, r }; });
    return { params: { p, a, r: r.n / r.d }, stem: `The events $A$ and $B$ satisfy $${pr("A")} = ${dq(p)}$, $${pr("B \\mid A")} = ${dq(a)}$ and $${pr("A \\mid B")} = ${q2(r.n, r.d)}$.`, parts: [
      P(`Find $${pr("B")}$.`, 2, ans.dec((p * a + (100 - p) * b) / 10000), `$${pr("A \\cap B")} = ${dq(p)} \\times ${dq(a)} = ${num((p * a) / 10000)}$`, `$${pr("B")} = ${num((p * a) / 10000)} \\div ${q2(r.n, r.d)} = ${num((p * a + (100 - p) * b) / 10000)}$`),
      P(`Find $${pr("B \\mid A'")}$.`, 2, ans.dec(b / 100), `$${pr("A' \\cap B")} = ${num((p * a + (100 - p) * b) / 10000)} - ${num((p * a) / 10000)} = ${num(((100 - p) * b) / 10000)}$`, `Divide by $${pr("A'")} = ${dq(100 - p)}$. The result is $${dq(b)}$.`),
    ] };
  });
  G("t4-vary-special-coin", "posterior-then-next-toss", 2, "4.13", "bayes-formula total-probability", "Decide between two kinds of coin after several heads", ({ rng }) => {
    const m = rng.int(1, 4), g = until(() => { const v = rng.int(1, 9); return v !== m && v; }), n = rng.int(2, 4), N = 2 ** n, post = fmt.Q(m * N, m * N + g), nx = fmt.Q(post.n * 2 + (post.d - post.n), 2 * post.d);
    return { params: { m, g, n }, stem: `A box contains $${m}$ special ${m === 1 ? "coin" : "coins"} with heads on both sides and $${g}$ fair ${g === 1 ? "coin" : "coins"}. One coin is taken at random and tossed $${n}$ times. It shows heads every time.`, parts: [
      P("Find the exact probability that the coin is special.", 2, ans.frac(post.n, post.d), `The probabilities of "special and all heads" and "fair and all heads" are $${q2(m, m + g)}$ and $${q2(g, m + g)} \\times ${q2(1, N)} = ${q2(g, (m + g) * N)}$.`, `Their sum is $${q2(m * N + g, (m + g) * N)}$, so the probability is $${q2(m, m + g)} \\div ${q2(m * N + g, (m + g) * N)} = ${q2(post.n, post.d)}$.`),
      P("The same coin is tossed again. Find the exact probability that it shows heads.", 2, ans.frac(nx.n, nx.d), "A special coin always shows heads, and a fair coin shows heads with probability $\\dfrac{1}{2}$.", `$${q2(post.n, post.d)} \\times 1 + ${q2(post.d - post.n, post.d)} \\times \\dfrac{1}{2} = ${q2(nx.n, nx.d)}$`),
    ] };
  }, { rep: "words" });
  G("t4-vary-repeated-positive-tests", "posterior-after-repeats", 4, "4.13", "bayes-formula total-probability", "Follow a probability as a test is repeated", ({ rng }) => {
    const { p, s, f, k, a, b, n, F } = until(() => { const p = rng.int(5, 60) / 1000, s = rng.int(80, 98) / 100, f = rng.int(3, 15) / 100, F = (n) => (p * s ** n) / (p * s ** n + (1 - p) * f ** n), k = rng.pick([0.99, 0.999]); let n = 1; while (F(n) <= k) n++; return n > 2 && [F(1), F(2)].every(safe) && Math.abs(F(n) - k) > 1e-5 && { p, s, f, k, a: F(1), b: F(2), n, F }; });
    return { params: { p, s, f, k }, stem: `A machine makes screens, and a proportion $${num(p)}$ of them have a hidden fault. A quick test gives a warning with probability $${num(s)}$ when there is a fault, and with probability $${num(f)}$ when there is no fault. Results of repeated tests on the same screen are independent.`, parts: [
      P("A screen is tested once and gives a warning. Find the probability that it has a fault. Give your answer to three significant figures.", 3, ans.sf(a), `The probability of a warning is $${num(p)} \\times ${num(s)} + ${num(1 - p)} \\times ${num(f)} = ${sf(p * s + (1 - p) * f, 5)}$.`, `Divide the first product by this: $${sf(p * s, 5)} \\div ${sf(p * s + (1 - p) * f, 5)} = ${sf(a)}$`),
      P("The screen is tested a second time and gives another warning. Find the probability that it has a fault. Give your answer to three significant figures.", 2, ans.sf(b), `$\\dfrac{${num(p)} \\times ${num(s)}^{2}}{${num(p)} \\times ${num(s)}^{2} + ${num(1 - p)} \\times ${num(f)}^{2}} = ${sf(b)}$`),
      P(`Find the least number of warnings in a row for which the probability of a fault is greater than $${num(k)}$.`, 2, ans.int(n), `Use a table of values on a GDC for $\\dfrac{${num(p)} \\times ${num(s)}^{n}}{${num(p)} \\times ${num(s)}^{n} + ${num(1 - p)} \\times ${num(f)}^{n}}$.`, `At $n = ${n - 1}$ it is $${sf(F(n - 1), 5)}$, and at $n = ${n}$ it is $${sf(F(n), 5)}$.`, `The least number is $${n}$.`),
    ] };
  }, { rep: "words" });
  G("t4-vary-bayes-with-normal-lengths", "normal-tails-then-reverse", 4, ["4.13", "4.9"], "bayes-formula total-probability SL4.9.normal-probability", "Combine normal probabilities with Bayes' theorem", ({ rng }) => {
    const { m1, m2, s1, s2, L, p, a, b, t, r } = until(() => { const m1 = rng.int(40, 80), m2 = m1 + rng.int(3, 10), s1 = rng.int(20, 60) / 10, s2 = rng.int(20, 60) / 10, L = m2 + rng.int(-2, 6), p = 5 * rng.int(6, 16), a = 1 - phi((L - m1) / s1), b = 1 - phi((L - m2) / s2), t = (p * a + (100 - p) * b) / 100, r = (p * a) / 100 / t; return a > 0.02 && b < 0.8 && [a, t, r].every(safe) && s1 !== s2 && { m1, m2, s1, s2, L, p, a, b, t, r }; });
    return { params: { m1, m2, s1, s2, L, p }, stem: `A lake has two kinds of fish. $${p}\\%$ are of type A, with lengths that are normally distributed with mean $${m1}$ cm and standard deviation $${num(s1)}$ cm. The rest are of type B, with lengths that are normally distributed with mean $${m2}$ cm and standard deviation $${num(s2)}$ cm. One fish is caught at random.`, parts: [
      P(`A fish of type A is caught. Find the probability that it is longer than $${L}$ cm. Give your answer to three significant figures.`, 1, ans.sf(a), `Use the normal distribution with mean $${m1}$ and standard deviation $${num(s1)}$ on a GDC: $${pr(`X > ${L}`)} = ${sf(a)}$`),
      P(`Find the probability that a fish of unknown type is longer than $${L}$ cm. Give your answer to three significant figures.`, 3, ans.sf(t), `For type B, use mean $${m2}$ and standard deviation $${num(s2)}$: the probability is $${sf(b, 5)}$.`, `$${dq(p)} \\times ${sf(a, 5)} + ${dq(100 - p)} \\times ${sf(b, 5)} = ${sf(t)}$`),
      P(`A fish that is longer than $${L}$ cm is caught. Find the probability that it is of type A. Give your answer to three significant figures.`, 2, ans.sf(r), `$${dq(p)} \\times ${sf(a, 5)} \\div ${sf(t, 5)} = ${sf(r)}$`),
    ] };
  }, { rep: "words" });

  // ======== 4.14 ========
  G("t4-vary-constant-density", "height-and-probability", 1, "4.14", "pdf-normalise pdf-probability", "Work with a constant probability density function", ({ rng }) => {
    const a = rng.int(0, 9), w = rng.int(3, 14), b = a + w, c = rng.int(a + 1, b - 1), less = rng.bool(), n = less ? c - a : b - c;
    return { params: { a, b, c, less }, stem: `A continuous random variable $X$ has probability density function $f(x) = k$ for $${a} \\le x \\le ${b}$, and $f(x) = 0$ for all other $x$.`, parts: [
      P("Find the value of $k$.", 1, ans.frac(1, w), `The area under the graph is $1$. It is a rectangle of width $${w}$, so $${w}k = 1$ and $k = ${q2(1, w)}$.`),
      P(`Find $${pr(`X ${less ? "<" : ">"} ${c}`)}$.`, 1, ans.frac(n, w), `This is the area of a rectangle of width $${n}$: $${n} \\times ${q2(1, w)}${` = ${q2(n, w)}`}$`),
    ] };
  });
  G("t4-vary-variance-from-two-means", "variance-or-second-moment", 1, "4.14", "discrete-variance continuous-variance", "Link the variance with the mean of X and the mean of X squared", ({ rng }) => {
    const m = rng.int(-9, 12), s = rng.int(2, 9), e2 = m * m + s * s, rev = rng.bool(), EXP = (x) => `\\mathrm{E}(${x})`, VAR = "\\mathrm{Var}(X)";
    return { params: { m, s, rev }, stem: rev ? `A random variable $X$ has mean $${num(m)}$ and standard deviation $${s}$.` : `A random variable $X$ satisfies $${EXP("X")} = ${num(m)}$ and $${EXP("X^{2}")} = ${e2}$.`, parts: rev ? [
      P(`Write down $${VAR}$.`, 1, ans.int(s * s), `The variance is the square of the standard deviation: $${s}^{2} = ${s * s}$`),
      P(`Find $${EXP("X^{2}")}$.`, 1, ans.int(e2), `$${EXP("X^{2}")} = ${VAR} + [${EXP("X")}]^{2} = ${s * s} + ${m * m} = ${e2}$`),
    ] : [
      P(`Find $${VAR}$.`, 1, ans.int(s * s), `$${VAR} = ${EXP("X^{2}")} - [${EXP("X")}]^{2} = ${e2} - ${m * m} = ${s * s}$`),
      P("Write down the standard deviation of $X$.", 1, ans.int(s), `The standard deviation is $\\sqrt{${s * s}} = ${s}$.`),
    ] };
  });
  G("t4-vary-which-graph-is-a-density", "choose-valid-graph", 1, "4.14", "pdf-normalise", "Choose the graph that can be a probability density function", ({ rng }) => {
    const w = rng.int(2, 5), t = rng.int(0, w), h = 2 / w, Y = 1.6, tri = (H, c = t) => [[0, c === 0 ? H : 0], ...(c > 0 && c < w ? [[c, H]] : []), [w, c === w ? H : 0]], g = (pts) => ({ x: [-1, 6], y: [-0.8, Y], xStep: 1, yStep: 0.2, functions: [{ fn: { type: "pwl", points: pts } }], alt: `Straight pieces through the points ${pts.map(([a, b]) => `(${a}, ${Math.round(b * 100) / 100})`).join(", ")}` }), o = (pts, why) => ({ graph: g(pts), value: pts, why });
    const neg = [[0, -0.4], [w, 0.4 + 2 / w]], big = tri(h * 1.5 > 1.5 ? 0.5 : h * 1.5), sq = [[0, h], [w, h]];
    return { params: { w, t }, stem: "Each graph shows a function on its whole domain. The function is $0$ for all other values of $x$.", parts: [
      P("Which graph can be the graph of a probability density function?", 2, ans.graph(rng, o(tri(h)), [o(neg, "The total signed area is $1$, but a density cannot be negative."), o(big, `The area under this graph is not $1$.`), o(sq, "The area of this rectangle is $2$, not $1$.")]), "A density is never negative, and the total area under its graph is $1$.", `The triangle has base $${w}$ and height $${q2(2, w)}$, so its area is $\\dfrac{1}{2} \\times ${w} \\times ${q2(2, w)} = 1$.`),
    ] };
  }, { rep: "graph" });
  G("t4-vary-symmetrical-density", "mean-and-middle-probability", 1, "4.14", "median-mode pdf-probability", "Use the symmetry of a density function", ({ rng }) => {
    const c = rng.int(3, 20), d = rng.int(1, Math.min(5, c - 1)), p = rng.int(3, 45), k = rng.pick(["mid", "right"]);
    return { params: { c, d, p, k }, stem: `The graph of the probability density function of $X$ is symmetrical about the line $x = ${c}$. It is given that $${pr(`X < ${c - d}`)} = ${dq(p)}$.`, parts: [
      P("Write down the median of $X$.", 1, ans.int(c), `Half of the area is on each side of the line of symmetry, so the median is $${c}$.`),
      k === "mid" ? P(`Find $${pr(`${c - d} < X < ${c + d}`)}$.`, 1, ans.dec((100 - 2 * p) / 100), `By symmetry $${pr(`X > ${c + d}`)} = ${dq(p)}$ too.`, `$1 - 2 \\times ${dq(p)} = ${dq(100 - 2 * p)}$`) : P(`Find $${pr(`X < ${c + d}`)}$.`, 1, ans.dec((100 - p) / 100), `By symmetry $${pr(`X > ${c + d}`)} = ${dq(p)}$.`, `$1 - ${dq(p)} = ${dq(100 - p)}$`),
    ] };
  }, { rep: "words" });
  G("t4-vary-value-with-given-area", "value-from-probability", 2, "4.14", "pdf-probability median-mode", "Find a value of X from a given probability", ({ rng }) => {
    const { a, n, p, q, x } = until(() => { const n = rng.pick([1, 1, 2]), a = rng.int(1, 9), m = rng.int(2, 6), l = rng.int(1, m - 1); return n === 1 ? { a, n, p: l, q: m, x: [a, l * m, m] } : (a * m) ** 3 < 10000 && { a, n, p: l ** 3, q: m ** 3, x: [a * l, 1, m] }; });
    const g = fmt.Q(p, q), kq = fmt.Q(n + 1, a ** (n + 1)), k = `\\dfrac{${coef(kq.n, n === 1 ? "x" : "x^{2}")}}{${kq.d}}`, F = a === 1 ? `q^{${n + 1}}` : `\\dfrac{q^{${n + 1}}}{${a ** (n + 1)}}`;
    return { params: { a, n, p: p / q }, stem: `A continuous random variable $X$ has probability density function $f(x) = ${a === 1 ? (n === 1 ? "2x" : "3x^{2}") : k}$ for $0 \\le x \\le ${a}$, and $f(x) = 0$ for all other $x$. It is given that $${pr("X < q")} = ${q2(g.n, g.d)}$.`, parts: [
      P(`Write $${pr("X < q")}$ in the form $\\dfrac{q^{m}}{c}$. Write down the value of $m$.`, 1, ans.int(n + 1), `$${INT(0, "q", a === 1 ? (n === 1 ? "2x" : "3x^{2}") : k)} = ${F}$, so $m = ${n + 1}$.`),
      P("Find the exact value of $q$.", 3, ans.exact(rv(...x), rq(...x)), `$${F} = ${q2(g.n, g.d)}$`, ...(a === 1 ? [] : [`$q^{${n + 1}} = ${q2(g.n * a ** (n + 1), g.d)}$`]), `$q$ is positive, so $q = ${rq(...x)}$.`),
    ] };
  });
  G("t4-vary-find-the-transformation", "scale-and-shift", 2, "4.14", "linear-transformation", "Find a linear transformation from two means and variances", ({ rng }) => {
    const { m, s, a, b } = until(() => { const m = rng.int(2, 20), s = rng.int(2, 6), a = rng.int(2, 5), b = rng.pick(NZ(-20, 20)); return { m, s, a, b }; }), neg = rng.bool(), A = neg ? -a : a, M = A * m + b;
    return { params: { m, s, neg, M, V: a * a * s * s }, stem: `The random variable $X$ has mean $${m}$ and variance $${s * s}$. The random variable $Y = aX + b$ has mean $${num(M)}$ and variance $${num(a * a * s * s)}$, where $a ${neg ? "<" : ">"} 0$.`, parts: [
      P("Find the value of $a$.", 2, ans.int(A), `$\\mathrm{Var}(Y) = a^{2}\\,\\mathrm{Var}(X)$, so $a^{2} = ${num(a * a * s * s)} \\div ${s * s} = ${a * a}$.`, `$a$ is ${neg ? "negative" : "positive"}, so $a = ${num(A)}$.`),
      P("Find the value of $b$.", 2, ans.int(b), `$\\mathrm{E}(Y) = a\\,\\mathrm{E}(X) + b$: $${num(M)} = ${num(A * m)} + b$`, `$b = ${num(b)}$`),
    ] };
  });
  G("t4-vary-density-above-one", "judge-claim-then-probability", 2, "4.14", "pdf-normalise pdf-probability", "Judge a claim about a density function that is greater than 1", ({ rng }) => {
    const w = rng.int(0, 1), OP = { area: "This is wrong. A density can be greater than $1$, because only its area must be $1$.", zero: "This is wrong. The probability of any single value is $0$ for a continuous variable.", agree: "This is correct, because $f(x)$ is the probability of the value $x$.", neg: "This is wrong. A density can be any real number, even a negative one.", ratio: "This is wrong. The probability is the value of $f(x)$ divided by the total area.", big: "This is correct, because the area under the graph is greater than $1$." }, WY = { ratio: "A probability is an area, not a value of $f(x)$.", big: "Check the area by integration.", agree: "The value of a density at a point is not a probability.", neg: "A density is never negative." }, who = rng.pick(NAMES), n = rng.int(1, 3), b = rng.pick([[], [2, 3, 4, 5], [2, 3, 4, 5], [2, 3, 4]][n]), u = rng.int(1, b * 2 - 1), k = (n + 1) * b ** (n + 1), z = fmt.Q(u, 2 * b), pw = n === 1 ? "x" : `x^{${n}}`;
    const t = fmt.Q(u, 2 * b * b), v = fmt.Q((2 * b) ** (n + 1) - u ** (n + 1), (2 * b) ** (n + 1));
    return { params: { b, n, t: t.n / t.d, w }, stem: `A continuous random variable $X$ has probability density function $f(x) = ${num(k)}${pw}$ for $0 \\le x \\le ${q2(1, b)}$, and $f(x) = 0$ for all other $x$. ${who} says that ${w ? `$\\mathrm{P}\\left(X = ${q2(t.n, t.d)}\\right) = f\\left(${q2(t.n, t.d)}\\right)$` : "this is impossible, because $f(x)$ is greater than $1$ for some values of $x$"}.`, parts: [
      P(`Which is the best reply to ${who}?`, 1, ans.choice(rng, w ? O("zero", OP.zero) : O("area", OP.area), (w ? ["ratio", "agree", "neg"] : ["big", "agree", "neg"]).map((o) => O(o, OP[o], WY[o]))), w ? "A probability is an area under the graph. The area above a single value is $0$." : `$f$ is not negative, and its area is $${num(b ** (n + 1))} \\times \\left(${q2(1, b)}\\right)^{${n + 1}} = 1$`),
      P(`Find $\\mathrm{P}\\left(X > ${q2(t.n, t.d)}\\right)$.`, 3, ans.frac(v.n, v.d), `Integrate the density: an antiderivative is $${num(b ** (n + 1))}x^{${n + 1}}$.`, `Its value is $1$ at the upper end and $${num(b ** (n + 1))} \\times \\left(${q2(t.n, t.d)}\\right)^{${n + 1}} = ${q2(z.n ** (n + 1), z.d ** (n + 1))}$ at the lower end.`, `$1 - ${q2(z.n ** (n + 1), z.d ** (n + 1))} = ${q2(v.n, v.d)}$`),
    ] };
  });
  G("t4-vary-rising-then-flat-density", "constant-median-mean", 3, "4.14", "pdf-normalise median-mode continuous-mean", "Work with a density function in two pieces", ({ rng }) => {
    const { a, b, K, md, E1 } = until(() => { const a = rng.int(1, 5), b = a + rng.int(1, 6), K = fmt.Q(2, a * (2 * b - a)), hv = fmt.Q(K.n * a, K.d), md = fmt.Q(2 * b * hv.n - hv.d, 2 * hv.n); return md.n / md.d > a && { a, b, K, md, E1: fmt.Q(K.n * (2 * a ** 3 + 3 * a * (b * b - a * a)), 6 * K.d) }; }), h = fmt.Q(K.n * a, K.d);
    return { params: { a, b }, stem: `A continuous random variable $X$ has probability density function $f(x) = \\begin{cases} kx & 0 \\le x \\le ${a} \\\\ ${a === 1 ? "" : a}k & ${a} < x \\le ${b} \\\\ 0 & \\text{otherwise} \\end{cases}$`, parts: [
      P("Find the value of $k$.", 2, ans.frac(K.n, K.d), `The area is a triangle and a rectangle: $\\dfrac{1}{2} \\times ${a} \\times ${a === 1 ? "" : a}k + ${b - a} \\times ${a === 1 ? "" : a}k = 1$`, `$${q2(a * a + 2 * a * (b - a), 2) === "1" ? "" : q2(a * a + 2 * a * (b - a), 2)}k = 1$, so $k = ${q2(K.n, K.d)}$.`),
      P("Find the median of $X$.", 2, ans.frac(md.n, md.d), `The height of the flat part is $${q2(h.n, h.d)}$. The area to the right of the median $m$ is $\\dfrac{1}{2}$: $${q2(h.n, h.d) === "1" ? "" : `${q2(h.n, h.d)}`}(${b} - m) = \\dfrac{1}{2}$`, `$m = ${q2(md.n, md.d)}$, which is in the flat part.`),
      P("Find the mean of $X$.", 3, ans.frac(E1.n, E1.d), `$\\mathrm{E}(X) = ${INT(0, a, "kx^{2}")} + ${INT(a, b, `${a === 1 ? "" : a}kx`)}$`, `$= k\\left(${q2(a ** 3, 3)} + ${q2(a * (b * b - a * a), 2)}\\right)$`, `$= ${q2(K.n, K.d)} \\times ${q2(2 * a ** 3 + 3 * a * (b * b - a * a), 6)} = ${q2(E1.n, E1.d)}$`),
    ] };
  });
  G("t4-vary-density-with-root", "constant-probability-mean", 3, ["4.14", "5.15"], "pdf-normalise continuous-mean pdf-probability AHL5.15.standard-integrals", "Find the constant, a probability and the mean of a density with a square root", ({ rng }) => {
    const [n, d] = rng.pick([[1, 6], [1, 4], [1, 3]]), a = 2 * rng.int(1, 7), s = sinAt(n, d), c = cosAt(n, d), top = rq(a * s[0], s[1], s[2]), opts = { "1/6": [], "1/4": [[1, 6]], "1/3": [[1, 6], [1, 4]] }[`${n}/${d}`], half = !opts.length, [u, v] = half ? [0, 1] : rng.pick(opts), kq = fmt.Q(d, n), pq = fmt.Q(u * d, v * n), ks = `\\dfrac{${kq.n}}{\\pi}`;
    // mean = k a (1 - cos t)
    const m = (kq.n / Math.PI) * a * (1 - rv(...c)), C = [a * c[0], c[1], c[2]], mf = fmt.Q(kq.n * a, 2), mt = n * 3 === d ? `\\dfrac{${num(mf.n)}}{\\pi}` : `\\dfrac{${kq.n}}{\\pi}\\left(${a} - ${rq(...C)}\\right)`, us = sinAt(u, v), cut = rq(a * us[0], us[1], us[2]);
    return { params: { a, t: n / d, cut: half ? null : rv(a * us[0], us[1], us[2]) }, stem: `A continuous random variable $X$ has probability density function $f(x) = \\dfrac{k}{\\sqrt{${a * a} - x^{2}}}$ for $0 \\le x \\le ${top}$, and $f(x) = 0$ for all other $x$.`, parts: [
      P("Find the exact value of $k$.", 3, ans.exact(kq.n / Math.PI, ks), `$${INT(0, top, `\\dfrac{1}{\\sqrt{${a * a} - x^{2}}}`)} = \\left[\\arcsin\\left(\\dfrac{x}{${a}}\\right)\\right]_{0}^{${top}}$`, `$= \\arcsin\\left(${rq(...s)}\\right) = ${piFrac(n, d)}$`, `$k \\times ${piFrac(n, d)} = 1$, so $k = ${ks}$.`),
      ...(half ? [] : [P(`Find $${pr(`X < ${cut}`)}$.`, 1, ans.frac(pq.n, pq.d), `$${ks} \\times \\arcsin\\left(${rq(...us)}\\right) = ${ks} \\times ${piFrac(u, v)} = ${q2(pq.n, pq.d)}$`)]),
      P("Find the exact mean of $X$.", 3, ans.exact(m, mt), `$\\mathrm{E}(X) = ${INT(0, top, `\\dfrac{kx}{\\sqrt{${a * a} - x^{2}}}`)} = k\\left[-\\sqrt{${a * a} - x^{2}}\\right]_{0}^{${top}}$`, `$= k\\left(-${rq(...C)} + ${a}\\right)$`, `$= ${mt}$`),
    ] };
  });
  G("t4-vary-battery-life-then-binomial", "constant-probability-binomial", 4, ["4.14", "4.8"], "pdf-normalise pdf-probability SL4.8.binomial-in-context", "Use a density function and then a binomial distribution", ({ rng }) => {
    const { u, T, c, n, r, k, p, b } = until(() => { const u = rng.int(3, 9), T = rng.int(8, 16), c = rng.int(2, T - 3), n = rng.int(6, 12), k = 1 / (u * (1 - Math.exp(-T / u))), p = k * u * (Math.exp(-c / u) - Math.exp(-T / u)), r = rng.int(2, 5); let b = 0; const C = (a, j) => { let v = 1; for (let i = 0; i < j; i++) v = (v * (a - i)) / (i + 1); return v; }; for (let i = r; i <= n; i++) b += C(n, i) * p ** i * (1 - p) ** (n - i); return p > 0.15 && p < 0.7 && b > 0.05 && b < 0.95 && [k, p, b].every(safe) && { u, T, c, n, r, k, p, b }; });
    return { params: { u, T, c, n, r }, stem: `The life of a type of battery, $X$ hours, has probability density function $f(x) = k${EX}^{-\\frac{x}{${u}}}$ for $0 \\le x \\le ${T}$, and $f(x) = 0$ for all other $x$. The lives of different batteries are independent.`, parts: [
      P("Find the value of $k$. Give your answer to three significant figures.", 2, ans.sf(k), `$${INT(0, T, `${EX}^{-\\frac{x}{${u}}}`)} = ${sf(1 / k, 5)}$ on a GDC`, `$k = 1 \\div ${sf(1 / k, 5)} = ${sf(k)}$`),
      P(`Find the probability that a battery lasts longer than $${c}$ hours. Give your answer to three significant figures.`, 2, ans.sf(p), `$${INT(c, T, `k${EX}^{-\\frac{x}{${u}}}`)} = ${sf(p)}$ on a GDC, with the unrounded value of $k$`),
      P(`A box holds $${n}$ batteries. Find the probability that at least $${r}$ of them last longer than $${c}$ hours. Give your answer to three significant figures.`, 2, ans.sf(b), `The number is binomial with $n = ${n}$ and $p = ${sf(p, 5)}$.`, `$${pr(`Y \\ge ${r}`)} = ${sf(b)}$`),
    ] };
  }, { rep: "words" });
  G("t4-vary-spread-about-the-mean", "deviation-and-interval", 4, "4.14", "continuous-variance pdf-probability continuous-mean", "Find the spread of a sine density and an interval about its mean", ({ rng }) => {
    const { w, sd, p1, q, d } = until(() => { const w = 2 * rng.int(1, 12), sd = w * Math.sqrt(0.25 - 2 / Math.PI ** 2), p1 = Math.sin((Math.PI * sd) / w), q = 5 * rng.int(4, 18), d = (w / Math.PI) * Math.asin(q / 100); return [sd, d].every(safe) && { w, sd, p1, q, d }; }), F = `\\dfrac{\\pi}{${2 * w}}\\sin\\left(\\dfrac{\\pi x}{${w}}\\right)`;
    return { params: { w, q }, stem: `The distance $X$ metres from the left end of a straight track to the place where a toy car stops has probability density function $f(x) = ${F}$ for $0 \\le x \\le ${w}$, and $f(x) = 0$ for all other $x$.`, parts: [
      P("Write down the mean of $X$.", 1, ans.frac(w, 2), `The graph is symmetrical about $x = ${q2(w, 2)}$, so this is the mean.`),
      P("Find the standard deviation of $X$. Give your answer to three significant figures.", 3, ans.sf(sd), `$\\mathrm{E}(X^{2}) = ${INT(0, w, `x^{2}f(x)`)} = ${sf(sd * sd + (w * w) / 4, 5)}$ on a GDC`, `$\\mathrm{Var}(X) = ${sf(sd * sd + (w * w) / 4, 5)} - \\left(${q2(w, 2)}\\right)^{2} = ${sf(sd * sd, 4)}$`, `The standard deviation is $${sf(sd)}$ metres.`),
      P(`Find the distance $d$ for which the probability that $X$ is within $d$ metres of its mean is $${dq(q)}$. Give your answer to three significant figures.`, 3, ans.sf(d), `$${INT(`${q2(w, 2)} - d`, `${q2(w, 2)} + d`, "f(x)")} = ${dq(q)}$`, `Solve on a GDC, or integrate to get $\\sin\\left(\\dfrac{\\pi d}{${w}}\\right) = ${dq(q)}$.`, `$d = ${sf(d)}$`),
    ] };
  }, { rep: "words" });

  // ======== 5.12 ========
  G("t5-vary-limit-from-table", "limit-and-continuity", 1, "5.12", "limit-reasoning continuity", "Read a limit from a table of values", ({ rng }) => {
    const a = rng.int(1, 8), L = rng.int(-9, 12), m = rng.pick(NZ(-6, 6)), q = rng.int(1, 3), f = (h) => Math.round(1e6 * (L + m * h + q * h * h)) / 1e6, same = rng.int(0, 2) === 0, v = same ? L : L + rng.pick(NZ(-5, 5)), hs = [-0.1, -0.01, -0.001, 0.001, 0.01, 0.1];
    return { params: { a, L, m, q, v }, stem: `The table shows some values of a function $f$ close to $x = ${a}$. It is also given that $f(${a}) = ${num(v)}$.`, table: { head: ["$x$", ...hs.map((h) => `$${num(Math.round(1000 * (a + h)) / 1000)}$`)], rows: [["$f(x)$", ...hs.map((h) => `$${num(f(h))}$`)]] }, parts: [
      P(`The limit of $f(x)$ as $x \\to ${a}$ is an integer. Write down its value.`, 1, ans.int(L), `From both sides the values get closer to $${num(L)}$.`),
      P(`Is $f$ continuous at $x = ${a}$?`, 1, ans.choice(rng, O(same, same ? `yes, because the limit equals $f(${a})$` : `no, because the limit does not equal $f(${a})$`), [O(!same, same ? `no, because the limit does not equal $f(${a})$` : `yes, because the limit equals $f(${a})$`, `Compare the limit with $f(${a})$.`), O("side", "no, because the limits from the two sides are different", "The values approach the same number from both sides."), O("ex", `yes, because $f(${a})$ exists`, "The value must also equal the limit.")]), `The limit is $${num(L)}$ and $f(${a}) = ${num(v)}$, so they are ${same ? "equal and $f$ is continuous" : "different and $f$ is not continuous"} there.`),
    ] };
  }, { rep: "table" });
  G("t5-vary-choose-derivative-limit", "choose-limit", 1, "5.12", "first-principles", "Choose the limit that defines a derivative", ({ rng }) => {
    const a = rng.int(2, 12), [n, t] = rng.pick([[2, (u) => `${u}^{2}`], [3, (u) => `${u}^{3}`], [-1, (u) => `\\dfrac{1}{${u.replace(/^\((.*)\)$/, "$1")}}`], [0.5, (u) => `\\sqrt{${u.replace(/^\((.*)\)$/, "$1")}}`], [4, (u) => `${u}^{4}`]]), LM = `\\displaystyle\\lim_{h \\to 0}`, S = t(`(${a} + h)`), A = t(`${a}`), Q = (x) => (n < 0 ? `$${LM}\\left(\\dfrac{1}{h}\\left(${x}\\right)\\right)$` : `$${LM}\\dfrac{${x}}{h}$`);
    return { params: { a, n }, stem: `Let $f(x) = ${t("x")}$.`, parts: [
      P(`Which limit is equal to $f'(${a})$?`, 1, ans.choice(rng, O([1, 1, 1], Q(`${S} - ${A}`)), [O([1, 1, -1], Q(`${S} + ${A}`), "The numerator must be a difference, not a sum."), O([1, 0, 1], Q(`${t(`(${a} + h)`)} - ${t("h")}`), `The value to subtract is $f(${a})$, not $f(h)$.`), O([0, 1, 1], `$${LM}\\left(${S} - ${A}\\right)$`, "The difference must be divided by $h$. Without this, the limit is $0$.")]), `$f'(${a}) = ${LM}\\dfrac{f(${a} + h) - f(${a})}{h}$`, `Here $f(${a} + h) = ${S}$ and $f(${a}) = ${A}$.`),
    ] };
  });
  G("t5-vary-differentiate-to-constant", "order-and-constant", 1, "5.12", "higher-derivatives", "Differentiate a polynomial until it is constant", ({ rng }) => {
    const n = rng.int(3, 5), a = rng.pick([1, 2, 3, 4, 5, -1, -2, -3]), c = [a, ...[...Array(n)].map(() => rng.int(-9, 9))], F = [1, 1, 2, 6, 24, 120][n];
    return { params: { c }, stem: `Let $f(x) = ${poly(c)}$.`, parts: [
      P("Find the smallest positive integer $n$ for which $f^{(n)}(x)$ is a constant.", 1, ans.int(n), `Each derivative lowers the degree by $1$. The degree is $${n}$, so $n = ${n}$.`),
      P("Find the value of this constant.", 1, ans.int(a * F), `Only the first term matters: $${num(a)} \\times ${[...Array(n)].map((_, i) => n - i).join(" \\times ")} = ${num(a * F)}$`),
    ] };
  });
  G("t5-vary-break-and-corner", "read-break-and-corner", 1, "5.12", "continuity differentiability", "Read from a graph where a function is not continuous or not differentiable", ({ rng }) => {
    const { p, brk, cor } = until(() => { const brk = rng.int(-3, 3), cor = rng.int(-3, 3); if (Math.abs(brk - cor) < 2) return null; const s = rng.sample([-2, -1, 0, 1, 2], 3), xs = [-5, Math.min(brk, cor), Math.max(brk, cor), 5], jump = rng.pick([-3, -2, 2, 3]); let y = rng.int(-3, 3); const p = []; for (let i = 0; i < 3; i++) { const y0 = y, y1 = y + s[i] * (xs[i + 1] - xs[i]); p.push([[xs[i], y0], [xs[i + 1], y1]]); y = y1 + (xs[i + 1] === brk ? jump : 0); } return p.flat().every(([, v]) => Math.abs(v) < 6) && { p, brk, cor }; }), k = p.findIndex((s) => s[1][0] === brk), L = p[k][1], R = p[k + 1][0], left = rng.bool();
    return { params: { p, brk, cor }, stem: "The graph of a function $f$ is made of three straight pieces. A hollow circle shows a point that is not on the graph.", graph: { x: [-6, 6], y: [-6, 6], xStep: 1, yStep: 1, functions: p.map((s) => ({ fn: { type: "pwl", points: s } })), points: [{ x: L[0], y: L[1], open: !left }, { x: R[0], y: R[1], open: left }], alt: "Three straight pieces, with one jump and one corner" }, parts: [
      P("Write down the value of $x$ at which $f$ is not continuous.", 1, ans.int(brk), `The graph jumps from one height to another at $x = ${num(brk)}$.`),
      P("Write down the value of $x$ at which $f$ is continuous but not differentiable.", 1, ans.int(cor), `At $x = ${num(cor)}$ the pieces join, but the gradient changes suddenly.`),
    ] };
  }, { rep: "graph" });
  G("t5-vary-limit-is-a-derivative", "recognise-and-evaluate", 2, "5.12", "first-principles limit-reasoning", "Recognise a limit as a derivative and find its value", ({ rng }) => {
    const LM = "\\displaystyle\\lim_{h \\to 0}", k = rng.int(0, 3), s = rng.int(2, 9), n = rng.int(3, 7), a = k === 0 ? rng.int(1, 3) : k === 1 ? s * s : k === 2 ? s : 0;
    const T = [[`(${a} + h)^{${n}} - ${num(a ** n)}`, `x^{${n}}`, n * a ** (n - 1), 1, `f'(x) = ${n}x^{${n - 1}}`, a], [`\\sqrt{${a} + h} - ${s}`, "\\sqrt{x}", 1, 2 * s, "f'(x) = \\dfrac{1}{2\\sqrt{x}}", a], [`\\dfrac{1}{${a} + h} - \\dfrac{1}{${a}}`, "\\dfrac{1}{x}", -1, a * a, "f'(x) = -\\dfrac{1}{x^{2}}", a], [`(1 + h)^{${n}}\\ln(1 + h)`, `x^{${n}}\\ln x`, 1, 1, `f'(x) = ${n}x^{${n - 1}}\\ln x + x^{${n - 1}}`, 1]][k];
    return { params: { k, n, a: T[5], s }, stem: `Consider the limit $${LM}${k === 2 ? `\\left(\\dfrac{1}{h}\\left(${T[0]}\\right)\\right)` : `\\dfrac{${T[0]}}{h}`}$. It is equal to $f'(a)$, where $f(x) = ${T[1]}$ and $a$ is a constant.`, parts: [
      P("Write down the value of $a$.", 1, ans.int(T[5]), `Compare with $f'(a) = ${LM}\\dfrac{f(a + h) - f(a)}{h}$.`, `The input is $${T[5]} + h$, so $a = ${T[5]}$.${k === 3 ? " Here $f(1) = 0$." : ""}`),
      P("Hence find the exact value of the limit.", 2, ans.frac(T[2], T[3]), `$${T[4]}$`, `At $x = ${T[5]}$ the value is $${q2(T[2], T[3])}$.`),
    ] };
  });
  G("t5-vary-difference-quotient-error", "quotient-error-and-step", 4, "5.12", "first-principles limit-reasoning", "Study how fast a difference quotient approaches a derivative", ({ rng }) => {
    const { b, h, q, e, d, r } = until(() => { const b = rng.pick([2, 3, 4, 5, 6, 7, 1.5, 2.5]), h = rng.pick([0.1, 0.2, 0.3, 0.4, 0.5]), f = (x) => (b ** x - 1) / x, L = Math.log(b), q = f(h), e = (100 * (q - L)) / L, d = rng.pick([0.01, 0.02, 0.05]); let lo = 1e-9, hi = 1; for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2; if (f(m) - L < d) lo = m; else hi = m; } return [q, e, lo].every(safe) && { b, h, q, e, d, r: lo }; });
    return { params: { b, h, d }, stem: `Let $f(x) = ${num(b)}^{x}$. The gradient of the graph at $x = 0$ is estimated by $Q(h) = \\dfrac{${num(b)}^{h} - 1}{h}$, where $h > 0$. The exact gradient is $\\ln ${num(b)}$.`, parts: [
      P(`Find $Q(${num(h)})$. Give your answer to three significant figures.`, 1, ans.sf(q), `$Q(${num(h)}) = \\dfrac{${num(b)}^{${num(h)}} - 1}{${num(h)}} = ${sf(q)}$`),
      P(`Find the percentage error of this estimate. Give your answer to three significant figures.`, 2, ans.sf(e), `$\\dfrac{${sf(q, 6)} - ${sf(Math.log(b), 6)}}{${sf(Math.log(b), 6)}} \\times 100\\% = ${sf(e)}\\%$`),
      P(`Find the value of $h$ for which $Q(h)$ is greater than the exact gradient by $${num(d)}$. Give your answer to three significant figures.`, 2, ans.sf(r), `Solve $\\dfrac{${num(b)}^{h} - 1}{h} = \\ln ${num(b)} + ${num(d)}$ on a GDC.`, `$h = ${sf(r)}$`),
    ] };
  });
  G("t5-vary-smooth-slide", "two-constants-for-smooth-join", 4, "5.12", "differentiability continuity", "Join two curves smoothly in a design", ({ rng }) => {
    const { H, u, c, a, b, ang } = until(() => { const H = rng.int(2, 9), u = rng.int(2, 6), c = rng.int(2, 6), g = (-H / u) * Math.exp(-c / u), a = g / (2 * c), b = H * Math.exp(-c / u) - a * c * c; const ang = Math.atan(-g); return [a, b, ang].every(safe) && { H, u, c, a, b, ang }; });
    return { params: { H, u, c }, stem: `The height of a slide, in metres, at a horizontal distance of $x$ metres is $f(x) = \\begin{cases} ax^{2} + b & 0 \\le x \\le ${c} \\\\ ${H}${EX}^{-\\frac{x}{${u}}} & x > ${c} \\end{cases}$ The slide has no jump and no corner at $x = ${c}$.`, parts: [
      P("Find the value of $a$. Give your answer to three significant figures.", 3, ans.sf(a), "The two derivatives must be equal at the join.", `$2a \\times ${c} = -${q2(H, u)}${EX}^{-${q2(c, u)}}$`, `$a = ${sf(a)}$`),
      P("Find the value of $b$. Give your answer to three significant figures.", 2, ans.sf(b), `The two heights must be equal: $${c * c}a + b = ${H}${EX}^{-${q2(c, u)}}$`, `With the unrounded value of $a$, $b = ${sf(b)}$.`),
      P(`Find the angle that the slide makes with the horizontal at $x = ${c}$. Give your answer in radians to three significant figures.`, 1, ans.sf(ang), `The size of the gradient there is $${q2(H, u)}${EX}^{-${q2(c, u)}} = ${sf(Math.tan(ang), 5)}$.`, `The angle is $\\arctan(${sf(Math.tan(ang), 5)}) = ${sf(ang)}$ radians.`),
    ] };
  }, { rep: "words" });
})(typeof window !== "undefined" ? window : globalThis);
