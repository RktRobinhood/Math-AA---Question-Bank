// Independent verifiers for assets/js/engine/generators/exam-variety.js: limits are taken numerically,
// integrals by Simpson's rule, unknowns by brute-force search, in place of the algebra the generators use.
const near = (T, v, rel = 1e-5) => T.approx(v, rel * Math.max(1, Math.abs(v)));
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what) => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const simpson = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; };
const slope = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
const bisect = (f, a, b) => { let u = f(a); for (let i = 0; i < 100; i++) { const m = (a + b) / 2, v = f(m); if (u * v <= 0) b = m; else { a = m; u = v; } } return (a + b) / 2; };
const eq = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
// how many times f crosses or touches the height k, on a fine grid that contains the turning points
const hits = (f, k) => { let n = 0; const st = 1 / 64; for (let i = -40 * 64; i < 40 * 64; i++) { const u = f(i * st) - k, v = f((i + 1) * st) - k; if (Math.abs(u) < 1e-12) n++; else if (u * v < 0) n++; } return n; };

export default {
  "t5-more-limit-product/rewrite-as-quotient/equation": (q, T) => {
    const { a, b, c, m } = q.params, x = 1e7;
    return { a: T.approx(b * x * Math.log1p(a / x), 1e-3), b: T.approx((m * b * x + c) * Math.log1p(a / x), 1e-3) };
  },
  "t5-more-limit-away-from-zero/limit-at-a-point/equation": (q, T) => {
    const { a, n, m } = q.params, lim = (k) => { const F = (h) => ((a + h) ** n - a ** n - k * h) / Math.expm1(h); return (F(1e-4) + F(-1e-4)) / 2; };
    return { a: T.approx(lim(0), 1e-4), b: only(T, whole(-60, 120, (k) => Math.abs(lim(k) - m) < 1e-3), "k") };
  },
  "t2-more-even-odd-parts/separate-odd-and-even/equation": (q, T) => {
    const { s, d } = q.params, f = only(T, whole(-20, 20, (f) => s - f === d + f), "odd part");
    return { a: f, b: s - f, c: -f * (s - f) };
  },
  "t2-more-meets-own-inverse/intersection-with-inverse/equation": (q, T) => {
    const { h, k } = q.params, f = (x) => (x - h) ** 2 + k, e = T.extremum(f, -20, 30, "min", 8000);
    const inv = (y) => bisect((x) => f(x) - y, h, h + 60);
    return { a: near(T, e.x, 1e-3), b: near(T, e.value, 1e-5), c: only(T, whole(Math.max(h + 1, k), 40, (x) => eq(f(x), inv(x), 1e-7)), "meeting point") };
  },
  "t5-more-inverse-tan-limit/upper-limit-of-integral/equation": (q, T) => {
    const { a, d, m } = q.params, F = (k) => simpson((x) => (m * a) / (x * x + a * a), 0, k, 400), k = bisect((x) => F(x) - (m * Math.PI) / d, 0.01, 2 * a);
    // as k grows the integral tends to m pi / 2, so m is read from half of that
    const M = only(T, whole(1, 9, (v) => eq(F(a), (v * Math.PI) / 4, 1e-6)), "multiplier");
    return { a: only(T, whole(1, 30, (n) => eq(M * Math.atan(k / n), (m * Math.PI) / d, 1e-6)), "n"), b: M, c: near(T, k) };
  },
  "t5-more-differentiate-to-integrate/hence-integrate-arctan/equation": (q, T) => {
    const { k, c } = q.params;
    return { a: near(T, slope((x) => c * x * Math.atan(k * x), 1 / k)), b: near(T, simpson((x) => c * Math.atan(k * x), 0, 1 / k)) };
  },
  "t2-more-oblique-reconstruct/coefficients-from-asymptotes/equation": (q, T) => {
    const { m, n, h, s } = q.params, X = 1e6, c = only(T, whole(-60, 60, (c) => c / -h === s), "c");
    const f = (a, b, x) => (a * x * x + b * x + c) / (x - h);
    const a = only(T, whole(-9, 9, (a) => Math.abs(f(a, 0, X) / X - m) < 1e-3), "a");
    return { a: c, b: a, c: only(T, whole(-60, 60, (b) => Math.abs(f(a, b, X) - m * X - n) < 0.01), "b") };
  },
  "t2-more-linear-over-quadratic/coefficients-from-features/equation": (q, T) => {
    const { u, v, a, y0 } = q.params, D = (b, c, x) => x * x + b * x + c, found = [];
    for (let b = -12; b <= 12; b++) for (let c = -40; c <= 0; c++) if (D(b, c, u) === 0 && D(b, c, v) === 0) found.push([b, c]);
    const [b, c] = only(T, found, "denominator"), Q = only(T, whole(-60, 60, (x) => eq(x / c, y0)), "q");
    return { a: b, b: c, c: Q, d: only(T, whole(-60, 60, (p) => p * a + Q === 0), "p") };
  },
  "t3-more-perpendicular-two-values/two-values-of-parameter/equation": (q, T) => {
    const { B, z, w } = q.params, t = whole(-30, 30, (t) => dot([t, B, z], [t, t, w]) === 0);
    T.require(t.length === 2, "two integer values");
    return { a: t[0], b: t[1], c: dot([t[1], B, z], [t[1], B, z]) };
  },
  "t3-more-obtuse-condition/range-for-obtuse-angle/equation": (q, T) => {
    const { p, q: Q, r, c, d } = q.params, ang = (k) => (Math.acos(dot([k, c, d], [p, Q, r]) / Math.hypot(k, c, d) / Math.hypot(p, Q, r)) * 180) / Math.PI;
    return { a: only(T, whole(-80, 80, (k) => eq(ang(k), 90, 1e-7)), "right angle"), b: whole(-80, 80, (k) => ang(k) > 90 + 1e-7 && ang(k) < 180 - 1e-5).pop() };
  },
  "t1-more-partial-fraction-points/numerators-from-two-points/equation": (q, T) => {
    const { p, q: Q, r, f0 } = q.params, found = [];
    for (let A = -12; A <= 12; A++) for (let B = -12; B <= 12; B++) { const f = (x) => A / (x + p) + B / (x + Q); if ((A || B) && eq(f(0), f0 / (p * Q)) && eq(f(r), 0)) found.push([A, B]); }
    const [A, B] = only(T, found, "pair"), N = (x) => (A / (x + p) + B / (x + Q)) * (x + p) * (x + Q);
    return { a: A, b: B, c: near(T, N(3) - N(2)) };
  },
  "t1-more-telescoping-to-infinity/sum-to-infinity/equation": (q, T) => {
    const { a, d, m } = q.params, u = (r) => (m * d) / ((r + a) * (r + a + d)), found = [];
    for (let A = -20; A <= 20; A++) for (let B = -20; B <= 20; B++) if ([1, 2, 5].every((r) => eq(A / (r + a) + B / (r + a + d), u(r)))) found.push([A, B]);
    const [A, B] = only(T, found, "pair"); let s = 0; const N = 20000; for (let r = N; r >= 1; r--) s += u(r);
    return { a: A, b: B, c: T.approx(s + (m * d) / (N + a + d / 2 + 0.5), 1e-6) };
  },
  "t2-more-modulus-solution-count/line-heights-by-solution-count/equation": (q, T) => {
    const { p, m } = q.params, f = (x) => x * x - 2 * p * x + p * p - m;
    const ks = whole(0, 40, (k) => hits((x) => Math.abs(f(x)), k) === 3);
    return { a: only(T, ks, "three-solution height"), b: whole(1, 40, (k) => hits((x) => Math.abs(f(x)), k) === 4).pop(), c: only(T, whole(-20, 60, (k) => hits((x) => f(Math.abs(x)), k) === 3), "height") };
  },
  "t2-more-range-under-transforms/ranges-from-a-range/equation": (q, T) => {
    const { a, b, c } = q.params, ys = [...Array((a + b) * 100 + 1)].map((_, i) => (i - a * 100) / 100);
    return { a: Math.max(...ys.map(Math.abs)), b: Math.min(...ys.map((y) => y * y)), c: near(T, Math.max(...ys.map((y) => 1 / (y + a + c)))) };
  },
  "t3-more-point-at-distance/point-at-given-distance/equation": (q, T) => {
    const { p, d, D } = q.params, at = (t) => p.map((x, i) => x + t * d[i]), ts = whole(-20, 20, (t) => eq(Math.hypot(...at(t).map((x, i) => x - p[i])), D)).sort((s, t) => at(s)[0] - at(t)[0]);
    T.require(ts.length === 2, "two points");
    return { a: ts[1], b: at(ts[1])[2], c: at(ts[0])[1] };
  },
  "t3-more-sec-tan-sum/conjugate-of-sec-plus-tan/equation": (q, T) => {
    const { p, q: Q } = q.params, t = bisect((x) => 1 / Math.cos(x) + Math.tan(x) - p / Q, 0, Math.PI / 2 - 1e-6);
    return { a: near(T, 1 / Math.cos(t) - Math.tan(t)), b: near(T, Math.cos(t)), c: near(T, Math.sin(t)) };
  },
  "t1-more-complex-plus-modulus/equation-with-modulus/equation": (q, T) => {
    const { a, b } = q.params, x = only(T, whole(-80, 80, (x) => eq(x + Math.hypot(x, b), a)), "real part");
    return { a: b, b: x, c: x * x + b * b };
  },
  "t1-more-complex-square-root/square-root-by-parts/equation": (q, T) => {
    const { a, b } = q.params, r = Math.sqrt(Math.hypot(a, b)), t = Math.atan2(b, a) / 2, x = r * Math.cos(t), y = r * Math.sin(t);
    T.require(x > 0, "the root with positive real part");
    return { a: near(T, x * y), b: near(T, x), c: near(T, y) };
  },
  "t1-more-difference-of-squares-proof/prove-then-solve/equation": (q, T) => {
    const { k, N } = q.params;
    T.require(whole(1, 60, (n) => !Number.isInteger(Math.sqrt(n * (n + 2 * k) + k * k))).length === 0, "always a square");
    return { b: only(T, whole(1, 400, (n) => n * (n + 2 * k) === N), "n") };
  },
  "t1-more-bound-from-square/greatest-value-from-inequality/equation": (q, T) => {
    const { p, c, K } = q.params, e = T.extremum((x) => K / (x * x - 2 * p * x + p * p + c), -20, 30, "max", 8000);
    return { b: near(T, e.value), c: near(T, e.x, 1e-3) };
  },
  "t5-more-product-stationary/turning-point-of-product/equation": (q, T) => {
    const { k, p } = q.params, f = (x) => (x - p) * Math.exp(k * x), g = (x) => slope(f, x) * Math.exp(-k * x);
    return { a: near(T, slope(f, 0), 1e-4), b: near(T, bisect(g, p - 2, p + 2), 1e-4) };
  },
  "t4-more-normal-symmetry-conditional/conditional-from-symmetry/equation": (q, T) => {
    const { mu, d, p } = q.params, phi = (z) => 0.5 + simpson((t) => Math.exp(-t * t / 2) / Math.sqrt(2 * Math.PI), 0, z, 400);
    const z = bisect((z) => phi(z) - p / 100, -4, 0), s = -d / z, F = (x) => phi((x - mu) / s);
    return { a: near(T, F(mu + d)), b: near(T, F(mu + d) - F(mu - d)), c: near(T, (1 - F(mu)) / (1 - F(mu - d))) };
  },
  "t5-more-parallel-gradient-points/two-points-with-one-gradient/equation": (q, T) => {
    const { b, c, k, g } = q.params, x = whole(-20, 20, (x) => Math.abs(slope((x) => x ** 3 + b * x * x + c * x + k, x) - g) < 1e-3);
    T.require(x.length === 2, "two points");
    return { a: x[0], b: x[1] };
  },
  "t2-more-transform-backwards/original-point-from-image/equation": (q, T) => {
    const { a, h, k, X, Y, z } = q.params;
    return { a: only(T, whole(-30, 30, (x) => x + h === X), "x"), b: only(T, whole(-30, 30, (y) => a * y + k === Y), "y"), c: only(T, whole(-30, 30, (c) => a * c + k === z), "asymptote") };
  },
  "t3-more-ai-two-triangles/side-lengths-giving-two-triangles/equation": (q, T) => {
    const { A, b } = q.params, t = (A * Math.PI) / 180, C = [b * Math.cos(t), b * Math.sin(t)];
    // slide B along the ray from A and count the positions with BC = a
    const count = (a) => { let n = 0; for (let x = 0.0005; x < 60; x += 0.001) if ((Math.hypot(C[0] - x, C[1]) - a) * (Math.hypot(C[0] - x - 0.001, C[1]) - a) <= 0) n++; return n; };
    let least = Infinity; for (let x = 0; x < 30; x += 0.001) least = Math.min(least, Math.hypot(C[0] - x, C[1]));
    const two = whole(1, 40, (a) => a < b && count(a) === 2);
    return { a: near(T, least), b: two[0], c: two.length };
  },
  "t3-more-ai-unit-circle-symmetry/ratios-of-related-angles/equation": (q, T) => {
    const { y, h, k } = q.params, t = Math.PI - Math.asin(y / h);
    return { a: near(T, Math.cos(t)), b: near(T, Math.tan(t)), c: near(T, Math.cos((k * Math.PI) / 180 - t)) };
  },
  "t3-more-ai-line-equal-coordinates/point-with-equal-coordinates/equation": (q, T) => {
    const { a, d } = q.params, at = (t) => a.map((x, i) => x + t * d[i]), t = only(T, whole(-60, 60, (t) => at(t)[0] === at(t)[1]), "parameter");
    return { a: t, b: at(t)[2], c: near(T, Math.hypot(...at(t).map((x, i) => x - a[i]))) };
  },
  "t3-more-ai-line-reaches-ground/where-the-line-reaches-ground/equation": (q, T) => {
    const { p, q: Q } = q.params, at = (t) => p.map((x, i) => (1 - t) * x + t * Q[i]), t = only(T, whole(-60, 60, (t) => at(t)[2] === 0), "parameter");
    return { a: t, b: at(t)[0], c: near(T, Math.hypot(...at(t).map((x, i) => x - p[i]))) };
  },
  "t4-more-ai-sum-or-multiple/sum-against-multiple/equation": (q) => {
    const { mu, s, n, c } = q.params;
    // exact enumeration with a two-point variable, mu - s or mu + s
    let e = 0, e2 = 0; for (let m = 0; m < 1 << n; m++) { let t = c; for (let i = 0; i < n; i++) t += m & (1 << i) ? mu + s : mu - s; e += t; e2 += t * t; }
    const N = 1 << n, y = [n * (mu - s), n * (mu + s)], my = (y[0] + y[1]) / 2;
    return { a: e / N, b: Math.round(e2 / N - (e / N) ** 2), c: ((y[0] - my) ** 2 + (y[1] - my) ** 2) / 2 };
  },
  "t4-more-ai-pooled-mean/combine-two-samples/equation": (q, T) => {
    const { n, m, a, b, v, w } = q.params, N = n + m, mean = (n * a + m * b) / N;
    // spread of the pooled data as within-sample plus between-sample variation
    const ss = n * v + m * w + n * (a - mean) ** 2 + m * (b - mean) ** 2;
    return { a: near(T, mean), b: Math.round(ss + N * mean * mean), c: near(T, ss / (N - 1)) };
  },
  "t5-more-ai-profit-from-derivative/greatest-value-from-derivative/equation": (q, T) => {
    const { p, q: Q, c } = q.params, d = (x) => -3 * x * x + 3 * (p + Q) * x - 3 * p * Q, x = only(T, whole(1, 30, (x) => eq(d(x), 0) && d(x - 0.01) > 0 && d(x + 0.01) < 0), "maximum");
    return { a: x, b: near(T, c + simpson(d, 0, x)) };
  },
  "t5-more-ai-fit-minimum/coefficients-from-minimum/equation": (q, T) => {
    const { m, v, x } = q.params, found = [];
    for (let a = 1; a <= 20; a++) { const b = m * (v - a * m), f = (x) => a * x + b / x; if (b > 0 && f(m - 0.01) > v && f(m + 0.01) > v) found.push([a, b]); }
    const [a, b] = only(T, found, "model");
    return { a, b, c: a * x + b / x };
  },
  "t1-more-ai-decibel-machines/add-equal-sources/equation": (q, T) => {
    const { L, n, up } = q.params, S = (k) => 10 * Math.log10(k * 10 ** (L / 10));
    return { a: near(T, S(n)), b: whole(1, 200, (k) => S(k) <= L + up).pop() };
  },
  "t3-more-ai-equidistant-mast/point-equidistant-from-three/equation": (q, T) => {
    const { b, p, q: Q } = q.params, x = only(T, whole(-5, 40, (x) => Math.abs(x) === Math.abs(x - 2 * b)), "x");
    const y = only(T, whole(-60, 60, (h) => eq(Math.hypot(x, h / 2), Math.hypot(x - p, h / 2 - Q))), "y") / 2;
    return { a: x, b: y, c: near(T, Math.hypot(x, y)) };
  },
};
