// Independent verifiers for assets/js/engine/generators/vary-b-6.js: derivatives are numerical, integrals are
// numerical sums, and unknown constants are found by trying values.
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what) => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const near = (a, b, tol = 1e-5) => Math.abs(a - b) < tol * (1 + Math.abs(b));
// value of a polynomial, highest power first
const at = (c) => (x) => { let s = 0, p = 1; for (let i = c.length - 1; i >= 0; i--) { s += c[i] * p; p *= x; } return s; };
const slope = (f, x, h = 1e-4) => (8 * (f(x + h) - f(x - h)) - (f(x + 2 * h) - f(x - 2 * h))) / (12 * h);
// a function of x from the few LaTeX forms with a linear expression inside
const num = (s) => (s === "" ? 1 : Number(s));
const read = (t) => {
  const m = /^(\d*)(\\mathrm\{e\}\^\{|\\sin \(|\\cos \(|\()(\d*)x ([+-]) (\d+)[})](?:\^\{(\d+)\})?$/.exec(t), c = num(m[1]), a = num(m[3]), b = Number(m[4] + m[5]), g = m[2].includes("sin") ? Math.sin : m[2].includes("cos") ? Math.cos : m[2] === "(" ? (u) => u ** Number(m[6]) : Math.exp;
  return (x) => c * g(a * x + b);
};

export default {
  "t5-vary-displacement-graph/velocity-from-displacement-graph/graph": (q, T) => {
    const f = (t) => T.evalGraph(q.graph.functions[0].fn, t), [a, b] = q.parts[0].prompt.match(/t = (\d+)/g).map((s) => Number(s.slice(4))), end = q.graph.functions[0].domain[1];
    return { a: T.approx(slope(f, (a + b) / 2), 1e-6), b: whole(0, end - 1, (t) => Math.abs(slope(f, t + 0.5)) < 1e-9).length };
  },
  "t5-vary-which-calculation/choose-operation/words": (q, T) => {
    const { a, k } = q.params, p = q.parts[0].prompt, w = /total distance/.test(p) ? "dist" : /change in displacement/.test(p) ? "disp" : /the acceleration/.test(p) ? "acc" : "avg", m = { dist: "|v(t)|", disp: " v(t) ", acc: `v'(${a})`, avg: "- v(0)" }[w]; T.require(w === k, "wording"); return { a: T.index(only(T, q.parts[0].answer.options.map((o, i) => (o.includes(m) ? i : -1)).filter((i) => i >= 0), "option")) };
  },
  "t5-vary-fastest-and-slowest/speed-from-velocity-table/table": (q, T) => { const { vs, fast } = q.params, s = vs.map((v) => Math.sqrt(v * v)).sort((x, y) => x - y); T.require(new Set(s).size === 4, "different speeds"); return { a: T.optionWhere(q, "a", (v) => Math.sqrt(v * v) === (fast ? s[3] : s[0])) }; },
  "t5-vary-change-in-position/displacement-over-interval/equation": (q, T) => { const { c, T: t } = q.params, f = at(c); return { a: f(0), b: T.approx(T.integrate((x) => slope(f, x), 0, t, 400), 1e-5) }; },
  "t5-vary-speeding-up-or-slowing-down/compare-signs-of-v-and-a/equation": (q, T) => { const { c, k } = q.params, s = at(c), v = (t) => slope(s, t, 1e-2), d = Math.abs(v(k + 0.001)) - Math.abs(v(k - 0.001)); return { a: T.approx(v(k), 1e-6), b: T.approx(slope(v, k, 1e-2), 1e-5), c: T.option(d > 0 ? "up" : "dn") }; },
  "t5-vary-greatest-velocity-from-acceleration/v-max-from-acceleration/equation": (q, T) => { const { p, q: r, v0 } = q.params, v = (t) => v0 + T.integrate((x) => p - r * x, 0, t, 20), m = T.extremum(v, 0, 20, "max", 2000); return { a: T.approx(m.x, 1e-3), b: T.approx(m.value, 1e-5) }; },
  "t5-vary-return-to-start/time-of-return/words": (q, T) => {
    const { A, k, b } = q.params, v = (t) => A * Math.exp(-k * t) - b, s = (t) => T.integrate(v, 0, t, 400), t0 = T.bisect(v, 0, 100); return { a: T.approx(t0, 1e-6), b: T.approx(s(t0), 1e-5), c: T.approx(T.bisect(s, t0, 300), 1e-3) };
  },
  "t5-vary-integrate-reciprocal/special-case-of-power-rule/equation": (q, T) => { const { a } = q.params, F = { ln: (x) => a * Math.log(x), d: (x) => -a / x ** 2, x0: (x) => a * x, lnk: (x) => Math.log(x) / a }; return { a: T.optionWhere(q, "a", (k) => [0.7, 2.3].every((x) => near(slope(F[k], x), a / x, 1e-6))) }; },
  "t5-vary-linear-inside-factor/constant-in-antiderivative/equation": (q, T) => { const { f, F } = q.params, g = read(f), G = read(F.slice(1)), u = [0.12, 0.23, 0.31, 0.4].sort((x, y) => Math.abs(g(y)) - Math.abs(g(x))).slice(0, 2).map((x) => g(x) / slope(G, x, 1e-3)); T.require(near(u[0], u[1], 1e-3), "one constant"); return { a: T.approx(u[0], 1e-4) }; },
  "t5-vary-integrate-a-root/coefficient-for-root/equation": (q, T) => {
    const { a, inv } = q.params, f = (x) => (inv ? a / Math.sqrt(x) : a * Math.sqrt(x)), F = (x) => T.integrate(f, 1, x), n = Math.log((F(16) - F(4)) / (F(4) - F(1))) / Math.log(4); return { a: T.approx(n, 1e-6), b: T.approx((F(4) - F(1)) / (4 ** n - 1), 1e-5) };
  },
  "t5-vary-choose-the-substitution/best-substitution/equation": (q, T) => {
    // the right substitution is the one whose derivative is a multiple of the factor x^(n-1)
    const { n, b } = q.params, U = { in: (x) => x ** n + b, x: (x) => x + b }, ok = Object.keys(U).filter((k) => near(slope(U[k], 1.3) / 1.3 ** (n - 1), slope(U[k], 0.6) / 0.6 ** (n - 1), 1e-6)); return { a: T.option(only(T, ok, "substitution")) };
  },
  "t5-vary-differentiate-then-integrate/p-then-m/equation": (q, T) => { const { n, b, a, e, m } = q.params, u = (x) => a * x * x + b, y = (x) => (e ? Math.exp(u(x)) : u(x) ** n), g = (x) => x * (e ? Math.exp(u(x)) : u(x) ** (n - 1)), x = [0.4, 0.9, 1.4].sort((s, t) => Math.abs(u(t)) - Math.abs(u(s)))[0], p = slope(y, x) / g(x); return { a: T.approx(p, 1e-4), b: T.approx((m * g(x)) / slope(y, x), 1e-4) }; },
  "t5-vary-exponential-with-start-value/value-of-exponential-function/equation": (q, T) => { const { a, b, m, d } = q.params, f = (x) => d + T.integrate((t) => a * b * Math.exp(b * t), 0, x); return { a: T.approx(f(-12), 1e-4), b: T.approx(f(Math.log(m)), 1e-5) }; },
  "t5-vary-expand-with-roots/coefficients-after-expanding/equation": (q, T) => {
    // integrate in s where x is s squared, then fit p s^4 + q s^3 + r s^2
    const { a, b } = q.params, I = (s) => T.integrate((u) => (b * u + a) ** 2 * 2 * u, 0, s) / (s * s), [i, j, k] = [1, 2, 3].map(I), p = (k - 2 * j + i) / 2, r3 = j - i - 3 * p; return { a: T.approx(r3, 1e-6), b: T.approx(p, 1e-6), c: T.approx(i - p - r3, 1e-6) };
  },
  "t5-vary-power-of-sine-function/greatest-value-after-integrating/equation": (q, T) => {
    const { K, n, sn, y0 } = q.params, g = (x) => (sn ? K * Math.cos(x) * Math.sin(x) ** n : -K * Math.sin(x) * Math.cos(x) ** n), x0 = Math.PI / (sn ? 6 : 3), f = (x) => y0 + T.integrate(g, x0, x, 400), z = f(sn ? 0 : Math.PI / 2), o = f(sn ? Math.PI / 2 : 0), m = T.extremum(f, 0, 6.3, "max", 400);
    return { a: T.approx(o - z, 1e-5), b: T.approx(z, 1e-5), c: T.approx(m.value, 1e-4) };
  },
  "t5-vary-growth-by-substitution/time-from-integrated-rate/words": (q, T) => { const { a, b, T: t, V } = q.params, r = (x) => a * x * Math.exp(-b * x * x), M = (x) => T.integrate(r, 0, x, 600); return { a: T.approx(-M(60), 1e-4), b: T.approx(M(t), 1e-6), c: T.approx(T.bisect((x) => M(x) - V, 0, 40), 1e-4) }; },
  "t5-vary-swap-and-multiply/integral-from-known-integral/equation": (q, T) => { const { a, b, I, k } = q.params, f = (x) => (2 * I * (x - a)) / (b - a) ** 2; T.require(near(T.integrate(f, a, b), I), "example function"); return { a: T.approx(T.integrate(f, b, a), 1e-6), b: T.approx(T.integrate((x) => k * f(x), a, b), 1e-6) }; },
  "t5-vary-join-or-split-interval/missing-piece-of-integral/equation": (q, T) => { const { a, b, c, p, q: r, join } = q.params, F = (l, h) => T.integrate((x) => p / (b - a), l, Math.min(h, b)) + T.integrate(() => r / (c - b), b, c); return { a: T.approx(join ? F(a, c) : T.integrate(() => r / (c - b), b, c), 1e-6) }; },
  "t5-vary-integral-or-area/integral-and-total-area/graph": (q, T) => {
    const g = q.graph, f = (x) => T.evalGraph(g.functions[0].fn, x), [u, v] = g.regions.map((r) => T.integrate(f, ...r.x)), { A, B } = q.params; T.require(u * v < 0 && Math.abs(Math.abs(u) - A) < 0.05 && Math.abs(Math.abs(v) - B) < 0.05, "areas agree with the picture"); return { a: Math.sign(u) * A + Math.sign(v) * B, b: A + B };
  },
  "t5-vary-logarithm-between-limits/evaluate-reciprocal/equation": (q, T) => { const { a, k } = q.params; let s = 0; for (let i = 0; i < k; i++) s += T.integrate((x) => a / x, Math.exp(i), Math.exp(i + 1), 400); return { a: T.approx(s, 1e-5) }; },
  "t5-vary-exponential-exact-limits/evaluate-exponentials/equation": (q, T) => { const { a, b, m } = q.params; return { a: T.approx(T.integrate((x) => a * Math.exp(2 * x) + b * Math.exp(x), 0, Math.log(m)), 1e-6) }; },
  "t5-vary-move-the-curve/integral-of-transformed-function/equation": (q, T) => { const { a, b, A, h, c, k } = q.params, f = (x) => (A * (2 + Math.sin(x))) / T.integrate((u) => 2 + Math.sin(u), a, b, 200), n = 200; return { a: T.approx(T.integrate((x) => f(x - h), a + h, b + h, n), 1e-5), b: T.approx(T.integrate((x) => f(x) + c, a, b, n), 1e-5), c: T.approx(T.integrate((x) => k * f(x), a, b, n), 1e-5) }; },
  "t5-vary-area-mistake/correct-total-area/equation": (q, T) => { const { k, m, n } = q.params, f = (x) => 3 * k * (x * x - m * m); const kind = /antiderivative/.test(q.stem) ? "anti" : q.stem.includes(`= ${Math.round(T.integrate(f, 0, n))}$`) && q.stem.includes(`_{0}^{${n}}`) ? "sign" : q.stem.includes(`= ${Math.round(T.integrate(f, m, n))}$`) && q.stem.includes(`_{${m}}^{${n}}`) ? "left" : ""; T.require(kind && f(m / 2) < 0, "given integral"); return { a: T.option(kind), b: T.approx(T.integrate((x) => Math.abs(f(x)), 0, m) + T.integrate((x) => Math.abs(f(x)), m, n), 1e-4) }; },
  "t5-vary-line-that-halves-area/k-that-halves-area/equation": (q, T) => { const { p, q: r, a } = q.params, F = (l, h) => T.integrate((x) => a / x, l, h, 2000), A = F(p, r), m = Number(/ln (\d+)/.exec(q.parts[0].prompt)[1]); return { a: T.approx(A / Math.log(m), 1e-4), b: T.approx(T.bisect((k) => F(p, k) - F(k, r), p, r, 40), 1e-4) }; },
  "t5-vary-region-with-thickness/area-then-volume/words": (q, T) => { const { a, b, c, t, n } = q.params, d = (x) => a * Math.cos(b * x) - c * x * x, x = T.bisect(d, 0, Math.PI / (2 * b)), A = T.integrate(d, -x, x); return { a: T.approx(x, 1e-6), b: T.approx(A, 1e-5), c: T.approx(A * (t / 10) * n, 1e-3) }; },
};
