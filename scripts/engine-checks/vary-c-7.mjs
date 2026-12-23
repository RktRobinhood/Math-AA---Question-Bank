// Independent verifiers for assets/js/engine/generators/vary-c-7.js: brute-force search, numerical calculus and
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
  "t4-vary-bayes-from-counts/total-and-conditional-from-table/table": (q, T) => { const v = q.table.rows.map((r) => r.slice(1).map((x) => +x.replace(/\$/g, ""))), all = v[0][0] + v[0][1] + v[1][0] + v[1][1], j = v[q.params.i][0] / all, t = (v[0][0] + v[1][0]) / all; return { a: near(T, t), b: near(T, j / t) }; },
  "t4-vary-choose-bayes-calculation/choose-calculation/words": (q, T) => {
    const { p, a, b, i } = q.params, n = 1e6, x = (n * p * a) / 1e4, y = (n * (100 - p) * b) / 1e4, want = (i ? x : y) / (x + y), val = (s) => new Function(`return ${s.replace(/\$/g, "").replace(/\\dfrac\{(.*)\}\{(.*)\}/, "($1)/($2)").replace(/\\times/g, "*")}`)();
    return { a: T.optionWhere(q, "a", (v, k, o) => eq(val(o), want, 1e-9)) };
  },
  "t4-vary-weighted-total/total-probability-value/equation": (q, T) => { const { p, a, b } = q.params, n = 10000; return { a: near(T, (((n * p) / 100) * (a / 100) + ((n * (100 - p)) / 100) * (b / 100)) / n) }; },
  "t4-vary-after-a-negative-result/probability-after-negative/words": (q, T) => { const { p, s, f } = q.params, yes = (10000 * p) / 100, no = 10000 - yes, m = yes - (yes * s) / 100, c = no - (no * f) / 100; return { a: near(T, (m + c) / 10000), b: near(T, m / (m + c)) }; },
  "t4-vary-missing-false-alarm-rate/unknown-conditional/equation": (q, T) => { const { p, a, r } = q.params, P = p / 100, A = a / 100, x = bisect((x) => (P * A) / (P * A + (1 - P) * x) - r, 0, 1); return { a: near(T, P * A + (1 - P) * x), b: near(T, x) }; },
  "t4-vary-special-coin/posterior-then-next-toss/words": (q, T) => {
    // list equally likely (coin, toss results) pairs for n + 1 tosses
    const { m, g, n } = q.params; let sp = 0, all = 0, nx = 0; for (let c = 0; c < m + g; c++) for (let r = 0; r < 2 ** (n + 1); r++) { const heads = (i) => c < m || (r >> i) % 2 === 1; if (!whole(0, n - 1, () => true).every(heads)) continue; all++; if (c < m) sp++; if (heads(n)) nx++; } return { a: near(T, sp / all), b: near(T, nx / all) };
  },
  "t4-vary-repeated-positive-tests/posterior-after-repeats/words": (q, T) => { const { p, s, f, k } = q.params; let x = p; const l = []; for (let i = 0; i < 30; i++) { x = (x * s) / (x * s + (1 - x) * f); l.push(x); } return { a: near(T, l[0]), b: near(T, l[1]), c: l.findIndex((v) => v > k) + 1 }; },
  "t4-vary-bayes-with-normal-lengths/normal-tails-then-reverse/words": (q, T) => { const { m1, m2, s1, s2, L, p } = q.params, tail = (m, s) => simpson((x) => Math.exp(-(((x - m) / s) ** 2) / 2) / (s * Math.sqrt(2 * PI)), L, m + 12 * s, 6000), a = tail(m1, s1), b = tail(m2, s2), t = (p * a + (100 - p) * b) / 100; return { a: near(T, a), b: near(T, t), c: near(T, (p * a) / 100 / t) }; },
  "t4-vary-constant-density/height-and-probability/equation": (q, T) => { const { a, b, c, less } = q.params, k = bisect((k) => simpson(() => k, a, b, 10) - 1, 0, 5); return { a: near(T, k), b: near(T, less ? simpson(() => k, a, c, 10) : simpson(() => k, c, b, 10)) }; },
  "t4-vary-variance-from-two-means/variance-or-second-moment/equation": (q) => { const { m, s, rev } = q.params, xs = [m - s, m + s], e2 = (xs[0] ** 2 + xs[1] ** 2) / 2, v = xs.reduce((t, x) => t + (x - m) ** 2, 0) / 2; return rev ? { a: v, b: e2 } : { a: v, b: Math.sqrt(v) }; }, // a two-value variable with this mean and deviation
  "t4-vary-which-graph-is-a-density/choose-valid-graph/graph": (q, T) => ({ a: T.optionWhere(q, "a", (pts, i, o) => { const f = (x) => T.evalGraph(o.functions[0].fn, x), w = q.params.w; let s = 0, ok = true; for (let j = 0; j < 4000; j++) { const y = f(((j + 0.5) * w) / 4000); s += (y * w) / 4000; if (y < -1e-9) ok = false; } return ok && Math.abs(s - 1) < 1e-3; }) }),
  "t4-vary-symmetrical-density/mean-and-middle-probability/words": (q, T) => {
    // a density that is constant on (c-2d, c-d), (c-d, c+d) and (c+d, c+2d) with the given tails
    const { c, d, p, k } = q.params, f = (x) => { const u = Math.abs(x - c); return u > 2 * d ? 0 : u > d ? p / 100 / d : (1 - p / 50) / (2 * d); }, S = (a, b) => { let s = 0; const n = 3996; for (let i = 0; i < n; i++) s += (f(a + ((i + 0.5) * (b - a)) / n) * (b - a)) / n; return s; }, lo = c - 2 * d; return { a: near(T, bisect((x) => S(lo, x) - 0.5, lo, c + 2 * d), 1e-3), b: near(T, k === "mid" ? S(c - d, c + d) : S(lo, c + d), 1e-4) };
  },
  "t4-vary-value-with-given-area/value-from-probability/equation": (q, T) => { const { a, n, p } = q.params, F = (x) => simpson((t) => t ** n, 0, x, 200) / simpson((t) => t ** n, 0, a, 200); return { a: Math.round(Math.log2(F(a / 2) / F(a / 4))), b: near(T, bisect((x) => F(x) - p, 0, a)) }; },
  "t4-vary-find-the-transformation/scale-and-shift/equation": (q, T) => { const { m, s, neg, M, V } = q.params, xs = [m - s, m + s], [a, b] = only(T, pairs(-130, 130, (a, b) => { const y = xs.map((x) => a * x + b), u = (y[0] + y[1]) / 2; return (neg ? a < 0 : a > 0) && u === M && (y[0] - u) ** 2 === V; })); return { a, b }; },
  "t4-vary-density-above-one/judge-claim-then-probability/equation": (q, T) => { const { b, n, t, w } = q.params, k = (n + 1) * b ** (n + 1), f = (x) => k * x ** n; T.require(eq(simpson(f, 0, 1 / b), 1, 1e-6) && f(1 / b) > 1, "a density above one"); return { a: T.option(w ? "zero" : "area"), b: near(T, simpson(f, t, 1 / b)) }; },
  "t4-vary-rising-then-flat-density/constant-median-mean/equation": (q, T) => { const { a, b } = q.params, A = (g, x) => simpson((t) => g(t) * t, 0, Math.min(a, x)) + (x > a ? simpson((t) => g(t) * a, a, x) : 0), k = 1 / A(() => 1, b); return { a: near(T, k), b: near(T, bisect((x) => k * A(() => 1, x) - 0.5, 0, b)), c: near(T, k * A((t) => t, b)) }; },
  "t4-vary-density-with-root/constant-probability-mean/equation": (q, T) => { const { a, t, cut } = q.params, u = a * Math.sin(t * PI), f = (x) => 1 / Math.sqrt(a * a - x * x), k = 1 / simpson(f, 0, u, 8000), m = near(T, k * simpson((x) => x * f(x), 0, u, 8000)); return cut === null ? { a: near(T, k), b: m } : { a: near(T, k), b: near(T, k * simpson(f, 0, cut, 8000)), c: m }; },
  "t4-vary-battery-life-then-binomial/constant-probability-binomial/words": (q, T) => {
    const { u, T: E, c, n, r } = q.params, f = (x) => Math.exp(-x / u), k = 1 / simpson(f, 0, E), p = k * simpson(f, c, E); let d = [1]; for (let i = 0; i < n; i++) { const e = Array(d.length + 1).fill(0); d.forEach((v, j) => { e[j] += v * (1 - p); e[j + 1] += v * p; }); d = e; } return { a: near(T, k), b: near(T, p), c: near(T, d.slice(r).reduce((s, v) => s + v, 0)) };
  },
  "t4-vary-spread-about-the-mean/deviation-and-interval/words": (q, T) => { const { w, q: Q } = q.params, f = (x) => (PI / (2 * w)) * Math.sin((PI * x) / w), m = simpson((x) => x * f(x), 0, w), v = simpson((x) => (x - m) ** 2 * f(x), 0, w); return { a: near(T, m), b: near(T, Math.sqrt(v)), c: near(T, bisect((d) => simpson(f, m - d, m + d, 400) - Q / 100, 0, w / 2)) }; },
  "t5-vary-limit-from-table/limit-and-continuity/table": (q, T) => { const r = q.table.rows[0].slice(1).map((x) => +x.replace(/[$\\, ]/g, "")), L = Math.round((r[2] + r[3]) / 2), { v } = q.params; T.require(Math.abs(r[2] - L) < 0.02 && Math.abs(r[3] - L) < 0.02 && Math.abs(r[2] - L) < Math.abs(r[1] - L) && Math.abs(r[3] - L) < Math.abs(r[4] - L), "values approach the limit"); return { a: L, b: T.option(v === L) }; },
  "t5-vary-choose-derivative-limit/choose-limit/equation": (q, T) => { const { a, n } = q.params, f = (x) => x ** n, h = 1e-6; return { a: T.optionWhere(q, "a", ([d, s, g]) => eq((f(a + h) - g * (s ? f(a) : f(h))) / (d ? h : 1), slope(f, a), 1e-4 * (1 + 10 * a ** 2)*(n > 1 ? 1 : 0.05 / a ** 2))) }; },
  "t5-vary-differentiate-to-constant/order-and-constant/equation": (q) => { let c = q.params.c, n = 0; while (c.length > 1) { const d = c.length - 1; c = c.slice(0, -1).map((v, i) => v * (d - i)); n++; } return { a: n, b: c[0] }; },
  "t5-vary-break-and-corner/read-break-and-corner/graph": (q, T) => {
    const F = q.graph.functions.map((g) => g.fn.points), J = [0, 1].map((i) => ({ x: F[i][1][0], gap: F[i + 1][0][1] - F[i][1][1], turn: (F[i][1][1] - F[i][0][1]) / (F[i][1][0] - F[i][0][0]) - (F[i + 1][1][1] - F[i + 1][0][1]) / (F[i + 1][1][0] - F[i + 1][0][0]) })); return { a: only(T, J.filter((j) => j.gap !== 0)).x, b: only(T, J.filter((j) => j.gap === 0 && j.turn !== 0)).x };
  },
  "t5-vary-limit-is-a-derivative/recognise-and-evaluate/equation": (q, T) => { const { k, n, a, s } = q.params, h = 1e-5, g = [(h) => (a + h) ** n - a ** n, (h) => Math.sqrt(a + h) - s, (h) => 1 / (a + h) - 1 / a, (h) => (1 + h) ** n * Math.log(1 + h)][k]; return { a: [a, s * s, a, 1][k], b: near(T, (g(h) - g(-h)) / (2 * h), 1e-4) }; },
  "t5-vary-difference-quotient-error/quotient-error-and-step/equation": (q, T) => { const { b, h, d } = q.params, L = slope((x) => b ** x, 0), Q = (h) => (b ** h - 1) / h; return { a: near(T, Q(h)), b: near(T, (Q(h) / L - 1) * 100, 1e-4), c: near(T, bisect((x) => Q(x) - Math.log(b) - d, 1e-4, 2), 1e-4) }; },
  "t5-vary-smooth-slide/two-constants-for-smooth-join/words": (q, T) => { const { H, u, c } = q.params, g = (x) => H * Math.exp(-x / u), a = bisect((a) => slope((x) => a * x * x, c) - slope(g, c), -9, 9), b = g(c) - a * c * c; return { a: near(T, a, 1e-6), b: near(T, b, 1e-5), c: near(T, PI / 2 - Math.atan2(1, -slope((x) => a * x * x + b, c)), 1e-5) }; },
};
