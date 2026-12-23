// Independent verifiers for assets/js/engine/generators/vary-d-6.js: angles are measured by turning small steps or by
// scanning graphs, transformations are applied point by point, vector unknowns are found by search.
const near = (T, v, rel = 1e-5) => T.approx(v, rel * Math.max(1, Math.abs(v)));
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what) => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const eq = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;
const PI = Math.PI, dist = (a, b) => Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0));
const mat = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0))), on = (A, v) => [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]];
const near2 = (u, v, tol = 1e-7) => u.every((x, i) => Math.abs(x - v[i]) < tol);
// all x in [0, end] with g(x) = 0, from sign changes on a fine grid
const roots = (T, g, end) => { const N = 4001, z = []; for (let i = 0; i < N; i++) { const a = (i * end) / N, b = ((i + 1) * end) / N; if (g(a) === 0) z.push(a); else if (g(a) * g(b) < 0) z.push(T.bisect(g, a, b)); } return z; };
// area under two rays: a sector as many thin triangles
const fan = (r, t, n = 20000) => (n * r * r * Math.sin(t / n)) / 2, arc = (r, t, n = 20000) => 2 * n * r * Math.sin(t / 2 / n);
const F = { sin: Math.sin, cos: Math.cos, tan: Math.tan };

export default {
  "t3-vary-ai-bent-wire/angle-from-an-arc/words": (q, T) => ({ a: near(T, T.bisect((t) => arc(q.params.r, t) - q.params.l, 0.01, 6.2)) }),
  "t3-vary-ai-greatest-angle/compare-angles-in-two-units/equation": (q, T) => {
    const v = q.parts[0].answer.options.map((o) => { const s = o.replace(/\$/g, ""); if (/circ/.test(s)) return (parseFloat(s) * PI) / 180; const m = s.match(/^\\dfrac\{(\d*)\\pi\}\{(\d+)\}$/); return m ? ((m[1] === "" ? 1 : Number(m[1])) * PI) / Number(m[2]) : Number(s); });
    T.require(v.every(Number.isFinite), "readable angles"); return { a: T.index(v.indexOf(Math.max(...v))) };
  },
  "t3-vary-ai-which-quadrant/quadrant-of-a-radian-angle/equation": (q, T) => { const t = q.params.t, x = Math.cos(t), y = Math.sin(t); return { a: near(T, (360 * t) / (2 * PI)), b: T.option(x > 0 ? (y > 0 ? 0 : 3) : y > 0 ? 1 : 2) }; },
  "t3-vary-ai-fence-round-sector/radius-from-a-perimeter/words": (q, T) => { const { t, Pm } = q.params, r = T.bisect((r) => 2 * r + arc(r, t) - Pm, 0.1, 200); return { a: near(T, Math.round(r)), b: near(T, fan(Math.round(r), t)) }; },
  "t3-vary-ai-two-gears/angle-of-the-other-gear/words": (q, T) => { const { r, R, t, w } = q.params, d = arc(r, t, 1e6); return { a: near(T, d), b: near(T, t / (R / r)), c: near(T, (w * r * R) / r) }; },
  "t3-vary-ai-degree-in-radian-formula/correct-a-unit-error/words": (q, T) => { const { r, d } = q.params, f = d / 360; return { a: T.option("unit"), b: near(T, f * 2 * PI * r), c: near(T, f * PI * r * r) }; },
  "t3-vary-ai-split-sector/outer-radius-from-equal-areas/words": (q, T) => {
    const { r, a, k } = q.params, t = T.bisect((t) => fan(r, t) - a, 0.01, 3.1), R = T.bisect((R) => fan(R, t) - fan(r, t) - k * a, r, 100 * r); return { a: near(T, t, 1e-4), b: near(T, Math.round(R)), c: near(T, arc(r, t) + arc(R, t) + 2 * (R - r)) };
  },
  "t3-vary-ai-quadrant-from-signs/quadrant-from-two-signs/equation": (q, T) => {
    const { f, g } = q.params, [s1, s2] = [...q.stem.matchAll(/([<>]) 0/g)].map((m) => (m[1] === ">" ? 1 : -1)); return { a: T.option(only(T, [0, 1, 2, 3].filter((k) => { const t = (k * PI) / 2 + 0.4; return F[f](t) * s1 > 0 && F[g](t) * s2 > 0; }), "quadrant")) };
  },
  "t3-vary-ai-partner-angle/second-angle-by-symmetry/equation": (q, T) => { const { f, a } = q.params, h = (d) => F[f]((d * PI) / 180); return { a: only(T, whole(0, 360, (d) => d !== a && eq(h(d), h(a))), "other angle") }; },
  "t3-vary-ai-coordinates-on-circle/tangent-and-check-from-coordinates/equation": (q, T) => { const { x, y, c } = q.params; T.require(x * x + y * y === c * c, "on the unit circle"); const t = Math.atan2(y, x); return { a: near(T, Math.cos(t)), b: near(T, Math.tan(t)) }; },
  "t3-vary-ai-how-many-solutions/number-of-solutions-on-an-interval/equation": (q, T) => { const { f, k, n, w } = q.params; return { a: roots(T, (x) => F[f](w * x) - k, 2 * n * PI).length }; },
  "t3-vary-ai-two-solutions-radians/both-solutions-in-radians/equation": (q, T) => { const { f, a, b } = q.params, z = roots(T, (x) => a * F[f](x) - b, 2 * PI); T.require(z.length === 2, "two solutions"); return { a: near(T, z[0]), b: near(T, z[1]) }; },
  "t3-vary-ai-number-of-triangles/zero-one-or-two-triangles/words": (q, T) => {
    const { A, a, b } = q.params, t = (A * PI) / 180, C = [b * Math.cos(t), b * Math.sin(t)], g = (x) => Math.hypot(x - C[0], C[1]) - a, z = roots(T, g, 100).filter((x) => x > 1e-6); // B slides along the ray from A
    return { a: near(T, T.extremum((x) => Math.hypot(x - C[0], C[1]), 0, 40, "min").value, 1e-4), b: T.option(z.length) };
  },
  "t3-vary-ai-sine-equals-cosine/equation-through-the-tangent/equation": (q, T) => { const { a, b } = q.params, z = roots(T, (x) => a * Math.sin(x) - b * Math.cos(x), 2 * PI); T.require(z.length === 2, "two solutions"); return { a: near(T, Math.tan(z[0])), b: near(T, z[0]), c: near(T, z[1]) }; },
  "t3-vary-ai-square-of-cosine/identity-in-a-linear-equation/equation": (q, T) => { const { a, b, c } = q.params, x = T.bisect((x) => a * Math.cos(x) ** 2 + b * Math.sin(x) ** 2 - c, 1e-9, PI / 2 - 1e-9); return { a: near(T, Math.cos(x) ** 2), b: near(T, Math.tan(x) ** 2) }; },
  "t3-vary-ai-identity-to-quadratic/constants-then-count-solutions/equation": (q, T) => {
    const { m, B, R, f } = q.params, g = F[f], z = roots(T, (x) => m * (1 - g(x) ** 2) - B * g(x) - R, 2 * PI), v = g(z[0]); T.require(z.every((x) => eq(g(x), v, 1e-7)), "one value");
    // the quadratic m c^2 + p c + q agrees with right side minus left side for every angle
    const h = (x) => B * g(x) + R - m * (1 - g(x) ** 2), k = (x) => h(x) - m * g(x) ** 2, p = (k(1) - k(2)) / (g(1) - g(2)); return { a: near(T, p), b: near(T, k(1) - p * g(1)), c: near(T, v), d: z.length };
  },
  "t3-vary-ai-sum-of-ratios/product-and-difference-from-a-sum/equation": (q, T) => { const { p, q: Q } = q.params, x = T.bisect((x) => Math.sin(x) + Math.cos(x) - p / Q, 0, PI / 4), s = Math.sin(x), c = Math.cos(x); return { a: near(T, (s + c) ** 2), b: near(T, s * c), c: near(T, (s - c) ** 2) }; },
  "t3-vary-ai-time-above-a-height/length-of-time-from-two-solutions/words": (q, T) => {
    const { m, A, T: per, k } = q.params, h = (t) => m - A * Math.cos((2 * PI * t) / per), z = roots(T, (t) => h(t) - k, per); T.require(z.length === 2, "two times"); T.require(eq(h(per), h(0)) && !eq(h(per / 2), h(0)), "period");
    return { a: per, b: near(T, z[0]), c: near(T, z[1] - z[0]), d: near(T, (100 * (z[1] - z[0])) / per) };
  },
  "t3-vary-ai-affine-origin/image-of-the-origin-then-a-point/equation": (q, T) => { const { A, b, p } = q.params, f = (v) => on(A, v).map((x, i) => x + b[i]); return { a: f([0, 0])[0], b: f(p)[1] }; },
  "t3-vary-ai-columns-are-images/matrix-from-two-images/equation": (q, T) => {
    const p = [...q.stem.matchAll(/\((-?\d+),\\, (-?\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]); return { a: T.optionWhere(q, "a", (B) => near2(on(B, p[0]), p[1]) && near2(on(B, p[2]), p[3])), b: p[1][0] + p[3][0] };
  },
  "t3-vary-ai-which-product/order-of-two-matrices/words": (q, T) => {
    const { a, b } = q.params, want = [[1, 0], [0, 1]].map((v) => on(b, on(a, v))), D = a[0][0] * a[1][1] - a[0][1] * a[1][0], ai = [[a[1][1] / D, -a[0][1] / D], [-a[1][0] / D, a[0][0] / D]], M = { ba: mat(b, a), ab: mat(a, b), sum: a.map((r, i) => r.map((x, j) => x + b[i][j])), aba: mat(ai, b) };
    return { a: T.optionWhere(q, "a", (k) => near2(on(M[k], [1, 0]), want[0]) && near2(on(M[k], [0, 1]), want[1])) };
  },
  "t3-vary-ai-back-to-the-object/object-point-and-object-area/equation": (q, T) => {
    const { A, im, area } = q.params, f = []; for (let x = -30; x <= 30; x++) for (let y = -30; y <= 30; y++) if (near2(on(A, [x, y]), im)) f.push([x, y]); const [x, y] = only(T, f, "object point"), u = on(A, [1, 0]), v = on(A, [0, 1]);
    return { a: x, b: y, c: near(T, area / Math.abs(u[0] * v[1] - u[1] * v[0])) };
  },
  "t3-vary-ai-repeat-a-rotation/repeats-and-area-after-repeats/words": (q, T) => {
    const { d, k, m, a0 } = q.params; let t = 0, n = 0; do { t = (t + d) % 360; n++; } while (t); let tri = [[0, 0], [2 * a0, 0], [0, 1]]; const c = Math.cos((d * PI) / 180), s = Math.sin((d * PI) / 180); for (let i = 0; i < m; i++) tri = tri.map((p) => on([[k * c, -k * s], [k * s, k * c]], p));
    return { a: n, b: near(T, Math.abs((tri[1][0] - tri[0][0]) * (tri[2][1] - tri[0][1]) - (tri[2][0] - tri[0][0]) * (tri[1][1] - tri[0][1])) / 2) };
  },
  "t3-vary-ai-spiral-to-the-centre/steps-until-inside-a-circle/words": (q, T) => {
    const { p, r, d, n, e } = q.params, c = r * Math.cos((d * PI) / 180), s = r * Math.sin((d * PI) / 180), go = (v) => on([[c, -s], [s, c]], v); let v = p; for (let i = 0; i < n; i++) v = go(v); let u = p, k = 0; while (Math.hypot(...u) >= e) { u = go(u); k++; } return { a: near(T, Math.hypot(...v)), b: near(T, v[0]), c: k };
  },
  "t3-vary-ai-reflect-in-a-steep-line/image-in-a-line-through-the-origin/equation": (q, T) => {
    const { m, p } = q.params, f = (p[0] + m * p[1]) / (1 + m * m), Q = [2 * f - p[0], 2 * m * f - p[1]]; return { a: near(T, T.bisect((t) => Math.tan((t * PI) / 180) - m, -89, 89)), b: near(T, Q[0]), c: near(T, Q[1]), d: near(T, dist(p, Q)) }; // twice the foot of the perpendicular
  },
  "t3-vary-ai-which-is-parallel/choose-the-parallel-vector/equation": (q, T) => { const v = q.params.v; return { a: T.optionWhere(q, "a", (u) => [[0, 1], [1, 2], [0, 2]].every(([i, j]) => u[i] * v[j] === u[j] * v[i])) }; },
  "t3-vary-ai-combine-vectors/component-of-a-combination/equation": (q, T) => { const { a, b, m, n } = q.params, r = a.map((x, i) => { let s = 0; for (let k = 0; k < m; k++) s += x; for (let k = 0; k < Math.abs(n); k++) s += Math.sign(n) * b[i]; return s; }); return { a: r[0], b: r[2] }; },
  "t3-vary-ai-fourth-corner/corner-of-a-parallelogram/equation": (q, T) => {
    const { A, B, C, i } = q.params, d = (k) => only(T, whole(-60, 60, (x) => B[k] - A[k] === C[k] - x), "coordinate"), D = [0, 1, 2].map(d); T.require(eq(dist(A, B), dist(D, C)) && eq(dist(B, C), dist(A, D)), "opposite sides equal"); return { a: D[0], b: D[2], c: (B[i] + D[i]) / 2 };
  },
  "t3-vary-ai-part-of-the-way/point-that-divides-a-segment/words": (q, T) => { const { A, B, m, n, i } = q.params, at = (t) => A.map((x, j) => x + t * (B[j] - x)), t = T.bisect((t) => n * dist(A, at(t)) - m * dist(at(t), B), 0, 1), p = at(t); return { a: near(T, p[i]), b: near(T, p[2]) }; },
  "t3-vary-ai-three-points-on-a-line/coordinates-for-points-on-one-line/equation": (q, T) => {
    const { A, B, c } = q.params, f = (j) => only(T, whole(-80, 80, (y) => (y - A[j]) * (B[0] - A[0]) === (c - A[0]) * (B[j] - A[j])), "coordinate"); return { a: near(T, (c - A[0]) / (B[0] - A[0])), b: f(1), c: f(2) };
  },
  "t3-vary-ai-length-with-a-parameter/parameter-values-from-a-length/equation": (q, T) => { const { s, a, b, L } = q.params, z = whole(-60, 60, (k) => eq(dist([k + s, a, b], [0, 0, 0]), L)); T.require(z.length === 2, "two values"); return { a: z[1], b: z[0], c: near(T, a / dist([z[0] + s, a, b], [0, 0, 0])) }; },
  "t3-vary-ai-cross-the-current/heading-and-time-across-a-river/words": (q, T) => { const { v, c, w } = q.params, t = T.bisect((d) => c - v * Math.sin((d * PI) / 180), 0, 90); return { a: near(T, t), b: near(T, w / (v * Math.cos((t * PI) / 180))), c: near(T, (w / v) * c) }; },
};
