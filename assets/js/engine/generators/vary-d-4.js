/* More kinds of question for AI HL polar form, matrices and eigenvalues (1.13, 1.14, 1.15).
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-d-4.mjs, same ids. */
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
    E.registerAll({ home: "ai-hl", format: "value", calculator: () => calc }, [Object.assign({ type, unknown, representation, levels: [level], syllabus: [code], skills: skills.split(" ").map((s) => `AI-AHL${code}.${s}`), title, build }, extra)]);
  const I = "\\mathrm{i}", EX = "\\mathrm{e}", V = (s) => `\\boldsymbol{${s}}`, tx = (x) => (typeof x === "string" ? x : num(x));
  const mat = (rows) => `\\begin{pmatrix} ${rows.map((r) => r.map(tx).join(" & ")).join(" \\\\ ")} \\end{pmatrix}`, col = (...v) => mat(v.map((x) => [x]));
  // a + bi, and a + bi with an exact coefficient of i given as text
  const cx = (a, b) => expr([[a, ""], [b, I]]);
  // exponential form with an angle of n pi / d, and with a decimal angle
  const ang = (n, d) => piFrac(n, d).replace("\\dfrac", "\\frac"), ep = (n, d) => `${EX}^{${ang(n, d)}${I}}`, ed = (t) => `${EX}^{${coef(t, I)}}`;
  const mm = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0))), mv = (A, v) => A.map((r) => r[0] * v[0] + r[1] * v[1]), det = (A) => A[0][0] * A[1][1] - A[0][1] * A[1][0];

  // ======== 1.13 polar and exponential form ========
  add("t1-vary-ai-quarter-turn", "image-of-a-point", "equation", 1, N, "1.13", "geometric-interpretation", "Multiply a complex number by i or by minus i", ({ rng }) => {
    const [a, b] = until(() => { const v = [rng.nonzero(-9, 9), rng.nonzero(-9, 9)]; return Math.abs(v[0]) !== Math.abs(v[1]) && v; }), s = rng.pick([1, -1]), u = s === 1 ? I : `-${I}`, w = [-s * b, s * a];
    return { params: { a, b, s }, stem: `On an Argand diagram, the point $\\mathrm{P}$ represents $z = ${cx(a, b)}$, and the point $\\mathrm{Q}$ represents $w = ${s === 1 ? "" : "-"}${I}z$.`, parts: [
      P("Which transformation about the origin sends $\\mathrm{P}$ to $\\mathrm{Q}$?", 1, ans.choice(rng, O(s, `A rotation of $90^\\circ$ ${s === 1 ? "anticlockwise" : "clockwise"}`), [O(-s, `A rotation of $90^\\circ$ ${s === 1 ? "clockwise" : "anticlockwise"}`, "Check the sign of the argument of the multiplier."), O(2, "A rotation of $180^\\circ$", "A half turn is multiplication by $-1$."), O(0, "A reflection in the real axis", "This reflection gives the conjugate. It is not a multiplication by a fixed number.")]), `The modulus of $${u}$ is $1$ and its argument is $${s === 1 ? "" : "-"}\\dfrac{\\pi}{2}$.`),
      P("Find the real part of $w$.", 1, ans.int(w[0]), `$${u}(${cx(a, b)}) = ${cx(w[0], w[1])}$`, `The real part is $${num(w[0])}$.`),
    ] };
  });
  add("t1-vary-ai-right-quadrant", "choose-the-polar-form", "equation", 1, C, "1.13", "cartesian-to-polar", "Which polar form is correct?", ({ rng }) => {
    const { a, b, r, t, u } = until(() => { const a = -rng.int(1, 9), b = rng.nonzero(-9, 9), r = Math.hypot(a, b), u = Math.atan(b / a), t = Math.atan2(b, a); return Math.abs(a) !== Math.abs(b) && ![r, t, u, -t].some(edge) && Math.abs(Math.abs(u) - Math.PI / 4) > 0.05 && { a, b, r, t, u }; });
    const f = (R, th) => M(`${sf(R)}\\left(\\cos ${th < 0 ? `(${sf(th)})` : sf(th)} + ${I}\\sin ${th < 0 ? `(${sf(th)})` : sf(th)}\\right)`);
    return { params: { a, b }, stem: `Let $z = ${cx(a, b)}$. Angles are in radians.`, parts: [
      P("Which expression is equal to $z$, to three significant figures?", 2, ans.choice(rng, O([r, t], f(r, t)), [O([r, u], f(r, u), "The inverse tangent gives an angle in the wrong quadrant. Sketch the point first."), O([r, -t], f(r, -t), "This is the conjugate of $z$."), O([Math.abs(a) + Math.abs(b), t], f(Math.abs(a) + Math.abs(b), t), "The modulus is the distance from the origin. It is not the sum of the two parts.")]), `$|z| = \\sqrt{${paren(a)}^{2} + ${paren(b)}^{2}} = ${sf(r)}$`, `The point is in the ${b > 0 ? "second" : "third"} quadrant, so the argument is $${sf(u, 4)} ${b > 0 ? "+" : "-"} \\pi = ${sf(t)}$.`),
    ] };
  });
  add("t1-vary-ai-same-number", "equal-argument-after-full-turns", "equation", 1, N, "1.13", "geometric-interpretation", "The same complex number with a different argument", ({ rng }) => {
    const { r, n, d } = until(() => { const d = rng.pick([3, 4, 5, 6, 7, 8]), n = rng.int(1, 2 * d - 1); return fmt.gcd(n, d) === 1 && { r: rng.int(2, 9), n, d }; }), k = rng.pick([1, -1, 2]), f = (R, N1) => M(`${R === 1 ? "" : R}${ep(N1, d)}`), g = n + 2 * d * k;
    return { params: { r, n, d }, stem: `Let $z = ${r}${ep(n, d)}$.`, parts: [P("Which number is equal to $z$?", 1, ans.choice(rng, O([r, g, d], f(r, g)), [O([r, n + d, d], f(r, n + d), "The angle has changed by a half turn. This gives $-z$."), O([r, -n, d], f(r, -n), "The opposite angle gives the conjugate."), O([-r, n + 2 * d, d], M(`-${r}${ep(n + 2 * d, d)}`), "A full turn does not change the sign.")]), `A change of $2\\pi$ in the argument is a full turn, so the number does not change.`, `$${piFrac(n, d)} ${k > 0 ? "+" : "-"} ${2 * Math.abs(k)}\\pi = ${piFrac(g, d)}$`)] };
  });
  add("t1-vary-ai-read-the-wave", "amplitude-and-start-from-exponential", "words", 1, C, "1.13", "sum-sinusoids polar-to-cartesian", "Read a wave from its complex form", ({ rng }) => {
    const { A, w, c, v } = until(() => { const A = rng.int(3, 40), w = rng.pick([2, 3, 4, 5, 10, 20, 50]), c = rng.int(2, 14) / 10, v = A * Math.cos(c); return Math.abs(v) > 1 && !edge(v) && { A, w, c, v }; }), s = rng.pick([["The voltage in a circuit", "volts"], ["The displacement of a vibrating string", "millimetres"], ["The displacement of a floating marker", "centimetres"]]);
    return { params: { A, w, c }, stem: `${s[0]} after $t$ seconds, in ${s[1]}, is the real part of $${A}${EX}^{(${w}t + ${num(c)})${I}}$.`, parts: [
      P("Write down the greatest value of this quantity.", 1, ans.int(A, { misconceptions: [{ value: A + w, text: "The modulus alone gives the amplitude." }] }), `The real part is $${A}\\cos(${w}t + ${num(c)})$, so the greatest value is the modulus, $${A}$.`),
      P("Find the value when $t = 0$.", 1, ans.sf(v), `$${A}\\cos ${num(c)} = ${sf(v)}$, with the calculator in radians.`),
    ] };
  });
  add("t1-vary-ai-first-real-power", "smallest-power-on-the-positive-axis", "equation", 2, N, "1.13", "multiply-divide-powers geometric-interpretation", "Find the first power that is a positive real number", ({ rng }) => {
    const { r, a, d, n } = until(() => { const d = rng.pick([3, 4, 5, 6, 8, 9, 10, 12]), a = rng.nonzero(-7, 7), r = rng.int(2, 5); let n = 1; while ((n * a) % (2 * d)) n++; return Math.abs(a) < d && fmt.gcd(a, d) === 1 && r ** n < 70000 && { r, a, d, n }; }); let k = 1; while ((k * a) % d) k++;
    return { params: { r, a, d }, stem: `Let $z = ${r}${ep(a, d)}$, and let $n$ be a positive integer.`, parts: [
      P("Find the smallest value of $n$ for which $z^{n}$ is a real number.", 2, ans.int(k), `The argument of $z^{n}$ is $${piFrac(a, d)} \\times n$. It must be a multiple of $\\pi$.`, `The smallest value is $n = ${k}$.`),
      P("Find the smallest value of $n$ for which $z^{n}$ is a positive real number.", 1, ans.int(n), `The argument must be a multiple of $2\\pi$, so $n = ${n}$.`),
      P("Find the value of $z^{n}$ for the value of $n$ that makes $z^{n}$ positive.", 1, ans.int(r ** n), `$${r}^{${n}} = ${num(r ** n)}$`),
    ] };
  });
  add("t1-vary-ai-find-the-multiplier", "scale-and-turn-between-points", "equation", 2, C, "1.13", "geometric-interpretation cartesian-to-polar", "Find the multiplier that moves one point to another", ({ rng }) => {
    const { a, b, c, d, k, t } = until(() => { const [a, b, c, d] = [0, 0, 0, 0].map(() => rng.nonzero(-9, 9)), k = Math.hypot(c, d) / Math.hypot(a, b), t = Math.atan2(a * d - b * c, a * c + b * d); return !edge(k) && !edge(t) && Math.abs(t) > 0.2 && Math.abs(t) < 3 && { a, b, c, d, k, t }; });
    return { params: { a, b, c, d }, stem: `The complex numbers $z = ${cx(a, b)}$ and $w = ${cx(c, d)}$ satisfy $w = mz$, where $m$ is a complex number. Multiplication by $m$ is an enlargement and a rotation about the origin.`, parts: [
      P("Find the scale factor of the enlargement.", 2, ans.sf(k), `$|m| = \\dfrac{|w|}{|z|} = \\dfrac{\\sqrt{${c * c + d * d}}}{\\sqrt{${a * a + b * b}}} = ${sf(k)}$`),
      P("Find the angle of the rotation in radians, between $-\\pi$ and $\\pi$. A positive angle is anticlockwise.", 2, ans.sf(t), `$m = \\dfrac{${cx(c, d)}}{${cx(a, b)}}$. With technology, find the argument of $m$.`, `$\\arg m = ${sf(t)}$`),
    ] };
  });
  add("t1-vary-ai-product-and-quotient", "two-numbers-from-product-and-quotient", "equation", 2, N, "1.13", "multiply-divide-powers", "Find a complex number from a product and a quotient", ({ rng }) => {
    const { r, s, d, p, q } = until(() => { const s = rng.int(2, 6), r = s * rng.int(2, 5), d = rng.pick([5, 7, 8, 9, 10, 12]), p = rng.int(1, d - 1), q = rng.int(1, d - 1); return p !== q && p + q < d && { r, s, d, p, q }; });
    return { params: { R: r * s, k: r / s, d, u: p + q, v: p - q }, stem: `The complex numbers $z$ and $w$ satisfy $zw = ${r * s}${ep(p + q, d)}$ and $\\dfrac{z}{w} = ${r / s}${ep(p - q, d)}$. The arguments of $z$ and $w$ are between $0$ and $\\dfrac{\\pi}{2}$.`.replace("$0$ and $\\dfrac{\\pi}{2}$", "$0$ and $\\pi$, and their sum is less than $\\pi$"), parts: [
      P("Find $|z|$.", 2, ans.int(r), `Multiply the two equations: $z^{2}$ has modulus $${r * s} \\times ${r / s} = ${r * r}$.`, `$|z| = ${r}$`),
      P("Find the argument of $z$.", 2, ans.exact((p * Math.PI) / d, piFrac(p, d)), `The argument of $z^{2}$ is $${piFrac(p + q, d)} + ${p < q ? `\\left(${piFrac(p - q, d)}\\right)` : piFrac(p - q, d)} = ${piFrac(2 * p, d)}$.`, `$\\arg z = ${piFrac(p, d)}$`),
    ] };
  });
  add("t1-vary-ai-diagonal-power", "power-of-a-diagonal-number", "equation", 3, N, "1.13", "cartesian-to-polar multiply-divide-powers", "Find a high power of a number on a diagonal", ({ rng }) => {
    const { k, sx, sy, n } = until(() => { const k = rng.int(1, 3), n = rng.pick([4, 6, 8, 10, 12]); return k ** n < 5000 && { k, sx: rng.pick([1, -1]), sy: rng.pick([1, -1]), n }; }), q = { "1,1": 1, "-1,1": 3, "-1,-1": -3, "1,-1": -1 }[[sx, sy]];
    const m = 2 * k * k, R = m ** (n / 2), j = (((q * n) / 2) % 4 + 4) % 4, re = [1, 0, -1, 0][j] * R, im = [0, 1, 0, -1][j] * R;
    return { params: { a: sx * k, b: sy * k, n }, stem: `Let $z = ${cx(sx * k, sy * k)}$.`, parts: [
      P("Find $|z|^{2}$.", 1, ans.int(m), `$${paren(sx * k)}^{2} + ${paren(sy * k)}^{2} = ${m}$`),
      P("Find the argument of $z$, between $-\\pi$ and $\\pi$.", 2, ans.exact((q * Math.PI) / 4, piFrac(q, 4)), "The point is on a diagonal of a square with a corner at the origin, so the angle to the real axis is $\\dfrac{\\pi}{4}$.", `The point is in the ${{ 1: "first", 3: "second", "-3": "third", "-1": "fourth" }[q]} quadrant, so the argument is $${piFrac(q, 4)}$.`),
      P(`Hence find the real part of $z^{${n}}$.`, 2, ans.int(re), `$|z^{${n}}| = ${m}^{${n / 2}} = ${num(R)}$, and the argument is $${n} \\times ${q < 0 ? `\\left(${piFrac(q, 4)}\\right)` : piFrac(q, 4)} = ${piFrac(q * n, 4)}$.`, `$z^{${n}} = ${re ? num(re) : coef(im, I)}$, so the real part is $${num(re)}$.`),
      P(`Write down the imaginary part of $z^{${n}}$.`, 1, ans.int(im), `The imaginary part is $${num(im)}$.`),
    ] };
  });
  add("t1-vary-ai-turn-about-a-centre", "square-by-complex-rotation", "words", 3, N, "1.13", "geometric-interpretation", "Use complex numbers to turn a point about another point", ({ rng }) => {
    const { c, a, s } = until(() => { const c = [rng.nonzero(-6, 6), rng.nonzero(-6, 6)], a = [rng.nonzero(-8, 8), rng.nonzero(-8, 8)]; return a[0] !== c[0] && a[1] !== c[1] && Math.hypot(a[0] - c[0], a[1] - c[1]) < 6 && { c, a, s: rng.pick([1, -1]) }; }), u = [a[0] - c[0], a[1] - c[1]], v = [-s * u[1], s * u[0]], b = [c[0] + v[0], c[1] + v[1]], m = s === 1 ? I : `-${I}`;
    return { params: { c, a, s }, stem: `On a plan of a garden, points are given by complex numbers, in metres. A gate is fixed at the point $c = ${cx(...c)}$. The end of the gate is at $a = ${cx(...a)}$. The gate then turns $90^\\circ$ ${s === 1 ? "anticlockwise" : "clockwise"} about $c$, and its end moves to $b$.`, parts: [
      P("Find the square of the length of the gate, in square metres.", 1, ans.int(u[0] ** 2 + u[1] ** 2), `$a - c = ${cx(...u)}$`, `$${paren(u[0])}^{2} + ${paren(u[1])}^{2} = ${u[0] ** 2 + u[1] ** 2}$`),
      P("Find the real part of $b$.", 3, ans.int(b[0]), `Multiply $a - c$ by $${m}$ to turn it: $${m}(${cx(...u)}) = ${cx(...v)}$`, `$b = c + (${cx(...v)})$`, `The real part is $${num(c[0])} + ${paren(v[0])} = ${num(b[0])}$.`),
      P("Find the imaginary part of $b$.", 1, ans.int(b[1]), `$${num(c[1])} + ${paren(v[1])} = ${num(b[1])}$`),
    ] };
  });
  add("t1-vary-ai-difference-of-waves", "first-greatest-difference", "words", 4, C, "1.13", "sum-sinusoids cartesian-to-polar", "Find when the difference of two waves is greatest", ({ rng }) => {
    const { A, B, p, q, w, R, f, t, m } = until(() => { const A = rng.int(3, 20), B = rng.int(3, 20), p = rng.int(1, 14) / 10, q = rng.int(1, 14) / 10, w = rng.pick([2, 3, 4, 5]), x = A * Math.cos(p) - B * Math.cos(q), y = A * Math.sin(p) - B * Math.sin(q), R = Math.hypot(x, y), f = Math.atan2(y, x); let t = -f / w; if (t < 0) t += (2 * Math.PI) / w; return Math.abs(p - q) > 0.25 && Math.abs(f) > 0.1 && Math.abs(f) < 3 && ![R, f, t, x, y].some(edge) && { A, B, p, q, w, R, f, t, m: [x, y] }; });
    const s = rng.pick([["Two people swing on ropes that hang side by side. Their displacements from the centre, in metres, are", "distance between them, measured to one side", 10], ["The depths of water in two tanks change with time. The changes from the normal depth, in centimetres, are", "difference between the two changes", 1], ["Two voltages in a circuit, in volts, are", "voltage difference", 1]]).slice();
    const k = s[2], a1 = A === k ? "" : num(A / k), b1 = B === k ? "" : num(B / k);
    return { params: { A: A / k, B: B / k, p, q, w }, stem: `${s[0]} $u = ${a1}\\cos(${w}t + ${num(p)})$ and $v = ${b1}\\cos(${w}t + ${num(q)})$, where $t \\ge 0$ is in seconds. The function $D = u - v$ can be written as $D = R\\cos(${w}t + \\theta)$, where $R > 0$ and $-\\pi < \\theta \\le \\pi$.`, parts: [
      P("Find the value of $R$.", 3, ans.sf(R / k), `$D$ is the real part of $${EX}^{${w}t${I}}\\left(${a1}${ed(p)} - ${b1}${ed(q)}\\right)$.`, `$${a1}${ed(p)} - ${b1}${ed(q)} = ${sf(m[0] / k, 4)} ${m[1] < 0 ? "-" : "+"} ${sf(Math.abs(m[1] / k), 4)}${I}$`, `$R = ${sf(R / k)}$`),
      P("Find the value of $\\theta$.", 2, ans.sf(f), `The point is in the ${m[0] > 0 ? (m[1] > 0 ? "first" : "fourth") : m[1] > 0 ? "second" : "third"} quadrant.`, `$\\theta = ${sf(f)}$`),
      P("Find the first time when $D$ has its greatest value.", 2, ans.sf(t), `$D$ is greatest when $${w}t ${f < 0 ? "-" : "+"} ${sf(Math.abs(f), 4)}$ is a multiple of $2\\pi$.`, f < 0 ? `$t = \\dfrac{${sf(-f, 4)}}{${w}} = ${sf(t)}$` : `$t = \\dfrac{2\\pi - ${sf(f, 4)}}{${w}} = ${sf(t)}$`),
    ] };
  });

  // ======== 1.14 matrices ========
  add("t1-vary-ai-which-inverse", "choose-the-inverse", "equation", 1, N, "1.14", "inverse", "Which matrix is the inverse?", ({ rng }) => {
    const A = until(() => { const [a, b, c, d] = [0, 0, 0, 0].map(() => rng.nonzero(-6, 7)); return Math.abs(a * d - b * c) === 1 && a !== d && b !== c && [[a, b], [c, d]]; }), [[a, b], [c, d]] = A, D = a * d - b * c, k = (m) => m.map((r) => r.map((x) => x * D)), o = (m, w) => O(m, M(mat(m)), w);
    return { params: { A }, stem: `Let $${V("A")} = ${mat(A)}$. The determinant of $${V("A")}$ is $${D}$.`, parts: [P(`Which matrix is $${V("A")}^{-1}$?`, 1, ans.choice(rng, o(k([[d, -b], [-c, a]])), [o(k([[d, b], [c, a]]), "The other two entries must change sign."), o(k([[a, -b], [-c, d]]), "The entries on the leading diagonal must change places."), o(k([[d, -c], [-b, a]]), "Only the entries on the leading diagonal change places."), o(k([[-d, b], [c, -a]]), "Check the sign of the determinant.")]), "Exchange the two entries on the leading diagonal, change the signs of the other two entries, and divide by the determinant.")] };
  });
  add("t1-vary-ai-singular-value", "entry-with-no-inverse", "equation", 1, N, "1.14", "determinant unknown-entries", "Find the entry for which a matrix has no inverse", ({ rng }) => {
    const { a, b, c, k, pos } = until(() => { const a = rng.nonzero(-8, 8), b = rng.nonzero(-9, 9), c = rng.nonzero(-9, 9), k = (b * c) / a; return Number.isInteger(k) && Math.abs(a) > 1 && { a, b, c, k, pos: rng.int(0, 1) }; }), A = pos ? [[a, b], [c, "k"]] : [["k", b], [c, a]];
    return { params: { a, b, c, pos }, stem: `Let $${V("A")} = ${mat(A)}$, where $k$ is a real number. The matrix $${V("A")}$ does not have an inverse.`, parts: [P("Find the value of $k$.", 2, ans.int(k), `The determinant is zero: $${coef(a, "k")} - ${paren(b)} \\times ${paren(c)} = 0$`, `$${coef(a, "k")} = ${num(b * c)}$, so $k = ${num(k)}$.`)] };
  });
  add("t1-vary-ai-combined-entries", "multiple-and-difference-of-matrices", "table", 1, N, "1.14", "multiply unknown-entries", "Combine two matrices of sales", ({ rng }) => {
    const A = [0, 1].map(() => [rng.int(4, 40), rng.int(4, 40)]), B = [0, 1].map(() => [rng.int(2, 30), rng.int(2, 30)]), n = rng.int(3, 6), i = rng.int(0, 1), j = rng.int(0, 1), item = rng.pick([["small lamps", "large lamps"], ["adult tickets", "child tickets"], ["notebooks", "pens"], ["loaves", "cakes"]]), v = n * A[i][j] + B[i][j], shop = ["\\mathrm{X}", "\\mathrm{Y}"];
    return { params: { A, B, n, i, j }, stem: `The matrix $${V("A")} = ${mat(A)}$ shows the sales of two shops on a normal day. The matrix $${V("B")} = ${mat(B)}$ shows the sales on one special day. The rows are for shops $${shop[0]}$ and $${shop[1]}$. The columns are for ${item[0]} and ${item[1]}.`, parts: [
      P(`Which matrix gives the total sales for $${n}$ normal days and the special day?`, 1, ans.choice(rng, O("nA", M(`${n}${V("A")} + ${V("B")}`)), [O("nB", M(`${V("A")} + ${n}${V("B")}`), "The special day happens only once."), O("n", M(`${n}(${V("A")} + ${V("B")})`), "This counts the special day more than once."), O("AB", M(`${n}${V("A")}${V("B")}`), "A total uses addition of matrices, not multiplication.")]), "Multiply the normal day by the number of days, then add the special day."),
      P(`Find the total number of ${item[j]} that shop $${shop[i]}$ sells in this time.`, 1, ans.int(v), `$${n} \\times ${A[i][j]} + ${B[i][j]} = ${v}$`),
    ] };
  });
  add("t1-vary-ai-commuting-matrices", "entries-so-that-order-does-not-matter", "equation", 2, N, "1.14", "unknown-entries multiply", "Find entries so that two matrices can be multiplied in either order", ({ rng }) => {
    // B = xA + yI commutes with A
    const { A, B } = until(() => { const [a, b, c, d] = [0, 0, 0, 0].map(() => rng.nonzero(-4, 5)), x = rng.pick([-2, -1, 1, 2, 3]), y = rng.nonzero(-5, 5), B = [[x * a + y, x * b], [x * c, x * d + y]]; return a !== d && B[0][0] && B[1][1] && !(x === 1 && !y) && { A: [[a, b], [c, d]], B }; }), [[a, b], [c, d]] = A, [[e, f], [g, h]] = B;
    return { params: { A, e, f }, stem: `Let $${V("A")} = ${mat(A)}$ and $${V("B")} = ${mat([[e, f], ["p", "q"]])}$, where $p$ and $q$ are real numbers. It is given that $${V("AB")} = ${V("BA")}$.`, parts: [
      P("Find the value of $p$.", 2, ans.int(g), "Compare the entries in the first row and the first column.", `$${num(a)}${br(e)} + ${coef(b, "p").replace(/^-/, "(-") + (b < 0 ? ")" : "")} = ${num(e)}${br(a)} + ${paren(f)}${br(c)}$, so $p = ${num(g)}$.`),
      P("Find the value of $q$.", 2, ans.int(h), "Compare the entries in the first row and the second column.", `$${num(a)}${br(f)} + ${coef(b, "q").replace(/^-/, "(-") + (b < 0 ? ")" : "")} = ${num(e)}${br(b)} + ${paren(f)}${br(d)}$, so $q = ${num(h)}$.`),
    ] };
  });
  add("t1-vary-ai-decode-message", "message-from-a-coded-pair", "table", 2, N, "1.14", "inverse solve-with-inverse", "Decode a pair of letters with a key matrix", ({ rng }) => {
    const AL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", w = rng.pick("GO UP NO WE IT AT BE BY DO HE IF IN IS ME MY OF ON OR SO TO US AM AN AS OX".split(" ")), v = [...w].map((l) => AL.indexOf(l) + 1), K = until(() => { const [a, b, c, d] = [0, 0, 0, 0].map(() => rng.int(1, 6)); return a * d - b * c === 1 && [[a, b], [c, d]]; }), e = mv(K, v), J = [[K[1][1], -K[0][1]], [-K[1][0], K[0][0]]];
    return { params: { K, e }, stem: `Each letter of a word is replaced by its position in the alphabet, so $\\mathrm{A}$ is $1$, $\\mathrm{B}$ is $2$ and $\\mathrm{Z}$ is $26$. A word with two letters gives a column $\\boldsymbol{x}$. The coded column is $\\boldsymbol{y} = ${V("K")}\\boldsymbol{x}$, where $${V("K")} = ${mat(K)}$. The coded column for one word is $${col(...e)}$.`, parts: [
      P(`Find the entry in the first row and the second column of $${V("K")}^{-1}$.`, 1, ans.int(-K[0][1]), `The determinant is $${K[0][0]} \\times ${K[1][1]} - ${K[0][1]} \\times ${K[1][0]} = 1$.`, `$${V("K")}^{-1} = ${mat(J)}$`),
      P("Find the position in the alphabet of the first letter.", 2, ans.int(v[0]), `$\\boldsymbol{x} = ${V("K")}^{-1}\\boldsymbol{y}$`, `First row: $${num(J[0][0])} \\times ${e[0]} + ${paren(J[0][1])} \\times ${e[1]} = ${v[0]}$`),
      P("Find the position in the alphabet of the second letter.", 1, ans.int(v[1]), `Second row: $${num(J[1][0])} \\times ${e[0]} + ${J[1][1]} \\times ${e[1]} = ${v[1]}$`, `The word is $\\text{${w}}$.`),
    ] };
  });
  add("t1-vary-ai-square-relation", "relation-then-inverse", "equation", 3, N, "1.14", "powers inverse unknown-entries", "Use a relation for the square of a matrix to find its inverse", ({ rng }) => {
    const A = until(() => { const [a, b, c, d] = [0, 0, 0, 0].map(() => rng.nonzero(-5, 6)), t = a + d, D = a * d - b * c; return t && D && Math.abs(D) > 1 && Math.abs(D) < 13 && [[a, b], [c, d]]; }), [[a, b], [c, d]] = A, t = a + d, D = det(A), S = mm(A, A);
    return { params: { A }, stem: `Let $${V("A")} = ${mat(A)}$, and let $${V("I")}$ be the identity matrix. The matrix satisfies $${V("A")}^{2} = p${V("A")} + q${V("I")}$, where $p$ and $q$ are real numbers.`, parts: [
      P(`Find the entry in the first row and the second column of $${V("A")}^{2}$.`, 1, ans.int(S[0][1]), `$${num(a)}${br(b)} + ${paren(b)}${br(d)} = ${num(S[0][1])}$`),
      P("Find the value of $p$.", 1, ans.int(t), `The matrix $q${V("I")}$ does not change this entry, so $${coef(b, "p")} = ${num(S[0][1])}$ and $p = ${num(t)}$.`),
      P("Find the value of $q$.", 2, ans.int(-D), `The first entry of $${V("A")}^{2}$ is $${paren(a)}^{2} + ${paren(b)}${br(c)} = ${num(S[0][0])}$.`, `$${num(S[0][0])} = ${num(t)}${br(a)} + q$, so $q = ${num(-D)}$.`),
      P(`The relation gives $${V("A")}^{-1} = r(${V("A")} - p${V("I")})$. Find the value of $r$.`, 2, ans.frac(-1, D), `$${V("A")}(${V("A")} - p${V("I")}) = q${V("I")}$`, `Divide by $q$: $r = ${frac(-1, D)}$`),
    ] };
  });
  add("t1-vary-ai-age-groups", "matrix-power-population", "table", 4, C, "1.14", "powers multiply", "Predict a population in two age groups with a matrix power", ({ rng }) => {
    const { b1, b2, s, u, x, n, A, tot, pc, one } = until(() => { const b1 = rng.int(1, 5) / 10, b2 = rng.int(5, 20) / 10, s = rng.int(2, 7) / 10, u = rng.int(3, 8) / 10, x = [10 * rng.int(8, 60), 10 * rng.int(8, 60)], n = rng.int(4, 9), A = [[b1, b2], [s, u]]; let v = x; const one = mv(A, x); for (let i = 0; i < n; i++) v = mv(A, v); const tot = v[0] + v[1], pc = (100 * v[0]) / tot; const grow = (b1 + u + Math.sqrt((b1 - u) ** 2 + 4 * b2 * s)) / 2; return one[0] % 1 === 0 && b1 + s <= 0.9 && ![b1, b2, u].includes(s) && grow > 0.85 && grow < 1.25 && tot > 100 && !edge(tot) && !edge(pc) && !edge(v[0]) && { b1, b2, s, u, x, n, A, tot, pc, one }; });
    const an = rng.pick(["birds", "deer", "seals", "turtles", "foxes"]); let v = x; for (let i = 0; i < n; i++) v = mv(A, v);
    return { params: { A, x, n }, stem: `A population of ${an} has $${x[0]}$ young animals and $${x[1]}$ adults. Each year the numbers change by the matrix $${V("M")} = ${mat(A)}$. The first row gives the new number of young animals and the second row gives the new number of adults.`, parts: [
      P(`What does the entry in the second row and the first column of $${V("M")}$ mean?`, 1, ans.choice(rng, O("sy", "The fraction of young animals that become adults in one year"), [O("ya", "The mean number of young animals from each adult in one year", "This is the entry in the first row and the second column."), O("aa", "The fraction of adults that are still alive after one year", "This is the entry in the second row and the second column."), O("yy", "The fraction of the population that is young", "The entries are rates of change. They do not describe the present population.")]), "The entry is in the row for adults and the column for young animals."),
      P(`Find the total population after $${n}$ years.`, 3, ans.sf(tot), `With technology, $${V("M")}^{${n}}${col(...x)} = ${col(num(Number(v[0].toFixed(1))), num(Number(v[1].toFixed(1))))}$.`, `The total is $${sf(tot)}$.`),
      P(`Find the percentage of the population that is young after $${n}$ years.`, 2, ans.sf(pc), `$\\dfrac{${num(Number(v[0].toFixed(1)))}}{${num(Number(tot.toFixed(1)))}} \\times 100\\% = ${sf(pc)}\\%$`),
    ] };
  });

  // ======== 1.15 eigenvalues and eigenvectors ========
  // [[a, b], [c, d]] from whole eigenvalues and eigenvectors with small entries
  const eigen = (rng, ok = () => true, L = [-4, 7]) => until(() => {
    const p = rng.int(1, 4), q = rng.nonzero(-4, 4), r = rng.int(1, 4), s = rng.nonzero(-4, 4), D = p * s - q * r, l = rng.nonzero(...L), k = rng.nonzero(...L); if (!D || l === k || fmt.gcd(p, q) !== 1 || fmt.gcd(r, s) !== 1) return 0;
    const A = [[l * p * s - k * q * r, (k - l) * p * r], [(l - k) * q * s, k * p * s - l * q * r]].map((z) => z.map((x) => x / D)); return A.flat().every((x) => Number.isInteger(x) && Math.abs(x) < 20) && A[0][1] && A[1][0] && ok(A, l, k, [p, q], [r, s]) && { A, l, k, u: [p, q], v: [r, s] };
  });
  add("t1-vary-ai-triangular-eigenvalues", "eigenvalues-by-inspection", "equation", 1, N, "1.15", "eigenvalues characteristic-polynomial", "Write down the eigenvalues of a triangular matrix", ({ rng }) => {
    const { a, b, d } = until(() => { const a = rng.nonzero(-9, 9), d = rng.nonzero(-9, 9), b = rng.nonzero(-9, 9); return a !== d && b !== a && b !== d && { a, b, d }; }), up = rng.bool(), A = up ? [[a, b], [0, d]] : [[a, 0], [b, d]];
    return { params: { A }, stem: `Let $${V("A")} = ${mat(A)}$. The characteristic equation of $${V("A")}$ is $(${num(a)} - \\lambda)(${num(d)} - \\lambda) = 0$.`, parts: [
      P("Find the greater eigenvalue.", 1, ans.int(Math.max(a, d)), `The equation gives $\\lambda = ${num(a)}$ or $\\lambda = ${num(d)}$. The greater value is $${num(Math.max(a, d))}$.`),
      P(`Find the greater eigenvalue of $${V("A")}^{2}$.`, 1, ans.int(Math.max(a * a, d * d)), `The eigenvalues of $${V("A")}^{2}$ are the squares: $${a * a}$ and $${d * d}$.`),
    ].slice(0, 2) };
  });
  add("t1-vary-ai-which-characteristic", "choose-the-characteristic-equation", "equation", 1, N, "1.15", "characteristic-polynomial", "Which characteristic equation belongs to the matrix?", ({ rng }) => {
    const { a, b, c, d, t, D } = until(() => { const [a, b, c, d] = [0, 0, 0, 0].map(() => rng.nonzero(-7, 7)), t = a + d, D = a * d - b * c, W = a * d + b * c; return t && D && W && Math.abs(D) !== Math.abs(W) && { a, b, c, d, t, D }; }), q = (p, r) => M(`${poly([1, p, r], "\\lambda")} = 0`);
    return { params: { a, b, c, d }, stem: `Let $${V("A")} = ${mat([[a, b], [c, d]])}$.`, parts: [P(`Which equation is the characteristic equation of $${V("A")}$?`, 1, ans.choice(rng, O([-t, D], q(-t, D)), [O([t, D], q(t, D), "Check the sign of the term in $\\lambda$."), O([-t, a * d + b * c], q(-t, a * d + b * c), "Check the determinant. The product of the other two entries is subtracted."), O([D, -t], q(D, -t), "The sum of the diagonal entries and the determinant are in the wrong places.")]), `$(${num(a)} - \\lambda)(${num(d)} - \\lambda) - ${paren(b)} \\times ${paren(c)} = 0$`, `$${poly([1, -t, D], "\\lambda")} = 0$`)] };
  });
  add("t1-vary-ai-power-on-eigenvector", "repeated-multiplication-of-an-eigenvector", "equation", 1, N, "1.15", "powers-by-diagonalisation verify-eigenvector", "Apply a power of a matrix to an eigenvector", ({ rng }) => {
    const { A, l, u } = eigen(rng, (A, l, k, u) => Math.abs(l) > 1 && Math.abs(l) < 5 && u[0] !== Math.abs(u[1])), n = rng.int(2, Math.abs(l) > 3 ? 3 : 4);
    return { params: { A, u, n, l }, stem: `The vector $${V("v")} = ${col(...u)}$ is an eigenvector of $${V("A")} = ${mat(A)}$. The eigenvalue is $${num(l)}$.`, parts: [P(`Find the first entry of $${V("A")}^{${n}}${V("v")}$.`, 2, ans.int(l ** n * u[0]), `Each multiplication by $${V("A")}$ multiplies the vector by $${num(l)}$, so $${V("A")}^{${n}}${V("v")} = ${paren(l)}^{${n}}${V("v")}$.`, `$${num(l ** n)} \\times ${u[0]} = ${num(l ** n * u[0])}$`)] };
  });
  add("t1-vary-ai-order-of-columns", "match-the-diagonal-matrix", "equation", 1, N, "1.15", "diagonalise", "Which diagonal matrix belongs with the eigenvector matrix?", ({ rng }) => {
    const { A, l, k, u, v } = eigen(rng, (A, l, k) => Math.abs(l) !== Math.abs(k)), g = [[l, 0], [0, k]], o = (m, w) => O(m, M(mat(m)), w);
    return { params: { A, P: [[u[0], v[0]], [u[1], v[1]]] }, stem: `The matrix $${V("A")} = ${mat(A)}$ has eigenvector $${col(...u)}$ with eigenvalue $${num(l)}$, and eigenvector $${col(...v)}$ with eigenvalue $${num(k)}$. It is written as $${V("A")} = ${V("P")}${V("D")}${V("P")}^{-1}$, where $${V("P")} = ${mat([[u[0], v[0]], [u[1], v[1]]])}$.`, parts: [P(`Which matrix is $${V("D")}$?`, 1, ans.choice(rng, o(g), [o([[k, 0], [0, l]], "The eigenvalues must be in the same order as the columns of the eigenvector matrix."), o([[0, l], [k, 0]], "The eigenvalues are on the leading diagonal."), o([[-l, 0], [0, -k]], "The eigenvalues do not change sign.")]), "The first column of the eigenvector matrix goes with the first entry on the diagonal.")] };
  });
  add("t1-vary-ai-split-into-eigenvectors", "power-by-splitting-a-vector", "equation", 2, N, "1.15", "powers-by-diagonalisation", "Split a vector into eigenvectors to apply a matrix power", ({ rng }) => {
    const { A, l, k, u, v } = eigen(rng, (A, l, k) => Math.abs(l) < 5 && Math.abs(k) < 5, [-4, 4]), [a, b] = until(() => { const z = [rng.int(1, 4), rng.nonzero(-3, 4)]; return (z[0] * u[0] + z[1] * v[0] || z[0] * u[1] + z[1] * v[1]) && z; }), s = [a * u[0] + b * v[0], a * u[1] + b * v[1]], n = rng.int(2, 4), r = a * l ** n * u[0] + b * k ** n * v[0];
    return { params: { A, s, b, n, l, k, u, v }, stem: `A matrix $${V("A")}$ has eigenvector $${V("u")} = ${col(...u)}$ with eigenvalue $${num(l)}$, and eigenvector $${V("v")} = ${col(...v)}$ with eigenvalue $${num(k)}$. The vector $${V("s")} = ${col(...s)}$ can be written as $${V("s")} = a${V("u")} ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}${V("v")}$.`, parts: [
      P("Find the value of $a$.", 1, ans.int(a), `First entries: $${expr([[u[0], "a"], [b * v[0], ""]])} = ${num(s[0])}$, so $a = ${a}$.`),
      P(`Find the first entry of $${V("A")}^{${n}}${V("s")}$.`, 3, ans.int(r), `$${V("A")}^{${n}}${V("s")} = ${a === 1 ? "" : a}${br(l) === `(${num(l)})` ? `(${num(l)})` : num(l)}^{${n}}${V("u")} ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}(${num(k)})^{${n}}${V("v")}$`, `The first entry is $${num(a * l ** n)} \\times ${u[0]} + ${paren(b * k ** n)} \\times ${v[0]} = ${num(r)}$.`),
    ] };
  });
  add("t1-vary-ai-other-eigenvalue", "unknown-entry-and-second-eigenvalue", "equation", 2, N, "1.15", "characteristic-polynomial eigenvalues", "Use one eigenvalue to find an entry and the other eigenvalue", ({ rng }) => {
    const { A, l, k } = eigen(rng, (A, l) => A[0][0] !== l && A[1][1] !== l), [[a, b], [c, d]] = A;
    return { params: { a, b, c, l }, stem: `One eigenvalue of $${V("A")} = ${mat([[a, b], [c, "k"]])}$ is $${num(l)}$, where $k$ is a real number.`, parts: [
      P("Find the value of $k$.", 2, ans.int(d), `$(${num(a)} - ${paren(l)})(k - ${paren(l)}) - ${paren(b)} \\times ${paren(c)} = 0$`, `$${coef(a - l, `(k ${signed(-l)})`)} = ${num(b * c)}$, so $k = ${num(d)}$.`),
      P("Find the other eigenvalue.", 2, ans.int(k), `$(${num(a)} - \\lambda)(${num(d)} - \\lambda) ${signed(-b * c)} = 0$`, `$${poly([1, -(a + d), a * d - b * c], "\\lambda")} = 0$`, `$${factor(l, "\\lambda")}${factor(k, "\\lambda")} = 0$, so the other eigenvalue is $${num(k)}$.`),
    ] };
  });
  add("t1-vary-ai-eigenvector-ratio", "missing-part-of-an-eigenvector", "equation", 2, N, "1.15", "eigenvectors verify-eigenvector", "Complete two eigenvectors", ({ rng }) => {
    const { A, l, k, u, v } = eigen(rng), m = rng.int(1, 3), n = rng.int(1, 3);
    return { params: { A, l, k, x: m * u[0], y: n * v[1] }, stem: `The matrix $${V("A")} = ${mat(A)}$ has eigenvalues $${num(l)}$ and $${num(k)}$. An eigenvector for $${num(l)}$ is $${col(m * u[0], "p")}$, and an eigenvector for $${num(k)}$ is $${col("q", n * v[1])}$.`, parts: [
      P("Find the value of $p$.", 2, ans.int(m * u[1]), `First row: $${num(A[0][0])} \\times ${m * u[0]} + ${A[0][1] === 1 ? "" : paren(A[0][1])}p = ${num(l)} \\times ${m * u[0]}$`, `$p = ${num(m * u[1])}$`),
      P("Find the value of $q$.", 2, ans.int(n * v[0]), `Second row: $${coef(A[1][0], "q")} + ${paren(A[1][1])} \\times ${paren(n * v[1])} = ${num(k)} \\times ${paren(n * v[1])}$`, `$q = ${num(n * v[0])}$`),
    ] };
  });
  add("t1-vary-ai-formula-for-power", "entry-as-a-sum-of-powers", "equation", 3, N, "1.15", "powers-by-diagonalisation eigenvalues", "Find a formula for one entry of a matrix power", ({ rng }) => {
    const { A, l, k, a, b } = until(() => { const e = eigen(rng, (A, l, k) => l > k && Math.abs(l) < 6 && Math.abs(k) < 6 && Math.abs(k) !== l), a = (e.A[0][0] - e.k) / (e.l - e.k); return Number.isInteger(a) && a && a !== 1 && { ...e, a, b: 1 - a }; }), n = rng.int(3, 4), v = a * l ** n + b * k ** n;
    return { params: { A, n }, stem: `Let $${V("A")} = ${mat(A)}$. The eigenvalues of $${V("A")}$ are $r$ and $s$, where $r > s$. For every positive integer $n$, the entry in the first row and the first column of $${V("A")}^{n}$ is $a r^{n} + b s^{n}$, where $a$ and $b$ are constants with $a + b = 1$.`, parts: [
      P("Find the value of $r$.", 2, ans.int(l), `$${poly([1, -(l + k), l * k], "\\lambda")} = 0$`, `$(\\lambda ${signed(-l)})(\\lambda ${signed(-k)}) = 0$, so $r = ${num(l)}$ and $s = ${num(k)}$.`),
      P("Find the value of $a$.", 2, ans.int(a), `When $n = 1$ the entry is $${num(A[0][0])}$: $${expr([[l, "a"], [k, "b"]])} = ${num(A[0][0])}$`, `Use $b = 1 - a$: $a = ${num(a)}$ and $b = ${num(b)}$.`),
      P(`Hence find this entry of $${V("A")}^{${n}}$.`, 2, ans.int(v), `$${num(a)} \\times ${paren(l)}^{${n}} + ${paren(b)} \\times ${paren(k)}^{${n}} = ${num(v)}$`),
    ] };
  });
  add("t1-vary-ai-growth-in-the-long-term", "growth-rate-and-share-in-the-long-term", "words", 4, C, "1.15", "long-term-limit eigenvalues eigenvectors", "Use the greater eigenvalue to describe growth in the long term", ({ rng }) => {
    const { A, l, g, sh, x, tx1 } = until(() => { const a = rng.int(2, 11) / 10, b = rng.int(3, 15) / 10, c = rng.int(1, 6) / 10, d = rng.int(2, 9) / 10, t = a + d, D = a * d - b * c, l = (t + Math.sqrt(t * t - 4 * D)) / 2, g = 100 * (l - 1), y = (l - a) / b, sh = 100 / (1 + y), n = Math.log(2) / Math.log(l); return g > 3 && g < 60 && ![g, sh, n, l].some(edge) && { A: [[a, b], [c, d]], l, g, sh, x: 100 * rng.int(2, 9), tx1: n }; });
    const s = rng.pick([["the number of members of a gym with a basic plan", "the number with a full plan", "members"], ["the number of plants in a field", "the number in the wood beside it", "plants"], ["the number of fish in a lake", "the number in the river beside it", "fish"]]);
    return { params: { A }, stem: `Let $x_{n}$ be ${s[0]} after $n$ years, and let $y_{n}$ be ${s[1]}. The numbers satisfy $${col("x_{n+1}", "y_{n+1}")} = ${mat(A)}${col("x_{n}", "y_{n}")}$. After many years, both numbers are multiplied by nearly the same factor each year.`, parts: [
      P("Find this factor.", 2, ans.sf(l), `The factor is the greater eigenvalue: $${poly([1, -r9(A[0][0] + A[1][1]), r9(det(A))], "\\lambda")} = 0$`, `$\\lambda = ${sf(l)}$`),
      P(`In the long term, find the percentage of all the ${s[2]} that $x_{n}$ counts.`, 3, ans.sf(sh), `An eigenvector satisfies $${coef(A[0][0], "x")} + ${coef(A[0][1], "y")} = ${sf(l, 5)}x$, so $\\dfrac{y}{x} = ${sf((l - A[0][0]) / A[0][1], 4)}$.`, `$\\dfrac{x}{x + y} \\times 100\\% = ${sf(sh)}\\%$`),
      P("In the long term, find the time in years for the total number to double.", 2, ans.sf(tx1), `$${sf(l, 5)}^{t} = 2$`, `$t = \\dfrac{\\ln 2}{\\ln ${sf(l, 5)}} = ${sf(tx1)}$`),
    ] };
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
