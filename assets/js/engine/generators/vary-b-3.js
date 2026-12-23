/* More kinds of question for long sessions on one subtopic: statistics and probability, 4.10 to 4.12.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-b-3.mjs, same ids. */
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
  const Pr = (s) => `\\mathrm{P}(${s})`, dd = (x) => Number(x.toFixed(6));
  const RES = [[1, -2, 0, 2, -1], [-1, 2, 0, -2, 1], [2, -1, -2, -1, 2], [-2, 1, 2, 1, -2], [1, 0, -2, 0, 1], [-1, 0, 2, 0, -1]];

  // ======== 4.10 ========
  // x is what is estimated, y is what is known
  const TWO = [{ x: "the number of hours that a student revises", y: "the test score of the student", ux: "hours", dy: "mark", ex: "revision time", c: [0.12, 0.15, 0.2, 0.25], d: [-6, 1], y0: [40, 88] },
    { x: "the volume of water in a tank, in litres", y: "the depth of the water, in centimetres", ux: "litres", dy: "centimetre of depth", ex: "volume", c: [2.4, 2.5, 3.2, 3.6], d: [-8, 9], y0: [20, 70] },
    { x: "the age of a tree, in years", y: "the height of the tree, in metres", ux: "years", dy: "metre of height", ex: "age", c: [1.8, 2.2, 2.5, 3.1], d: [-3, 5], y0: [6, 24] },
    { x: "the distance of a taxi journey, in kilometres", y: "the cost of the journey, in euros", ux: "kilometres", dy: "euro", ex: "distance", c: [0.35, 0.4, 0.45, 0.6], d: [-3, -1], y0: [12, 50] },
    { x: "the mass of a dog, in kilograms", y: "the daily amount of food, in grams, that the dog eats", ux: "kilograms", dy: "gram of food", ex: "mass", c: [0.05, 0.06, 0.08, 0.04], d: [-5, -1], y0: [180, 500] }];
  const line2 = (rng) => { const t = rng.pick(TWO), c = rng.pick(t.c), d = rng.nonzero(...t.d); return { t, c, d, y: rng.int(...t.y0) }; };
  L1("t4-vary-estimate-x-directly", "substitute-y", "equation", "4.10", ["predict-x"], "Use a regression line of x on y", ({ rng }) => {
    const { t, c, d, y } = line2(rng), v = dd(c * y + d);
    return { params: { c, d, y }, stem: `In a set of paired data, $x$ is ${t.x}, and $y$ is ${t.y}. The regression line of $x$ on $y$ is $x = ${lin(c, d, "y")}$.`, parts: [
      P(`Estimate the value of $x$ when $y = ${y}$.`, 2, ans.dec(v, mis(v, [(y - d) / c, `Replace $y$ by $${y}$, not $x$.`])), "This line gives $x$ directly from $y$.", `$x = ${num(c)}(${y}) ${signed(d)} = ${num(v)}$`),
    ] };
  });
  L1("t4-vary-coefficient-of-y", "interpret-coefficient", "words", "4.10", ["x-on-y-line"], "Interpret the coefficient in a regression line of x on y", ({ rng }) => {
    const { t, c, d } = line2(rng);
    return { params: { c, d }, stem: `In a set of paired data, $x$ is ${t.x}, and $y$ is ${t.y}. The regression line of $x$ on $y$ is $x = ${lin(c, d, "y")}$.`, parts: [
      P(`What does the number $${num(c)}$ mean?`, 1, ans.choice(rng, O([1, c], `When $y$ increases by $1$, the estimate of $x$ increases by $${num(c)}$.`), [O([-1, c], `When $x$ increases by $1$, the estimate of $y$ increases by $${num(c)}$.`, "This line estimates $x$ from $y$, so the change in $y$ comes first."), O([0, c], `When $y = 0$, the estimate of $x$ is $${num(c)}$.`, `The constant term, $${num(d)}$, is the estimate of $x$ when $y = 0$.`), O([1, 1 / c], `When $x$ increases by $${num(c)}$, the estimate of $y$ is doubled.`, "A gradient gives an increase by a fixed amount. It does not say that a value doubles.")]), `In $x = ${lin(c, d, "y")}$ the number multiplying $y$ is the change in $x$ for each increase of $1$ in $y$.`, `Here the estimated ${t.ex} increases by $${num(c)}$ ${t.ux} for each extra ${t.dy}.`),
    ] };
  });
  L1("t4-vary-lines-cross-at-mean", "mean-point-from-graph", "graph", "4.10", ["mean-point-intersection"], "Read the mean point where two regression lines cross", ({ rng }) => {
    const { mx, my, m1, m2 } = until(() => { const mx = rng.int(2, 8), my = rng.int(2, 8), [m1, m2] = rng.pick([[0.5, 1.5], [0.5, 2], [1, 2], [1, 3], [-0.5, -1.5], [-0.5, -2], [-1, -2], [-1, -3]]); return mx !== my && { mx, my, m1, m2 }; }), f = (m) => ({ type: "poly", coeffs: [my - m * mx, m] });
    return { params: {}, graph: { x: [0, 10], y: [0, 10], xStep: 1, yStep: 1, xLabel: "x", yLabel: "y", functions: [{ fn: f(m1) }, { fn: f(m2), dashed: true }], alt: "Two straight lines that cross at a point with whole-number coordinates, one solid and one dashed" }, stem: "The graph shows two regression lines for the same set of paired data. The solid line is the regression line of $y$ on $x$, and the dashed line is the regression line of $x$ on $y$.", parts: [
      P("Write down the mean of the $x$-values.", 1, ans.int(mx), "Both regression lines pass through the mean point, so it is the point where they cross.", `The lines cross at $(${mx},\\, ${my})$, so $\\bar{x} = ${mx}$.`),
      P("Write down the mean of the $y$-values.", 1, ans.int(my), `From the same point, $\\bar{y} = ${my}$.`),
    ] };
  });
  L1("t4-vary-known-y-in-range", "reliable-y-value", "words", "4.10", ["predict-x", "choose-line"], "Decide which known value of y gives a reliable estimate of x", ({ rng }) => {
    const x0 = rng.int(3, 10), x1 = x0 + rng.int(8, 14), y0 = x1 + rng.int(12, 25), y1 = y0 + rng.int(20, 40), o = (v, why) => O(v, `$y = ${v}$`, why);
    return { params: { y0, y1 }, stem: `In a sample of paired data, the values of $x$ go from $${x0}$ to $${x1}$ and the values of $y$ go from $${y0}$ to $${y1}$. The correlation is strong. The regression line of $x$ on $y$ is used to estimate $x$ for a known value of $y$.`, parts: [
      P("For which value of $y$ is the estimate of $x$ most reliable?", 1, ans.choice(rng, o(rng.int(y0 + 3, y1 - 3)), [o(rng.int(x0 + 1, x1 - 1), "This number is inside the range of the $x$-values, but it is a value of $y$."), o(y1 + rng.int(4, 9), "This is larger than every $y$-value in the sample."), o(y0 - rng.int(4, 7), "This is smaller than every $y$-value in the sample.")]), "The known value is a value of $y$, so compare it with the range of the $y$-values.", `Only one of the values satisfies $${y0} \\le y \\le ${y1}$. The others need extrapolation.`),
    ] };
  });
  L2("t4-vary-limits-without-extrapolation", "smallest-and-largest-estimate", "words", "4.10", ["predict-x"], "Find the range of estimates that need no extrapolation", ({ rng }) => {
    const { c, d, y0, y1, h } = until(() => { const c = rng.sign() * rng.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.8]), y0 = 5 * rng.int(4, 9), y1 = y0 + 5 * rng.int(5, 10), d = rng.int(2, 60), h = 5 * rng.int(2, 4); return c * y0 + d > 1 && c * y1 + d > 1 && { c, d, y0, y1, h }; }), a = dd(c * y0 + d), b = dd(c * y1 + d), lo = Math.min(a, b), hi = Math.max(a, b);
    return { params: { c, d, y0, y1, h }, stem: `The regression line of $x$ on $y$ for a set of paired data is $x = ${lin(c, d, "y")}$. The $y$-values in the data go from $${y0}$ to $${y1}$. The line is used to estimate $x$ only for values of $y$ inside this range, including the ends.`, parts: [
      P("Find the smallest estimate of $x$ that the line can give.", 2, ans.dec(lo, mis(lo, [hi, c < 0 ? "The coefficient of $y$ is negative, so the largest $y$ gives the smallest $x$." : "That is the largest estimate."])), c < 0 ? "The coefficient of $y$ is negative, so the smallest estimate comes from the largest value of $y$." : "The coefficient of $y$ is positive, so the smallest estimate comes from the smallest value of $y$.", `$x = ${num(c)}(${c < 0 ? y1 : y0}) ${signed(d)} = ${num(lo)}$`),
      P("Find the largest estimate of $x$ that the line can give.", 1, ans.dec(hi), `$x = ${num(c)}(${c < 0 ? y0 : y1}) ${signed(d)} = ${num(hi)}$`),
      P(`Find the change in the estimate of $x$ when $y$ increases by $${h}$.`, 1, ans.dec(dd(c * h), mis(c * h, [c * h + d, "The constant term does not affect a change."])), `$${num(c)} \\times ${h} = ${num(dd(c * h))}$`),
    ] };
  });
  L2("t4-vary-wrong-line-used", "find-mistake-and-correct", "words", "4.10", ["choose-line", "predict-x"], "Find the mistake in an estimate of x and correct it", ({ rng }) => {
    const g = until(() => { const mx = rng.int(8, 24), my = rng.int(20, 60), a = rng.pick([1.5, 2, 2.5, 3, 4]), c = rng.pick([0.2, 0.25, 0.3, 0.4, 0.5]), b = my - a * mx, d = dd(mx - c * my), y = my + rng.pick([-1, 1]) * rng.int(4, 12), x = (y - b) / a, v = dd(c * y + d); return a * c < 0.96 && a * c > 0.55 && b && d && Number.isInteger(2 * x) && x > 0 && v > 0 && Math.abs(x - v) > 0.3 && Math.abs(c * y - d - x) > 0.3 && y > 10 && { a, b, c, d, y, x, v, lo: my - 20, hi: my + 20 }; });
    const nm = rng.pick(["Maya", "Noah", "Sofia", "Ivan"]);
    const kind = rng.pick(["line", "calc", "ext"]), y0 = kind === "ext" ? g.hi + rng.int(10, 30) : g.y, bad = dd(g.c * g.y - g.d), xe = dd(g.c * y0 + g.d), use = kind === "line" ? "line" : "x";
    const o = [O("line", "The line used is the one for estimating $y$ from $x$.", "The line used gives $x$ from $y$, and this is the correct line."), O("calc", "The correct line is used, but the calculation is wrong.", kind === "line" ? "The equation is solved correctly. Look at which line is used." : "The substitution and the calculation are correct."), O("ext", "The known value of $y$ is outside the range of the data.", `$${g.y}$ is between $${g.lo}$ and $${g.hi}$.`), O("mean", "The mean point should have been used to find the line.", "Both lines are given, so the mean point is not needed.")];
    return { params: { c: g.c, d: g.d, y: g.y, a: g.a, b: g.b, lo: g.lo, hi: g.hi, y0 }, stem: `For a set of paired data, the regression line of $y$ on $x$ is $y = ${lin(g.a, g.b)}$ and the regression line of $x$ on $y$ is $x = ${lin(g.c, g.d, "y")}$. The values of $y$ in the data go from $${g.lo}$ to $${g.hi}$. ${nm} wants to estimate $x$ when $y = ${y0}$ and writes: ${use === "line" ? `$${g.y} = ${lin(g.a, g.b)}$, so $x = ${num(g.x)}$.` : `$x = ${num(g.c)}(${y0}) ${signed(kind === "calc" ? -g.d : g.d)} = ${num(kind === "calc" ? bad : xe)}$.`}`, parts: [
      P(`What is wrong with ${nm}'s estimate?`, 1, ans.choice(rng, o.find((x) => x.value === kind), o.filter((x) => x.value !== kind)), ...(kind === "line" ? [`The value of $x$ is unknown, so the regression line of $x$ on $y$ is needed. ${nm} used the regression line of $y$ on $x$.`] : kind === "calc" ? ["The regression line of $x$ on $y$ is the correct line, because $x$ is unknown.", `The constant in this line is $${num(g.d)}$, but ${nm} used $${num(-g.d)}$.`] : ["The correct line is used and the calculation is correct.", `But $${y0}$ is greater than $${g.hi}$, so this is extrapolation and the estimate is not reliable.`])),
      P(`Find a reliable estimate of $x$ when $y = ${g.y}$.`, 2, ans.dec(g.v, mis(g.v, [g.x, "Use the regression line of $x$ on $y$."])), "Use the regression line of $x$ on $y$, because $x$ is unknown.", `$x = ${num(g.c)}(${g.y}) ${signed(g.d)}$`, `$x = ${num(g.v)}$`),
    ] };
  });
  L2("t4-vary-missing-x-in-data", "x-value-from-line", "table", "4.10", ["mean-point-intersection", "x-on-y-line"], "Use two regression lines to find a missing x-value", ({ rng }) => {
    const { a, b, c, d, mx, my, xs, i, y0, v } = until(() => { const [a, c] = rng.pick([[2, 0.4], [0.5, 1.5], [1, 0.8], [1, 0.5], [2, 0.25], [1.5, 0.5], [0.5, 1], [4, 0.2], [3, 0.25], [2, 0.3]]), mx = rng.int(8, 24), my = rng.int(15, 60), b = dd(my - a * mx), d = dd(mx - c * my), w = rng.int(1, 3), e = rng.shuffle(rng.pick([[-3, -1, 0, 1, 3], [-4, -1, 0, 2, 3], [-3, -2, 0, 1, 4], [-4, -2, 1, 2, 3], [-3, -2, -1, 2, 4]])), xs = e.map((k) => mx + k * w), y0 = my + rng.sign() * rng.pick([4, 5, 8, 10]), v = dd(c * y0 + d), i = rng.int(0, 4); return b && d && y0 > 2 && Math.min(...xs) > 0 && xs[i] !== mx && Math.abs((y0 - b) / a - v) > 0.4 && { a, b, c, d, mx, my, xs, i, y0, v }; }), rest = sum(xs) - xs[i], t = dd(1 - a * c);
    return { params: { a, b, c, d, y0, xs: xs.map((x, j) => (j === i ? null : x)) }, stem: `Five pairs of values of $x$ and $y$ were recorded. The table shows the values of $x$, but one of them is missing and is called $p$. The regression line of $y$ on $x$ is $y = ${lin(a, b)}$ and the regression line of $x$ on $y$ is $x = ${lin(c, d, "y")}$. Both lines were found from all five pairs.`, table: { head: ["Pair", "First", "Second", "Third", "Fourth", "Fifth"], rows: [["$x$", ...xs.map((x, j) => (j === i ? "$p$" : `$${x}$`))]] }, parts: [
      P("Find the value of $p$.", 3, ans.int(xs[i], mis(xs[i], [mx, "That is the mean of the $x$-values. Use it to find the total."])), "Both regression lines pass through the mean point, so it is where the lines meet.", `Substitute the first equation into the second: $x = ${num(c)}(${lin(a, b)}) ${signed(d)}$`, `$${num(t)}x = ${num(dd(c * b + d))}$, so $\\bar{x} = ${mx}$.`, `The five values of $x$ add to $5 \\times ${mx} = ${5 * mx}$, so $p = ${5 * mx} - ${rest} = ${xs[i]}$.`),
      P(`The value $y = ${y0}$ is within the range of the data. Use the appropriate line to estimate $x$ when $y = ${y0}$.`, 1, ans.dec(v, mis(v, [(y0 - b) / a, "That uses the line of $y$ on $x$. Use the line that gives $x$ from $y$."])), `$x$ is unknown, so use the line of $x$ on $y$: $x = ${num(c)}(${y0}) ${signed(d)} = ${num(v)}$`),
    ] };
  });
  L3("t4-vary-missing-pair-from-two-lines", "two-values-from-lines", "table", "4.10", ["mean-point-intersection"], "Use both regression lines to complete a table of data", ({ rng }) => {
    const g = until(() => {
      const h = rng.int(1, 2), m = rng.int(2 * h + 2, 16), a = rng.pick([1, 2, 3, -1, -2, -3]), b = a > 0 ? rng.int(-5, 20) : rng.int(-a * (m + 2 * h) + 5, -a * (m + 2 * h) + 25), e = rng.pick(RES), k = rng.int(1, 2), xs = [-2, -1, 0, 1, 2].map((t) => m + t * h), ys = xs.map((x, j) => a * x + b + k * e[j]);
      const sxx = 10 * h * h, see = k * k * sum(e.map((t) => t * t)), cn = a * sxx, cd = a * a * sxx + see, q = cd / gcd(cn, cd), my = a * m + b, c = cn / cd, d = m - c * my, i = rng.int(0, 4), j = rng.int(0, 4);
      return b && ys.every((y) => y > 0) && [2, 4, 5, 10].includes(q) && c * a > 0.6 && Math.abs(d * 10 - Math.round(d * 10)) < 1e-9 && Math.abs(d) > 0.01 && i !== j && { a, b, c: dd(c), d: dd(d), m, my, xs, ys, i, j };
    });
    const ord = rng.shuffle([0, 1, 2, 3, 4]), { a, b, c, d, m, my, xs, ys, i, j } = g, k0 = dd(c * b + d), k1 = dd(1 - c * a);
    return { params: { a, b, c, d, xs: xs.map((x, t) => (t === i ? null : x)), ys: ys.map((y, t) => (t === j ? null : y)) }, stem: `The table shows five pairs of values of $x$ and $y$, where $p$ and $q$ are unknown. For all five pairs, the regression line of $y$ on $x$ is $y = ${lin(a, b)}$ and the regression line of $x$ on $y$ is $x = ${lin(c, d, "y")}$.`, table: { head: ["$x$", ...ord.map((t) => (t === i ? "$p$" : `$${xs[t]}$`))], rows: [["$y$", ...ord.map((t) => (t === j ? "$q$" : `$${ys[t]}$`))]] }, parts: [
      P("Find the mean of the $x$-values.", 3, ans.int(m), "Both lines pass through the mean point, so solve the two equations together.", `$x = ${num(c)}(${lin(a, b)}) ${signed(d)}$`, `$${num(k1)}x = ${num(k0)}$, so $\\bar{x} = ${m}$.`),
      P("Find the value of $p$.", 1, ans.int(xs[i]), `$p = 5 \\times ${m} - ${sum(xs) - xs[i]} = ${xs[i]}$`),
      P("Find the value of $q$.", 2, ans.int(ys[j]), `$\\bar{y} = ${Math.abs(a) === 1 ? a * m : `${a}(${m})`} ${signed(b)} = ${my}$`, `$q = 5 \\times ${my} - ${sum(ys) - ys[j]} = ${ys[j]}$`),
    ] };
  });
  L3("t4-vary-unknown-constant-in-line", "constant-then-two-estimates", "words", "4.10", ["mean-point-intersection", "choose-line", "predict-x"], "Find the constant in a regression line, then choose the right line twice", ({ rng }) => {
    const g = until(() => { const a = rng.pick([2, 3, 4, 5]), [n, q] = rng.pick([[1, 4], [1, 5], [1, 3], [2, 5], [1, 6], [2, 9], [3, 10], [1, 2]]), mx = rng.int(8, 20), b = rng.int(2, 30), my = a * mx + b, dn = mx * q - n * my, X = mx + rng.sign() * rng.int(1, 4), Y = my + q * rng.sign() * rng.int(1, 3); return (a * n) / q < 0.95 && (a * n) / q > 0.6 && dn % q === 0 && dn && Y > 0 && { a, b, n, q, mx, my, d: dn / q, X, Y }; });
    const { a, b, n, q, mx, my, d, X, Y } = g, cy = n === 1 ? `\\dfrac{y}{${q}}` : `\\dfrac{${n}y}{${q}}`;
    return { params: { a, b, n, q, mx, X, Y }, stem: `For a set of paired data with strong correlation, the regression line of $y$ on $x$ is $y = ${lin(a, b)}$ and the regression line of $x$ on $y$ is $x = ${cy} + d$, where $d$ is a constant. The mean of the $x$-values is $${mx}$.`, parts: [
      P("Find the mean of the $y$-values.", 1, ans.int(my), `Both lines pass through the mean point: $\\bar{y} = ${a}(${mx}) ${signed(b)} = ${my}$`),
      P("Find the value of $d$.", 2, ans.int(d), `$${mx} = \\dfrac{${n === 1 ? "" : n + " \\times "}${my}}{${q}} + d$`, `$d = ${mx} - ${frac(n * my, q)} = ${d}$`),
      P(`Estimate the value of $x$ when $y = ${Y}$, a value inside the range of the data.`, 2, ans.int((n * Y) / q + d, mis((n * Y) / q + d, [(Y - b) / a, "To estimate $x$, use the regression line of $x$ on $y$."])), "The unknown is $x$, so use the regression line of $x$ on $y$.", `$x = \\dfrac{${n === 1 ? "" : n + " \\times "}${Y}}{${q}} ${signed(d)} = ${(n * Y) / q + d}$`),
      P(`Estimate the value of $y$ when $x = ${X}$, a value inside the range of the data.`, 1, ans.int(a * X + b), `The unknown is $y$, so use the regression line of $y$ on $x$: $y = ${a}(${X}) ${signed(b)} = ${a * X + b}$`),
    ] };
  });
  L4("t4-vary-model-output-to-x", "model-then-x-on-y", "table", "4.10", ["x-on-y-line", "choose-line", "predict-x"], "Use the output of a model in a regression line of x on y", ({ rng }) => {
    const [xt, yt, slope, base, model] = rng.pick([["the volume of water in a tank, in litres", "the depth of the water, in centimetres", 0.4, 4, "Water leaks out of the tank."], ["the mass of salt in a solution, in grams", "the reading on a meter", 0.55, 6, "The solution is slowly diluted."], ["the number of people in a hall", "the noise level reading in the hall", 0.35, 12, "People leave the hall."]]);
    const g = until(() => { const xs = rng.sample([20, 28, 35, 41, 52, 58, 66, 73, 80, 89, 95, 104, 112], 8), ys = xs.map((x) => Math.round((base + slope * x) * 10 + rng.int(-28, 28)) / 10), n = 8, X = sum(xs) / n, Y = sum(ys) / n, c = sum(xs.map((x, i) => (x - X) * (ys[i] - Y))) / sum(ys.map((y) => (y - Y) ** 2)), d = X - c * Y, A = rng.int(45, 60), k = rng.pick([0.03, 0.04, 0.05, 0.06]), t = rng.int(4, 14), y = A * Math.exp(-k * t); return y > Math.min(...ys) + 2 && y < Math.max(...ys) - 2 && Math.abs(d) > 1 && { xs, ys, c, d, A, k, t, y, v: c * y + d }; });
    return { params: { xs: g.xs, ys: g.ys, A: g.A, k: g.k, t: g.t }, stem: `The table shows eight pairs of measurements, where $x$ is ${xt}, and $y$ is ${yt}. ${model} At time $t$ minutes after this starts, the value of $y$ is modelled by $y = ${g.A}\\mathrm{e}^{-${num(g.k)}t}$.`, table: { head: ["$x$", ...g.xs.map((x) => `$${x}$`)], rows: [["$y$", ...g.ys.map((y) => `$${y.toFixed(1)}$`)]] }, parts: [
      P("The regression line of $x$ on $y$ is $x = ay + b$. Find the value of $a$.", 2, ans.sf(g.c), "Enter the $y$-values as the explanatory variable and the $x$-values as the response variable.", `$a = ${sf(g.c)}$`),
      P("Find the value of $b$.", 1, ans.sf(g.d), `$b = ${sf(g.d)}$`),
      P(`Find the value of $y$ given by the model when $t = ${g.t}$.`, 1, ans.sf(g.y), `$y = ${g.A}\\mathrm{e}^{-${num(g.k)} \\times ${g.t}} = ${sf(g.y)}$`),
      P(`Hence estimate the value of $x$ when $t = ${g.t}$.`, 2, ans.sf(g.v), "Use the unrounded values of $a$, $b$ and $y$.", `$x = ${sf(g.c, 5)} \\times ${sf(g.y, 5)} ${g.d < 0 ? "-" : "+"} ${sf(Math.abs(g.d), 5)} = ${sf(g.v)}$`),
    ] };
  });

  // ======== 4.11 ========
  const WHO = [["student", "plays tennis", "T", "swims", "S"], ["customer", "buys bread", "B", "buys milk", "M"], ["passenger", "has a bicycle", "C", "travels at night", "N"], ["employee", "works from home", "H", "is a manager", "M"], ["house", "has a garden", "G", "has solar panels", "S"], ["patient", "has a cough", "C", "has a fever", "F"], ["driver", "owns an electric car", "K", "lives in the city", "L"]];
  L1("t4-vary-conditional-notation", "words-to-notation", "words", "4.11", ["conditional-formula"], "Turn words into conditional probability notation", ({ rng }) => {
    const w = rng.pick(WHO), flip = rng.bool(), [ta, A, tb, B] = flip ? [w[3], w[4], w[1], w[2]] : [w[1], w[2], w[3], w[4]], kind = rng.pick(["cond", "cond2", "and"]), one = `a ${w[0]}`.replace(/^a ([aeiou])/, "an $1");
    const text = { cond: `The probability that ${one} who ${ta} also ${tb}`, cond2: `Among those who ${ta.replace(/^(\w+?)(s)\b/, (m, a) => ({ plays: "play", buys: "buy", has: "have", works: "work", owns: "own", swims: "swim", travels: "travel", is: "are", lives: "live" }[m]))}, the proportion that also ${tb.replace(/^\w+/, (m) => ({ plays: "play", buys: "buy", has: "have", works: "work", owns: "own", swims: "swim", travels: "travel", is: "are", lives: "live" }[m]))}`.replace("are a manager", "are managers"), and: `The probability that a randomly chosen ${w[0]} ${ta} and ${tb}` }[kind];
    const all = { BA: O("BA", `$${Pr(`${B} \\mid ${A}`)}$`), AB: O("AB", `$${Pr(`${A} \\mid ${B}`)}$`), and: O("and", `$${Pr(`${A} \\cap ${B}`)}$`), or: O("or", `$${Pr(`${A} \\cup ${B}`)}$`) }, key = kind === "and" ? "and" : "BA";
    const why = { BA: `This is only about a ${w[0]} known to be in group $${A}$.`, AB: `The condition comes after the bar. This is about a ${w[0]} known to be in group $${B}$.`, and: `This is about every ${w[0]}, but the words are only about group $${A}$.`, or: "This is the probability of one, the other or both." };
    return { params: { kind }, stem: `One ${w[0]} is chosen at random. Let $${A}$ be the event that the ${w[0]} ${ta}, and let $${B}$ be the event that the ${w[0]} ${tb}. Consider this description: "${text}".`, parts: [
      P("Which probability does it describe?", 1, ans.choice(rng, all[key], Object.keys(all).filter((k) => k !== key).map((k) => ({ ...all[k], why: why[k] }))), kind === "and" ? `Both events happen, and nothing is known in advance, so this is $${Pr(`${A} \\cap ${B}`)}$.` : `It is already known that event $${A}$ happens, so $${A}$ goes after the bar.`, `The answer is ${all[key].text}.`),
    ] };
  });
  L1("t4-vary-independent-given", "condition-changes-nothing", "words", "4.11", ["test-independence", "conditional-formula"], "Use what independence says about a conditional probability", ({ rng }) => {
    const { p, q } = until(() => { const p = rng.int(5, 90), q = rng.int(5, 90); return Math.abs(p - q) > 5 && p + q !== 100 && p !== 50 && q !== 50 && { p, q }; }), [a, b, A, B] = rng.pick([["it rains tomorrow", "a coin shows heads twice in a row", "R", "H"], ["a train is late", "a traveller has a red bag", "L", "R"], ["a battery fails", "a second battery from another box fails", "F", "G"], ["a dart hits the target", "the next dart hits the target", "H", "N"]]);
    const x = p / 100, y = q / 100, neg = rng.bool();
    return { params: { x, y, neg }, stem: `The events $${A}$ and $${B}$ are independent. It is given that $${Pr(A)} = ${num(x)}$ and $${Pr(B)} = ${num(y)}$.`, parts: [
      P(`Write down the value of $${Pr(`${A} \\mid ${neg ? B + "'" : B}`)}$.`, 1, ans.dec(x, mis(x, [x * y, `That is $${Pr(`${A} \\cap ${B}`)}$. Think about what independence means.`], [y, `That is the probability of $${B}$.`])), `The events are independent, so knowing whether $${B}$ happens does not change the probability of $${A}$.`, `$${Pr(`${A} \\mid ${neg ? B + "'" : B}`)} = ${Pr(A)} = ${num(x)}$`),
      P(`Write down the value of $${Pr(`${B}' \\mid ${A}`)}$.`, 1, ans.dec(dd(1 - y), mis(1 - y, [y, `That is the probability of $${B}$, not of $${B}'$.`])), `$${Pr(`${B}' \\mid ${A}`)} = ${Pr(`${B}'`)} = 1 - ${num(y)} = ${num(dd(1 - y))}$`),
    ] };
  });
  L1("t4-vary-certain-or-impossible", "relation-to-conditional", "words", "4.11", ["conditional-formula"], "Find a conditional probability from how two events are related", ({ rng }) => {
    const n = rng.pick([12, 20, 24, 30]), [A, B, kind] = rng.pick([["a multiple of $3$", "a multiple of $6$", 1], ["an even number", "a multiple of $4$", 1], ["greater than $5$", "greater than $8$", 1], ["an odd number", "a multiple of $4$", 0], ["less than $4$", "a multiple of $5$", 0], ["a prime number", "a multiple of $4$", 0], ["a multiple of $5$", "a multiple of $10$", 1], ["a square number", "a multiple of $7$", 0]]);
    const T = { "a multiple of $3$": (x) => x % 3 === 0, "a multiple of $6$": (x) => x % 6 === 0, "an even number": (x) => x % 2 === 0, "a multiple of $4$": (x) => x % 4 === 0, "greater than $5$": (x) => x > 5, "greater than $8$": (x) => x > 8, "an odd number": (x) => x % 2 === 1, "less than $4$": (x) => x < 4, "a multiple of $5$": (x) => x % 5 === 0, "a prime number": (x) => x > 1 && [2, 3, 5].every((p) => x === p || x % p), "a multiple of $10$": (x) => x % 10 === 0, "a square number": (x) => Number.isInteger(Math.sqrt(x)), "a multiple of $7$": (x) => x % 7 === 0 };
    const all = [...Array(n)].map((_, i) => i + 1), ca = all.filter(T[A]).length, cb = all.filter(T[B]).length;
    return { params: { n, A, B }, stem: `An integer is chosen at random from the integers from $1$ to $${n}$, inclusive. Let $A$ be the event that it is ${A}, and let $B$ be the event that it is ${B}.`, parts: [
      P(`What is the value of $${Pr("A \\mid B")}$?`, 1, ans.choice(rng, O(kind, `$${kind}$`), [O(1 - kind, `$${1 - kind}$`, kind ? "This would mean that $A$ and $B$ cannot happen together." : "This would mean that $A$ always happens when $B$ happens."), O(ca / n, `$${frac(ca, n)}$`, `That is $${Pr("A")}$. The condition gives extra information.`), O(cb / n, `$${frac(cb, n)}$`, `That is $${Pr("B")}$.`)]), `The numbers in $B$ are $${all.filter(T[B]).join(",\\; ")}$.`, kind ? "Every one of them is also in $A$, so $A$ is certain when $B$ happens." : "None of them is in $A$, so $A$ cannot happen when $B$ happens.", `$${Pr("A \\mid B")} = ${kind}$`),
    ] };
  });
  L2("t4-vary-two-conditionals", "event-from-both-conditionals", "equation", "4.11", ["multiplication-rule", "conditional-formula"], "Use both conditional probabilities to find another probability", ({ rng }) => {
    const { a, b, ab, ba, m } = until(() => { const ba = rng.int(2, 9), ab = rng.int(2, 9), a = rng.int(2, 9), m = (a * ba) / 100, b = (10 * m) / ab; return ab !== ba && ab !== a && Math.abs(b * 100 - Math.round(b * 100)) < 1e-9 && b < 0.95 && b > m && a / 10 + b - m < 0.97 && Math.abs(b - a / 10) > 0.02 && { a: a / 10, b: dd(b), ab: ab / 10, ba: ba / 10, m: dd(m) }; });
    return { params: { a, ab, ba }, stem: `For two events $A$ and $B$, $${Pr("A")} = ${num(a)}$, $${Pr("B \\mid A")} = ${num(ba)}$ and $${Pr("A \\mid B")} = ${num(ab)}$.`, parts: [
      P(`Find $${Pr("A \\cap B")}$.`, 1, ans.dec(m), `$${Pr("A \\cap B")} = ${Pr("A")} \\times ${Pr("B \\mid A")} = ${num(a)} \\times ${num(ba)} = ${num(m)}$`),
      P(`Find $${Pr("B")}$.`, 2, ans.dec(b, mis(b, [m * ab, "Divide by the conditional probability. Do not multiply."])), `$${Pr("A \\mid B")} = \\dfrac{${Pr("A \\cap B")}}{${Pr("B")}}$`, `$${Pr("B")} = \\dfrac{${num(m)}}{${num(ab)}} = ${num(b)}$`),
      P(`Find $${Pr("A \\cup B")}$.`, 1, ans.dec(dd(a + b - m)), `$${num(a)} + ${num(b)} - ${num(m)} = ${num(dd(a + b - m))}$`),
    ] };
  });
  L2("t4-vary-given-neither", "conditional-of-complements", "words", "4.11", ["conditional-formula"], "Find a conditional probability of two complements", ({ rng }) => {
    const w = rng.pick(WHO), { a, b, m } = until(() => { const a = rng.int(25, 75), b = rng.int(25, 75), m = rng.int(8, Math.min(a, b) - 6); return a + b - m < 92 && a + b - m > 40 && Math.abs(a - b) > 4 && Math.abs(100 * m - a * b) > 150 && { a, b, m }; }), [, ta, A, tb, B] = w, u = a + b - m, D = (x) => num(x / 100);
    return { params: { a, b, m }, stem: `One ${w[0]} is chosen at random. Let $${A}$ be the event that the ${w[0]} ${ta}, and let $${B}$ be the event that the ${w[0]} ${tb}. It is given that $${Pr(A)} = ${D(a)}$, $${Pr(B)} = ${D(b)}$ and $${Pr(`${A} \\cap ${B}`)} = ${D(m)}$.`, parts: [
      P(`Find $${Pr(`${A} \\cup ${B}`)}$.`, 1, ans.dec(u / 100), `$${D(a)} + ${D(b)} - ${D(m)} = ${D(u)}$`),
      P(`Find $${Pr(`${A}' \\cap ${B}'`)}$.`, 1, ans.dec((100 - u) / 100), `Neither event happens, so this is the complement of the union: $1 - ${D(u)} = ${D(100 - u)}$`),
      P(`Find $${Pr(`${A}' \\mid ${B}'`)}$.`, 2, ans.frac(100 - u, 100 - b, mis((100 - u) / (100 - b), [(100 - u) / (100 - a), `The condition is $${B}'$, so divide by $${Pr(`${B}'`)}$.`], [1 - m / b, `Subtracting $${Pr(`${A} \\mid ${B}`)}$ from $1$ gives $${Pr(`${A}' \\mid ${B}`)}$. The condition stays the same.`])), `$${Pr(`${A}' \\mid ${B}'`)} = \\dfrac{${Pr(`${A}' \\cap ${B}'`)}}{${Pr(`${B}'`)}}$`, `$= \\dfrac{${D(100 - u)}}{${D(100 - b)}} = ${frac(100 - u, 100 - b)}$`),
    ] };
  });
  L3("t4-vary-unknown-first-branch", "x-from-total-probability", "words", "4.11", ["reverse-conditional", "conditional-formula"], "Find an unknown first branch of a tree, then reverse the condition", ({ rng }) => {
    const [S, A, nA, B, sa, sb] = rng.pick([["A factory has two machines, $\\mathrm{M}$ and $\\mathrm{N}$.", "is made by machine $\\mathrm{M}$", "is made by machine $\\mathrm{N}$", "is red", "toy", "toys"], ["A shop buys apples from two farms, $\\mathrm{M}$ and $\\mathrm{N}$.", "comes from farm $\\mathrm{M}$", "comes from farm $\\mathrm{N}$", "has a leaf on it", "apple", "apples"], ["A website sends its messages through two servers, $\\mathrm{M}$ and $\\mathrm{N}$.", "goes through server $\\mathrm{M}$", "goes through server $\\mathrm{N}$", "contains a picture", "message", "messages"]]);
    const { u, r, s, t } = until(() => { const u = rng.int(1, 9), r = rng.int(1, 9), s = rng.int(1, 9); return Math.abs(r - s) > 1 && u !== 5 && { u, r, s, t: u * r + (10 - u) * s }; }), F = (x) => frac(x, 10), g = gcd(10 * (r - s), t - 10 * s);
    return { params: { r, s, t }, stem: `${S} The probability that a ${sa} ${A} is $x$, and otherwise it ${nA}. If a ${sa} ${A}, the probability that it ${B} is $${F(r)}$. If it ${nA}, the probability that it ${B} is $${F(s)}$. Overall, the probability that a ${sa} ${B} is $${frac(t, 100)}$.`.replace(/\ba apple/g, "an apple"), parts: [
      P("Find the value of $x$.", 3, ans.frac(u, 10), "Add the two routes that lead to this result.", `$${coef([r, 10], "x")} + ${frac(s, 10)}(1 - x) = ${frac(t, 100)}$`.replace(/(\\dfrac\{\d+\}\{\d+\})\(1 - x\)/, "$1\\left(1 - x\\right)"), `$${r * 10}x + ${s * 10} - ${s * 10}x = ${t}$`, `$${coef(r > s ? (10 * (r - s)) / g : (10 * (s - r)) / g, "x")} = ${Math.abs((t - 10 * s) / g)}$, so $x = ${F(u)}$.`),
      P(`Given that a ${sa} ${B}, find the probability that it ${A}.`.replace(/\ba apple/g, "an apple"), 3, ans.frac(u * r, t, mis((u * r) / t, [r / 10, "That is the probability with the condition the other way round."])), `The probability of both is $${F(u)} \\times ${F(r)} = ${frac(u * r, 100)}$.`, `Divide by the probability of the condition: $${frac(u * r, 100)} \\div ${frac(t, 100)}$`, `$= ${frac(u * r, t)}$`),
    ] };
  });
  L3("t4-vary-independence-quadratic", "p-from-independent-product", "equation", "4.11", ["independence-unknown", "test-independence"], "Use independence to form and solve a quadratic", ({ rng }) => {
    const { n, p, q, dn } = until(() => { const n = rng.pick([4, 5, 6, 8, 10]), p = rng.int(1, n - 2), q = rng.int(p + 1, n - 1); return p + q !== n && { n, p, q, dn: q - p }; }), pr = frac(p, n), a = n * n / gcd(gcd(n * n, dn * n), p * q), b = (dn * n) / gcd(gcd(n * n, dn * n), p * q), c = (p * q) / gcd(gcd(n * n, dn * n), p * q);
    return { params: { n, dn, m: p * q }, stem: `The events $A$ and $B$ are independent. It is given that $${Pr("A")} = p$, $${Pr("B")} = p + ${frac(dn, n)}$ and $${Pr("A \\cap B")} = ${frac(p * q, n * n)}$.`, parts: [
      P("Find the value of $p$.", 4, ans.frac(p, n, { misconceptions: [{ value: -q / n, text: "This solves the quadratic, but a probability cannot be negative." }] }), "The events are independent, so multiply their probabilities.", `$p\\left(p + ${frac(dn, n)}\\right) = ${frac(p * q, n * n)}$`, `$${poly([a, b, -c], "p")} = 0$`, `$p = ${pr}$ or $p = ${frac(-q, n)}$. A probability cannot be negative, so $p = ${pr}$.`),
      P(`Find $${Pr("A \\cup B")}$.`, 2, ans.frac((p + q) * n - p * q, n * n), `$${Pr("B")} = ${pr} + ${frac(dn, n)} = ${frac(q, n)}$`, `$${pr} + ${frac(q, n)} - ${frac(p * q, n * n)} = ${frac((p + q) * n - p * q, n * n)}$`),
      P(`Write down the value of $${Pr("B \\mid A'")}$.`, 1, ans.frac(q, n), `$A'$ and $B$ are also independent, so $${Pr("B \\mid A'")} = ${Pr("B")} = ${frac(q, n)}$.`),
    ] };
  });
  L4("t4-vary-normal-given-then-binomial", "conditional-normal-group", "words", "4.11", ["conditional-distributions", "conditional-formula"], "Find a conditional normal probability, then use it for a group", ({ rng }) => {
    const [thing, one, word, unit, use, lo, hi, sl, sh] = rng.pick([["masses of melons", "melon", "mass", "grams", "sold", 1100, 1500, 90, 180], ["lengths of metal rods", "rod", "length", "millimetres", "used", 300, 420, 6, 15], ["volumes of juice in bottles", "bottle", "volume", "millilitres", "sold", 500, 520, 6, 12], ["lifetimes of batteries", "battery", "lifetime", "hours", "sold", 60, 95, 5, 11]]);
    const g = until(() => { const mu = rng.int(lo, hi), s = rng.int(sl, sh), a = Math.round(mu - s * (0.4 + rng.next())), b = Math.round(mu + s * (0.2 + 0.9 * rng.next())), pa = 1 - phi((a - mu) / s), pb = 1 - phi((b - mu) / s), n = rng.int(4, 8), k = rng.int(1, 3); return b > a + 2 && { mu, s, a, b, pa, pb, n, k, c: pb / pa, v: pmf(n, pb / pa, k) }; });
    return { params: { mu: g.mu, s: g.s, a: g.a, b: g.b, n: g.n, k: g.k }, stem: `The ${thing}, in ${unit}, are normally distributed with mean $${g.mu}$ and standard deviation $${g.s}$. Any ${one} with a ${word} less than $${num(g.a)}$ ${unit} is rejected, and all the others are ${use}. Let $X$ be the ${word}, in ${unit}, of a randomly chosen ${one}.`, parts: [
      P(`Find the probability that a randomly chosen ${one} is rejected.`, 1, ans.sf(1 - g.pa), `$${Pr(`X < ${num(g.a)}`)} = ${sf(1 - g.pa)}$`),
      P(`Given that a ${one} is ${use}, find the probability that its ${word} is more than $${num(g.b)}$ ${unit}.`, 3, ans.sf(g.c, 3, mis(g.c, [g.pb, `The ${one} is known to be ${use}, so divide by the probability of that.`])), `$${Pr(`X > ${num(g.b)} \\mid X \\ge ${num(g.a)}`)} = \\dfrac{${Pr(`X > ${num(g.b)}`)}}{${Pr(`X \\ge ${num(g.a)}`)}}$`, `$= \\dfrac{${sf(g.pb, 5)}}{${sf(g.pa, 5)}} = ${sf(g.c)}$`),
      P(`From those that are ${use}, $${g.n}$ are chosen at random. Find the probability that exactly $${g.k}$ of them ${g.k === 1 ? "has" : "have"} a ${word} more than $${num(g.b)}$ ${unit}.`, 2, ans.sf(g.v), `Use the binomial distribution with $n = ${g.n}$ and $p = ${sf(g.c, 5)}$.`, `The probability is $${sf(g.v)}$.`),
    ] };
  });

  // ======== 4.12 ========
  const TESTS = ["test score", "height, in centimetres,", "reaction time, in milliseconds,", "mass, in kilograms,"];
  L1("t4-vary-meaning-of-z", "interpret-z", "words", "4.12", ["z-score"], "Say what a z-value means", ({ rng }) => {
    const z = rng.sign() * rng.pick([0.5, 0.8, 1.2, 1.5, 1.8, 2.1, 2.5]), a = num(Math.abs(z)), s = z > 0 ? "above" : "below", o = z > 0 ? "below" : "above", w = rng.pick(TESTS), nm = rng.pick(["Aisha", "Jonas", "Mei", "Pablo"]);
    return { params: { z }, stem: `In a large group, the ${w} is normally distributed. The value for ${nm} has the standardised value $z = ${num(z)}$.`, parts: [
      P("What does this tell you?", 1, ans.choice(rng, O([Math.sign(z), "sd"], `The value is $${a}$ standard deviations ${s} the mean.`), [O([-Math.sign(z), "sd"], `The value is $${a}$ standard deviations ${o} the mean.`, `A ${z > 0 ? "positive" : "negative"} value of $z$ means that the value is ${s} the mean.`), O([Math.sign(z), "unit"], `The value is $${a}$ units ${s} the mean.`, "$z$ counts standard deviations, not the units of the measurement."), O([Math.sign(z), "pc"], `The value is $${a}\\%$ ${s} the mean.`, "$z$ is not a percentage.")]), "$z = \\dfrac{x - \\mu}{\\sigma}$ gives the distance from the mean, counted in standard deviations.", `$z$ is ${z > 0 ? "positive" : "negative"}, so the value is ${s} the mean by $${a}$ standard deviations.`),
    ] };
  });
  L1("t4-vary-most-unusual", "largest-distance", "words", "4.12", ["compare-z", "z-score"], "Use z-values to decide which result is most unusual", ({ rng }) => {
    const most = rng.bool(0.6), s = rng.sign(), big = rng.int(21, 29) / 10, zs = [-s * big, (s * rng.int(14, 19)) / 10, (rng.sign() * rng.int(7, 12)) / 10, (rng.sign() * rng.int(1, 4)) / 10], nm = rng.shuffle(["Ana", "Ben", "Chloe", "Dan"]), i = most ? 0 : 3;
    const o = (z, j) => O(z, `${nm[j]}, with $z = ${num(z)}$`, most ? "Compare the distances from the mean, and ignore the sign." : "Find the value of $z$ that is nearest to $0$, whatever its sign.");
    return { params: { most }, stem: "Four students take four different tests. The scores in each test are normally distributed. Each student's score is standardised to give a value of $z$.", parts: [
      P(most ? "Which student's score is furthest from the mean of the test, in standard deviations?" : "Which student's score is closest to the mean of the test, in standard deviations?", 1, ans.choice(rng, o(zs[i], i), zs.map(o).filter((_, j) => j !== i)), "The size of $z$, without its sign, is the number of standard deviations from the mean.", `The ${most ? "largest" : "smallest"} of these sizes is $${num(Math.abs(zs[i]))}$, for ${nm[i]}.`),
    ] };
  });
  L1("t4-vary-parameter-from-z", "mean-or-sd-from-z", "words", "4.12", ["z-score", "unknown-mean-or-sd"], "Find the mean or the standard deviation from one z-value", ({ rng }) => {
    const { mu, s, z, x } = until(() => { const mu = rng.int(30, 90), s = rng.pick([4, 5, 6, 8, 10, 12]), z = rng.pick([-2.5, -2, -1.5, -1, 1.5, 2, 2.5, 3]), x = mu + z * s; return x > 5 && Number.isInteger(x) && { mu, s, z, x }; }), mean = rng.bool();
    return { params: { mu: mean ? null : mu, s: mean ? s : null, z, x }, stem: `A normal random variable $X$ has ${mean ? `standard deviation $${s}$` : `mean $${mu}$`}. The value $x = ${x}$ has the standardised value $z = ${num(z)}$.`, parts: [
      P(`Find the ${mean ? "mean" : "standard deviation"} of $X$.`, 2, mean ? ans.int(mu, mis(mu, [x + z * s, "Check the sign: is the value above or below the mean?"])) : ans.int(s), mean ? `$${num(z)} = \\dfrac{${x} - \\mu}{${s}}$` : `$${num(z)} = \\dfrac{${x} - ${mu}}{\\sigma}$`, mean ? `$${x} - \\mu = ${num(z * s)}$, so $\\mu = ${mu}$.` : `$${num(z)}\\sigma = ${num(x - mu)}$, so $\\sigma = ${s}$.`),
    ] };
  });
  L1("t4-vary-same-area-under-z", "match-standard-event", "equation", "4.12", ["standardise"], "Match a probability for X to one for Z", ({ rng }) => {
    const { mu, s, z } = until(() => { const mu = rng.int(20, 90), s = rng.pick([4, 5, 8, 10, 12, 20]), z = rng.sign() * rng.pick([0.5, 0.75, 1.25, 1.5, 1.75, 2.25]); return Number.isInteger(z * s) && mu + z * s > 0 && { mu, s, z }; }), x = mu + z * s, lt = rng.bool(), o = (l, v, why) => O([l, v], `$${Pr(`Z ${l ? "<" : ">"} ${num(v)}`)}$`, why);
    const naive = dd((z * s) / (s * s));
    return { params: { mu, s, x, lt }, stem: `The random variable $X$ is normally distributed with mean $${mu}$ and standard deviation $${s}$, and $Z \\sim \\mathrm{N}(0,\\, 1)$.`, parts: [
      P(`Which probability is equal to $${Pr(`X ${lt ? "<" : ">"} ${x}`)}$?`, 1, ans.choice(rng, o(lt, z), [o(lt, -z, "Subtract the mean from the value, not the value from the mean."), o(!lt, z, "Standardising does not change the direction of the inequality."), o(lt, z * s, "Divide by the standard deviation as well."), o(lt, naive, "Divide by the standard deviation, not by the variance.")]), `$z = \\dfrac{x - \\mu}{\\sigma} = \\dfrac{${x} - ${mu}}{${s}} = ${num(z)}$`, `The inequality keeps its direction, so the probability is ${o(lt, z).text}.`),
    ] };
  });
  L2("t4-vary-equal-tails-to-parameters", "mean-and-sd-from-tails", "words", "4.12", ["z-score", "unknown-mean-or-sd", "standardise"], "Use two equal tails and a z-value to find both parameters", ({ rng }) => {
    const w = rng.pick(["mass of a parcel, in kilograms,", "time of a run, in minutes,", "score in a competition", "length of a fish, in centimetres,"]), { mu, s, z, k } = until(() => { const mu = rng.int(30, 90), s = rng.pick([2, 4, 5, 6, 8, 10]), z = rng.pick([1.2, 1.25, 1.5, 1.6, 1.8, 2.2, 2.4, 2.5]), k = rng.pick([-2, -1, 0.5, -0.5, 1.5, 3]); return Number.isInteger(z * s) && Number.isInteger(k * s) && k !== z && mu - 3 * s > 0 && { mu, s, z, k }; }), d = z * s;
    return { params: { a: mu - d, b: mu + d, z, k }, stem: `The ${w} is modelled by a normal random variable $X$ with $${Pr(`X < ${mu - d}`)} = ${Pr(`X > ${mu + d}`)}$. The standardised value of $${mu + d}$ is $z = ${num(z)}$.`, parts: [
      P("Find the mean of $X$.", 1, ans.int(mu), "The two tails are equal, so the mean is halfway between the two values.", `$\\mu = \\dfrac{${mu - d} + ${mu + d}}{2} = ${mu}$`),
      P("Find the standard deviation of $X$.", 2, ans.int(s), `$${num(z)} = \\dfrac{${mu + d} - ${mu}}{\\sigma}$`, `$\\sigma = \\dfrac{${d}}{${num(z)}} = ${s}$`),
      P(`Find the value of $X$ that has the standardised value $z = ${num(k)}$.`, 1, ans.int(mu + k * s), `$x = ${mu} + ${paren(k)} \\times ${s} = ${mu + k * s}$`),
    ] };
  });
  const ZT = [[0.4, 0.655], [0.6, 0.726], [0.8, 0.788], [1.2, 0.885], [1.4, 0.919], [1.6, 0.945], [1.8, 0.964]];
  L2("t4-vary-from-one-z-probability", "x-probabilities-from-z", "words", "4.12", ["standardise", "z-score"], "Use one probability for Z to find probabilities for X", ({ rng }) => {
    const { mu, s, z, p } = until(() => { const mu = rng.int(40, 120), s = rng.pick([5, 10, 15, 20]), [z, p] = rng.pick(ZT); return mu > 2 * s && { mu, s, z, p }; }), d = Math.round(z * s);
    return { params: { mu, s, z, p, d }, stem: `The random variable $X$ is normally distributed with mean $${mu}$ and standard deviation $${s}$. For $Z \\sim \\mathrm{N}(0,\\, 1)$ it is given that $${Pr(`Z < ${num(z)}`)} = ${num(p)}$, correct to three decimal places.`, parts: [
      P(`Find the standardised value of $x = ${mu - d}$.`, 1, ans.dec(-z), `$z = \\dfrac{${mu - d} - ${mu}}{${s}} = ${num(-z)}$`),
      P(`Use the given probability to find $${Pr(`X < ${mu - d}`)}$.`, 1, ans.dec(dd(1 - p)), `By symmetry, $${Pr(`Z < ${num(-z)}`)} = ${Pr(`Z > ${num(z)}`)} = 1 - ${num(p)} = ${num(dd(1 - p))}$.`),
      P(`Use the given probability to find $${Pr(`${mu - d} < X < ${mu + d}`)}$.`, 2, ans.dec(dd(2 * p - 1)), `$${mu + d}$ has the standardised value $${num(z)}$.`, `$${num(p)} - ${num(dd(1 - p))} = ${num(dd(2 * p - 1))}$`),
    ] };
  });
  L3("t4-vary-both-parameters-by-hand", "mean-and-sd-from-z-table", "table", "4.12", ["unknown-mean-and-sd", "standardise"], "Use a short table of z-values to find the mean and standard deviation", ({ rng }) => {
    const T = [[0.5, 0.691], [1, 0.841], [1.5, 0.933], [2, 0.977], [2.5, 0.994]], { i, j, mu, s } = until(() => { const i = rng.int(0, 4), j = rng.int(0, 4), s = rng.pick([4, 6, 8, 10, 12, 14]), mu = rng.int(40, 95); return i !== j && mu - 2.5 * s > 5 && { i, j, mu, s }; }), [z1, p1] = T[i], [z2, p2] = T[j], a = mu - z1 * s, b = mu + z2 * s;
    return { params: { a, b, pa: dd(1 - p1), pb: p2 }, stem: `The time taken to complete a puzzle, $X$ minutes, is normally distributed. It is given that $${Pr(`X < ${a}`)} = ${num(dd(1 - p1))}$ and $${Pr(`X < ${b}`)} = ${num(p2)}$. The table shows some values for $Z \\sim \\mathrm{N}(0,\\, 1)$.`, table: { head: ["$z$", ...T.map((r) => `$${num(r[0])}$`)], rows: [[`$${Pr("Z < z")}$`, ...T.map((r) => `$${num(r[1])}$`)]] }, parts: [
      P(`Find the standardised value of $${a}$.`, 2, ans.dec(-z1, mis(-z1, [z1, `The probability $${num(dd(1 - p1))}$ is less than $0.5$, so $${a}$ is below the mean.`])), `$1 - ${num(dd(1 - p1))} = ${num(p1)} = ${Pr(`Z < ${num(z1)}`)}$`, `By symmetry, $${Pr(`Z < ${num(-z1)}`)} = ${num(dd(1 - p1))}$, so $z = ${num(-z1)}$.`),
      P("Find the standard deviation of $X$.", 3, ans.int(s), `The standardised value of $${b}$ is $${num(z2)}$.`, `$${a} = \\mu - ${z1 === 1 ? "" : num(z1)}\\sigma$ and $${b} = \\mu + ${z2 === 1 ? "" : num(z2)}\\sigma$`, `Subtract: $${num(z1 + z2)}\\sigma = ${b - a}$, so $\\sigma = ${s}$.`),
      P("Find the mean of $X$.", 1, ans.int(mu), `$\\mu = ${b} - ${num(z2)} \\times ${s} = ${mu}$`),
    ] };
  });
  L4("t4-vary-sd-from-iqr", "sd-from-quartiles", "words", "4.12", ["unknown-mean-or-sd", "standardise"], "Find a standard deviation from the interquartile range", ({ rng }) => {
    const [w, lo, hi, q0, q1] = rng.pick([["heights, in centimetres, of a type of plant", 60, 120, 12, 26], ["masses, in grams, of the eggs from a farm", 52, 66, 5, 11], ["times, in minutes, that visitors stay in a museum", 70, 130, 18, 40], ["daily distances, in kilometres, driven by a delivery van", 80, 160, 20, 44]]), mu = rng.int(lo, hi), w4 = rng.int(q0, q1), s = w4 / 2 / inv(0.75), g = until(() => { const c = Math.round(mu + s * (0.5 + 1.1 * rng.next())), pr = 1 - phi((c - mu) / s); return pr < 0.3 && pr > 0.05 && { c, pr }; });
    return { params: { mu, w4, c: g.c }, stem: `The ${w} are normally distributed with mean $${mu}$. The interquartile range is $${w4}$.`, parts: [
      P("Write down the value of the upper quartile.", 1, ans.dec(mu + w4 / 2), "The quartiles are the same distance from the mean, on opposite sides.", `$${mu} + \\dfrac{${w4}}{2} = ${num(mu + w4 / 2)}$`),
      P("Find the standard deviation.", 3, ans.sf(s, 3, mis(s, [w4 / inv(0.75), "The distance from the mean to a quartile is half of the interquartile range."])), `$${Pr(`X < ${num(mu + w4 / 2)}`)} = 0.75$`, `From the inverse normal function on the GDC, the standardised value is $z = ${sf(inv(0.75), 4)}$.`, `$\\sigma = \\dfrac{${num(w4 / 2)}}{${sf(inv(0.75), 4)}} = ${sf(s)}$`),
      P(`Find the probability that a randomly chosen value is greater than $${g.c}$.`, 2, ans.sf(g.pr), `Use $\\mu = ${mu}$ and the unrounded value of $\\sigma$.`, `$${Pr(`X > ${g.c}`)} = ${sf(g.pr)}$`),
    ] };
  });
  L4("t4-vary-adjust-the-machine", "mean-then-new-sd", "words", "4.12", ["unknown-mean-or-sd", "standardise"], "Adjust a machine so that few packets are below the stated mass", ({ rng }) => {
    const [item, L, u, sl, sh] = rng.pick([["bags of flour", 1000, "grams", 6, 14], ["bags of coffee", 250, "grams", 2, 6], ["bottles of water", 500, "millilitres", 3, 8], ["packets of rice", 750, "grams", 5, 11]]), s = rng.int(sl * 2, sh * 2) / 2, p = rng.pick([1, 1.5, 2, 2.5, 3, 4]), z = inv(p / 100), mu = L - z * s, m2 = L + Math.max(1, Math.round((mu - L) * rng.pick([0.4, 0.5, 0.6]))), s2 = (L - m2) / z;
    return { params: { L, s, p, m2 }, stem: `A machine fills ${item}. The amount in each one, in ${u}, is normally distributed with standard deviation $${num(s)}$. The label states $${L}$ ${u}. The mean is set so that only $${num(p)}\\%$ of the ${item} contain less than the amount on the label.`, parts: [
      P(`Find the mean amount, in ${u}, to which the machine is set. Give your answer correct to one decimal place.`, 3, ans.dp(mu, 1), `$${Pr(`X < ${L}`)} = ${num(p / 100)}$, so the standardised value of $${L}$ is $z = ${sf(z, 5)}$.`, `$\\dfrac{${L} - \\mu}{${num(s)}} = ${sf(z, 5)}$`, `$\\mu = ${L} + ${sf(-z, 5)} \\times ${num(s)} = ${fmt.dp(mu, 1)}$`),
      P(`A new machine has a different standard deviation. Its mean is set to $${m2}$ ${u}, and again only $${num(p)}\\%$ contain less than $${L}$ ${u}. Find the standard deviation of the new machine.`, 3, ans.sf(s2), "The probability is the same, so the standardised value is the same.", `$\\dfrac{${L} - ${m2}}{\\sigma} = ${sf(z, 5)}$`, `$\\sigma = ${sf(s2)}$`),
    ] };
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
