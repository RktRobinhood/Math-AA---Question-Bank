// Independent verifiers for assets/js/engine/generators/vary-c-1.js: brute-force search, numerical calculus and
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
  "t1-vary-order-matters/choose-count/words": (q, T) => {
    const { kind, n, r } = q.params; let c = 0;
    for (let i = 0; i < n ** r; i++) { const d = []; for (let j = 0, v = i; j < r; j++, v = Math.floor(v / n)) d.push(v % n); if (kind === "power" || (kind === "perm" ? new Set(d).size === r : d.every((x, j) => !j || x > d[j - 1]))) c++; }
    const f = (k) => { let p = 1; for (let i = 2; i <= k; i++) p *= i; return p; }, val = { comb: f(n) / f(r) / f(n - r), perm: f(n) / f(n - r), power: n ** r, other: r ** n };
    return { a: T.optionWhere(q, "a", (v) => val[v] === c) };
  },
  "t1-vary-take-out-factor/factor-and-inner-coefficient/equation": (q, T) => {
    const { A, b, n } = q.params, f = (x) => (A + b * x) ** n, c = f(0);
    return { a: near(T, c), b: near(T, ((f(0.01) / c) ** (1 / n) - 1) / 0.01) };
  },
  // the terms of a geometric series with ratio ax die away only inside the interval
  "t1-vary-allowed-input/choose-valid-value/equation": (q, T) => ({ a: T.optionWhere(q, "a", (x) => Math.abs((q.params.a * x) ** 400) < 1e-3) }),
  "t1-vary-pf-recombine/single-numerator/equation": (q, T) => {
    const { A, B, r, s } = q.params, N = (x) => (A / (x - r) + B / (x - s)) * (x - r) * (x - s);
    return { a: near(T, N(20.5) - N(19.5)), b: near(T, 2 * N(20.5) - N(41)) };
  },
  "t1-vary-pf-right-form/choose-form/equation": (q, T) => {
    const c = q.params.r * q.params.s, b = -(q.params.r + q.params.s);
    return { a: T.optionWhere(q, "a", ([u, v, j]) => j === "sum" && u * u + b * u + c === 0 && v * v + b * v + c === 0) };
  },
  "t1-vary-pf-test-by-value/choose-split/equation": (q, T) => {
    const { a, b, r, s } = q.params;
    return { a: T.optionWhere(q, "a", ([A, B]) => [7.3, -8.1].every((x) => eq((a * x + b) / ((x - r) * (x - s)), A / (x - r) + B / (x - s)))) };
  },
  "t1-vary-pf-unknown-numerator/one-numerator-given/equation": (q, T) => {
    const { B, m, r, s } = q.params, [A, k] = only(T, pairs(-20, 20, (A, k) => [7.3, -8.1].every((x) => eq((k * x + m) / ((x - r) * (x - s)), A / (x - r) + B / (x - s)))), "pair");
    return { a: A, b: k };
  },
  "t1-vary-pf-missing-factor/unknown-in-denominator/equation": (q, T) => {
    const { r, B, c } = q.params;
    return { a: only(T, whole(1, 60, (a) => a !== -r && eq(c / ((9.5 - r) * (9.5 + a)), B / (9.5 - r) - B / (9.5 + a)))) };
  },
  "t1-vary-pf-area/logarithm-argument/equation": (q, T) => {
    const { p, q: Q, m, u, v } = q.params, f = (x) => (m * (Q - p)) / ((x + p) * (x + Q));
    return { a: only(T, whole(1, 9, (A) => eq(f(2.5), A / (2.5 + p) - A / (2.5 + Q)))), b: near(T, Math.exp(simpson(f, u, v))) };
  },
  "t1-vary-pf-quadratic-first/constants-after-factorising/equation": (q, T) => {
    const { a, b, r, c1, c0 } = q.params, [A, B] = only(T, pairs(-12, 12, (A, B) => [7.3, -8.1].every((x) => eq((c1 * x + c0) / (a * x * x + (b - a * r) * x - b * r), A / (a * x + b) + B / (x - r), 1e-8))), "pair");
    return { a: B, b: A };
  },
  "t1-vary-pf-then-series/coefficient-and-validity/equation": (q, T) => {
    const { p, q: Q, c0, c1 } = q.params, f = (x) => (c0 + c1 * x) / ((1 + p * x) * (1 + Q * x));
    const [A, B] = only(T, pairs(-12, 12, (A, B) => [0.31, 2.7].every((x) => eq(f(x), A / (1 + p * x) + B / (1 + Q * x), 1e-8))), "pair"), R = 0.05;
    // Taylor coefficient from values on a small circle; the radius is the distance to the nearest pole
    const co = mean((t) => { const x = pol(R, t), den = mul(add([1, 0], [p * x[0], p * x[1]]), add([1, 0], [Q * x[0], Q * x[1]])), n = [c0 + c1 * x[0], c1 * x[1]], w = mul(mul(n, [den[0], -den[1]]), pol(1, -2 * t)); return w[0] / dot(den, den); }) / R ** 2;
    return { a: A, b: B, c: near(T, co), d: near(T, Math.min(...[p, Q].map((k) => Math.abs(-1 / k)))) };
  },
  "t1-vary-pf-spread-time/time-and-size/words": (q, T) => {
    const { c, N, a, b, t } = q.params, F = (x) => simpson((u) => c / (u * (N - u)), a, x);
    const A = only(T, whole(1, 30, (h) => eq(c / (77 * (N - 77)), h / 2 / 77 + h / 2 / (N - 77)))) / 2;
    return { a: A, b: near(T, F(b)), c: near(T, bisect((x) => F(x) - t, a + 1, N * 0.95)) };
  },
  "t1-vary-power-of-i/power-and-next-one/equation": (q, T) => {
    const p = (n) => { let z = [1, 0]; for (let i = 0; i < n; i++) z = mul(z, [0, 1]); return z; }, z = p(q.params.n);
    return { a: T.optionWhere(q, "a", (k) => same(p(k), z)), b: [1, 2, 3, 4].find((k) => same(p(q.params.n + k), [1, 0])) };
  },
  "t1-vary-match-parts/two-real-unknowns/equation": (q, T) => {
    const { a, b, c, d, e, f } = q.params, [x, y] = only(T, pairs(-20, 20, (x, y) => a * x + b === e && c * y + d === f));
    return { a: x, b: y };
  },
  "t1-vary-argument-quadrant/choose-argument/equation": (q, T) => ({ a: T.optionWhere(q, "a", (t) => same(pol(len([q.params.a, q.params.b]), t), [q.params.a, q.params.b])) }),
  "t1-vary-square-slip/correct-a-squared-number/words": (q) => ({ a: mul([q.params.a, q.params.b], [q.params.a, q.params.b])[0] }),
  "t1-vary-argand-parallelogram/sum-and-diagonal/words": (q, T) => {
    const { a, b, c, d } = q.params, [x, y] = only(T, pairs(-20, 20, (x, y) => eq(x / 2, (a + c) / 2) && eq(y / 2, (b + d) / 2)), "corner"); // the diagonals share a midpoint
    return { a: x, b: y, c: near(T, len([a - c, b - d])) };
  },
  "t1-vary-force-real/constant-for-real-or-imaginary/equation": (q, T) => {
    const { a, b, c, real } = q.params, i = real ? 1 : 0, k = only(T, whole(-40, 40, (k) => mul([k, a], [b, c])[i] === 0));
    T.require(mul([k, a], [b, c])[1 - i] !== 0, "a non-zero number");
    return { a: k, b: mul([k, a], [b, c])[1 - i] };
  },
  "t1-vary-number-with-conjugate/number-from-conjugate-equation/equation": (q, T) => {
    const { k, p, q: Q } = q.params, z = only(T, pairs(-20, 20, (x, y) => same(add([x, y], [k * x, -k * y]), [p, Q])));
    return { a: z[0], b: z[1], c: mul(z, [z[0], -z[1]])[0] };
  },
  "t1-vary-modulus-of-product/parameter-from-modulus/equation": (q, T) => {
    const { a, b, c, M2 } = q.params;
    return { a: near(T, len([b, c])), b: only(T, whole(1, 99, (k) => { const z = mul([k, a], [b, c]); return dot(z, z) === M2; })) };
  },
  "t1-vary-complex-coefficients/second-root-and-coefficients/equation": (q, T) => {
    const { a, b, s } = q.params, z = [a, b], w = mul(add(mul(z, z), mul(s, z)), [-1, 0]);
    const o = only(T, pairs(-20, 20, (x, y) => !(x === a && y === b) && same(add(add(mul([x, y], [x, y]), mul(s, [x, y])), w), [0, 0])), "other root");
    return { b: o[0], c: o[1], d: w[0] };
  },
  "t1-vary-argument-condition/parameter-from-argument/equation": (q, T) => {
    const { a, b, c, th } = q.params, z = (k) => mul([k, a], [b, c]), k = only(T, T.roots((k) => { const w = mul(z(k), pol(1, -th)); return w[1]; }, -100, 100, 2000).filter((k) => eq(arg(z(k)), th, 1e-6)));
    return { a: z(0)[0], b: near(T, k), c: near(T, len(z(k))) };
  },
  "t1-vary-combine-euler/modulus-and-argument-of-product/equation": (q, T) => {
    const { r, s, a, b, div } = q.params, z = mul(pol(r, a * PI), div ? pol(1 / s, -b * PI) : pol(s, b * PI));
    return { a: near(T, len(z)), b: near(T, arg(z)) };
  },
  "t1-vary-principal-argument/argument-in-range/equation": (q, T) => ({ a: near(T, arg(pol(1, (q.params.n / q.params.d) * PI))) }),
  "t1-vary-match-polar-form/choose-polar-form/equation": (q, T) => ({ a: T.optionWhere(q, "a", ([r, t]) => same(pol(r, t * PI), [q.params.x, q.params.y])) }),
  "t1-vary-undo-product/missing-factor-polar/equation": (q, T) => {
    const { r, a, R, S, im } = q.params, z = pol(r, a * PI), p = pol(R, S * PI), w = mul(p, [z[0] / (r * r), -z[1] / (r * r)]);
    return { a: near(T, len(w)), b: near(T, arg(w)), c: near(T, w[im ? 1 : 0]) };
  },
  "t1-vary-euler-pair/sum-and-difference-of-exponentials/equation": (q, T) => {
    const { t, p, q: Q } = q.params, z = pol(1, t * PI), c = pol(1, -t * PI);
    return { a: near(T, p * (z[0] + c[0])), b: near(T, Q * (z[1] - c[1])) };
  },
  "t1-vary-find-the-turn/scale-factor-and-angle/words": (q, T) => {
    const { a, b, c, e } = q.params, k = len([c, e]) / len([a, b]);
    let t = arg([c, e]) - arg([a, b]); if (t > PI) t -= 2 * PI; if (t <= -PI) t += 2 * PI;
    return { a: near(T, k), b: near(T, t) };
  },
  "t1-vary-exact-angle-from-product/exact-cosine-or-sine/equation": (q, T) => {
    const { m, n, s, t, sine } = q.params, z = mul([m, s * m], t ? [n * Math.sqrt(3), n] : [n, n * Math.sqrt(3)]);
    return { a: near(T, len(z)), b: near(T, arg(z)), c: near(T, z[sine ? 1 : 0] / len(z)) };
  },
  "t1-vary-add-two-waves/single-wave/words": (q, T) => {
    const { a, b, p } = q.params, f = (t) => a * Math.sin(t) + b * Math.sin(t + p), e = T.extremum(f, 0, 2 * PI, "max");
    return { a: near(T, e.value), b: near(T, PI / 2 - bisect((t) => slope(f, t), 0.001, PI / 2), 1e-4), c: near(T, bisect((t) => slope(f, t), 0.001, PI / 2), 1e-4) };
  },
};
