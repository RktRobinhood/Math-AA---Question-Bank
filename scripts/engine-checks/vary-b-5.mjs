// Independent verifiers for assets/js/engine/generators/vary-b-5.js: derivatives are numerical, integrals are
// numerical sums, and unknown constants are found by trying values.
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what) => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const near = (a, b, tol = 1e-5) => Math.abs(a - b) < tol * (1 + Math.abs(b));
// value of a polynomial, highest power first
const at = (c) => (x) => { let s = 0, p = 1; for (let i = c.length - 1; i >= 0; i--) { s += c[i] * p; p *= x; } return s; };
const slope = (f, x, h = 1e-4) => (8 * (f(x + h) - f(x - h)) - (f(x + 2 * h) - f(x - 2 * h))) / (12 * h);
const zeros = (T, g, a, b, n = 2003) => T.roots(g, a, b, n);
// a function of x from the few LaTeX forms used in the chain rule question
const read = (t) => {
  let m; if ((m = /^\((-?\d*)x ([+-]) (\d+)\)\^\{(\d+)\}$/.exec(t))) { const a = num(m[1]), b = Number(m[2] + m[3]), n = Number(m[4]); return (x) => (a * x + b) ** n; }
  m = /^(\d*)(\\mathrm\{e\}\^\{|\\sin \(|\\cos \()(-?\d*)x[})]$/.exec(t); const c = num(m[1]), a = num(m[3]), f = m[2].includes("sin") ? Math.sin : m[2].includes("cos") ? Math.cos : Math.exp; return (x) => c * f(a * x);
};
const num = (s) => (s === "" ? 1 : s === "-" ? -1 : Number(s));

export default {
  "t5-vary-choose-the-rule/rule-for-function/equation": (q, T) => { const f = q.params.f, k = f.startsWith("\\dfrac") ? "quotient" : /\([^)]*x[^)]*\)|x\^\{\d\}\}$/.test(f) ? "chain" : "product"; return { a: T.option(k) }; },
  "t5-vary-factor-from-chain-rule/missing-number/equation": (q, T) => {
    // read both functions from the text and compare the numerical derivative with k times the given form
    const { f, g } = q.params, F = read(f), G = read(g.replace(/^k/, "")), s = /\(-/.test(f) ? -1 : 1, u = 0.31 * s, w = 0.17 * s, k = slope(F, u, 1e-3) / G(u); T.require(near(slope(F, w, 1e-3), k * G(w), 1e-4), "same factor at another point"); return { a: T.approx(k, 1e-4) };
  },
  "t5-vary-gradient-of-root/gradient-of-root-function/equation": (q, T) => { const { a, b, W, r } = q.params; return { a: T.approx(slope((x) => a * Math.sqrt(x) + (W ? b * x : b), r * r), 1e-6) }; },
  "t5-vary-standard-functions-at-zero/gradient-at-zero/equation": (q, T) => { const { a, b, c, d } = q.params; return { a: T.approx(slope((x) => a * Math.exp(x) + b * Math.sin(x) + c * Math.cos(x) + d * x, 0), 1e-6) }; },
  "t5-vary-power-times-logarithm/gradient-at-one-and-e/equation": (q, T) => { const { a, n } = q.params, f = (x) => a * x ** n * Math.log(x); return { a: T.approx(slope(f, 1), 1e-6), b: T.approx(slope(f, Math.E), 1e-4) }; },
  "t5-vary-exact-trig-gradient/exact-gradient-of-trig/equation": (q, T) => { const { a, b, sn, d } = q.params, f = (x) => a * (sn ? Math.sin(b * x) : Math.cos(b * x)), g = (x) => (sn ? Math.cos(b * x) : Math.sin(b * x)); return { a: T.approx(slope(f, 0.2) / g(0.2), 1e-6), b: T.approx(slope(f, Math.PI / (b * d)), 1e-6) }; },
  "t5-vary-chain-rule-with-values/derivatives-from-known-values/table": (q, T) => { const { a, f, g, n, h, k } = q.params, F = (x) => f + g * (x - a) + (x - a) ** 2, G = (x) => h + k * (x - a) - (x - a) ** 2; return { a: T.approx(slope((x) => F(x) ** n, a), 1e-4), b: T.approx(slope((x) => F(x) / G(x), a), 1e-4) }; },
  "t5-vary-logarithm-over-power/form-then-greatest-value/equation": (q, T) => {
    // the derivative times x^m is a straight line in ln x for one power m only; its gradient is -q
    const { a, n } = q.params, f = (x) => (a * Math.log(x)) / x ** n, line = (m) => { const g = (x) => slope(f, x) * x ** m, [u, v, w] = [1, 2, 3].map((x) => [Math.log(x), g(x)]), s = (v[1] - u[1]) / (v[0] - u[0]); return near(u[1] + s * (w[0] - u[0]), w[1], 1e-5) ? s : 0; };
    const m = T.extremum(f, 0.5, 6, "max", 6000), k = only(T, whole(1, 15, (j) => line(j)), "m"); return { a: T.approx(-line(k), 1e-4), b: T.approx(m.x, 1e-4), c: T.approx(m.value, 1e-7) };
  },
  "t5-vary-rising-fast-enough/time-rate-exceeds-value/words": (q, T) => {
    const { a, b, c, t0, r } = q.params, f = (t) => c - a * Math.cos(b * t), P = 6.2831853 / b, z = zeros(T, (t) => slope(f, t) - r, 0.001, Math.floor(P)); T.require(z.length === 2 && slope(f, (z[0] + z[1]) / 2) > r, "one stretch of time"); return { a: T.approx(slope(f, t0), 1e-6), b: T.approx(T.extremum((t) => slope(f, t), 0, P, "max", 2000).value, 1e-5), c: T.approx(z[1] - z[0], 1e-5) };
  },
  "t5-vary-signs-at-a-point/signs-of-both-derivatives/graph": (q, T) => { const f = (x) => T.evalGraph(q.graph.functions[0].fn, x), x = q.graph.points[0].x, d = slope(f, x), e = f(x + 0.05) + f(x - 0.05) - 2 * f(x); T.require(Math.abs(d) > 0.5 && Math.abs(e) > 1e-3, "signs can be seen"); return { a: T.optionWhere(q, "a", ([u, v]) => u * d > 0 && v * e > 0) }; },
  "t5-vary-differentiate-once-more/second-from-first-derivative/equation": (q, T) => ({ a: T.approx(slope(at(q.params.c), q.params.k), 1e-6) }),
  "t5-vary-signs-from-a-story/signs-from-context/words": (q, T) => {
    // a model curve for each story: its steps go up or down, and get longer or shorter
    const { up, fast } = q.params, v = [0]; for (let i = 0; i < 5; i++) v.push(v[i] + (up ? 1 : -1) * (fast ? 1 + i : 9 - i)); const d = v[2] - v[1], e = v[2] + v[0] - 2 * v[1]; return { a: T.optionWhere(q, "a", ([a, b]) => a * d > 0 && b * e > 0) };
  },
  "t5-vary-coefficients-from-second-derivative/a-b-c-from-derivatives/equation": (q, T) => {
    const { p, q: r, k, v } = q.params, a = only(T, whole(-20, 20, (a) => 6 * a === p), "a"), b = only(T, whole(-20, 20, (b) => 2 * b === r), "b"), c = only(T, whole(-60, 60, (c) => near(slope(at([a, b, c, 0]), k), v, 1e-7)), "c"); return { a, b, c };
  },
  "t5-vary-steepest-part-of-model/inflexion-and-greatest-rate/words": (q, T) => { const { a, b, t0 } = q.params, f = (t) => a * t * t * Math.exp(-b * t), g = (t) => slope(f, t, 1e-3), m = T.extremum(g, 0, 30, "max", 6000); return { a: T.approx(slope(g, t0, 1e-2), 1e-4), b: T.approx(m.x, 2e-3), c: T.approx(m.value, 1e-5) }; },
  "t5-vary-second-derivative-test/type-from-values/words": (q, T) => { const { m, s } = q.params, f = (h) => m * h + (s * h * h) / 2, l = f(-0.001), r = f(0.001); return { a: T.option(l < 0 && r < 0 ? "max" : l > 0 && r > 0 ? "min" : "none") }; },
  "t5-vary-extreme-on-restricted-graph/endpoint-extreme-from-graph/graph": (q, T) => {
    const [h] = q.graph.functions, xs = whole(h.domain[0], h.domain[1], () => true), v = xs.map((x) => Math.round(T.evalGraph(h.fn, x) * 1e6) / 1e6), k = q.params.s > 0 ? "max" : "min"; T.require(new Set([v[0], v[v.length - 1]]).size === 2, "ends differ"); return { a: q.params.s > 0 ? Math.min(...v) : Math.max(...v), b: xs[v.indexOf(Math[k](...v))] };
  },
  "t5-vary-greatest-product/maximise-with-fixed-sum/words": (q, T) => { const { S, k } = q.params, m = T.extremum((x) => k * x * x * (S - x), 0, S, "max", 3000); return { a: T.approx(m.x, 1e-3), b: T.approx(m.value, 1e-4) }; },
  "t5-vary-three-solutions/k-for-three-solutions/equation": (q, T) => {
    const f = at(q.params.C), n = (k) => T.roots((x) => f(x) - k, -14.013, 14.007, 9001).length, ks = whole(-100, 100, (k) => n(k + 0.5) === 3); T.require(ks.length === ks[ks.length - 1] - ks[0] + 1, "one range of k"); return { a: ks[ks.length - 1] + 1, b: ks[0] };
  },
};
