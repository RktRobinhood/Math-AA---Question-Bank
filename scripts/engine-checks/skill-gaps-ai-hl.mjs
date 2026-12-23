// Independent verifiers for assets/js/engine/generators/skill-gaps-ai-hl.js: matrices are multiplied
// out, differential equations are stepped numerically, paths and rank sums are found by enumeration,
// and geometry is done with coordinates, in place of the closed forms the generators use.
const near = (T, v, rel = 1e-5) => T.approx(v, rel * Math.max(1, Math.abs(v)));
const key = (T, q, label, want) => T.optionWhere(q, label, (k) => k === want);
const mul = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
const pow = (A, n) => { let R = A; for (let i = 1; i < n; i++) R = mul(R, A); return R; };
const whole = (from, to, test) => { for (let x = from; x <= to; x++) if (test(x)) return x; return NaN; };
// fourth-order Runge-Kutta for y' = f(t, y), y a vector
const step = (f, y, t0, t1, n = 4000) => { const h = (t1 - t0) / n, plus = (u, v, k) => u.map((x, i) => x + k * v[i]); for (let i = 0; i < n; i++) { const t = t0 + i * h, a = f(t, y), b = f(t + h / 2, plus(y, a, h / 2)), c = f(t + h / 2, plus(y, b, h / 2)), d = f(t + h, plus(y, c, h)); y = y.map((x, j) => x + (h * (a[j] + 2 * b[j] + 2 * c[j] + d[j])) / 6); } return y; };
const parseMat = (text) => text.replace(/\$|\\begin\{pmatrix\}|\\end\{pmatrix\}/g, "").split("\\\\").map((r) => r.split("&").map(Number));

export default {
  "t1-gap-matrix-powers/entries-then-general-power/equation": (q, T) => {
    const { a, b, up } = q.params, A = up ? [[a, b], [0, a]] : [[a, 0], [b, a]], at = (R) => (up ? R[0][1] : R[1][0]);
    const forms = { ok: (n) => n * a ** (n - 1) * b, bn: (n) => b ** n, nb: (n) => n * b, nab: (n) => n * a * a * b };
    T.require(q.stem.includes(at(mul(A, A)) + (up ? " \\\\" : " &")), "the printed square is right");
    return { a, b, c: at(pow(A, 3)), d: T.optionWhere(q, "d", (k) => [1, 2, 3, 4].every((n) => forms[k](n) === at(pow(A, n)))) };
  },
  "t1-gap-characteristic-polynomial/polynomial-to-eigenvalues/equation": (q, T) => {
    const { a, b, d, det, tr } = q.params, k = whole(-20, 20, (c) => a * d - b * c === det), f = (x) => (a - x) * (d - x) - b * k;
    const roots = T.range(-40, 40).filter((x) => f(x) === 0);
    T.require(roots.length === 2 && roots[0] + roots[1] === tr, "two distinct integer eigenvalues");
    return { a: f(1) - 1 - f(0), b: k, c: roots[1] };
  },
  "fn-gap-stretch/images-under-two-stretches/words": (q, T) => {
    const { a, b, p, y } = q.params, f = (x) => y + (x - p) ** 2, g = (x) => a * f(b * x), e = T.extremum(g, -40, 40, "min", 8000);
    return { a: near(T, e.x, 1e-4), b: near(T, e.value), c: key(T, q, "c", "ok") };
  },
  "t3-gap-sector-conditions/radius-and-angle/words": (q, T) => {
    const { p, A } = q.params, rs = T.roots((r) => (r * r * ((p - 2 * r) / r)) / 2 - A, 0.01, p / 2 - 0.01).filter((r) => (p - 2 * r) / r < 2 * Math.PI);
    T.require(rs.length === 1, "one admissible sector");
    return { a: key(T, q, "a", "ok"), b: near(T, rs[0]), c: near(T, (p - 2 * rs[0]) / rs[0]), d: near(T, T.extremum((r) => (r * (p - 2 * r)) / 2, 0, p / 2).value) };
  },
  "t3-gap-describe-matrix/name-the-transformation/equation": (q, T) => {
    const m = q.params.m, im = ([x, y]) => [m[0][0] * x + m[0][1] * y, m[1][0] * x + m[1][1] * y], [u, v] = im([3, 1]), k = Math.max(...m.flat());
    const maps = { refx: [3, -1], refy: [-3, 1], refl: [1, 3], refn: [-1, -3], rot90: [-1, 3], rot270: [1, -3], rot180: [-3, -1], enl: [3 * k, k], strx: [3 * k, 1], stry: [3, k] };
    return { a: T.optionWhere(q, "a", (id) => maps[id][0] === u && maps[id][1] === v) };
  },
  "t3-gap-describe-matrix/rotation-angle-and-scale/equation": (q, T) => {
    const { x, y, S } = q.params, k = Math.hypot(x, y), th = T.bisect((d) => k * Math.sin(T.rad(d)) - y, 0, 90);
    T.require(T.close(k * Math.cos(T.rad(th)), x), "the matrix is a rotation and an enlargement");
    return { a: near(T, k), b: near(T, th), c: S * Math.abs(x * x - -y * y) };
  },
  "t3-gap-angle-between-lines/acute-angle-and-perpendicular/equation": (q, T) => {
    const { a, b, e, f } = q.params, cross = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (v) => Math.hypot(...v);
    // the angle from the vector product, which is acute by construction
    return { a: Math.round((len(a.map((x, i) => x + b[i])) ** 2 - len(a) ** 2 - len(b) ** 2) / 2), b: near(T, T.deg(Math.asin(len(cross) / (len(a) * len(b))))), c: whole(-30, 30, (k) => a[0] * e + a[1] * f + a[2] * k === 0) };
  },
  "t3-gap-reachability/vertices-within-steps/equation": (q) => {
    const { A, to } = q.params, n = A.length; let routes = 0; const ends = new Set();
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (A[0][i] && A[i][j]) { ends.add(j); if (j === to) routes++; }
    let seen = new Set([0]), k = 0; while (seen.size < n && k < 9) { k++; seen = new Set([...seen, ...[...seen].flatMap((i) => A[i].map((x, j) => (x ? j : -1)).filter((j) => j >= 0))]); }
    return { a: routes, b: ends.size, c: k };
  },
  "t3-gap-least-distances/complete-table-then-tour/table": (q, T) => {
    const W = q.table.rows.map((r) => r.slice(1).map((c) => (c === "–" ? Infinity : Number(c.replace(/\$/g, ""))))), n = W.length;
    // every simple path, by depth-first search
    const least = (i, j) => { let best = Infinity; const go = (at, seen, d) => { if (at === j) { best = Math.min(best, d); return; } for (let k = 0; k < n; k++) if (!seen.includes(k) && isFinite(W[at][k])) go(k, [...seen, k], d + W[at][k]); }; go(i, [i], 0); return best; };
    const [p, r] = q.params.ask, L = W.map((_, i) => W.map((_, j) => (i === j ? 0 : least(i, j))));
    T.require(!isFinite(W[p[0]][p[1]]) && L[r[0]][r[1]] < W[r[0]][r[1]], "one missing road and one that is not the shortest route");
    let at = 0, left = [1, 2, 3, 4], len = 0; while (left.length) { const d = Math.min(...left.map((j) => L[at][j])), next = left.filter((j) => L[at][j] === d); T.require(next.length === 1, "no tie in the nearest neighbour choice"); len += d; at = next[0]; left = left.filter((j) => j !== at); }
    return { a: L[p[0]][p[1]], b: L[r[0]][r[1]], c: len + L[at][0] };
  },
  "t4-gap-signed-rank/rank-sums-and-decision/table": (q, T) => {
    const d = q.table.rows[0].slice(1).map((c) => Number(c.replace(/\$/g, ""))), rank = (x) => d.filter((y) => Math.abs(y) <= Math.abs(x)).length;
    T.require(new Set(d.map(Math.abs)).size === d.length, "no ties");
    const W = T.sum(d.filter((x) => x < 0), rank);
    // the exact one-tailed probability of a rank sum this small, over every pattern of signs
    const tail = (w) => { let c = 0; for (let s = 0; s < 1 << d.length; s++) { let t = 0; for (let i = 0; i < d.length; i++) if (s & (1 << i)) t += i + 1; if (t <= w) c++; } return c / 2 ** d.length; };
    T.require(tail(q.params.crit) <= 0.05 && tail(q.params.crit + 1) > 0.05, "the critical value is the 5% value");
    return { a: rank(d[q.params.i]), b: W, c: T.sum(d.filter((x) => x > 0), rank), d: key(T, q, "d", W <= q.params.crit ? "reject" : "keep") };
  },
  "t4-gap-transition-diagram/complete-the-arrows/table": (q, T) => {
    const m = q.params.m, from = (i) => m[i].reduce((s, x) => s + x, 0);
    T.require([0, 1, 2].every((i) => from(i) === 10), "arrows out of each state add to one");
    return { a: T.approx((10 - m[0][1] - m[0][2]) / 10, 1e-9), b: T.approx((10 - m[1][0] - m[1][1]) / 10, 1e-9), c: T.optionWhere(q, "c", (_, i, text) => parseMat(text.replace(/ p (?=[&\\])/g, ` ${m[0][0] / 10} `).replace(/ q (?=[&\\])/g, ` ${m[1][2] / 10} `)).every((r, to) => r.every((x, f) => Math.abs(x - m[f][to] / 10) < 1e-9))) };
  },
  "t5-gap-show-derivative/show-then-use/equation": (q, T) => {
    const { n, a, t } = q.params, f = (x) => x ** n * Math.exp(-a * x);
    return { b: near(T, T.extremum(f, 0, 6).x, 1e-4), c: near(T, T.deriv(f, t, 1e-3) * Math.exp(a * t), 1e-3) };
  },
  "t5-gap-rewrite-integrand-ai/expand-and-divide/equation": (q, T) => {
    const { a, k } = q.params, F = (u) => T.integrate((x) => ((x + a) ** 2) / x, 1, u), G = (u) => (u * u - 1) / 2;
    // F(u) = (u^2 - 1)/2 + m(u - 1) + c ln u: find m and c from two other upper limits
    const [u, v] = [1.5, 2.5], det = (u - 1) * Math.log(v) - (v - 1) * Math.log(u), A = F(u) - G(u), B = F(v) - G(v), c = ((u - 1) * B - (v - 1) * A) / det;
    return { a: key(T, q, "a", "ok"), b: near(T, c, 1e-4), c: near(T, F(k) - c * Math.log(k), 1e-4) };
  },
  "t5-gap-variable-limit/depth-from-volume/words": (q, T) => {
    const { a, c, H, vol } = q.params, V = (h) => T.integrate((y) => Math.PI * (a * y + c), 0, h, 200);
    return { a: key(T, q, "a", "ok"), b: near(T, V(H)), c: near(T, T.bisect((h) => V(h) - vol, 0, H, 60)), d: near(T, (100 * V(H / 2)) / V(H)) };
  },
  "t5-gap-rearrange-solution/explicit-solution/equation": (q, T) => {
    const { mode, k, a, t, ask } = q.params;
    if (mode === "root") { const y = (x) => step((s, [u]) => [(k * s) / u], [a], 0, x)[0]; return { a: key(T, q, "a", "ok"), b: near(T, y(1) ** 2 - k, 1e-4), c: near(T, y(t)) }; }
    const y = (x) => step((s, [u]) => [2 * k * s * u], [a], 0, x)[0];
    return { a: key(T, q, "a", "ok"), b: near(T, y(0.5) / Math.exp(k / 4)), c: near(T, y(Math.sqrt(Math.log(ask)))) };
  },
  "t5-gap-rearrange-solution/cooling-model/words": (q, T) => {
    const { T0, S, t1, T1, t2, goal } = q.params, at = (k, t) => step((_, [u]) => [-k * (u - S)], [T0], 0, t, 300)[0], k = T.bisect((x) => T1 - at(x, t1), 1e-4, 1, 60);
    return { a: T0 - S, b: near(T, k), c: near(T, at(k, t2)), d: near(T, T.bisect((t) => goal - at(k, t), 0, 500, 60)) };
  },
  "t5-gap-trajectory/eliminate-time/equation": (q, T) => {
    const { p, q: r, x0, y0 } = q.params, f = (_, [x, y]) => [p * y, -r * x], w = Math.sqrt(p * r), n = 400; let z = [x0, y0], top = y0; const C = p * y0 * y0 + r * x0 * x0;
    for (let i = 0; i < n; i++) { z = step(f, z, 0, (2 * Math.PI) / w / n, 4); top = Math.max(top, z[1]); T.require(Math.abs(p * z[1] ** 2 + r * z[0] ** 2 - C) < 1e-4, "constant along the trajectory"); }
    return { a: key(T, q, "a", "ok"), b: C, c: T.approx(top, 1e-3 * top) };
  },
  "t5-gap-motion-graph/system-then-behaviour/equation": (q, T) => {
    const { a, b, x0 } = q.params, f = (_, [x, y]) => [y, -b * x - a * y], out = [x0]; let z = [x0, 0];
    for (let i = 0; i < 600; i++) { z = step(f, z, 0, 0.05, 6); out.push(z[0]); }
    // turning points of the numerical solution decide the behaviour
    const turns = out.map((x, i) => i).filter((i) => i > 0 && i < out.length - 1 && (out[i] - out[i - 1]) * (out[i + 1] - out[i]) < 0 && Math.abs(out[i]) > 1e-9).map((i) => Math.abs(out[i]));
    const disc = a * a - 4 * b, seen = disc < 0 && a > 0 ? "damped" : disc > 0 ? "settle" : "steady";
    T.require(seen === "steady" ? turns.length > 3 && turns.every((x) => Math.abs(x - x0) < 0.02 * x0) : seen === "settle" ? turns.length === 0 && Math.abs(out.at(-1)) < 0.6 * x0 : turns.every((x) => x < x0), "the numerical solution behaves as described");
    return { a: f(0, [1, 0])[1], b: f(0, [x0, 0])[1], c: key(T, q, "c", seen) };
  },
};
