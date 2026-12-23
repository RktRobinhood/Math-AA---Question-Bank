/* More ways of practising AA HL subtopics, part 4: reciprocal and inverse ratios, compound angles and symmetry.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-c-4.mjs, same ids. */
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

  const CSC = "\\operatorname{cosec}", TRIG = { sin: "\\sin ", cos: "\\cos ", tan: "\\tan ", sec: "\\sec ", csc: `${CSC} `, cot: "\\cot " };
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
  // tan of n pi / d, as [numerator, number under the root, denominator]
  const tanAt = (n, d) => { const s = sinAt(n, d), c = cosAt(n, d); return [s[0] * c[2] * c[0], s[1] * c[1], s[2] * c[0] * c[0] * c[1]]; };
  const NICE = [[1, 6], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [5, 6]];

  // ======== 3.9 ========
  G("t3-vary-simplify-reciprocals", "choose-equivalent", 1, "3.9", "reciprocal-ratios pythagorean-identities", "Choose the simplest form of an expression with reciprocal ratios", ({ rng }) => {
    const v = rng.pick(["\\theta", "x", "\\alpha", "\\beta"]), s = (n) => `\\${n === "csc" ? "operatorname{cosec}" : n} ${v}`, q = (n) => `\\${n === "csc" ? "operatorname{cosec}" : n}^{2} ${v}`;
    const [k, e, r, w] = rng.pick([
      ["sec2-tan2", `${q("sec")} - ${q("tan")}`, "1", [`$1 + ${q("tan")} = ${q("sec")}$, so the difference is $1$.`]],
      ["csc2-cot2", `${q("csc")} - ${q("cot")}`, "1", [`$1 + ${q("cot")} = ${q("csc")}$, so the difference is $1$.`]],
      ["tan*csc", `${s("tan")} \\times ${s("csc")}`, "sec", [`$\\dfrac{${s("sin")}}{${s("cos")}} \\times \\dfrac{1}{${s("sin")}} = \\dfrac{1}{${s("cos")}} = ${s("sec")}$`]],
      ["cot*sec", `${s("cot")} \\times ${s("sec")}`, "csc", [`$\\dfrac{${s("cos")}}{${s("sin")}} \\times \\dfrac{1}{${s("cos")}} = \\dfrac{1}{${s("sin")}} = ${s("csc")}$`]],
      ["(1-sin2)*sec", `(1 - ${q("sin")}) \\times ${s("sec")}`, "cos", [`$1 - ${q("sin")} = ${q("cos")}$`, `$${q("cos")} \\times \\dfrac{1}{${s("cos")}} = ${s("cos")}$`]],
      ["(1-cos2)*csc", `(1 - ${q("cos")}) \\times ${s("csc")}`, "sin", [`$1 - ${q("cos")} = ${q("sin")}$`, `$${q("sin")} \\times \\dfrac{1}{${s("sin")}} = ${s("sin")}$`]],
      ["sin*cot", `${s("sin")} \\times ${s("cot")}`, "cos", [`$${s("sin")} \\times \\dfrac{${s("cos")}}{${s("sin")}} = ${s("cos")}$`]],
      ["(1+tan2)*cos", `(1 + ${q("tan")}) \\times ${s("cos")}`, "sec", [`$1 + ${q("tan")} = ${q("sec")}$`, `$${q("sec")} \\times \\dfrac{1}{${s("sec")}} = ${s("sec")}$`]],
      ["(1+cot2)*sin", `(1 + ${q("cot")}) \\times ${s("sin")}`, "csc", [`$1 + ${q("cot")} = ${q("csc")}$`, `$${q("csc")} \\times \\dfrac{1}{${s("csc")}} = ${s("csc")}$`]],
      ["sec/csc", `\\dfrac{${s("sec")}}{${s("csc")}}`, "tan", [`$\\dfrac{1}{${s("cos")}} \\div \\dfrac{1}{${s("sin")}} = \\dfrac{${s("sin")}}{${s("cos")}} = ${s("tan")}$`]],
      ["csc/sec", `\\dfrac{${s("csc")}}{${s("sec")}}`, "cot", [`$\\dfrac{1}{${s("sin")}} \\div \\dfrac{1}{${s("cos")}} = \\dfrac{${s("cos")}}{${s("sin")}} = ${s("cot")}$`]],
      ["(csc2-1)*tan", `(${q("csc")} - 1) \\times ${s("tan")}`, "cot", [`$${q("csc")} - 1 = ${q("cot")}$`, `$${q("cot")} \\times \\dfrac{1}{${s("cot")}} = ${s("cot")}$`]],
      ["(sec2-1)*cot", `(${q("sec")} - 1) \\times ${s("cot")}`, "tan", [`$${q("sec")} - 1 = ${q("tan")}$`, `$${q("tan")} \\times \\dfrac{1}{${s("tan")}} = ${s("tan")}$`]],
    ]), T = (n) => (n === "1" ? "$1$" : `$${s(n)}$`), near = { 1: ["tan", "sec", "cos"], sec: ["cos", "csc", "sin"], csc: ["sin", "sec", "tan"], cos: ["sin", "sec", "1"], sin: ["cos", "csc", "tan"], tan: ["cot", "1", "sin"], cot: ["tan", "1", "cos"] }[r];
    return { params: { k }, stem: `Consider the expression $${e}$, for values of $${v}$ where it is defined.`, parts: [
      P("Which is equal to this expression?", 2, ans.choice(rng, O(r, T(r)), near.map((n) => O(n, T(n), `Write every ratio in terms of $${s("sin")}$ and $${s("cos")}$, then cancel.`))), ...w),
    ] };
  });
  G("t3-vary-impossible-ratio", "choose-impossible-value", 1, "3.9", "reciprocal-ratios", "Find a value that a reciprocal ratio cannot take", ({ rng }) => {
    const f = rng.pick(["sec", "csc"]), b = f === "sec" ? "cos" : "sin", mk = (small) => until(() => { const n = rng.int(1, 9), d = rng.int(2, 9), s = rng.sign(); return gcd(n, d) === 1 && (small ? n < d : n > d) && [s * n, d]; });
    const bad = mk(true), ok = until(() => { const l = [mk(false), mk(false), [rng.sign() * rng.int(1, 12), 1]]; return new Set(l.map(([n, d]) => Math.abs(n / d))).size === 3 && l; }), T = ([n, d]) => `$${frac(n, d)}$`;
    return { params: { f, bad }, stem: `The angle $x$ can be any real number for which $${TRIG[f]}x$ is defined.`, parts: [
      P(`Which of these is not a possible value of $${TRIG[f]}x$?`, 1, ans.choice(rng, O(bad, T(bad)), ok.map((v) => O(v, T(v), `This needs $${TRIG[b]}x = ${frac(v[1] * Math.sign(v[0]), Math.abs(v[0]))}$, which is possible.`))), `$${TRIG[f]}x = \\dfrac{1}{${TRIG[b]}x}$ and $-1 \\le ${TRIG[b]}x \\le 1$, so $${TRIG[f]}x$ is never strictly between $-1$ and $1$.`, `$${frac(...bad)}$ is between $-1$ and $1$, so it is not possible.`),
    ] };
  });
  G("t3-vary-reciprocal-ratios-in-triangle", "ratios-from-figure", 1, "3.9", "reciprocal-ratios", "Read reciprocal ratios from a right-angled triangle", ({ rng }) => {
    const m = rng.int(1, 3), [p, q, h] = rng.pick(TRIPLES).map((v) => v * m), [a, o] = rng.shuffle([p, q]), hide = rng.pick(["a", "o", "h"]), two = rng.sample([["sec", h, a, "the hypotenuse divided by the adjacent side"], ["csc", h, o, "the hypotenuse divided by the opposite side"], ["cot", a, o, "the adjacent side divided by the opposite side"]], 2), miss = { a, o, h }[hide], T = { a: `\\sqrt{${h}^{2} - ${o}^{2}}`, o: `\\sqrt{${h}^{2} - ${a}^{2}}`, h: `\\sqrt{${a}^{2} + ${o}^{2}}` }[hide];
    return { params: { a, o, h, two: two.map((t) => t[0]) }, stem: "The diagram shows a right-angled triangle with an acute angle $\\theta$. Lengths are in centimetres.", graph: { alt: "A right-angled triangle with the angle theta at the left end of its base", shapes: [{ type: "polygon", points: [[0, 0], [a, 0], [a, o]], sides: [hide === "a" ? null : `${a}`, hide === "o" ? null : `${o}`, hide === "h" ? null : `${h}`] }, { type: "angle", at: [a, 0], from: [0, 0], to: [a, o], right: true }, { type: "angle", at: [0, 0], from: [a, 0], to: [a, o], label: "θ" }] }, parts: two.map(([n, x, y, t], i) => P(`Find the exact value of $${TRIG[n]}\\theta$.`, 1, ans.frac(x, y), ...(i ? [] : [`The third side is $${T} = ${miss}$.`]), `$${TRIG[n]}\\theta$ is ${t}: $${frac(x, y)}$`)) };
  }, { rep: "graph" });
  G("t3-vary-solve-with-reciprocal-ratio", "two-exact-solutions", 2, "3.9", "solve-reciprocal-equation reciprocal-ratios", "Solve a simple equation in sec, cosec or cot", ({ rng }) => {
    const { f, n, d, k, m } = until(() => { const f = rng.pick(["sec", "csc", "cot"]), [n, d] = rng.pick(f === "sec" ? [[1, 3], [2, 3], [1, 4], [3, 4], [1, 6], [5, 6]] : f === "csc" ? [[1, 6], [7, 6], [1, 4], [5, 4], [1, 3], [4, 3]] : [[1, 4], [3, 4], [1, 6], [5, 6], [1, 3], [2, 3]]); return { f, n, d, k: rng.int(1, 5), m: rng.int(-5, 5) }; });
    const [vn, vr, vd] = f === "sec" ? ((c) => [c[2] * c[0], c[1], c[0] * c[0] * c[1]])(cosAt(n, d)) : f === "csc" ? ((c) => [c[2] * c[0], c[1], c[0] * c[0] * c[1]])(sinAt(n, d)) : tanAt(d - 2 * n, 2 * d), val = rv(vn, vr, vd), int = Math.abs(val - Math.round(val)) < 1e-9, o = f === "sec" ? [2 * d - n, d] : f === "csc" ? (n < d ? [d - n, d] : [3 * d - n, d]) : [n + d, d], [lo, hi] = n / d < o[0] / o[1] ? [[n, d], o] : [o, [n, d]], M = int ? m : 0, b = { sec: "cos", csc: "sin", cot: "tan" }[f], bv = { sec: cosAt, csc: sinAt, cot: tanAt }[f](n, d), X = ([a, c]) => { const q = fmt.Q(a, c); return piFrac(q.n, q.d); };
    return { params: { f, k, M, rhs: k * val + M }, stem: `Consider the equation $${k1(k)}${TRIG[f]}x${M ? ` ${signed(M)}` : ""} = ${int ? num(k * val + M) : rq(k * vn, vr, vd)}$, for $0 \\le x \\le 2\\pi$.`, parts: [
      P("Find the smaller solution, as an exact value in radians.", 3, ans.exact((lo[0] / lo[1]) * Math.PI, X(lo)), ...(k > 1 || M ? [`$${TRIG[f]}x = ${rq(vn, vr, vd)}$`] : []), `Take the reciprocal: $${TRIG[b]}x = ${rq(...bv)}$`, `In the interval, this gives $x = ${X(lo)}$ and $x = ${X(hi)}$, so the smaller solution is $${X(lo)}$.`),
      P("Write down the larger solution, as an exact value in radians.", 1, ans.exact((hi[0] / hi[1]) * Math.PI, X(hi)), f === "sec" ? "The cosine is the same at $x$ and at $2\\pi - x$." : f === "csc" ? "The sine is the same at $x$ and at $\\pi - x$, and it repeats every $2\\pi$." : "The tangent repeats every $\\pi$.", `The larger solution is $${X(hi)}$.`),
    ] };
  });
  G("t3-vary-equation-with-arcsin", "input-from-inverse-value", 2, "3.9", "inverse-trig-values inverse-trig-graphs", "Solve an equation that contains arcsin or arccos", ({ rng }) => {
    const { s, a, b, c, n, d } = until(() => { const s = rng.bool(), a = rng.int(2, 6), b = rng.int(2, 5), [n0, d] = s ? rng.pick([[1, 6], [1, 4], [1, 3], [1, 2]]) : rng.pick(NICE), n = s ? n0 * rng.sign() : n0, v = (s ? sinAt : cosAt)(n, d), c = v[1] === 1 ? rng.int(-3, 3) : 0; return { s, a, b, c, n, d }; });
    const v = (s ? sinAt : cosAt)(n, d), F = s ? "\\arcsin" : "\\arccos", t = fmt.Q(a * n, d), x = v[1] === 1 ? [v[0] - c * v[2], 1, v[2] * b] : [v[0], v[1], v[2] * b], u = c ? lin(b, c) : `${b}x`;
    return { params: { s, a, b, c, t: t.n / t.d }, stem: `Let $f(x) = ${a}${F}(${u})$.`, parts: [
      P(`Find the exact solution of $f(x) = ${piFrac(t.n, t.d)}$.`, 3, ans.exact(rv(...x), rq(...x)), `$${F}(${u}) = ${piFrac(n, d)}$`, `$${u} = ${s ? "\\sin" : "\\cos"}\\left(${piFrac(n, d)}\\right) = ${rq(...v)}$`, `$x = ${rq(...x)}$`),
      P("Write down the greatest value of $k$ for which $f(x) = k$ has a solution.", 1, ans.exact((s ? a / 2 : a) * Math.PI, s ? piFrac(fmt.Q(a, 2).n, fmt.Q(a, 2).d) : piFrac(a, 1)), `The greatest value of $${F}$ is $${s ? "\\dfrac{\\pi}{2}" : "\\pi"}$, so the greatest value of $f$ is $${s ? piFrac(fmt.Q(a, 2).n, fmt.Q(a, 2).d) : piFrac(a, 1)}$.`),
    ] };
  });
  G("t3-vary-gap-in-the-secant-graph", "asymptote-and-missing-values", 2, "3.9", "reciprocal-ratios", "Find an asymptote and the missing values of a secant or cosecant graph", ({ rng }) => {
    const f = rng.pick(["sec", "csc"]), a = rng.int(2, 9), b = rng.int(2, 6), d = rng.pick(NZ(-9, 9)), q = f === "sec" ? fmt.Q(1, 2 * b) : fmt.Q(1, b), B = f === "sec" ? "\\cos" : "\\sin";
    return { params: { f, a, b, d }, stem: `Let $f(x) = ${a}${TRIG[f]}(${b}x) ${signed(d)}$.`, parts: [
      P(`Find the smallest positive value of $x$ at which the graph of $f$ has a vertical asymptote. Give an exact answer in radians.`, 2, ans.exact((q.n / q.d) * Math.PI, piFrac(q.n, q.d)), `The function is not defined where $${B}(${b}x) = 0$.`, `The first positive solution has $${b}x = ${f === "sec" ? "\\dfrac{\\pi}{2}" : "\\pi"}$, so $x = ${piFrac(q.n, q.d)}$.`),
      P("Find the number of integers that are not values of $f(x)$.", 2, ans.int(2 * a - 1), `$${TRIG[f]}(${b}x) \\le -1$ or $${TRIG[f]}(${b}x) \\ge 1$, so $f(x) \\le ${num(d - a)}$ or $f(x) \\ge ${num(d + a)}$.`, `The integers from $${num(d - a + 1)}$ to $${num(d + a - 1)}$ are not values of $f(x)$. There are $${2 * a - 1}$.`),
    ] };
  });
  G("t3-vary-tan-of-arccos", "show-then-solve", 3, "3.9", "express-with-inverse-trig inverse-trig-values reciprocal-ratios", "Write tan(arccos x) without trigonometry and use it", ({ rng }) => {
    const { p, q, r, k, neg } = until(() => { const r = rng.int(1, 12), k = rng.int(2, 9), m = rng.pick([1, 1, 2, 3]); return gcd(k, m) === 1 && k !== m && { p: k, q: m, r, k: k / m, neg: rng.bool() }; }), H = p * p + q * q, S = neg ? -1 : 1, x = [S * q, H, H];
    return { params: { p, q, S }, stem: "Let $f(x) = \\tan(\\arccos x)$, for $-1 \\le x \\le 1$ and $x \\ne 0$.", parts: [
      P("Show that $f(x) = \\dfrac{\\sqrt{1 - x^{2}}}{x}$.", 3, ans.self("$\\cos\\theta = x$ and $\\sin\\theta = \\sqrt{1 - x^{2}}$, where $\\theta = \\arccos x$"), "Let $\\theta = \\arccos x$, so $\\cos\\theta = x$ and $0 \\le \\theta \\le \\pi$.", "$\\sin^{2}\\theta = 1 - x^{2}$, and $\\sin\\theta \\ge 0$ for these angles, so $\\sin\\theta = \\sqrt{1 - x^{2}}$.", "$\\tan\\theta = \\dfrac{\\sin\\theta}{\\cos\\theta} = \\dfrac{\\sqrt{1 - x^{2}}}{x}$"),
      P(`Hence find the exact solution of $f(x) = ${frac(S * p, q)}$.`, 3, ans.exact(rv(...x), rq(...x)), `Square both sides: $\\dfrac{1 - x^{2}}{x^{2}} = ${frac(p * p, q * q)}$`, `$x^{2} = ${frac(q * q, H)}$`, `$f(x)$ and $x$ have the same sign, so $x$ is ${neg ? "negative" : "positive"}: $x = ${rq(...x)}$`),
    ] };
  });
  G("t3-vary-turning-light-on-wall", "distances-and-angle", 4, "3.9", "reciprocal-ratios solve-reciprocal-equation", "Model a turning light with sec and tan", ({ rng }) => {
    const { d, u, R, r1, t2, w } = until(() => { const d = rng.int(12, 60), u = rng.int(20, 110) / 100, R = rng.int(Math.ceil(d * 1.2), d * 3), r1 = d / Math.cos(u), t2 = Math.acos(d / R), w = Math.sqrt(R * R - d * d) - d * Math.tan(u); return Math.abs(t2 - u) > 0.15 && [r1, t2, w].every(safe) && { d, u, R, r1, t2, w }; });
    return { params: { d, u, R }, stem: `A lamp is $${d}$ metres from a long straight wall. It turns and lights one point of the wall at a time. When the beam makes an angle of $\\theta$ radians with the shortest line from the lamp to the wall, the distance from the lamp to the lit point is $r = ${d}\\sec\\theta$ metres, where $0 \\le \\theta < \\dfrac{\\pi}{2}$.`, parts: [
      P(`Find $r$ when $\\theta = ${num(u)}$. Give your answer to three significant figures.`, 2, ans.sf(r1), `$r = \\dfrac{${d}}{\\cos ${num(u)}}$`, `$r = ${sf(r1)}$ metres`),
      P(`Find $\\theta$ when $r = ${R}$. Give your answer in radians to three significant figures.`, 2, ans.sf(t2), `$\\sec\\theta = ${frac(R, d)}$, so $\\cos\\theta = ${frac(d, R)}$.`, `$\\theta = \\arccos\\left(${frac(d, R)}\\right) = ${sf(t2)}$`),
      P("Find the distance between the lit points on the wall in these two positions, which are on the same side of the shortest line. Give your answer in metres to three significant figures.", 2, ans.sf(Math.abs(w)), `The lit point is $${d}\\tan\\theta$ metres along the wall from the nearest point.`, `The two distances are $${sf(d * Math.tan(u), 5)}$ and $\\sqrt{${R}^{2} - ${d}^{2}} = ${sf(Math.sqrt(R * R - d * d), 5)}$.`, `The difference is $${sf(Math.abs(w))}$ metres.`),
    ] };
  }, { rep: "words" });

  // ======== 3.10 ========
  G("t3-vary-tan-of-a-sum", "tan-of-combined-angle", 1, "3.10", "compound-angle", "Find tan(A + B) or tan(A - B) from two tangents", ({ rng }) => {
    const { a, b, s } = until(() => { const a = rng.pick([[1, 2], [1, 3], [2, 1], [3, 1], [3, 2], [2, 3], [4, 1], [1, 4], [3, 4], [5, 1]]), b = rng.pick([[1, 2], [1, 3], [2, 1], [3, 1], [5, 2], [1, 5], [4, 3], [1, 4]]), s = rng.sign(); return a[1] * b[1] - s * a[0] * b[0] && a[0] * b[1] !== b[0] * a[1] && { a, b, s }; }), N = a[0] * b[1] + s * b[0] * a[1], M = a[1] * b[1] - s * a[0] * b[0], q = a[1] * b[1];
    return { params: { a, b, s }, stem: `It is given that $\\tan A = ${frac(...a)}$ and $\\tan B = ${frac(...b)}$.`, parts: [
      P(`Find the exact value of $\\tan(A ${s > 0 ? "+" : "-"} B)$.`, 2, ans.frac(N, M), `$\\tan(A ${s > 0 ? "+" : "-"} B) = \\dfrac{\\tan A ${s > 0 ? "+" : "-"} \\tan B}{1 ${s > 0 ? "-" : "+"} \\tan A\\tan B}$`, `The numerator is $${frac(N, q)}$ and the denominator is $${frac(M, q)}$.`, `The value is $${frac(N, M)}$.`),
    ] };
  });
  G("t3-vary-expand-shifted-wave", "coefficients-after-expansion", 1, "3.10", "compound-angle", "Write a shifted sine or cosine in terms of sin x and cos x", ({ rng }) => {
    const f = rng.pick(["sin", "cos"]), k = 2 * rng.int(1, 6), [n, d] = rng.pick([[1, 6], [1, 4], [1, 3], [2, 3], [3, 4], [5, 6]]), s = rng.sign(), S = sinAt(n, d), C = cosAt(n, d), p = f === "sin" ? [k * C[0], C[1], C[2]] : [-s * k * S[0], S[1], S[2]], q = f === "sin" ? [s * k * S[0], S[1], S[2]] : [k * C[0], C[1], C[2]], A = piFrac(n, d);
    return { params: { f, k, a: (s * n) / d }, stem: `The expression $${k}\\${f}\\left(x ${s > 0 ? "+" : "-"} ${A}\\right)$ can be written as $p\\sin x + q\\cos x$, where $p$ and $q$ are constants.`, parts: [
      P("Find the exact value of $p$.", 1, ans.exact(rv(...p), rq(...p)), f === "sin" ? `$\\sin(x ${s > 0 ? "+" : "-"} \\alpha) = \\sin x\\cos\\alpha ${s > 0 ? "+" : "-"} \\cos x\\sin\\alpha$` : `$\\cos(x ${s > 0 ? "+" : "-"} \\alpha) = \\cos x\\cos\\alpha ${s > 0 ? "-" : "+"} \\sin x\\sin\\alpha$`, `$p = ${f === "sin" ? k : num(-s * k)}\\${f === "sin" ? "cos" : "sin"} ${A} = ${rq(...p)}$`),
      P("Find the exact value of $q$.", 1, ans.exact(rv(...q), rq(...q)), `$q = ${f === "sin" ? num(s * k) : k}\\${f === "sin" ? "sin" : "cos"} ${A} = ${rq(...q)}$`),
    ] };
  });
  G("t3-vary-tan-not-defined", "tan-of-second-angle", 1, "3.10", "compound-angle", "Use the case where tan(A + B) is not defined", ({ rng }) => {
    const { a, b } = until(() => { const a = rng.int(1, 12), b = rng.int(1, 12); return gcd(a, b) === 1 && a !== b && { a, b }; }), s = rng.sign();
    return { params: { a, b, s }, stem: `The value of $\\tan(A ${s > 0 ? "+" : "-"} B)$ is not defined, although $\\tan A$ and $\\tan B$ are. It is given that $\\tan A = ${frac(a, b)}$.`, parts: [
      P("Find the exact value of $\\tan B$.", 2, ans.frac(s * b, a), `The denominator of the formula for $\\tan(A ${s > 0 ? "+" : "-"} B)$ must be zero: $1 ${s > 0 ? "-" : "+"} \\tan A\\tan B = 0$`, `$${frac(a, b)}\\tan B = ${s}$, so $\\tan B = ${frac(s * b, a)}$.`),
    ] };
  });
  G("t3-vary-choose-the-expansion", "choose-expansion", 1, "3.10", "compound-angle", "Choose the correct expansion of a compound angle", ({ rng }) => {
    const f = rng.pick(["sin", "cos"]), s = rng.sign(), [u, v] = rng.pick([["2x", "y"], ["x", "3y"], ["3x", "2x"], ["\\theta", "\\dfrac{\\pi}{5}"], ["x", "\\dfrac{\\pi}{7}"], ["2\\theta", "\\alpha"], ["5\\theta", "\\theta"], ["x", "2y"], ["4x", "3x"], ["\\alpha", "2\\beta"]]), T = ([g, h, t]) => (g === h ? `$\\${g} ${u}\\${h} ${v} ${t > 0 ? "+" : "-"} \\${g === "sin" ? "cos" : "sin"} ${u}\\${h === "sin" ? "cos" : "sin"} ${v}$` : `$\\${g} ${u}\\${h} ${v} ${t > 0 ? "+" : "-"} \\${h} ${u}\\${g} ${v}$`), all = [["sin", "cos", 1], ["sin", "cos", -1], ["cos", "cos", 1], ["cos", "cos", -1]], r = f === "sin" ? all[s > 0 ? 0 : 1] : all[s > 0 ? 3 : 2];
    return { params: { f, s, u, v }, stem: `Consider $\\${f}\\left(${u} ${s > 0 ? "+" : "-"} ${v}\\right)$.`, parts: [
      P("Which expression is equal to it for all values of the variables?", 1, ans.choice(rng, O(r, T(r)), all.filter((x) => x !== r).map((x) => O(x, T(x), (x[0] !== x[1]) === (f === "sin") ? "The sign in the middle is wrong." : `This is an expansion of a ${f === "sin" ? "cosine" : "sine"}.`))), f === "sin" ? "The expansion of a sine mixes sine and cosine in each product, and keeps the sign." : "The expansion of a cosine has a product of cosines and a product of sines, and changes the sign.", `It is ${T(r)}.`),
    ] };
  });
  G("t3-vary-second-tangent-from-sum", "tan-from-sum", 2, "3.10", "compound-angle", "Find tan B when tan A and tan(A + B) are known", ({ rng }) => {
    const { q, b, p } = until(() => { const q = rng.int(2, 6), b = fmt.Q(rng.int(1, 5), rng.int(1, 5)); if (b.d === q * b.n) return null; const p = fmt.Q(q * b.d + b.n, b.d - q * b.n); return p.d < 12 && Math.abs(p.n) < 30 && { q, b, p }; }), c = [p.d + q * p.n, p.n - q * p.d];
    return { params: { q, p: p.n / p.d }, stem: `It is given that $\\tan A = ${q}$ and $\\tan(A + B) = ${frac(p.n, p.d)}$. Let $t = \\tan B$.`, parts: [
      P("Find the exact value of $t$.", 4, ans.frac(b.n, b.d), `$\\dfrac{${q} + t}{1 - ${q}t} = ${frac(p.n, p.d)}$`, `$${p.d === 1 ? "" : p.d}${p.d === 1 ? `${q} + t` : `(${q} + t)`} = ${num(p.n)}(1 - ${q}t)$`, `$${lin(p.d, p.d * q, "t")} = ${lin(-q * p.n, p.n, "t")}$`, `$${coef(c[0], "t")} = ${num(c[1])}$, so $t = ${frac(b.n, b.d)}$.`),
    ] };
  });
  G("t3-vary-angle-between-gradients", "tan-of-angle-between-lines", 2, "3.10", "compound-angle", "Find the angle between two lines from their gradients", ({ rng }) => {
    const { m, n, c, k } = until(() => { const [n, m] = rng.sample([1, 2, 3, 4, 5, 6, 7], 2).sort((x, y) => x - y); return { m, n, c: rng.pick(NZ(-6, 6)), k: rng.pick(NZ(-6, 6)) }; }), N = m - n, M = 1 + m * n;
    return { params: { m, n }, stem: `The lines $y = ${lin(m, c)}$ and $y = ${lin(n, k)}$ make angles $\\alpha$ and $\\beta$ with the positive $x$-axis, where $0 < \\beta < \\alpha < \\dfrac{\\pi}{2}$.`, parts: [
      P("Write down the value of $\\tan\\alpha$.", 1, ans.int(m), `The tangent of the angle is the gradient. The steeper line has the larger angle, so $\\tan\\alpha = ${m}$.`),
      P("Find the exact value of $\\tan\\theta$, where $\\theta$ is the acute angle between the lines.", 3, ans.frac(N, M), `$\\theta = \\alpha - \\beta$ and $\\tan\\beta = ${n}$`, `$\\tan\\theta = \\dfrac{${m} - ${n}}{1 + ${m} \\times ${n}} = ${frac(N, M)}$`),
    ] };
  });
  G("t3-vary-undo-the-double-angle", "tan-of-half-the-angle", 2, "3.10", "tan-double-angle", "Go back from tan of a double angle to tan of the angle", ({ rng }) => {
    const { p, q } = until(() => { const q = rng.int(2, 9), p = rng.int(1, q - 1); return gcd(p, q) === 1 && { p, q }; }), T = fmt.Q(2 * p * q, q * q - p * p), z = T.n % 2 ? 1 : 2, a = T.n / z, b = (2 * T.d) / z;
    return { params: { T: T.n / T.d }, stem: `It is given that $\\tan 2\\theta = ${frac(T.n, T.d)}$.`, parts: [
      P("Find the exact value of $\\tan\\theta$ when $0 < \\theta < \\dfrac{\\pi}{4}$.", 3, ans.frac(p, q), `Let $t = \\tan\\theta$. Then $\\dfrac{2t}{1 - t^{2}} = ${frac(T.n, T.d)}$.`, `$${poly([a, b, -a], "t")} = 0$`, `$t = ${frac(p, q)}$ or $t = ${frac(-q, p)}$. For these angles $t$ is positive, so $\\tan\\theta = ${frac(p, q)}$.`),
      P("Write down the exact value of $\\tan\\theta$ when $\\dfrac{\\pi}{2} < \\theta < \\pi$.", 1, ans.frac(-q, p), `The tangent is negative here, so it is the other solution, $${frac(-q, p)}$.`),
    ] };
  });
  G("t3-vary-third-angle-of-triangle", "cosine-of-third-angle", 2, ["3.10", "3.11"], "compound-angle exact-value AHL3.11.symmetry-relations", "Find the cosine of the third angle of a triangle", ({ rng }) => {
    const { A, B } = until(() => { const [x, y] = rng.sample(TRIPLES, 2), A = rng.bool() ? [x[0], x[1], x[2]] : [x[1], x[0], x[2]], B = rng.bool() ? [y[0], y[1], y[2]] : [y[1], y[0], y[2]]; return { A, B }; }), N = A[0] * B[0] - A[1] * B[1], M = A[2] * B[2], s = Math.sign(N);
    return { params: { A, B }, stem: `In triangle $\\mathrm{ABC}$ the angles $A$ and $B$ are acute, with $\\sin A = ${frac(A[0], A[2])}$ and $\\sin B = ${frac(B[0], B[2])}$.`, parts: [
      P("Find the exact value of $\\cos C$.", 3, ans.frac(N, M), `$\\cos A = ${frac(A[1], A[2])}$ and $\\cos B = ${frac(B[1], B[2])}$, because both angles are acute.`, "$C = \\pi - (A + B)$, so $\\cos C = -\\cos(A + B) = \\sin A\\sin B - \\cos A\\cos B$.", `$\\cos C = ${frac(A[0] * B[0], M)} - ${frac(A[1] * B[1], M)} = ${frac(N, M)}$`),
      P("What type of angle is $C$?", 1, ans.choice(rng, O(s, s > 0 ? "acute" : "obtuse"), [O(-s, s > 0 ? "obtuse" : "acute", "Look at the sign of $\\cos C$."), O(0, "a right angle", "This needs $\\cos C = 0$.")]), `$\\cos C$ is ${s > 0 ? "positive" : "negative"}, so $C$ is ${s > 0 ? "acute" : "obtuse"}.`),
    ] };
  });
  G("t3-vary-two-arctangents", "exact-sum-of-angles", 3, ["3.10", "3.9"], "compound-angle tan-double-angle AHL3.9.inverse-trig-values", "Add two inverse tangents to get an exact angle", ({ rng }) => {
    const big = rng.bool(), { a, b, c, d } = until(() => { const x = rng.int(2, 9), y = rng.int(1, x - 1), q = big ? fmt.Q(x + y, x - y) : fmt.Q(x - y, x + y); return gcd(x, y) === 1 && (big ? { a: x, b: y, c: q.n, d: q.d } : { a: y, b: x, c: q.n, d: q.d }); }), sg = big ? -1 : 1, N = big ? fmt.Q(a - b, a + b) : fmt.Q(a + b, b - a), an = big ? "\\dfrac{3\\pi}{4}" : "\\dfrac{\\pi}{4}";
    return { params: { a, b, c, d }, stem: `Let $\\alpha = \\arctan\\left(${frac(a, b)}\\right)$ and $\\beta = \\arctan\\left(${frac(c, d)}\\right)$.`, parts: [
      P("Find the value of $\\tan(\\alpha + \\beta)$.", 2, ans.int(sg), "$\\tan(\\alpha + \\beta) = \\dfrac{\\tan\\alpha + \\tan\\beta}{1 - \\tan\\alpha\\tan\\beta}$", `The numerator is $${frac(a, b)} + ${frac(c, d)} = ${frac(a * d + b * c, b * d)}$.`, `The denominator is $1 - ${frac(a, b)} \\times ${frac(c, d)} = ${frac(b * d - a * c, b * d)}$.`, `The value is $${sg}$.`),
      P("Hence find the exact value of $\\alpha + \\beta$, in radians.", 2, ans.exact(((big ? 3 : 1) * Math.PI) / 4, an), big ? "Both tangents are greater than $1$, so $\\alpha$ and $\\beta$ are between $\\dfrac{\\pi}{4}$ and $\\dfrac{\\pi}{2}$, and their sum is between $\\dfrac{\\pi}{2}$ and $\\pi$." : "Both tangents are between $0$ and $1$, so $\\alpha$ and $\\beta$ are between $0$ and $\\dfrac{\\pi}{4}$, and their sum is between $0$ and $\\dfrac{\\pi}{2}$.", `The only such angle with this tangent is $${an}$.`),
      P("Find the exact value of $\\tan(2\\alpha + \\beta)$.", 2, ans.frac(N.n, N.d), `$2\\alpha + \\beta = \\alpha + (\\alpha + \\beta)$, and $\\tan(\\alpha + \\beta) = ${sg}$.`, `The compound angle formula gives $\\left(${frac(a, b)} ${signed(sg)}\\right) \\div \\left(1 ${big ? "+" : "-"} ${frac(a, b)}\\right) = ${frac(a + sg * b, b)} \\div ${frac(b - sg * a, b)} = ${frac(N.n, N.d)}$.`),
    ] };
  });
  const shiftCases = [];
  G("t3-vary-tangent-shift-equation", "constant-then-tangents", 3, "3.10", "compound-angle solve-equation", "Solve an equation that links tan of an angle and of a shifted angle", ({ rng }) => {
    if (!shiftCases.length) for (let q1 = 2; q1 <= 12; q1++) for (let p1 = 1; p1 < q1; p1++) for (let q2 = 2; q2 <= 12; q2++) for (let p2 = 1; p2 < q2; p2++) {
      if (gcd(p1, q1) > 1 || gcd(p2, q2) > 1 || p1 * q2 >= p2 * q1 || (q1 * q2) % (p1 * p2)) continue;
      const k = (q1 * q2) / (p1 * p2), c = fmt.Q(p1 * q2 + p2 * q1, p1 * p2), p = fmt.Q((k - 1) * c.d, c.n); if (k < 61 && p.n < 36 && p.d < 16) shiftCases.push({ s: [p1, q1], g: [p2, q2], k, c, p });
    }
    const { s, g, k, c, p } = rng.pick(shiftCases), T = frac(p.n, p.d), f = ([a, b]) => `(${lin(b, -a, "t")})`, d = s[0] * g[0];
    return { params: { k, p: p.n / p.d }, stem: `The acute angle $\\alpha$ satisfies $\\tan\\alpha = ${T}$. The acute angle $\\theta$ satisfies $\\tan(\\theta + \\alpha) = ${k}\\tan\\theta$. Let $t = \\tan\\theta$.`, parts: [
      P(`The equation can be written as $${k}t^{2} - ct + 1 = 0$. Find the value of $c$.`, 3, ans.frac(c.n, c.d), `Use the compound angle identity for $\\tan(\\theta + \\alpha)$ and multiply by its denominator: $t + ${T} = ${k}t\\left(1 - ${p.n === p.d ? "" : T}t\\right)$`, `$t + ${T} = ${k}t - ${coef(1, frac(k * p.n, p.d))}t^{2}$, so $${frac(k * p.n, p.d)}t^{2} - ${k - 1}t + ${T} = 0$`, `${p.n === p.d ? "Compare the coefficients of $t$" : `Divide by $${T}$`}: $c = ${k - 1}${p.n === p.d ? "" : ` \\div ${T} = ${frac(c.n, c.d)}`}$`),
      P("Find the smaller possible value of $\\tan\\theta$.", 2, ans.frac(...s), `${d === 1 ? "Factorise" : `Multiply by $${d}$ and factorise`}: $${f(s)}${f(g)} = 0$`, `$t = ${frac(...s)}$ or $t = ${frac(...g)}$. The smaller value is $${frac(...s)}$.`),
      P("For the larger value of $\\tan\\theta$, find the exact value of $\\tan 2\\theta$.", 2, ans.frac(2 * g[0] * g[1], g[1] ** 2 - g[0] ** 2), `$t = ${frac(...g)}$, so $\\tan 2\\theta = \\dfrac{2t}{1 - t^{2}} = ${frac(2 * g[0], g[1])} \\div ${frac(g[1] ** 2 - g[0] ** 2, g[1] ** 2)}$.`, `$\\tan 2\\theta = ${frac(2 * g[0] * g[1], g[1] ** 2 - g[0] ** 2)}$`),
    ] };
  });
  G("t3-vary-best-view-of-a-statue", "viewing-angle-model", 4, "3.10", "compound-angle", "Model the angle that an object fills in your view", ({ rng }) => {
    const { p, s, d, a, b, best } = until(() => { const p = rng.int(10, 40) / 10, s = rng.int(15, 60) / 10, d = rng.int(2, 15), h = Math.round(10 * (p + s)) / 10, a = Math.atan(h / d) - Math.atan(p / d), x = Math.sqrt(p * h), best = Math.atan(h / x) - Math.atan(p / x); return s % 1 && p % 1 && [a, best, x].every(safe) && Math.abs(x - d) > 1 && { p, s, d, a, b: p * h, best }; }), h = Math.round(10 * (p + s)) / 10;
    return { params: { p, s, d }, stem: `A statue is $${num(s)}$ metres tall. It stands on a wall, and its feet are $${num(p)}$ metres above the eye level of a visitor. The visitor stands $x$ metres from the wall. The statue fills an angle of $\\theta$ radians in the visitor's view, so that $\\theta = \\arctan\\left(\\dfrac{${num(h)}}{x}\\right) - \\arctan\\left(\\dfrac{${num(p)}}{x}\\right)$.`, parts: [
      P(`Find $\\theta$ when $x = ${d}$. Give your answer to three significant figures.`, 1, ans.sf(a), `$\\theta = \\arctan\\left(\\dfrac{${num(h)}}{${d}}\\right) - \\arctan\\left(\\dfrac{${num(p)}}{${d}}\\right) = ${sf(a)}$`),
      P(`It is given that $\\tan\\theta = \\dfrac{${num(s)}x}{x^{2} + c}$, where $c$ is a constant. Use a compound angle identity to find the value of $c$.`, 3, ans.dec(Math.round(p * h * 100) / 100), `$\\tan(A - B) = \\dfrac{\\tan A - \\tan B}{1 + \\tan A\\tan B}$ with $\\tan A = \\dfrac{${num(h)}}{x}$ and $\\tan B = \\dfrac{${num(p)}}{x}$`, `The numerator is $\\dfrac{${num(s)}}{x}$ and the denominator is $1 + \\dfrac{${num(h)} \\times ${num(p)}}{x^{2}}$. Multiply both by $x^{2}$: $\\tan\\theta = \\dfrac{${num(s)}x}{x^{2} + ${num(h)} \\times ${num(p)}}$`, `$c = ${num(p * h)}$`),
      P("Find the greatest possible value of $\\theta$. Give your answer to three significant figures.", 2, ans.sf(best), "Draw the graph of $\\theta$ against $x$ on a GDC, for $x > 0$, and find its maximum.", `The maximum is at $x = ${sf(Math.sqrt(p * h))}$ and the greatest angle is $\\theta = ${sf(best)}$ radians.`),
    ] };
  }, { rep: "words" });

  // ======== 3.11 ========
  G("t3-vary-reflected-point-on-circle", "choose-related-angle", 1, "3.11", "symmetry-relations", "Match a point on the unit circle with a related angle", ({ rng }) => {
    const m = rng.pick(TRIPLES), [c, s] = rng.shuffle([m[0], m[1]]).map((v) => [v, m[2]]), all = [["\\pi - \\theta", -1, 1], ["\\pi + \\theta", -1, -1], ["2\\pi - \\theta", 1, -1]], r = rng.pick(all), F = (v, g) => frac(g * v[0], v[1]), T = (x) => `$${x}$`;
    return { params: { c: c[0] / c[1], s: s[0] / s[1], r }, stem: `The point on the unit circle at the angle $\\theta$ has coordinates $\\left(${F(c, 1)},\\, ${F(s, 1)}\\right)$, where $0 < \\theta < \\dfrac{\\pi}{2}$.`, parts: [
      P(`Which angle gives the point $\\left(${F(c, r[1])},\\, ${F(s, r[2])}\\right)$?`, 1, ans.choice(rng, O(all.indexOf(r), T(r[0])), [...all.filter((x) => x !== r).map((x) => O(all.indexOf(x), T(x[0]), "Check the sign of each coordinate for this angle.")), O(3, "$\\dfrac{\\pi}{2} - \\theta$", "This angle exchanges the two coordinates.")]), `The coordinates are $(\\cos,\\, \\sin)$. Here the cosine ${r[1] < 0 ? "changes sign" : "is unchanged"} and the sine ${r[2] < 0 ? "changes sign" : "is unchanged"}.`, `This is the point at the angle $${r[0]}$.`),
    ] };
  });
  G("t3-vary-tangent-of-related-angles", "two-related-tangents", 1, "3.11", "symmetry-relations related-values", "Use the symmetries of tan", ({ rng }) => {
    const [n, d] = until(() => { const n = rng.int(1, 9), d = rng.int(2, 9); return gcd(n, d) === 1 && [n, d]; }), all = [["\\pi - \\theta", -1, 1, 1, "The angles $\\theta$ and $\\pi - \\theta$ have tangents of opposite sign."], ["-\\theta", -1, 0, 1, "The tangent is an odd function."], ["\\pi + \\theta", 1, 1, 0, "The tangent repeats every $\\pi$."], ["2\\pi - \\theta", -1, 2, 1, "The tangent repeats every $\\pi$ and is an odd function."], ["\\theta - \\pi", 1, -1, 0, "The tangent repeats every $\\pi$."]], two = until(() => { const t = rng.sample(all, 2); return t[0][1] !== t[1][1] && t; });
    return { params: { t: n / d, two: two.map((x) => [x[2], x[3]]) }, stem: `It is given that $\\tan\\theta = ${frac(n, d)}$.`, parts: two.map(([e, s, , , w]) => P(`Write down the value of $\\tan(${e})$.`, 1, ans.frac(s * n, d), w, `$\\tan(${e}) = ${s < 0 ? "-" : ""}\\tan\\theta = ${frac(s * n, d)}$`)) };
  });
  G("t3-vary-second-solution-by-symmetry", "other-decimal-solution", 1, "3.11", "symmetry-relations related-values", "Use symmetry to write down a second solution", ({ rng }) => {
    const { f, a } = until(() => { const f = rng.pick(["sin", "cos"]), a = rng.int(15, 300) / 100; return Math.abs(a - Math.PI / 2) > 0.2 && { f, a }; }), deg = rng.bool(), x = deg ? until(() => { const v = rng.int(8, 172); return v !== 90 && v; }) : a, b = f === "sin" ? (deg ? 180 - x : Math.PI - x) : deg ? 360 - x : 2 * Math.PI - x, H = f === "sin" ? (deg ? "180^{\\circ}" : "\\pi") : deg ? "360^{\\circ}" : "2\\pi", u = deg ? "^{\\circ}" : "", R = deg ? "0^{\\circ} \\le x \\le 360^{\\circ}" : "0 \\le x \\le 2\\pi";
    return { params: { f, x, deg }, stem: `One solution of the equation $\\${f} x = k$ is $x = ${num(x)}${u}$${deg ? "" : " radians"}, where $k$ is a constant.`, parts: [
      P(`Find the other solution with $${R}$.${deg ? " Give your answer in degrees." : " Give your answer in radians to three significant figures."}`, 2, deg ? ans.int(b) : ans.sf(b), f === "sin" ? `$\\sin(${H} - x) = \\sin x$` : `$\\cos(${H} - x) = \\cos x$`, `The other solution is $${H} - ${num(x)}${u} = ${deg ? `${b}${u}` : sf(b)}$.`),
    ] };
  }, { calc: true });
  G("t3-vary-sum-of-all-solutions", "count-and-sum-of-solutions", 2, "3.11", "symmetry-relations related-values", "Count the solutions of an equation and add them by symmetry", ({ rng }) => {
    const f = rng.pick(["sin", "cos"]), k = until(() => { const v = rng.int(-9, 9) / 10; return v && v; }), n = rng.int(2, 5), S = f === "sin" ? (k > 0 ? 1 : 3) : 2, tot = n * S + 2 * n * (n - 1), W = f === "sin" ? (k > 0 ? "\\pi" : "3\\pi") : "2\\pi";
    return { params: { f, k, n }, stem: `Consider the equation $\\${f} x = ${num(k)}$, for $0 \\le x \\le ${2 * n}\\pi$.`, parts: [
      P("Write down the number of solutions.", 1, ans.int(2 * n), `There are two solutions in each cycle of length $2\\pi$, and the interval has $${n}$ cycles. There are $${2 * n}$ solutions.`),
      P("Find the exact sum of all the solutions.", 3, ans.exact(tot * Math.PI, piFrac(tot, 1)), `The two solutions in the first cycle are symmetrical about $x = ${f === "cos" ? "\\pi" : k > 0 ? "\\dfrac{\\pi}{2}" : "\\dfrac{3\\pi}{2}"}$, so their sum is $${W}$.`, `In each later cycle both solutions grow by $2\\pi$, so the sum of the pair grows by $4\\pi$.`, `The total is $${[...Array(n)].map((_, i) => piFrac(S + 4 * i, 1)).join(" + ")} = ${piFrac(tot, 1)}$.`),
    ] };
  });
  G("t3-vary-collect-related-angles", "coefficients-after-simplifying", 2, "3.11", "simplify-expression symmetry-relations", "Simplify an expression with related angles", ({ rng }) => {
    const pool = [["sin", "\\pi - \\theta", 1, 0, [1, -1]], ["cos", "\\pi - \\theta", 0, -1, [1, -1]], ["sin", "\\pi + \\theta", -1, 0, [1, 1]], ["cos", "\\pi + \\theta", 0, -1, [1, 1]], ["sin", "-\\theta", -1, 0, [0, -1]], ["cos", "-\\theta", 0, 1, [0, -1]], ["sin", "2\\pi - \\theta", -1, 0, [2, -1]], ["cos", "2\\pi - \\theta", 0, 1, [2, -1]], ["sin", "\\dfrac{\\pi}{2} - \\theta", 0, 1, [0.5, -1]], ["cos", "\\dfrac{\\pi}{2} - \\theta", 1, 0, [0.5, -1]]];
    const { t, k, A, B } = until(() => { const t = rng.sample(pool, 4), k = t.map(() => rng.pick(NZ(-5, 6))), A = dot(k, t.map((x) => x[2])), B = dot(k, t.map((x) => x[3])); return k[0] > 0 && t.filter((x) => x[2]).length === 2 && A && B && { t, k, A, B }; }), L = (x) => `\\${x[0]}\\left(${x[1]}\\right)`;
    return { params: { t: t.map((x) => [x[0], x[4]]), k }, stem: `The expression $${t.map((x, i) => (i ? sb(k[i], L(x)) : `${k1(k[i])}${L(x)}`)).join(" ")}$ is equal to $a\\sin\\theta + b\\cos\\theta$ for all values of $\\theta$.`, parts: [
      P("Find the value of $a$.", 2, ans.int(A), ...t.filter((x) => x[2]).map((x) => `$${L(x)} = ${x[2] < 0 ? "-" : ""}\\sin\\theta$`), `$a = ${t.map((x, i) => [x, k[i]]).filter(([x]) => x[2]).map(([x, c], i) => (i ? signed(c * x[2]) : num(c * x[2]))).join(" ")} = ${num(A)}$`),
      P("Find the value of $b$.", 2, ans.int(B), ...t.filter((x) => x[3]).map((x) => `$${L(x)} = ${x[3] < 0 ? "-" : ""}\\cos\\theta$`), `$b = ${t.map((x, i) => [x, k[i]]).filter(([x]) => x[3]).map(([x, c], i) => (i ? signed(c * x[3]) : num(c * x[3]))).join(" ")} = ${num(B)}$`),
    ] };
  });
  G("t3-vary-cosines-cancel-in-pairs", "sum-by-pairing", 2, "3.11", "symmetry-relations simplify-expression", "Add many cosines by pairing symmetrical angles", ({ rng }) => {
    const n = rng.int(5, 15), m = rng.int(2, 7), p0 = rng.int(1, 9), j = rng.int(1, Math.floor((n - 1) / 2)), A = (k) => { const q = fmt.Q(k, n); return piFrac(q.n, q.d); };
    return { params: { n, m, j, p0 }, stem: "The angles in this question are in radians.", parts: [
      P(`Find the value of $${p0} + \\cos\\left(${A(j)}\\right) + \\cos\\left(${A(n - j)}\\right)$.`, 1, ans.int(p0), `The angles add to $\\pi$, and $\\cos(\\pi - x) = -\\cos x$, so the two cosines cancel. The value is $${p0}$.`),
      P(`Hence find the value of $\\displaystyle\\sum_{k=1}^{${n}} \\left(${m} + \\cos\\left(\\dfrac{k\\pi}{${n}}\\right)\\right)$.`, 3, ans.int(m * n - 1), `For $k = 1$ to $k = ${n - 1}$, the cosines cancel in pairs${n % 2 ? "" : `, and the middle one is $\\cos\\left(\\dfrac{\\pi}{2}\\right) = 0$`}.`, `The last term, $k = ${n}$, has $\\cos\\pi = -1$.`, `The sum is $${m} \\times ${n} - 1 = ${m * n - 1}$.`),
    ] };
  });
  G("t3-vary-opposite-angles-of-quadrilateral", "cosine-and-diagonal", 3, "3.11", "symmetry-relations related-values", "Use cos(pi - x) in a four-sided figure", ({ rng }) => {
    const { s, N, M, r } = until(() => { const s = [0, 0, 0, 0].map(() => rng.int(2, 9)), [a, b, c, d] = s, q = fmt.Q(a * a + d * d - b * b - c * c, 2 * (a * d + b * c)), r = fmt.Q((a * a + d * d) * q.d - 2 * a * d * q.n, q.d); return new Set(s).size > 2 && q.n && q.d < 12 && r.d === 1 && 2 * Math.max(...s) < a + b + c + d && { s, N: q.n, M: q.d, r: r.n }; }), [a, b, c, d] = s, R = fmt.sqrtParts(M * M - N * N);
    return { params: { s }, stem: `In the quadrilateral $\\mathrm{ABCD}$, $\\mathrm{AB} = ${a}$, $\\mathrm{BC} = ${b}$, $\\mathrm{CD} = ${c}$ and $\\mathrm{DA} = ${d}$ centimetres. The angle at $\\mathrm{A}$ is $\\theta$ and the angle at $\\mathrm{C}$ is $\\pi - \\theta$, in radians.`, parts: [
      P("By writing $\\mathrm{BD}^{2}$ in two ways, find the exact value of $\\cos\\theta$.", 4, ans.frac(N, M), `In triangle $\\mathrm{ABD}$: $\\mathrm{BD}^{2} = ${a * a + d * d} - ${2 * a * d}\\cos\\theta$`, `In triangle $\\mathrm{CBD}$: $\\mathrm{BD}^{2} = ${b * b + c * c} - ${2 * b * c}\\cos(\\pi - \\theta) = ${b * b + c * c} + ${2 * b * c}\\cos\\theta$`, `$${a * a + d * d} - ${2 * a * d}\\cos\\theta = ${b * b + c * c} + ${2 * b * c}\\cos\\theta$`, `$${2 * (a * d + b * c)}\\cos\\theta = ${num(a * a + d * d - b * b - c * c)}$, so $\\cos\\theta = ${frac(N, M)}$.`),
      P("Find the exact length of $\\mathrm{BD}$, in centimetres.", 1, ans.exact(Math.sqrt(r), rq(1, r, 1)), `$\\mathrm{BD}^{2} = ${a * a + d * d} - ${2 * a * d} \\times ${N < 0 ? `\\left(${frac(N, M)}\\right)` : frac(N, M)} = ${r}$, so $\\mathrm{BD} = ${rq(1, r, 1)}$.`),
      P("Find the exact value of $\\sin(\\pi - \\theta)$.", 2, ans.exact(Math.sqrt(M * M - N * N) / M, rq(1, M * M - N * N, M)), "$\\sin(\\pi - \\theta) = \\sin\\theta$, which is positive because $0 < \\theta < \\pi$.", `$\\sin\\theta = \\sqrt{1 - ${frac(N * N, M * M)}} = ${rq(1, M * M - N * N, M)}$`),
    ] };
  });
  G("t3-vary-same-temperature-twice", "second-time-and-duration", 4, "3.11", "symmetry-relations related-values", "Use the symmetry of a sine model to find a second time", ({ rng }) => {
    const { M, A, c, t, L, y, w, z } = until(() => { const M = rng.int(8, 24), A = rng.int(3, 11), c = rng.int(6, 10), t = c + rng.pick([0.5, 1, 1.5, 2, 2.5, 3.5, 4]), L = M + rng.int(-A + 1, A - 1), y = M + A * Math.sin((Math.PI * (t - c)) / 12), w = 12 - (24 / Math.PI) * Math.asin((L - M) / A), z = 2 * (c + 6) - t; return L !== M && w > 2 && w < 22 && safe(y) && safe(w) && { M, A, c, t, L, y, w, z }; });
    return { params: { M, A, c, t, L }, stem: `The temperature in a town, $T$ degrees Celsius, $t$ hours after midnight is modelled by $T = ${M} + ${A === 1 ? "" : A}\\sin\\left(\\dfrac{\\pi(t - ${c})}{12}\\right)$, for $0 \\le t \\le 24$.`, parts: [
      P(`Find the temperature when $t = ${num(t)}$. Give your answer in degrees Celsius to three significant figures.`, 1, ans.sf(y), `$T = ${M} + ${A}\\sin\\left(\\dfrac{${num(t - c)}\\pi}{12}\\right) = ${sf(y)}$`.replace("{1\\pi}", "{\\pi}")),
      P("Use the symmetry of the model to find the other value of $t$ on that day with the same temperature.", 2, ans.dec(z), `The sine has its maximum when $\\dfrac{\\pi(t - ${c})}{12} = \\dfrac{\\pi}{2}$, which is $t = ${c + 6}$.`, `The two times are the same distance from $${c + 6}$: $t = ${c + 6} + ${num(c + 6 - t)} = ${num(z)}$`),
      P(`Find the length of time, in hours, during a full cycle of $24$ hours for which the temperature is above $${L}$ degrees Celsius. Give your answer to three significant figures.`, 3, ans.sf(w), `$\\sin\\left(\\dfrac{\\pi(t - ${c})}{12}\\right) > ${frac(L - M, A)}$`, `Let $u = \\dfrac{\\pi(t - ${c})}{12}$. The boundary values are $u = \\arcsin\\left(${frac(L - M, A)}\\right) = ${sf(Math.asin((L - M) / A), 4)}$ and $u = \\pi - \\arcsin\\left(${frac(L - M, A)}\\right) = ${sf(Math.PI - Math.asin((L - M) / A), 4)}$.`, `The difference in $u$ is $${sf((w * Math.PI) / 12, 4)}$. Multiply by $\\dfrac{12}{\\pi}$ to get $${sf(w)}$ hours.`),
    ] };
  }, { rep: "words" });
})(typeof window !== "undefined" ? window : globalThis);
