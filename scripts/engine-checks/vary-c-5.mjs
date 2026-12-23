// Independent verifiers for assets/js/engine/generators/vary-c-5.js: brute-force search, numerical calculus and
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
  "t3-vary-vector-of-given-length/component-of-scaled-vector/equation": (q, T) => { const { a, L, s, i } = q.params; return { a: only(T, whole(-90, 90, (x) => { const k = x / a[i]; return Math.sign(k) === s && eq(len(a.map((y) => k * y)), L, 1e-7); })) }; },
  "t3-vary-position-vector-of-divider/choose-position-vector/equation": (q, T) => {
    const { m, n } = q.params, A = [1, 5], B = [8, -2]; return { a: T.optionWhere(q, "a", ([x, y]) => { const M = A.map((v, i) => (x * v + y * B[i]) / (m + n)), am = len(M.map((v, i) => v - A[i])), mb = len(M.map((v, i) => v - B[i])); return eq(am * n, mb * m, 1e-9) && eq(am + mb, len(A.map((v, i) => v - B[i]))); }) };
  },
  "t3-vary-range-of-a-sum/least-and-greatest-length/words": (q, T) => { const { p, q: Q, m } = q.params, l = T.range(0, 360, 1).map((d) => len(add([p, 0], pol(m ? -Q : Q, (d * PI) / 180)))); return { a: near(T, Math.max(...l)), b: near(T, Math.min(...l)) }; },
  "t3-vary-fourth-corner/vertex-and-diagonal/equation": (q, T) => {
    const { A, B, C, i } = q.params, D = [0, 1, 2].map((j) => 2 * ((A[j] + C[j]) / 2) - B[j]); T.require(len(D.map((x, j) => x - A[j])) > 0 && eq(len(D.map((x, j) => x - C[j])), len(A.map((x, j) => x - B[j]))), "opposite sides"); return { a: D[i], b: near(T, len(D.map((x, j) => x - B[j]))) };
  },
  "t3-vary-combination-of-two-vectors/scalars-and-component/equation": (q, T) => { const { a, b, c } = q.params, [p, r] = only(T, pairs(-9, 9, (p, r) => [0, 1].every((i) => p * a[i] + r * b[i] === c[i]))); return { a: p, b: r, c: p * a[2] + r * b[2] }; },
  "t3-vary-parameters-for-given-length/parameters-for-given-length/equation": (q, T) => { const { a, b, L } = q.params, w = (t) => a.map((x, i) => x + t * b[i]), l = whole(-90, 90, (t) => eq(len(w(t)) ** 2, L, 1e-6)); T.require(l.length === 2, "two values"); return { a: l[0], b: w(l[1])[0] }; },
  "t3-vary-lines-inside-a-triangle/crossing-point-of-two-lines/equation": (q, T) => {
    const { p, q: Q } = q.params, A = [7, 1], B = [2, 6], F = A.map((x) => p * x), H = B.map((x) => Q * x), cr = (a, b) => a[0] * b[1] - a[1] * b[0], sub = (a, b) => a.map((x, i) => x - b[i]);
    const s = bisect((s) => cr(sub(A.map((x, i) => x + s * (H[i] - x)), B), sub(F, B)), 0, 1), X = A.map((x, i) => x + s * (H[i] - x)); return { a: near(T, Q), b: near(T, s), c: near(T, cr(A, X) / cr(A, B)) };
  },
  "t3-vary-sign-of-scalar-product/angle-type/equation": (q, T) => { const { a, b } = q.params, d2 = (len(a) ** 2 + len(b) ** 2 - len(a.map((x, i) => x - b[i])) ** 2) / 2; return { a: near(T, d2), b: T.option(Math.sign(Math.round(d2))) }; },
  "t3-vary-scalar-product-from-lengths/product-or-length/equation": (q, T) => { const { p, q: Q, t, rev } = q.params, a = [p, 0], b = pol(1, t * PI), full = pol(Q, t * PI), v = dot(a, full); return { a: near(T, rev ? v / dot(a, b) : v) }; },
  "t3-vary-pick-the-perpendicular/choose-perpendicular-vector/equation": (q, T) => ({ a: T.optionWhere(q, "a", (v) => eq(len(v.map((x, i) => x - q.params.a[i])), len(v.map((x, i) => x + q.params.a[i])))) }),
  "t3-vary-angle-with-an-axis/cosine-with-axis/equation": (q, T) => { const { a, i } = q.params, o = a.filter((x, j) => j !== i); return { a: near(T, Math.cos(Math.atan2(len(o), a[i]))) }; },
  "t3-vary-make-it-perpendicular/scalar-for-perpendicular-sum/equation": (q, T) => { const { a, b } = q.params, f = (k) => dot(a.map((x, i) => x + k * b[i]), b); return { a: f(0), b: near(T, bisect(f, -200, 200)) }; },
  "t3-vary-right-angle-in-triangle/vertex-and-area/equation": (q, T) => {
    const P = q.params.pts, d = (i, j) => len(P[i].map((x, k) => x - P[j][k])), S = [d(1, 2), d(0, 2), d(0, 1)], r = only(T, [0, 1, 2].filter((i) => eq(S[i] ** 2, S[(i + 1) % 3] ** 2 + S[(i + 2) % 3] ** 2, 1e-7))), h = (S[0] + S[1] + S[2]) / 2; return { a: T.option(r), b: near(T, Math.sqrt(h * (h - S[0]) * (h - S[1]) * (h - S[2]))) };
  },
  "t3-vary-angle-direction-mistake/find-error-then-correct/equation": (q, T) => { const { A, B, C, atA } = q.params, d = (X, Y) => len(X.map((x, i) => x - Y[i])), a = d(B, C), c = d(A, B), b = d(A, C); return { a: T.option(atA ? "start" : "turn"), b: near(T, (a * a + c * c - b * b) / (2 * a * c)) }; },
  "t3-vary-component-from-angle/component-for-given-angle/equation": (q, T) => { const { u, d, e, m } = q.params, th = { 1: PI / 3, 2: PI / 4, 3: PI / 6 }[m], r = T.roots((t) => dot(u, [t, d, e]) - Math.cos(th) * len(u) * len([t, d, e]), -500.013, 500, 100003); return { a: near(T, only(T, r)) }; },
  "t3-vary-diagonals-of-a-box/angle-then-height-for-right-angle/words": (q, T) => {
    const { a, b, c } = q.params, d2 = a * a + b * b + c * c, cosT = (h) => { const L = (a * a + b * b + h * h) / 4; return (2 * L - (b * b + h * h)) / (2 * L); }; // triangle at the centre of the box, opposite the edge [GA] of length sqrt(b^2 + c^2)
    return { a: near(T, -cosT(c) * d2), b: near(T, Math.abs(cosT(c))), c: near(T, bisect(cosT, 1e-6, 60)) };
  },
  "t3-vary-view-of-two-markers/angle-at-moving-point/words": (q, T) => {
    const { A, B, k, t0 } = q.params, d = (X, Y) => len(X.map((x, i) => x - Y[i])), f = (t) => { const C = [t, 0, k], a = d(C, A), b = d(C, B), c = d(A, B); return Math.acos((a * a + b * b - c * c) / (2 * a * b)); }, r = T.roots((t) => f(t) - PI / 2, 0, 80, 8000); T.require(r.length === 2, "two right angles"); return { a: near(T, f(t0)), b: near(T, r[0]), c: near(T, r[1] - r[0]) };
  },
  "t3-vary-another-equation-of-line/choose-equivalent-line/equation": (q, T) => { const { A, d } = q.params, on = (X) => { const s = (X[0] - A[0]) / d[0]; return X.every((x, i) => eq(x, A[i] + s * d[i])); }; return { a: T.optionWhere(q, "a", ([p, u]) => on(p) && on(p.map((x, i) => x + u[i]))) }; },
  "t3-vary-read-a-moving-point/speed-and-coordinate/words": (q, T) => { const { A, v, t, i } = q.params, r = (s) => A.map((x, j) => x + s * v[j]); return { a: near(T, len(r(5).map((x, j) => x - r(4)[j]))), b: r(t)[i] }; },
  "t3-vary-match-cartesian-line/choose-cartesian-equations/equation": (q, T) => { const { A, d } = q.params; return { a: T.optionWhere(q, "a", ([p, u]) => [0, 1, -2.5].every((t) => { const X = A.map((x, i) => x + t * d[i]), e = X.map((x, i) => (x - p[i]) / u[i]); return eq(e[0], e[1]) && eq(e[1], e[2]); })) }; },
  "t3-vary-missing-coordinates-on-line/two-unknown-coordinates/equation": (q, T) => { const { A, d, i, v } = q.params, t = only(T, whole(-30, 30, (t) => A[i] + t * d[i] === v)), o = [0, 1, 2].filter((x) => x !== i).map((j) => A[j] + t * d[j]); return { a: o[0], b: o[1] }; },
  "t3-vary-line-closest-to-origin/parameter-and-distance/equation": (q, T) => { const { A, d } = q.params, e = T.extremum((t) => len(A.map((x, i) => x + t * d[i])), -40, 40, "min", 8000); return { a: near(T, e.x, 1e-3), b: near(T, e.value) }; },
  "t3-vary-line-through-a-floor/coordinates-at-zero-height/equation": (q, T) => { const { A, B, k } = q.params, X = (t) => A.map((x, i) => x + t * (B[i] - x)), t = bisect((t) => X(t)[k], -50, 50), o = [0, 1, 2].filter((x) => x !== k); return { a: near(T, X(t)[o[0]]), b: near(T, X(t)[o[1]]) }; },
  "t3-vary-two-robots-meet/meeting-time-and-unknown-speed/words": (q, T) => { const { A, B, u, w, i } = q.params, j = 1 - i, [t, k] = only(T, pairs(-20, 20, (t, k) => t > 0 && A[i] + t * u[i] === B[i] + t * w && A[j] + t * u[j] === B[j] + t * k)); return { a: t, b: k }; },
  "t3-vary-equal-distance-point/parameter-for-equal-distances/equation": (q, T) => { const { A, d, B, C } = q.params, D = (t, X) => len(A.map((x, i) => x + t * d[i] - X[i])), t = only(T, whole(-60, 60, (t) => eq(D(t, B), D(t, C)))); return { a: t, b: near(T, D(t, B)) }; },
  "t3-vary-reflect-point-in-line/foot-image-and-area/equation": (q, T) => {
    const { A, d, Q, i } = q.params, X = (t) => A.map((x, j) => x + t * d[j]), dist = (P, R) => len(P.map((x, j) => x - R[j])), t = only(T, whole(-60, 60, (t) => dist(X(t), Q) < dist(X(t + 0.5), Q) && dist(X(t), Q) < dist(X(t - 0.5), Q))), F = X(t), C = F.map((x, j) => 2 * x - Q[j]);
    T.require([0, 2, -3].every((s) => eq(dist(X(s), C), dist(X(s), Q))), "an image in the line"); const a = dist(Q, C), b = dist(A, C), c = dist(A, Q), h = (a + b + c) / 2; return { a: t, b: C[i], c: near(T, Math.sqrt(h * (h - a) * (h - b) * (h - c)), 1e-5) };
  },
  "t3-vary-time-inside-range/distance-and-time-in-range/words": (q, T) => { const { A, v, t0, R } = q.params, f = (t) => len(A.map((x, i) => x + t * v[i])), r = T.roots((t) => f(t) - R, 0, 80, 8000); T.require(r.length === 2, "two times"); return { a: near(T, f(t0)), b: near(T, T.extremum(f, 0, 80, "min", 8000).value), c: near(T, r[1] - r[0]) }; },
  "t3-vary-edges-of-a-cube/choose-relationship-in-figure/graph": (q, T) => {
    const { l, m } = q.params, X = (L, t) => L[0].map((x, i) => x + t * (L[1][i] - x)), hit = pairs(-12, 12, (a, b) => X(l, a / 2).every((x, i) => eq(x, X(m, b / 2)[i]))).length, D = (L) => L[1].map((x, i) => x - L[0][i]), p = Math.abs(dot(D(l), D(m))) - len(D(l)) * len(D(m)); return { a: T.option(eq(p, 0) ? "parallel" : hit ? "meet" : "skew") };
  },
  "t3-vary-third-equation-decides/third-coordinate-and-relationship/equation": (q, T) => {
    const { A, B, u, v } = q.params, [s, t] = only(T, pairs(-20, 20, (s, t) => [0, 1].every((i) => A[i] + s * u[i] === B[i] + t * v[i]))); return { a: A[2] + s * u[2], b: T.option(A[2] + s * u[2] === B[2] + t * v[2] ? "meet" : "skew") };
  },
  "t3-vary-set-up-the-crossing/choose-equations/words": (q, T) => {
    // each side of each written equation must be a coordinate of a point on that line
    const { A, B, u, v } = q.params, val = (e, s, t) => new Function("s", "t", `return ${e.replace(/(\d)([st])/g, "$1*$2")}`)(s, t);
    return { a: T.optionWhere(q, "a", (k, i, o) => o.split("$ and $").every((e, c) => { const [l, r] = e.replace(/\$/g, "").split(" = "); return [[2, 5], [-1, 3]].every(([s, t]) => val(l, s, t) === A[c] + s * u[c] && val(r, s, t) === B[c] + t * v[c]); })) };
  },
  "t3-vary-height-for-crossing/constant-for-intersection/equation": (q, T) => { const { A, B, u, v } = q.params, [s, t] = only(T, pairs(-20, 20, (s, t) => [0, 1].every((i) => A[i] + s * u[i] === B[i] + t * v[i]))); return { a: s, b: A[2] + s * u[2] - t * v[2] }; },
  "t3-vary-perpendicular-and-meeting/two-constants/equation": (q, T) => { const { A, B, u, v } = q.params, p = only(T, whole(-60, 60, (p) => dot(u, [...v, p]) === 0)), [s, t] = only(T, pairs(-20, 20, (s, t) => [0, 1].every((i) => A[i] + s * u[i] === B[i] + t * v[i]))); return { a: p, b: A[2] + s * u[2] - t * p }; },
  "t3-vary-paths-cross-but-when/times-at-crossing-point/words": (q, T) => { const { A, B, u, v } = q.params, [s, t] = only(T, pairs(-20, 20, (s, t) => [0, 1, 2].every((i) => A[i] + s * u[i] === B[i] + t * v[i]))); return { a: s, b: T.option(s === t ? "yes" : "no") }; },
  "t3-vary-gap-between-parallel-lines/constant-foot-and-distance/equation": (q, T) => {
    const { A, B, d, m } = q.params, k = only(T, whole(-60, 60, (k) => k * d[0] === m * d[0] * d[2])), D = (s, t) => len(A.map((x, i) => x + s * d[i] - B[i] - t * m * d[i])), e = T.extremum((s) => D(s, 0), -40, 40, "min", 8000); return { a: k, b: near(T, e.x, 1e-3), c: near(T, T.extremum((s) => D(s, 1.3), -40, 40, "min", 8000).value) };
  },
  "t3-vary-two-cables-from-a-joint/joint-angle-and-gap/words": (q, T) => {
    const { A, B, u, v, p, q: Q, i } = q.params, [s] = only(T, pairs(-20, 20, (s, t) => [0, 1, 2].every((j) => A[j] + s * u[j] === B[j] + t * v[j]))), g = Math.sign(dot(u, v)), U = u.map((x) => (p * x) / len(u)), W = v.map((x) => (g * Q * x) / len(v)), h = len(U.map((x, j) => x - W[j])); return { a: A[i] + s * u[i], b: near(T, Math.acos((p * p + Q * Q - h * h) / (2 * p * Q))), c: near(T, h) };
  },
};
