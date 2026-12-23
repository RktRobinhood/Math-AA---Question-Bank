// Independent verifiers for assets/js/engine/generators/vary-d-5.js: functions are evaluated step by step, inverses are
// found by search or bisection, and logarithmic lines are followed in the original units.
const near = (T, v, rel = 1e-5) => T.approx(v, rel * Math.max(1, Math.abs(v)));
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what) => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const eq = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;
const nums = (cells) => cells.map((c) => Number(c.replace(/\$|\\,/g, "")));
// least-squares slope and correlation
const fit = (u, v) => { const n = u.length, a = u.reduce((s, x) => s + x, 0) / n, b = v.reduce((s, x) => s + x, 0) / n, S = (f) => u.reduce((s, x, i) => s + f(x - a, v[i] - b), 0), xy = S((x, y) => x * y), xx = S((x) => x * x); return { slope: xy / xx, r: xy / Math.sqrt(xx * S((x, y) => y * y)) }; };

export default {
  "fn-vary-ai-meaning-of-composite/meaning-and-value/words": (q, T) => { const { a, c, d, x } = q.params, v = a * x; let cost = d; for (let i = 0; i < Math.round(v); i++) cost += c; T.require(eq(v, Math.round(v), 1e-6), "a whole number of litres"); return { a: T.option("cost"), b: cost }; },
  "fn-vary-ai-inverse-table/inverse-values-from-a-table/table": (q, T) => {
    const x = nums(q.table.head.slice(1)), y = nums(q.table.rows[0].slice(1)), inv = (v) => only(T, x.filter((_, i) => y[i] === v), "input"); return { a: inv(q.params.u), b: inv(inv(q.params.w)) };
  },
  "fn-vary-ai-domain-of-inverse/ends-of-the-domain/words": (q, T) => { const { c, k, T: end } = q.params, v = []; for (let t = 0; t <= end * 100; t++) v.push(c + (k * t) / 100); return { a: near(T, Math.min(...v)), b: near(T, Math.max(...v)) }; },
  "fn-vary-ai-undo-steps/choose-the-inverse-formula/equation": (q, T) => {
    const { a, b, t } = q.params, f = (x) => (t ? x / a + b : a * x + b), B = Math.abs(b), s = Math.sign(b);
    const G = t ? { ok: (x) => a * (x - b), one: (x) => a * x - b, sign: (x) => a * (x + b), rec: (x) => a / (x + b) } : { ok: (x) => (x - b) / a, one: (x) => x / a - b, sign: (x) => (x + b) / a, rec: (x) => 1 / (a * x + b) }; T.require(B * s === b, "sign");
    return { a: T.optionWhere(q, "a", (k) => [1.3, 2.9].every((x) => eq(G[k](f(x)), x, 1e-9))) };
  },
  "fn-vary-ai-composite-formula/constants-of-a-composite/equation": (q, T) => { const { a, b, c, d, K } = q.params, h = (x) => { const u = a * x + b; return c * u + d; }; return { a: h(5) - h(4), b: h(0), c: only(T, whole(-60, 60, (x) => h(x) === K), "x") }; },
  "fn-vary-ai-inverse-of-root/value-of-an-inverse-root-model/equation": (q, T) => { const { a, h, c, y } = q.params, f = (x) => c + Math.sqrt(a * x - a * h); return { a: only(T, whole(h, 300, (x) => eq(f(x), y)), "x"), b: near(T, Math.min(...whole(h, 100, () => true).map(f))) }; },
  "fn-vary-ai-read-from-graph/composite-and-inverse-from-a-graph/graph": (q, T) => {
    const { a, v, w } = q.params, f = (x) => T.evalGraph(q.graph.functions[0].fn, x), inv = (y) => only(T, whole(-4, 4, (x) => eq(f(x), y)), "input"); return { a: near(T, f(f(a))), b: near(T, inv(v)), c: near(T, inv(inv(w))) };
  },
  "fn-vary-ai-twice-the-same-step/rule-from-two-applications/words": (q, T) => {
    const { A, K, y } = q.params, s = []; for (let a = 1; a <= 10; a++) for (let b = -60; b <= 60; b++) if ([0, 1, 2].every((x) => a * (a * x + b) + b === A * x + K)) s.push([a, b]); const [a, b] = only(T, s, "rule"); return { a, b, c: only(T, whole(-99, 99, (x) => a * x + b === y), "x") };
  },
  "fn-vary-ai-order-of-undoing/inverse-of-a-composite-order-error/equation": (q, T) => {
    const { a, b, y, y2 } = q.params, f = (x) => a * x + b, g = (x) => x ** 3, fi = (y) => T.bisect((x) => f(x) - y, -1e4, 1e4), gi = Math.cbrt, C = { gf: (x) => gi(fi(x)), fg: (x) => fi(gi(x)), go: (x) => g(fi(x)), rec: (x) => 1 / f(g(x)) };
    return { a: T.optionWhere(q, "a", (k) => [1.3, 2.2].every((x) => eq(C[k](f(g(x))), x, 1e-6))), b: near(T, C.gf(y)), c: near(T, C.fg(y2)) };
  },
  "fn-vary-ai-chirps-through-the-day/composite-of-a-wave-and-a-line/words": (q, T) => {
    const { m, A, k, c, h, y } = q.params, N = (t) => k * (m + A * Math.sin((Math.PI * t) / 12)) + c; return { a: near(T, N(h)), b: near(T, T.extremum(N, 0, 12, "max").value), c: near(T, T.bisect((t) => N(t) - y, 0, 6)) };
  },
  "fn-vary-ai-whole-half-lives/mass-and-number-of-half-lives/words": (q, T) => { const { h, n, M0, e } = q.params, m = (t) => M0 * Math.exp((-Math.LN2 * t) / h); return { a: near(T, m(h * n)), b: near(T, T.bisect((t) => m(t) - e, 0, 50 * h)) }; },
  "fn-vary-ai-build-logistic/constants-of-a-logistic-model/words": (q, T) => { const { L, p0 } = q.params, f = (A, c, t) => A / (1 + c * Math.exp(-0.3 * t)), A = only(T, whole(1, 3000, (A) => eq(f(A, 5, 1e4), L, 1e-6)), "limit"); return { a: A, b: only(T, whole(1, 200, (c) => eq(f(A, c, 0), p0, 1e-7)), "constant") }; },
  "fn-vary-ai-which-piece/choose-the-rule-then-use-it/equation": (q, T) => { const { a, r1, r2, x } = q.params; let c = 0; for (let i = 1; i <= x; i++) c += i <= a ? r1 : r2; return { a: T.option(x <= a ? "one" : "two"), b: c }; },
  "fn-vary-ai-shifted-wave/greatest-value-and-first-time/words": (q, T) => { const { A, Q, c, d } = q.params, f = (t) => A * Math.sin(((t - c) * Math.PI) / (2 * Q)) + d, m = T.extremum(f, c, c + 2 * Q, "max"); return { a: near(T, m.value), b: T.approx(m.x, 1e-3) }; },
  "fn-vary-ai-fit-log-model/constants-of-a-log-model/table": (q, T) => { const { a, x2, y2, x3 } = q.params, b = T.bisect((b) => a + b * Math.log(x2) - y2, -100, 100); return { a, b: near(T, b), c: near(T, a + b * Math.log(x3)) }; },
  "fn-vary-ai-other-multiple/time-for-another-multiple/words": (q, T) => { const { D, m } = q.params; return { a: near(T, T.bisect((k) => Math.exp(k * D) - 2, 0, 1)), b: near(T, T.bisect((t) => 2 ** (t / D) - m, 0, 10 * D)) }; },
  "fn-vary-ai-wave-from-graph/constants-of-a-wave-from-its-graph/graph": (q, T) => {
    const f = (x) => T.evalGraph(q.graph.functions[0].fn, x), [hi, lo] = q.graph.points, mid = (hi.y + lo.y) / 2, half = lo.x - hi.x; let c = T.bisect((x) => f(x) - mid, hi.x - half, hi.x); if (c > 2 * half) c -= 2 * half;
    return { a: near(T, (hi.y - lo.y) / 2), b: near(T, Math.PI / half), c: near(T, c) };
  },
  "fn-vary-ai-logistic-symmetry/exact-times-in-a-logistic-model/equation": (q, T) => { const { L, C0, m } = q.params, N = (t) => L / (1 + C0 * Math.exp(-t / m)); return { a: near(T, N(0)), b: near(T, T.bisect((t) => N(t) - L / 2, 0, 500)), c: near(T, N(2 * m * Math.log(C0))) }; },
  "fn-vary-ai-read-log-axis/value-from-a-log-axis/words": (q, T) => { const { v, u } = q.params; return { a: near(T, T.bisect((y) => Math.log10(y) - v, 1, 1e7)), b: near(T, Math.log(u) / Math.LN10) }; },
  "fn-vary-ai-equal-steps/what-an-equal-step-means/words": (q, T) => {
    const { n, a } = q.params, x = 10 ** a, y = 10 ** (a + n), f = 10 ** n, C = { times: eq(y / x, f, 1e-6 * f), add: eq(y - x, f, 1e-3), diff: eq(y / x, n === 1 ? 2 : n, 1e-3), ratio: eq(y / x, (a + n) / a, 1e-3) }; return { a: T.option(only(T, Object.keys(C).filter((k) => C[k]), "true statement")) };
  },
  "fn-vary-ai-wrong-log-entry/find-the-wrong-entry/table": (q, T) => {
    const x = nums(q.table.head.slice(1)), t = nums(q.table.rows[0].slice(1)), k = only(T, x.map((_, i) => i).filter((i) => Math.abs(Math.exp(t[i]) / x[i] - 1) > 0.02), "wrong entry"); return { a: T.option(k), b: near(T, Math.log(x[k])) };
  },
  "fn-vary-ai-log-log-gradient/power-and-factor-from-two-points/equation": (q, T) => {
    const { p, q: r } = q.params, x = [10 ** p[0], 10 ** r[0]], y = [10 ** p[1], 10 ** r[1]], n = T.bisect((n) => (x[1] / x[0]) ** n - y[1] / y[0], -5, 5); return { a: near(T, n), b: T.approx(y[0] / x[0] ** n, 1e-5 * (y[0] / x[0] ** n)) };
  },
  "fn-vary-ai-model-from-logs/choose-the-model-from-tables/table": (q, T) => {
    const LX = nums(q.table.rows[0].slice(1)), Y = nums(q.table.rows[1].slice(1)), x = [1, 2, 3, 4], r = (u, v) => Math.abs(fit(u, v).r), R = { exp: r(x, Y), pow: r(LX, Y), lin: r(x, Y.map(Math.exp)) }, best = Object.keys(R).reduce((a, b) => (R[b] > R[a] ? b : a));
    T.require(Math.abs(R.exp - R.pow) > 0.002, "clear difference between the two lines"); const g = fit(best === "exp" ? x : LX, Y);
    return { a: T.option(R.exp > R.pow ? "exp" : "pow"), b: Y[x.indexOf(1)], c: T.approx(Math.round(10 * (R.exp > R.pow ? fit(x, Y).slope : g.slope)) / 10, 1e-6) };
  },
  "fn-vary-ai-input-from-line/input-for-a-given-output/words": (q, T) => { const { c, m, y, x0 } = q.params, f = (x) => Math.exp(c) * Math.exp(m) ** x; return { a: near(T, f(x0)), b: near(T, T.bisect((x) => f(x) - y, 0, 60)) }; },
  "fn-vary-ai-wrong-base/constants-after-a-base-error/equation": (q, T) => { const { c, m } = q.params, y = (x) => 10 ** (m * x + c); return { a: T.option("base"), b: near(T, y(0)), c: near(T, y(4) / y(3)) }; },
  "fn-vary-ai-parallel-log-lines/compare-two-power-models/words": (q, T) => { const { n, c, G, u, Y } = q.params, f = (c0) => (x) => 10 ** (n * Math.log10(x) + c0); return { a: near(T, f(c)(u)), b: near(T, f(G)(3) / f(c)(3)), c: near(T, T.bisect((x) => f(G)(x) - Y, 0.01, 1000)) }; },
  "fn-vary-ai-semi-log-by-hand/exact-model-from-a-semi-log-line/graph": (q, T) => {
    const f = (t) => 10 ** T.evalGraph(q.graph.functions[0].fn, t), c = q.params.p[1], down = (r) => T.bisect((t) => f(t) * r - f(0), 0, 200), e = Math.log10(f(1)) - Math.log10(f(0)), target = c - q.params.q[1] + q.params.j; return { a: near(T, f(0)), b: near(T, down(10)), c: near(T, e), d: near(T, down(10 ** target)) };
  },
};
