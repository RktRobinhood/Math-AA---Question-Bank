// Independent verifiers for assets/js/engine/generators/vary-e-1.js: ranking real lists, numerical
// chi-squared tails, sampled signs and slopes, and trapeziums added one at a time.
const ints = (a, b, f) => { const r = []; for (let x = a; x <= b; x++) if (f(x)) r.push(x); return r; };
const one = (T, l, w) => { T.require(l.length === 1, `one ${w}, found ${l.length}`); return l[0]; };
const lg = (z) => { let s = 0; while (z < 30) { s -= Math.log(z); z++; } return s + (z - 0.5) * Math.log(z) - z + 0.5 * Math.log(2 * Math.PI) + 1 / (12 * z); };
const chiTail = (T, x, k) => T.integrate((u) => { const t = Math.exp(u); return Math.exp((k / 2) * u - t / 2 - (k / 2) * Math.log(2) - lg(k / 2)); }, Math.log(x), Math.log(200), 4000);
const trap = (y, h) => { let s = 0; for (let i = 1; i < y.length; i++) s += ((y[i - 1] + y[i]) / 2) * h; return s; };
const samples = (f, b, n) => Array.from({ length: n + 1 }, (_, i) => f((i * b) / n));
const near = (T, v, r = 1e-5) => T.approx(v, r * Math.max(1, Math.abs(v)));

export default {
  "t4-vary-tied-rank-reverse/positions-from-a-shared-rank/words": (q, T) => {
    const { k, r, n } = q.params, rank = (L, v) => { const S = [...L].sort((a, b) => b - a), p = []; S.forEach((x, i) => { if (x === v) p.push(i + 1); }); return T.mean(p); };
    const mk = (u) => [...Array(u).keys()].map((i) => 200 + i).concat(Array(k).fill(100), [...Array(Math.max(0, n - u - k)).keys()].map((i) => 50 - i));
    const above = one(T, ints(0, n - k, (u) => rank(mk(u), 100) === r), "position");
    T.require(above + k < n, "someone is below"); return { a: above, b: rank(mk(above), 50) };
  },
  "t4-vary-rs-compare-values/impossible-and-strongest/table": (q, T) => {
    const v = q.params.vals, ok = v.filter((x) => x * x <= 1); T.require(ok.length === 3, "three possible");
    const s = ok.sort((a, b) => b * b - a * a); T.require(Math.abs(s[0]) - Math.abs(s[1]) > 0.05, "clear");
    return { a: T.option(v.findIndex((x) => x * x > 1)), b: T.option(s[0]) };
  },
  "t4-vary-orders-to-ranks/coefficient-from-two-orders/table": (q, T) => {
    const { a, b, c } = q.params, n = a.length, pos = (o, x) => ints(1, n, (i) => o[i - 1] === x)[0], r = 1 - (6 * T.sum(a, (x) => (pos(a, x) - pos(b, x)) ** 2)) / (n * (n * n - 1));
    return { a: pos(b, c), b: near(T, r), c: T.option(r > 0.5 ? "agree" : r < -0.5 ? "opp" : "none") };
  },
  "t4-vary-choose-the-test/test-from-a-situation/words": (q, T) => {
    const s = q.stem, k = /each put the same|ranking/.test(s) ? "rs" : /mean/.test(s) ? "t" : /depends|related/.test(s) ? "ind" : /check|fair/.test(s) ? "gof" : "?";
    return { a: T.option(k) };
  },
  "t4-vary-gof-claimed-shares/expected-count-from-percentages/table": (q, T) => {
    const { s, n, i } = q.params; T.require(T.sum(s) === 100 && s.every((x) => (x * n) / 100 > 5), "valid shares");
    return { a: n - T.sum(s.filter((_, j) => j !== i), (x) => (x * n) / 100), b: ints(0, 9, (d) => d + 1 === s.length)[0] };
  },
  "t4-vary-alternative-hypothesis/alternative-from-a-claim/words": (q, T) => {
    const c = q.stem.split("find out whether")[1], d = /different/.test(c) ? "ne" : /taller|take longer|lasts longer|longer waiting|heavier/.test(c) ? "gt" : "lt", a = q.parts[0].answer;
    const t = a.options[a.values.indexOf(d)], first = /^\$\\mu_\{1\}/.test(t), sign = />/.test(t) ? "gt" : /</.test(t) ? "lt" : "ne";
    T.require(d === "ne" ? sign === "ne" : (sign === d) === first, "text agrees with the sign"); return { a: T.option(d) };
  },
  "t4-vary-statistic-or-p-value/p-value-side-from-statistic/words": (q, T) => {
    const { df, a, s } = q.params, p = chiTail(T, s, df), low = p < a / 100; T.require(Math.abs(p - a / 100) > 0.0005, "clear");
    return { a: T.option(low ? "lt" : "gt"), b: T.option(low ? "rej" : "keep") };
  },
  "t4-vary-gof-equal-sections/statistic-and-decision/table": (q, T) => {
    const o = q.params.o, n = T.sum(o), k = o.length, x = (k / n) * T.sum(o, (v) => v * v) - n;
    return { a: T.mean(o), b: near(T, x), c: T.option(chiTail(T, x, k - 1) < 0.05 ? "rej" : "keep") };
  },
  "t4-vary-p-value-meaning/levels-and-meaning/words": (q, T) => { const p = q.params.pv * 100; T.require(p < 10, "one works"); return { a: [10, 5, 1].filter((l) => p < l).pop(), b: T.optionWhere(q, "b", (_, i, t) => /if the variables are independent|smaller value would be stronger/.test(t)) }; },
  "t5-vary-gradient-sign-table/classify-from-signs/table": (q, T) => {
    const { p, q: Q, pat, ot } = q.params, f = (x) => T.integrate((t) => { const s = t < p ? pat[0] : t < Q ? pat[1] : pat[2]; return s * Math.abs((t - p) * (t - Q)); }, p - 3, x, 600);
    const at = (c) => { const m = f(c), l = f(c - 0.5), r = f(c + 0.5); return m > l && m > r ? "max" : m < l && m < r ? "min" : "none"; };
    const mx = one(T, [p, Q].filter((c) => at(c) === "max"), "maximum"); T.require(mx !== ot, "other"); return { a: mx, b: T.option(at(ot)) };
  },
  "t5-vary-count-stationary-points/number-of-stationary-points/equation": (q, T) => {
    const { rs, k, c } = q.params; return { a: T.roots((x) => rs.reduce((p, r) => p * (x - r), k) * (c ? x * x + c : 1), -10.013, 10.029).length };
  },
  "t5-vary-graph-of-derivative/turning-points-from-derivative-graph/graph": (q, T) => {
    const { p, q: Q } = q.params, d = (x) => T.evalGraph(q.graph.functions[0].fn, x), f = (x) => T.integrate(d, p - 1, x, 200);
    const top = one(T, [p, Q].filter((c) => f(c) > f(c - 0.3) && f(c) > f(c + 0.3)), "max");
    return { a: top, b: T.option(d((p + Q) / 2) !== 0 ? "change" : "turn"), c: T.option(f(p) > f(Q) ? "p" : "q") };
  },
  "t5-vary-reciprocal-parameter/parameter-from-stationary-value/equation": (q, T) => {
    const { a, p, c } = q.params, F = (k) => (x) => a * x + k / x + c, k = T.bisect((k) => T.extremum(F(k), 0.05, 40).x * 0 + T.extremum(F(k), 0.05, 40, "min").x - p, 0.5, 900, 60);
    return { a: T.approx(k, 1e-3 * k), b: near(T, T.extremum(F(k), 0.05, 40, "min").value, 1e-3) };
  },
  "t5-vary-parameter-one-stationary-point/values-of-parameter/equation": (q, T) => {
    const { c, d, K } = q.params, f = (k) => (x) => x ** 3 - k * x * x + c * x + d, r = T.roots((x) => T.deriv(f(K), x), -0.503, 40.01, 3000), m = r.filter((x) => f(K)(x) > f(K)(x - 0.1) && f(K)(x) > f(K)(x + 0.1));
    const low = (k) => T.extremum((x) => T.deriv(f(k), x), -2, 40, "min").value;
    return { a: T.approx(T.deriv(f(3.7), 0), 1e-6), b: T.approx(one(T, m, "max"), 1e-5), c: T.approx(T.bisect(low, 0.1, 60, 60), 1e-3) };
  },
  "t5-vary-ride-height-difference/vertical-drop-between-turning-points/words": (q, T) => {
    const { a, b, c, d, L } = q.params, f = (x) => a * x ** 3 - b * x * x + c * x + d, r = T.roots((x) => T.deriv(f, x), 0, L); T.require(r.length === 2 && r.every((x) => f(x) > 0), "two turning points");
    return { a: near(T, r[0], 1e-4), b: near(T, f(r[0])), c: near(T, f(r[0]) - f(r[1])) };
  },
  "t5-vary-falling-time-and-endpoint/length-of-decrease-and-greatest/words": (q, T) => {
    const { a, b, c, d, T: end } = q.params, f = (x) => a * x ** 3 - b * x * x + c * x + d, r = T.roots((x) => T.deriv(f, x), 0, end), e = T.extremum(f, 0, end);
    T.require(f(r[0] + 1) < f(r[0]) && T.extremum(f, 0, end, "min").value > 0, "falls, stays positive"); return { a: near(T, r[0], 1e-4), b: near(T, r[1] - r[0], 1e-4), c: near(T, e.value) };
  },
  "t5-vary-choose-objective/area-in-one-variable/words": (q, T) => {
    const { L, k } = q.params, F = { wall: [2, 1], free: [2, 2], split: [3, 2] }[k];
    const area = (x) => { const y = T.bisect((y) => F[0] * x + F[1] * y - L, 0, L); return x * y; };
    const read = (t) => { const s = t.replace(/\$/g, ""), m = /^(\\dfrac\{)?(\d*)x\((\d+) - (\d*)x\)(\}\{2\})?$/.exec(s); T.require(!!m, "readable option"); return (x) => ((m[2] ? +m[2] : 1) * x * (+m[3] - (m[4] ? +m[4] : 1) * x)) / (m[1] ? 2 : 1); };
    return { a: T.optionWhere(q, "a", (_, i, t) => [1, 2.3, 4].every((x) => T.close(read(t)(x), area(x), 1e-7))) };
  },
  "t5-vary-meaning-of-optimum/interpret-derivative-statement/words": (q, T) => {
    const { n, v, max, k } = q.params, w = max ? "greatest" : "least", s = (max ? -1 : 1) * Math.sign(k); // left and right of an optimum
    return { a: T.optionWhere(q, "a", (_, i, t) => t.includes(`The ${w} `) && t.includes(`$${v}$ euros`) && t.includes(`with $${n}$`)), b: T.option(s > 0 ? "up" : s < 0 ? "down" : "zero") };
  },
  "t5-vary-test-a-claimed-optimum/gradient-at-claimed-value/words": (q, T) => {
    const { a, b, c, m } = q.params, f = (x) => -a * x * x + b * x - c, e = T.extremum(f, 0, 60);
    T.require(e.value > 0 && f(m) > 0, "a real profit"); return { a: T.approx(T.deriv(f, m), 1e-3), b: T.option(f(m + 0.01) > f(m) ? "up" : "down"), c: T.approx(e.x, 1e-3) };
  },
  "t5-vary-profit-from-demand/best-price-from-a-demand-line/words": (q, T) => {
    const { a, b, c } = q.params, f = (p) => { const n = a - b * p; return n * p - n * c; }, e = T.extremum(f, 0, a / b); T.require(a - b * e.x > 5 && e.value > 0, "sells");
    const V = { ok: f, add: (p) => (p + c) * (a - b * p), neg: (p) => (c - p) * (a - b * p), one: (p) => p * (a - b * p) - c };
    return { a: T.optionWhere(q, "a", (v) => [1, 2, 3].every((p) => T.close(V[v](p), f(p)))), b: T.approx(e.x, 1e-3) };
  },
  "t5-vary-cheapest-cable-route/crossing-point-of-least-cost/words": (q, T) => {
    const { w, L, a, b } = q.params, f = (x) => a * Math.hypot(x, w) + b * (L - x), e = T.extremum(f, 0, L, "min");
    return { a: T.option("ok"), b: near(T, e.x, 1e-3), c: near(T, e.value), d: near(T, f(L) - e.value) };
  },
  "t5-vary-over-or-under-from-graph/bias-from-shape/graph": (q, T) => {
    const { b, n } = q.params, f = (x) => T.evalGraph(q.graph.functions[0].fn, x), d = trap(samples(f, b, n), b / n) - T.integrate(f, 0, b);
    T.require(T.range(0, b, 0.1).every((x) => f(x) >= 0 && f(x) <= 9), "in window"); return { a: T.option(Math.abs(d) < 1e-9 ? 0 : Math.sign(d)) };
  },
  "t5-vary-choose-trapezoidal-sum/choose-the-calculation/table": (q, T) => ({ a: T.option(trap(q.params.y, q.params.h)) }),
  "t5-vary-readings-needed/number-of-readings/words": (q, T) => {
    let c = 0; for (let x = 0; x <= q.params.L + 1e-9; x += q.params.h) c++; return { a: c - 1, b: c };
  },
  "t5-vary-estimates-getting-closer/most-accurate-estimate/table": (q, T) => {
    const { t, ns, s } = q.params, best = t[ns.indexOf(Math.max(...ns))], f = (x) => 5 + s * x * x * 0.1, err = ns.map((n) => trap(samples(f, 4, n), 4 / n) - T.integrate(f, 0, 4));
    T.require(new Set(t).size === 3 && Math.abs(err[2]) < Math.abs(err[1]) && err.every((e) => e * s > 0) && (t[0] - t[1]) * s > 0 && (t[1] - t[2]) * s > 0, "pattern"); return { a: T.option(best), b: T.option("a") };
  },
  "t5-vary-total-from-rates/total-then-mean-rate/table": (q, T) => { const { h, y } = q.params, S = trap(y, h); return { a: S, b: near(T, S / (h * (y.length - 1))) }; },
  "t5-vary-distance-from-speed-graph/ordinates-read-from-a-curve/graph": (q, T) => {
    const { h, i } = q.params, f = (x) => T.evalGraph(q.graph.functions[0].fn, x), y = samples(f, 4 * h, 4); T.require(y.every((v) => Math.abs(v - Math.round(v)) < 1e-9), "readable");
    return { a: f(i * h), b: trap(y, h) };
  },
  "t5-vary-exact-error-of-estimate/coefficient-then-error/equation": (q, T) => {
    const { b, c, est } = q.params, f = (a) => (x) => a * x * x + c, a = one(T, ints(1, 60, (a) => T.close(trap(samples(f(a), b, 2), b / 2), est)), "a"), I = T.integrate(f(a), 0, b);
    return { a, b: near(T, I), c: near(T, est - I) };
  },
  "t5-vary-land-between-boundaries/area-between-two-measured-edges/table": (q, T) => {
    const { lo, hi, h, d } = q.params, S = trap(hi, h) - trap(lo, h); return { a: hi[2] - lo[2], b: near(T, S), c: near(T, S * d), d: T.option(q.parts[3].prompt.includes("more accurate") ? "more" : "less") };
  },
  "t5-vary-intervals-for-accuracy/error-and-enough-intervals/equation": (q, T) => {
    const { a, g, c, b, lim } = q.params, f = (x) => a * g ** x + c, I = T.integrate(f, 0, b), pe = (n) => ((trap(samples(f, b, n), b / n) - I) / I) * 100; let n = 1; while (pe(n) >= lim) n++;
    return { a: near(T, trap(samples(f, b, 2), b / 2)), b: near(T, I), c: near(T, pe(2)), d: n };
  },
};
