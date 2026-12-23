// Independent verifiers for assets/js/engine/generators/chal-b-2.js. Areas are numerical integrals,
// derivatives are numerical, and unknown constants are found by search.
const near = (a, b, tol = 1e-6) => Math.abs(a - b) < tol * (1 + Math.abs(b));
const slope = (f, x, h = 1e-4) => (8 * (f(x + h) - f(x - h)) - (f(x + 2 * h) - f(x - 2 * h))) / (12 * h);

export default {
  "t5-chal-cut-the-region/line-that-cuts-off-a-fraction/equation": (q, T) => {
    // the area above a line is the integral of the positive part of the difference, between its zeros
    const { c, p, F } = q.params, f = (x) => c * x * (p - x), all = T.integrate(f, 0, p, 100), w = F[0] / F[1];
    const over = (g, from, to) => { const z = []; const n = 400; let a = from, u = f(from) - g(from); for (let i = 1; i <= n; i++) { const x = from + ((to - from) * i) / n, v = f(x) - g(x); if (u < 0 !== v < 0) z.push(T.bisect((t) => f(t) - g(t), a, x, 60)); a = x; u = v; } return z.length < 2 ? 0 : T.integrate((x) => f(x) - g(x), z[0], z[z.length - 1], 100); };
    const slant = (m) => over((x) => m * x, -0.013 * p, p), flat = (h) => over(() => h, 0, p);
    return { a: T.approx(all, 1e-8), b: ({ m }) => slant(m), c: T.approx(T.bisect((m) => slant(m) - w * all, 0.001, c * p * 0.995, 60), 1e-4), d: T.approx(T.bisect((h) => flat(h) - w * all, 0.001, (c * p * p) / 4 - 1e-4, 60), 1e-4) };
  },
  "t5-chal-logarithm-tangent-region/region-between-tangent-and-logarithm/equation": (q, T) => {
    const { b, c } = q.params, f = (x) => Math.log(b * x), h = (x) => c * f(x), t = T.bisect((x) => h(x) - x * slope(h, x, 1e-4 * x), 0.5 / b, 20 / b), m = h(t) / t;
    // integrate across the region in the y-direction: from the line x = y/m to the curve
    const area = T.integrate((y) => T.bisect((x) => h(x) - y, 0.5 / b, 5 / b, 50) - y / m, 0, c, 100);
    return { a: ({ x }) => slope((u) => u * f(u), x), b: ({ x }) => T.integrate(f, 1, x, 200), c: T.approx(t, 1e-5), d: T.approx(area, 1e-6) };
  },
  "t5-chal-landfill-gas/total-from-a-falling-rate/words": (q, T) => {
    const { M, b, X, R } = q.params, r = (t) => (2 * M * t) / (t * t + b * b), V = (t) => T.integrate(r, 0, t, 600), z = T.roots((t) => r(t) - R, 0, 200, 4001); T.require(z.length === 2, "two times with this rate");
    return { a: T.approx(T.extremum(r, 0, 60, "max", 3000).x, 1e-3), b: ({ t }) => V(t), c: T.approx(T.bisect((t) => V(t) - X, 0, 400, 50), 1e-3), d: T.approx(T.integrate(r, z[0], z[1], 1000), 1e-3) };
  },
  "t5-chal-average-speed-cameras/average-over-a-shrinking-interval/words": (q, T) => {
    const { v1, p, r, T: end, t0, lim } = q.params, s = (t) => v1 * t + p * t * t - r * t ** 3, z = T.roots((t) => slope(s, t, 1e-2) - lim, 0, end, 2003); T.require(z.length === 2 && s(end) / end < lim, "faster than the limit in the middle only");
    return { a: s(end) / end, b: T.approx(s(t0 + 1) - s(t0), 1e-7), c: T.approx(slope(s, t0, 1e-2), 1e-5), d: T.approx(z[1] - z[0], 1e-5) };
  },
  "t5-chal-when-is-there-an-inverse/parameter-then-intervals/equation": (q, T) => {
    const { a, L, c0, k0 } = q.params, f = (k) => (x) => a * x ** 3 + k * x * x + L * x + c0, up = (k) => { const g = f(k); for (let i = -4000; i < 4000; i++) if (g((i + 1) / 200) <= g(i / 200)) return false; return true; };
    let n = 0, best = -1; for (let k = -200; k <= 200; k++) if (up(k)) { n++; best = k; }
    // walk away from a point while the function keeps moving in one direction
    const g = f(k0), walk = (from, dir) => { let x = from; const s = Math.sign(g(x + dir / 500) - g(x)); while (Math.sign(g(x + dir / 500) - g(x)) === s && Math.abs(x) < 300) x += dir / 500; return Math.round(x * 50) / 50; };
    const dir = k0 < 0 ? 1 : -1, first = walk(0, dir), second = walk(first + dir / 100, dir); return { a: best, b: n, c: first, d: Math.min(g(first), g(second)) };
  },
  "t5-chal-smooth-ramp/cubic-ramp-and-safety-rule/words": (q, T) => {
    // level at both ends means the gradient is a multiple of x(L - x); the multiple is fixed by the height
    const { L, H, N } = q.params, path = (L) => { const k = H / T.integrate((x) => x * (L - x), 0, L, 50); return (x) => k * x * (L - x); }, g = path(L), steep = (L) => T.extremum(path(L), 0, L, "max", 400).value;
    return { a: ({ x }) => T.integrate(g, 0, x, 50), b: T.approx(steep(L), 1e-8), c: T.approx(T.bisect((k) => steep(k) - 1 / N, 1, 2000, 60), 1e-5) };
  },
  "t5-chal-graph-of-the-gradient/values-from-gradient-graph/graph": (q, T) => {
    const { f0, k } = q.params, g = q.graph.functions[0], d = (x) => T.evalGraph(g.fn, x), end = g.domain[1], n = 4000, h = end / n, F = [f0]; for (let i = 0; i < n; i++) F.push(F[i] + d((i + 0.5) * h) * h);
    let at = []; for (let i = 1; i < n; i++) if (F[i] < F[i - 1] && F[i] <= F[i + 1]) at.push(i); T.require(at.length === 1, "one local minimum");
    const side = F.map((v) => v - k).filter((v) => Math.abs(v) > 1e-7); let c = 0; side.forEach((v, i) => { if (i && v * side[i - 1] < 0) c++; });
    return { a: T.approx(at[0] * h, 2 * h), b: T.approx(F[at[0]], 1e-3), c: T.approx(Math.max(...F), 1e-3), d: c };
  },
  "t5-chal-function-from-a-table/rules-with-an-unknown-function/table": (q, T) => {
    // build one function that fits the table (a sum of powers fixed by the six values) and use it for every part
    const { f1, f2, f4, d1, d2, d4, n } = q.params, X = [1, 2, 4], M = []; X.forEach((x, i) => { M.push([0, 1, 2, 3, 4, 5].map((j) => x ** j).concat([f1, f2, f4][i])); M.push([0, 1, 2, 3, 4, 5].map((j) => (j ? j * x ** (j - 1) : 0)).concat([d1, d2, d4][i])); });
    for (let i = 0; i < 6; i++) { let p = i; for (let j = i; j < 6; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; for (let j = 0; j < 6; j++) if (j !== i) { const r = M[j][i] / M[i][i]; for (let c = i; c < 7; c++) M[j][c] -= r * M[i][c]; } }
    const co = M.map((r, i) => r[6] / r[i]), f = (x) => co.reduce((s, c, j) => s + c * x ** j, 0), df = (x) => slope(f, x, 1e-3), h = (x) => f(x * x), m = slope(h, 2, 1e-3);
    T.require(near(f(4), f4, 1e-6) && f1 > 0 && f2 > f1 && f4 > f2, "function fits the table");
    // for the last part use a function that is positive everywhere: a straight line from (1, f1) to (4, f4)
    const g = (x) => f1 + ((f4 - f1) * (x - 1)) / 3;
    return { a: T.approx(slope((x) => x ** n * f(x), 2, 1e-3), 1e-5), b: T.approx(h(2) - 2 * m, 1e-5), c: T.approx(T.integrate((x) => x * df(x * x), 1, 2, 200), 1e-6), d: T.approx(T.integrate((x) => slope(g, x) / g(x), 1, 4, 400), 1e-6) };
  },
  "t5-chal-solar-battery/energy-between-supply-and-use/words": (q, T) => {
    const { n, w, N, c } = q.params, P = (k) => (t) => k * w * Math.sin((Math.PI * t) / N), m = 60000, h = N / m; let a = 0, time = 0, store = 0;
    for (let i = 0; i < m; i++) { const p = P(n)((i + 0.5) * h); a += p * h; if (p > c) { time += h; store += (p - c) * h; } }
    let k = 1; while (T.integrate(P(k), 0, N, 200) < 24 * c) k++; return { a: T.approx(a, 1e-5), b: T.approx(time, 1e-3), c: T.approx(store, 1e-4), d: k };
  },
  "t5-chal-triangle-under-a-tangent/greatest-triangle-from-a-tangent/equation": (q, T) => {
    const { a, m } = q.params, f = (x) => a * Math.exp(-x / m), g = (p) => slope(f, p, 1e-3), X = (p) => p - f(p) / g(p), S = (p) => (X(p) * (f(p) - p * g(p))) / 2, best = T.extremum(S, 0, 12 * m, "max", 4000);
    return { a: ({ p }) => X(p), b: ({ p }) => S(p), c: T.approx(best.value, 1e-7) };
  },
};
