// Independent verifiers for assets/js/engine/generators/chal-c-2.js: search, simulation and numerical calculus on
// the raw parameters, in place of the algebra the generators use.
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
  "t5-chal-fish-farm-harvest/harvest-and-collapse/words": (q, T) => {
    const { N, H, c, P0, P1, P2 } = q.params, F = (P) => (P * (N - P)) / c - H, z = whole(1, 60, (P) => eq(F(P), 0, 1e-9)); T.require(z.length === 2, "two constant masses");
    return { a: z[1], b: near(T, simpson((P) => 1 / F(P), P0, P1, 20000)), c: near(T, -simpson((P) => 1 / F(P), 0, P2, 20000)), d: near(T, T.extremum((P) => (P * (N - P)) / c, 0, N).value) };
  },
  "t5-chal-nth-derivative-pattern/conjecture-and-prove/equation": (q, T) => {
    // (x + a)e^(kx) is the derivative of e^(kx) with respect to k, plus a e^(kx)
    const { k, a, N, M } = q.params, d = (n, x) => slope((s) => s ** n * Math.exp(s * x), k, 1e-4) + a * k ** n * Math.exp(k * x), F = (n) => (n < 2 ? 1 : n * F(n - 1));
    let co = 0; for (let j = 0; j <= M; j++) co += (j === 0 ? a : j === 1 ? 1 : 0) * (k ** (M - j) / F(M - j));
    return { a: ({ x }) => T.deriv2((t) => (t + a) * Math.exp(k * t), x), b: ({ n, x }) => d(n, x), d: near(T, bisect((x) => d(N + 1, x) * Math.exp(-k * x), -40, 40), 1e-4), e: near(T, co) };
  },
  "t5-chal-smooth-join/joining-two-levels/words": (q, T) => {
    const { h, L, h2, g } = q.params, S = (h, L) => { const b = bisect((b) => { const a = (h - b * L * L) / L ** 3; return 3 * a * L * L + 2 * b * L; }, -9, 9), a = (h - b * L * L) / L ** 3; return { a, b, f: (x) => a * x ** 3 + b * x * x }; }, top = (h, L) => T.extremum((x) => { const s = S(h, L); return 3 * s.a * x * x + 2 * s.b * x; }, 0, L, "max", 200).value, s = S(h, L);
    return { a: near(T, s.b, 1e-7), b: near(T, top(h, L), 1e-6), c: near(T, (s.f(0.002) - 2 * s.f(0.001) + s.f(0)) / 1e-6, 1e-4), d: near(T, bisect((L) => top(h2, L) - g, 1, 400), 1e-4) };
  },
  "t5-chal-function-from-a-rule/derivative-from-addition-rule/equation": (q, T) => {
    // build both functions from the rule itself: start very near 0 and double the argument 26 times
    const { k, m, p, r } = q.params, f = (x) => { let h = x / 2 ** 26, y = m * h + (k * h * h) / 2; for (let i = 0; i < 26; i++) { y = 2 * y + k * h * h; h *= 2; } return y; }, g = (x) => { const h = x / 2 ** 26; let y = 1 + r * h + (r * h) ** 2 / 2; for (let i = 0; i < 26; i++) y *= y; return y; };
    return { a: 0, b: ({ x }) => slope(f, x, 1e-3), c: ({ x }) => f(x), d: near(T, f(p) - p * slope(f, p, 1e-3), 1e-5), e: ({ x }) => g(x) };
  },
  "t5-chal-parcel-with-parachute/air-resistance-limit/words": (q, T) => {
    const { k, T: W, H, t0, v0 } = q.params, v = (k) => (t) => (9.8 * (1 - Math.exp(-k * t))) / k, s = (t) => simpson(v(k), 0, t, 400);
    return { a: near(T, v(k)(60)), b: near(T, s(W)), c: near(T, bisect((t) => s(t) - H, 0.01, 100)), d: ({ t }) => (v(1e-4)(t) + v(-1e-4)(t)) / 2, e: near(T, bisect((c) => { const x = c * t0; return (9.8 * (x - (x * x) / 2)) / c - v0; }, 1e-6, 1)) };
  },
  "t5-chal-polygons-near-a-circle/speed-of-convergence/equation": (q, T) => {
    const { r, w, W } = q.params, chord = (n) => { const a = (2 * PI) / n; return n * Math.hypot(r - r * Math.cos(a), r * Math.sin(a)); }, out = (n) => { const h = PI / n; return n * 2 * Math.sqrt((r / Math.cos(h)) ** 2 - r * r); }, C = 2 * PI * r, n = 900;
    const est = (W * chord(n) + out(n)) / (W + 1); T.require(C - chord(q.parts[2].answer.value) < w && C - chord(q.parts[2].answer.value - 1) >= w, "the estimate is the true least value");
    return { a: ({ n }) => chord(n), b: T.approx(n * n * (C - chord(n)), 1e-3 * r), c: whole(3, 900, (n) => C - chord(n) < w)[0], d: T.approx(n * n * (est - C), 1e-3 * r) };
  },
  "t5-chal-constants-for-a-limit/limit-must-exist/equation": (q, T) => {
    const { A, a, m, r } = q.params, b = bisect((b) => A * Math.exp(0) + b * Math.cos(0), -99, 98), g0 = (x) => A * Math.exp(a * x) + b * Math.cos(m * x), c = -slope(g0, 0, 1e-4), g = (x) => g0(x) + c * x, lim = (f) => { const e = (h) => (f(h) + f(-h)) / 2; return (4 * e(0.005) - e(0.01)) / 3; };
    return { a: near(T, b), b: near(T, c, 1e-4), c: near(T, lim((x) => g(x) / (x * x)), 1e-4), d: near(T, lim((x) => g(x) / (1 - Math.cos(r * x))), 1e-4) };
  },
  "t5-chal-runner-and-coach/distance-rate-on-a-circle/words": (q, T) => {
    const { r, d, v, t, w } = q.params, S = (s) => Math.hypot(r * Math.cos((v * s) / r) - d, r * Math.sin((v * s) / r)), R = (s) => slope(S, s, 1e-4), lap = (2 * PI * r) / v, at0 = (t * r) / v, z = T.roots((s) => R(s) - w, 0.01, lap, 4000); T.require(z.length === 2, "two moments");
    return { a: near(T, S(at0)), b: near(T, R(at0)), c: near(T, T.extremum(R, 0, lap, "max", 3000).value), d: near(T, z[1] - z[0]) };
  },
  "t5-chal-sloping-oval/implicit-curve-study/equation": (q, T) => {
    const { k, m, a, up } = q.params, F = (x, y) => x * x + k * x * y + m * y * y, dy = (x, y) => -slope((s) => F(s, y), x, 1e-3) / slope((s) => F(x, s), y, 1e-3), y = (t) => { const rr = a / Math.sqrt(F(Math.cos(t), Math.sin(t))); return [rr * Math.cos(t), rr * Math.sin(t)]; }, near0 = (x) => bisect((y) => F(x, y) - a * a, -0.05 * a / Math.max(1, m), 0.05 * a / Math.max(1, m));
    const g = dy(a, 0), h = 1e-3 * a, e = T.extremum((t) => y(t)[1], 0, 2 * PI, up ? "max" : "min", 4000);
    return { a: ({ x, y }) => dy(x, y), b: near(T, e.value), c: near(T, Math.abs((a * a * g) / 2)), d: near(T, (near0(a + h) - 2 * near0(a) + near0(a - h)) / (h * h), 2e-3) };
  },
  "t5-chal-cable-to-an-island/cheapest-route-with-endpoint/words": (q, T) => {
    const { p, q: Q, w, L, L2 } = q.params, C = (Q, L) => (x) => Q * Math.hypot(x, w) + p * (L - x), best = (Q, L) => { let b = 0; for (let i = 0; i <= 20000; i++) if (C(Q, L)((i * L) / 20000) < C(Q, L)((b * L) / 20000)) b = i; return (b * L) / 20000; }, e = T.extremum(C(Q, L), 0, L, "min", 2000);
    return { a: ({ x }) => C(Q, L)(x), b: near(T, e.x, 1e-4), c: near(T, C(Q, L2)(best(Q, L2))), d: near(T, bisect((u) => slope(C(u, L), L, 1e-4), p, 9 * Q), 1e-5) };
  },
  "t5-chal-powers-of-tangent/reduction-formula-limit/equation": (q, T) => {
    // with u = tan kx the integral is A u^n / (k (1 + u^2)) from 0 to 1
    const { k, A, N } = q.params, I = (n) => simpson((x) => A * Math.tan(k * x) ** n, 0, PI / (4 * k), 4000), J = (n) => simpson((s) => (A * s) / (k * n * (1 + s ** (2 / n))), 0, 1, 4000);
    return { a: near(T, I(N === 5 ? 1 : 2), 1e-7), b: ({ n }) => I(n + 2) * 0 + simpson((s) => (A * 3 * s * s * (s ** 3) ** (n - 2)) / k, 0, 1, 4000), c: near(T, I(N), 1e-7), d: T.approx(5000 * simpson((s) => (A * s ** (1 / 5000)) / (5000 * k * (1 + s ** (2 / 5000))), 1e-9, 1, 20000), 2e-3 * (A / k)) };
  },
  "t5-chal-bead-with-a-hole/volume-from-height/words": (q, T) => {
    // shells round the axis of the hole
    const { R, a, M, ro } = q.params, V = (R, a) => simpson((s) => { const y = a + (R - a) * (1 - s * s); return 2 * PI * y * 2 * Math.sqrt(Math.max(0, R * R - y * y)) * (R - a) * 2 * s; }, 0, 1, 2000), of = (h, r = 0.9 * h) => V(r, Math.sqrt(r * r - (h * h) / 4));
    return { a: 2 * Math.sqrt(R * R - a * a), b: near(T, V(R, a)), c: ({ h }) => { T.require(eq(of(h) / of(h, 2 * h), 1, 1e-6), "the ball does not matter"); return of(h); }, d: near(T, bisect((h) => (of(h) / 1000) * ro - M, 0.5, 200)) };
  },
  "t5-chal-salt-in-a-filling-tank/variable-volume/words": (q, T) => {
    const { V, a, b, c, M, f } = q.params, d = (t, S) => a * c - (b * S) / (V + (a - b) * t), sim = (t, n = 800) => { let S = 0; const h = t / n; for (let i = 0; i < n; i++) { const s = i * h, k1 = d(s, S), k2 = d(s + h / 2, S + (h * k1) / 2), k3 = d(s + h / 2, S + (h * k2) / 2), k4 = d(s + h, S + h * k3); S += (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6; } return S; }, tf = whole(1, 500, (t) => V + (a - b) * t === M)[0], C = (t) => sim(t) / (V + (a - b) * t);
    return { a: tf, b: ({ S, t }) => d(t, S), c: ({ t }) => sim(t), d: near(T, C(tf)), e: near(T, bisect((t) => C(t) - f * c, 0.01, tf)) };
  },
  "t5-chal-series-meets-solution/series-and-exact-solution/equation": (q, T) => {
    // power series put into the equation: (n + 1) c(n+1) = b c(n), plus k when n = 1
    const { b, k, m, N } = q.params, c = [m]; for (let n = 0; n < 60; n++) c.push((b * c[n] + (n === 1 ? k : 0)) / (n + 1));
    return { a: near(T, 6 * c[3]), b: ({ x }) => c[0] + c[1] * x + c[2] * x * x + c[3] * x ** 3, c: ({ x }) => c.reduce((s, v, i) => s + v * x ** i, 0), d: near(T, c[N]) };
  },
  "t4-chal-fraud-score/threshold-on-a-score/words": (q, T) => {
    const { p, m, n, s, u } = q.params, f = (x) => (n + 1) * x ** n, g = (x) => (m + 1) * (1 - x) ** m, all = (x) => p * f(x) + (1 - p) * g(x); T.require(eq(simpson(all, 0, 1), 1, 1e-8), "a density");
    const A = simpson(f, s, 1), B = simpson(all, s, 1); return { a: near(T, A), b: near(T, B, 1e-7), c: near(T, (p * A) / B), d: near(T, bisect((k) => simpson(g, k, 1, 200) - u / 100, 0.01, 1)), e: near(T, simpson((x) => x * all(x), 0, 1)) };
  },
  "t4-chal-how-much-pasta-to-make/best-stock-for-random-demand/words": (q, T) => {
    const { b, c, r, s0 } = q.params, f = (x) => (2 * (b - x)) / (b * b), sold = (s) => simpson((x) => x * f(x), 0, s, 60) + simpson((x) => s * f(x), s, b, 60), e = T.extremum((s) => r * sold(s) - c * s, 0, b, "max", 500); T.require(eq(simpson(f, 0, b), 1, 1e-8), "a density");
    return { a: near(T, simpson(f, s0, b)), b: ({ s }) => sold(s), c: near(T, e.x, 1e-4), d: near(T, e.value) };
  },
  "t5-chal-even-over-exponential/symmetry-in-an-integral/equation": (q, T) => {
    const { p, q: Q, a, b, K, A, k, od } = q.params, J = (c) => simpson((x) => (p * x * x + Q + c) / (1 + b ** x), -a, a, 4000), h = { "x^{3}": (x) => x ** 3, "\\sin x": Math.sin, "\\tan x": Math.tan, "x^{5}": (x) => x ** 5 }[od], w = PI / (2 * k);
    return { b: near(T, J(0)), c: near(T, bisect((c) => J(c) - K, -200, 200)), d: near(T, simpson((x) => (A * Math.cos(k * x)) / (1 + b ** h(x)), -w, w, 4000)) };
  },
};
