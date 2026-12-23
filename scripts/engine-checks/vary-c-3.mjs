// Independent verifiers for assets/js/engine/generators/vary-c-3.js: brute-force search, numerical calculus and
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
  "fn-vary-is-it-a-factor/choose-factor/equation": (q, T) => ({ a: T.optionWhere(q, "a", (r) => at(q.params.p, r) === 0) }),
  "fn-vary-read-sum-and-product/sum-and-product-from-coefficients/equation": (q, T) => { const z = croots(q.params.c); return { a: near(T, csum(z)), b: near(T, cprod(z)) }; },
  "fn-vary-touch-or-cross/degree-and-touching-zero/equation": (q, T) => {
    const { a, b, m, n, k } = q.params, f = (x) => k * (x - a) ** m * (x - b) ** n, e = 0.01;
    return { a: Math.round(Math.log(Math.abs(f(2e6) / f(1e6))) / Math.LN2), b: only(T, [a, b].filter((r) => f(r) === 0 && f(r - e) * f(r + e) > 0)) };
  },
  "fn-vary-cubic-from-its-graph/leading-coefficient/graph": (q, T) => ({ a: only(T, whole(-9, 9, (a) => a && a * q.params.rs.reduce((s, r) => s * (0 - r), 1) === q.params.c)) }),
  "fn-vary-quotient-and-remainder/quotient-coefficients/equation": (q, T) => {
    const { p, a } = q.params, [b, c] = only(T, pairs(-12, 12, (b, c) => [5, 9, -7].every((x) => at(p, x) - at(p, a) === (x - a) * (p[0] * x * x + b * x + c))));
    return { a: b, b: c, c: at(p, a) };
  },
  "fn-vary-shifted-and-stretched-roots/sum-and-product-after-change/equation": (q, T) => {
    const { b, c, d, h, m } = q.params, p = (x) => at([1, b, c, d], x);
    // coefficients of the changed polynomial from its values, then its roots
    const fit = (f) => { const e = f(0), s = (f(1) + f(-1)) / 2 - e, o = (f(1) - f(-1)) / 2, o2 = (f(2) - f(-2)) / 2, a = (o2 - 2 * o) / 6; return [a, s, o - a, e]; };
    return { a: near(T, csum(croots([1, b, c, d]))), b: near(T, csum(croots(fit((x) => p(x - h))))), c: near(T, cprod(croots(fit((x) => p(x / m))))) };
  },
  "fn-vary-which-end-behaviour/choose-by-asymptote/equation": (q, T) => {
    const X = 1e7; return { a: T.optionWhere(q, "a", ([n, d]) => { const y = at(n, X) / at(d, X), k = Math.abs(y / X) > 1e-3 ? "ql" : Math.abs(y) > 1e-3 ? "ll" : "lq"; return k === q.params.kind; }) };
  },
  "fn-vary-two-intercepts/axis-intercepts/equation": (q, T) => {
    const { k, z, d } = q.params, f = (x) => (k * x - k * z) / at(d, x); return { a: only(T, whole(-30, 30, (x) => at(d, x) && f(x) === 0)), b: near(T, f(0)) };
  },
  "fn-vary-function-from-features/choose-function/words": (q, T) => {
    const { p, q: Q, z } = q.params, v = (l, x) => l.reduce((s, r) => s * (x - r), 1), big = (n, d, x) => Math.abs(v(n, x + 1e-7) / v(d, x + 1e-7)) > 1e4;
    return { a: T.optionWhere(q, "a", ([n, d]) => big(n, d, p) && big(n, d, Q) && v(n, z) === 0 && v(d, z) !== 0) };
  },
  "fn-vary-read-rational-graph/undefined-value-and-zero/graph": (q, T) => {
    const f = q.graph.functions[0].fn, val = (c, x) => c.reduce((s, v, i) => s + v * x ** i, 0);
    return { a: whole(-6, 6, (x) => val(f.den, x) === 0).pop(), b: only(T, whole(-6, 6, (x) => T.evalGraph(f, x) === 0)) };
  },
  "fn-vary-how-many-asymptotes/parameter-and-count/equation": (q, T) => {
    const { a, c } = q.params, n = (k) => { const m = -k / (2 * a), y = a * m * m + k * m + c; return Math.abs(y) < 1e-9 ? 1 : y < 0 ? 2 : 0; }; // height of the vertex
    return { a: only(T, whole(1, 200, (k) => n(k) === 1)), b: whole(-200, 200, (k) => n(k) === 0).length };
  },
  "fn-vary-curve-meets-horizontal-line/two-intersections/equation": (q, T) => {
    const { b, c, h, k } = q.params, l = whole(-40, 40, (x) => x !== h && (x * x + b * x + c) / (x - h) === k); T.require(l.length === 2, "two points"); return { a: l[0], b: l[1] };
  },
  "fn-vary-rebuild-the-numerator/numerator-coefficients/equation": (q, T) => {
    const { m, n, h, r } = q.params, N = (x) => (m * x + n + r / (x - h)) * (x - h), e = 0.5; return { a: near(T, (N(e) - N(-e)) / (2 * e)), b: near(T, N(0)) };
  },
  "fn-vary-close-to-the-asymptote/remainder-then-threshold/equation": (q, T) => {
    const { b, c, h, m, N } = q.params, g = (x) => (x * x + b * x + c) / (x - h) - x - m; let x = h + 1; while (!(Math.abs(g(x)) < 1 / N - 1e-9)) x++;
    return { a: near(T, g(h + 1)), b: x };
  },
  "fn-vary-average-cost-curve/least-average-and-interval/words": (q, T) => {
    const { p, q: Q, r, K } = q.params, C = (x) => (p * x * x + Q * x + r) / x, e = T.extremum(C, 0.1, 100, "min", 8000), X = 1e6, l = T.roots((x) => C(x) - K, 0.1, 400, 40000);
    T.require(l.length === 2, "two ends"); return { a: near(T, e.x), b: near(T, e.value), c: T.approx(2 * C(X) - C(2 * X), 1e-2), d: near(T, l[1] - l[0]) };
  },
  "fn-vary-values-by-symmetry/sum-from-parity/equation": (q) => { const { u, w, k, a, c } = q.params, f = (x) => u * (x / a) ** 3, g = (x) => w * (x / c) ** 2; return { a: k * f(-a) + g(-c) }; },
  "fn-vary-domain-with-inverse/choose-domain/equation": (q, T) => {
    const { h, k } = q.params, f = (x) => (x - h) ** 2 + k;
    return { a: T.optionWhere(q, "a", ([lo, hi]) => { const xs = T.range(Math.max(lo, -30), Math.min(hi, 30), 0.25), s = xs.slice(1).map((x, i) => Math.sign(f(x) - f(xs[i]))); return new Set(s).size === 1 && s[0] !== 0; }) };
  },
  "fn-vary-integral-by-symmetry/integral-over-symmetric-interval/equation": (q, T) => {
    const { a, u, k, s } = q.params, c = (3 * u) / a ** 3; return { a: near(T, simpson((x) => k * c * x * x + s * (x ** 3 - 2 * x), -a, a)) };
  },
  "fn-vary-complete-the-graph/choose-full-graph/graph": (q, T) => {
    const { odd } = q.params, xs = T.range(0, 4, 0.25); return { a: T.optionWhere(q, "a", (v, i, o) => xs.every((x) => eq(T.evalGraph(o.functions[0].fn, -x), (odd ? -1 : 1) * T.evalGraph(q.graph.functions[0].fn, x)))) };
  },
  "fn-vary-inverse-value-left-branch/inverse-value-and-domain/equation": (q, T) => {
    const { h, k, s, left } = q.params, f = (x) => x * x - 2 * h * x + h * h + k; return { a: only(T, whole(-60, 60, (x) => (left ? x <= h : x >= h) && f(x) === k + s * s)), b: Math.min(...whole(-60, 60, (x) => (left ? x <= h : x >= h)).map(f)) };
  },
  "fn-vary-parity-of-combinations/classify-combinations/equation": (q, T) => {
    const f = { "x^{3} + x": (x) => x ** 3 + x, "x^{3} - 2x": (x) => x ** 3 - 2 * x, "x^{5} + x": (x) => x ** 5 + x, "\\sin x": Math.sin, "x^{3} + 4x": (x) => x ** 3 + 4 * x }[q.params.f], g = { "x^{4} + 3": (x) => x ** 4 + 3, "x^{2} + 1": (x) => x * x + 1, "\\cos x + 2": (x) => Math.cos(x) + 2, "x^{2} + 5": (x) => x * x + 5, "x^{4} + x^{2}": (x) => x ** 4 + x * x }[q.params.g], F = { "f(x)g(x)": (x) => f(x) * g(x), "[f(x)]^{2}": (x) => f(x) ** 2, "f(g(x))": (x) => f(g(x)), "g(f(x))": (x) => g(f(x)), "f(f(x))": (x) => f(f(x)), "xf(x)": (x) => x * f(x), "xg(x)": (x) => x * g(x), "f(x) + g(x)": (x) => f(x) + g(x), "f(x) + 1": (x) => f(x) + 1, "g(x) + 1": (x) => g(x) + 1, "g(x) + x^{2}": (x) => g(x) + x * x, "f(x) - 2x": (x) => f(x) - 2 * x };
    const k = (h) => ([0.7, 1.3].every((x) => T.close(h(-x), -h(x))) ? "odd" : [0.7, 1.3].every((x) => T.close(h(-x), h(x))) ? "even" : "neither");
    return Object.fromEntries(q.params.t.map((t, i) => ["abc"[i], T.option(k(F[t]))]));
  },
  "fn-vary-inverse-of-a-cosine/largest-domain-and-inverse/equation": (q, T) => {
    const { t, A, B, v } = q.params, f = (x) => A * Math.cos(x - t * PI) + B, K = bisect((x) => slope(f, x), t * PI + 0.5, t * PI + 4);
    return { a: near(T, K), b: near(T, T.extremum(f, t * PI, K, "min").value), c: near(T, bisect((x) => f(x) - v, t * PI, K)) };
  },
  "fn-vary-inverse-before-the-peak/restricted-domain-with-technology/equation": (q, T) => {
    const { a, b, v } = q.params, f = (x) => a * x * Math.exp(-x / b), e = T.extremum(f, 0, 40, "max", 8000); return { a: near(T, e.x, 1e-4), b: near(T, e.value), c: near(T, bisect((x) => f(x) - v, 0, e.x)) };
  },
  "fn-vary-solution-from-sign-table/choose-solution-set/table": (q, T) => {
    const { z, s, want, c } = q.params, f = (x) => -s * z.reduce((p, r) => p * (x - r), 1), xs = T.range(-10, 10, 0.5), row = q.table.rows[0];
    T.require([z[0] - 1, (z[0] + z[1]) / 2, (z[1] + z[2]) / 2, z[2] + 1].every((x, i) => (f(x) > 0) === (row[i + 1] === "positive")), "the table matches a cubic");
    return { a: T.optionWhere(q, "a", (o) => xs.every((x) => (f(x) * want > 0 || (c && f(x) === 0)) === o.iv.some(([a, b]) => (o.c ? x >= a && x <= b : x > a && x < b)))) };
  },
  "fn-vary-value-that-satisfies/choose-value/equation": (q, T) => ({ a: T.optionWhere(q, "a", (x) => q.params.z.reduce((p, r) => p * (x - r), q.params.sg) > 0) }),
  "fn-vary-below-the-line/interval-ends-from-graph/graph": (q, T) => {
    const [f, g] = q.graph.functions.map((h) => (x) => T.evalGraph(h.fn, x)), l = whole(-5, 5, (x) => (q.params.s > 0 ? f(x) <= g(x) : f(x) >= g(x))); T.require(l.every((x, i) => !i || x === l[i - 1] + 1) && eq(f(l[0]), g(l[0])), "one interval"); return { a: l[0], b: l[l.length - 1] };
  },
  "fn-vary-inequality-for-a-solution/choose-inequality/words": (q, T) => {
    const { p, q: Q, mid } = q.params, xs = T.range(-10, 10, 0.5); return { a: T.optionWhere(q, "a", ([u, v, s]) => xs.every((x) => (x - u) * (x - v) * s > 0 === (mid ? x > p && x < Q : x < p || x > Q))) };
  },
  "fn-vary-quotient-against-a-number/boundary-and-count/equation": (q, T) => {
    const { a, b, c, k, inc } = q.params, f = (x) => (a * x + b) / (x - c); return { a: only(T, whole(-60, 60, (x) => x !== c && f(x) === k)), b: whole(-300, 300, (x) => x !== c && (inc ? f(x) <= k : f(x) >= k)).length };
  },
  "fn-vary-cubic-from-its-solution/coefficients-from-solution/equation": (q, T) => {
    const { r } = q.params, f = (x) => (x - r[0]) * (x - r[1]) * (x - r[2]); return { a: f(0), b: (f(1) - f(-1)) / 2 - 1 };
  },
  "fn-vary-inequality-with-square-factor/isolated-solution/equation": (q, T) => {
    const { a, b, N } = q.params, ok = (x) => (a < b ? (x - a) ** 2 * (x - b) >= 0 : (x - a) ** 2 * (x - b) <= 0); return { a: only(T, whole(-40, 40, (x) => ok(x) && (a < b ? x < b : x > b))), b: whole(-40, 40, (x) => ok(x) && (a < b ? x <= N : x >= N)).length };
  },
  "fn-vary-inequality-collect-first/greatest-and-least-solutions/equation": (q, T) => {
    const { k, S, p } = q.params, ok = (x) => k * x ** 3 <= S * x * x + p * x, div = (x) => k * x * x <= S * x + p, xs = T.range(-20, 20, 0.25).filter((x) => x && div(x) && !ok(x));
    return { a: whole(-50, 50, ok).pop(), b: xs[0] - 0.25 };
  },
  "fn-vary-inequality-with-parameter/parameter-values-then-solve/equation": (q, T) => {
    const { a, n, K } = q.params, pos = (k) => T.extremum((x) => x * x + k * x + n, -60, 60, "min").value > 1e-9, B = whole(0, 60, pos).pop(), ok = (k) => (x) => (x - a) * (x * x + k * x + n) >= 0;
    return { a: B, b: whole(-60, 60, ok(B))[0], c: whole(-60, 60, ok(K))[0] };
  },
  "fn-vary-medicine-above-level/time-above-threshold/words": (q, T) => {
    const { a, k, L } = q.params, C = (t) => a * t * Math.exp(-k * t), r = T.roots((t) => C(t) - L, 0, 60, 6000); T.require(r.length === 2, "two times"); return { a: near(T, r[0]), b: near(T, r[1] - r[0]), c: near(T, T.extremum(C, 0, 60).value) };
  },
  "fn-vary-image-of-a-point/image-y-coordinates/equation": (q, T) => { const v = q.params.k.map((i) => [Math.abs, (y) => 1 / y, (y) => y * y][i](q.params.q)); return { a: near(T, v[0]), b: near(T, v[1]) }; },
  "fn-vary-zeros-after-linear-input/zeros-of-composite/equation": (q, T) => {
    const { p, q: Q, a, b } = q.params, r = T.roots((x) => (a * x + b - p) * (a * x + b - Q), -20.013, 20, 9000); T.require(r.length === 2, "two zeros"); return { a: near(T, r[0]), b: near(T, r[1]) };
  },
  "fn-vary-feature-of-reciprocal/choose-reciprocal-feature/words": (q, T) => {
    const { kind, a, b } = q.params, f = [(x) => x - a, (x) => b - (x - a) ** 2, (x) => b + 1 / (x * x + 1)][kind], g = (x) => 1 / f(x), e = 1e-3;
    return { a: T.optionWhere(q, "a", ([k, x, y]) => (k === "va" ? Math.abs(g(x + 1e-9)) > 1e6 : k === "zero" ? Math.abs(g(x + 1e-9)) < 1e-3 : k === "ha" ? kind === 2 && Math.abs(g(1e6) - x) < 1e-5 : eq(g(x), y, 1e-9) && (k === "min" ? g(x + e) > g(x) && g(x - e) > g(x) : g(x + e) < g(x) && g(x - e) < g(x)))) };
  },
  "fn-vary-interval-as-a-modulus/centre-and-distance/equation": (q, T) => { const { lo, hi } = q.params, a = only(T, T.range(-30, 30, 0.5).filter((a) => eq(Math.abs(lo - a), Math.abs(hi - a)))); return { a, b: Math.abs(hi - a) }; },
  "fn-vary-two-moduli/solutions-with-two-moduli/equation": (q, T) => {
    const { a, b, c, d } = q.params, f = (x) => Math.abs(a * x + b) - Math.abs(c * x + d), r = T.roots(f, -40.0137, 40, 40000); T.require(r.length === 2, "two solutions"); return { a: near(T, r[0]), b: near(T, r[1]) };
  },
  "fn-vary-peak-of-a-reciprocal/greatest-value-and-half-height/equation": (q, T) => {
    const { a, m, N } = q.params, g = (x) => N / (x * x - 2 * a * x + a * a + m), e = T.extremum(g, -20, 20, "max"); return { a: near(T, e.value), b: only(T, whole(Math.ceil(e.x + 0.5), 40, (x) => eq(g(x), e.value / 2, 1e-7))) };
  },
  "fn-vary-line-through-waves/count-and-solutions/equation": (q, T) => {
    const { a, k } = q.params, r = T.roots((x) => Math.abs(a * Math.sin(x)) - k * x, 0.001, 40, 40000); return { a: r.length, b: near(T, r[0]), c: near(T, r[r.length - 1]) };
  },
};
