// Independent verifiers for assets/js/engine/generators/vary-c-6.js: brute-force search, numerical calculus and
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
  "t3-vary-rules-of-vector-product/component-from-rules/equation": (q, T) => {
    // build one pair of vectors whose product is c, then multiply out directly
    const { c, i, p, q: Q, e } = q.params, a = [c[1], -c[0], 0], L = dot(a, a), b0 = X3(c, a).map((x) => x / L), b = b0; T.require(X3(a, b).every((x, j) => eq(x, c[j])), "a pair with this product");
    const S = { "(a + b) * b": [P3(a, b), b], "(a - b) * a": [P3(a, b, -1), a], "b * (a + b)": [b, P3(a, b)], "a * (a - b)": [a, P3(a, b, -1)] }[e]; return { a: near(T, X3(b.map((x) => p * x), a.map((x) => Q * x))[i]), b: near(T, X3(...S)[i]) };
  },
  "t3-vary-angle-from-both-products/exact-angle/equation": (q, T) => ({ a: near(T, Math.acos(q.params.C / Math.hypot(q.params.C, q.params.S))) }),
  "t3-vary-possible-vector-product/choose-by-perpendicular-test/equation": (q, T) => { const { a, b } = q.params; return { a: T.optionWhere(q, "a", (v) => eq(dot(v, a), 0) && eq(dot(v, b), 0)) }; },
  "t3-vary-lengths-dot-and-cross/cross-length-and-area/equation": (q, T) => { const { p, q: Q, d, k } = q.params, t = Math.acos(d / (p * Q)); return { a: near(T, p * Q * Math.sin(t)), b: near(T, tri([0, 0, 0], [k * p, 0, 0], [Q * Math.cos(t), Q * Math.sin(t), 0])) }; },
  "t3-vary-perpendicular-to-both/two-components/equation": (q, T) => {
    const { a, b, i, v } = q.params, o = [0, 1, 2].filter((j) => j !== i), [p, r] = only(T, pairs(-60, 60, (p, r) => { const n = []; n[i] = v; n[o[0]] = p; n[o[1]] = r; return dot(n, a) === 0 && dot(n, b) === 0; })); return { a: p, b: r };
  },
  "t3-vary-missing-parts-of-product/unknown-components/equation": (q, T) => { const { z, b, c } = q.params, [h, k] = only(T, pairs(-20, 20, (h, k) => { const x = X3([h, k, z], b); return x[0] === c[0] && x[1] === c[1]; })); return { a: k, b: h, c: X3([h, k, z], b)[2] }; },
  "t3-vary-smallest-triangle/parameter-for-least-area/equation": (q, T) => { const { A, B, C0, d } = q.params, S = (t) => tri(A, B, P3(C0, d, t)), e = T.extremum(S, -60, 60, "min", 12000); return { a: X3(P3(B, A, -1), P3(C0, A, -1))[0], b: near(T, e.x, 1e-3), c: near(T, e.value, 1e-4) }; },
  "t3-vary-triangular-sail/area-height-and-cost/words": (q, T) => { const { A, B, C, cost } = q.params, S = tri(A, B, C); return { a: near(T, S), b: near(T, S * cost), c: near(T, T.extremum((t) => len(P3(P3(B, P3(C, B, -1), t), A, -1)), -20, 20, "min", 8000).value) }; },
  "t3-vary-choose-parallel-plane/choose-parallel-plane/equation": (q, T) => { const { n, d } = q.params; return { a: T.optionWhere(q, "a", ([m, e]) => eq(Math.abs(dot(n, m)), len(n) * len(m)) && !eq(e / m[0], d / n[0])) }; },
  "t3-vary-plane-meets-axes/axis-crossing-values/equation": (q, T) => { const { n, d, ij } = q.params, v = ij.map((k) => bisect((x) => dot(n, [0, 1, 2].map((j) => (j === k ? x : 0))) - d, -500, 501)); return { a: near(T, v[0]), b: near(T, v[1]) }; },
  "t3-vary-point-on-which-plane/choose-point-in-plane/equation": (q, T) => ({ a: T.optionWhere(q, "a", (v) => dot(v, q.params.n) === q.params.d) }),
  "t3-vary-plane-halfway-between-points/coefficients-of-bisecting-plane/equation": (q, T) => {
    const { A, B } = q.params, f = (X) => (len(P3(X, B, -1)) ** 2 - len(P3(X, A, -1)) ** 2) / 2, c = f([0, 0, 0]), k = f([1, 0, 0]) - c; return { a: near(T, (f([0, 1, 0]) - c) / k), b: near(T, -c / k) };
  },
  "t3-vary-plane-through-line-and-point/coefficients-from-line-and-point/equation": (q, T) => { const { A, u, Q, a } = q.params, [b, c] = only(T, pairs(-12, 12, (b, c) => dot([a, b, c], u) === 0 && dot([a, b, c], Q) === dot([a, b, c], A))); return { a: b, b: dot([a, b, c], A) }; },
  "t3-vary-line-inside-plane/two-constants-for-containment/equation": (q, T) => { const { A, u, n } = q.params, k = only(T, whole(-60, 60, (k) => dot([...n, k], P3(A, u, 3)) === dot([...n, k], P3(A, u, -2)))); return { a: k, b: dot([...n, k], P3(A, u, 5)) }; },
  "t3-vary-plane-perpendicular-to-two/coefficients-then-distance/equation": (q, T) => { const { a, b, Q, k } = q.params, [y, z] = only(T, pairs(-12, 12, (y, z) => dot([k, y, z], a) === 0 && dot([k, y, z], b) === 0)), n = [k, y, z]; return { a: z, b: dot(n, Q), c: near(T, planeDist(T, n, dot(n, Q), [0, 0, 0])) }; },
  "t3-vary-corner-cut-off-by-plane/triangle-on-axes/words": (q, T) => { const { n, d } = q.params, [p, Q, r] = n.map((x) => d / x), A = [p, 0, 0], B = [0, Q, 0], C = [0, 0, r], b = len(P3(A, C, -1)), c = len(P3(A, B, -1)), a = len(P3(B, C, -1)); return { a: r, b: near(T, Math.acos((b * b + c * c - a * a) / (2 * b * c))), c: near(T, tri(A, B, C)) }; },
  "t3-vary-constant-for-parallel-line/constant-for-no-crossing/equation": (q, T) => { const { A, D, n, d } = q.params, at2 = (k, t) => dot(n, A.map((x, i) => x + t * (D[i] === "k" ? k : D[i]))) - d; return { a: only(T, whole(-60, 60, (k) => at2(k, 0) === at2(k, 1) && at2(k, 0) !== 0)) }; },
  "t3-vary-angle-with-normal/angles-from-normal-angles/words": (q, T) => { const r = PI / 180, { a, b } = q.params; return { a: near(T, Math.asin(Math.cos(a * r)) / r), b: near(T, Math.acos(Math.abs(Math.cos(b * r))) / r) }; },
  "t3-vary-relationship-of-two-planes/choose-relationship/equation": (q, T) => { const { n, m, d, e } = q.params, c = Math.abs(dot(n, m)) / (len(n) * len(m)); return { a: T.option(eq(c, 1) ? (eq(d / n[0], e / m[0]) ? "same" : "par") : eq(c, 0) ? "perp" : "line") }; },
  "t3-vary-plane-distance-from-origin/distance-to-origin/equation": (q, T) => ({ a: near(T, planeDist(T, q.params.n, q.params.d, [0, 0, 0])) }),
  "t3-vary-planes-perpendicular-or-parallel/constants-for-two-conditions/equation": (q, T) => { const { n, m, k } = q.params; return { a: only(T, whole(-60, 60, (p) => dot(n, [...m, p]) === 0)), b: only(T, whole(-60, 60, (y) => X3(n, [k * n[0], y, k * n[2]]).every((x) => x === 0))) }; },
  "t3-vary-gap-between-parallel-planes/distance-between-planes/equation": (q, T) => { const { n, Q, e } = q.params; return { a: near(T, bisect((t) => dot(n, P3(Q, n, t)) - e, -60, 60)), b: near(T, planeDist(T, n, e, Q)) }; },
  "t3-vary-planes-at-given-distance/two-values-of-constant/equation": (q, T) => { const { n, Q, D } = q.params, l = whole(-250, 250, (d) => eq(planeDist(T, n, d, Q), D, 1e-6)); T.require(l.length === 2, "two planes"); return { a: l[0], b: l[1] }; },
  "t3-vary-direction-for-given-angle/component-for-angle-with-plane/equation": (q, T) => { const { n, e, f, m } = q.params, th = { 1: PI / 6, 2: PI / 4, 3: PI / 3 }[m], l = whole(-400, 400, (k) => eq(Math.asin(Math.abs(dot(n, [k, e, f])) / (len(n) * len([k, e, f]))), th, 1e-9)); T.require(l.length === 2, "two values"); return { a: l[1] }; },
  "t3-vary-points-near-a-plane/two-points-at-distance/equation": (q, T) => { const { A, u, n, d, D } = q.params, l = whole(-60, 60, (t) => eq(planeDist(T, n, d, P3(A, u, t)), D, 1e-6)); T.require(l.length === 2, "two points"); return { a: l[0], b: near(T, len(P3(P3(A, u, l[1]), P3(A, u, l[0]), -1))) }; },
  "t3-vary-shadow-on-a-plane/projection-lengths/equation": (q, T) => { const { A, B, n } = q.params, d = dot(n, A), s = bisect((s) => dot(n, P3(B, n, s)) - d, -60, 60), F = P3(B, n, s), h = len(P3(B, F, -1)), g = len(P3(F, A, -1)); return { a: near(T, h), b: near(T, g), c: near(T, h / g) }; },
  "t3-vary-robot-arm-direction/angle-as-function/words": (q, T) => { const { n, e, f, t0, th } = q.params, g = (t) => { const v = [t, e, f], c = Math.acos(dot(n, v) / (len(n) * len(v))); return Math.abs(PI / 2 - c); }; return { a: near(T, g(t0)), b: near(T, T.extremum(g, 0, 40, "max", 8000).x, 2e-4), c: near(T, T.roots((t) => g(t) - th, 0, 40, 8000)[0]) }; },
  "t3-vary-leaning-tent/height-angle-and-volume/words": (q, T) => {
    const { A, B, C, W } = q.params, u = P3(B, A, -1), v = P3(C, A, -1), w = P3(W, A, -1), vol = Math.abs(u[0] * (v[1] * w[2] - v[2] * w[1]) - u[1] * (v[0] * w[2] - v[2] * w[0]) + u[2] * (v[0] * w[1] - v[1] * w[0])) / 6, h = (3 * vol) / tri(A, B, C); return { a: near(T, h), b: near(T, Math.asin(h / len(w))), c: near(T, vol) };
  },
};
