// Independent verifiers for assets/js/engine/generators/vary-c-4.js: brute-force search, numerical calculus and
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
  "t3-vary-simplify-reciprocals/choose-equivalent/equation": (q, T) => {
    const F = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: (x) => 1 / Math.cos(x), csc: (x) => 1 / Math.sin(x), cot: (x) => 1 / Math.tan(x), 1: () => 1 };
    const f = (x) => new Function(...Object.keys(F).filter((k) => k !== "1"), `return ${q.params.k.replace(/([a-z]+)2/g, "$1**2")}`)(...Object.keys(F).filter((k) => k !== "1").map((k) => F[k](x)));
    return { a: T.optionWhere(q, "a", (n) => [0.4, 1.1, 2.3].every((x) => eq(f(x), F[n](x), 1e-9))) };
  },
  "t3-vary-impossible-ratio/choose-impossible-value/equation": (q, T) => {
    const g = q.params.f === "sec" ? Math.cos : Math.sin; return { a: T.optionWhere(q, "a", ([n, d]) => !T.roots((x) => g(x) - d / n, 0.05, 6.4, 500).length && !eq(Math.abs(n / d), 1)) };
  },
  "t3-vary-reciprocal-ratios-in-triangle/ratios-from-figure/graph": (q, T) => {
    const [A, C, B] = q.graph.shapes[0].points, t = Math.atan2(B[1] - A[1], B[0] - A[0]), F = { sec: 1 / Math.cos(t), csc: 1 / Math.sin(t), cot: 1 / Math.tan(t) }; T.require(eq(C[1], 0) && eq(C[0], B[0]), "right angle");
    return { a: near(T, F[q.params.two[0]]), b: near(T, F[q.params.two[1]]) };
  },
  "t3-vary-solve-with-reciprocal-ratio/two-exact-solutions/equation": (q, T) => {
    const { f, k, M, rhs } = q.params, g = { sec: (x) => k + (M - rhs) * Math.cos(x), csc: (x) => k + (M - rhs) * Math.sin(x), cot: (x) => k * Math.cos(x) + (M - rhs) * Math.sin(x) }[f], r = T.roots(g, 0.0013, 2 * PI, 3001); T.require(r.length === 2, "two solutions"); return { a: near(T, r[0]), b: near(T, r[1]) };
  },
  "t3-vary-equation-with-arcsin/input-from-inverse-value/equation": (q, T) => {
    const { s, a, b, c, t } = q.params, f = (u) => a * (s ? Math.asin(u) : Math.acos(u)), u = bisect((u) => f(u) - t * PI, -1, 1), e = Math.abs(f(1) - t * PI) < 1e-9 ? 1 : Math.abs(f(-1) - t * PI) < 1e-9 ? -1 : u; return { a: near(T, (e - c) / b), b: near(T, Math.max(f(1), f(-1))) };
  },
  "t3-vary-gap-in-the-secant-graph/asymptote-and-missing-values/equation": (q, T) => {
    const { f, a, b, d } = q.params, g = f === "sec" ? Math.cos : Math.sin, hit = (y) => y !== d && T.roots((x) => a + (d - y) * g(x), 0.0123, 6.6, 900).length > 0 || Math.abs(y - d) === a;
    return { a: near(T, T.roots((x) => g(b * x), 0.001, 4, 4001)[0]), b: whole(d - 40, d + 40, (y) => !hit(y)).length };
  },
  "t3-vary-tan-of-arccos/show-then-solve/equation": (q, T) => {
    const { p, q: Q, S } = q.params, f = (x) => Math.tan(Math.acos(x)); T.require([-0.7, 0.2, 0.9].every((x) => eq(f(x), Math.sqrt(1 - x * x) / x)), "the identity"); return { a: { self: true }, b: near(T, bisect((x) => f(x) - (S * p) / Q, S > 0 ? 1e-4 : -1, S > 0 ? 1 : -1e-4)) };
  },
  "t3-vary-turning-light-on-wall/distances-and-angle/words": (q, T) => {
    const { d, u, R } = q.params, foot = (t) => d * Math.sin(t) / Math.cos(t), t2 = bisect((t) => Math.hypot(d, foot(t)) - R, 0, 1.57); return { a: near(T, Math.hypot(d, foot(u))), b: near(T, t2), c: near(T, Math.abs(foot(t2) - foot(u))) };
  },
  "t3-vary-tan-of-a-sum/tan-of-combined-angle/equation": (q, T) => { const { a, b, s } = q.params; return { a: near(T, Math.tan(Math.atan(a[0] / a[1]) + s * Math.atan(b[0] / b[1]))) }; },
  "t3-vary-expand-shifted-wave/coefficients-after-expansion/equation": (q, T) => { const { f, k, a } = q.params, g = (x) => k * Math[f](x + a * PI); return { a: near(T, g(PI / 2)), b: near(T, g(0)) }; },
  "t3-vary-tan-not-defined/tan-of-second-angle/equation": (q, T) => { const { a, b, s } = q.params, A = Math.atan(a / b); return { a: near(T, Math.tan(s * (PI / 2 - A))) }; },
  "t3-vary-choose-the-expansion/choose-expansion/equation": (q, T) => {
    const { f, s } = q.params, o = { sin: "cos", cos: "sin" }, u = 0.7, v = 0.4; return { a: T.optionWhere(q, "a", ([g, h, t]) => eq(Math[f](u + s * v), Math[g](u) * Math[h](v) + t * Math[o[g]](u) * Math[o[h]](v))) };
  },
  "t3-vary-second-tangent-from-sum/tan-from-sum/equation": (q, T) => ({ a: near(T, Math.tan(Math.atan(q.params.p) - Math.atan(q.params.q))) }),
  "t3-vary-angle-between-gradients/tan-of-angle-between-lines/equation": (q, T) => { const { m, n } = q.params, c = dot([1, m], [1, n]) / (len([1, m]) * len([1, n])); return { a: Math.max(m, n), b: near(T, Math.tan(Math.acos(c))) }; },
  "t3-vary-undo-the-double-angle/tan-of-half-the-angle/equation": (q, T) => { const t = Math.atan(q.params.T); return { a: near(T, Math.tan(t / 2)), b: near(T, Math.tan(t / 2 + PI / 2)) }; },
  "t3-vary-third-angle-of-triangle/cosine-of-third-angle/equation": (q, T) => { const { A, B } = q.params, c = Math.cos(PI - Math.asin(A[0] / A[2]) - Math.asin(B[0] / B[2])); return { a: near(T, c), b: T.option(Math.sign(c)) }; },
  "t3-vary-two-arctangents/exact-sum-of-angles/equation": (q, T) => { const { a, b, c, d } = q.params, x = Math.atan(a / b), y = Math.atan(c / d); return { a: near(T, Math.tan(x + y)), b: near(T, x + y), c: near(T, Math.tan(2 * x + y)) }; },
  "t3-vary-tangent-shift-equation/constant-then-tangents/equation": (q, T) => {
    const { k, p } = q.params, r = T.roots((t) => Math.sin(t + Math.atan(p)) * Math.cos(t) - k * Math.sin(t) * Math.cos(t + Math.atan(p)), 0.001, PI / 2, 20000).map(Math.tan); T.require(r.length === 2, "two angles"); return { a: near(T, k * (r[0] + r[1])), b: near(T, r[0]), c: near(T, Math.tan(2 * Math.atan(r[1]))) };
  },
  "t3-vary-best-view-of-a-statue/viewing-angle-model/words": (q, T) => {
    const { p, s, d } = q.params, f = (x) => { const u = [x, p], v = [x, p + s]; return Math.acos(dot(u, v) / (len(u) * len(v))); }; return { a: near(T, f(d)), b: near(T, (s * d) / Math.tan(f(d)) - d * d), c: near(T, T.extremum(f, 0.05, 60, "max", 8000).value) };
  },
  "t3-vary-reflected-point-on-circle/choose-related-angle/equation": (q, T) => {
    const { c, s, r } = q.params, t = Math.atan2(s, c), A = [PI - t, PI + t, 2 * PI - t, PI / 2 - t]; return { a: T.optionWhere(q, "a", (i) => eq(Math.cos(A[i]), r[1] * c) && eq(Math.sin(A[i]), r[2] * s)) };
  },
  "t3-vary-tangent-of-related-angles/two-related-tangents/equation": (q, T) => { const t = Math.atan(q.params.t), v = q.params.two.map(([k, m]) => Math.tan(k * PI + (m ? -t : t))); return { a: near(T, v[0]), b: near(T, v[1]) }; },
  "t3-vary-second-solution-by-symmetry/other-decimal-solution/equation": (q, T) => {
    const { f, x, deg } = q.params, u = deg ? PI / 180 : 1, r = T.roots((y) => Math[f](y * u) - Math[f](x * u), 0.0007, (2 * PI) / u, 3000).filter((y) => Math.abs(y - x) > 1e-4); return { a: near(T, only(T, r)) };
  },
  "t3-vary-sum-of-all-solutions/count-and-sum-of-solutions/equation": (q, T) => { const { f, k, n } = q.params, r = T.roots((x) => Math[f](x) - k, 0, 2 * n * PI, 4001); return { a: r.length, b: near(T, r.reduce((s, x) => s + x, 0)) }; },
  "t3-vary-collect-related-angles/coefficients-after-simplifying/equation": (q, T) => { const g = (x) => q.params.t.reduce((s, [f, [k, m]], i) => s + q.params.k[i] * Math[f](k * PI + m * x), 0); return { a: near(T, g(PI / 2)), b: near(T, g(0)) }; },
  "t3-vary-cosines-cancel-in-pairs/sum-by-pairing/equation": (q, T) => { const { n, m, j, p0 } = q.params; let s = 0; for (let k = 1; k <= n; k++) s += m + Math.cos((k * PI) / n); return { a: near(T, p0 + Math.cos((j * PI) / n) + Math.cos(((n - j) * PI) / n)), b: near(T, s) }; },
  "t3-vary-opposite-angles-of-quadrilateral/cosine-and-diagonal/equation": (q, T) => {
    const [a, b, c, d] = q.params.s, ang = (x, y, z) => Math.acos((x * x + y * y - z * z) / (2 * x * y)), lo = Math.max(Math.abs(a - d), Math.abs(b - c)) + 1e-9, hi = Math.min(a + d, b + c) - 1e-9, e = bisect((e) => ang(a, d, e) + ang(b, c, e) - PI, lo, hi), t = ang(a, d, e); return { a: near(T, Math.cos(t)), b: near(T, e), c: near(T, Math.sin(t)) };
  },
  "t3-vary-same-temperature-twice/second-time-and-duration/words": (q, T) => {
    const { M, A, c, t, L } = q.params, f = (x) => M + A * Math.sin((PI * (x - c)) / 12); let n = 0; for (let i = 0; i < 240000; i++) if (f(i / 10000) > L) n++;
    return { a: near(T, f(t)), b: near(T, only(T, T.roots((x) => f(x) - f(t), 0.0003, 24, 2400).filter((x) => Math.abs(x - t) > 1e-3))), c: T.approx(n / 10000, 5e-4) };
  },
};
