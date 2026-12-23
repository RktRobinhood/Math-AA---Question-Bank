// Independent verifiers for assets/js/engine/generators/chal-d-1.js: money, copies and sound are followed one step at a time,
// equations are solved by search or bisection, and complex numbers are added and turned as points of the plane.
const near = (T, v, rel = 1e-5) => T.approx(v, rel * Math.max(1, Math.abs(v)));
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what) => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const eq = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;
const nums = (cells) => cells.map((c) => Number(c.replace(/\$|\\,/g, "")));
const steps = (start, factor, target) => { let n = 0, v = start; while (v < target) { v *= factor; n++; } return n; };
const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];

export default {
  "t1-chal-dna-copies/cycles-and-real-factor/words": (q, T) => {
    const { s, k, n, u, w, n1, m } = q.params, N = s * 10 ** k, W = w * 1e-6, one = u * 1e-18; let v = N; for (let i = 0; i < n; i++) v += v; const r = T.bisect((x) => Math.log(N) + n1 * Math.log(x) - Math.log(m), 1.01, 3), c = steps(N * one, 2, W); T.require(r < 2, "slower than perfect");
    return { a: near(T, v), b: c, c: near(T, r), d: steps(N * one, r, W) - c, e: near(T, (Math.log10(m) - Math.log10(N)) / n1) };
  },
  "t1-chal-aftershocks/magnitude-of-a-total/words": (q, T) => {
    const { m, k, m1, d, n } = q.params, E = (M) => Math.pow(10, 4.8) * Math.pow(10, 1.5 * M), inv = (e) => T.bisect((M) => Math.log(E(M)) - Math.log(e), -2, 14); let tot = 0; for (let i = 0; i < n; i++) tot += E(m1 - i * d); return { a: near(T, E(m)), b: near(T, inv(k * E(m))), c: near(T, E(m1 - d) / E(m1)), d: near(T, inv(tot)) };
  },
  "t1-chal-van-replacement/deposit-for-a-future-price/words": (q, T) => {
    const { v, r, i, n, j } = q.params; let a = v, b = v; for (let y = 0; y < n; y++) { a -= (a * r) / 100; b += (b * i) / 100; } const grow = (m) => { let t = 0; for (let x = 0; x < m; x++) t = t * (1 + j / 1200) + 1; return t; }, p = (b - a) / grow(12 * n), l = (b - a) / grow(12 * (n - 1)); return { a: near(T, a), b: near(T, b - a), c: near(T, p), d: near(T, 12 * (n - 1) * l - 12 * n * p) };
  },
  "t1-chal-hall-income/row-with-the-greatest-income/words": (q, T) => {
    const { a, d, N, p, r, k, T: aim } = q.params; let s = a, c = p, seats = 0, tot = 0, best = [0, 0], m = 0, pk; for (let i = 1; i <= N; i++) { seats += s; tot += s * c; if (s * c > best[1]) best = [i, s * c]; if (!m && tot > aim) m = i; if (i === k) pk = c; s += d; c *= r; } T.require(best[0] > 1 && best[0] < N, "greatest row inside"); return { a: seats, b: near(T, pk), c: best[0], d: near(T, tot), e: m };
  },
  "t1-chal-prize-fund/prizes-from-a-fund/words": (q, T) => {
    const { F, i, cy, A, f, y } = q.params, year = (x) => { for (let c = 0; c < cy; c++) x += (x * i) / 100 / cy; return x; }; let b = F, n = 0; for (;;) { b = year(b); if (b < A) break; b -= A; n++; } let v = A, h = 0; for (let k = 0; k < y; k++) v /= 1 + f / 100; for (let w = A; w >= A / 2; h++) w /= 1 + f / 100; return { a: Math.floor(year(F) - F), b: n, c: near(T, v), d: h };
  },
  "t1-chal-box-from-card/cut-size-and-error/words": (q, T) => {
    const { L, W, T: vol, c } = q.params, V = (x) => (L - x - x) * (W - x - x) * x, z = T.roots((x) => V(x) - vol, 0.001, W / 2 - 0.001); T.require(z.length === 2 && Number(z[0].toFixed(1)) === c, "two cuts"); let hi = 0; for (let i = 0; i <= 100; i++) hi = Math.max(hi, V(c - 0.05 + i / 1000));
    return { a: ({ x }) => L * W * x - 2 * (L + W) * x * x + 4 * x ** 3, b: near(T, z[1]), c: near(T, (Math.abs(V(c) - vol) / vol) * 100), d: near(T, hi) };
  },
  "t1-chal-machine-noise/machines-and-distance/words": (q, T) => {
    const { L, n, lim, B, d0, X } = q.params, S = (l) => Math.exp((l * Math.LN10) / 10), lev = (s) => (10 * Math.log(s)) / Math.LN10; let g = 0; while (lev((g + 1) * S(L)) <= lim) g++; return { a: near(T, lev(n * S(L))), b: g, c: near(T, lev(S(L) + S(B))), d: near(T, T.bisect((d) => (S(L) * d0 * d0) / (d * d) - S(X), 0.5, 500)) };
  },
  "t1-chal-log-parameter/solutions-for-a-parameter/equation": (q, T) => {
    const { a, k, up } = q.params, f = (x) => 2 * Math.log(x) - Math.log(x - a), s = whole(a + 1, 999, (x) => eq(f(x), Math.log(k), 1e-9)); T.require(s.length === 2, "two solutions"); const x0 = T.extremum(f, a + 0.01, 10 * a), m = Math.min(f(x0.x ?? x0), f(2 * a));
    return { a: ({ k: t }) => { const g = (x) => x * x - t * (x - a); return g(0); }, b: up ? s[1] : s[0], c: near(T, Math.exp(m)), d: near(T, m) };
  },
  "t1-chal-heartbeats/combine-power-models/words": (q, T) => {
    const { m0, h0, f, up, T: L, en, g } = q.params, H = (m) => 1 / Math.sqrt(Math.sqrt(m)), E = (m) => m ** (en[0] / en[1]), beats = (m) => m ** (L[0] / L[1]) * H(m), per = (m) => E(m) / H(m), r = beats(50) / beats(2);
    return { a: near(T, h0 / H(m0)), b: near(T, up ? T.bisect((x) => 1 / H(x) - f, 1, 200) : 1 / H(f ** 4)), c: near(T, E(g)), d: near(T, Math.log(per(7) / per(1)) / Math.log(7)), e: T.option(eq(r, 1, 1e-9) ? "same" : r > 1 ? "more" : "less") };
  },
  "t1-chal-moon-orbits/power-law-from-a-log-line/table": (q, T) => {
    const { f, X, Y } = q.params, x = nums(q.table.rows[0].slice(1)), y = nums(q.table.rows[1].slice(1)), S = (g) => x.reduce((s, v, i) => s + g(v, y[i]), 0), D = 4 * S((a) => a * a) - S((a) => a) ** 2, n = (4 * S((a, b) => a * b) - S((a) => a) * S((a, b) => b)) / D, c = (S((a, b) => b) - n * S((a) => a)) / 4, t = (r) => 10 ** (c + n * Math.log10(r)), sp = (r) => (2 * Math.PI * r) / t(r);
    return { a: near(T, n), b: near(T, t(1)), c: near(T, Math.log(sp(5) / sp(2)) / Math.log(2.5)), d: near(T, T.bisect((k) => t(3 * k) - f * t(3), 1, 9)), e: near(T, (100 * Math.abs(t(X) - Y)) / Y) };
  },
  "t1-chal-noise-cancelling/sum-and-cancelling-wave/words": (q, T) => {
    const { a, b, be, w } = q.params, p = (t) => a * Math.sin(w * t) + b * Math.sin(w * t + be), P = (2 * Math.PI) / w; let best = 0; for (let i = 0; i < 4000; i++) if (p((i * P) / 4000) > p((best * P) / 4000)) best = i; const c = (best * P) / 4000, t = T.bisect((x) => a * Math.cos(w * x) + b * Math.cos(w * x + be), Math.max(0, c - P / 50), c + P / 50), al = Math.PI / 2 - w * t; T.require(al > 0 && al < Math.PI && t > 0, "phase in range");
    const R = p(t), g = T.bisect((g) => p(t + P / 4) + R * Math.sin(w * (t + P / 4) + g), al + Math.PI - 0.3, al + Math.PI + 0.3); return { a: near(T, R), b: near(T, al), c: near(T, t), d: T.approx(g, 1e-4) };
  },
  "t1-chal-spiral-logo/length-and-end-of-a-spiral/words": (q, T) => {
    const { a, c, d, l } = q.params; let z = [a, 0], p = [0, 0], tot = 0, n = 0, r, th; for (let i = 1; i < 3000; i++) { const s = Math.hypot(...z); if (!n && s < l) n = i; tot += s; p = [p[0] + z[0], p[1] + z[1]]; const y = mul(z, [c, d]); if (i === 1) { r = Math.hypot(...y) / s; th = Math.acos((z[0] * y[0] + z[1] * y[1]) / (s * Math.hypot(...y))); } z = y; } return { a: near(T, r), b: near(T, th), c: n, d: near(T, tot), e: near(T, Math.hypot(...p)) };
  },
  "t1-chal-turned-roots/roots-as-points/equation": (q, T) => {
    const { a, b } = q.params, z = [a, b], f = mul(z, z); T.require(eq(f[0] - 2 * a * z[0] + a * a + b * b, 0) && eq(f[1] - 2 * a * z[1], 0) && b > 0, "a root"); const Q = mul([0, 1], z), n = a * a + b * b;
    // w = x + iy with w(a - bi) = a + bi, by elimination
    const x = (a * a - b * b) / n, y = (b + b * x) / a, back = mul([x, y], [a, -b]); T.require(eq(back[0], a, 1e-9) && eq(back[1], b, 1e-9), "quotient"); return { a: b, b: near(T, Math.abs(z[0] * Q[1] - z[1] * Q[0]) / 2), c: near(T, x), d: -(Q[0] + Q[0]) };
  },
};
