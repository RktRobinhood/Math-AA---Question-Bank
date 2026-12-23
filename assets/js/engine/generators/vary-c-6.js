/* More ways of practising AA HL subtopics, part 6: vector products, planes and lines with planes.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-c-6.mjs, same ids. */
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

  const vadd = (a, b, k = 1) => a.map((x, i) => x + k * b[i]), scale = (k, a) => a.map((x) => k * x), rv3 = (rng, lo, hi, n = 3) => [...Array(n)].map(() => rng.int(lo, hi)), nzv = (rng, m, n = 3) => [...Array(n)].map(() => rng.pick(NZ(-m, m)));
  const prim = (v) => { const g = v.reduce((a, b) => gcd(a, Math.abs(b)), 0) || 1; return v.map((x) => x / g); }, isSq = (n) => Number.isInteger(Math.sqrt(n)), par = (a, b) => cross(a, b).every((x) => x === 0);
  const LN = (A, d, t = "t") => `${V("r")} = ${col(...A)} + ${t}${col(...d)}`, AB = (s) => `\\overrightarrow{\\mathrm{${s}}}`, md = (s) => `\\left|${s}\\right|`, rt = (n) => rq(1, n, 1);
  const QUAD = [[1, 2, 2], [2, 3, 6], [1, 4, 8], [4, 4, 7], [2, 6, 9], [2, 4, 4], [2, 5, 14], [6, 6, 7]], tidy = (s) => s.replace(/ {2,}/g, " ");
  const rb = (n) => (/^\d/.test(rt(n)) && /sqrt/.test(rt(n)) ? `\\left(${rt(n)}\\right)` : rt(n)), sq = (v) => v.map((x) => `${paren(x)}^{2}`).join(" + "), dots = (a, b) => a.map((x, i) => `${br(x)}${br(b[i])}`).join(" + ");

  const PLN = (n, d) => `${expr([[n[0], "x"], [n[1], "y"], [n[2], "z"]])} = ${num(d)}`;
  const nrm = (rng, m = 5) => until(() => { const n = nzv(rng, m); return prim(n).join() === n.join() && n[0] > 0 && n; });

  // ======== 3.16 ========
  const tanA = (n, d) => { const s = sinAt(n, d), c = cosAt(n, d); return [s[0] * c[2] * c[0], s[1] * c[1], s[2] * c[0] * c[0] * c[1]]; };
  G("t3-vary-rules-of-vector-product", "component-from-rules", 1, "3.16", "vector-product-algebra", "Use the rules of the vector product without computing it again", ({ rng }) => {
    const c = nzv(rng, 7), i = rng.int(0, 2), p = rng.int(2, 4), q = rng.pick([-3, -2, 2, 3]), X = ["first", "second", "third"][i], a = V("a"), b = V("b");
    const [e, f, w] = rng.pick([[`(${a} + ${b}) \\times ${b}`, 1, `$${b} \\times ${b} = \\boldsymbol{0}$, so the product is $${a} \\times ${b}$.`], [`(${a} - ${b}) \\times ${a}`, 1, `$${a} \\times ${a} = \\boldsymbol{0}$, so the product is $-${b} \\times ${a} = ${a} \\times ${b}$.`], [`${b} \\times (${a} + ${b})`, -1, `$${b} \\times ${b} = \\boldsymbol{0}$, so the product is $${b} \\times ${a} = -${a} \\times ${b}$.`], [`${a} \\times (${a} - ${b})`, -1, `$${a} \\times ${a} = \\boldsymbol{0}$, so the product is $-${a} \\times ${b}$.`]]);
    return { params: { c, i, p, q, e: e.replace(/\\boldsymbol\{(.)\}/g, "$1").replace("\\times", "*") }, stem: `It is given that $${a} \\times ${b} = ${col(...c)}$.`, parts: [
      P(`Find the ${X} component of $(${p}${b}) \\times (${num(q)}${a})$.`, 1, ans.int(-p * q * c[i]), `$(${p}${b}) \\times (${num(q)}${a}) = ${num(p * q)}(${b} \\times ${a}) = ${num(-p * q)}(${a} \\times ${b})$`, `The ${X} component is $${num(-p * q)} \\times ${paren(c[i])} = ${num(-p * q * c[i])}$.`),
      P(`Find the ${X} component of $${e}$.`, 1, ans.int(f * c[i]), w, `The ${X} component is $${num(f * c[i])}$.`),
    ] };
  });
  G("t3-vary-angle-from-both-products", "exact-angle", 1, "3.16", "vector-product-algebra AHL3.13.scalar-product-algebra", "Find an angle from the scalar product and the length of the vector product", ({ rng }) => {
    const [n, d] = rng.pick([[1, 6], [1, 4], [1, 3], [2, 3], [3, 4], [5, 6]]), k = rng.int(1, 12), T = tanA(n, d), s = [k * Math.abs(T[0]), T[1], T[2]], C = n * 2 > d ? -k : k;
    return { params: { C, S: rv(...s) }, stem: `The vectors $${V("a")}$ and $${V("b")}$ satisfy $${V("a")} \\cdot ${V("b")} = ${num(C)}$ and $${md(`${V("a")} \\times ${V("b")}`)} = ${rq(...s)}$. The angle between them is $\\theta$.`, parts: [
      P("Find the exact value of $\\theta$, in radians.", 2, ans.exact((n / d) * Math.PI, piFrac(n, d)), `$${md(V("a"))}${md(V("b"))}\\sin\\theta = ${rq(...s)}$ and $${md(V("a"))}${md(V("b"))}\\cos\\theta = ${num(C)}$`, `Divide: $\\tan\\theta = ${rq(...T)}$`, `$0 \\le \\theta \\le \\pi$, so $\\theta = ${piFrac(n, d)}$.`),
    ] };
  });
  G("t3-vary-possible-vector-product", "choose-by-perpendicular-test", 1, "3.16", "vector-product perpendicular-vector", "Recognise a vector product by testing that it is perpendicular", ({ rng }) => {
    const { a, b, c, w } = until(() => { const a = nzv(rng, 4), b = nzv(rng, 4), c = cross(a, b), w = [[c[0], -c[1], c[2]], vadd(a, b), [a[0] * b[0], a[1] * b[1], a[2] * b[2]]]; return c.every(Boolean) && w.every((x) => dot(x, a) || dot(x, b)) && new Set([c, ...w].map(String)).size === 4 && { a, b, c, w }; }), W = ["The sign of the middle component is wrong.", "This is the sum of the two vectors.", "A vector product is not found by multiplying matching components."];
    return { params: { a, b }, stem: `Let $${V("a")} = ${col(...a)}$ and $${V("b")} = ${col(...b)}$.`, parts: [
      P(`Which vector is $${V("a")} \\times ${V("b")}$?`, 2, ans.choice(rng, O(c, `$${col(...c)}$`), w.map((x, i) => O(x, `$${col(...x)}$`, W[i]))), "The vector product is perpendicular to both vectors, so both scalar products must be $0$.", `$${dots(a, c)} = 0$`, `$${dots(b, c)} = 0$`),
    ] };
  });
  G("t3-vary-lengths-dot-and-cross", "cross-length-and-area", 2, "3.16", "vector-product-algebra area-triangle-parallelogram", "Link the two products of a pair of vectors", ({ rng }) => {
    const { p, q, d, n } = until(() => { const p = rng.int(3, 9), q = rng.int(3, 9), d = rng.pick(NZ(-p * q + 3, p * q - 3)), n = p * p * q * q - d * d; return fmt.sqrtParts(n).in < 100 && { p, q, d, n }; }), a = V("a"), b = V("b"), k = rng.int(2, 4);
    return { params: { p, q, d, k }, stem: `The vectors $${a}$ and $${b}$ satisfy $${md(a)} = ${p}$, $${md(b)} = ${q}$ and $${a} \\cdot ${b} = ${num(d)}$.`, parts: [
      P(`Find the exact value of $${md(`${a} \\times ${b}`)}$.`, 3, ans.exact(Math.sqrt(n), rt(n)), `$${md(`${a} \\times ${b}`)}^{2} + (${a} \\cdot ${b})^{2} = ${md(a)}^{2}${md(b)}^{2}$, because $\\sin^{2}\\theta + \\cos^{2}\\theta = 1$.`, `$${md(`${a} \\times ${b}`)}^{2} = ${p * p * q * q} - ${d * d} = ${n}$`, `$${md(`${a} \\times ${b}`)} = ${rt(n)}$`),
      P(`Find the exact area of a triangle in which two sides are given by the vectors $${k}${a}$ and $${b}$.`, 1, ans.exact((k * Math.sqrt(n)) / 2, rq(k, n, 2)), `The area is $\\dfrac{1}{2}${md(`${k}${a} \\times ${b}`)} = \\dfrac{${k}}{2} \\times ${rt(n)} = ${rq(k, n, 2)}$.`),
    ] };
  });
  G("t3-vary-perpendicular-to-both", "two-components", 2, "3.16", "perpendicular-vector vector-product", "Find a vector perpendicular to two vectors with one component given", ({ rng }) => {
    const { a, b, c, k, i } = until(() => { const a = nzv(rng, 4), b = nzv(rng, 4), c = prim(cross(a, b)); return c.every(Boolean) && c.every((x) => Math.abs(x) < 12) && { a, b, c, k: rng.pick([-3, -2, 2, 3]), i: rng.int(0, 2) }; }), x = cross(a, b), o = [0, 1, 2].filter((j) => j !== i), N = scale(k, c), S = N.map((v, j) => (j === i ? v : j === o[0] ? "p" : "q")), f = fmt.Q(N[i], x[i]), fs = frac(f.n, f.d), prod = (j) => (f.d === 1 && f.n === 1 ? num(x[j]) : `${fs} \\times ${paren(x[j])} = ${num(N[j])}`);
    return { params: { a, b, i, v: N[i] }, stem: `The vector $${col(...S)}$ is perpendicular to both $${col(...a)}$ and $${col(...b)}$.`, parts: [
      P("Find the value of $p$.", 3, ans.int(N[o[0]]), `$${col(...a)} \\times ${col(...b)} = ${col(...x)}$`, `The vector is a multiple of this product. The known component gives the multiple $${fs}$.`, `$p = ${prod(o[0])}$`),
      P("Find the value of $q$.", 1, ans.int(N[o[1]]), `$q = ${prod(o[1])}$`),
    ] };
  });
  G("t3-vary-missing-parts-of-product", "unknown-components", 2, "3.16", "vector-product", "Find missing components from a vector product", ({ rng }) => {
    const { a, b, c } = until(() => { const a = nzv(rng, 5), b = nzv(rng, 5), c = cross(a, b); return Math.abs(b[2]) > 1 && c.every((x) => x && Math.abs(x) < 30) && { a, b, c }; }), [x, y, z] = a, [p, q, r] = b;
    return { params: { z, b, c: c.slice(0, 2) }, stem: `It is given that $${col("h", "k", z)} \\times ${col(...b)} = ${col(c[0], c[1], "m")}$.`, parts: [
      P("Find the value of $k$.", 1, ans.int(y), `First component: $${coef(r, "k")} ${signed(-z * q)} = ${num(c[0])}$, so $k = ${num(y)}$.`),
      P("Find the value of $h$.", 2, ans.int(x), `Second component: $${num(z)} \\times ${paren(p)} - h \\times ${paren(r)} = ${num(c[1])}$`, `$${coef(-r, "h")} = ${num(c[1] - z * p)}$, so $h = ${num(x)}$.`),
      P("Find the value of $m$.", 1, ans.int(c[2]), `Third component: $m = ${paren(x)} \\times ${paren(q)} - ${paren(y)} \\times ${paren(p)} = ${num(c[2])}$`),
    ] };
  });
  G("t3-vary-smallest-triangle", "parameter-for-least-area", 3, "3.16", "area-triangle-parallelogram vector-product", "Make the area of a triangle in space as small as possible", ({ rng }) => {
    const { A, u, C0, d, t, m, w, c0, c1, q } = until(() => { const A = rv3(rng, -3, 4), u = nzv(rng, 3), C0 = rv3(rng, -4, 5), d = nzv(rng, 2), w = vadd(C0, A, -1), c0 = cross(u, w), c1 = cross(u, d), q = [len2(c1), 2 * dot(c0, c1), len2(c0)], t = fmt.Q(-dot(c0, c1), len2(c1) || 1); if (!len2(c1)) return null; const m = fmt.Q(q[2] * t.d * t.d - q[0] * t.n * t.n, t.d * t.d); return t.d === 1 && t.n && m.n > 0 && q[0] < 60 && { A, u, C0, d, t: t.n, m: m.n, w, c0, c1, q }; }), B = vadd(A, u);
    return { params: { A, B, C0, d }, stem: `The points $\\mathrm{A}${pt(...A)}$ and $\\mathrm{B}${pt(...B)}$ are fixed. The point $\\mathrm{C}$ has coordinates $(${C0.map((x, i) => lin(d[i], x, "t")).join(",\\, ")})$, where $t \\in \\mathbb{R}$.`, parts: [
      P(`Find the first component of $${AB("AB")} \\times ${AB("AC")}$ when $t = 0$.`, 2, ans.int(c0[0]), `$${AB("AB")} = ${col(...u)}$ and, when $t = 0$, $${AB("AC")} = ${col(...w)}$`, `The first component is $${paren(u[1])} \\times ${paren(w[2])} - ${paren(u[2])} \\times ${paren(w[1])} = ${num(c0[0])}$.`),
      P("Find the value of $t$ for which the area of triangle $\\mathrm{ABC}$ is as small as possible.", 4, ans.int(t), `For a general $t$: $${AB("AB")} \\times ${AB("AC")} = ${col(...c0.map((x, i) => lin(c1[i], x, "t")))}$`, `The square of its length is $${poly(q, "t")}$.`, `This quadratic is smallest when $t = -\\dfrac{${num(q[1])}}{2 \\times ${q[0]}} = ${num(t)}$.`),
      P("Find the exact smallest area.", 1, ans.exact(Math.sqrt(m) / 2, rq(1, m, 2)), `At $t = ${num(t)}$ the square of the length is $${m}$, so the area is $\\dfrac{1}{2}\\sqrt{${m}}${rq(1, m, 2) === `\\dfrac{\\sqrt{${m}}}{2}` ? "" : ` = ${rq(1, m, 2)}`}$.`),
    ] };
  });
  G("t3-vary-triangular-sail", "area-height-and-cost", 4, "3.16", "area-triangle-parallelogram vector-product", "Use a vector product to measure a triangular sail", ({ rng }) => {
    const { A, B, C, S, h, L, cost, c } = until(() => { const A = [0, 0, rng.int(2, 5)], B = [rng.int(3, 7), rng.int(-2, 3), rng.int(2, 5)], C = [rng.int(-2, 3), rng.int(2, 6), rng.int(2, 5)], n = cross(vadd(B, A, -1), vadd(C, A, -1)), S = Math.sqrt(len2(n)) / 2, L = len2(vadd(B, C, -1)), h = (2 * S) / Math.sqrt(L), cost = rng.int(12, 45); return !isSq(len2(n)) && [S, h, S * cost].every(safe) && { A, B, C, S, h, L, cost, c: n }; });
    return { params: { A, B, C, cost }, stem: `A flat triangular sail gives shade in a garden. Its corners are $\\mathrm{A}${pt(...A)}$, $\\mathrm{B}${pt(...B)}$ and $\\mathrm{C}${pt(...C)}$, with lengths in metres. The material costs $${cost}$ euros for each square metre.`, parts: [
      P("Find the area of the sail. Give your answer in square metres to three significant figures.", 3, ans.sf(S), `$${AB("AB")} \\times ${AB("AC")} = ${col(...vadd(B, A, -1))} \\times ${col(...vadd(C, A, -1))} = ${col(...c)}$`, `The area is half the length of this vector: $\\dfrac{1}{2}\\sqrt{${len2(c)}} = ${sf(S)}$`),
      P("Find the cost of the material, in euros. Give your answer to three significant figures.", 1, ans.sf(S * cost), `$${cost} \\times ${sf(S, 5)} = ${sf(S * cost)}$`),
      P("A straight cable runs from $\\mathrm{A}$ to the nearest point of the edge $[\\mathrm{BC}]$ or of its extension. Find its length. Give your answer in metres to three significant figures.", 2, ans.sf(h), `$\\mathrm{BC} = \\sqrt{${L}}$, and the area is half of $\\mathrm{BC}$ times the length of the cable.`, `The length is $2 \\times ${sf(S, 5)} \\div \\sqrt{${L}} = ${sf(h)}$ metres.`),
    ] };
  }, { rep: "words" });

  // ======== 3.17 ========
  G("t3-vary-choose-parallel-plane", "choose-parallel-plane", 1, "3.17", "plane-equation", "Choose a plane that is parallel to a given plane", ({ rng }) => {
    const { n, d, k, e } = until(() => { const n = nrm(rng), d = rng.pick(NZ(-9, 9)), k = rng.pick([-3, -2, 2, 3]), e = rng.pick(NZ(-20, 20)); return Math.abs(n[0]) !== Math.abs(n[1]) && n[2] !== n[1] && e !== k * d && { n, d, k, e }; }), T = ([v, c]) => `$${PLN(v, c)}$`, r = [scale(k, n), e];
    return { params: { n, d }, stem: `The plane $\\Pi$ has the equation $${PLN(n, d)}$.`, parts: [
      P("Which plane is parallel to $\\Pi$ but different from it?", 1, ans.choice(rng, O(r, T(r)), [O([scale(k, n), k * d], T([scale(k, n), k * d]), "This is the same plane, because the whole equation has been multiplied by one number."), O([[n[1], n[0], n[2]], d], T([[n[1], n[0], n[2]], d]), "Its normal vector is not a multiple of the normal vector of $\\Pi$."), O([[k * n[0], k * n[1], n[2]], e], T([[k * n[0], k * n[1], n[2]], e]), "Its normal vector is not a multiple of the normal vector of $\\Pi$.")]), `Parallel planes have parallel normal vectors. A normal vector of $\\Pi$ is $${col(...n)}$.`, `$${col(...r[0])} = ${num(k)}${col(...n)}$, and $${num(k)} \\times ${paren(d)} = ${num(k * d)}$ is not $${num(e)}$, so the planes are different.`),
    ] };
  });
  G("t3-vary-plane-meets-axes", "axis-crossing-values", 1, "3.17", "point-in-plane plane-equation", "Find where a plane crosses the coordinate axes", ({ rng }) => {
    const n = until(() => nrm(rng, 6), (v) => v.every((x) => Math.abs(x) > 1)), d = rng.pick(NZ(-24, 24)), [i, j] = rng.sample([0, 1, 2], 2);
    return { params: { n, d, ij: [i, j] }, stem: `The plane $\\Pi$ has the equation $${PLN(n, d)}$.`, parts: [i, j].map((k) => P(`Find the value of $${"xyz"[k]}$ where $\\Pi$ crosses the $${"xyz"[k]}$-axis.`, 1, ans.frac(d, n[k]), `On the $${"xyz"[k]}$-axis the other two coordinates are $0$: $${coef(n[k], "xyz"[k])} = ${num(d)}$`, `$${"xyz"[k]} = ${frac(d, n[k])}$`)) };
  });
  G("t3-vary-point-on-which-plane", "choose-point-in-plane", 1, "3.17", "point-in-plane convert-plane-forms", "Choose the point that lies in a plane given with a scalar product", ({ rng }) => {
    const { n, Q, d, w } = until(() => { const n = nzv(rng, 5), Q = rv3(rng, -5, 6), d = dot(n, Q), w = [vadd(Q, [0, 0, rng.sign()]), scale(-1, Q), vadd(Q, [rng.sign(), 0, 0]), n].filter((x) => dot(x, n) !== d).slice(0, 3); return d && w.length === 3 && new Set([Q, ...w].map(String)).size === 4 && { n, Q, d, w }; });
    return { params: { n, d }, stem: `The plane $\\Pi$ has the equation $${V("r")} \\cdot ${col(...n)} = ${num(d)}$.`, parts: [
      P("Which point lies in $\\Pi$?", 1, ans.choice(rng, O(Q, `$${pt(...Q)}$`), w.map((x) => O(x, `$${pt(...x)}$`, `The scalar product for this point is $${num(dot(x, n))}$.`))), `The position vector must satisfy the equation, which is $${PLN(n, d)}$.`, `$${dots(n, Q)} = ${num(d)}$`),
    ] };
  });
  G("t3-vary-plane-halfway-between-points", "coefficients-of-bisecting-plane", 2, "3.17", "plane-equation point-in-plane", "Find the plane of points that are equally far from two points", ({ rng }) => {
    const { A, B, n, d } = until(() => { const A = rv3(rng, -5, 6), n = nzv(rng, 4).map((x) => 2 * x), B = vadd(A, n), M = vadd(A, scale(0.5, n)), N = scale(0.5, n), d = dot(N, M); return n[0] === 2 && d && { A, B, n: N, d }; });
    return { params: { A, B }, stem: `Every point of the plane $x + by + cz = d$ is the same distance from $\\mathrm{A}${pt(...A)}$ and $\\mathrm{B}${pt(...B)}$.`, parts: [
      P("Find the value of $b$.", 2, ans.int(n[1]), `The plane is perpendicular to $${AB("AB")} = ${col(...scale(2, n))}$, so this is a normal vector.`, `Divide by $2$ to make the coefficient of $x$ equal to $1$: $b = ${num(n[1])}$ and $c = ${num(n[2])}$`),
      P("Find the value of $d$.", 2, ans.int(d), `The midpoint of $[\\mathrm{AB}]$ is $${pt(...vadd(A, n))}$, and it lies in the plane.`, `$d = ${dots([1, n[1], n[2]], vadd(A, n))} = ${num(d)}$`),
    ] };
  });
  G("t3-vary-plane-through-line-and-point", "coefficients-from-line-and-point", 2, "3.17", "plane-equation normal-from-points", "Find the plane that contains a line and a point", ({ rng }) => {
    const { A, u, Q, n, d, x, w } = until(() => { const A = rv3(rng, -4, 5), u = prim(nzv(rng, 3)), Q = rv3(rng, -4, 5), w = vadd(Q, A, -1), x = cross(u, w), p = prim(x), n = scale(Math.sign(p[0]), p), d = dot(n, A); return n.every(Boolean) && n[0] < 5 && Math.abs(n[1]) < 10 && Math.abs(n[2]) < 10 && d && w.some(Boolean) && { A, u, Q, n, d, x, w }; });
    return { params: { A, u, Q, a: n[0] }, stem: `The plane $${expr([[n[0], "x"], [1, "by"], [1, "cz"]])} = d$ contains the line $${LN(A, u)}$ and the point $\\mathrm{B}${pt(...Q)}$.`, parts: [
      P("Find the value of $b$.", 3, ans.int(n[1]), `The vectors $${col(...u)}$ and $${col(...Q)} - ${col(...A)} = ${col(...w)}$ are parallel to the plane.`, `Their vector product $${col(...x)}$ is a normal vector.`, x[0] === n[0] ? `Hence $b = ${num(n[1])}$ and $c = ${num(n[2])}$.` : `Scale it so that the first component is $${n[0]}$: $${col(...n)}$. Hence $b = ${num(n[1])}$ and $c = ${num(n[2])}$.`),
      P("Find the value of $d$.", 1, ans.int(d), `Use the point $${pt(...A)}$: $d = ${dots(n, A)} = ${num(d)}$`),
    ] };
  });
  G("t3-vary-line-inside-plane", "two-constants-for-containment", 2, "3.17", "point-in-plane plane-equation", "Find two constants so that a plane contains a line", ({ rng }) => {
    const { A, u, n, d } = until(() => { const A = rv3(rng, -5, 6), u = nzv(rng, 4), n = nzv(rng, 5), d = dot(n, A); return n[0] > 0 && dot(u, n) === 0 && A[2] && { A, u, n, d }; });
    return { params: { A, u, n: n.slice(0, 2) }, stem: `The line $${LN(A, u)}$ lies in the plane $${expr([[n[0], "x"], [n[1], "y"], [1, "kz"]])} = m$, where $k$ and $m$ are constants.`, parts: [
      P("Find the value of $k$.", 2, ans.int(n[2]), "The direction of the line is perpendicular to the normal vector of the plane.", `$${num(n[0] * u[0] + n[1] * u[1])} ${sb(u[2], "k")} = 0$, so $k = ${num(n[2])}$.`),
      P("Find the value of $m$.", 2, ans.int(d), `The point $${pt(...A)}$ lies in the plane.`, `$m = ${dots(n, A)} = ${num(d)}$`),
    ] };
  });
  G("t3-vary-plane-perpendicular-to-two", "coefficients-then-distance", 3, "3.17", "plane-equation normal-from-points", "Find a plane that is perpendicular to two other planes", ({ rng }) => {
    const { a, b, x, n, Q, d, e, f } = until(() => { const a = nrm(rng, 3), b = nrm(rng, 3), x = cross(a, b), p = prim(x), n = scale(Math.sign(p[0]), p), Q = rv3(rng, -4, 5), d = dot(n, Q); return n.every((v) => v && Math.abs(v) < 9) && d && Math.abs(d) < 40 && { a, b, x, n, Q, d, e: rng.pick(NZ(-9, 9)), f: rng.pick(NZ(-9, 9)) }; }), N = len2(n);
    return { params: { a, b, Q, k: n[0] }, stem: `The plane $\\Pi$ passes through $\\mathrm{A}${pt(...Q)}$. It is perpendicular to both of the planes $${PLN(a, e)}$ and $${PLN(b, f)}$. The equation of $\\Pi$ is written as $${expr([[n[0], "x"], [1, "by"], [1, "cz"]])} = d$.`, parts: [
      P("Find the value of $c$.", 3, ans.int(n[2]), "A normal vector of $\\Pi$ is perpendicular to the normal vectors of the other two planes.", `$${col(...a)} \\times ${col(...b)} = ${col(...x)}$`, x[0] === n[0] ? `This matches the coefficient of $x$, so $c = ${num(n[2])}$.` : `Scale it to match the coefficient of $x$: $${col(...n)}$, so $c = ${num(n[2])}$.`),
      P("Find the value of $d$.", 1, ans.int(d), `$d = ${dots(n, Q)} = ${num(d)}$`),
      P("Find the exact distance from the origin to $\\Pi$.", 3, ans.exact(Math.abs(d) / Math.sqrt(N), rq(Math.abs(d), N, N)), `The line through the origin perpendicular to $\\Pi$ is $${V("r")} = t${col(...n)}$.`, `It meets $\\Pi$ when $${N}t = ${num(d)}$, so $t = ${frac(d, N)}$.`, `The distance is $${frac(Math.abs(d), N)} \\times ${rt(N)} = ${rq(Math.abs(d), N, N)}$.`),
    ] };
  });
  G("t3-vary-corner-cut-off-by-plane", "triangle-on-axes", 4, "3.17", "point-in-plane plane-equation", "Measure the triangle that a plane makes with the axes", ({ rng }) => {
    const { p, q, r, n, d, S, h, a } = until(() => { const [p, q, r] = [0, 0, 0].map(() => rng.int(2, 9)), L = [p, q, r].reduce((x, y) => (x * y) / gcd(x, y), 1), n = [L / p, L / q, L / r], g = prim(n), d = L / (n[0] / g[0]), S = Math.sqrt((p * q) ** 2 + (q * r) ** 2 + (p * r) ** 2) / 2, h = d / Math.sqrt(len2(g)), a = Math.acos((p * p) / Math.sqrt((p * p + q * q) * (p * p + r * r))); return new Set([p, q, r]).size === 3 && [S, h, a].every(safe) && { p, q, r, n: g, d, S, h, a }; });
    return { params: { n, d }, stem: `A corner of a block of wood is cut off by a flat cut. The three edges at the corner lie along the positive axes, with the corner at the origin $\\mathrm{O}$, and lengths are in centimetres. The cut lies in the plane $${PLN(n, d)}$. It meets the $x$-, $y$- and $z$-axes at $\\mathrm{A}$, $\\mathrm{B}$ and $\\mathrm{C}$.`, parts: [
      P("Find the $z$-coordinate of $\\mathrm{C}$.", 1, ans.int(r), `Put $x = 0$ and $y = 0$: $${coef(n[2], "z")} = ${d}$, so $z = ${r}$.`),
      P("Find the angle at $\\mathrm{A}$ in triangle $\\mathrm{ABC}$. Give your answer in radians to three significant figures.", 3, ans.sf(a), `$\\mathrm{A}${pt(p, 0, 0)}$ and $\\mathrm{B}${pt(0, q, 0)}$, so $${AB("AB")} = ${col(-p, q, 0)}$ and $${AB("AC")} = ${col(-p, 0, r)}$.`, `The scalar product is $${p * p}$, and the lengths are $\\sqrt{${p * p + q * q}}$ and $\\sqrt{${p * p + r * r}}$.`, `$\\cos\\theta = \\dfrac{${p * p}}{\\sqrt{${p * p + q * q}} \\times \\sqrt{${p * p + r * r}}}$, so the angle is $${sf(a)}$ radians.`),
      P("Find the area of triangle $\\mathrm{ABC}$. Give your answer in square centimetres to three significant figures.", 2, ans.sf(S), `$${AB("AB")} \\times ${AB("AC")} = ${col(q * r, p * r, p * q)}$`, `The area is $\\dfrac{1}{2}\\sqrt{${num(len2([q * r, p * r, p * q]))}} = ${sf(S)}$.`),
    ] };
  }, { rep: "words" });

  // ======== 3.18 ========
  G("t3-vary-constant-for-parallel-line", "constant-for-no-crossing", 1, "3.18", "line-meets-plane", "Find when a line does not cross a plane", ({ rng }) => {
    const { A, u, n, d, i } = until(() => { const A = rv3(rng, -5, 6), u = nzv(rng, 5), n = nzv(rng, 5), d = rng.pick(NZ(-9, 9)); return n[0] > 0 && dot(u, n) === 0 && dot(A, n) !== d && { A, u, n, d, i: rng.int(0, 2) }; }), D = u.map((x, j) => (j === i ? "k" : x)), rest = dot(u, n) - u[i] * n[i];
    return { params: { A, D, n, d }, stem: `The line $${LN(A, D)}$ never meets the plane $${PLN(n, d)}$, where $k$ is a constant.`, parts: [
      P("Find the value of $k$.", 2, ans.int(u[i]), "The line is parallel to the plane, so its direction is perpendicular to the normal vector.", `$${num(rest)} ${sb(n[i], "k")} = 0$, so $k = ${num(u[i])}$.`),
    ] };
  });
  G("t3-vary-angle-with-normal", "angles-from-normal-angles", 1, "3.18", "angle-line-plane angle-two-planes", "Turn angles with normal vectors into angles with planes", ({ rng }) => {
    const a = rng.int(5, 85), b = rng.int(95, 175);
    return { params: { a, b }, stem: `A line makes an angle of $${a}^{\\circ}$ with the normal vector of the plane $\\Pi_{1}$. The angle between the normal vectors of the planes $\\Pi_{1}$ and $\\Pi_{2}$ is $${b}^{\\circ}$.`, parts: [
      P("Find the angle between the line and the plane $\\Pi_{1}$, in degrees.", 1, ans.int(90 - a), `The normal vector is at right angles to the plane, so the angle is $90^{\\circ} - ${a}^{\\circ} = ${90 - a}^{\\circ}$.`),
      P("Find the acute angle between the planes $\\Pi_{1}$ and $\\Pi_{2}$, in degrees.", 1, ans.int(180 - b), `The angle between the planes equals the angle between their normal vectors. The acute angle is $180^{\\circ} - ${b}^{\\circ} = ${180 - b}^{\\circ}$.`),
    ] };
  }, { rep: "words" });
  G("t3-vary-relationship-of-two-planes", "choose-relationship", 1, "3.18", "two-planes", "Describe how two planes are related", ({ rng }) => {
    const kind = rng.pick(["perp", "par", "same", "line"]), { n, m, d, e } = until(() => { const n = nrm(rng), k = rng.pick([-2, 2, 3]), d = rng.pick(NZ(-9, 9)), m = kind === "par" || kind === "same" ? scale(k, n) : nzv(rng, 5), e = kind === "same" ? k * d : rng.pick(NZ(-20, 20)); return (kind === "par" ? e !== k * d : kind === "same" ? true : kind === "perp" ? dot(n, m) === 0 : dot(n, m) !== 0 && !par(n, m)) && { n, m, d, e }; });
    const T = { perp: "They meet in a line at right angles.", line: "They meet in a line, but not at right angles.", par: "They are parallel and never meet.", same: "They are the same plane." }, W = { perp: `The scalar product of the normal vectors is $${dots(n, m)} = 0$, so the planes are perpendicular.`, line: `The normal vectors are not parallel, and their scalar product is $${num(dot(n, m))}$, which is not $0$.`, par: "The normal vectors are parallel, but the constants are not in the same ratio, so the planes have no common point.", same: "Multiplying the first equation by one number gives the second equation." };
    return { params: { n, m, d, e }, stem: `Two planes have the equations $${PLN(n, d)}$ and $${PLN(m, e)}$.`, parts: [
      P("How are the planes related?", 2, ans.choice(rng, O(kind, T[kind]), Object.keys(T).filter((k) => k !== kind).map((k) => O(k, T[k], "Compare the normal vectors first, and then the constants."))), `The normal vectors are $${col(...n)}$ and $${col(...m)}$.`, W[kind]),
    ] };
  });
  G("t3-vary-plane-distance-from-origin", "distance-to-origin", 1, "3.18", "distance-point-plane", "Find the distance from the origin to a plane", ({ rng }) => {
    const n = rng.shuffle(rng.pick(QUAD.filter((q) => prim(q).join() === q.join()))).map((x) => x * rng.sign()), N = Math.sqrt(len2(n)), d = rng.pick(NZ(-40, 40)); if (n[0] < 0) n[0] = -n[0];
    return { params: { n, d }, stem: `The plane $\\Pi$ has the equation $${PLN(n, d)}$.`, parts: [
      P("Find the exact distance from the origin to $\\Pi$.", 2, ans.frac(Math.abs(d), N), `The length of the normal vector is $\\sqrt{${sq(n)}} = ${N}$.`, `The point $t${col(...n)}$ of the perpendicular through the origin is in the plane when $${N * N}t = ${num(d)}$.`, `The distance is $${N} \\times ${frac(Math.abs(d), N * N)} = ${frac(Math.abs(d), N)}$.`),
    ] };
  });
  G("t3-vary-planes-perpendicular-or-parallel", "constants-for-two-conditions", 2, "3.18", "two-planes angle-two-planes", "Find constants that make planes perpendicular or parallel", ({ rng }) => {
    const { n, m, k, c, d, e } = until(() => { const n = nzv(rng, 5), m = nzv(rng, 5), k = rng.pick([-4, -3, -2, 2, 3, 4]), d = rng.pick(NZ(-9, 9)), e = rng.pick(NZ(-9, 9)); return n[0] > 0 && m[0] > 0 && Math.abs(n[2]) > 1 && dot(n, m) === 0 && !par(n, m) && { n, m, k, c: rng.pick(NZ(-9, 9)), d, e }; });
    return { params: { n, m: m.slice(0, 2), k }, stem: `The plane $\\Pi_{1}$ has the equation $${PLN(n, d)}$. The planes $\\Pi_{2}$ and $\\Pi_{3}$ have equations $${expr([[m[0], "x"], [m[1], "y"], [1, "pz"]])} = ${num(e)}$ and $${expr([[k * n[0], "x"], [1, "qy"], [k * n[2], "z"]])} = ${num(c)}$.`, parts: [
      P("Find the value of $p$ for which $\\Pi_{1}$ and $\\Pi_{2}$ are perpendicular.", 2, ans.int(m[2]), "The scalar product of the normal vectors is $0$.", `$${num(n[0] * m[0] + n[1] * m[1])} ${sb(n[2], "p")} = 0$, so $p = ${num(m[2])}$.`),
      P("Find the value of $q$ for which $\\Pi_{1}$ and $\\Pi_{3}$ are parallel.", 2, ans.int(k * n[1]), `The normal vectors are multiples of each other. The other components give the multiple $${num(k)}$.`, `$q = ${num(k)} \\times ${paren(n[1])} = ${num(k * n[1])}$`),
    ] };
  });
  G("t3-vary-gap-between-parallel-planes", "distance-between-planes", 2, "3.18", "distance-point-plane line-meets-plane", "Find the distance between two parallel planes", ({ rng }) => {
    const { n, Q, d, e, N } = until(() => { const n = nrm(rng, 4), Q = rv3(rng, -5, 6), d = dot(n, Q), e = d + rng.pick(NZ(-30, 30)); return d && e && { n, Q, d, e, N: len2(n) }; }), g = Math.abs(e - d), t = fmt.Q(e - d, N);
    return { params: { n, Q, e }, stem: `The plane $\\Pi_{1}$ is parallel to the plane $\\Pi_{2}$, which has the equation $${PLN(n, e)}$. The point $\\mathrm{A}${pt(...Q)}$ lies in $\\Pi_{1}$.`, parts: [
      P("The line through $\\mathrm{A}$ perpendicular to the planes is $" + `${LN(Q, n)}` + "$. Find the value of $t$ where it meets $\\Pi_{2}$.", 2, ans.frac(t.n, t.d), `Substitute into the equation of $\\Pi_{2}$: $${lin(N, d, "t")} = ${num(e)}$`, `$t = ${frac(t.n, t.d)}$`),
      P("Hence find the exact distance between the planes.", 2, ans.exact(g / Math.sqrt(N), rq(g, N, N)), `The distance is the length of $${t.n < 0 ? `${frac(-t.n, t.d)}` : frac(t.n, t.d)}${col(...n)}$.`, `$${frac(Math.abs(t.n), t.d)} \\times ${rt(N)} = ${rq(g, N, N)}$`),
    ] };
  });
  G("t3-vary-planes-at-given-distance", "two-values-of-constant", 2, "3.18", "distance-point-plane", "Find the planes at a given distance from a point", ({ rng }) => {
    const { n, N, Q, D, s } = until(() => { const n = rng.shuffle(rng.pick(QUAD.filter((q) => prim(q).join() === q.join()))).map((x) => x * rng.sign()), Q = rv3(rng, -4, 5), s = dot(n, Q); return n[0] > 0 && s && { n, N: Math.sqrt(len2(n)), Q, D: rng.int(1, 6), s }; });
    return { params: { n, Q, D }, stem: `The plane $${expr([[n[0], "x"], [n[1], "y"], [n[2], "z"]])} = d$ is at a distance of $${D}$ from the point $\\mathrm{A}${pt(...Q)}$.`, parts: [
      P("Find the smaller possible value of $d$.", 3, ans.int(s - D * N), `The length of the normal vector is $\\sqrt{${sq(n)}} = ${N}$.`, `At $\\mathrm{A}$ the left-hand side of the equation is $${dots(n, Q)} = ${num(s)}$.`, `Move from $\\mathrm{A}$ along the unit normal vector by $${D}$: the left-hand side changes by $${D} \\times ${N}$. Hence $d ${signed(-s)} = \\pm ${D * N}$. The smaller value is $d = ${num(s - D * N)}$.`),
      P("Write down the larger possible value of $d$.", 1, ans.int(s + D * N), `$d = ${num(s)} + ${D * N} = ${num(s + D * N)}$`),
    ] };
  });
  const slopeCases = [];
  G("t3-vary-direction-for-given-angle", "component-for-angle-with-plane", 2, "3.18", "angle-line-plane", "Find a direction component from the angle between a line and a plane", ({ rng }) => {
    if (!slopeCases.length) for (let a = 1; a <= 3; a++) for (let b = -3; b <= 3; b++) for (let c = -3; c <= 3; c++) for (let e = -4; e <= 4; e++) for (let f = -4; f <= 4; f++) for (let k = -7; k <= 7; k++) {
      const n = a * a + b * b + c * c, S = b * e + c * f, s = a * k + S; if (!s || (!e && !f) || n < 2) continue; const m = (4 * s * s) / (n * (k * k + e * e + f * f)); if (m !== 1 && m !== 2 && m !== 3) continue;
      const q = [4 * a * a - m * n, 8 * a * S, 4 * S * S - m * n * (e * e + f * f)]; if (!q[0] || !q[1]) continue; const w = -q[1] / q[0] - k; if (Number.isInteger(w) && w < k && w && k) slopeCases.push({ n: [a, b, c], e, f, k, w, m, q: prim(q[0] < 0 ? q.map((x) => -x) : q) });
    }
    const { n, e, f, k, w, m, q } = rng.pick(slopeCases), d = rng.pick(NZ(-9, 9)), A = rv3(rng, -4, 5), S = n[1] * e + n[2] * f, th = { 1: "\\dfrac{\\pi}{6}", 2: "\\dfrac{\\pi}{4}", 3: "\\dfrac{\\pi}{3}" }[m], c = { 1: "\\dfrac{1}{2}", 2: "\\dfrac{\\sqrt{2}}{2}", 3: "\\dfrac{\\sqrt{3}}{2}" }[m], N = len2(n);
    return { params: { n, e, f, m }, stem: `The acute angle between the line $${LN(A, ["k", e, f])}$ and the plane $${PLN(n, d)}$ is $${th}$ radians.`, parts: [
      P("Find the greater possible value of $k$.", 4, ans.int(k), `$\\sin ${th} = \\dfrac{|${lin(n[0], S, "k")}|}{${rt(N)} \\times \\sqrt{k^{2} + ${e * e + f * f}}}$`, `$|${lin(n[0], S, "k")}| = ${c} \\times ${rt(N)} \\times \\sqrt{k^{2} + ${e * e + f * f}}$`, `Square both sides and simplify: $${poly(q, "k")} = 0$`, `$k = ${num(k)}$ or $k = ${num(w)}$, so the greater value is $${num(k)}$.`),
    ] };
  });
  G("t3-vary-points-near-a-plane", "two-points-at-distance", 3, "3.18", "distance-point-plane line-meets-plane", "Find the points of a line at a given distance from a plane", ({ rng }) => {
    const { A, u, n, N, d, D, a, b, t1, t2, i } = until(() => { const n = rng.shuffle(rng.pick(QUAD.filter((q) => prim(q).join() === q.join() && len2(q) < 90))).map((x) => x * rng.sign()), N = Math.sqrt(len2(n)), A = rv3(rng, -5, 6), u = nzv(rng, 3), d = rng.pick(NZ(-9, 9)), D = rng.int(1, 5), a = dot(n, u), b = dot(n, A) - d, r = [(D * N - b) / a, (-D * N - b) / a].sort((x, y) => x - y); return n[0] > 0 && a && b && Math.abs(b) !== D * N && r.every(Number.isInteger) && r.every((x) => Math.abs(x) < 10) && { A, u, n, N, d, D, a, b, t1: r[0], t2: r[1], i: rng.int(0, 2) }; }), U = len2(u) * (t2 - t1) ** 2;
    return { params: { A, u, n, d, D }, stem: `The line $l$ has the equation $${LN(A, u)}$ and the plane $\\Pi$ has the equation $${PLN(n, d)}$. Two points of $l$ are at a distance of $${D}$ from $\\Pi$.`, parts: [
      P("Find the smaller value of $t$ for these two points.", 4, ans.int(t1), `Put the point $(${A.map((x, j) => lin(u[j], x, "t")).join(",\\, ")})$ into $${PLN(n, d).replace(/ = .*/, "")} ${signed(-d)}$. The result is $${lin(a, b, "t")}$.`, `Divide by the length of the normal vector, $${N}$, to get the distance: $\\dfrac{|${lin(a, b, "t")}|}{${N}} = ${D}$.`, `$${lin(a, b, "t")} = ${D * N}$ or $${lin(a, b, "t")} = -${D * N}$`, `The solutions are $${num(t1)}$ and $${num(t2)}$, so the smaller value is $t = ${num(t1)}$.`),
      P("Find the exact distance between the two points.", 2, ans.exact(Math.sqrt(U), rt(U)), `The values of $t$ differ by $${t2 - t1}$, so the distance is $${t2 - t1}${md(col(...u))}$.`, `$${t2 - t1 === 1 ? "" : `${t2 - t1} \\times `}${rt(len2(u))}${t2 - t1 === 1 ? "" : ` = ${rt(U)}`}$`),
    ] };
  });
  G("t3-vary-shadow-on-a-plane", "projection-lengths", 3, "3.18", "distance-point-plane angle-line-plane", "Find the length of the shadow of a line segment on a plane", ({ rng }) => {
    const { A, u, n, N, a, L, d, h, s2 } = until(() => { const n = rng.shuffle(rng.pick(QUAD.filter((q) => prim(q).join() === q.join() && len2(q) < 90))).map((x) => x * rng.sign()), N = Math.sqrt(len2(n)), u = rv3(rng, -6, 7), A = rv3(rng, -4, 5), a = Math.abs(dot(n, u)), L = len2(u), d = dot(n, A); return n[0] > 0 && a && a % N === 0 && u.filter(Boolean).length === 3 && L > (a / N) ** 2 && { A, u, n, N, a, L, d, h: a / N, s2: L - (a / N) ** 2 }; }), B = vadd(A, u);
    return { params: { A, B, n }, stem: `The point $\\mathrm{A}${pt(...A)}$ lies in the plane $\\Pi$, which has the equation $${PLN(n, d)}$. The point $\\mathrm{B}$ has coordinates $${pt(...B)}$. The point $\\mathrm{F}$ in $\\Pi$ is the closest point to $\\mathrm{B}$, so $[\\mathrm{AF}]$ is the shadow of $[\\mathrm{AB}]$ when light falls at right angles to $\\Pi$.`, parts: [
      P("Find the distance $\\mathrm{BF}$.", 3, ans.int(h), `$${AB("AB")} = ${col(...u)}$, and its scalar product with the normal vector $${col(...n)}$ is $${num(dot(n, u))}$.`, `The length of the normal vector is $${N}$.`, `$\\mathrm{BF} = \\dfrac{${a}}{${N}} = ${h}$`),
      P("Find the exact length of the shadow.", 2, ans.exact(Math.sqrt(s2), rt(s2)), `Triangle $\\mathrm{AFB}$ has a right angle at $\\mathrm{F}$, and $\\mathrm{AB}^{2} = ${L}$.`, `$\\mathrm{AF} = \\sqrt{${L} - ${h * h}} = ${rt(s2)}$`),
      P("Find the exact value of $\\tan\\theta$, where $\\theta$ is the acute angle between $(\\mathrm{AB})$ and $\\Pi$.", 1, ans.exact(h / Math.sqrt(s2), rq(h, s2, s2)), `$\\tan\\theta = \\mathrm{BF} \\div \\mathrm{AF} = ${rq(h, s2, s2)}$`),
    ] };
  });
  G("t3-vary-robot-arm-direction", "angle-as-function", 4, "3.18", "angle-line-plane", "Study how the angle between a line and a plane changes", ({ rng }) => {
    const mk = (n, e, f) => (t) => Math.asin(Math.abs(n[0] * t + n[1] * e + n[2] * f) / Math.sqrt(len2(n) * (t * t + e * e + f * f)));
    const { n, e, f, t0, a, tm, am, d, r, th } = until(() => { const n = nrm(rng, 4), e = rng.pick(NZ(-4, 4)), f = rng.pick(NZ(-4, 4)), S = n[1] * e + n[2] * f, tm = (n[0] * (e * e + f * f)) / S, F = mk(n, e, f), t0 = rng.int(1, 3), a = F(t0), am = F(tm), th = rng.int(2, 11) / 10; if (!(S > 0 && tm > 0.4 && tm < 12) || Math.abs(tm - t0) < 0.4 || th > am - 0.1 || th < F(0) + 0.05 || am > 1.5) return null; let l = 0, h = tm; for (let i = 0; i < 80; i++) { const m = (l + h) / 2; if (F(m) < th) l = m; else h = m; } return Math.asin(n[0] / Math.sqrt(len2(n))) < th - 0.05 && [a, tm, am, l].every(safe) && { n, e, f, t0, a, tm, am, d: rng.pick(NZ(-9, 9)), r: l, th }; });
    return { params: { n, e, f, t0, th }, stem: `The direction of a robot arm is $${col("t", e, f)}$, where $t > 0$ can be changed. The arm works on a flat plate in the plane $${PLN(n, d)}$. The acute angle between the arm and the plate is $\\theta$ radians.`, parts: [
      P(`Find $\\theta$ when $t = ${t0}$. Give your answer to three significant figures.`, 3, ans.sf(a), `$\\sin\\theta = \\dfrac{|${lin(n[0], n[1] * e + n[2] * f, "t")}|}{\\sqrt{${len2(n)}} \\times \\sqrt{t^{2} + ${e * e + f * f}}}$`, `Put $t = ${t0}$: $\\theta = ${sf(a)}$`),
      P("Find the value of $t$ for which $\\theta$ is greatest. Give your answer to three significant figures.", 2, ans.sf(tm), "Draw the graph of $\\theta$ against $t$ on a GDC and find its maximum.", `The maximum is at $t = ${sf(tm)}$, where $\\theta = ${sf(am)}$.`),
      P(`Find the smallest value of $t$ for which $\\theta = ${num(th)}$. Give your answer to three significant figures.`, 2, ans.sf(r), `The graph first reaches the height $${num(th)}$ before its maximum.`, `$t = ${sf(r)}$`),
    ] };
  }, { rep: "words", niceOk: true });
  G("t3-vary-leaning-tent", "height-angle-and-volume", 4, ["3.18", "3.16"], "distance-point-plane angle-line-plane AHL3.16.area-triangle-parallelogram", "Find the height, an angle and the volume of a pyramid in space", ({ rng }) => {
    const { A, B, C, W, n, d, S, h, a, vol } = until(() => { const A = rv3(rng, 0, 3), B = vadd(A, [rng.int(3, 6), rng.int(-2, 2), rng.int(-1, 2)]), C = vadd(A, [rng.int(-2, 2), rng.int(3, 6), rng.int(-1, 2)]), W = vadd(A, [rng.int(0, 3), rng.int(0, 3), rng.int(4, 8)]), x = cross(vadd(B, A, -1), vadd(C, A, -1)), n = prim(x), S = Math.sqrt(len2(x)) / 2, d = dot(n, A), v = vadd(W, A, -1), h = Math.abs(dot(n, v)) / Math.sqrt(len2(n)), a = Math.asin(h / Math.sqrt(len2(v))), vol = (S * h) / 3; return n.filter(Boolean).length > 1 && n[0] > 0 && !isSq(len2(n)) && a < 1.45 && [h, a].every(safe) && vol % 1 === 0 && { A, B, C, W, n, d, S, h, a, vol }; }), v = vadd(W, A, -1);
    return { params: { A, B, C, W }, stem: `A glass sculpture has the shape of a pyramid with the triangular base $\\mathrm{ABC}$ and the top $\\mathrm{T}$. The coordinates, in decimetres, are $\\mathrm{A}${pt(...A)}$, $\\mathrm{B}${pt(...B)}$, $\\mathrm{C}${pt(...C)}$ and $\\mathrm{T}${pt(...W)}$. The base lies in the plane $${PLN(n, d)}$.`, parts: [
      P("Find the perpendicular distance from $\\mathrm{T}$ to the base. Give your answer in decimetres to three significant figures.", 3, ans.sf(h), `$${AB("AT")} = ${col(...v)}$, and the normal vector is $${col(...n)}$ with length $\\sqrt{${len2(n)}}$.`, `The scalar product of these vectors is $${num(dot(n, v))}$.`, `The distance is $\\dfrac{${Math.abs(dot(n, v))}}{\\sqrt{${len2(n)}}} = ${sf(h)}$ decimetres.`),
      P("Find the angle between the edge $[\\mathrm{AT}]$ and the base. Give your answer in radians to three significant figures.", 2, ans.sf(a), `$\\sin\\theta = \\dfrac{${sf(h, 5)}}{\\sqrt{${len2(v)}}}$`, `$\\theta = ${sf(a)}$ radians`),
      P("Find the volume of the sculpture, in cubic decimetres.", 2, ans.int(vol), `The area of the base is $\\dfrac{1}{2}${md(`${AB("AB")} \\times ${AB("AC")}`)} = ${sf(S, 5)}$.`, `The volume is $\\dfrac{1}{3} \\times ${sf(S, 5)} \\times ${sf(h, 5)} = ${vol}$.`),
    ] };
  }, { rep: "words" });
})(typeof window !== "undefined" ? window : globalThis);
