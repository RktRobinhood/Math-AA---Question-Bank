// Independent verifiers for assets/js/engine/generators/vary-b-4.js: derivatives are numerical, integrals are
// numerical sums, and unknown constants are found by trying values.
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what) => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const near = (a, b, tol = 1e-5) => Math.abs(a - b) < tol * (1 + Math.abs(b));
// value of a polynomial, highest power first
const at = (c) => (x) => { let s = 0, p = 1; for (let i = c.length - 1; i >= 0; i--) { s += c[i] * p; p *= x; } return s; };
const slope = (f, x, h = 1e-4) => (8 * (f(x + h) - f(x - h)) - (f(x + 2 * h) - f(x - 2 * h))) / (12 * h);
const rises = (T, f, a, b) => { for (let i = 0; i < 40; i++) if (f(a + ((b - a) * (i + 1)) / 40) <= f(a + ((b - a) * i) / 40)) return false; return true; };
const zeros = (T, g, a, b, n = 2003) => T.roots(g, a, b, n);

export default {
  "t5-vary-units-of-rate/choose-units/words": (q, T) => { const { uy, up } = q.params; T.require(q.stem.includes(uy), "unit in the words"); return { a: T.index(q.parts[0].answer.options.indexOf(`${uy} per ${up}`)) }; },
  "t5-vary-compare-steepness/point-by-gradient/graph": (q, T) => {
    const f = (x) => T.evalGraph(q.graph.functions[0].fn, x), g = q.parts[0].answer.values.map((x) => slope(f, x)), t = { "equal to zero": (v) => Math.abs(v) < 0.01, positive: (v) => v > 0.05, negative: (v) => v < -0.05, "the greatest": (v) => v === Math.max(...g) }[q.params.word];
    T.require(q.graph.points.every((p) => near(f(p.x), p.y)), "points on the curve"); const s = g.slice().sort((a, b) => b - a); if (q.params.word === "the greatest") T.require(s[0] > 1.25 * s[1], "clearly steepest"); return { a: T.index(only(T, g.map((v, i) => (t(v) ? i : -1)).filter((i) => i >= 0), "point")) };
  },
  "t5-vary-average-rate/average-rate-in-context/words": (q, T) => { const { a, b, p, q: r } = q.params; return { a: T.bisect((m) => p + m * (b - a) - r, -200, 200) }; },
  "t5-vary-gradient-pattern/pattern-of-gradients/table": (q, T) => {
    const { a, b, n } = q.params, f = (x) => a * x * x + b * x, row = q.table.rows[0].slice(1).map((s) => Number(s.replace(/\$/g, ""))); T.require(row.every((v, i) => near(v, (f(i + 1.001) - f(i + 1)) / 0.001, 1e-6)), "chord gradients");
    const g = row.map(Math.round); return { a: g[0], b: g[1] - g[0], c: g[0] - (g[1] - g[0]), d: T.approx(slope(f, n), 1e-5) };
  },
  "t5-vary-small-step-estimate/estimate-next-value/words": (q, T) => { const { a, v, r, h } = q.params, line = (t) => v + r * (t - a); return { a: T.optionWhere(q, "a", ([s, k]) => k === "at" && s * (line(a + 1) - line(a)) > 0), b: line(a + h) }; },
  "t5-vary-rate-equals-average/x-where-rates-agree/equation": (q, T) => { const { a, b, p, q: r } = q.params, f = (x) => b * x + a / x, m = (f(r) - f(p)) / (r - p); return { a: m, b: T.approx(only(T, zeros(T, (x) => slope(f, x) - m, 0.5, r + 5), "x"), 1e-5) }; },
  "t5-vary-function-from-chord/values-from-chord-expression/equation": (q, T) => {
    // the quadratic through A whose chords have the given gradients
    const { a, p, m, v, x } = q.params, b = m - 2 * a * p, f = at([a, b, v - a * p * p - b * p]); T.require([0.5, 1, -2, 3].every((h) => near((f(p + h) - f(p)) / h, m + a * h)), "chord gradients"); return { a: T.approx(slope(f, p), 1e-5), b: f(p + x), c: f(0) };
  },
  "t5-vary-cooling-rates/time-for-given-rate/words": (q, T) => { const { a, b, k, n, r } = q.params, f = (t) => a + b * Math.exp(-k * t); return { a: (f(n) - f(0)) / n, b: T.approx(slope(f, 0), 1e-6), c: T.approx(T.bisect((t) => slope(f, t) + r, 0, 200), 1e-4) }; },
  "t5-vary-decreasing-from-curve/interval-ends-from-curve/graph": (q, T) => { const f = (x) => T.evalGraph(q.graph.functions[0].fn, x), z = zeros(T, (x) => slope(f, x), -6.01, 6); T.require(z.length === 2, "two turning points"); return { a: T.approx(z[0], 1e-5), b: T.approx(z[1], 1e-5) }; },
  "t5-vary-symbols-for-behaviour/choose-symbol-statement/words": (q, T) => ({ a: T.optionWhere(q, "a", ([d, s]) => d === 1 && s === (q.stem.includes("horizontal") ? 0 : q.stem.includes("increasing") ? 1 : -1)) }),
  "t5-vary-sign-table-of-derivative/interval-from-sign-table/table": (q, T) => {
    const { p, q: r, s, want } = q.params, f = (x) => s * (x ** 3 / 3 - ((p + r) * x * x) / 2 + p * r * x), S = { out: (x) => x < p || x > r, in: (x) => x > p && x < r, left: (x) => x < r, right: (x) => x > p }, xs = whole(-15 * 4, 15 * 4, () => true).map((i) => i / 4 + 0.1);
    return { a: T.optionWhere(q, "a", (k) => xs.every((x) => S[k](x) === (slope(f, x) * want > 0))) };
  },
  "t5-vary-coefficients-from-interval/b-and-c-from-interval/equation": (q, T) => {
    const { p, q: r, s } = q.params, hits = []; for (let b = -60; b <= 60; b++) for (let c = -200; c <= 200; c++) { const g = (x) => 3 * s * x * x + 2 * b * x + c; if (g(p) === 0 && g(r) === 0) hits.push([b, c]); }
    const [b, c] = only(T, hits, "pair"), f = at([s, b, c, 0]); T.require(rises(T, (x) => -s * f(x), p, r) && rises(T, (x) => s * f(x), r, r + 4), "interval"); return { a: p, b, c };
  },
  "t5-vary-missing-half-of-solution/find-missing-interval/words": (q, T) => {
    const { c, q: r, u, w } = q.params, f = at(c), z = zeros(T, (x) => slope(f, x), -20.03, 20); T.require(z.length === 2 && near(z[1], r) && rises(T, f, r, r + 9) && rises(T, f, z[0] - 9, z[0]) && !rises(T, f, z[0], z[0] + 0.5), "shape"); return { a: T.option(near(slope(f, u), 0, 1e-4) && near(slope(f, w), 0, 1e-4) ? (q.stem.includes(`for $${u} < x < ${w}$`) ? "dir" : "part") : "roots"), b: T.approx(z[0], 1e-5) };
  },
  "t5-vary-fall-then-rise/time-decrease-stops/words": (q, T) => { const { A, k, b } = q.params, f = (t) => A * Math.exp(-k * t) + b * t, m = T.extremum(f, 0, 40, "min", 4000); return { a: T.approx(m.x, 1e-3), b: T.approx(m.value, 1e-6), c: T.approx(T.bisect((t) => f(t) - A, m.x, 300), 1e-6) }; },
  "t5-vary-fraction-as-power/rewrite-as-power/equation": (q, T) => { const { a, d, n } = q.params; return { a: T.optionWhere(q, "a", ([c, p]) => [0.7, 1.3, 2].every((x) => near(c * Math.exp(p * Math.log(x)), a / (d * Array(n).fill(x).reduce((s, v) => s * v, 1)), 1e-9))) }; },
  "t5-vary-find-wrong-term/wrong-term-in-derivative/equation": (q, T) => { const { T: t, got } = q.params, bad = t.map(([k, p], i) => ([0.8, 1.7].every((x) => near(slope((u) => k * u ** p, x), got[i][0] * x ** got[i][1], 1e-6)) ? -1 : p)).filter((p) => p >= 0); return { a: T.option(only(T, bad, "wrong term")) }; },
  "t5-vary-power-backwards/a-and-n-from-derivative/equation": (q, T) => {
    const { b, m } = q.params, hits = []; for (let a = -12; a <= 12; a++) for (let n = -8; n <= 9; n++) if (a && n && [0.9, 1.4].every((x) => near(slope((u) => a * u ** n, x), b * x ** m, 1e-6))) hits.push([a, n]); const [a, n] = only(T, hits, "pair"); return { a: n, b: a };
  },
  "t5-vary-expand-then-differentiate/coefficients-after-expanding/equation": (q, T) => {
    const { a, b, c, k, sq } = q.params, f = (x) => (sq ? x * (x + b) * (x + b) : x * (a * x + b) * (x + c)), g = (x) => slope(f, x, 1e-2); return { a: T.approx((g(1) - g(-1)) / 2, 1e-6), b: T.approx(g(0), 1e-6), c: T.approx(g(k), 1e-6) };
  },
  "t5-vary-rate-of-geometric-formula/rate-with-respect-to-radius/words": (q, T) => { const { c, d, n, r0, N } = q.params, f = (r) => (c * Math.PI * r ** n) / d; return { a: T.approx(slope(f, r0), 1e-4), b: T.approx(T.bisect((r) => slope(f, r) - N * Math.PI, 0.5, 40), 1e-5) }; },
  "t5-vary-equal-gradients-two-curves/x-where-gradients-match/equation": (q, T) => {
    const { a, b, c, n, x0 } = q.params, f = (x) => a * x ** 3 - b * x, g = (x) => c / x ** n, z = zeros(T, (x) => slope(f, x) - slope(g, x), 0.1, 12, 6001); T.require(z.length === 2, "two values"); return { a: T.approx(slope(f, x0), 1e-6), b: T.approx(z[1], 1e-4), c: T.approx(Math.abs(f(z[1]) - g(z[1])), 1e-4) };
  },
  "t5-vary-gradient-of-normal/normal-gradient-from-derivative/equation": (q, T) => { const { n, d } = q.params, t = Math.atan2(n, d) + Math.PI / 2; return { a: n / d, b: T.approx(Math.tan(t), 1e-9) }; },
  "t5-vary-choose-tangent/tangent-equation-from-values/equation": (q, T) => { const { a, b, m } = q.params; return { a: T.optionWhere(q, "a", ([k, c]) => k * a + c === b && k * (a + 1) + c - b === m) }; },
  "t5-vary-lines-at-turning-point/horizontal-and-vertical-lines/words": (q, T) => { const { a, b } = q.params, f = (x) => b + 2 * (x - a) ** 2; T.require(Math.abs(slope(f, a)) < 1e-6, "turning point"); return { a: f(a), b: a }; },
  "t5-vary-which-line-is-normal/normal-from-tangent/graph": (q, T) => {
    const { a, b } = q.params, [f, t] = q.graph.functions.map((h) => (x) => T.evalGraph(h.fn, x)), m = slope(f, a); T.require(near(f(a), b) && near(t(a), b) && near(slope(t, a), m), "tangent touches"); return { a: T.optionWhere(q, "a", ([k, c]) => near(k * a + c, b) && near(k * m, -1)) };
  },
  "t5-vary-tangent-through-two-points/derivative-then-normal/words": (q, T) => {
    const { a, b, p, B } = q.params, k = only(T, whole(-300, 300, (k) => (0 - a) * (p - a) + (k - b) * (B - b) === 0), "k"); return { a: T.bisect((m) => (b + m * (p - a) - B) * (p > a ? 1 : -1), -50, 50), b: k };
  },
  "t5-vary-two-tangents-meet/meeting-point-of-tangents/equation": (q, T) => {
    const { a, b, c, p, q: r } = q.params, f = at([a, b, c]), L = (t) => { const m = slope(f, t); return [m, f(t) - m * t]; }, u = L(p), v = L(r); T.require(q.stem.includes("y = "), "stem"); return { a: T.approx(v[0], 1e-6), b: T.approx(v[1], 1e-6), c: T.approx(T.bisect((x) => (u[0] * x + u[1] - v[0] * x - v[1]) * (u[0] > v[0] ? 1 : -1), -60, 60), 1e-5) };
  },
  "t5-vary-tangent-through-origin/contact-point/equation": (q, T) => { const f = at(q.params.c), t = only(T, zeros(T, (x) => f(x) - x * slope(f, x), 0.013, 12), "point"); return { a: T.approx(t, 1e-5), b: T.approx(slope(f, t), 1e-4), c: T.approx(f(t), 1e-4) }; },
  "t5-vary-normal-cuts-curve-again/second-meeting-point/equation": (q, T) => {
    const { a, b, c, p } = q.params, f = at([a, b, c]), m = -1 / slope(f, p), z = zeros(T, (x) => f(x) - f(p) - m * (x - p), -30.017, 30.013, 30001).filter((x) => Math.abs(x - p) > 0.01), x = only(T, z, "point"); return { a: T.approx(m, 1e-6), b: T.approx(x, 1e-4), c: T.approx(Math.hypot(x - p, f(x) - f(p)), 1e-4) };
  },
  "t5-vary-leaving-along-tangent/landing-point-of-tangent/words": (q, T) => {
    const { a, b, c, p } = q.params, f = at([a, b, c]), m = slope(f, p), x = T.bisect((x) => -(f(p) + m * (x - p)), p, 500); T.require(whole(0, 200, (i) => f(i / 10) <= 0).length === 0, "above the ground"); return { a: T.approx((Math.atan2(f(p), x - p) * 180) / Math.PI, 1e-4), b: f(p), c: T.approx(x, 1e-4) };
  },
  "t5-vary-not-an-antiderivative/odd-one-out/equation": (q, T) => { const { a, n } = q.params, g = (x) => a * n * x ** (n - 1); return { a: T.optionWhere(q, "a", ([c, m, k]) => ![0.6, 1.5].every((x) => near(slope((u) => c * u ** m + k, x), g(x), 1e-6))) }; },
  "t5-vary-integral-from-shape/area-of-trapezium/graph": (q, T) => ({ a: T.approx(T.integrate((x) => T.evalGraph(q.graph.functions[0].fn, x), q.params.a, q.params.b), 1e-7) }),
  "t5-vary-integral-for-region/choose-area-expression/graph": (q, T) => {
    const { c, a, q: r } = q.params, g = q.graph, f = (x) => T.evalGraph(g.functions[0].fn, x), A = T.integrate(f, ...g.regions[0].x); T.require(near(g.regions[0].x[0], a) && Math.abs(f(r)) < 1e-9 && near(f(1), at(c)(1)), "region"); return { a: T.optionWhere(q, "a", ([l, h, d, n]) => near((n ? -1 : 1) * T.integrate(d ? (x) => slope(f, x) : f, l, h), A, 1e-4)) };
  },
  "t5-vary-amount-from-rate/total-from-rate/words": (q, T) => { const { R, T: t, V0 } = q.params, v = T.integrate(at(R), 0, t); return { a: T.approx(v, 1e-6), b: T.approx(V0 + v, 1e-6) }; },
  "t5-vary-coefficient-from-area/k-from-area/equation": (q, T) => { const { n, a, A, b } = q.params, k = only(T, whole(1, 50, (k) => near(T.integrate((x) => k * x ** n, 0, a), A[0] / A[1], 1e-6)), "k"); return { a: k, b: T.approx(T.integrate((x) => k * x ** n, a, b), 1e-5) }; },
  "t5-vary-two-points-fix-the-curve/constants-from-two-points/equation": (q, T) => {
    const { a, p, q: r, fp, fq, n } = q.params, k = only(T, whole(-60, 60, (k) => near(fp + T.integrate((x) => 3 * a * x * x + k, p, r, 400), fq, 1e-6)), "k"), g = (x) => 3 * a * x * x + k; return { a: k, b: T.approx(fp + T.integrate(g, p, 0, 400), 1e-6), c: T.approx(fp + T.integrate(g, p, n, 400), 1e-6) };
  },
};
