/* More kinds of question for the AA SL subtopics 2.1 to 2.5, at every level.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-a-3.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, frac, signed, paren, br, poly, lin, expr, coef, surd, piFrac, factor, sf, dp, deg, gcd } = fmt;
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (text, value, why) => ({ text, value, why });
  const M = (s) => `$${s}$`;
  // wrong answers worth a comment; any that equal the right answer are dropped
  const mis = (v, ...list) => ({ misconceptions: list.filter(([w]) => Math.abs(w - v) > 1e-9).map(([value, text]) => ({ value, text })) });
  const until = (make) => { for (let i = 0; i < 3000; i++) { const r = make(); if (r) return r; } throw new Error("no parameters found"); };
  // these go beyond the AI treatment of a statement the courses share
  const AA_ONLY = new Set("t1-vary-log-between t1-vary-log-argument t1-vary-log-unknown-base t1-vary-log-counting".split(" "));
  const add = (type, level, code, skills, unknown, representation, title, build, calculator = level === 4) =>
    E.registerAll({ home: "aa-sl", format: "value", calculator: () => calculator, ...(AA_ONLY.has(type) ? { notFor: ["ai-sl", "ai-hl"] } : {}) }, [{ type, unknown, representation, levels: [level], syllabus: code.split(" "), skills: skills.split(" ").map((s) => (/^SL/.test(s) ? s : `SL${code.split(" ")[0]}.${s}`)), title, build }]);
  const tidy = (x) => Number(x.toPrecision(12));
  // too close to a rounding boundary at three significant figures
  const edge = (v) => { const s = Math.abs(v) / 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2); return Math.abs(s - Math.floor(s) - 0.5) < 0.03; };
  const NAMES = ["Aisha", "Ben", "Chloe", "Diego", "Emma", "Farid", "Grace", "Hugo", "Ines", "Jonas"];
  const pt = (x, y) => `\\left(${num(x)},\\, ${num(y)}\\right)`;
  const PT = (n, x, y) => `\\mathrm{${n}}${pt(x, y)}`;
  // a graph made of straight lines through the given points
  const pwl = (points, y, extra = {}) => ({ x: [points[0][0] - 1, points[points.length - 1][0] + 1], y, xStep: 1, yStep: 1, functions: [{ fn: { type: "pwl", points }, domain: [points[0][0], points[points.length - 1][0]] }], points: [points[0], points[points.length - 1]].map(([x, y2]) => ({ x, y: y2 })), xLabel: "x", yLabel: "y", ...extra });

  // ======== 2.1 Straight lines ========
  add("fn-vary-line-relation", 1, "2.1", "gradient parallel-perpendicular", "classify-two-lines", "equation", "Parallel, perpendicular or neither?", ({ rng }) => {
    const { m, n, c, d, k, kind } = until(() => { const kind = rng.pick(["par", "per", "not"]), n = rng.int(1, 5), m = rng.nonzero(-5, 5), c = rng.nonzero(-9, 9), k = rng.int(1, 3), d = rng.nonzero(-12, 12); return gcd(m, n) === 1 && Math.abs(m) !== n && n > 1 && { m, n, c, d, k, kind }; });
    // first line has gradient m/n; second line is ax + by = d
    const [p, q] = kind === "par" ? [m, n] : kind === "per" ? [-n, m] : rng.bool() ? [-m, n] : [n, m], s = q < 0 ? -1 : 1, P2 = p * s * k, Q2 = q * s * k, a = -P2, b = Q2, sg = a < 0 ? -1 : 1;
    const o = { par: O("They are parallel.", "par", "The gradients are not equal."), per: O("They are perpendicular.", "per", "The product of the gradients is not $-1$."), not: O("They are neither parallel nor perpendicular.", "not", kind === "par" ? "Rearrange the second equation. The gradients are equal." : "Multiply the two gradients together.") };
    return { params: { m, n, a: a * sg, b: b * sg }, stem: `Two lines have equations $y = ${coef([m, n], "x")} ${signed(c)}$ and $${expr([[a * sg, "x"], [b * sg, "y"]])} = ${num(d)}$.`, parts: [
      P("Which statement about the two lines is true?", 1, ans.choice(rng, o[kind], Object.values(o).filter((x) => x.value !== kind)), `The first line has gradient $${frac(m, n)}$.`, `Rearrange the second equation: the gradient is $${frac(P2, Q2)}$.`, kind === "par" ? "The gradients are equal, so the lines are parallel." : kind === "per" ? `$${frac(m, n)} \\times \\left(${frac(P2, Q2)}\\right) = -1$, so the lines are perpendicular.` : "The gradients are not equal and their product is not $-1$.")] };
  });
  add("fn-vary-point-on-line", 1, "2.1", "equation-of-line", "which-point-lies-on-line", "equation", "Which point lies on the line?", ({ rng }) => {
    const { a, b, x, y, c } = until(() => { const a = rng.int(2, 6), b = rng.nonzero(-5, 6), x = rng.nonzero(-5, 6), y = rng.nonzero(-6, 7), c = a * x + b * y, bad = [[y, x], [-x, y], [x, -y]]; return Math.abs(b) > 1 && Math.abs(x) !== Math.abs(y) && a !== b && c && bad.every(([u, v]) => a * u + b * v !== c) && { a, b, x, y, c }; });
    const o = (u, v, w) => O(M(pt(u, v)), [u, v], w), val = (u, v) => `Substitute: $${a}${br(u)} ${b < 0 ? "-" : "+"} ${Math.abs(b)}${br(v)} = ${num(a * u + b * v)}$, not $${num(c)}$.`;
    return { params: { a, b, c }, stem: `A line has equation $${expr([[a, "x"], [b, "y"]])} = ${num(c)}$.`, parts: [
      P("Which of these points lies on the line?", 1, ans.choice(rng, o(x, y), [o(y, x, "The coordinates are in the wrong order."), o(-x, y, val(-x, y)), o(x, -y, val(x, -y))]), "Substitute the coordinates into the left side of the equation.", `$${a}${br(x)} ${b < 0 ? "-" : "+"} ${Math.abs(b)}${br(y)} = ${num(c)}$, so $${pt(x, y)}$ lies on the line.`)] };
  });
  add("fn-vary-line-meaning", 1, "2.1", "line-model gradient", "meaning-of-constants", "words", "What do the numbers in a linear model mean?", ({ rng }) => {
    const c = rng.pick([
      ["The cost of a taxi journey is $C$ euros, where $C = Mx + K$ and $x$ is the distance in kilometres.", "the cost, in euros, of a journey", "the cost, in euros, of each extra kilometre", "the fixed charge, in euros, before the taxi moves", "the distance, in kilometres, that costs one euro", () => [rng.int(11, 29) / 10, rng.int(3, 8)], 1],
      ["A tank is being filled. The depth of the water is $D$ centimetres, where $D = Mx + K$ and $x$ is the time in minutes.", "the depth, in centimetres", "the increase in depth, in centimetres, each minute", "the depth, in centimetres, at the start", "the time, in minutes, to fill the tank", () => [rng.int(2, 9), rng.int(12, 40)], 1],
      ["A candle burns. Its height is $H$ centimetres, where $H = K - Mx$ and $x$ is the time in hours, for $0 \\le x \\le 10$.", "the height, in centimetres", "the decrease in height, in centimetres, each hour", "the height, in centimetres, when it is lit", "the time, in hours, until the candle is finished", () => [rng.int(11, 17) / 10, rng.int(18, 30)], -1],
      ["The salary of a worker is $S$ euros a month, where $S = Mx + K$ and $x$ is the number of years of experience.", "the monthly salary, in euros", "the increase in monthly salary, in euros, for each extra year", "the monthly salary, in euros, with no experience", "the number of years needed to earn one more euro", () => [rng.int(4, 18) * 10, rng.int(18, 32) * 100], 1]]);
    const [m, k] = c[5](), useM = rng.bool(), x = rng.int(4, 9), v = tidy(k + c[6] * m * x), stem = c[0].replace("Mx", `${num(m)}x`).replace("K", num(k));
    const g = O(`It is ${c[2]}.`, "rate"), s = O(`It is ${c[3]}.`, "start"), w = O(`It is ${c[4]}.`, "other", "This does not match the units of the number.");
    g.why = "That is the number that multiplies $x$."; s.why = "That is the value when $x = 0$.";
    return { params: { m, k, x, s: c[6], useM }, stem, parts: [
      P(`What does the number $${num(useM ? m : k)}$ tell you?`, 1, ans.choice(rng, useM ? g : s, [useM ? s : g, w]), useM ? `When $x$ goes up by $1$, the value changes by $${num(m)}$.` : `When $x = 0$, the value is $${num(k)}$.`),
      P(`Find ${c[1]}${c[1].includes("journey") ? ` of $${x}$ kilometres` : ""}${c[1].includes("journey") ? "" : `, when $x = ${x}$`}.`, 1, ans.dec(v), `$${c[6] > 0 ? `${num(m)} \\times ${x} + ${num(k)}` : `${num(k)} - ${num(m)} \\times ${x}`} = ${num(v)}$`)] };
  });
  add("fn-vary-line-collinear", 2, "2.1", "gradient equation-of-line", "missing-coordinate", "equation", "Find a missing coordinate on the same line", ({ rng }) => {
    const { x1, y1, x2, y2, x3, y3, m, n } = until(() => { const n = rng.int(1, 4), m = rng.nonzero(-5, 5), x1 = rng.int(-6, 4), y1 = rng.int(-8, 8), s = rng.int(1, 2), t = rng.pick([-2, -1, 3, 4]); return gcd(m, n) === 1 && t !== s && { x1, y1, x2: x1 + s * n, y2: y1 + s * m, x3: x1 + t * n, y3: y1 + t * m, m, n }; });
    const ky = rng.bool();
    return { params: { x1, y1, x2, y2, x3, y3, ky }, stem: `The points $${PT("A", x1, y1)}$, $${PT("B", x2, y2)}$ and $\\mathrm{C}\\left(${ky ? `${num(x3)},\\, k` : `k,\\, ${num(y3)}`}\\right)$ lie on one straight line.`, parts: [
      P("Find the gradient of $[\\mathrm{AB}]$.", 1, ans.frac(m, n), `$\\dfrac{${num(y2)} - ${paren(y1)}}{${num(x2)} - ${paren(x1)}} = ${frac(m, n)}$`),
      P("Find the value of $k$.", 2, ans.int(ky ? y3 : x3), ky ? `The gradient of $[\\mathrm{AC}]$ is the same: $\\dfrac{k - ${paren(y1)}}{${num(x3)} - ${paren(x1)}} = ${frac(m, n)}$.` : `The gradient of $[\\mathrm{AC}]$ is the same: $\\dfrac{${num(y3)} - ${paren(y1)}}{k - ${paren(x1)}} = ${frac(m, n)}$.`, ky ? `$k - ${paren(y1)} = ${num(y3 - y1)}$, so $k = ${num(y3)}$.` : `$k - ${paren(x1)} = ${num(x3 - x1)}$, so $k = ${num(x3)}$.`)] };
  });
  add("fn-vary-line-parameter", 2, "2.1", "parallel-perpendicular gradient", "parameter-in-the-gradient", "equation", "Choose a constant to make lines parallel or perpendicular", ({ rng }) => {
    const { a, b, p, c, d } = until(() => { const a = rng.nonzero(-6, 6), b = rng.int(2, 6), p = rng.int(1, 8), c = rng.nonzero(-9, 9), d = rng.nonzero(-9, 9); return gcd(a, b) === 1 && Math.abs(a) > 1 && c !== d && { a, b, p, c, d }; });
    // k x + p y = d has gradient -k/p; the first line has gradient a/b
    return { params: { a, b, p }, stem: `The line $L_{1}$ has equation $y = ${coef([a, b], "x")} ${signed(c)}$. The line $L_{2}$ has equation $kx + ${coef(p, "y")} = ${num(d)}$, where $k$ is a constant.`, parts: [
      P("Find the value of $k$ for which $L_{1}$ and $L_{2}$ are parallel.", 2, ans.frac(-a * p, b), p === 1 ? "The gradient of $L_{2}$ is $-k$." : `The gradient of $L_{2}$ is $-\\dfrac{k}{${p}}$.`, `Parallel lines have equal gradients, so $${p === 1 ? "-k" : `-\\dfrac{k}{${p}}`} = ${frac(a, b)}$ and $k = ${frac(-a * p, b)}$.`),
      P("Find the value of $k$ for which $L_{1}$ and $L_{2}$ are perpendicular.", 2, ans.frac(b * p, a), `A line perpendicular to $L_{1}$ has gradient $${frac(-b, a)}$.`, `$${p === 1 ? "-k" : `-\\dfrac{k}{${p}}`} = ${frac(-b, a)}$, so $k = ${frac(b * p, a)}$.`)] };
  });

  // ======== 2.2 Functions, domain and range ========
  add("fn-vary-is-function", 1, "2.2", "is-function", "recognise-a-function", "table", "Which table shows a function?", ({ rng }) => {
    const pairs = (xs, ys) => xs.map((x, i) => [x, ys[i]]), show = (p) => p.map(([x, y]) => `$${pt(x, y)}$`).join(", ");
    const x = rng.sample([-3, -2, -1, 1, 2, 3, 4, 5, 6], 4).sort((a, b) => a - b), y = () => rng.sample([-4, -2, 0, 1, 3, 5, 7, 8, 9], 4), g = y(), good = pairs(x, [g[0], g[1], g[0], g[2]]);
    const bad = [0, 1, 2].map((i) => { const u = x.slice(); u[i + 1] = u[i]; return pairs(u, y()); }), o = (p, w) => O(show(p), p, w);
    return { params: {}, stem: "Each list gives the points of a relation between $x$ and $y$.", parts: [
      P("In which list is $y$ a function of $x$?", 1, ans.choice(rng, o(good), bad.map((p, i) => o(p, `The input $${num(x[i])}$ has two different outputs.`))), "A function gives exactly one output for each input.", `In the correct list every value of $x$ appears once. Two inputs may share the output $${num(g[0])}$.`)] };
  });
  add("fn-vary-domain-limits", 1, "2.2", "domain", "values-that-are-not-allowed", "equation", "Which inputs are allowed?", ({ rng }) => {
    const a = rng.nonzero(-9, 9), m = rng.int(2, 5), b = until(() => { const v = rng.nonzero(-8, 8); return v !== a && v; }), t = rng.int(1, 9), low = rng.bool();
    return { params: { a, b, m, low }, stem: `Two functions are given by $f(x) = \\sqrt{${low ? lin(1, -a) : lin(-1, a).replace(/^-x \+ (.*)$/, "$1 - x")}}$ and $g(x) = \\dfrac{${t}}{${lin(m, -m * b)}}$. Each function has the largest possible domain.`, parts: [
      P(`Write down the ${low ? "least" : "greatest"} value of $x$ in the domain of $f$.`, 1, ans.int(a, mis(a, [-a, "Set the expression under the square root equal to zero and solve."])), `The expression under the square root must not be negative: $${low ? `x \\ge ${num(a)}` : `x \\le ${num(a)}`}$.`),
      P("Find the value of $x$ that is not in the domain of $g$.", 1, ans.int(b, mis(b, [-b, "Set the denominator equal to zero and solve."])), `The denominator cannot be zero: $${lin(m, -m * b)} = 0$ gives $x = ${num(b)}$.`)] };
  });
  add("fn-vary-function-from-values", 2, "2.2", "evaluate-notation", "constants-from-two-values", "equation", "Find the constants in a function from two values", ({ rng }) => {
    const { a, c, p, q } = until(() => { const a = rng.nonzero(-5, 6), c = rng.nonzero(-12, 12), p = rng.nonzero(-3, 3), q = rng.int(2, 5); return p * p !== q * q && Math.abs(p) < q && { a, c, p, q }; }), f = (x) => a * x * x + c;
    return { params: { p, q, u: f(p), v: f(q) }, stem: `The function $f$ is defined by $f(x) = ax^{2} + c$, where $a$ and $c$ are constants. It is given that $f(${num(p)}) = ${num(f(p))}$ and $f(${q}) = ${num(f(q))}$.`, parts: [
      P("Find the value of $a$.", 3, ans.int(a), `$${coef(p * p, "a")} + c = ${num(f(p))}$ and $${q * q}a + c = ${num(f(q))}$`, `Subtract the equations: $${coef(q * q - p * p, "a")} = ${num(f(q))} - ${paren(f(p))} = ${num(f(q) - f(p))}$`, `$a = ${a}$`),
      P("Find the value of $c$.", 1, ans.int(c), `$c = ${num(f(p))} - ${paren(a * p * p)} = ${num(c)}$`)] };
  });
  add("fn-vary-root-function", 3, "2.2", "domain range inverse-undo", "square-root-function", "equation", "Domain, range and inverse of a square root function", ({ rng }) => {
    const { h, k, a, s, t } = until(() => { const h = rng.nonzero(-9, 9), k = rng.int(3, 20), a = rng.int(2, 4), s = rng.int(1, 5), t = rng.int(1, 5); return s !== t && a * s !== k && { h, k, a, s, t }; });
    return { params: { h, k, a, v: k - a * s, w: k - a * t }, stem: `The function $f$ is defined by $f(x) = ${k} - ${a}\\sqrt{${lin(1, -h)}}$, with the largest possible domain.`, parts: [
      P("Write down the least value of $x$ in the domain of $f$.", 1, ans.int(h), `$${lin(1, -h)} \\ge 0$, so $x \\ge ${h}$.`),
      P("Find the greatest value of $f$.", 2, ans.int(k), "The square root is never negative, so the greatest value occurs when the square root is zero.", `$f(${h}) = ${k} - ${a} \\times 0 = ${k}$`),
      P(`Solve the equation $f(x) = ${num(k - a * s)}$.`, 2, ans.int(h + s * s), `$${a}\\sqrt{${lin(1, -h)}} = ${k} - ${paren(k - a * s)} = ${a * s}$, so $\\sqrt{${lin(1, -h)}} = ${s}$.`, `$${lin(1, -h)} = ${s * s}$, so $x = ${h + s * s}$.`),
      P(`Find $f^{-1}(${num(k - a * t)})$.`, 2, ans.int(h + t * t), `This is the input for which $f(x) = ${num(k - a * t)}$, so $\\sqrt{${lin(1, -h)}} = ${t}$.`, `$f^{-1}(${num(k - a * t)}) = ${h + t * t}$`)] };
  });

  // ======== 2.3 Graphs of functions ========
  const cubicOf = (r, a) => { const [p, q, s] = r; return [-a * p * q * s, a * (p * q + p * s + q * s), -a * (p + q + s), a]; };
  add("fn-vary-sign-interval", 1, "2.3", "read-graph", "where-the-graph-is-positive", "graph", "Where is the graph above the axis?", ({ rng }) => {
    const { p, q } = until(() => { const p = rng.int(-5, 1), q = p + rng.pick([2, 4, 6]); return q <= 6 && p && q && { p, q }; }), up = rng.bool(), above = rng.bool(), h = (p + q) / 2, H = ((q - p) / 2) ** 2, s = H > 4 ? 0.5 : 1, a = (up ? 1 : -1) * s, inside = up !== above;
    const o = { in: O(M(`${p} < x < ${q}`), "in"), out: O(`$x < ${p}$ or $x > ${q}$`, "out"), left: O(M(`x < ${h}`), "left", "That is where the graph is on one side of its turning point. Compare the height with the $x$-axis."), right: O(M(`x > ${h}`), "right", "That is where the graph is on one side of its turning point. Compare the height with the $x$-axis.") };
    o.in.why = o.out.why = `This is where the graph is ${above ? "below" : "above"} the $x$-axis.`;
    const r = inside ? "in" : "out", V = -a * H;
    return { params: { above, p, q }, graph: { x: [Math.min(p - 2, -1), Math.max(q + 2, 1)], y: up ? [Math.floor(V) - 1, 5] : [-5, Math.ceil(V) + 1], xStep: 1, yStep: 1, functions: [{ fn: { type: "poly", coeffs: [a * p * q, -a * (p + q), a] } }], points: [{ x: p, y: 0 }, { x: q, y: 0 }], xLabel: "x", yLabel: "y", alt: `A parabola that opens ${up ? "upwards" : "downwards"} and crosses the horizontal axis at two marked points` }, stem: `The graph of a quadratic function $f$ crosses the $x$-axis at $x = ${p}$ and $x = ${q}$, as shown.`, parts: [
      P(`For which values of $x$ is $f(x) ${above ? ">" : "<"} 0$?`, 1, ans.choice(rng, o[r], Object.values(o).filter((x) => x.value !== r)), `$f(x) ${above ? ">" : "<"} 0$ where the graph is ${above ? "above" : "below"} the $x$-axis.`, inside ? "This happens between the two crossing points." : "This happens on the two outer parts of the graph.")] };
  });
  add("fn-vary-match-line", 1, "2.3", "match-graph", "equation-of-a-drawn-line", "graph", "Match a line to its equation", ({ rng }) => {
    const { m, c } = until(() => { const m = rng.pick([-4, -3, -2, -1, 1, 2, 3, 4]), c = rng.nonzero(-5, 5); return Math.abs(m) !== Math.abs(c) && { m, c }; }), o = (a, b, w) => O(M(`y = ${lin(a, b)}`), [a, b], w);
    return { params: {}, graph: { x: [-5, 5], y: [-6, 6], xStep: 1, yStep: 1, functions: [{ fn: { type: "poly", coeffs: [c, m] } }], points: [{ x: 0, y: c }], xLabel: "x", yLabel: "y", alt: `A straight line that ${m > 0 ? "rises" : "falls"} from left to right, with its crossing of the vertical axis marked` }, stem: "The diagram shows a straight line.", parts: [
      P("Which equation matches the line?", 1, ans.choice(rng, o(m, c), [o(-m, c, "Check whether the line goes up or down from left to right."), o(c, m, "The gradient and the $y$-intercept have changed places."), o(m, -c, "Check where the line crosses the $y$-axis.")]), `The line crosses the $y$-axis at $${c}$.`, `It goes ${m > 0 ? "up" : "down"} $${Math.abs(m)}$ for each $1$ to the right, so the gradient is $${m}$.`)] };
  });
  add("fn-vary-table-sum", 1, "2.3", "sum-difference read-graph", "sum-and-difference-from-table", "table", "Add and subtract two functions from a table", ({ rng }) => {
    const { X, f, g, i, j } = until(() => { const s = rng.int(-3, 1), X = [0, 1, 2, 3, 4].map((k) => s + k), f = X.map(() => rng.int(-6, 9)), g = X.map(() => rng.int(-6, 9)), i = rng.int(0, 4), j = rng.int(0, 4); return i !== j && new Set(X.map((_, k) => f[k] + g[k])).size === 5 && g[i] < 0 && f[j] - g[j] && { X, f, g, i, j }; });
    return { params: { X, f, g, x: X[i], s: f[j] + g[j] }, table: { head: ["$x$", ...X.map((x) => M(num(x)))], rows: [["$f(x)$", ...f.map((v) => M(num(v)))], ["$g(x)$", ...g.map((v) => M(num(v)))]] }, stem: "The table gives some values of two functions $f$ and $g$. Let $s(x) = f(x) + g(x)$ and $d(x) = f(x) - g(x)$.", parts: [
      P(`Find $d(${num(X[i])})$.`, 1, ans.int(f[i] - g[i], mis(f[i] - g[i], [f[i] + g[i], "Subtracting a negative number is the same as adding."], [g[i] - f[i], "Subtract $g(x)$ from $f(x)$, in that order."])), `$f(${num(X[i])}) - g(${num(X[i])}) = ${num(f[i])} - ${paren(g[i])} = ${num(f[i] - g[i])}$`),
      P(`Find the value of $x$ in the table for which $s(x) = ${num(f[j] + g[j])}$.`, 1, ans.int(X[j]), `Add the two values in each column.`, `$f(${num(X[j])}) + g(${num(X[j])}) = ${num(f[j])} + ${paren(g[j])} = ${num(f[j] + g[j])}$, so $x = ${num(X[j])}$.`)] };
  });
  add("fn-vary-heights-with-three-solutions", 3, "2.3 2.10", "read-graph SL2.10.number-of-solutions", "heights-by-number-of-solutions", "graph", "How many times does a horizontal line meet the graph?", ({ rng }) => {
    const pts = until(() => { const x = [rng.int(-6, -4), 0, 0, 0]; x[1] = x[0] + rng.int(2, 4); x[2] = x[1] + rng.int(2, 4); x[3] = x[2] + rng.int(2, 4); const lo = rng.int(-6, -4), m = rng.int(-3, 0), top = m + rng.int(3, 5), hi = top + rng.int(1, 3); return top && m && top <= 4 && hi <= 6 && x[3] <= 6 && [[x[0], lo], [x[1], top], [x[2], m], [x[3], hi]]; });
    const [A, B, C, D] = pts, c = until(() => { const v = rng.int(A[1], D[1]); return v !== B[1] && v !== C[1] && v !== 0 && v !== A[1] && v !== D[1] && v; }), n = c > C[1] && c < B[1] ? 3 : 1;
    return { params: { c }, graph: pwl(pts, [-7, 7], { points: pts.map(([x, y]) => ({ x, y })), alt: "A graph made of three straight lines: it rises, falls and rises again, with its four corner points marked" }), stem: `The graph of the function $f$, with domain $${A[0]} \\le x \\le ${D[0]}$, is made of three straight lines. The coordinates of the four marked points are integers.`, parts: [
      P("Write down the greatest value of $f(x)$.", 1, ans.int(D[1], mis(D[1], [B[1], "The right end of the graph is higher than this corner."])), `The highest point is the right end, $${pt(...D)}$.`),
      P(`Find the number of solutions of $f(x) = ${num(c)}$.`, 1, ans.int(n), `The horizontal line $y = ${num(c)}$ meets the graph $${n}$ time${n > 1 ? "s" : ""}.`),
      P("The equation $f(x) = k$ has exactly three solutions. Find how many integer values of $k$ are possible.", 2, ans.int(B[1] - C[1] - 1, mis(B[1] - C[1] - 1, [B[1] - C[1] + 1, "At the two corner heights there are only two solutions."])), `The line $y = k$ must be between the two inner corners, so $${num(C[1])} < k < ${num(B[1])}$.`, `There are $${B[1] - C[1] - 1}$ integers in this interval.`),
      P("Let $g(x) = f(x) + p$. The equation $g(x) = 0$ has exactly two solutions. Find the smaller possible value of $p$.", 2, ans.int(-B[1], mis(-B[1], [-C[1], "That is the larger value."])), `$f(x) = -p$ has exactly two solutions when $-p = ${num(C[1])}$ or $-p = ${num(B[1])}$.`, `$p = ${num(-C[1])}$ or $p = ${num(-B[1])}$. The smaller value is $${num(-B[1])}$.`)] };
  });

  // ======== 2.4 Key features ========
  add("fn-vary-range-from-graph", 1, "2.4", "max-min SL2.2.range", "greatest-and-least-on-domain", "graph", "Greatest and least values on a domain", ({ rng }) => {
    const pts = until(() => { const n = 4, x = [rng.int(-5, -2)]; for (let i = 1; i < n; i++) x.push(x[i - 1] + rng.int(2, 3)); const y = x.map(() => rng.int(-5, 6)); const top = Math.max(...y), low = Math.min(...y); return x.every(Boolean) && new Set(y).size === n && (y[1] - y[0]) * (y[2] - y[1]) < 0 && (y[2] - y[1]) * (y[3] - y[2]) < 0 && [0, 3].some((i) => y[i] === top || y[i] === low) && Math.min(...[1, 2, 3].map((i) => Math.abs(y[i] - y[i - 1]))) > 1 && x.map((v, i) => [v, y[i]]); });
    const y = pts.map((p) => p[1]), top = Math.max(...y), low = Math.min(...y), at2 = (v) => pts.find((p) => p[1] === v);
    return { params: {}, graph: pwl(pts, [-6, 7], { points: pts.map(([x, v]) => ({ x, y: v })), alt: "A graph made of three straight lines with four marked corner points" }), stem: `The graph shows the function $f$ with domain $${pts[0][0]} \\le x \\le ${pts[3][0]}$. The coordinates of the marked points are integers.`, parts: [
      P("Write down the greatest value of $f(x)$.", 1, ans.int(top, mis(top, [at2(top)[0], "That is where the greatest value occurs. The question asks for the height."])), `The highest point is $${pt(...at2(top))}$, so the greatest value is $${num(top)}$.`),
      P("Write down the value of $x$ at which $f(x)$ is least.", 1, ans.int(at2(low)[0], mis(at2(low)[0], [low, "That is the least height. The question asks where it occurs."])), `The lowest point is $${pt(...at2(low))}$, so $x = ${num(at2(low)[0])}$.`)] };
  });
  add("fn-vary-intercepts-from-table", 1, "2.4", "zeros-intercepts", "intercepts-from-values", "table", "Find the intercepts in a table", ({ rng }) => {
    const { X, f, r } = until(() => { const s = rng.int(-4, -1), X = [0, 1, 2, 3, 4, 5].map((k) => s + k), r = rng.pick(X), a = rng.nonzero(-3, 3), b = rng.nonzero(-5, 5), f = X.map((x) => (x - r) * (a * x + b)); return r && f.filter((v) => v === 0).length === 1 && f[X.indexOf(0)] !== r && f.every((v) => Math.abs(v) < 60) && { X, f, r }; }), y0 = f[X.indexOf(0)];
    return { params: { X, f }, table: { head: ["$x$", ...X.map((x) => M(num(x)))], rows: [["$f(x)$", ...f.map((v) => M(num(v)))]] }, stem: "The table gives some values of a function $f$.", parts: [
      P("Write down the $y$-intercept of the graph of $f$.", 1, ans.int(y0, mis(y0, [r, "That is where the output is zero. The $y$-intercept has input zero."])), `The graph meets the $y$-axis where $x = 0$, and $f(0) = ${num(y0)}$.`),
      P("Write down an $x$-intercept of the graph of $f$.", 1, ans.int(r, mis(r, [y0, "That is the output when the input is zero."])), `The graph meets the $x$-axis where $f(x) = 0$, and $f(${num(r)}) = 0$.`)] };
  });
  add("fn-vary-long-run-table", 1, "2.4", "asymptotes", "asymptotes-from-values", "table", "Find asymptotes from a table of values", ({ rng }) => {
    const { k, h, c } = until(() => { const k = rng.nonzero(-9, 9), h = rng.nonzero(-6, 7), c = rng.pick([-6, -4, -3, -2, 2, 3, 4, 6]); return k !== h && k !== c && { k, h, c }; }), f = (d) => tidy(k + c / d), D = [10, 100, 1000], N = [0.1, 0.01, 0.001];
    return { params: { k, h, c }, table: { head: ["$x$", ...D.map((d) => M(num(h + d))), ...N.map((d) => M(num(tidy(h + d))))], rows: [["$f(x)$", ...D.map((d) => M(num(f(d)))), ...N.map((d) => M(num(f(d))))]] }, stem: "The graph of a function $f$ has one horizontal asymptote and one vertical asymptote, each at an integer. The table gives some values of $f$.", parts: [
      P("The horizontal asymptote is $y = k$. Write down the value of $k$.", 1, ans.int(k, mis(k, [h, "That is where the outputs become very large in size."])), "Look at the columns where $x$ is large.", `The outputs get closer and closer to $${num(k)}$.`),
      P("The vertical asymptote is $x = h$. Write down the value of $h$.", 1, ans.int(h, mis(h, [k, "That is the value that the outputs approach."])), "Look at the columns where the output is very large in size.", `This happens as $x$ gets closer to $${num(h)}$.`)] };
  });
  add("fn-vary-extremes-on-interval", 2, "2.4", "max-min SL2.2.range", "greatest-and-least-with-technology", "equation", "Greatest and least values on an interval with technology", ({ rng }) => {
    const { c, a, b, lo, hi, L } = until(() => {
      const c = [rng.int(-9, 9), rng.nonzero(-12, 9), rng.nonzero(-6, 6), rng.pick([1, 2, -1, -2])], a = rng.int(-4, -1), b = rng.int(2, 5), f = (x) => c[0] + c[1] * x + c[2] * x * x + c[3] * x ** 3, xs = [...Array(4001)].map((_, i) => a + ((b - a) * i) / 4000), v = xs.map(f), hi = Math.max(...v), lo = Math.min(...v), i = v.indexOf(hi), j = v.indexOf(lo), inner = (n) => n > 40 && n < 3960;
      return inner(i) !== inner(j) && Math.abs(hi) < 200 && Math.abs(lo) < 200 && Math.abs(hi) > 1 && Math.abs(lo) > 1 && !edge(hi) && !edge(lo) && { c, a, b, lo, hi, L: inner(i) ? "greatest" : "least" };
    });
    const d1 = [3 * c[3], 2 * c[2], c[1]], dd = Math.sqrt(d1[1] ** 2 - 4 * d1[0] * d1[2]), f = (x) => c[0] + c[1] * x + c[2] * x * x + c[3] * x ** 3, turn = [(-d1[1] + dd) / (2 * d1[0]), (-d1[1] - dd) / (2 * d1[0])].find((t) => t > a && t < b && Math.abs(f(t) - (L === "greatest" ? hi : lo)) < 0.01), inn = f(turn), end = L === "greatest" ? lo : hi, xe = Math.abs(f(a) - end) < 1e-9 ? a : b;
    const say = (v) => (Number.isInteger(tidy(v)) ? ans.int(tidy(v)) : ans.sf(v)), T = (v) => (Number.isInteger(tidy(v)) ? num(tidy(v)) : `${sf(v)}`), p1 = [`The graph has a turning point at $x = ${sf(turn)}$, where $f(x) = ${T(inn)}$.`, `This is ${L === "greatest" ? "higher" : "lower"} than both ends of the graph.`], p2 = [`Check the ends of the interval: $f(${a}) = ${num(f(a))}$ and $f(${b}) = ${num(f(b))}$.`, `The ${L === "greatest" ? "least" : "greatest"} value is at an end: $f(${xe}) = ${num(end)}$.`];
    return { params: { c, a, b }, stem: `The function $f$ is defined by $f(x) = ${poly(c.slice().reverse())}$, for $${a} \\le x \\le ${b}$.`, parts: [
      P("Use technology to find the greatest value of $f(x)$.", 2, say(L === "greatest" ? inn : hi), ...(L === "greatest" ? p1 : p2)),
      P("Find the least value of $f(x)$.", 2, say(L === "least" ? inn : lo), ...(L === "least" ? p1 : p2))] };
  }, true);
  add("fn-vary-hump-features", 4, "2.4", "max-min asymptotes intersection zeros-intercepts", "features-of-a-new-curve", "equation", "Features of an unfamiliar curve with technology", ({ rng }) => {
    const { a, b, c, k, xm, ym, x2 } = until(() => { const a = rng.int(3, 15), b = rng.pick([0.2, 0.25, 0.3, 0.4, 0.5, 0.6]), c = rng.int(1, 8), xm = 1 / b, ym = (a * xm) / Math.E + c, k = c + rng.int(1, Math.max(1, Math.floor(ym - c - 1))), f = (x) => a * x * Math.exp(-b * x) + c - k; let l = xm, r = 200; if (f(l) <= 0.4) return null; for (let i = 0; i < 100; i++) { const m = (l + r) / 2; if (f(m) > 0) l = m; else r = m; } return !edge(ym) && !edge(l) && { a, b, c, k, xm, ym, x2: l }; });
    return { params: { a, b, c, k }, stem: `Let $f(x) = ${a}x\\,\\mathrm{e}^{-${num(b)}x} + ${c}$, for $x \\ge 0$.`, parts: [
      P("Write down the $y$-intercept of the graph of $f$.", 1, ans.int(c), `$f(0) = 0 + ${c} = ${c}$`),
      P("Find the $x$-coordinate of the maximum point.", 1, Number.isInteger(tidy(xm)) ? ans.int(tidy(xm)) : ans.sf(xm), `The graph on the calculator has its maximum at $x = ${Number.isInteger(tidy(xm)) ? num(tidy(xm)) : sf(xm)}$.`),
      P("Find the greatest value of $f(x)$.", 1, ans.sf(ym), `The $y$-coordinate of the maximum point is $${sf(ym)}$ (to three significant figures).`),
      P("Write down the value that $f(x)$ approaches as $x$ becomes very large.", 1, ans.int(c), `The term with $\\mathrm{e}^{-${num(b)}x}$ approaches $0$, so $f(x)$ approaches $${c}$.`),
      P(`Find the greater solution of the equation $f(x) = ${k}$.`, 2, ans.sf(x2), `Graph $y = f(x)$ and $y = ${k}$. They meet twice.`, `The second meeting point is at $x = ${sf(x2)}$ (to three significant figures).`)] };
  });

  // ======== 2.5 Composite and inverse functions ========
  add("fn-vary-composite-order", 1, "2.5", "composite-expression", "order-from-a-description", "words", "Which composite does the description give?", ({ rng }) => {
    const a = rng.int(2, 6), b = rng.int(2, 9), sq = rng.bool(), first = rng.bool(), F = sq ? "x^{2}" : `${a}x`, fw = sq ? "square a number" : `multiply a number by $${a}$`, fw2 = sq ? "square the result" : `multiply the result by $${a}$`;
    const v = { fg: sq ? `(x + ${b})^{2}` : `${a}(x + ${b})`, gf: `${F} + ${b}`, prod: sq ? `x^{2}(x + ${b})` : `${a}x(x + ${b})`, sum: sq ? `x^{2} + x + ${b}` : lin(a + 1, b) }, code = { fg: sq ? `(x+${b})**2` : `${a}*(x+${b})`, gf: `${sq ? "x*x" : `${a}*x`}+${b}`, prod: `${sq ? "x*x" : `${a}*x`}*(x+${b})`, sum: `${sq ? "x*x" : `${a}*x`}+x+${b}` };
    const r = first ? "gf" : "fg", w = first ? "fg" : "gf", o = (k, why) => O(M(v[k]), code[k], why);
    return { params: { a, b, sq, first }, stem: `Let $f(x) = ${F}$ and $g(x) = x + ${b}$. A machine follows this rule: first ${first ? fw : `add $${b}$ to a number`}, then ${first ? `add $${b}$` : fw2}.`, parts: [
      P("Which expression gives the output of the machine for the input $x$?", 1, ans.choice(rng, o(r), [o(w, "The two steps are in the wrong order."), o("prod", "This multiplies the two functions instead of using one after the other."), o("sum", "This adds the two functions instead of using one after the other.")]), first ? `The first step gives $${F}$. The second step adds $${b}$ to this.` : `The first step gives $x + ${b}$. The second step uses all of this as the input of $f$.`, `The output is $${first ? "(g \\circ f)(x)" : "(f \\circ g)(x)"} = ${v[r]}$.`)] };
  });
  add("fn-vary-composite-table", 1, "2.5", "composite-value SL2.2.inverse-undo", "composite-and-inverse-from-table", "table", "Composite and inverse values from a table", ({ rng }) => {
    const { f, g, a, b } = until(() => { const X = [1, 2, 3, 4, 5], f = rng.shuffle(X), g = rng.shuffle(X), a = rng.int(1, 5), b = rng.int(1, 5); return f[g[a - 1] - 1] !== g[f[a - 1] - 1] && f.indexOf(b) + 1 !== f[b - 1] && g[a - 1] !== a && { f, g, a, b }; }), c = f[g[a - 1] - 1];
    return { params: { f, g, a, b }, table: { head: ["$x$", ...[1, 2, 3, 4, 5].map((x) => M(x))], rows: [["$f(x)$", ...f.map((v) => M(v))], ["$g(x)$", ...g.map((v) => M(v))]] }, stem: "The table gives all the values of two functions $f$ and $g$.", parts: [
      P(`Find $(f \\circ g)(${a})$.`, 1, ans.int(c, mis(c, [g[f[a - 1] - 1], "Use $g$ first, then $f$."], [f[a - 1] * g[a - 1], "This means one function after the other, not a product."])), `$g(${a}) = ${g[a - 1]}$`, `$f(${g[a - 1]}) = ${c}$`),
      P(`Find $f^{-1}(${b})$.`, 1, ans.int(f.indexOf(b) + 1, mis(f.indexOf(b) + 1, [f[b - 1], `That is $f(${b})$. Look for $${b}$ in the row of outputs.`])), `Look for the input that has output $${b}$: $f(${f.indexOf(b) + 1}) = ${b}$.`)] };
  });
  add("fn-vary-inverse-meaning", 1, "2.5", "find-inverse SL2.2.function-model", "meaning-of-an-inverse-value", "words", "What does a value of the inverse mean?", ({ rng }) => {
    const c = rng.pick([["The cost of hiring a boat for $n$ hours is $C(n)$ euros.", "C", (a, b) => `Hiring the boat for $${a}$ hours costs $${b}$ euros.`, () => { const h = rng.int(2, 8); return [h, 12 * h + rng.int(1, 4) * 5]; }], ["After $n$ minutes, the temperature of a drink is $T(n)$ degrees Celsius.", "T", (a, b) => `After $${a}$ minutes the temperature is $${b}$ degrees Celsius.`, () => [rng.int(4, 18), rng.int(28, 70)]], ["After $n$ days, the height of a plant is $H(n)$ centimetres.", "H", (a, b) => `After $${a}$ days the height is $${b}$ centimetres.`, () => [rng.int(8, 25), rng.int(30, 70)]], ["A printer needs $T(n)$ seconds to print $n$ pages.", "T", (a, b) => `The printer needs $${b}$ seconds to print $${a}$ pages.`, () => { const n = rng.int(5, 25); return [n, 3 * n + rng.int(4, 9)]; }]]);
    const [a, b] = c[3](), F = c[1], o = (x, y, w) => O(c[2](x, y), [x, y], w);
    return { params: { a, b }, stem: `${c[0]} The function $${F}$ has an inverse, and $${F}^{-1}(${b}) = ${a}$.`, parts: [
      P(`What does the statement $${F}^{-1}(${b}) = ${a}$ mean?`, 1, ans.choice(rng, o(a, b), [o(b, a, "The input of the inverse is an output of the original function."), O(`The value of $${F}(${b})$ is $\\dfrac{1}{${a}}$.`, "rec", "The notation means the inverse function, not a reciprocal."), O(`The value of $${F}(n)$ decreases from $${b}$ to $${a}$.`, "fall", "The statement links one input and one output. It does not describe a change.")]), `$${F}^{-1}(${b}) = ${a}$ means the same as $${F}(${a}) = ${b}$.`)] };
  });
  add("fn-vary-composite-constant", 2, "2.5", "composite-expression composite-value", "constant-from-a-composite-value", "equation", "Find a constant from a composite value", ({ rng }) => {
    const { a, b, c, p, v } = until(() => { const a = rng.nonzero(-5, 6), b = rng.nonzero(-9, 9), c = rng.nonzero(-6, 6), p = rng.int(-4, 5), v = a * (p * p + c) + b; return Math.abs(a) > 1 && p && p * p + c && a !== b && { a, b, c, p, v }; }), i = p * p + c;
    return { params: { b, c, p, v }, stem: `Let $f(x) = ax ${signed(b)}$, where $a$ is a constant, and $g(x) = x^{2} ${signed(c)}$. It is given that $(f \\circ g)(${num(p)}) = ${num(v)}$.`, parts: [
      P(`Find $g(${num(p)})$.`, 1, ans.int(i), `$g(${num(p)}) = ${paren(p)}^{2} ${signed(c)} = ${num(i)}$`),
      P("Find the value of $a$.", 2, ans.int(a), `$f(${num(i)}) = ${num(v)}$, so $${coef(i, "a")} ${signed(b)} = ${num(v)}$.`, `$${coef(i, "a")} = ${num(v - b)}$, so $a = ${a}$.`),
      P(`Hence find $(g \\circ f)(1)$.`, 1, ans.int((a + b) ** 2 + c), `$f(1) = ${a} ${signed(b)} = ${num(a + b)}$`, `$g(${num(a + b)}) = ${paren(a + b)}^{2} ${signed(c)} = ${num((a + b) ** 2 + c)}$`)] };
  });
  add("fn-vary-composite-undo", 2, "2.5", "composite-expression", "recover-the-inner-function", "equation", "Recover the inner function from a composite", ({ rng }) => {
    const { a, b, m, c } = until(() => { const a = rng.nonzero(-5, 6), b = rng.nonzero(-9, 9), m = rng.nonzero(-5, 6), c = rng.nonzero(-7, 7); return Math.abs(a) > 1 && a * c + b && { a, b, m, c }; }), t = rng.int(2, 5);
    return { params: { a, b, A: a * m, B: a * c + b, t }, stem: `Let $f(x) = ${lin(a, b)}$. The function $g$ is linear and satisfies $(f \\circ g)(x) = ${lin(a * m, a * c + b)}$ for every value of $x$.`, parts: [
      P("The function $g$ can be written as $g(x) = mx + c$. Find the value of $m$.", 2, ans.int(m), `$f(g(x)) = ${coef(a, "g(x)")} ${signed(b)} = ${lin(a * m, a * c + b)}$`, `$${coef(a, "g(x)")} = ${lin(a * m, a * c)}$, so $g(x) = ${lin(m, c)}$ and $m = ${m}$.`),
      P("Find the value of $c$.", 1, ans.int(c), `The constant term of $g(x) = ${lin(m, c)}$ is $${c}$.`),
      P(`Hence find $(g \\circ f)(${t})$.`, 1, ans.int(m * (a * t + b) + c), `$f(${t}) = ${num(a * t + b)}$ and $g(${num(a * t + b)}) = ${num(m * (a * t + b) + c)}$`)] };
  });
  add("fn-vary-inverse-domain", 2, "2.5", "inverse-domain-range find-inverse", "domain-of-the-inverse", "equation", "Domain and values of an inverse function", ({ rng }) => {
    const { h, k, n, m } = until(() => { const h = rng.nonzero(-7, 7), k = rng.nonzero(-9, 9), n = rng.int(1, 5), m = rng.int(1, 6); return m !== n && h !== k && { h, k, n, m }; }), v = k + n * n;
    return { params: { h, k, v }, stem: `The function $f$ is defined by $f(x) = ${factor(h)}^{2} ${signed(k)}$, for $x \\ge ${h}$.`, parts: [
      P("Find the least value of $x$ in the domain of $f^{-1}$.", 2, ans.int(k, mis(k, [h, "That is the least value in the domain of $f$. The domain of the inverse is the range of $f$."])), "The domain of $f^{-1}$ is the range of $f$.", `The least value of $f$ is $f(${h}) = ${k}$, so the domain of $f^{-1}$ is $x \\ge ${k}$.`),
      P(`Find $f^{-1}(${num(v)})$.`, 2, ans.int(h + n, mis(h + n, [h - n, `The domain of $f$ is $x \\ge ${h}$, so choose the larger solution.`])), `$${factor(h)}^{2} ${signed(k)} = ${num(v)}$ gives $${factor(h)}^{2} = ${n * n}$.`, `$x = ${h + n}$ or $x = ${h - n}$. Since $x \\ge ${h}$, $f^{-1}(${num(v)}) = ${h + n}$.`)] };
  });
  add("fn-vary-inverse-error", 2, "2.5", "find-inverse", "find-the-mistake", "table", "Find the mistake in finding an inverse", ({ rng }) => {
    const { a, b, c, e } = until(() => { const a = rng.int(2, 7), b = rng.nonzero(-9, 9), c = rng.int(2, 7); return gcd(a, c) === 1 && gcd(b, c) === 1 && gcd(b, a) === 1 && { a, b, c, e: rng.int(2, 4) }; }), who = rng.pick(NAMES), t = until(() => { const v = rng.nonzero(-6, 6); return (c * v - b) % a === 0 && v; });
    // lines: swap, multiply, subtract, divide
    const l2 = e === 2 ? [`x = ${c}(${lin(a, b, "y")})`, `x-${c}*(${a}*y+(${b}))`] : [`${c}x = ${lin(a, b, "y")}`, `${c}*x-(${a}*y+(${b}))`];
    const l3 = e === 2 ? [`x ${signed(-b * c)} = ${a * c}y`, `x-(${b * c})-${a * c}*y`] : e === 3 ? [`${c}x ${signed(b)} = ${a}y`, `${c}*x+(${b})-${a}*y`] : [`${c}x ${signed(-b)} = ${a}y`, `${c}*x-(${b})-${a}*y`];
    const l4 = e === 2 ? [`y = \\dfrac{x ${signed(-b * c)}}{${a * c}}`, `(x-(${b * c}))/${a * c}-y`] : e === 3 ? [`y = \\dfrac{${c}x ${signed(b)}}{${a}}`, `(${c}*x+(${b}))/${a}-y`] : [`y = \\dfrac{${c}x}{${a}} ${signed(-b)}`, `${c}*x/${a}-(${b})-y`];
    const L = [[`x = \\dfrac{${lin(a, b, "y")}}{${c}}`, `x-(${a}*y+(${b}))/${c}`], l2, l3, l4], why = { 2: `Both sides must be multiplied by $${c}$ to remove the denominator.`, 3: `To undo $${signed(b)}$, use $${signed(-b)}$ on both sides.`, 4: `The whole of the left side must be divided by $${a}$, not only the first term.` };
    return { params: { a, b, c, t, lines: L.map((l) => l[1]) }, stem: `${who} tries to find the inverse of $f(x) = \\dfrac{${lin(a, b)}}{${c}}$. Line $1$ correctly exchanges $x$ and $y$. The working has one mistake.`, table: { head: ["Line", "Working"], rows: L.map((l, i) => [M(i + 1), M(l[0])]) }, parts: [
      P("In which line does the mistake happen?", 1, ans.choice(rng, O(`Line $${e}$`, e), [2, 3, 4].filter((i) => i !== e).map((i) => O(`Line $${i}$`, i, i < e ? "This line follows correctly from the line before." : "The mistake is in an earlier line."))), why[e]),
      P(`Find the correct value of $f^{-1}(${num(t)})$.`, 2, ans.int((c * t - b) / a), `Solve $\\dfrac{${lin(a, b)}}{${c}} = ${num(t)}$, so $${lin(a, b)} = ${num(c * t)}$.`, `$${a}x = ${num(c * t - b)}$, so $f^{-1}(${num(t)}) = ${num((c * t - b) / a)}$.`)] };
  });
  add("fn-vary-composite-logarithm", 4, "2.5 2.9", "composite-value composite-expression find-inverse", "composite-with-logarithm", "equation", "Composites with a logarithm on the calculator", ({ rng }) => {
    const { a, b, p, w, v, A, B, C } = until(() => { const a = rng.int(2, 9), b = rng.int(2, 6), p = rng.int(2, 6), v = rng.int(2, 4) + 0.5, w = rng.int(3, 20), A = Math.log(p * p + b + a), B = Math.exp(v) - a, C = Math.exp(Math.sqrt(w)) - a; return b !== w && B > 1 && ![A, B, C].some(edge) && { a, b, p, w, v, A, B, C }; });
    return { params: { a, b, p, w: w + b, v }, stem: `Let $f(x) = \\ln(x + ${a})$, for $x > ${-a}$, and $g(x) = x^{2} + ${b}$, for $x \\in \\mathbb{R}$.`, parts: [
      P(`Find $(f \\circ g)(${p})$.`, 2, ans.sf(A), `$g(${p}) = ${p}^{2} + ${b} = ${p * p + b}$`, `$f(${p * p + b}) = \\ln ${p * p + b + a} = ${sf(A)}$ (to three significant figures)`),
      P(`Find $f^{-1}(${num(v)})$.`, 2, ans.sf(B), `$\\ln(x + ${a}) = ${num(v)}$, so $x + ${a} = \\mathrm{e}^{${num(v)}}$.`, `$x = \\mathrm{e}^{${num(v)}} - ${a} = ${sf(B)}$ (to three significant figures)`),
      P(`Find the greater solution of $(g \\circ f)(x) = ${w + b}$.`, 3, ans.sf(C), `$\\left(\\ln(x + ${a})\\right)^{2} + ${b} = ${w + b}$, so $\\left(\\ln(x + ${a})\\right)^{2} = ${w}$.`, `The greater solution has $\\ln(x + ${a}) = \\sqrt{${w}}$.`, `$x = \\mathrm{e}^{\\sqrt{${w}}} - ${a} = ${sf(C)}$ (to three significant figures)`)] };
  });
})(typeof window !== "undefined" ? window : globalThis);
