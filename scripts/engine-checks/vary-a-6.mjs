// Independent verifiers for assets/js/engine/generators/vary-a-6.js: searches, counting, numerical limits
// and direct evaluation of the options, in place of the algebra the generators use.
const near = (T, v, rel = 1e-6) => T.approx(v, rel * Math.max(1, Math.abs(v)));
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what = "solution") => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const eq = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
// solves an increasing or decreasing condition on [a, b] by bisection
const root = (f, a, b) => { let u = f(a); for (let i = 0; i < 200; i++) { const m = (a + b) / 2, v = f(m); if (u * v <= 0) b = m; else { a = m; u = v; } } return (a + b) / 2; };
// first factor and power of ten, read from the printed form of the number
const form = (x) => { const [a, k] = x.toExponential(10).split("e"); return { a: Number(a), k: Number(k) }; };
// the value of an expression string at given letters
const at = (code, vars) => new Function(...Object.keys(vars), `return ${code};`)(...Object.values(vars));
const run = (n, first, step) => { const t = [first]; while (t.length < n) t.push(step(t[t.length - 1])); return t; };
export default {
  "t3-vary-point-to-ratios/ratios-from-coordinates/equation": (q, T) => { const { a, b, two } = q.params, t = Math.atan2(b, a); return { a: near(T, two ? Math.cos(t) : Math.sin(t)), b: near(T, Math.tan(t)) }; },
  "t3-vary-equal-ratio/choose-equal-ratio/equation": (q, T) => { const { f, t } = q.params, D = Math.PI / 180; return { a: T.optionWhere(q, "a", (a) => eq(Math[f](a * D), Math[f](t * D))) }; },
  "t3-vary-possible-value/impossible-value/equation": (q, T) => { const S = whole(0, 3600, () => true).map((i) => Math[q.params.f]((i * Math.PI) / 1800)), hi = Math.max(...S), lo = Math.min(...S); return { a: T.optionWhere(q, "a", ([n, d]) => n / d > hi || n / d < lo) }; },
  "t3-vary-second-angle/other-angle-with-same-ratio/equation": (q, T) => { const { t, sin } = q.params, f = (x) => Math[sin ? "sin" : "cos"]((x * Math.PI) / 180); return { a: only(T, whole(0, 360, (x) => x !== t && eq(f(x), f(t)))) }; },
  "t3-vary-special-triangle/exact-sides/words": (q, T) => { const { k, near: n } = q.params, x = root((x) => (Math.atan2(x, n) * 180) / Math.PI - k, 0, 200); return { a: near(T, x), b: near(T, Math.hypot(x, n)) }; },
  "t3-vary-count-triangles/number-of-triangles/words": (q, T) => {
    // slide B along the ray from A and count the places where BC has the right length
    const { a, b } = q.params, C = [b * Math.cos(Math.PI / 6), b / 2], g = (x) => Math.hypot(x - C[0], C[1]) - a, m = g(C[0]); let n = 0;
    if (Math.abs(m) < 1e-9) n = 1; else if (m < 0) n = 1 + (g(0) > 1e-9 ? 1 : 0);
    return { a: near(T, C[1] / a), b: n };
  },
  "t3-vary-line-gradient-angle/angle-of-a-line/equation": (q, T) => {
    // the gradient is read from the printed equation
    const g = q.stem.match(/y = (.*?)x /)[1], m = { "": 1, "-": -1, "\\sqrt{3}": Math.sqrt(3), "-\\sqrt{3}": -Math.sqrt(3), "\\dfrac{1}{\\sqrt{3}}": 1 / Math.sqrt(3), "-\\dfrac{1}{\\sqrt{3}}": -1 / Math.sqrt(3) }[g], d = (Math.atan2(m, 1) * 180) / Math.PI; return { a: near(T, m), b: near(T, d < 0 ? d + 180 : d) };
  },
  "t3-vary-function-of-special/function-of-special-angles/equation": (q, T) => { const { a, c, f, s, t } = q.params, F = (d) => a * Math[f]((d * Math.PI) / 180) + c; return { a: near(T, F(s)), b: near(T, F(t)) }; },
  "t3-vary-two-triangles-exact/both-side-lengths/words": (q, T) => {
    const { c, r } = q.params, C = (x) => [x / 2, (x * Math.sqrt(3)) / 2], xs = whole(1, 200, (x) => eq(Math.hypot(C(x)[0] - c, C(x)[1]), r)); T.require(xs.length === 2, "two triangles");
    return { b: xs[0], c: near(T, (c * (C(xs[1])[1] - C(xs[0])[1])) / 2) };
  },
  "t3-vary-swinging-rod/two-positions-of-a-rod/words": (q, T) => {
    const { A, b, a } = q.params, D = Math.PI / 180, Q = [b * Math.cos(A * D), b * Math.sin(A * D)], R = T.roots((x) => Math.hypot(x - Q[0], Q[1]) - a, 0.01, 300, 6000); T.require(R.length === 2, "two positions");
    const v = [Q[0] - R[0], Q[1]]; return { a: near(T, Q[1]), b: near(T, Math.acos((v[0] * -1) / Math.hypot(...v)) / D), c: near(T, R[1] - R[0]) };
  },
  "t3-vary-pythagorean-direct/second-ratio-acute/equation": (q, T) => { const { a, c, sin } = q.params, t = root((t) => (sin ? Math.sin(t) : Math.cos(t)) - a / c, 0, Math.PI / 2); return { a: near(T, sin ? Math.cos(t) : Math.sin(t)) }; },
  "t3-vary-constant-expression/value-of-an-identity/equation": (q, T) => { const { k, c, n, x } = q.params, t = (x * Math.PI) / 180, s = Math.sin(t) ** 2, u = Math.cos(t) ** 2; return { a: near(T, k * s + k * u + c), b: near(T, n + k - k * s - k * u) }; },
  "t3-vary-double-from-both/double-from-both-ratios/equation": (q, T) => { const { a, b, k } = q.params, t = Math.atan2(a, b); return { a: near(T, k ? Math.sin(2 * t) : Math.cos(2 * t)) }; },
  "t3-vary-tangent-as-quotient/tangent-from-an-equation/equation": (q, T) => { const { p, q: r } = q.params, t = root((t) => r * Math.sin(t) - p * Math.cos(t), -1.5, 1.5); return { a: near(T, Math.tan(t)) }; },
  "t3-vary-greatest-by-double-angle/greatest-value-of-a-product/equation": (q, T) => { const { k, c, n } = q.params, f = (x) => k * Math.sin(n * x) * Math.cos(n * x) + c, m = T.extremum(f, 0, Math.PI / n, "max", 4000); return { a: near(T, (f(0.3) - c) / Math.sin(0.6 * n)), b: near(T, m.value), c: near(T, m.x, 1e-4) }; },
  "t3-vary-identity-error/find-the-mistake/table": (q, T) => {
    const { m, n, codes } = q.params, f = (x) => m * Math.cos(2 * x) + n * Math.cos(x) ** 2, bad = codes.findIndex((c) => [0.4, 1.1, 2.3].some((x) => !eq(at(c, { c: Math.cos(x), s: Math.sin(x) }), f(x)))) + 1;
    return { a: T.option(bad), b: near(T, f(0) - f(Math.PI / 2)) };
  },
  "t3-vary-double-angle-twice/four-times-the-angle/equation": (q, T) => { const { n, d } = q.params, t = Math.asin(Math.sqrt(n) / d); return { a: near(T, Math.cos(2 * t)), b: T.option(2 * t < Math.PI / 2 ? "acute" : "obtuse"), c: near(T, Math.cos(4 * t)), d: near(T, Math.sin(2 * t) ** 2) }; },
  "t3-vary-half-of-an-angle/half-of-a-triangle-angle/words": (q, T) => { const { a, b, c } = q.params, A = root((A) => Math.hypot(b * Math.cos(A) - a, b * Math.sin(A)) - c, 0, Math.PI); return { a: near(T, Math.cos(A)), b: near(T, Math.cos(A / 2)), c: near(T, Math.sin(A / 2) ** 2) }; },
  "t3-vary-two-launch-angles/launch-angles-for-a-distance/words": (q, T) => { const { k, R, a } = q.params, f = (d) => 2 * k * Math.sin((d * Math.PI) / 180) * Math.cos((d * Math.PI) / 180), r = T.roots((d) => f(d) - R, 0, 90, 3000); T.require(r.length === 2, "two angles"); return { a: near(T, f(a)), b: near(T, T.extremum(f, 0, 90, "max").value), c: near(T, r[0]), d: near(T, r[1]) }; },
  "t3-vary-period-direct/period-from-the-coefficient/equation": (q, T) => {
    // least shift that repeats sine of the angle: the distance between two rising zeros
    const { b, kind } = q.params, g = kind === "deg" ? (x) => Math.sin((b * x * Math.PI) / 180) : kind === "half" ? (x) => Math.sin(x / b) : (x) => Math.sin(b * x), guess = kind === "deg" ? 360 / b : kind === "half" ? 6.3 * b : 6.3 / b, z = T.roots(g, -0.1 * guess, 1.2 * guess, 2000).filter((x) => g(x + 0.01 * guess) > 0);
    T.require(z.length === 2, "one full cycle"); return { a: near(T, z[1] - z[0]) };
  },
  "t3-vary-amplitude-from-extremes/amplitude-and-axis-from-extremes/words": (q, T) => { const { hi, lo } = q.params, d = root((d) => hi - d - (d - lo), lo, hi); return { a: near(T, hi - d), b: near(T, d) }; },
  "t3-vary-which-circular-function/function-from-its-description/words": (q, T) => {
    const { k, clue } = q.params, F = { sin: (x) => k * Math.sin(x), cos: (x) => k * Math.cos(x), tan: (x) => k * Math.tan(x), msin: (x) => -k * Math.sin(x), mcos: (x) => -k * Math.cos(x) }, test = { max0: (f) => f(0) === k, min0: (f) => f(0) === -k, up: (f) => Math.abs(f(0)) < 1e-9 && f(0.1) > 0 && Math.abs(f(1.5707)) <= k, down: (f) => Math.abs(f(0)) < 1e-9 && f(0.1) < 0, asym: (f) => Math.abs(f(1.5707)) > 100 }[clue];
    return { a: T.optionWhere(q, "a", (c) => test(F[c])) };
  },
  "t3-vary-match-wave/equation-of-a-drawn-wave/graph": (q, T) => { const fn = q.graph.functions[0].fn; return { a: T.optionWhere(q, "a", ([n, a, d]) => [0, 1, 2.5].every((x) => eq(a * Math[n](x) + d, T.evalGraph(fn, x)))) }; },
  "t3-vary-water-level-exact/value-and-time-in-a-model/words": (q, T) => { const { a, d, p, t } = q.params, h = (t) => a * Math.cos((2 * Math.PI * t) / p) + d; return { a: near(T, h(t)), b: near(T, T.extremum(h, 0, p, "min", 4000).x, 1e-4) }; },
  "t3-vary-shift-and-stretch/maximum-after-transformations/equation": (q, T) => { const { a, s, c } = q.params, m = T.extremum((x) => a * Math.sin(x - s) + c, 0, 2 * Math.PI, "max", 4000); return { a: near(T, m.value), b: near(T, m.x, 1e-4) }; },
  "t3-vary-yearly-model/model-from-two-extremes/words": (q, T) => {
    const { mx, mn, t0, p, u, L } = q.params, a = (mx - mn) / 2, d = mx - a, b = root((b) => b * p - 2 * Math.PI, 0, 10), f = (t) => a * Math.cos(b * (t - t0)) + d, r = T.roots((t) => f(t) - L, 0, p, 4000); T.require(r.length === 2, "two crossings"); T.require(eq(T.extremum(f, 0, p, "min").value, mn, 1e-5), "least value");
    return { a: near(T, a), b: near(T, d), c: near(T, b), d: near(T, f(u)), e: near(T, r[1] - r[0]) };
  },
  "t3-vary-other-solution/second-solution-from-the-first/equation": (q, T) => { const { f, x1 } = q.params, g = (x) => Math[f]((x * Math.PI) / 180), k = g(x1); return { a: only(T, whole(-1800, 1800, (i) => eq(g(i / 10), k)).map((i) => i / 10).filter((x) => !eq(x, x1))) }; },
  "t3-vary-how-many-solutions/number-of-solutions/equation": (q, T) => { const { f, v, k } = q.params; return { a: T.roots((x) => Math[f](x) - v, 1e-6, 2 * k * Math.PI - 1e-6, 3001).length }; },
  "t3-vary-missed-solution/solution-that-is-missing/words": (q, T) => { const { b, t } = q.params, s = whole(0, 180, (x) => (b * x) % 180 !== 90 && Math.abs(Math.sin(((b * x - t) * Math.PI) / 180)) < 1e-9); T.require(s.length === b, "all solutions"); return { a: s[b - 1] }; },
  "t3-vary-isolate-first/acute-solution-after-rearranging/equation": (q, T) => { const { f, a, c, v } = q.params; return { a: only(T, whole(1, 89, (x) => eq(a * Math[f]((x * Math.PI) / 180) + c, v))) }; },
  "t3-vary-sine-equals-cosine/solve-by-dividing/equation": (q, T) => { const { l, r } = q.params, s = T.roots((x) => l * Math.sin(x) - r * Math.cos(x), 0, 2 * Math.PI, 4001); T.require(s.length === 2, "two solutions"); return { a: near(T, s[0]), b: near(T, s[1]) }; },
  "t3-vary-times-from-a-model/two-times-for-a-level/words": (q, T) => { const { a, d, p, L } = q.params, s = T.roots((t) => a * Math.sin((2 * Math.PI * t) / p) + d - L, 0, p, 4001); T.require(s.length === 2, "two times"); return { a: near(T, s[0]), b: near(T, s[1]) }; },
  "t3-vary-double-to-quadratic/show-a-quadratic-then-solve/equation": (q, T) => {
    const { m, p, q: r } = q.params, f = (d) => m * Math.cos((2 * d * Math.PI) / 180) + p * Math.sin((d * Math.PI) / 180) - r, s = whole(0, 360, (d) => Math.abs(f(d)) < 1e-9), more = T.roots(f, 0.0137, 359.99, 7001).filter((x) => !s.some((d) => Math.abs(d - x) < 1e-3)); T.require(more.length === 0, "every solution is a whole number of degrees");
    return { b: s.length, c: near(T, (s[s.length - 1] * Math.PI) / 180) };
  },
};
