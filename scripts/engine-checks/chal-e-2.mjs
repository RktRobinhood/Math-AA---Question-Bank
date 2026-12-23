// Independent verifiers for assets/js/engine/generators/chal-e-2.js: sums of random variables are integrated numerically,
// differential equations are solved with Runge-Kutta steps, and least or greatest values are found by searching.
const near = (T, v, r = 1e-5) => T.approx(v, r * Math.max(1, Math.abs(v)));
const abs = (T, v, r = 1e-4) => T.approx(v, r * Math.abs(v));
const ints = (a, b, f) => { const r = []; for (let x = a; x <= b; x++) if (f(x)) r.push(x); return r; };
const one = (T, l, w) => { T.require(l.length === 1, `one ${w}, found ${l.length}`); return l[0]; };
const least = (T, f, max, w) => { for (let n = 1; n <= max; n++) if (f(n)) return n; T.require(false, `no ${w}`); };
const lg = (z) => { let s = 0; while (z < 9) { s -= Math.log(z); z += 1; } return s + (z - 0.5) * Math.log(z) - z + 0.5 * Math.log(2 * Math.PI) + 1 / (12 * z) - 1 / (360 * z ** 3); };
const chiTail = (T, x, k) => T.integrate((u) => { const t = Math.exp(u); return Math.exp((k / 2) * u - t / 2 - (k / 2) * Math.log(2) - lg(k / 2)); }, Math.log(x), Math.log(200), 4000);
const tail = (T, t, v) => 0.5 - T.integrate((u) => Math.exp(lg((v + 1) / 2) - lg(v / 2)) / Math.sqrt(v * Math.PI) * (1 + (u * u) / v) ** (-(v + 1) / 2), 0, t, 2000);
const P = (T, x, m, s) => T.normalCdf((x - m) / s);
const rk = (f, v, t0, t1, n = 400) => { const h = (t1 - t0) / n, add = (a, b, s) => a.map((x, i) => x + s * b[i]); let t = t0; for (let i = 0; i < n; i++) { const a = f(t, v), b = f(t + h / 2, add(v, a, h / 2)), c = f(t + h / 2, add(v, b, h / 2)), d = f(t + h, add(v, c, h)); v = v.map((x, j) => x + (h / 6) * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); t += h; } return v; };
// Euler value after n steps, by recursion
const eul = (f, s, h, n) => { if (n === 0) return s; const v = eul(f, s, h, n - 1), d = f(v); return v.map((x, i) => x + h * d[i]); };
// a quicker normal distribution function for use inside another integral
const Q = (T, x, m, s) => { const z = Math.max(-9, Math.min(9, (x - m) / s)); return 0.5 + T.integrate(T.normalPdf, 0, z, 100); };
// distribution of a sum of n normal values: split the sum into two groups and integrate over the first group
const pTotal = (T, n, m, s, L) => { const a = Math.floor(n / 2), b = n - a, sa = Math.sqrt(a * s * s), sb = Math.sqrt(b * s * s); return T.integrate((x) => (T.normalPdf((x - a * m) / sa) / sa) * (1 - Q(T, L - x, b * m, sb)), a * m - 8 * sa, a * m + 8 * sa, 200); };

export default {
  "t4-chal-power-model/two-power-models/table": (q, T) => {
    const { X, Y, p, c } = q.params, u = X.map((x) => Math.log(x)), w = Y.map((y) => Math.log(y)), n = X.length, S = T.sum, b = (n * S(u.map((v, i) => v * w[i])) - S(u) * S(w)) / (n * S(u.map((v) => v * v)) - S(u) ** 2), a = Math.exp(T.mean(w) - b * T.mean(u)), ss = (f) => S(X.map((x, i) => (f(x) - Y[i]) ** 2)), s1 = ss((x) => a * Math.exp(b * Math.log(x))), s2 = ss((x) => c * Math.exp(p * Math.log(x)));
    T.require(Number(/res\}\} = (?:\$)?([\d.\\,]+)/.exec(q.parts[3].prompt)[1].replace(/\\,/g, "")) - s1 < 0.01 * s1, "printed SSres"); const f = (x) => a * x ** b;
    return { a: abs(T, b, 1e-6), b: abs(T, a, 1e-6), c: abs(T, s2, 1e-6), d: T.optionWhere(q, "d", (_, i, t) => t.includes(`Model $${s1 < s2 ? 1 : 2}$`) && /is less/.test(t)), e: abs(T, 100 * Math.abs(f(14) / f(7) - 1), 1e-5) };
  },
  "t4-chal-best-constant/ssres-as-a-function/table": (q, T) => {
    const { X, Y, g, S } = q.params, ss = (k) => T.sum(X.map((x, i) => (Y[i] - k * x ** g) ** 2)), e = T.extremum(ss, 0, 40, "min", 20000); T.require(!/cyclist/.test(q.stem) || 1 / (2 * e.x) < 5.6, "a bicycle can brake like this"); let hi = e.x; while (ss(hi) <= S) hi += 1e-3;
    return { a: ({ k }) => ss(k), b: abs(T, T.bisect((k) => T.deriv(ss, k, 1e-3), 0, 40), 1e-5), c: abs(T, e.value, 1e-4), d: abs(T, T.bisect((k) => ss(k) - S, hi - 2e-3, hi + 1e-3), 1e-5) };
  },
  "t4-chal-poisson-fit/estimated-mean-and-merged-classes/table": (q, T) => {
    const { f } = q.params, all = f.flatMap((v, i) => Array(v).fill(i)), N = all.length, m = T.mean(all), pm = (k) => Math.exp(-m + k * Math.log(m) - lg(k + 1)), up = (j) => N * T.sum([...Array(60)].map((_, i) => pm(j + i))), ok = ints(1, f.length + 3, (j) => up(j) > 5 && ints(0, j - 1, (i) => N * pm(i) <= 5).length === 0), j = Math.max(...ok);
    const O = [...Array(j)].map((_, i) => all.filter((v) => v === i).length); O.push(all.filter((v) => v >= j).length); const E = O.map((_, i) => (i < j ? N * pm(i) : up(j))), x2 = T.sum(O.map((o, i) => (o * o) / E[i])) - N; T.require(E.every((e) => e > 5), "expected over 5");
    return { a: near(T, m, 1e-9), b: abs(T, N * pm(0), 1e-6), c: j, d: abs(T, chiTail(T, x2, O.length - 2), 1e-3), e: O.length - 1 };
  },
  "t4-chal-load-limit/sum-or-multiple/words": (q, T) => {
    const { a, b, s, t, n, r, L, al } = q.params, sb = Math.sqrt(r) * t, B = T.integrate((x) => (T.normalPdf((x - r * b) / sb) / sb) * (1 - Q(T, x, n * a, s * Math.sqrt(n))), r * b - 8 * sb, r * b + 8 * sb, 300);
    const good = ints(n - 7, n + 3, (k) => pTotal(T, k, a, s, L) < al); return { a: abs(T, pTotal(T, n, a, s, L), 1e-4), b: abs(T, B, 1e-4), c: Math.max(...good) };
  },
  "t4-chal-from-two-sums/interval-from-sums/words": (q, T) => {
    const { n, X, Q, c, cl, sg, wd } = q.params, m = X / n, v = T.bisect((v) => v * (n - 1) + n * m * m - Q, 0, Q), t = T.bisect((t) => tail(T, t, n - 1) - (1 - c / 100) / 2, 0, 15, 45), h = t * Math.sqrt(v / n), z = T.invNorm(0.5 + c / 200);
    return { a: abs(T, v, 1e-6), b: abs(T, m - h, 1e-6), c: T.option(cl > m - h && cl < m + h), d: least(T, (k) => 2 * z * (sg / Math.sqrt(k)) < wd, 2000, "sample size") };
  },
  "t5-chal-fastest-spread/logistic-growth-rate/words": (q, T) => {
    const { L, y0, t1, y1 } = q.params, dN = (k) => (_, [N]) => [k * N * (1 - N / L)], k = T.bisect((k) => rk(dN(k), [y0], 0, t1, 100)[0] - y1, 0, 4, 60), N = (t) => L / (1 + (L / y0 - 1) * Math.exp(-k * t)), g = (t) => T.deriv(N, t, 1e-3), e = T.extremum(g, 0, 60, "max", 3000);
    return { a: near(T, L / y0 - 1), b: abs(T, k, 1e-5), c: abs(T, e.x, 1e-3), d: abs(T, e.value, 1e-4), e: abs(T, T.bisect((t) => g(t) - g(0), e.x + 0.1, 130), 1e-3) };
  },
  "t5-chal-camera-must-turn/rate-of-turning/words": (q, T) => {
    const { v, s, y, q: k, w } = q.params, th = (d) => (t) => Math.atan2(v * t, d), r = (d, h) => T.deriv(th(d), h / v, 1e-4), top = (d) => Math.max(...[0, 1, 2, 5, 10, 30].map((h) => r(d, h)));
    return { a: abs(T, r(s, y), 1e-5), b: abs(T, T.bisect((h) => r(s, h) - r(s, 0) / k, 0, 40 * s), 1e-4), c: abs(T, T.bisect((d) => top(d) - w, 0.1, 5000), 1e-4) };
  },
  "t5-chal-smooth-lift/motion-from-sine-acceleration/words": (q, T) => {
    const { A, k, H } = q.params, vel = (t) => T.integrate((u) => A * Math.sin(k * u), 0, t, 200), stop = (k) => { const v = (t) => (A / k) * (1 - Math.cos(k * t)); let t = 1 / k; while (v(t + 0.01 / k) < v(t) === false || v(t) > 1e-3 * (A / k)) t += 0.001 / k; return T.extremum(v, t - 0.2 / k, t + 0.2 / k, "min", 400).x; }, dist = (k) => rk((t, [s, v]) => [v, A * Math.sin(k * t)], [0, 0], 0, stop(k), 300)[0];
    const kk = T.bisect((x) => dist(x) - H, 0.02, 12, 40); return { a: ({ t }) => vel(t), b: abs(T, T.extremum(vel, 0, stop(k), "max", 200).value, 1e-5), c: abs(T, dist(k), 1e-4), d: abs(T, stop(kk), 1e-3) };
  },
  "t5-chal-drifting-to-a-stop/speed-in-time-and-in-distance/words": (q, T) => {
    const { V, t1, v1, S } = q.params, f = (k) => (_, [s, v]) => [v, -k * v], k = T.bisect((k) => rk(f(k), [0, V], 0, t1, 60)[1] - v1, 0, 5, 60), at = (t) => rk(f(k), [0, V], 0, t, 300);
    return { a: abs(T, k, 1e-5), b: ({ s, k: c }) => { let t = 0; const g = (t) => (V / c) * (1 - Math.exp(-c * t)) - s; if (s >= V / c) return V - c * s; t = T.bisect(g, 0, 400 / c, 90); return V * Math.exp(-c * t); }, c: abs(T, at(30 / k)[0], 1e-4), d: abs(T, T.bisect((t) => at(t)[0] - S, 0, 30 / k, 50), 1e-4) };
  },
  "t5-chal-shrinking-sphere/rate-proportional-to-surface/words": (q, T) => {
    const { R, t1, r1, p } = q.params, W = (4 / 3) * Math.PI, vol = (k, t) => rk((_, [v]) => [-k * 4 * Math.PI * Math.cbrt(Math.max(v, 0) / W) ** 2], [W * R ** 3], 0, t, 400)[0], k = T.bisect((k) => vol(k, t1) - W * r1 ** 3, 0, R / t1, 50), half = T.bisect((t) => vol(k, t) - (1 - p / 100) * W * R ** 3, 0, (0.999 * R) / k, 50);
    const t = T.bisect((t) => vol(k, t) / W - R ** 3 * 1e-6, t1, (0.9999 * R) / k, 30); // the volume that is left is one millionth at 99% of the total time
    T.require(Math.abs(t / (R / k) - 0.99) < 0.004, "time to disappear");
    return { a: ({ k: c }) => { const r = 1.7, e = 1e-4, V0 = W * r ** 3, dV = -c * 4 * Math.PI * r * r; return (Math.cbrt((V0 + dV * e) / W) - Math.cbrt((V0 - dV * e) / W)) / (2 * e); }, b: abs(T, k, 1e-4), c: abs(T, t1 + r1 / ((R - r1) / t1), 1e-6), d: abs(T, half, 1e-3) };
  },
  "t5-chal-door-closer/damping-and-eigenvalues/words": (q, T) => {
    const { k, c, X, h } = q.params, f = (c) => ([x, y]) => [y, -k * x - c * y], count = (c) => { let s = [X, 0], n = 0; for (let i = 0; i < 6000; i++) { const z = rk((_, v) => f(c)(v), s, 0, 0.01, 1); if (z[0] * s[0] < 0) n++; s = z; } return [n, Math.abs(s[0])]; }, [n, end] = count(c); T.require(end < X * 1e-3, "returns to rest");
    // the characteristic polynomial has real roots exactly when it is not positive at its lowest point
    const cm = T.bisect((c) => T.extremum((l) => l * l + c * l + k, -60, 0, "min", 600).value, 0.1, 60, 60);
    return { a: ({ x, y }) => f(c)([x, y])[1], b: abs(T, eul(f(c), [X, 0], h, 3)[0], 1e-6), c: T.option(n > 1 ? "osc" : "dir"), d: abs(T, cm, 1e-4) };
  },
  "t5-chal-ball-in-air/height-with-and-without-resistance/words": (q, T) => {
    const { u, k } = q.params, f = ([y, v]) => [v, -9.8 - k * v * v], out = [...Array(26)].map((_, i) => eul(f, [0, u], 0.1, i)), j = out.findIndex(([, v]) => v < 0), top = Math.max(...out.slice(0, j + 1).map(([y]) => y)), free = T.extremum((t) => u * t - 4.9 * t * t, 0, 5, "max", 3000).value;
    T.require(j > 4, "several steps"); return { a: abs(T, free), b: abs(T, out[3][1], 1e-6), c: abs(T, top, 1e-6), d: abs(T, 100 * (1 - top / free)) };
  },
  "t5-chal-filling-a-bowl/volume-depth-and-rate/words": (q, T) => {
    const { a, b, H, R, h1 } = q.params, V = (h) => T.integrate((y) => Math.PI * (a + b * y), 0, h, 200), dep = (t) => T.bisect((h) => V(h) - R * t, 0, 2 * H, 50), full = V(H) / R, t1 = V(h1) / R;
    return { a: ({ h }) => V(h), b: abs(T, T.deriv(dep, t1, 1e-2), 1e-3), c: abs(T, dep(full / 2), 1e-4) };
  },
};
