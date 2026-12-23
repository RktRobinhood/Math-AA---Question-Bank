// Independent verifiers for assets/js/engine/generators/vary-c-8.js: brute-force search, numerical calculus and
// direct arithmetic on the raw parameters, in place of the algebra the generators use.
const near = (T, v, rel = 1e-5) => T.approx(v, rel * Math.max(1, Math.abs(v)));
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what = "value") => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const simpson = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; };
const slope = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
const bisect = (f, a, b) => { let u = f(a); for (let i = 0; i < 100; i++) { const m = (a + b) / 2, v = f(m); if (u * v <= 0) b = m; else { a = m; u = v; } } return (a + b) / 2; };
const eq = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), len = (a) => Math.hypot(...a);
const pairs = (lo, hi, test) => { const f = []; for (let a = lo; a <= hi; a++) for (let b = lo; b <= hi; b++) if (test(a, b)) f.push([a, b]); return f; };
// complex numbers as [re, im]
const mul = (z, w) => [z[0] * w[0] - z[1] * w[1], z[0] * w[1] + z[1] * w[0]], add = (z, w) => [z[0] + w[0], z[1] + w[1]], pol = (r, t) => [r * Math.cos(t), r * Math.sin(t)], arg = (z) => Math.atan2(z[1], z[0]), same = (z, w, tol = 1e-7) => Math.hypot(z[0] - w[0], z[1] - w[1]) < tol;
const mean = (f, n = 4000) => { let s = 0; for (let i = 0; i < n; i++) s += f(((i + 0.5) * 2 * Math.PI) / n); return s / n; };
const PI = Math.PI;
// all complex roots of a polynomial, highest power first (Durand-Kerner)
const croots = (c) => { const n = c.length - 1; let z = whole(0, n - 1, () => true).map((k) => pol(1.7, 0.4 + (2 * PI * k) / n)); for (let it = 0; it < 500; it++) z = z.map((x, i) => { let p = [c[0], 0]; for (let j = 1; j <= n; j++) p = add(mul(p, x), [c[j], 0]); let d = [c[0], 0]; z.forEach((y, j) => { if (j !== i) d = mul(d, [x[0] - y[0], x[1] - y[1]]); }); const D = dot(d, d) || 1e-30; const q = mul(p, [d[0] / D, -d[1] / D]); return [x[0] - q[0], x[1] - q[1]]; }); return z; };
const csum = (z) => z.reduce(add, [0, 0])[0], cprod = (z) => z.reduce(mul, [1, 0])[0];
const at = (c, x) => c.reduce((s, v) => s * x + v, 0);
// vectors in space: vector product, a + k b, area of a triangle from its sides, distance to a plane along its normal
const X3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], P3 = (a, b, k = 1) => a.map((x, i) => x + k * b[i]);
const tri = (A, B, C) => { const a = len(P3(B, C, -1)), b = len(P3(A, C, -1)), c = len(P3(A, B, -1)), h = (a + b + c) / 2; return Math.sqrt(Math.max(0, h * (h - a) * (h - b) * (h - c))); };
const planeDist = (T, n, d, Q) => { const s = bisect((s) => dot(n, P3(Q, n, s)) - d, -900, 901); return Math.abs(s) * len(n); };

export default {
  "t5-vary-limit-from-derivative-table/two-limits-from-table/table": (q, T) => { const r = q.table.rows.map((x) => x.map((v) => +v.replace(/\$/g, ""))), L = (c) => { const [x, f, g, f1, g1] = r.find((v) => v[0] === c), h = 1e-7; return (f + f1 * h) / (g + g1 * h); }; return { a: near(T, L(q.params.a), 1e-4), b: near(T, L(q.params.b), 1e-4) }; },
  "t5-vary-first-line-of-lhopital/choose-next-expression/equation": (q, T) => {
    const { a, b, k } = q.params, e = Math.exp, l = Math.log, s = Math.sin, c = Math.cos, h = 1e-6, N = [(x) => e(a * x) - 1, (x) => s(a * x), (x) => l(1 + a * x)][k], M = [(x) => s(b * x), (x) => e(b * x) - 1, (x) => s(b * x)][k], L = N(1e-5) / M(1e-5), n1 = (x) => slope(N, x), m1 = (x) => slope(M, x);
    const val = { ok: (x) => n1(x) / m1(x), inv: (x) => m1(x) / n1(x), top: (x) => n1(x) / M(x), quot: (x) => (M(x) * n1(x) - N(x) * m1(x)) / M(x) ** 2 }; return { a: T.optionWhere(q, "a", (v) => eq(val[v](1e-4), L, 5e-3)) };
  },
  "t5-vary-limit-from-tangents/limit-from-gradients/graph": (q, T) => { const [f, g] = q.graph.functions.map((u) => (x) => T.evalGraph(u.fn, x)), c = q.params.c; return { a: near(T, f(c + 1) - f(c)), b: near(T, f(c + 0.01) / g(c + 0.01)) }; },
  "t5-vary-count-uses-of-lhopital/number-of-uses-and-limit/equation": (q, T) => {
    // work with the coefficients of the series: terms that are left after the given ones are removed
    const { n, a, c } = q.params, s = [1, a, (a * a) / 2, a ** 3 / 6, a ** 4 / 24].map((v, i) => (i < n ? 0 : v)), k = s.findIndex((v) => v !== 0); return { a: k, b: near(T, s[k] / c) };
  },
  "t5-vary-constant-from-limit-value/constant-from-limit/equation": (q, T) => { const { b, L, t } = q.params, x = 1e-3; return { a: only(T, whole(1, 40, (k) => eq(((t ? -1 : 1) * 2 * Math.sin((k * x) / 2) ** 2) / (b * x * x), L, 1e-3 * Math.abs(L)))) }; },
  "t5-vary-limit-of-given-series/limits-from-two-series/equation": (q, T) => { const { a, b, c, d, n } = q.params, x = 1e-7, f = (x) => a * x ** n + b * x ** (n + 1); return { a: near(T, f(x) / (c * x ** n + d * x ** (n + 1)), 1e-4), b: near(T, (f(0.5) - a * 0.5 ** n) / 0.5 ** (n + 1)) }; },
  "t5-vary-wrong-use-of-lhopital/wrong-line-and-correct-limit/table": (q, T) => {
    // read each printed line, test it against the limit found from values close to zero
    const { a, b, c, w } = q.params, f = (x) => Math.expm1(a * x) / (c * x * x + b * x), L = (f(1e-6) + f(-1e-6)) / 2, r = q.table.rows.map((x) => x[1]), factor = r[0].includes(`dfrac{${a}\\mathrm`), l1 = (factor ? a : 1) / b;
    return { a: T.option(!eq(l1, L, 1e-4) ? 0 : r[1].includes("lim") ? 1 : 2), b: near(T, L, 1e-4) };
  },
  "t5-vary-segment-area-limit/limits-of-area-ratios/equation": (q, T) => { const { r, k, m } = q.params, x = 0.01, A = simpson((u) => (r * r * (1 - Math.cos(u))) / 2, 0, x, 200); return { a: near(T, A / (k * x ** 3), 1e-4), b: near(T, A / (m * x * 2 * Math.sin(x / 2) ** 2), 1e-4) }; },
  "t5-vary-fill-the-gap-in-function/value-and-derivative-at-gap/equation": (q, T) => { const { a, b, t } = q.params, f = (x) => (t ? Math.log1p(a * x) : Math.expm1(a * x)) / (b * x), h = 1e-4; return { a: near(T, (f(h) + f(-h)) / 2, 1e-5), b: near(T, (f(h) - f(-h)) / (2 * h), 1e-4) }; },
  "t5-vary-hormone-after-injection/limit-maximum-threshold/words": (q, T) => { const { A, b, L, c } = q.params, C = (t) => c + A * t * Math.exp(-t / b), r = T.roots((t) => C(t) - L, 0, 120, 30000); T.require(r.length === 2, "two times"); return { a: near(T, C(1e3)), b: near(T, T.extremum(C, 0, 40, "max", 4000).value), c: near(T, r[1] - r[0]) }; },
  "t5-vary-differentiate-one-implicit-term/choose-term-derivative/equation": (q, T) => {
    const { a, m, n } = q.params, x = 1.3, y = (x) => 0.7 + 1.9 * (x - 1.3) + (x - 1.3) ** 2, d = 1.9, Y = 0.7, w = slope((x) => a * x ** m * y(x) ** n, x); return { a: T.optionWhere(q, "a", ([p, s, g]) => { const t1 = a * m * x ** (m - 1) * Y ** n, t2 = a * n * x ** m * Y ** (n - 1); return eq(g === 2 ? (t1 + t2) * d : p && s ? t1 + t2 * (g ? d : 1) : p ? t1 : a * m * n * x ** (m - 1) * Y ** (n - 1) * d, w, 1e-6 * Math.abs(w)); }) };
  },
  "t5-vary-rates-along-a-curve/rate-of-other-coordinate/equation": (q, T) => { const { a, b, r, n } = q.params, y = (x) => a * x * x + b * x; return { a: near(T, slope(y, n), 1e-4), b: near(T, slope((t) => y(n + r * t), 0), 1e-4) }; },
  "t5-vary-greatest-value-from-table/greatest-and-least-from-table/table": (q) => { const g = (r) => r.slice(1).map((v) => +v.replace(/\$/g, "")), x = g(q.table.head), y = g(q.table.rows[0]), o = y.map((_, i) => i).sort((i, j) => y[i] - y[j]); return { a: y[o[3]], b: x[o[0]] }; },
  "t5-vary-horizontal-and-vertical-tangents/coordinates-from-derivative/equation": (q, T) => { const { a, b, c, d } = q.params, F = (x, y) => (a * x * x) / 2 - b * x + (c * y * y) / 2 + d * y; return { a: near(T, T.extremum((x) => F(x, 0), -20, 20, "min", 4000).x, 1e-3), b: near(T, T.extremum((y) => F(0, y), -20, 20, "min", 4000).x, 1e-3) }; },
  "t5-vary-constant-product-rates/rate-with-constant-product/words": (q, T) => { const { x, y, r } = q.params; return { a: x * y, b: near(T, slope((t) => (x * y) / (x + r * t), 0)) }; },
  "t5-vary-second-derivative-of-conic/first-and-second-derivative/equation": (q, T) => { const { x, y, s } = q.params, c = x * x + s * y * y, Y = (u) => Math.sign(y) * Math.sqrt(s * (c - u * u)), h = 2e-3 * Math.min(1, Math.abs(y)); return { a: near(T, slope(Y, x)), b: near(T, (-Y(x + 2 * h) + 16 * Y(x + h) - 30 * Y(x) + 16 * Y(x - h) - Y(x - 2 * h)) / (12 * h * h), 1e-3) }; },
  "t5-vary-constants-of-implicit-curve/coefficient-then-constant/equation": (q, T) => { const { x, y, m } = q.params, h = 1e-6, k = only(T, whole(-40, 40, (k) => { const F = (u, v) => u * u + k * u * v + v * v; return Math.abs(F(x + h, y + m * h) - F(x - h, y - m * h)) / (2 * h) < 1e-5; })); return { a: k, b: x * x + k * x * y + y * y }; },
  "t5-vary-camera-follows-balloon/rate-of-angle/words": (q, T) => { const { d, v, p, q: Q, fw } = q.params, fr = { half: 0.5, "one quarter": 0.25, "three quarters": 0.75 }[fw], h = (d * p) / Q, th = (t) => Math.atan((v * t) / d), w = (t) => slope(th, t, 1e-4); return { a: near(T, h), b: near(T, w(h / v)), c: near(T, th(bisect((t) => w(t) - w(0) * fr, 0, (50 * d) / v)), 1e-4) }; },
  "t5-vary-two-boats/distance-rate-and-closest/words": (q, T) => { const { a, b, u, v, t } = q.params, D = (t) => len([-a + u * t, b - v * t]); return { a: near(T, D(t)), b: near(T, slope(D, t)), c: near(T, T.extremum(D, 0, 20, "min", 8000).x, 1e-4) }; },
  "t5-vary-recognise-an-integral/choose-antiderivative/equation": (q, T) => { const { a, c, k } = q.params, x = 0.4 / a, S = (x) => 1 / Math.cos(a * x), t = (x) => Math.tan(a * x), C = (x) => 1 / Math.sin(a * x), f = [S(x) ** 2, S(x) * t(x), C(x) ** 2, C(x) / t(x)][k], F = [[t, S], [S, t], [(x) => 1 / t(x), C], [C, (x) => 1 / t(x)]][k]; return { a: T.optionWhere(q, "a", ([n, d, w]) => eq((n / d) * slope(F[w], x), c * f, 1e-4 * c * Math.abs(f))) }; },
  "t5-vary-gradient-of-any-base/gradient-exponential-or-log/equation": (q, T) => { const { b, t, n, a, k } = q.params; return { a: near(T, t ? slope((x) => k * b ** x, n) : slope((x) => (k * Math.log(x)) / Math.log(b), a)) }; },
  "t5-vary-constants-in-inverse-trig-integral/constants-in-standard-form/equation": (q, T) => { const { a, t, k } = q.params, f = (x) => (t ? k / (a * a + x * x) : k / Math.sqrt(a * a - x * x)), F = (x) => simpson(f, 0, x, 2000), [g, qv] = [t ? Math.atan : Math.asin, only(T, whole(1, 30, (m) => eq(F(0.8 * a) / F(0.4 * a), (t ? Math.atan : Math.asin)((0.8 * a) / m) / (t ? Math.atan : Math.asin)((0.4 * a) / m), 1e-7)))]; return { a: near(T, 1 / qv), b: near(T, F(0.5 * a) / g((0.5 * a) / qv)) }; },
  "t5-vary-gradient-of-tan-or-sec/exact-gradient-at-angle/equation": (q, T) => { const { b, k, n, d, t } = q.params; return { a: near(T, slope((x) => k * (t ? 1 / Math.tan(b * x) : Math.tan(b * x)), (n * PI) / (d * b))) }; },
  "t5-vary-area-under-power-curve/exact-area-any-base/equation": (q, T) => { const { b, p, q: Q, k } = q.params; return { a: near(T, simpson((x) => k * b ** x, p, Q) * Math.log(b)) }; },
  "t5-vary-complete-square-then-arctan/definite-integral/equation": (q, T) => { const { p, q: Q, k } = q.params, f = (x) => x * x + 2 * p * x + p * p + Q * Q; return { a: near(T, simpson((x) => k / f(x), -p, -p + Q)) }; },
  "t5-vary-point-with-given-gradient/x-from-gradient/equation": (q, T) => { const { k, t, m } = q.params, f = (x) => t * Math.atan(k * x); return { a: near(T, bisect((x) => slope(f, x) - m, 0, 40), 1e-4) }; },
  "t5-vary-viewing-angle/angle-maximum-and-rate/words": (q, T) => { const { a, b, x0 } = q.params, f = (x) => { const c = (x * x + a * b) / (Math.hypot(x, a) * Math.hypot(x, b)); return Math.acos(c); }; return { a: near(T, f(x0)), b: near(T, slope(f, x0), 1e-6), c: near(T, T.extremum(f, 0.05, 40, "max", 8000).x, 1e-4) }; },
  "t5-vary-leak-with-halving-rate/amount-time-and-limit/words": (q, T) => { const { A, b, c, T: H, M } = q.params, R = (t) => A * b ** (-t / c), F = (t) => simpson(R, 0, t, 1000); return { a: near(T, F(H)), b: near(T, bisect((t) => F(t) - M, 0, 100)), c: near(T, simpson(R, 0, 25 * c, 8000)) }; },
};
