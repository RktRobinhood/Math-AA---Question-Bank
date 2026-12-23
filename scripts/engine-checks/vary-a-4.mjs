// Independent verifiers for assets/js/engine/generators/vary-a-4.js: searches, counting, numerical limits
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
  "fn-vary-quadratic-shape/intercept-and-type-of-turning-point/equation": (q, T) => { const { a, b, c } = q.params, f = (x) => a * x * x + b * x + c, top = T.extremum(f, -50, 50, "max", 5000).value, end = Math.max(f(-50), f(50)); return { a: f(0), b: T.option(top > end + 1 ? "max" : "min") }; },
  "fn-vary-quadratic-zeros/x-intercepts-from-factors/equation": (q, T) => { const { a, p, q: r } = q.params, b = -a * (p + r), z = whole(-30, 30, (x) => a * x * x + b * x + a * p * r === 0); T.require(z.length === 2, "two intercepts"); return { a: z[0], b: z[1] }; },
  "fn-vary-quadratic-square-form/choose-vertex-form/equation": (q, T) => { const { b, c } = q.params; return { a: T.optionWhere(q, "a", ([h, k]) => [0, 1, -2].every((x) => (x - h) ** 2 + k === x * x + b * x + c)) }; },
  "fn-vary-quadratic-match-equation/equation-of-a-drawn-parabola/graph": (q, T) => { const fn = q.graph.functions[0].fn; return { a: T.optionWhere(q, "a", ([s, h, k]) => [0, 1, -2].every((x) => eq(s * (x - h) ** 2 + k, T.evalGraph(fn, x)))) }; },
  "fn-vary-discriminant-picture/signs-from-a-graph/graph": (q, T) => {
    const f = (x) => T.evalGraph(q.graph.functions[0].fn, x), c = f(0), a = (f(1) + f(-1)) / 2 - c, b = (f(1) - f(-1)) / 2;
    return { a: T.optionWhere(q, "a", ([s, d]) => s === Math.sign(a) && d === (Math.sign(Math.round((b * b - 4 * a * c) * 1e6)) || 0)) };
  },
  "fn-vary-inequality-from-factors/choose-solution-set/equation": (q, T) => {
    const { p, q: r, gt } = q.params, S = { in: (x) => x > p && x < r, out: (x) => x < p || x > r, flipin: (x) => x > -r && x < -p, flipout: (x) => x < -r || x > -p, above: (x) => x > p && x > r, below: (x) => x < p && x < r };
    return { a: T.optionWhere(q, "a", (k) => T.range(-12.3, 12.3, 0.2).every((x) => { const v = x * x - (p + r) * x + p * r; return S[k](x) === (gt ? v > 0 : v < 0); })) };
  },
  "fn-vary-square-root-both-signs/solve-by-square-root/equation": (q) => { const { h, a, V } = q.params, r = whole(-40, 40, (x) => a * (x - h) ** 2 === V); return { a: r[1], b: r[0] }; },
  "fn-vary-equation-from-roots/choose-equation-with-given-roots/equation": (q, T) => ({ a: T.optionWhere(q, "a", (c) => T.poly(c, q.params.p) === 0 && T.poly(c, q.params.q) === 0) }),
  "fn-vary-surd-roots/roots-in-surd-form/equation": (q, T) => { const { b, c } = q.params, r = T.roots((x) => x * x + b * x + c, -40, 40, 4001); T.require(r.length === 2, "two roots"); return { a: near(T, (r[0] + r[1]) / 2), b: near(T, ((r[1] - r[0]) / 2) ** 2) }; },
  "fn-vary-other-root/constant-and-second-root/equation": (q, T) => { const { a, c, r } = q.params, k = only(T, whole(-200, 200, (k) => a * r * r + k * r + c === 0)); return { a: k, b: only(T, whole(-60, 60, (x) => x !== r && a * x * x + k * x + c === 0)) }; },
  "fn-vary-near-asymptote/behaviour-near-asymptote/equation": (q, T) => { const { a, h, k, right } = q.params, v = k + a / (right ? 1e-7 : -1e-7); T.require(Number.isInteger(h), "integer asymptote"); return { a: T.option(v > 1e5 ? "pos" : v < -1e5 ? "neg" : "k") }; },
  "fn-vary-rational-intercepts/both-intercepts/equation": (q, T) => { const { a, b, c, d } = q.params, f = (x) => (a * x + b) / (c * x + d); return { a: only(T, whole(-60, 60, (x) => f(x) === 0)), b: near(T, f(0)) }; },
  "fn-vary-equation-from-asymptotes/choose-equation-with-given-asymptotes/equation": (q, T) => ({ a: T.optionWhere(q, "a", ([c, h, k]) => { const f = (x) => c / (x - h) + k; return Math.abs(f(q.params.h + 1e-8)) > 1e6 && Math.abs(f(1e9) - q.params.k) < 1e-6; }) }),
  "fn-vary-rational-split/rewrite-then-solve/equation": (q, T) => { const { a, b, h, V } = q.params, f = (x) => (a * x + b) / (x - h); return { a: near(T, (f(h + 1) - a) * 1), b: only(T, whole(-80, 80, (x) => x !== h && eq(f(x), V))) }; },
  "fn-vary-self-inverse-rational/constants-of-a-self-inverse-function/equation": (q, T) => {
    const { p, y0, v } = q.params, h = []; for (let r = -40; r <= 40; r++) for (let c = -60; c <= 60; c++) { const f = (x) => (p * x + c) / (x - r); if (r && eq(f(0), y0) && [0.37, 2.71, -1.13].every((x) => eq(f(f(x)), x, 1e-7))) h.push([r, c]); }
    const [r, c] = only(T, h, "self-inverse function"), f = (x) => (p * x + c) / (x - r); return { a: Math.round(f(1e9)), b: r, c, d: only(T, whole(-80, 80, (x) => x !== r && eq(f(x), v))) };
  },
  "fn-vary-mixture-model/percentage-in-a-mixture/words": (q, T) => { const { V, j, T: g, t } = q.params, f = (x) => ((j + x) / (V + x)) * 100; return { a: near(T, f(0)), b: near(T, f(t)), c: near(T, root((x) => f(x) - g, 0, 1e5)), d: Math.round(f(1e9)) }; },
  "fn-vary-growth-or-decay/growth-or-decay/equation": (q, T) => { const { a, B } = q.params, f = (x) => a * B ** x; return { a: T.optionWhere(q, "a", ([s, y]) => s === Math.sign(f(1) - f(0)) && y === f(0)) }; },
  "fn-vary-log-graph-points/coordinates-on-a-log-graph/equation": (q, T) => { const { b, x, n } = q.params, l = (v) => Math.log(v) / Math.log(b); return { a: near(T, l(x)), b: near(T, root((v) => l(v) + n, 1e-6, 1)) }; },
  "fn-vary-exponential-meaning/meaning-of-model-constants/words": (q, T) => { const { A, B } = q.params, N = (t) => A * B ** t; return { a: N(0), b: near(T, Math.abs((N(5) - N(4)) / N(4)) * 100) }; },
  "fn-vary-log-first-input/least-integer-input/equation": (q, T) => { const { m, c } = q.params; return { a: near(T, root((x) => m * x - c, -50, 50)), b: whole(-50, 50, (x) => Number.isFinite(Math.log(m * x - c)))[0] }; },
  "fn-vary-exact-growth/exact-growth-constant/words": (q, T) => { const { A, m, T: t, e } = q.params, k = root((k) => A * Math.exp(k * t) - A * m, 0, 3), N = (x) => A * Math.exp(k * x); return { a: near(T, Math.exp(k * t)), b: near(T, N(2 * t)), c: near(T, root((x) => N(x) / (A * m ** e) - 1, 0, 60)) }; },
  "fn-vary-growth-meets-decay/growth-meets-decay/equation": (q, T) => { const { b, A, B, t } = q.params, f = (x) => A * b ** x, g = (x) => B * b ** -x, x = root((x) => f(x) - g(x), -10, 10); return { a: Math.abs(f(0) - g(0)), b: near(T, x), c: near(T, g(x)), d: near(T, f(t) * g(t)) }; },
  "fn-vary-log-model-fit/constants-of-a-log-model/words": (q, T) => {
    const { t1, t2, y1, y2, T: g, u } = q.params, A = (b) => y1 - b * Math.log(t1), b = root((b) => A(b) + b * Math.log(t2) - y2, 0, 50), H = (t) => A(b) + b * Math.log(t);
    return { a: near(T, b), b: near(T, A(b)), c: near(T, H(u)), d: near(T, root((t) => H(t) - g, 1, 1e4)) };
  },
  "fn-vary-count-solutions/count-crossings/graph": (q, T) => {
    const f = (x) => T.evalGraph(q.graph.functions[0].fn, x), count = (k) => { let n = 0; for (let i = -64 * 8; i < 64 * 8; i++) { const u = f(i / 64) - k, v = f((i + 1) / 64) - k; if (Math.abs(u) < 1e-9) n++; else if (Math.abs(v) >= 1e-9 && u * v < 0) n++; } return n; };
    return { a: count(q.params.u), b: count(q.params.v) };
  },
  "fn-vary-check-candidates/test-possible-solutions/equation": (q, T) => { const { a, b, up, lo, hi } = q.params, ok = (x) => eq(Math.sqrt(x + a), up ? x - b : b - x), s = [ok(lo), ok(hi)]; T.require([lo, hi].every((x) => x + a === (x - b) ** 2), "both values come from squaring"); return { a: T.option(s[0] && s[1] ? "both" : s[0] ? "lo" : s[1] ? "hi" : "none") }; },
  "fn-vary-zeros-instead/function-whose-zeros-solve-it/equation": (q, T) => { const { l, m, k } = q.params; return { a: T.optionWhere(q, "a", (h) => [0.7, 1.9, 4.2].every((x) => eq(at(h, { x }), at(l, { x }) - (m * x + k)))) }; },
  "fn-vary-sign-change/integers-around-a-root/table": (q, T) => { const { X, f } = q.params; return { a: only(T, X.slice(0, -1).filter((_, i) => Math.sign(f[i]) !== Math.sign(f[i + 1]))) }; },
  "fn-vary-one-solution-height/constant-for-one-solution/equation": (q, T) => {
    const { c, t } = q.params, count = (k) => whole(-60, 60, (x) => T.poly(c, x / 2) === k).length, k = only(T, whole(-200, 200, (k) => { const d = c[1] ** 2 - 4 * c[0] * (c[2] - k); return d === 0; }));
    T.require(count(k) === 1, "one solution"); return { a: k, b: T.roots((x) => T.poly(c, x) - t, -60.013, 60.017, 9001).length };
  },
  "fn-vary-curve-below-line/interval-from-two-graphs/equation": (q, T) => { const { b, m, c } = q.params, f = (x) => b ** x - m * x - c, r = T.roots(f, -20.01, 40.02, 12000); T.require(r.length === 2 && f((r[0] + r[1]) / 2) < 0, "curve below the line between two points"); return { a: near(T, r[0]), b: near(T, r[1]) }; },
  "fn-vary-border-problem/side-length-from-total-area/words": (q, T) => { const { d, w, A } = q.params, x = only(T, whole(1, 200, (x) => (w + x + w) * (w + x + d + w) === A)); return { a: x, b: x * x + d * x }; },
  "fn-vary-line-meets-reciprocal/meeting-points-and-tangent-line/equation": (q, T) => {
    const { n, s, m } = q.params, k = T.extremum((x) => n / x + m * x, 0.1, 60, "min", 6000); // least value of k that gives a positive meeting point
    return { a: only(T, whole(1, 60, (x) => eq(n / x, x - s))), b: near(T, k.value), c: near(T, k.x, 1e-3) };
  },
  "fn-vary-root-substitution/equation-in-the-square-root/equation": (q, T) => { const s = (c) => whole(0, 200, (x) => eq(c[0] * x + c[1] * Math.sqrt(x) + c[2], 0)), r = s(q.params.a); T.require(r.length === 2, "two solutions"); return { a: r[0], b: r[1], c: only(T, s(q.params.b)) }; },
  "fn-vary-rule-from-images/rule-from-image-points/table": (q, T) => {
    // a point (x, y) of the new graph needs y = rule applied to the original points
    const { n, from, to } = q.params, f = new Map(from), G = { mx: (x) => -f.get(x), my: (x) => f.get(-x), sv: (x) => n * f.get(x), sh: (x) => f.get(n * x) };
    return { a: T.optionWhere(q, "a", (k) => to.every(([x, y]) => G[k](x) === y)) };
  },
  "fn-vary-extreme-after-transform/new-greatest-value/words": (q) => { const { m, lo, n, c, kind } = q.params, v = [...Array(101)].map((_, i) => lo + ((m - lo) * i) / 100); v[100] = m; return { a: Math.max(...v.map((y) => (kind ? n * y : y + c))), b: Math.max(...v.map((y) => 0 - y)) }; },
  "fn-vary-zero-after-transform/new-zero/equation": (q, T) => { const { z, n, c } = q.params, f = (x) => x - z; return { a: only(T, whole(-60, 60, (x) => f(x + c) === 0)), b: only(T, whole(-60, 60, (x) => f(n * x) === 0)) }; },
  "fn-vary-name-the-stretch/direction-and-factor/equation": (q, T) => {
    const { n, k } = q.params, f = (x) => Math.exp(0.3 * x) + x, g = { v: (x) => n * f(x), vi: (x) => f(x) / n, h: (x) => f(n * x), hi: (x) => f(x / n) }[k];
    return { a: T.optionWhere(q, "a", ([d, s]) => [0.5, 1.2, 2].every((x) => (d === "v" ? eq(g(x), s * f(x)) : eq(g(s * x), f(x))))) };
  },
  "fn-vary-log-two-ways/same-graph-two-transformations/equation": (q, T) => {
    const { b, m, n, j, s, w } = q.params, l = (x) => Math.log(x) / Math.log(b), x = 3.7; let y = l(b ** j); y *= s; y += w;
    return { a: near(T, l(b ** m * x) - l(x)), b: near(T, l(x ** n) / l(x)), c: near(T, y), d: near(T, root((k) => l(k * x ** s) - (s * l(x) + w), 1e-3, 1e5)) };
  },
};
