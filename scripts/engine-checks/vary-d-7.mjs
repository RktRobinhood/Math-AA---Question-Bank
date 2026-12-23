// Independent verifiers for assets/js/engine/generators/vary-d-7.js: lines and motion are followed point by point,
// angles come from side lengths, areas from Heron's formula, and distances from a search along the line.
const near = (T, v, rel = 1e-5) => T.approx(v, rel * Math.max(1, Math.abs(v)));
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what) => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const eq = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;
const at = (a, d, t) => a.map((x, i) => x + t * d[i]), dist = (a, b) => Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0)), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
// three points on one line: the longest distance is the sum of the other two
const inLine = (p, q, r) => { const [a, b, c] = [dist(p, q), dist(q, r), dist(p, r)].sort((x, y) => x - y); return eq(a + b, c, 1e-7); };
const heron = (A, B, C) => { const a = dist(B, C), b = dist(A, C), c = dist(A, B), s = (a + b + c) / 2; return Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c))); };
const angle = (A, B, C) => { const a = dist(B, C), c = dist(A, B), b = dist(A, C); return (Math.acos((a * a + c * c - b * b) / (2 * a * c)) * 180) / Math.PI; };
// whole parameters at which two lines agree in their first two components
const meetPlan = (T, a, d, b, e) => { const f = []; for (let s = -20; s <= 20; s++) for (let t = -20; t <= 20; t++) if ([0, 1].every((i) => a[i] + s * d[i] === b[i] + t * e[i])) f.push([s, t]); return only(T, f, "crossing"); };
const slope = (f, t, h = 1e-4) => (f(t + h) - f(t - h)) / (2 * h);

export default {
  "t3-vary-ai-which-line-equation/choose-the-equation/equation": (q, T) => { const { a, d } = q.params, b = at(a, d, 1); return { a: T.optionWhere(q, "a", ([p, v]) => [0, 1].every((t) => { const x = at(p, v, t); return inLine(a, b, x); })) }; },
  "t3-vary-ai-parameter-of-a-point/parameter-then-missing-coordinate/equation": (q, T) => { const { a, d, x } = q.params, t = only(T, whole(-30, 30, (t) => a[0] + t * d[0] === x), "parameter"); return { a: t, b: at(a, d, t)[2] }; },
  "t3-vary-ai-parallel-line-choice/choose-a-parallel-line/equation": (q, T) => {
    const { a, d } = q.params; // parallel: the join of matching points can be made constant, so the distance between the lines never changes
    const gap = (p, v, t) => { const x = at(p, v, t), n = dot(d, d), s = dot(x.map((z, i) => z - a[i]), d) / n; return dist(x, at(a, d, s)); };
    return { a: T.optionWhere(q, "a", ([p, v]) => eq(gap(p, v, 0), gap(p, v, 3), 1e-7) && eq(gap(p, v, 0), gap(p, v, -5), 1e-7) && gap(p, v, 0) > 1e-7) };
  },
  "t3-vary-ai-crossing-a-floor/parameter-and-point-at-zero-height/words": (q, T) => { const { a, d, i } = q.params, t = only(T, whole(-50, 50, (t) => at(a, d, t)[2] === 0), "time"); return { a: t, b: at(a, d, t)[i] }; },
  "t3-vary-ai-spacing-on-a-line/parameters-at-a-given-distance/equation": (q, T) => { const { a, d, m, n, k, t0 } = q.params; return { a: near(T, dist(at(a, d, m), at(a, d, n))), b: Math.max(...whole(-30, 30, (t) => eq(dist(at(a, d, t), at(a, d, t0)), k))) }; },
  "t3-vary-ai-line-as-gradient/gradient-and-intercept-from-a-vector-line/equation": (q, T) => { const { a, d } = q.params, p = at(a, d, 1), r = at(a, d, 5), m = (r[1] - p[1]) / (r[0] - p[0]), t = T.bisect((t) => at(a, d, t)[0], -50, 50); return { a: near(T, m), b: near(T, at(a, d, t)[1]), c: near(T, t) }; },
  "t3-vary-ai-constant-for-meeting/constant-that-makes-lines-meet/equation": (q, T) => { const { a, d, b, e } = q.params, [s, t] = meetPlan(T, a, d, b, e), P = at(a, d, s); return { a: s, b: P[2] - t * e[2], c: P[0] }; },
  "t3-vary-ai-one-pipe-above-another/gap-where-lines-cross-on-a-plan/words": (q, T) => { const { a, d, b, e } = q.params, [s, t] = meetPlan(T, a, d, b, e), g = at(a, d, s)[2] - at(b, e, t)[2]; return { a: s, b: Math.abs(g), c: T.option(g > 0 ? "first" : g < 0 ? "second" : "meet") }; },
  "t3-vary-ai-compass-direction/direction-from-velocity-signs/words": (q, T) => {
    const { v, n } = q.params, bearing = ((90 - (Math.atan2(v[1], v[0]) * 180) / Math.PI) + 360) % 360; let e = 0, m = 0; for (let i = 0; i < n; i++) { e += v[0]; m += v[1]; } return { a: T.option(Math.round(bearing / 45) % 8), b: Math.abs(v[0] ? e : m) };
  },
  "t3-vary-ai-speed-in-the-air/height-and-speed/words": (q, T) => { const { a, v, t } = q.params; let p = a.slice(); for (let i = 0; i < t; i++) { p = at(p, v, 1); T.require(p[2] > 0, "above the ground"); } return { a: p[2], b: near(T, dist(a, p) / t) }; },
  "t3-vary-ai-velocity-from-two-fixes/velocity-components-from-positions/table": (q, T) => { const { t1, t2, a, b } = q.params, f = (i) => only(T, whole(-30, 30, (v) => { let x = a[i]; for (let t = t1; t < t2; t++) x += v; return x === b[i]; }), "component"); return { a: f(0), b: f(1) }; },
  "t3-vary-ai-due-north-of-a-light/time-in-line-with-a-lighthouse/words": (q, T) => {
    const { a, v, l, i } = q.params, t = only(T, whole(0, 60, (t) => at(a, v, t)[i] === l[i]), "time"), p = at(a, v, t); return { a: t, b: near(T, dist(p, l)), c: T.option(i ? (p[0] < l[0] ? "west" : "east") : p[1] < l[1] ? "south" : "north") };
  },
  "t3-vary-ai-velocity-for-a-meeting/unknown-velocity-for-a-collision/words": (q, T) => { const { a, u, b, wx } = q.params, t = only(T, whole(1, 60, (t) => a[0] + t * u[0] === b[0] + t * wx), "time"), k = only(T, whole(-60, 60, (k) => a[1] + t * u[1] === b[1] + t * k), "k"); return { a: t, b: k, c: near(T, Math.hypot(wx, k)) }; },
  "t3-vary-ai-turning-of-a-path/direction-of-a-variable-velocity/words": (q, T) => { const { b, c, d, t2 } = q.params, y = (t) => c * t * t - b * t + d, t = T.bisect((t) => slope(y, t), 0, 40); return { a: T.approx(slope(y, t2), 1e-4), b: T.approx(t, 1e-4), c: T.approx(Math.abs(y(t)), 1e-4) }; },
  "t3-vary-ai-which-is-perpendicular/choose-the-perpendicular-vector/equation": (q, T) => { const v = q.params.v, z = [0, 0, 0]; return { a: T.optionWhere(q, "a", (u) => eq(dist(u, v) ** 2, dist(u, z) ** 2 + dist(v, z) ** 2, 1e-7)) }; },
  "t3-vary-ai-sign-of-the-product/type-of-angle-from-the-sign/equation": (q, T) => { const { a, b } = q.params, z = [0, 0, 0], v = (dist(a, z) ** 2 + dist(b, z) ** 2 - dist(a, b) ** 2) / 2, t = angle(a, z, b); return { a: near(T, v), b: T.option(eq(t, 90, 1e-6) ? 0 : t > 90 ? -1 : 1) }; },
  "t3-vary-ai-area-from-given-product/areas-from-a-vector-product/equation": (q, T) => { const m = dist(q.params.w, [0, 0, 0]); return { a: near(T, m), b: near(T, m / 2) }; },
  "t3-vary-ai-part-along-a-direction/component-in-a-direction/words": (q, T) => {
    const { a, b } = q.params, z = [0, 0, 0], t = T.extremum((t) => dist(a, at(z, b, t)) ** 2, -20, 20, "min").x, foot = at(z, b, t); return { a: T.approx(Math.sign(t) * dist(foot, z), 1e-3), b: T.approx(dist(a, foot), 1e-3) };
  },
  "t3-vary-ai-angle-at-a-corner/angle-of-a-triangle-from-points/equation": (q, T) => {
    const { A, B, C } = q.params, P = { A, B, C }, t = angle(A, B, C), z = [0, 0, 0], v = (s) => P[s[1]].map((x, i) => x - P[s[0]][i]);
    return { a: T.optionWhere(q, "a", (k) => { const [u, w] = k.split(",").map(v); return eq(angle(u, z, w), t, 1e-6); }), b: near(T, t) };
  },
  "t3-vary-ai-lost-component/missing-component-of-a-vector-product/equation": (q, T) => {
    const { a, i, w, m } = q.params, full = (k) => w.map((x, j) => (j === i ? k : x)), k = only(T, whole(-120, 120, (k) => eq(dist(full(k), a) ** 2, dot(full(k), full(k)) + dot(a, a), 1e-7)), "k"); let s = 0; for (let j = 0; j < m; j++) s -= k; return { a: 0, b: k, c: s };
  },
  "t3-vary-ai-height-from-area/height-of-a-triangle-from-a-vector-product/equation": (q, T) => {
    const { A, B, C } = q.params, area = heron(A, B, C), sh = (P, Q) => P[1] * Q[2] - P[2] * Q[1]; T.require(area > 0, "a triangle"); // twice the signed area of the shadow on the yz-plane
    return { a: sh(A, B) + sh(B, C) + sh(C, A), b: near(T, area), c: T.approx(Math.sqrt(T.extremum((t) => dist(C, A.map((x, i) => x + t * (B[i] - x))) ** 2, -30, 30, "min").value), 1e-3) };
  },
};
