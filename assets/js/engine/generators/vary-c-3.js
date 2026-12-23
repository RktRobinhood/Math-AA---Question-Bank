/* More ways of practising AA HL subtopics, part 3: polynomials, rational functions, symmetry, inequalities and modulus graphs.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-c-3.mjs, same ids. */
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

  // products of linear factors, highest power first
  const pmul = (p, q) => { const r = Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; })); return r; }, fromRoots = (...rs) => rs.reduce((p, r) => pmul(p, [1, -r]), [1]), low = (p) => p.slice().reverse();
  const NAMES = ["Ana", "Bilal", "Carla", "Deniz", "Emil", "Freya"];

  // ======== 2.12 ========
  G("fn-vary-is-it-a-factor", "choose-factor", 1, "2.12", "factor-theorem", "Test which linear expression is a factor", ({ rng }) => {
    const rs = until(() => { const r = rng.sample(NZ(-5, 5), 3); return r.includes(-r[0]) ? null : r; }), p = fromRoots(...rs), wrong = rng.shuffle(NZ(-5, 5).filter((v) => !rs.includes(v) && v !== -rs[0])), at = (x) => p.reduce((s, c) => s * x + c, 0), o = (r, w) => O(r, `$${lin(1, -r)}$`, w), W = "Put the zero of this expression into the polynomial: the result is not zero.";
    return { params: { p }, stem: `Let $P(x) = ${poly(p)}$.`.replace("P(x)", "p(x)"), parts: [
      P("Which of these is a factor of $p(x)$?", 2, ans.choice(rng, o(rs[0]), [o(-rs[0], "The factor theorem uses the value of $x$ that makes the expression zero. Check its sign."), o(wrong[0], W), o(wrong[1], W)]), "By the factor theorem, $x - a$ is a factor exactly when $p(a) = 0$.", `$p(${num(rs[0])}) = ${num(p[0] * rs[0] ** 3)} ${signed(p[1] * rs[0] ** 2)} ${signed(p[2] * rs[0])} ${signed(p[3])} = 0$`.replace(/ {2,}/g, " "), `So $${lin(1, -rs[0])}$ is a factor. The other options do not give zero.`),
    ] };
  });
  G("fn-vary-read-sum-and-product", "sum-and-product-from-coefficients", 1, "2.12", "sum-product-roots", "Read the sum and product of the roots from an equation", ({ rng }) => {
    const n = rng.int(3, 4), a = rng.int(1, 4), c = [a, rng.pick(NZ(-9, 9)), ...[...Array(n - 2)].map(() => rng.pick(NZ(-7, 7))), rng.pick(NZ(-9, 9))], s = [-c[1], a], pr = [(n % 2 ? -1 : 1) * c[n], a];
    return { params: { c }, stem: `Consider the equation $${poly(c)} = 0$. It has $${n}$ roots, some of which may not be real.`, parts: [
      P("Write down the sum of the roots.", 1, ans.frac(...s), `The sum is $-\\dfrac{a_{${n - 1}}}{a_{${n}}}$, where $a_{${n}} = ${a}$ and $a_{${n - 1}} = ${num(c[1])}$.`, `The sum is $${frac(...s)}$.`),
      P("Write down the product of the roots.", 1, ans.frac(...pr), `The product is $\\dfrac{(-1)^{${n}}a_{0}}{a_{${n}}}$, where $a_{0} = ${num(c[n])}$.`, `The product is $${frac(...pr)}$.`),
    ] };
  });
  G("fn-vary-touch-or-cross", "degree-and-touching-zero", 1, "2.12", "polynomial-graph", "Read the degree and the shape at a zero from the factors", ({ rng }) => {
    const [a, b] = rng.sample(NZ(-6, 6), 2), m = rng.pick([2, 4]), n = rng.pick([1, 3]), k = rng.pick([1, 2, 3, -1, -2]), f = (r, e) => `${factor(r)}${e === 1 ? "" : `^{${e}}`}`, fs = [[a, m], [b, n]]; if (rng.bool()) fs.reverse();
    return { params: { a, b, m, n, k }, stem: `Let $f(x) = ${k1(k)}${f(...fs[0])}${f(...fs[1])}$.`, parts: [
      P("Write down the degree of $f$.", 1, ans.int(m + n), `Add the powers of the factors: $${fs[0][1]} + ${fs[1][1]} = ${m + n}$`),
      P("At one zero, the graph of $f$ touches the $x$-axis but does not cross it. Write down this value of $x$.", 1, ans.int(a), "The graph touches without crossing at a zero with an even power, because the sign of the factor does not change there.", `The factor $${f(a, m)}$ has an even power, so $x = ${num(a)}$.`),
    ] };
  });
  G("fn-vary-cubic-from-its-graph", "leading-coefficient", 1, "2.12", "polynomial-from-roots polynomial-graph", "Find the leading coefficient of a cubic from its graph", ({ rng }) => {
    const { rs, a } = until(() => { const rs = rng.sample(NZ(-4, 4), 3).sort((x, y) => x - y), a = rng.pick([1, 2, 3, -1, -2, -3]); return rs[2] - rs[0] < 8 && Math.abs(a * rs[0] * rs[1] * rs[2]) < 60 && { rs, a }; }), p = fromRoots(...rs).map((c) => a * c), c = p[3], at = (x) => p.reduce((s, c) => s * x + c, 0);
    const xs = [...Array(200)].map((_, i) => rs[0] - 0.4 + (i / 199) * (rs[2] - rs[0] + 0.8)), hi = Math.max(...xs.map((x) => Math.abs(at(x))), Math.abs(c)), st = [1, 2, 5, 10, 20].find((s) => hi / s < 7) || 20, Y = Math.ceil((hi * 1.1) / st) * st;
    return { params: { rs, c }, stem: `The graph of the cubic function $f(x) = a(x - p)(x - q)(x - r)$ is shown. It crosses the $x$-axis at $x = ${num(rs[0])}$, $x = ${num(rs[1])}$ and $x = ${num(rs[2])}$, and the $y$-axis at $y = ${num(c)}$.`, graph: { x: [-5, 5], y: [-Y, Y], xStep: 1, yStep: st, functions: [{ fn: { type: "poly", coeffs: low(p) } }], points: [...rs.map((x) => ({ x, y: 0 })), { x: 0, y: c }], alt: "A cubic curve that crosses the x-axis three times" }, parts: [
      P("Find the value of $a$.", 2, ans.int(a), `$f(x) = a${rs.map((r) => factor(r)).join("")}$`, `At $x = 0$: $${num(c)} = a${rs.map((r) => br(-r)).join("")} = ${coef(-rs[0] * rs[1] * rs[2], "a")}$`, `$a = ${num(a)}$`),
    ] };
  }, { rep: "graph" });
  G("fn-vary-quotient-and-remainder", "quotient-coefficients", 2, "2.12", "polynomial-division remainder-theorem", "Divide a cubic by a linear expression", ({ rng }) => {
    const { k, a, b, c, r } = until(() => { const k = rng.int(1, 3), a = rng.pick(NZ(-4, 4)), b = rng.pick(NZ(-6, 6)), c = rng.pick(NZ(-6, 6)), r = rng.pick(NZ(-9, 9)); return b - a * k && c - a * b && r - a * c && { k, a, b, c, r }; }), p = [k, b - a * k, c - a * b, r - a * c];
    return { params: { p, a }, stem: `When $${poly(p)}$ is divided by $${lin(1, -a)}$, the quotient is $${k1(k)}x^{2} + bx + c$ and the remainder is $r$.`, parts: [
      P("Find the value of $b$.", 1, ans.int(b), `$${poly(p)} = ${factor(a)}(${k1(k)}x^{2} + bx + c) + r$`, `Coefficients of $x^{2}$: $${num(p[1])} = b ${signed(-a * k)}$, so $b = ${num(b)}$.`),
      P("Find the value of $c$.", 2, ans.int(c), `Coefficients of $x$: $${num(p[2])} = c ${sb(-a, "b")}$`, `$c = ${num(p[2])} ${signed(a * b)} = ${num(c)}$`),
      P("Find the value of $r$.", 1, ans.int(r), `Constant terms: $${num(p[3])} = ${coef(-a, "c")} + r$, so $r = ${num(p[3])} ${signed(a * c)} = ${num(r)}$.`),
    ] };
  });
  G("fn-vary-shifted-and-stretched-roots", "sum-and-product-after-change", 2, "2.12", "sum-product-roots", "Follow the roots when the input of a polynomial changes", ({ rng }) => {
    const { b, c, d, h, m } = until(() => { const [b, c, d] = [0, 0, 0].map(() => rng.pick(NZ(-9, 9))), h = rng.pick(NZ(-5, 5)), m = rng.pick([2, 3]); return 3 * h !== b && { b, c, d, h, m }; });
    return { params: { b, c, d, h, m }, stem: `Let $p(x) = ${poly([1, b, c, d])}$. The equation $p(x) = 0$ has roots $\\alpha$, $\\beta$ and $\\gamma$.`, parts: [
      P("Write down the value of $\\alpha + \\beta + \\gamma$.", 1, ans.int(-b), `The sum of the roots is minus the coefficient of $x^{2}$ divided by the coefficient of $x^{3}$, which is $${num(-b)}$.`),
      P(`Find the sum of the roots of $p(x ${signed(-h)}) = 0$.`, 2, ans.int(-b + 3 * h), `$x ${signed(-h)} = \\alpha$ gives $x = \\alpha ${signed(h)}$, so each root ${h > 0 ? "increases" : "decreases"} by $${Math.abs(h)}$.`, `The sum is $${num(-b)} ${signed(3 * h)} = ${num(-b + 3 * h)}$.`),
      P(`Find the product of the roots of $p\\left(\\dfrac{x}{${m}}\\right) = 0$.`, 1, ans.int(-d * m ** 3), `The roots are $${m}\\alpha$, $${m}\\beta$ and $${m}\\gamma$, and $\\alpha\\beta\\gamma = ${num(-d)}$.`, `The product is $${m}^{3} \\times ${paren(-d)} = ${num(-d * m ** 3)}$.`),
    ] };
  });

  // ======== 2.13 ========
  G("fn-vary-which-end-behaviour", "choose-by-asymptote", 1, "2.13", "horizontal-asymptote oblique-asymptote", "Choose the function with a given kind of asymptote", ({ rng }) => {
    const ok = (n, d) => !d || d.length !== 2 || n.reduce((s, c) => s * -d[1] + c, 0) !== 0, R = () => rng.pick(NZ(-6, 6));
    const mk = { lq: () => until(() => { const a = R(), [p, q] = rng.sample(NZ(-5, 5), 2), k = rng.int(1, 4); return p + q && a !== p && a !== q && [[k, -k * a], fromRoots(p, q)]; }), ql: () => until(() => { const n = [rng.int(1, 3), R(), R()], d = [1, R()]; return ok(n, d) && [n, d]; }), ll: () => until(() => { const n = [rng.int(2, 5), R()], d = [1, R()]; return ok(n, d) && [n, d]; }), cl: () => [[rng.int(2, 9)], [1, R()]] };
    const [ask, right, ws] = rng.pick([["an oblique asymptote", "ql", ["lq", "ll", "cl"]], ["the $x$-axis as a horizontal asymptote", "lq", ["ql", "ll", "ql"]], ["a horizontal asymptote that is not the $x$-axis", "ll", ["lq", "ql", "cl"]]]);
    const why = { lq: "The denominator has the greater degree, so $y$ approaches $0$.", cl: "The denominator has the greater degree, so $y$ approaches $0$.", ll: "The degrees are equal, so $y$ approaches the ratio of the leading coefficients.", ql: "The numerator has degree one more than the denominator, so the asymptote is oblique." }, T = ([n, d]) => `$y = \\dfrac{${poly(n)}}{${poly(d)}}$`, r = mk[right]();
    return { params: { kind: right }, stem: "Consider the behaviour of a rational function when $x$ is very large.", parts: [
      P(`Which function has ${ask}?`, 1, ans.choice(rng, O(r, T(r)), ws.map((k) => { const f = mk[k](); return O(f, T(f), why[k]); })), "Compare the degree of the numerator with the degree of the denominator.", why[right]),
    ] };
  });
  G("fn-vary-two-intercepts", "axis-intercepts", 1, "2.13", "intercepts", "Find where a rational function crosses the axes", ({ rng }) => {
    const { k, z, p, q } = until(() => { const k = rng.pick([1, 2, 3, 4, 5]), z = rng.pick(NZ(-6, 6)), [p, q] = rng.sample(NZ(-6, 6), 2); return p + q && z !== p && z !== q && { k, z, p, q }; }), d = fromRoots(p, q);
    return { params: { k, z, d }, stem: `Let $f(x) = \\dfrac{${lin(k, -k * z)}}{${poly(d)}}$.`, parts: [
      P("Find the value of $x$ where the graph of $f$ crosses the $x$-axis.", 1, ans.int(z), `The numerator is zero: $${lin(k, -k * z)} = 0$, so $x = ${num(z)}$. The denominator is not zero there.`),
      P("Find the value of $y$ where the graph of $f$ crosses the $y$-axis.", 1, ans.frac(-k * z, d[2]), `Put $x = 0$: $y = ${frac(-k * z, d[2])}$`),
    ] };
  });
  G("fn-vary-function-from-features", "choose-function", 1, "2.13", "vertical-asymptotes intercepts", "Match a list of features to a rational function", ({ rng }) => {
    const { p, q, z } = until(() => { const [p, q, z] = rng.sample(NZ(-7, 7), 3); return new Set([p, q, z].map(Math.abs)).size === 3 && { p: Math.min(p, q), q: Math.max(p, q), z }; }), f = (n, d) => `$y = \\dfrac{${n.length === 1 ? lin(1, -n[0]) : n.map((r) => factor(r)).join("")}}{${d.length === 1 ? lin(1, -d[0]) : d.map((r) => factor(r)).join("")}}$`, o = (n, d, w) => O([n, d], f(n, d), w);
    return { params: { p, q, z }, stem: `A graph has vertical asymptotes $x = ${num(p)}$ and $x = ${num(q)}$. It crosses the $x$-axis only at $x = ${num(z)}$.`, parts: [
      P("Which could be the equation of the graph?", 1, ans.choice(rng, o([z], [p, q]), [o([-z], [-p, -q], "Every sign is reversed: check which $x$ makes each factor zero."), o([p], [z, q], "One asymptote and the zero have been swapped."), o([p, q], [z], "The numerator and the denominator have been swapped.")]), `The denominator must be zero at $x = ${num(p)}$ and $x = ${num(q)}$.`, `The numerator must be zero at $x = ${num(z)}$, so the equation is ${f([z], [p, q])}.`),
    ] };
  }, { rep: "words" });
  G("fn-vary-read-rational-graph", "undefined-value-and-zero", 1, "2.13", "sketch-rational vertical-asymptotes intercepts", "Read the features of a rational function from its graph", ({ rng }) => {
    const { p, q, z, k } = until(() => { const [p, q, z] = rng.sample(NZ(-4, 4), 3), k = rng.pick([2, 3, 4, -2, -3, -4]); return p < q && q - p > 1 && Math.abs(z) < 4 && { p, q, z, k }; });
    return { params: { p, q, z, k }, stem: "The graph of a function $f$ is shown, with its vertical asymptotes drawn as dashed lines. The $x$-axis is a horizontal asymptote.", graph: { x: [-6, 6], y: [-6, 6], xStep: 1, yStep: 1, functions: [{ fn: { type: "rational", num: [-k * z, k], den: low(fromRoots(p, q)) } }], asymptotes: [{ x: p }, { x: q }], alt: "A rational function with two vertical asymptotes" }, parts: [
      P("Write down the greater value of $x$ for which $f(x)$ is not defined.", 1, ans.int(q), `$f$ is not defined at its vertical asymptotes, $x = ${num(p)}$ and $x = ${num(q)}$. The greater value is $${num(q)}$.`),
      P("Write down the solution of $f(x) = 0$.", 1, ans.int(z), `The graph crosses the $x$-axis at $x = ${num(z)}$.`),
    ] };
  }, { rep: "graph" });
  G("fn-vary-how-many-asymptotes", "parameter-and-count", 2, ["2.13", "2.7"], "vertical-asymptotes SL2.7.discriminant-parameter", "Decide how many vertical asymptotes a function has", ({ rng }) => {
    const { a, c, s, m } = until(() => { const a = rng.int(1, 5), c = rng.int(1, 20), s = Math.sqrt(a * c); return Number.isInteger(s) && s > 1 && s < 13 && { a, c, s, m: rng.int(1, 9) }; });
    return { params: { a, c, m }, stem: `Let $f(x) = \\dfrac{${m}}{${k1(a)}x^{2} + kx + ${c}}$, where $k$ is a constant.`, parts: [
      P("Find the positive value of $k$ for which the graph of $f$ has exactly one vertical asymptote.", 2, ans.int(2 * s), "The denominator must have exactly one zero, so its discriminant is zero.", `$k^{2} - 4 \\times ${a} \\times ${c} = 0$, so $k^{2} = ${4 * a * c}$ and $k = ${2 * s}$.`),
      P("Find the number of integer values of $k$ for which the graph of $f$ has no vertical asymptote.", 2, ans.int(4 * s - 1), `The discriminant is negative: $k^{2} < ${4 * a * c}$, so $-${2 * s} < k < ${2 * s}$.`, `The integers from $-${2 * s - 1}$ to $${2 * s - 1}$ include zero, so there are $${4 * s - 1}$.`),
    ] };
  });
  G("fn-vary-curve-meets-horizontal-line", "two-intersections", 2, "2.13", "range-rational intercepts", "Find where a rational function takes a given value", ({ rng }) => {
    const { b, c, h, k, u, v } = until(() => { const [u, v] = rng.sample(NZ(-6, 7), 2), h = rng.pick(NZ(-5, 5)), k = rng.pick(NZ(-6, 6)), b = k - u - v, c = u * v - k * h; return u < v && u !== h && v !== h && b && c && { b, c, h, k, u, v }; });
    return { params: { b, c, h, k }, stem: `The curve $y = \\dfrac{${poly([1, b, c])}}{${lin(1, -h)}}$ meets the line $y = ${num(k)}$ at two points.`, parts: [
      P("Find the smaller of the $x$-coordinates of these points.", 3, ans.int(u), `$${poly([1, b, c])} = ${coef(k, factor(h))}$`, `$${poly([1, -(u + v), u * v])} = 0$`, `$${factor(u)}${factor(v)} = 0$, so the smaller value is $x = ${num(u)}$.`),
      P("Write down the larger of the $x$-coordinates.", 1, ans.int(v), `From the other factor, $x = ${num(v)}$.`),
    ] };
  });
  G("fn-vary-rebuild-the-numerator", "numerator-coefficients", 2, "2.13", "oblique-asymptote", "Go back from quotient and remainder to a single fraction", ({ rng }) => {
    const { m, n, h, r } = until(() => { const m = rng.int(1, 4), n = rng.pick(NZ(-6, 6)), h = rng.pick(NZ(-5, 5)), r = rng.pick(NZ(-9, 12)); return n - m * h && r - n * h && { m, n, h, r }; });
    return { params: { m, n, h, r }, stem: `The function $f(x) = ${lin(m, n)} ${r < 0 ? "-" : "+"} \\dfrac{${Math.abs(r)}}{${lin(1, -h)}}$ can also be written as $f(x) = \\dfrac{ax^{2} + bx + c}{${lin(1, -h)}}$.`, parts: [
      P("Find the value of $b$.", 2, ans.int(n - m * h), `$ax^{2} + bx + c = (${lin(m, n)})${factor(h)} ${signed(r)}$`, `The terms in $x$ are $${coef(-m * h, "x")}$ and $${coef(n, "x")}$, so $b = ${num(n - m * h)}$.`),
      P("Find the value of $c$.", 2, ans.int(r - n * h), `The constant term is $${paren(n)} \\times ${paren(-h)} ${signed(r)}$.`, `$c = ${num(r - n * h)}$`),
    ] };
  });
  G("fn-vary-close-to-the-asymptote", "remainder-then-threshold", 2, "2.13", "oblique-asymptote", "Decide when a curve is close to its oblique asymptote", ({ rng }) => {
    const { m, h, r, N } = until(() => { const m = rng.pick(NZ(-6, 6)), h = rng.pick(NZ(-5, 5)), r = rng.int(2, 9), N = rng.pick([5, 10, 20, 50, 100]); return m !== h && r - m * h && { m, h, r, N }; });
    return { params: { b: m - h, c: r - m * h, h, m, N }, stem: `The curve $y = \\dfrac{${poly([1, m - h, r - m * h])}}{${lin(1, -h)}}$ can be written as $y = ${lin(1, m)} + \\dfrac{r}{${lin(1, -h)}}$, so the line $y = ${lin(1, m)}$ is an asymptote.`, parts: [
      P("Find the value of $r$.", 2, ans.int(r), `$${poly([1, m - h, r - m * h])} = (${lin(1, m)})${factor(h)} + r$`, `Constant terms: $${num(r - m * h)} = ${num(-m * h)} + r$, so $r = ${r}$.`),
      P(`Find the least integer $x$, greater than $${num(h)}$, for which the vertical distance between the curve and the line is less than $${num(1 / N)}$.`, 2, ans.int(h + r * N + 1), `The vertical distance is $\\dfrac{${r}}{${lin(1, -h)}}$, so $${lin(1, -h)} > ${r * N}$.`, `$x > ${num(h + r * N)}$, so the least integer is $${num(h + r * N + 1)}$.`),
    ] };
  });
  G("fn-vary-average-cost-curve", "least-average-and-interval", 4, "2.13", "oblique-asymptote sketch-rational range-rational", "Use a quadratic over a linear function to model an average cost", ({ rng }) => {
    const { p, q, r, x0, lo, K, w } = until(() => { const p = rng.int(3, 25) / 10, q = rng.int(4, 30), r = rng.int(50, 400), x0 = Math.sqrt(r / p), lo = q + 2 * Math.sqrt(p * r), K = Math.ceil(lo) + rng.int(3, 15), D = Math.sqrt((K - q) ** 2 - 4 * p * r) / p; return p !== 1 && safe(x0) && safe(lo) && safe(D) && { p, q, r, x0, lo, K, w: D }; });
    return { params: { p, q, r, K }, stem: `A workshop makes $x$ hundred lamps in a week. The average cost of a lamp, in euros, is modelled by $C(x) = \\dfrac{${num(p)}x^{2} + ${q}x + ${r}}{x}$, for $x > 0$.`, parts: [
      P("Find the value of $x$ for which the average cost is least. Give your answer to three significant figures.", 2, ans.sf(x0), "Draw the graph of $C$ on a GDC and find its minimum point.", `$x = ${sf(x0)}$`),
      P("Find the least average cost, in euros. Give your answer to three significant figures.", 1, ans.sf(lo), `The minimum value is $${sf(lo)}$ euros.`),
      P("The graph of $C$ has an oblique asymptote $y = mx + k$. Write down the value of $k$.", 1, ans.int(q), `Divide each term by $x$: $C(x) = ${num(p)}x + ${q} + \\dfrac{${r}}{x}$`, `The last term tends to $0$, so the asymptote is $y = ${num(p)}x + ${q}$ and $k = ${q}$.`),
      P(`The average cost is less than $${K}$ euros for $a < x < b$. Find the value of $b - a$. Give your answer to three significant figures.`, 2, ans.sf(w), `Solve $C(x) = ${K}$ on a GDC: $a = ${sf(((K - q) / p - w) / 2, 4)}$ and $b = ${sf(((K - q) / p + w) / 2, 4)}$`, `$b - a = ${sf(w)}$`),
    ] };
  }, { rep: "words" });

  // ======== 2.14 ========
  G("fn-vary-values-by-symmetry", "sum-from-parity", 1, "2.14", "use-symmetry", "Use odd and even symmetry to find function values", ({ rng }) => {
    const a = rng.int(1, 6), c = rng.int(1, 6), { u, w, k } = until(() => { const u = rng.pick(NZ(-9, 9)), w = rng.pick(NZ(-9, 9)), k = rng.int(1, 3); return w - k * u && Math.abs(u) !== Math.abs(w) && { u, w, k }; });
    return { params: { u, w, k, a, c }, stem: `The function $f$ is odd and the function $g$ is even, both with domain $\\mathbb{R}$. It is given that $f(${a}) = ${num(u)}$ and $g(${c}) = ${num(w)}$.`, parts: [
      P(`Find the value of $${k1(k)}f(-${a}) + g(-${c})$.`, 2, ans.int(w - k * u), `$f$ is odd, so $f(-${a}) = -f(${a}) = ${num(-u)}$. $g$ is even, so $g(-${c}) = g(${c}) = ${num(w)}$.`, `The value is $${k === 1 ? "" : `${k} \\times `}${k === 1 ? num(-u) : paren(-u)} ${signed(w)} = ${num(w - k * u)}$.`),
    ] };
  });
  G("fn-vary-domain-with-inverse", "choose-domain", 1, "2.14", "restrict-domain", "Choose a domain on which a quadratic has an inverse", ({ rng }) => {
    const h = rng.pick(NZ(-6, 6)), k = rng.pick(NZ(-9, 9)), j = rng.int(1, 3), m = rng.int(0, 2), T = ([a, b]) => (a === -99 ? `$x \\le ${num(b)}$` : b === 99 ? `$x \\ge ${num(a)}$` : `$${num(a)} \\le x \\le ${num(b)}$`), W = `This domain has values on both sides of the vertex, so $f$ is not one-to-one.`;
    const good = rng.pick([[h + m, 99], [-99, h - m]]), bad = [[h - j, 99], [-99, h + j], [h - 2, h + 2]];
    return { params: { h, k }, stem: `Let $f(x) = ${factor(h)}^{2} ${signed(k)}$.`, parts: [
      P("On which of these domains does $f$ have an inverse function?", 1, ans.choice(rng, O(good, T(good)), bad.map((b) => O(b, T(b), W))), `The vertex is at $x = ${num(h)}$. An inverse exists only when the domain lies on one side of the vertex.`, `This is true for ${T(good)}.`),
    ] };
  });
  G("fn-vary-integral-by-symmetry", "integral-over-symmetric-interval", 1, ["2.14", "5.11"], "use-symmetry SL5.11.integral-properties", "Use symmetry to find an integral without a formula", ({ rng }) => {
    const a = rng.int(1, 8), u = rng.int(2, 15), k = rng.int(1, 4), s = rng.sign(), sg = s > 0 ? "+" : "-";
    return { params: { a, u, k, s }, stem: `The function $f$ is even and the function $g$ is odd. Both are continuous, and $${INT(0, a, "f(x)")} = ${u}$.`, parts: [
      P(`Find the value of $${INT(-a, a, `(${k1(k)}f(x) ${sg} g(x))`)}$.`, 2, ans.int(2 * k * u), `$f$ is even, so $${INT(-a, a, "f(x)")} = 2 \\times ${u} = ${2 * u}$.`, `$g$ is odd, so its areas on the two sides cancel: $${INT(-a, a, "g(x)")} = 0$`, `The value is $${k === 1 ? "" : `${k} \\times `}${2 * u}${k === 1 ? "" : ` = ${2 * k * u}`}$.`),
    ] };
  });
  G("fn-vary-complete-the-graph", "choose-full-graph", 1, "2.14", "use-symmetry odd-even-test", "Complete a graph with odd or even symmetry", ({ rng }) => {
    const g = (l, right) => ({ x: [-5, 5], y: [-4, 4], xStep: 1, yStep: 1, functions: [{ fn: { type: "pwl", points: [...l, ...right] } }], alt: "A graph made of straight pieces" });
    const odd = rng.bool(), { y, R, sets } = until(() => { const y = [0, 0, 0, 0].map(() => rng.int(-3, 3)); if (!y[0] || !y[3] || new Set(y).size < 3) return null; const R = [[0, 0], ...y.map((v, i) => [i + 1, v])], back = R.slice(1).reverse(), rep = [[-4, 0], [-3, y[0]], [-2, y[1]], [-1, y[2]]], sets = [back.map(([x, v]) => [-x, v]), back.map(([x, v]) => [-x, -v]), rep, rep.map(([x, v]) => [x, -v])], gs = sets.map((l) => g(l, R)); return gs.every((u, i) => gs.every((w, j) => j <= i || E.graph.difference(u, w) > 0.12)) && { y, R, sets }; }), [even, od, rep, rn] = sets, part = { ...g([], R), alt: "A graph made of straight pieces for x from 0 to 4" };
    const o = (l, w) => ({ graph: g(l, R), value: l, why: w });
    return { params: { R, odd }, stem: `The diagram shows part of the graph of $y = f(x)$, for $0 \\le x \\le 4$. The function $f$ is ${odd ? "odd" : "even"} and has domain $-4 \\le x \\le 4$.`, graph: part, parts: [
      P("Which is the complete graph of $f$?", 1, ans.graph(rng, o(odd ? od : even), [o(odd ? even : od, odd ? "This graph is symmetrical in the $y$-axis, so the function is even." : "This graph has rotational symmetry about the origin, so the function is odd."), o(rep, "The right-hand part has been moved, not reflected or rotated."), o(rn, "The right-hand part has been moved and reflected in the $x$-axis.")]), odd ? "The graph of an odd function has rotational symmetry of a half turn about the origin." : "The graph of an even function has the $y$-axis as a line of symmetry.", `The point $${pt(1, y[0])}$ is on the graph, so $${pt(-1, odd ? -y[0] : y[0])}$ must be on it too.`),
    ] };
  }, { rep: "graph" });
  G("fn-vary-inverse-value-left-branch", "inverse-value-and-domain", 2, "2.14", "inverse-restricted restrict-domain", "Find a value of an inverse and choose the correct root", ({ rng }) => {
    const { h, k, s, left } = until(() => { const h = rng.pick(NZ(-6, 6)), k = rng.pick(NZ(-8, 8)), s = rng.int(2, 6), left = rng.bool(); return h * h + k && { h, k, s, left }; }), x = left ? h - s : h + s, o = left ? h + s : h - s;
    return { params: { h, k, s, left }, stem: `Let $f(x) = ${poly([1, -2 * h, h * h + k])}$ for $x ${left ? "\\le" : "\\ge"} ${num(h)}$.`, parts: [
      P(`Find the value of $f^{-1}(${num(k + s * s)})$.`, 3, ans.int(x), `Solve $f(x) = ${num(k + s * s)}$: $${poly([1, -2 * h, h * h - s * s])} = 0$`, `$x = ${num(x)}$ or $x = ${num(o)}$`, `Only $x = ${num(x)}$ satisfies $x ${left ? "\\le" : "\\ge"} ${num(h)}$, so $f^{-1}(${num(k + s * s)}) = ${num(x)}$.`),
      P("The domain of $f^{-1}$ is $x \\ge d$. Find the value of $d$.", 1, ans.int(k), `The domain of $f^{-1}$ is the range of $f$. The least value of $f$ is $f(${num(h)}) = ${num(k)}$, so $d = ${num(k)}$.`),
    ] };
  });
  G("fn-vary-parity-of-combinations", "classify-combinations", 2, "2.14", "odd-even-test", "Classify functions built from an odd and an even function", ({ rng }) => {
    const pool = [["f(x)g(x)", "odd", "$f(-x)g(-x) = -f(x) \\times g(x)$"], ["[f(x)]^{2}", "even", "$[f(-x)]^{2} = [-f(x)]^{2} = [f(x)]^{2}$"], ["f(g(x))", "even", "$f(g(-x)) = f(g(x))$"], ["g(f(x))", "even", "$g(f(-x)) = g(-f(x)) = g(f(x))$"], ["f(f(x))", "odd", "$f(f(-x)) = f(-f(x)) = -f(f(x))$"], ["xf(x)", "even", "$(-x)f(-x) = (-x)(-f(x)) = xf(x)$"], ["xg(x)", "odd", "$(-x)g(-x) = -xg(x)$"], ["f(x) + g(x)", "neither", "$f(-x) + g(-x) = -f(x) + g(x)$, which is not $f(x) + g(x)$ and not $-f(x) - g(x)$"], ["f(x) + 1", "neither", "$f(-x) + 1 = -f(x) + 1$, which is not $f(x) + 1$ and not $-f(x) - 1$"], ["g(x) + 1", "even", "$g(-x) + 1 = g(x) + 1$"], ["g(x) + x^{2}", "even", "$g(-x) + (-x)^{2} = g(x) + x^{2}$"], ["f(x) - 2x", "odd", "$f(-x) - 2(-x) = -(f(x) - 2x)$"]];
    const t = until(() => { const t = rng.sample(pool, 3); return new Set(t.map((x) => x[1])).size > 1 && t; });
    return { params: { t: t.map((x) => x[0]) }, stem: "Let $f(x) = x^{3} + x$, which is odd, and let $g(x) = x^{4} + 3$, which is even.", parts: t.map(([e, k, w]) => P(`Is $${e}$ odd, even or neither?`, 1, ans.choice(rng, O(k, k), ["odd", "even", "neither"].filter((x) => x !== k).map((x) => O(x, x, "Replace $x$ by $-x$ and use $f(-x) = -f(x)$ and $g(-x) = g(x)$."))), "Replace $x$ by $-x$:", `${w}, so the function is ${k === "neither" ? "neither odd nor even" : k}.`)) };
  });
  G("fn-vary-inverse-of-a-cosine", "largest-domain-and-inverse", 3, "2.14", "restrict-domain inverse-restricted", "Restrict a cosine function so that it has an inverse", ({ rng }) => {
    const [n, d] = rng.pick([[1, 6], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4]]), A = 2 * rng.int(1, 4), B = rng.pick(NZ(-5, 7)), [a, b] = rng.pick([[1, 3], [2, 3], [1, 2]]), c = cosAt(a, b), v = B + (A * c[0]) / c[2], K = fmt.Q(n + d, d), X = fmt.Q(n * b + a * d, d * b);
    return { params: { t: n / d, A, B, v }, stem: `Let $f(x) = ${A}\\cos\\left(x - ${piFrac(n, d)}\\right) ${signed(B)}$ for $${piFrac(n, d)} \\le x \\le k$, where $k$ is the largest number for which $f$ has an inverse function.`, parts: [
      P("Find the exact value of $k$.", 2, ans.exact((K.n / K.d) * Math.PI, piFrac(K.n, K.d)), `The cosine starts at its greatest value when $x = ${piFrac(n, d)}$ and decreases until $x - ${piFrac(n, d)} = \\pi$.`, `$k = ${piFrac(n, d)} + \\pi = ${piFrac(K.n, K.d)}$`),
      P("Find the least number in the domain of $f^{-1}$.", 1, ans.int(B - A), `The domain of $f^{-1}$ is the range of $f$, which is $${num(B - A)} \\le y \\le ${num(B + A)}$.`, `The least number is $${num(B - A)}$.`),
      P(`Find the exact value of $f^{-1}(${num(v)})$.`, 3, ans.exact((X.n / X.d) * Math.PI, piFrac(X.n, X.d)), `$${A}\\cos\\left(x - ${piFrac(n, d)}\\right) ${signed(B)} = ${num(v)}$, so $\\cos\\left(x - ${piFrac(n, d)}\\right) = ${frac(c[0], c[2])}$.`, `$0 \\le x - ${piFrac(n, d)} \\le \\pi$, so $x - ${piFrac(n, d)} = ${piFrac(a, b)}$.`, `$x = ${piFrac(X.n, X.d)}$`),
    ] };
  });
  G("fn-vary-inverse-before-the-peak", "restricted-domain-with-technology", 4, "2.14", "restrict-domain inverse-restricted", "Use a GDC to restrict a function at its peak and invert it", ({ rng }) => {
    const { a, b, v, x1, x2, M } = until(() => { const a = rng.int(2, 9), b = rng.int(2, 6), M = (a * b) / Math.E, v = rng.int(1, Math.floor(M)), f = (x) => a * x * Math.exp(-x / b) - v, s = (l, h) => { for (let i = 0; i < 80; i++) { const m = (l + h) / 2; if (f(l) * f(m) <= 0) h = m; else l = m; } return (l + h) / 2; }, x1 = s(0, b), x2 = s(b, 60); return v < 0.93 * M && [M, x1, x2].every(safe) && { a, b, v, x1, x2, M }; });
    return { params: { a, b, v }, stem: `Let $f(x) = ${a}x${EX}^{-\\frac{x}{${b}}}$ for $0 \\le x \\le k$, where $k$ is the largest number for which $f$ has an inverse function.`, parts: [
      P("Find the value of $k$.", 2, ans.int(b), "The graph on a GDC rises to a maximum and then falls, so the domain must stop at the maximum.", `The maximum is at $x = ${b}$, so $k = ${b}$.`),
      P("Find the greatest number in the domain of $f^{-1}$. Give your answer to three significant figures.", 2, ans.sf(M), `The domain of $f^{-1}$ is the range of $f$. Its greatest number is $f(${b})$.`, `$f(${b}) = ${sf(M)}$`),
      P(`Find the value of $f^{-1}(${v})$. Give your answer to three significant figures.`, 2, ans.sf(x1), `Solve $${a}x${EX}^{-\\frac{x}{${b}}} = ${v}$ for $0 \\le x \\le ${b}$ on a GDC.`, `$f^{-1}(${v}) = ${sf(x1)}$. The other solution, $x = ${sf(x2)}$, is not in the domain of $f$.`),
    ] };
  }, { niceOk: true });

  // ======== 2.15 ========
  const ivT = ({ iv, c }) => `$${iv.map(([a, b]) => (a === -99 ? `x ${c ? "\\le" : "<"} ${num(b)}` : b === 99 ? `x ${c ? "\\ge" : ">"} ${num(a)}` : `${num(a)} ${c ? "\\le" : "<"} x ${c ? "\\le" : "<"} ${num(b)}`)).join("$ or $")}$`;
  G("fn-vary-solution-from-sign-table", "choose-solution-set", 1, "2.15", "polynomial-inequality", "Read the solution of an inequality from a sign table", ({ rng }) => {
    const z = rng.sample([...Array(15)].map((_, i) => i - 7), 3).sort((a, b) => a - b), s = rng.sign(), want = rng.sign(), c = rng.bool(), [p, q, r] = z, low3 = { iv: [[-99, p], [q, r]], c }, up = { iv: [[p, q], [r, 99]], c }, g = s === want ? low3 : up, b = s === want ? up : low3, S = (x) => (x > 0 ? "positive" : "negative");
    return { params: { z, s, want, c }, stem: `The function $f$ is continuous and has exactly three zeros. The table shows the sign of $f(x)$ between them.`, table: { head: ["Values of $x$", `$x < ${num(p)}$`, `$${num(p)} < x < ${num(q)}$`, `$${num(q)} < x < ${num(r)}$`, `$x > ${num(r)}$`], rows: [["Sign of $f(x)$", S(s), S(-s), S(s), S(-s)]] }, parts: [
      P(`Which is the solution of $f(x) ${want > 0 ? (c ? "\\ge" : ">") : c ? "\\le" : "<"} 0$?`, 1, ans.choice(rng, O(g, ivT(g)), [O(b, ivT(b), `This is where $f(x)$ is ${S(-want)}.`), O({ ...g, c: !c }, ivT({ ...g, c: !c }), c ? "The zeros also satisfy this inequality, so they must be included." : "The zeros do not satisfy a strict inequality."), O({ iv: [g.iv[s === want ? 1 : 0]], c }, ivT({ iv: [g.iv[s === want ? 1 : 0]], c }), "Another interval in the table also has the correct sign.")]), `Choose the intervals where $f(x)$ is ${S(want)}. The zeros are ${c ? "included" : "not included"}.`, `The solution is ${ivT(g)}.`),
    ] };
  }, { rep: "table" });
  G("fn-vary-value-that-satisfies", "choose-value", 1, "2.15", "polynomial-inequality", "Test values in a factorised inequality", ({ rng }) => {
    const { z, sg, good, bad } = until(() => { const z = rng.sample(NZ(-6, 6), 3).sort((a, b) => a - b), sg = rng.sign(), f = (x) => z.reduce((s, r) => s * (x - r), 1), l = rng.shuffle([...Array(17)].map((_, i) => i - 8).filter((x) => f(x))); return { z, sg, good: l.find((x) => f(x) * sg > 0), bad: l.filter((x) => f(x) * sg < 0).slice(0, 3) }; }, (r) => r.bad.length === 3), v = rng.shuffle(z);
    return { params: { z, sg }, stem: `Consider the inequality $${v.map((r) => factor(r)).join("")} ${sg > 0 ? ">" : "<"} 0$.`, parts: [
      P("Which value of $x$ satisfies the inequality?", 1, ans.choice(rng, O(good, `$x = ${num(good)}$`), bad.map((b) => O(b, `$x = ${num(b)}$`, `The product is ${sg > 0 ? "negative" : "positive"} for this value. Check the sign of each factor.`))), `At $x = ${num(good)}$ the factors are $${v.map((r) => num(good - r)).join("$, $")}$.`, `${v.filter((r) => good < r).length % 2 ? "An odd" : "An even"} number of them is negative, so the product is ${sg > 0 ? "positive" : "negative"}.`),
    ] };
  });
  G("fn-vary-below-the-line", "interval-ends-from-graph", 1, "2.15", "graphical-inequality", "Read where one graph lies below another", ({ rng }) => {
    const { u, v, m, n, s } = until(() => { const [u, v] = rng.sample([...Array(9)].map((_, i) => i - 4), 2).sort((a, b) => a - b), m = rng.pick([-2, -1, 1, 2]), n = rng.int(-3, 3), s = rng.sign(); return v - u > 1 && v - u < 6 && [u, v].every((x) => Math.abs(m * x + n) < 7) && { u, v, m, n, s }; }), f = fromRoots(u, v).map((c) => s * c); f[1] += m; f[2] += n;
    return { params: { f, m, n, s }, stem: "The diagram shows the graphs of $y = f(x)$, a parabola, and $y = g(x)$, a straight line. They meet at the two marked points.", graph: { x: [-5, 5], y: [-10, 10], xStep: 1, yStep: 2, functions: [{ fn: { type: "poly", coeffs: low(f) }, label: "f" }, { fn: { type: "poly", coeffs: [n, m] }, label: "g" }], points: [u, v].map((x) => ({ x, y: m * x + n })), alt: "A parabola and a straight line that meet at two points" }, parts: [
      P(`The solution of $f(x) ${s > 0 ? "\\le" : "\\ge"} g(x)$ is $a \\le x \\le b$. Write down the value of $a$.`, 1, ans.int(u), `The parabola is ${s > 0 ? "below" : "above"} the line between the points where they meet.`, `The left-hand point has $x = ${num(u)}$, so $a = ${num(u)}$.`),
      P("Write down the value of $b$.", 1, ans.int(v), `The right-hand point has $x = ${num(v)}$, so $b = ${num(v)}$.`),
    ] };
  }, { rep: "graph" });
  G("fn-vary-inequality-for-a-solution", "choose-inequality", 1, "2.15", "polynomial-inequality", "Match a solution set with its inequality", ({ rng }) => {
    const { p, q } = until(() => { const [p, q] = rng.sample(NZ(-7, 7), 2).sort((a, b) => a - b); return p + q && { p, q }; }), mid = rng.bool(), t = (u, v, s) => `$${factor(u)}${factor(v)} ${s > 0 ? ">" : "<"} 0$`, S = mid ? -1 : 1, W = "Look at the signs in the factors: they are zero at the wrong values of $x$.";
    return { params: { p, q, mid }, stem: `The solution of an inequality is ${ivT({ iv: mid ? [[p, q]] : [[-99, p], [q, 99]], c: false })}.`, parts: [
      P("Which inequality has this solution?", 1, ans.choice(rng, O([p, q, S], t(p, q, S)), [O([p, q, -S], t(p, q, -S), "The product has the opposite sign in this region."), O([-p, -q, S], t(-p, -q, S), W), O([-p, -q, -S], t(-p, -q, -S), W)]), `The product must be zero at $x = ${num(p)}$ and $x = ${num(q)}$, so the factors are $${factor(p)}${factor(q)}$.`, `Its graph is a parabola that opens upwards, so it is ${mid ? "negative between" : "positive outside"} the zeros.`),
    ] };
  }, { rep: "words" });
  G("fn-vary-quotient-against-a-number", "boundary-and-count", 2, "2.15", "rational-inequality", "Solve an inequality with x in the denominator", ({ rng }) => {
    const { a, b, c, k, p, n, inc } = until(() => { const a = rng.int(1, 5), k = rng.int(-4, 4), c = rng.pick(NZ(-5, 5)), p = rng.int(-9, 9), b = k * (p - c) - a * p; return a !== k && Math.abs(p - c) > 2 && Math.abs(p - c) < 10 && b && k && { a, b, c, k, p, n: Math.abs(p - c), inc: a > k }; });
    return { params: { a, b, c, k, inc }, stem: `Consider the inequality $\\dfrac{${lin(a, b)}}{${lin(1, -c)}} ${inc ? "\\le" : "\\ge"} ${num(k)}$, for $x \\ne ${num(c)}$.`, parts: [
      P("Find the value of $x$ for which the two sides are equal.", 2, ans.int(p), `$${lin(a, b)} = ${coef(k, factor(c))}$`, `$${coef(a - k, "x")} = ${num((a - k) * p)}$, so $x = ${num(p)}$.`),
      P("Hence find the number of integers that satisfy the inequality.", 2, ans.int(n), `Subtract: $\\dfrac{${coef(a - k, factor(p))}}{${lin(1, -c)}} ${inc ? "\\le" : "\\ge"} 0$. The sign can change only at $x = ${num(p)}$ and $x = ${num(c)}$.`, `The solution is $${p < c ? `${num(p)} \\le x < ${num(c)}` : `${num(c)} < x \\le ${num(p)}`}$, which contains $${n}$ integers.`),
    ] };
  });
  G("fn-vary-cubic-from-its-solution", "coefficients-from-solution", 2, ["2.15", "2.12"], "polynomial-inequality AHL2.12.polynomial-from-roots", "Work back from a solution set to a cubic inequality", ({ rng }) => {
    const { r, p } = until(() => { const r = rng.sample(NZ(-6, 6), 3).sort((a, b) => a - b), p = fromRoots(...r); return p[1] && p[2] && { r, p }; });
    return { params: { r }, stem: `The solution of the inequality $x^{3} + bx^{2} + cx + d \\le 0$ is ${ivT({ iv: [[-99, r[0]], [r[1], r[2]]], c: true })}.`, parts: [
      P("Find the value of $d$.", 2, ans.int(p[3]), `The cubic is zero at the ends of the intervals, so it is $${r.map((x) => factor(x)).join("")}$.`, `The constant term is $d = ${r.map((x) => br(-x)).join("")} = ${num(p[3])}$.`),
      P("Find the value of $c$.", 2, ans.int(p[2]), `$${factor(r[0])}${factor(r[1])} = ${poly(fromRoots(r[0], r[1]))}$`, `Multiply by $${factor(r[2])}$. The coefficient of $x$ is $c = ${num(r[0] * r[1])} + ${paren(-(r[0] + r[1]))} \\times ${paren(-r[2])} = ${num(p[2])}$.`),
    ] };
  });
  G("fn-vary-inequality-with-square-factor", "isolated-solution", 2, "2.15", "polynomial-inequality", "Solve an inequality with a squared factor", ({ rng }) => {
    const { a, b } = until(() => { const [a, b] = rng.sample(NZ(-7, 7), 2); return Math.abs(a - b) > 1 && { a, b }; }), up = a < b, r = rng.int(2, 6), N = up ? b + r : b - r;
    return { params: { a, b, N }, stem: `Consider the inequality $${factor(a)}^{2}${factor(b)} ${up ? "\\ge" : "\\le"} 0$.`, parts: [
      P(`All solutions but one satisfy $x ${up ? "\\ge" : "\\le"} ${num(b)}$. Find the other solution.`, 2, ans.int(a), `The square is never negative, so the sign of the product is the sign of $${lin(1, -b)}$ when $x \\ne ${num(a)}$.`, `At $x = ${num(a)}$ the product is $0$, which satisfies the inequality, so the other solution is $x = ${num(a)}$.`),
      P(`Find the number of integer solutions that satisfy $x ${up ? "\\le" : "\\ge"} ${num(N)}$.`, 2, ans.int(r + 2), `The integers from $${num(Math.min(b, N))}$ to $${num(Math.max(b, N))}$ give $${r + 1}$ solutions.`, `With $x = ${num(a)}$ there are $${r + 2}$.`),
    ] };
  });
  G("fn-vary-inequality-collect-first", "greatest-and-least-solutions", 2, "2.15", "polynomial-inequality", "Collect terms and factorise a cubic inequality", ({ rng }) => {
    const { u, v } = until(() => { const u = rng.int(-6, -1), v = rng.int(1, 7); return u + v && { u, v }; }), k = rng.pick([1, 1, 2, 3]), S = k * (u + v), p = -k * u * v, who = rng.pick(NAMES), lose = rng.bool(), OP = [["$" + num(u) + " < x < 0$", [u, 0], "These values satisfy only the new inequality."], ["$x < " + num(u) + "$", [-99, u], "These values satisfy only the first inequality."], ["$0 < x < " + num(v) + "$", [0, v], "Dividing by a positive number keeps the direction, so these values satisfy both inequalities."], ["$x > " + num(v) + "$", [v, 99], "These values satisfy neither inequality."]], ok = lose ? 1 : 0;
    return { params: { k, S, p, lose }, stem: `Consider the inequality $${coef(k, "x^{3}")} \\le ${expr([[S, "x^{2}"], [p, "x"]])}$.`, parts: [
      P("Find the greatest value of $x$ that satisfies the inequality.", 3, ans.int(v), `$${poly([k, -S, -p, 0])} \\le 0$`, `$${k1(k)}x${factor(u)}${factor(v)} \\le 0$`, `The solution is $x \\le ${num(u)}$ or $0 \\le x \\le ${num(v)}$, so the greatest value is $${num(v)}$.`),
      P(`${who} divides both sides by $x$ and solves $${coef(k, "x^{2}")} \\le ${lin(S, p)}$ instead. Which values of $x$ ${lose ? "satisfy the first inequality but not the new one" : "satisfy the new inequality but not the first one"}?`, 1, ans.choice(rng, O(OP[ok][1], OP[ok][0]), OP.filter((_, i) => i !== ok).map(([t, v2, w]) => O(v2, t, w))), `The quadratic inequality gives $${num(u)} \\le x \\le ${num(v)}$.`, `When $x$ is negative, dividing by $x$ must reverse the inequality. So $${num(u)} < x < 0$ is wrongly included and $x < ${num(u)}$ is lost.`),
    ] };
  });
  G("fn-vary-inequality-with-parameter", "parameter-values-then-solve", 3, ["2.15", "2.7"], "polynomial-inequality SL2.7.discriminant-parameter", "Decide how a parameter changes the solution of an inequality", ({ rng }) => {
    const { a, u, v, n, K, B } = until(() => { const a = rng.int(1, 6), u = rng.int(1, 5), v = rng.int(u + 1, 9), n = u * v, B = Math.ceil(2 * Math.sqrt(n)) - 1; return !Number.isInteger(Math.sqrt(n)) && { a, u, v, n, K: u + v, B }; });
    return { params: { a, n, K }, stem: `Consider the inequality $${factor(a)}(x^{2} + kx + ${n}) \\ge 0$, where $k$ is a constant.`, parts: [
      P(`Find the greatest integer $k$ for which $x^{2} + kx + ${n} > 0$ for every real $x$.`, 3, ans.int(B), `The discriminant must be negative: $k^{2} - ${4 * n} < 0$`, `$${B}^{2} = ${B * B}$ is less than $${4 * n}$, but $${B + 1}^{2} = ${(B + 1) ** 2}$ is not.`, `The greatest integer is $k = ${B}$.`),
      P(`For this value of $k$, the solution of the inequality is $x \\ge c$. Write down the value of $c$.`, 1, ans.int(a), `The quadratic is always positive, so the sign depends only on $${lin(1, -a)}$. Hence $c = ${a}$.`),
      P(`Now let $k = ${K}$. Find the least value of $x$ that satisfies the inequality.`, 3, ans.int(-v), `$x^{2} + ${K}x + ${n} = (x + ${u})(x + ${v})$`, `The zeros of the product are $-${v}$, $-${u}$ and $${a}$, and the product is negative when $x < -${v}$.`, `The solution is $-${v} \\le x \\le -${u}$ or $x \\ge ${a}$, so the least value is $x = -${v}$.`),
    ] };
  });
  G("fn-vary-medicine-above-level", "time-above-threshold", 4, "2.15", "graphical-inequality", "Use a GDC to find how long a level stays high enough", ({ rng }) => {
    const { a, k, L, t1, t2, M } = until(() => { const a = rng.int(20, 90) / 10, k = rng.int(20, 60) / 100, M = a / (k * Math.E), L = rng.int(2, 12) / 2, f = (t) => a * t * Math.exp(-k * t) - L, s = (l, h) => { for (let i = 0; i < 80; i++) { const m = (l + h) / 2; if (f(l) * f(m) <= 0) h = m; else l = m; } return (l + h) / 2; }; if (!(L < 0.85 * M && L > 0.25 * M)) return null; const t1 = s(0, 1 / k), t2 = s(1 / k, 60); return [M, t1, t2 - t1].every(safe) && { a, k, L, t1, t2, M }; });
    return { params: { a, k, L }, stem: `The concentration of a medicine in the blood, $t$ hours after it is taken, is modelled by $C(t) = ${num(a)}t${EX}^{-${num(k)}t}$ milligrams per litre, for $t \\ge 0$. The medicine works while $C(t) \\ge ${num(L)}$.`, parts: [
      P("Find the first time at which the medicine starts to work. Give your answer in hours to three significant figures.", 2, ans.sf(t1), `Draw $y = C(t)$ and $y = ${num(L)}$ on a GDC and find where they meet.`, `The first meeting point is at $t = ${sf(t1)}$.`),
      P("Find the length of time for which the medicine works. Give your answer in hours to three significant figures.", 2, ans.sf(t2 - t1), `The second meeting point is at $t = ${sf(t2, 5)}$.`, `The length of time is $${sf(t2, 5)} - ${sf(t1, 5)} = ${sf(t2 - t1)}$ hours.`),
      P("Find the greatest level $L$ for which $C(t) \\ge L$ has a solution. Give your answer to three significant figures.", 2, ans.sf(M), "A solution exists only when the horizontal line is not above the maximum point of the curve.", `The maximum value of $C$ on a GDC is $${sf(M)}$, so this is the greatest $L$.`),
    ] };
  }, { rep: "words" });

  // ======== 2.16 ========
  G("fn-vary-image-of-a-point", "image-y-coordinates", 1, "2.16", "modulus-graph reciprocal-graph squared-or-composite", "Follow one point through changes to a graph", ({ rng }) => {
    const p = rng.pick(NZ(-6, 6)), q = -rng.int(2, 9), all = [["y = |f(x)|", [-q, 1], `The modulus makes the value positive: $|${num(q)}| = ${-q}$`], ["y = \\dfrac{1}{f(x)}", [1, q], `Take the reciprocal of the value: $${frac(1, q)}$`], ["y = [f(x)]^{2}", [q * q, 1], `Square the value: $(${num(q)})^{2} = ${q * q}$`]], [a, b] = rng.sample([0, 1, 2], 2);
    return { params: { q, k: [a, b] }, stem: `The point $${pt(p, q)}$ lies on the graph of $y = f(x)$.`, parts: [a, b].map((i) => P(`Write down the $y$-coordinate of the point with $x = ${num(p)}$ on the graph of $${all[i][0]}$.`, 1, ans.frac(...all[i][1]), all[i][2])) };
  });
  G("fn-vary-zeros-after-linear-input", "zeros-of-composite", 1, "2.16", "squared-or-composite", "Find the zeros of f(ax + b)", ({ rng }) => {
    const { p, q, a, b } = until(() => { const [p, q] = rng.sample([...Array(17)].map((_, i) => i - 8), 2).sort((x, y) => x - y), a = rng.int(2, 4), b = rng.pick(NZ(-5, 5)); return { p, q, a, b }; });
    return { params: { p, q, a, b }, stem: `The function $f$ has exactly two zeros, $x = ${num(p)}$ and $x = ${num(q)}$. Let $g(x) = f(${lin(a, b)})$.`, parts: [
      P("Find the smaller zero of $g$.", 1, ans.frac(p - b, a), `$g(x) = 0$ when $${lin(a, b)}$ is a zero of $f$: $${lin(a, b)} = ${num(p)}$`, `$x = ${frac(p - b, a)}$`),
      P("Find the larger zero of $g$.", 1, ans.frac(q - b, a), `$${lin(a, b)} = ${num(q)}$, so $x = ${frac(q - b, a)}$.`),
    ] };
  });
  G("fn-vary-feature-of-reciprocal", "choose-reciprocal-feature", 1, "2.16", "reciprocal-graph", "Say what happens to a feature of a graph under 1/f(x)", ({ rng }) => {
    const kind = rng.int(0, 2), a = rng.pick(NZ(-6, 6)), b = rng.int(2, 9), va = (x) => `a vertical asymptote $x = ${typeof x === "string" ? x : num(x)}$`, ha = (y) => `a horizontal asymptote $y = ${y}$`, mx = (k, y) => `a local ${k} at $\\left(${num(a)},\\, ${y}\\right)$`, B = frac(1, b);
    const [st, r, w, why] = [
      [`the graph of $f$ crosses the $x$-axis at $x = ${num(a)}$`, O(["va", a], va(a)), [O(["zero", a], `a zero at $x = ${num(a)}$`, "The reciprocal of zero is not defined."), O(["ha", a], ha(num(a)), "The feature is at a value of $x$, not of $y$."), O(["va", -a], va(-a), "The value of $x$ does not change.")], `Close to $x = ${num(a)}$, $f(x)$ is close to $0$, so $\\dfrac{1}{f(x)}$ becomes very large in size.`],
      [`the graph of $f$ has a local maximum at $${pt(a, b)}$`, O(["min", a, 1 / b], mx("minimum", B)), [O(["max", a, 1 / b], mx("maximum", B), "Where $f(x)$ is positive and greatest, its reciprocal is least."), O(["min", a, b], mx("minimum", b), "The height must change to its reciprocal."), O(["min", a, -b], mx("minimum", num(-b)), "Taking a reciprocal does not change the sign.")], `Near $x = ${num(a)}$, $f(x)$ is positive and at most $${b}$, so $\\dfrac{1}{f(x)}$ is at least $${B}$.`],
      [`the graph of $f$ has the horizontal asymptote $y = ${b}$`, O(["ha", 1 / b], ha(B)), [O(["ha", b], ha(b), "The height must change to its reciprocal."), O(["va", b], va(b), "The behaviour for large $x$ gives a horizontal asymptote."), O(["ha", -b], ha(num(-b)), "Taking a reciprocal does not change the sign.")], `When $x$ is very large, $f(x)$ is close to $${b}$, so $\\dfrac{1}{f(x)}$ is close to $${B}$.`],
    ][kind];
    return { params: { kind, a, b }, stem: `For a function $f$, ${st}.`, parts: [P("Which feature must the graph of $y = \\dfrac{1}{f(x)}$ have?", 1, ans.choice(rng, r, w), why, `The graph has ${r.text}.`)] };
  }, { rep: "words" });
  G("fn-vary-interval-as-a-modulus", "centre-and-distance", 1, "2.16", "modulus-inequality", "Write an interval as a modulus inequality", ({ rng }) => {
    const lo = rng.int(-12, 9), w = 2 * rng.int(1, 9) - (rng.int(0, 3) === 0 ? 1 : 0), hi = lo + w, q = rng.bool() ? ["\\le", "\\le"] : ["<", "<"];
    return { params: { lo, hi }, stem: `The inequality $|x - a| ${q[0]} r$ has the solution $${num(lo)} ${q[0]} x ${q[1]} ${num(hi)}$.`, parts: [
      P("Find the value of $a$.", 1, ans.frac(lo + hi, 2), "$|x - a|$ is the distance between $x$ and $a$, so $a$ is the midpoint of the interval.", `$a = \\dfrac{${num(lo)} ${signed(hi)}}{2} = ${frac(lo + hi, 2)}$`.replace(/ {2,}/g, " ")),
      P("Find the value of $r$.", 1, ans.frac(w, 2), `$r$ is the distance from the midpoint to an end of the interval: half of $${w}$, which is $${frac(w, 2)}$.`),
    ] };
  });
  G("fn-vary-two-moduli", "solutions-with-two-moduli", 2, "2.16", "modulus-equation", "Solve an equation with a modulus on each side", ({ rng }) => {
    const { a, b, c, d, s } = until(() => { const a = rng.int(1, 5), c = rng.int(1, 5), b = rng.pick(NZ(-9, 9)), d = rng.pick(NZ(-9, 9)); if (a === c) return null; const s = [fmt.Q(d - b, a - c), fmt.Q(-b - d, a + c)]; return s[0].d < 6 && s[1].d < 10 && s[0].n * s[1].d !== s[1].n * s[0].d && { a, b, c, d, s }; }), l = s[0].n / s[0].d < s[1].n / s[1].d ? [0, 1] : [1, 0], line = (i) => (i ? `$${lin(a, b)} = -(${lin(c, d)})$` : `$${lin(a, b)} = ${lin(c, d)}$`);
    return { params: { a, b, c, d }, stem: `Consider the equation $|${lin(a, b)}| = |${lin(c, d)}|$.`, parts: [
      P("Find the smaller solution.", 3, ans.frac(s[l[0]].n, s[l[0]].d), "The two expressions are equal, or one is minus the other.", `${line(0)} gives $x = ${frac(s[0].n, s[0].d)}$.`, `${line(1)} gives $x = ${frac(s[1].n, s[1].d)}$.`, `The smaller solution is $x = ${frac(s[l[0]].n, s[l[0]].d)}$.`),
      P("Write down the larger solution.", 1, ans.frac(s[l[1]].n, s[l[1]].d), `From the two cases above, it is $x = ${frac(s[l[1]].n, s[l[1]].d)}$.`),
    ] };
  });
  G("fn-vary-peak-of-a-reciprocal", "greatest-value-and-half-height", 2, "2.16", "reciprocal-graph", "Find the peak of the reciprocal of a quadratic", ({ rng }) => {
    const { a, s, N } = until(() => { const a = rng.pick(NZ(-7, 7)), s = rng.int(1, 6), N = rng.int(1, 4); return { a, s, N }; }), m = s * s;
    return { params: { a, m, N }, stem: `Let $f(x) = ${poly([1, -2 * a, a * a + m])}$ and $g(x) = \\dfrac{${N}}{f(x)}$.`, parts: [
      P("Find the greatest value of $g(x)$.", 2, ans.frac(N, m), `$f(x) = ${factor(a)}^{2} + ${m}$, so the least value of $f(x)$ is $${m}$, and $f(x)$ is always positive.`, `$g(x)$ is greatest where $f(x)$ is least: $${frac(N, m)}$`),
      P("Find the larger value of $x$ for which $g(x)$ is half of its greatest value.", 2, ans.int(a + s), `$g(x)$ is halved when $f(x)$ is doubled: $${factor(a)}^{2} + ${m} = ${2 * m}$`, `$${factor(a)}^{2} = ${m}$, so $x = ${num(a)} \\pm ${s}$ and the larger value is $${num(a + s)}$.`),
    ] };
  });
  G("fn-vary-line-through-waves", "count-and-solutions", 4, "2.16", "modulus-graph modulus-equation", "Count and find solutions of a modulus equation with technology", ({ rng }) => {
    const { a, k, n, xs, m } = until(() => { const a = rng.int(2, 9), k = rng.int(2, 30) / 10, f = (x) => Math.abs(a * Math.sin(x)) - k * x, xs = []; if (k === 1 || k * 2 * Math.PI < a * 0.53 || k * 2 * Math.PI > a * 1.6) return null; for (let i = 1; i <= 4000; i++) { let l = (i * 13) / 4000, h = l + 13 / 4000; if (f(l) * f(h) < 0) { for (let j = 0; j < 60; j++) { const m = (l + h) / 2; if (f(l) * f(m) <= 0) h = m; else l = m; } xs.push((l + h) / 2); } } const pk = [1.5 * Math.PI, 2.5 * Math.PI, 3.5 * Math.PI].map((x) => Math.abs(a - k * x) / a); return xs.length >= 3 && xs.every(safe) && Math.min(...pk) > 0.06 && { a, k, n: xs.length, xs, m: Math.max(...xs) }; });
    return { params: { a, k }, stem: `Consider the graphs of $y = |${a}\\sin x|$ and $y = ${num(k)}x$ for $x > 0$, where $x$ is in radians.`, parts: [
      P("Find the number of points where the graphs meet.", 2, ans.int(n), `Draw both graphs on a GDC. The line passes $y = ${a}$ when $x = ${sf(a / k)}$, so there are no meeting points after that.`, `The graphs meet $${n}$ times.`),
      P("Find the smallest positive solution of the equation $|" + a + "\\sin x| = " + num(k) + "x$. Give your answer to three significant figures.", 2, ans.sf(xs[0]), `The first meeting point has $x = ${sf(xs[0])}$.`),
      P("Find the largest solution of this equation. Give your answer to three significant figures.", 2, ans.sf(m), `The last meeting point has $x = ${sf(m)}$.`),
    ] };
  });
})(typeof window !== "undefined" ? window : globalThis);
