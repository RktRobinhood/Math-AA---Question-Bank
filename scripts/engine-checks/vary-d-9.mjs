// Independent verifiers for assets/js/engine/generators/vary-d-9.js: money and growth are followed step by step, graphs are
// read back from the drawing, triangles are placed in coordinates and transformed points are followed one at a time.
const near = (T, v, rel = 1e-5) => T.approx(v, rel * Math.max(1, Math.abs(v)));
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what) => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const eq = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;
const nums = (cells) => cells.map((c) => Number(c.replace(/\$|\\,/g, "")));
const cross = (pts, k) => { const s = new Set(); for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i]; if (b === d ? b === k : k >= Math.min(b, d) && k <= Math.max(b, d)) s.add((a + ((k - b) * (c - a)) / (d - b)).toFixed(6)); } return s.size; };

export default {
  "t1-vary-ai-simple-interest/interest-and-value/words": (q, T) => { const { p, r, n } = q.params; let v = p; for (let i = 0; i < n; i++) v += (p / 100) * r; return { a: near(T, (v - p) / n), b: near(T, v) }; },
  "t1-vary-ai-nearly-arithmetic/average-step-and-limit-of-model/table": (q, T) => {
    const u = nums(q.table.rows[0].slice(1)), s = u.slice(1).map((x, i) => x - u[i]), d = T.mean(s); T.require(new Set(s).size > 1 && s.every((x) => x < 0), "unequal falling steps"); let n = 1, v = u[0]; while (v + d > 0) { v += d; n++; } return { a: near(T, d), b: n };
  },
  "t1-vary-ai-simple-or-compound/first-year-compound-is-greater/words": (q, T) => {
    const { p, s, c, m } = q.params, A = [p], B = [p]; for (let i = 0; i < 60; i++) { A.push(A[i] + (p * s) / 100); B.push(B[i] * (1 + c / 100)); } const n = B.findIndex((b, i) => i > 0 && b > A[i]); T.require(n > m, "simple interest is ahead first"); return { a: near(T, A[m] - B[m]), b: n, c: near(T, B[n + 5] - A[n + 5]) };
  },
  "t1-vary-ratio-from-first-total/ratio-from-three-term-sum/words": (q, T) => {
    const { a, S, k, Tt } = q.params, r = T.bisect((x) => a + a * x + a * x * x - S, 0.01, 5); let t = a, tot = a, n = 1; while (tot <= Tt) { t *= r; tot += t; n++; } let u = a; for (let i = 1; i < k; i++) u *= r; return { a: near(T, r), b: near(T, u), c: n };
  },
  "t1-vary-log-undo/undo-a-power/equation": (q, T) => { const { a, b, k, base } = q.params; return base ? { a: near(T, Math.log(Math.exp(a))), b: near(T, k * Math.exp(Math.log(b))) } : { a: near(T, Math.log10(10 ** a)), b: near(T, k * 10 ** Math.log10(b)) }; },
  "t1-vary-log-steps/ratio-from-two-logarithms/table": (q, T) => {
    const N = nums(q.table.rows[0].slice(1)).map((x) => 10 ** x), { i, j } = q.params; T.require(new Set(N).size === 4, "different values"); return { a: near(T, N[i] / N[j]), b: String(Math.floor(Math.max(...N))).length };
  },
  "t1-vary-index-error/wrong-line-and-correct-power/table": (q, T) => {
    const { c, a, b, m, l1, l2, l3 } = q.params, x = 1.3, v = ([k, n]) => k * x ** n, ok = [eq(v(l1), (c * x ** a) ** 2, 1e-6 * v(l1)), eq(v(l2), v(l1) * x ** b, 1e-6 * v(l2)), eq(v(l3), v(l2) / x ** m, 1e-6 * v(l3))], F = (x) => ((c * x ** a) ** 2 * x ** b) / x ** m;
    return { a: T.option(only(T, [1, 2, 3].filter((i) => !ok[i - 1]), "wrong line")), b: near(T, F(1)), c: near(T, Math.log(F(2) / F(1)) / Math.log(2)) };
  },
  "t1-vary-doubling-powers/exponents-in-a-doubling-model/words": (q, T) => {
    const { a, b, n, q: e } = q.params, f = (t) => 2 ** a * 2 ** t, g = (t) => 2 ** b * 4 ** t; return { a: near(T, Math.log2(g(n))), b: only(T, whole(0, 40, (t) => f(t) === g(t)), "time"), c: only(T, whole(0, 40, (t) => g(t) === 2 ** e * f(t)), "time") };
  },
  "fn-vary-tank-domain/domain-and-range-from-a-context/words": (q, T) => {
    const { r, v, k } = q.params, s = [v]; while (s[s.length - 1] > 0) s.push(s[s.length - 1] - r); T.require(s[s.length - 1] === 0, "empties exactly"); return { a: s.length - 1, b: T.option([Math.min(...s), Math.max(...s)]), c: Math.max(...s.slice(k)) };
  },
  "fn-vary-inverse-value-clue/line-from-an-inverse-value/equation": (q, T) => {
    const { p, fp, q: u, fq, y } = q.params, L = []; for (let a = -9; a <= 9; a++) for (let b = -60; b <= 60; b++) if (a * p + b === fp && a * u + b === fq) L.push([a, b]); const [a, b] = only(T, L, "line"), f = (x) => a * x + b;
    return { a: f(u), b: a, c: only(T, whole(-30, 30, (x) => f(x) === y), "input"), d: only(T, whole(-30, 30, (x) => f(x) === x), "meeting point") };
  },
  "fn-vary-graph-from-story/graph-that-matches-a-story/words": (q, T) => {
    const { t1, t2, t3, h } = q.params, y = []; for (let t = 0; t <= t3; t++) y.push(t <= t1 ? (h * t) / t1 : t <= t2 ? h : h - (h * (t - t2)) / (t3 - t2));
    return { a: T.optionWhere(q, "a", (_v, _i, g) => { const f = g.functions[0].fn, e = f.points[f.points.length - 1][0]; return e === t3 && y.every((v, t) => eq(T.evalGraph(f, t), v, 1e-6)); }), b: near(T, y[t2] - y[t2 + 1]), c: near(T, y[t1 - 1]) };
  },
  "fn-vary-count-crossings/number-of-solutions-from-a-graph/graph": (q, T) => {
    const P = q.graph.functions[0].fn.points, n = (k) => cross(P, k), three = []; for (let k = -8; k <= 9; k++) if (n(k) === 3) three.push(k); T.require(three.length === 2, "two values with three solutions");
    return { a: n(q.params.k0), b: Math.max(...three), c: whole(-9, 9, (k) => n(k) === 2).length, d: whole(-9, 9, (k) => n(k) > 0).length };
  },
  "fn-vary-two-graphs-combined/values-and-zeros-of-a-difference/graph": (q, T) => {
    const { pts, x0 } = q.params, [F, G] = q.graph.functions.map((f) => f.fn), a = pts[0][0], b = pts[2][0], xs = []; for (let i = 0; i <= (b - a) * 12; i++) xs.push(a + i / 12); const h = (x) => T.evalGraph(F, x) - T.evalGraph(G, x), z = xs.filter((x) => eq(h(x), 0, 1e-7)); T.require(z.length === 2, "two zeros");
    return { a: near(T, T.evalGraph(F, x0) + T.evalGraph(G, x0)), b: near(T, z[0]), c: near(T, Math.min(...xs.map(h))), d: near(T, xs.filter((x) => h(x) < -1e-7).length / 12 + 1 / 12) };
  },
  "fn-vary-exponential-by-hand/features-of-an-exponential-graph/equation": (q, T) => {
    const { A, B, b } = q.params, f = (x) => A * b ** x + B, v = [-60, -20, -3, 0, 2, 5].map(f), t = { above: (y) => y > B - 1e-9, below: (y) => y < B + 1e-9, zero: (y) => (A > 0 ? y > 0 : y < 0), closed: () => A * b ** -60 === 0 };
    return { a: f(0), b: near(T, T.bisect(f, -12, 12)), c: T.optionWhere(q, "c", (k) => v.every(t[k])) };
  },
  "t3-vary-sine-rule-ratios/sides-from-given-sines/words": (q, T) => {
    const { a, sA, sB, sC } = q.params, r = (x) => x[0] / x[1], ang = [[1, 1, 1], [-1, 1, 1], [1, -1, 1], [1, 1, -1]].map((s) => [sA, sB, sC].map((x, i) => (s[i] > 0 ? Math.asin(r(x)) : Math.PI - Math.asin(r(x))))).filter((v) => eq(v[0] + v[1] + v[2], Math.PI, 1e-7));
    const [, B, C] = ang[0]; T.require(ang.length >= 1 && ang.every((v) => eq(Math.sin(v[1]), Math.sin(B))), "angles of a triangle"); const x = (a * Math.tan(C)) / (Math.tan(B) + Math.tan(C)), y = x * Math.tan(B), ab = Math.hypot(x, y), ac = Math.hypot(a - x, y);
    return { a: near(T, ac), b: near(T, a + ab + ac), c: near(T, (a * y) / 2) };
  },
  "t3-vary-quadratic-cosine-rule/side-from-a-quadratic/words": (q, T) => {
    const { A, D, six, big } = q.params, t = (six ? 60 : 120) * Math.PI / 180, e = (x) => (x * Math.cos(t) - A) ** 2 + (x * Math.sin(t)) ** 2 - D * D, s = whole(1, 400, (x) => eq(e(x), 0, 1e-6)); T.require(s.length > 0, "a whole-number side"); const x = big ? Math.max(...s) : Math.min(...s);
    return { a: near(T, (e(1) - e(-1)) / 2), b: near(T, e(0)), c: x, d: A + x + D };
  },
  "t1-vary-infinite-squares/ratio-and-area-of-a-tower/words": (q, T) => {
    const { a, H } = q.params, sum = (f) => { let s = 0, x = a; for (let i = 0; i < 400; i++) { s += f(x); x *= r; } return s; }; const r = T.bisect((x) => a + H * x - H, 0, 1); T.require(eq(sum((x) => x), H, 1e-6), "total height"); const S = sum((x) => x * x); return { a: near(T, r), b: near(T, S), c: near(T, S / (a * a)) };
  },
  "fn-vary-table-of-transformed-values/values-of-a-transformed-function/table": (q, T) => {
    const { xs, h, k, a, x0, g } = q.params, y = nums(q.table.rows[0].slice(1)), img = xs.map((x, i) => [x + h, a * y[i] + k]); return { a: only(T, img.filter((p) => p[0] === x0), "image")[1], b: only(T, img.filter((p) => p[1] === g), "image")[0] };
  },
  "fn-vary-stretch-and-shift-constants/constants-from-two-image-points/equation": (q, T) => { const { y, Y } = q.params, s = []; for (let p = -9; p <= 9; p++) for (let c = -40; c <= 40; c++) if (y.every((v, i) => p * v + c === Y[i])) s.push([p, c]); const [p, c] = only(T, s, "pair"); return { a: p, b: c }; },
  "fn-vary-domain-range-transform/domain-and-range-of-an-image/equation": (q, T) => {
    const { a, b, c, d, p, h, k } = q.params, X = [], Y = []; for (let x = -200; x <= 200; x++) if (h * (x / 6) >= a - 1e-9 && h * (x / 6) <= b + 1e-9) X.push(x / 6); for (let y = c; y <= d; y += 0.5) Y.push(p * y + k); const lo = Math.min(...Y), hi = Math.max(...Y);
    return { a: near(T, Math.max(...X)), b: near(T, Math.max(...X) - Math.min(...X)), c: hi, d: whole(-200, 200, (m) => m >= lo && m <= hi).length };
  },
  "fn-vary-change-units-of-a-curve/features-after-a-change-of-units/words": (q, T) => {
    const { a, k, c, d, L } = q.params, F = (x) => 1.8 * (a * (x - d) * Math.exp(-k * (x - d)) + c) + 32, m = T.bisect((x) => (F(x + 1e-4) - F(x - 1e-4)) / 2e-4, d + 0.01, d + 40), u = T.bisect((x) => F(x) - L, d, m), v = T.bisect((x) => F(x) - L, m, m + 60), f = (t) => a * t * Math.exp(-k * t) + c;
    return { a: T.optionWhere(q, "a", ([s, e, w]) => [d + 1, d + 2.5].every((x) => eq(s === 1 ? f(1.8 * x - e) + w : s * f(x - e) + w, F(x), 1e-7))), b: T.approx(m, 1e-3), c: near(T, F(m)), d: T.approx(v - u, 1e-3) };
  },
};
