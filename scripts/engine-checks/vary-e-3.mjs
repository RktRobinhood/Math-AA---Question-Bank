// Independent verifiers for assets/js/engine/generators/vary-e-3.js: t areas by adaptive integration of the density,
// Poisson sums from logarithms, Markov chains by linear equations or by listing every path.
const near = (T, v, r = 1e-5) => T.approx(v, r * Math.max(1, Math.abs(v)));
const abs = (T, v, r = 1e-4) => T.approx(v, r * Math.abs(v));
const ints = (a, b, f) => { const r = []; for (let x = a; x <= b; x++) if (f(x)) r.push(x); return r; };
const one = (T, l, w) => { T.require(l.length === 1, `one ${w}, found ${l.length}`); return l[0]; };
const lf = (k) => { let s = 0; for (let i = 2; i <= k; i++) s += Math.log(i); return s; };
const pois = (l, k) => Math.exp(k * Math.log(l) - l - lf(k));
const pSum = (l, a, b) => { let s = 0; for (let k = Math.max(0, a); k <= b; k++) s += pois(l, k); return s; };
// constant of the t density by the recurrence for the gamma function
const tK = (v) => { let r = v % 2 ? 1 / Math.PI : 1 / (2 * Math.SQRT2), n = v % 2 ? 1 : 2; let c = v % 2 ? 1 / Math.sqrt(Math.PI) : Math.sqrt(Math.PI) / 2; for (; n < v; n += 2) c *= ((n + 1) / 2) / (n / 2); return c / Math.sqrt(v * Math.PI); };
const tArea = (T, t, v) => { const k = tK(v); return 2 * T.integrate((x) => k * Math.pow(1 + (x * x) / v, -(v + 1) / 2), 0, t, 40); };
const tCrit = (T, c, v) => T.bisect((t) => tArea(T, t, v) - c, 0, 40);
const stats = (T, x) => { const m = T.mean(x), s2 = (T.sum(x, (v) => v * v) - x.length * m * m) / (x.length - 1); return { m, s: Math.sqrt(s2), n: x.length }; };
const step = (R, v) => R.map((r) => r.reduce((s, x, j) => s + x * v[j], 0));
// steady state of a 3-state chain from cofactors of (T - I)
const steady3 = (R) => { const A = R.map((r, i) => r.map((x, j) => x - (i === j ? 1 : 0))), c = [A[0][1] * A[1][2] - A[0][2] * A[1][1], A[0][2] * A[1][0] - A[0][0] * A[1][2], A[0][0] * A[1][1] - A[0][1] * A[1][0]], s = c[0] + c[1] + c[2]; return c.map((x) => x / s); };

export default {
  "t4-vary-claims-against-an-interval/which-claim-is-plausible/words": (q, T) => { const { lo, hi } = q.params; return { a: T.optionWhere(q, "a", (v) => v > lo && v < hi), b: near(T, lo + (hi - lo) / 2, 1e-9) }; },
  "t4-vary-many-intervals/expected-number-containing-mean/words": (q) => { const { c, N } = q.params; return { a: Math.round((N * c) / 100), b: Math.round((N * (100 - c)) / 100) }; },
  "t4-vary-change-that-alters-width/change-of-width/words": (q, T) => {
    const { c, n, s, nar, up, dn } = q.params, w = (c, n) => (2 * T.invNorm(0.5 + c / 200) * s) / Math.sqrt(n), W = { n1: w(c, 2 * n), n0: w(c, Math.floor(n / 2)), c1: w(up, n), c0: w(dn, n), shift: w(c, n) }, o = w(c, n); return { a: T.optionWhere(q, "a", (k) => (nar ? W[k] < o - 1e-9 : W[k] > o + 1e-9)) };
  },
  "t4-vary-meaning-of-interval/correct-statement/words": (q, T) => {
    // simulate: the method covers the mean about c% of the time, but the interval covers far fewer of the data
    const { c, n } = q.params, R = T.random(n * 7 + c), z = T.invNorm(0.5 + c / 200); let hit = 0, data = 0; for (let k = 0; k < 400; k++) { const x = Array.from({ length: n }, () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R())), m = T.mean(x), h = z / Math.sqrt(n); if (Math.abs(m) < h) hit++; data += x.filter((v) => Math.abs(v - m) < h).length / n; }
    T.require(Math.abs(hit / 400 - c / 100) < 0.07 && data / 400 < c / 100 - 0.1, "simulation"); return { a: T.optionWhere(q, "a", (_, i, t) => /intervals found in this way contain|exactly halfway/.test(t)) };
  },
  "t4-vary-interval-in-new-units/limits-after-transformation/words": (q, T) => { const { a, b, lo, hi } = q.params, v = [0, 1].map((t) => a * (lo + t * (hi - lo)) + b); return { a: near(T, Math.min(...v)), b: near(T, Math.max(...v)), c: T.optionWhere(q, "c", (_, i, t) => /level is the same/.test(t) || Math.abs(Number((/is \$([\d.]+)\$ times/.exec(t) || [])[1]) * (hi - lo) - Math.abs(v[1] - v[0])) < 1e-9) }; },
  "t4-vary-sigma-from-an-interval/population-sd-from-limits/words": (q, T) => { const { c, n, lo, hi } = q.params, s = T.bisect((s) => 1 - 2 * T.normalCdf((-(hi - lo) / 2) * (Math.sqrt(n) / s)) - c / 100, 0.1, 80); return { a: near(T, (hi - lo) / 2, 1e-9), b: abs(T, s) }; },
  "t4-vary-t-interval-from-frequencies/limits-from-frequency-table/table": (q, T) => { const { f, a, d, c } = q.params, { m, s, n } = stats(T, f.flatMap((k, i) => Array(k).fill(a + i * d))), h = (tCrit(T, c / 100, n - 1) * s) / Math.sqrt(n); return { a: abs(T, m - h), b: abs(T, m + h) }; },
  "t4-vary-width-scales-with-sample/new-interval-by-proportion/words": (q, T) => {
    const { n, lo, hi, f, m2, q: k } = q.params, K = ((hi - lo) / 2) * Math.sqrt(n), H = (hi - lo) / 2 / k; T.require(K / T.invNorm(0.5 + Number(/(\d+)\\%/.exec(q.stem)[1]) / 200) <= (lo + hi) / 8, "believable spread"); return { a: (lo + hi) / 2, b: near(T, m2 - K / Math.sqrt(n * f * f)), c: one(T, ints(1, 3000, (N) => Math.abs(K / Math.sqrt(N) - H) < 1e-9), "size") };
  },
  "t4-vary-pool-two-samples/interval-from-combined-samples/words": (q, T) => { const { a, b, s, ma, mb } = q.params; T.require(s * 4 <= ma && Math.abs(ma - mb) <= 2 * Math.hypot(s / Math.sqrt(a), s / Math.sqrt(b)) + 1e-9, "believable samples"); const x = [...Array(a).fill(ma), ...Array(b).fill(mb)], m = T.mean(x); return { a: near(T, ma - 2 * Math.sqrt((s * s) / a)), b: near(T, m), c: near(T, m + 2 * Math.sqrt((s * s) / x.length)) }; },
  "t4-vary-z-interval-against-t-interval/widths-of-two-intervals/table": (q, T) => { const { x, sg, c } = q.params, { m, s, n } = stats(T, x), z = T.bisect((z) => T.normalCdf(z) - 0.5 - c / 200, 0, 6); return { a: abs(T, m - (z * sg) / Math.sqrt(n)), b: abs(T, (2 * z * sg) / Math.sqrt(n)), c: abs(T, (2 * tCrit(T, c / 100, n - 1) * s) / Math.sqrt(n)), d: T.optionWhere(q, "d", (_, i, t) => /random sample|normal distribution/.test(t)) }; },
  "t4-vary-level-at-the-edge/confidence-level-that-just-excludes/words": (q, T) => { const { n, m, s, mu, c } = q.params, h = (tCrit(T, c / 100, n - 1) * s) / Math.sqrt(n); return { a: abs(T, m - h), b: T.option(Math.abs(m - mu) < h ? "yes" : "no"), c: abs(T, 100 * tArea(T, (Math.abs(m - mu) * Math.sqrt(n)) / s, n - 1)) }; },
  "t4-vary-mean-for-other-intervals/rescaled-means/words": (q, T) => { const { l, b, s, k } = q.params, r = l / b; return { a: near(T, r * (b * k), 1e-9), b: near(T, r * s, 1e-9) }; },
  "t4-vary-mean-near-variance/data-set-that-fits/table": (q, T) => ({ a: T.option(one(T, q.params.S.map((d, i) => [d, i]).filter(([d]) => Math.abs(d[0] / d[1] - 1) < 0.2).map((d) => d[1]), "fit")) }),
  "t4-vary-words-to-cumulative/limits-for-cumulative-function/words": (q, T) => {
    const { a, b, c, w1, w2 } = q.params, l = 4.3, S = (f) => { let s = 0; for (let k = 0; k <= 60; k++) if (f(k)) s += pois(l, k); return s; }, ge = (w, x) => (k) => (w === "at least" ? k >= x : k > x), cum = (n) => pSum(l, 0, n);
    const A = S(ge(w1, a)), Bt = S((k) => ge(w2, b)(k) && k <= c); return { a: one(T, ints(0, 20, (n) => Math.abs(1 - cum(n) - A) < 1e-9), "n"), b: one(T, ints(0, 20, (n) => Math.abs(cum(c) - cum(n) - Bt) < 1e-9), "n") };
  },
  "t4-vary-days-with-many-events/binomial-count-of-poisson-periods/words": (q, T) => { const { l, k, n, r } = q.params, p = pSum(l, k + 1, 80); return { a: abs(T, p), b: abs(T, T.binomPmf(n, p, r)) }; },
  "t4-vary-least-stock-level/least-number-to-meet-demand/words": (q, T) => { const { l, q: g } = q.params, m = ints(0, 60, (k) => pSum(l, k + 1, 120) <= 1 - g / 100)[0]; return { a: m, b: abs(T, pSum(l, m + 1, 120)) }; },
  "t4-vary-one-source-gives-all/total-then-share/words": (q, T) => { const { a, b, n } = q.params, eq = (t) => { let s = 0; for (let i = 0; i <= t; i++) s += pois(a, i) * pois(b, t - i); return s; }; let c = 0; for (let t = 0; t <= n; t++) c += eq(t); return { a: abs(T, c), b: abs(T, eq(n)) }; },
  "t4-vary-no-events-exactly/exact-probabilities-from-none/words": (q, T) => { const { k, n, h } = q.params, l = T.bisect((x) => Math.exp(-x) - 1 / k, 0, 10); T.require(Math.abs(l - Math.log(k)) < 1e-9, "rate"); return { b: T.approx(pois(l * h, 0), 1e-9), c: T.approx(pois(l, 1), 1e-9), d: near(T, T.bisect((t) => Math.exp(-l * t) - 1 / k ** n, 0, 20)) }; },
  "t4-vary-write-the-hypotheses/hypotheses-from-words/words": (q, T) => { const s = /has (increased|decreased|changed)/.exec(q.stem)[1], S = { increased: "> ", decreased: "< ", changed: "\\ne " }[s]; return { a: T.optionWhere(q, "a", (v, i, t) => { const [h0, h1] = t.split(" and "); return h0.includes(" = ") && h1.includes(` ${S}`); }) }; },
  "t4-vary-use-a-given-region/least-count-and-type-one/table": (q, T) => { const { n, p, T: tab } = q.params, up = (k) => { let s = 0; for (let i = k; i <= n; i++) s += T.binomPmf(n, p, i); return s; }; T.require(tab.every(([k, v]) => Math.abs(up(k) - v) < 6e-5), "table"); const c = ints(0, n, (k) => up(k) < 0.05)[0]; return { a: c, b: T.approx(up(c), 6e-5) }; },
  "t4-vary-choose-the-right-test/type-of-test/words": (q, T) => { const s = q.stem; return { a: T.option(/before and after/.test(s) ? "pt" : /relationship/.test(s) ? "rho" : /die/.test(s) ? "bin" : /Lightning/.test(s) ? "poi" : /not known/.test(s) ? "t" : "z") }; },
  "t4-vary-mean-of-differences/mean-difference-and-df/table": (q, T) => ({ a: near(T, T.mean(q.params.b) - T.mean(q.params.a), 1e-9), b: T.optionWhere(q, "b", (_, i, t) => /^The (differences come from a normal|pairs are independent)/.test(t)) }),
  "t4-vary-correlation-critical-value/r-and-decision/table": (q, T) => {
    const { x, y, cv, one: o } = q.params, a = stats(T, x), b = stats(T, y), r = (T.sum(x, (v, i) => v * y[i]) - x.length * a.m * b.m) / ((x.length - 1) * a.s * b.s), n = x.length;
    // the printed critical value must really be the 5% point: turn it into t
    const t = cv * Math.sqrt((n - 2) / (1 - cv * cv)); T.require(Math.abs((1 - tArea(T, t, n - 2)) / (o ? 2 : 1) - 0.05) < 0.0008, "critical value"); return { a: near(T, r), b: T.option(Math.abs(r) > cv ? "rej" : "keep") };
  },
  "t4-vary-poisson-test-longer-period/p-value-after-rescaling/words": (q, T) => { const { l, k, x, up, al } = q.params, L = l * k, p = up ? pSum(L, x, x + 90) : pSum(L, 0, x); return { a: near(T, L, 1e-9), b: abs(T, p), c: T.option(p < al / 100 ? "rej" : "keep") }; },
  "t4-vary-significance-of-a-rule/significance-level-from-rule/words": (q, T) => { const { m, s, n, c, up, m1 } = q.params, e = s / Math.sqrt(n), ab = (mu) => T.integrate((x) => T.normalPdf((x - mu) / e) / e, c, Math.max(c, mu) + 9 * e, 80); return { a: abs(T, up ? ab(m) : 1 - ab(m)), b: abs(T, up ? 1 - ab(m1) : ab(m1)) }; },
  "t4-vary-many-tests-false-alarms/errors-over-many-tests/words": (q, T) => { const { al, n, T: g } = q.params, S = (a, k) => { let s = 0; for (let i = k; i <= n; i++) s += T.binomPmf(n, a, i); return s; }; return { a: abs(T, S(al / 100, 1)), b: abs(T, S(al / 100, 2)), c: abs(T, 100 * T.bisect((a) => S(a, 1) - g, 1e-6, 0.5)), d: T.optionWhere(q, "d", (_, i, t) => /II\}\$ error becomes more likely when|needs stronger evidence/.test(t)) }; },
  "t4-vary-valid-transition-matrix/matrix-that-is-possible/words": (q, T) => ({ a: T.optionWhere(q, "a", (k) => { const R = q.params[k]; return R.flat().every((v) => v >= 0 && v <= 10) && [0, 1].every((j) => R[0][j] + R[1][j] === 10); }) }),
  "t4-vary-probability-of-a-path/path-probability/equation": (q, T) => { const { R, s, pa } = q.params; let v = [0, 0]; v[s] = 1; for (const k of pa) { v = step(R, v).map((x, i) => (i === k ? x : 0)); } return { a: near(T, v[pa[1]], 1e-9) }; },
  "t4-vary-use-steady-state-vector/expected-time-in-a-state/equation": (q, T) => { T.require(T.sum(q.params.p) === 100, "sum"); return { a: (q.params.p[q.params.i] * q.params.N) / 100, b: T.option(q.parts[1].prompt.includes("can depend") ? "dep" : "same") }; },
  "t4-vary-expected-numbers-after-one-step/numbers-after-one-step/table": (q, T) => { const { a, b, x, y } = q.params; return { a: near(T, x + y - ((100 - a) * x + (100 - b) * y) / 100) }; },
  "t4-vary-estimate-from-observed-moves/matrix-from-counts-then-steps/table": (q, T) => { const n = q.params.n, c = [n[0][0] + n[1][0], n[0][1] + n[1][1]], R = n.map((r) => r.map((v, j) => v / c[j])); return { a: near(T, R[0][1]), b: near(T, step(R, step(R, [1, 0]))[0]) }; },
  "t4-vary-parameter-from-long-term/transition-probability-from-steady-state/words": (q, T) => {
    const { p, a, b, k, n } = q.params, lt = (g) => { let v = [1, 0]; const R = [[1 - p / 10, g], [p / 10, 1 - g]]; for (let i = 0; i < 400; i++) v = step(R, v); return v[0]; }, g = one(T, ints(1, 9, (j) => Math.abs(lt(j / 10) - a / b) < 1e-6), "q") / 10; let s = 1; for (let i = 0; i < k; i++) s *= 1 - g; return { a: near(T, g, 1e-9), b: near(T, n * (1 - lt(g)), 1e-6), c: near(T, s, 1e-9) };
  },
  "t4-vary-improve-one-transition/gain-from-a-changed-matrix/table": (q, T) => {
    const { T: R, e2, inc, cost } = q.params, S = R.map((r) => [...r]); S[0][2] = e2 / 100; S[2][2] = 1 - e2 / 100 - S[1][2]; for (const X of [R, S]) for (let j = 0; j < 3; j++) T.require(Math.abs(X[0][j] + X[1][j] + X[2][j] - 1) < 1e-9, "columns"); let p = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) p += R[i][0] * R[j][i] * R[0][j]; const a = steady3(R)[0], b = steady3(S)[0]; return { a: near(T, p), b: near(T, a), c: near(T, b), d: T.option(inc * (b - a) > cost ? "yes" : "no") };
  },
};
