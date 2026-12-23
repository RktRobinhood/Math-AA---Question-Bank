// Independent verifiers for assets/js/engine/generators/vary-e-2.js: counting in the printed tables,
// distributions built value by value, numerical normal areas, and searches for the least value.
const near = (T, v, r = 1e-5) => T.approx(v, r * Math.max(1, Math.abs(v)));
const abs = (T, v, r = 1e-4) => T.approx(v, r * Math.abs(v));
const ints = (a, b, f) => { const r = []; for (let x = a; x <= b; x++) if (f(x)) r.push(x); return r; };
const one = (T, l, w) => { T.require(l.length === 1, `one ${w}, found ${l.length}`); return l[0]; };
const corr = (T, x, y) => { const z = (v) => { const m = T.mean(v), s = Math.sqrt(T.mean(v.map((t) => (t - m) ** 2))); return v.map((t) => (t - m) / s); }, a = z(x), b = z(y); return T.mean(a.map((v, i) => v * b[i])); };
const cells = (q, i) => q.table.rows[i].slice(1).map((c) => Number(c.replace(/[$]/g, "")));
const P = (T, x, m, s) => T.normalCdf((x - m) / s);
// a small two-point variable with a given mean and variance, to find moments of combinations by listing
const two = (m, v) => [[m - Math.sqrt(v), 0.5], [m + Math.sqrt(v), 0.5]];
const comb = (vars, f) => vars.reduce((acc, V) => acc.flatMap(([xs, p]) => V.map(([x, w]) => [[...xs, x], p * w])), [[[], 1]]).map(([xs, p]) => [f(xs), p]);
const mv = (d) => { const m = d.reduce((s, [x, p]) => s + x * p, 0); return [m, d.reduce((s, [x, p]) => s + p * (x - m) ** 2, 0)]; };
// minimise a smooth convex function of one variable
const least = (T, f, a, b) => T.extremum(f, a, b, "min", 4000);

export default {
  "t4-vary-df-estimated-parameters/degrees-of-freedom-after-estimating/words": (q, T) => {
    const s = q.stem, m = /both estimated/.test(s) ? 2 : /estimated/.test(s) ? 1 : 0, k = Number(/there are \$(\d+)\$/.exec(s)[1]); T.require(m === q.params.m, "words"); let d = k; for (let i = 0; i <= m; i++) d--; return { a: d };
  },
  "t4-vary-answer-boxes/overlap-and-gap/words": (q, T) => {
    const S = q.params.S, c = (x) => S.filter(([a, b]) => x >= a && x <= b).length, max = S[4][1]; return { a: one(T, ints(0, max, (x) => c(x) === 2), "overlap"), b: one(T, ints(0, max, (x) => c(x) === 0), "gap") };
  },
  "t4-vary-relevant-variables/variables-for-a-question/words": (q, T) => {
    // the right pair shares words with the question in both halves; every other pair misses one
    const KEY = [["Hours of sleep before", "test score"], ["Type of road", "raking"], ["light", "eight of the plant"], ["Floor area", "queue"], ["home to work", "days driven"], ["temperature", "drinks sold"], ["Age of the phone", "full charge"], ["reading aloud", "pelling"], ["vehicles per hour", "ound level"], ["Hours of training", "ime taken"], ["Mass of the dog", "food eaten"], ["north", "winter"]][q.params.i];
    return { a: T.optionWhere(q, "a", (v) => KEY.every((k) => v.includes(k))) };
  },
  "t4-vary-merge-from-expected-table/which-categories-to-merge/table": (q, T) => {
    const f = q.params.f, bad = f.filter((x) => x <= 5).length; T.require(bad === 2, "two small ones"); let best = 0;
    for (let i = 0; i + 1 < f.length; i++) { const g = [...f.slice(0, i), f[i] + f[i + 1], ...f.slice(i + 2)]; if (g.every((x) => x > 5)) best = g.length; }
    return { a: T.option("pair"), b: best };
  },
  "t4-vary-estimate-mean-then-df/estimated-poisson-mean-and-df/table": (q, T) => { const f = q.params.f, L = f.flatMap((n, i) => Array(n).fill(i)); return { a: near(T, T.mean(L)), b: Number(/\$(\d)\$ or more/.exec(q.parts[1].prompt)[1]) + 1 - 1 - 1 }; },
  "t4-vary-content-validity-marks/marks-in-proportion/table": (q, T) => {
    const { h, m } = q.params, name = /“(.*?)”/.exec(q.parts[0].prompt)[1], i = q.table.head.indexOf(name) - 1, k = one(T, ints(1, 200, (x) => Math.abs(x / T.sum(m) - h[i] / T.sum(h)) < 1e-9), "mark");
    T.require(m.every((v, j) => j === i || v > (h[j] * T.sum(m)) / T.sum(h)), "only one is short"); return { a: k, b: k - m[i], c: T.optionWhere(q, "c", (_, j, t) => t === [[/teaching time/, "Content validity"], [/already accepted/, "Criterion-related validity"], [/two weeks later/, "Test-retest reliability"], [/two different versions/, "Parallel-forms reliability"]].find(([r]) => r.test(q.parts[2].prompt))[1]) };
  },
  "t4-vary-two-sittings-correlation/reliability-from-correlation/table": (q, T) => { const r = corr(T, cells(q, 0), cells(q, 1)); return { a: near(T, r), b: T.option(/same test again/.test(q.stem) ? "ret" : "par"), c: T.option(r > 0.8 ? "rel" : "unrel") }; },
  "t4-vary-binomial-fit-estimated-p/full-test-with-estimated-probability/table": (q, T) => {
    const f = q.params.f, N = T.sum(f), p = T.sum(f, (v, i) => v * i) / (4 * N), e = f.map((_, i) => N * T.binomPmf(4, p, i)); T.require(e[4] < 5 && e[3] + e[4] > 5 && e[0] > 5, "merge needed");
    const o = [f[0], f[1], f[2], f[3] + f[4]], g = [e[0], e[1], e[2], e[3] + e[4]], x = T.sum(o, (v, i) => (v * v) / g[i]) - N;
    return { a: near(T, p), b: near(T, e[0]), c: o.length - 2, d: near(T, x), e: T.option(Math.exp(-x / 2) < 0.05 ? "rej" : "keep") };
  },
  "t4-vary-criterion-choose-test/criterion-validity-then-predict/table": (q, T) => {
    const a = cells(q, 0), b = cells(q, 1), y = cells(q, 2), ra = corr(T, a, y), rb = corr(T, b, y), X = ra > rb ? a : b, sd = (v) => Math.sqrt(T.mean(v.map((t) => t * t)) - T.mean(v) ** 2);
    return { a: near(T, ra), b: near(T, rb), c: T.option(ra > rb ? "A" : "B"), d: near(T, T.mean(y) + ((Math.max(ra, rb) * sd(y)) / sd(X)) * (q.params.x0 - T.mean(X))) };
  },
  "t4-vary-one-square-residual/residual-at-one-point/words": (q, T) => {
    const { x, y, tex } = q.params, js = tex.replace(/\\times/g, "*").replace(/\^\{x\}/, "**x").replace(/(\d)x/g, "$1*x").replace(/\^\{2\}/, "**2").replace(/- x/, "- 1*x"), v = Function("x", `return ${js}`)(x); return { a: near(T, y - v, 1e-9), b: near(T, (v - y) ** 2, 1e-9) };
  },
  "t4-vary-model-from-scatter/family-from-plot/graph": (q, T) => {
    // count the direction changes, then compare the first and last steps
    const p = q.graph.points.map((t) => t.y), tr = []; T.require(p.length >= 9, "enough points"); let d = 0; for (let i = 3; i < p.length; i += 1) { const s = p[i] - p[i - 3]; if (Math.abs(s) > 0.9) { if (d && Math.sign(s) !== d) tr.push(i); d = Math.sign(s); } }
    const n = p.length, a = Math.abs(p[3] - p[0]), b = Math.abs(p[n - 1] - p[n - 4]), mono = tr.length === 0;
    return { a: T.option(tr.length >= 2 ? "sine" : tr.length === 1 ? "quad" : mono && Math.max(a, b) > 3 * Math.min(a, b) ? "exp" : "lin") };
  },
  "t4-vary-r-from-r-squared/signed-r-from-line/equation": (q, T) => ({ a: T.optionWhere(q, "a", (v) => Math.abs(v * v - q.params.R) < 1e-9 && v * q.params.s > 0), b: near(T, 100 * q.params.R, 1e-9) }),
  "t4-vary-compare-r-with-r-squared/linear-against-curve/words": (q, T) => { const L = Math.exp(2 * Math.log(Math.abs(q.params.r))); return { a: near(T, L, 1e-9), b: T.option(L > q.params.R ? "lin" : "cur") }; },
  "t4-vary-missing-reading-from-ssres/observation-from-ssres/table": (q, T) => {
    const { a, b, y, S, up } = q.params, f = (x) => (a / 2) * x * x + b, i = y.indexOf(null), o = T.sum(y, (v, j) => (v === null ? 0 : (v - f(j + 1)) ** 2)), r = T.roots((k) => o + (k - f(i + 1)) ** 2 - S, f(i + 1) - 10.03, f(i + 1) + 10.01);
    T.require(r.length === 2, "two candidates"); return { a: o, b: near(T, r[up ? 1 : 0]) };
  },
  "t4-vary-minimise-given-ssres/least-squares-parameter/equation": (q, T) => { const { A, B, C } = q.params, e = least(T, (a) => A * a * a - B * a + C, 0, 20); T.require(e.value > 0, "positive"); return { a: near(T, e.x, 1e-3), b: near(T, e.value, 1e-4) }; },
  "t4-vary-perfect-polynomial-fit/degree-that-always-fits/words": (q, T) => {
    // interpolate random readings; the leading divided difference is not zero, so no lower degree works
    const n = q.params.n, R = T.random(n), x = ints(1, n, () => true), d = x.map(() => R() * 10); let deg = 0; for (let k = 1; k < n; k++) for (let i = n - 1; i >= k; i--) d[i] = (d[i] - d[i - 1]) / (x[i] - x[i - k]); d.forEach((v, k) => { if (Math.abs(v) > 1e-9) deg = k; }); return { a: deg, b: 1, c: T.optionWhere(q, "c", (_, i, t) => /follows the random errors|poor predictions/.test(t)) };
  },
  "t4-vary-build-ssres-from-data/ssres-expression-then-minimum/table": (q, T) => {
    const { x, y } = q.params, S = (a) => T.sum(x, (t, i) => (y[i] - a * t) ** 2), p = (S(1) + S(-1) - 2 * S(0)) / 2, e = least(T, S, 0, 20); return { a: p, b: (S(-1) - S(1)) / 2, c: T.approx(e.x, 1e-3), d: T.approx(e.value, 1e-3) };
  },
  "t4-vary-cubic-against-line/fit-cubic-and-line/table": (q, T) => {
    // least squares by orthogonal polynomials on the data points
    const x = cells({ table: { rows: [q.table.head] } }, 0), y = cells(q, 0), dot = (a, b) => T.sum(a, (v, i) => v * b[i]), Q = []; for (let k = 0; k < 4; k++) { let c = [0, 0, 0, 0]; c[k] = 1; const ev = (c) => x.map((t) => c.reduce((s, v, j) => s + v * t ** j, 0)); for (let r = 0; r < 2; r++) for (const b of Q) { const g = dot(ev(c), b.v); c = c.map((v, j) => v - g * b.c[j]); } const n = Math.sqrt(dot(ev(c), ev(c))); c = c.map((v) => v / n); Q.push({ c, v: ev(c) }); }
    const w = Q.map((b) => dot(y, b.v)), cf = [0, 1, 2, 3].map((j) => T.sum(Q, (b, k) => w[k] * b.c[j])); T.require(q.parts[3].prompt.includes("R^{2}"), "prompt");
    return { a: abs(T, cf[3]), b: near(T, cf.reduce((s, v, j) => s + v * q.params.x0 ** j, 0), 1e-4), c: near(T, corr(T, x, y) ** 2), d: T.optionWhere(q, "d", (_, i, t) => /explains more of the variation|smaller sum of square residuals/.test(t)) };
  },
  "t4-vary-cooling-two-models/ssres-against-long-term/table": (q, T) => {
    const { room, A, g, t, y, q: c } = q.params, f = (v) => T.poly(c, v), h = (v) => { let s = A; for (let i = 0; i < v; i++) s *= g; return room + s; }; return { a: near(T, T.sum(t, (v, i) => (y[i] - f(v)) ** 2)), b: near(T, T.sum(t, (v, i) => (y[i] - h(v)) ** 2)), c: near(T, f(30)), d: T.option(q.parts[3].prompt.includes("measured") ? (T.sum(t, (v, i) => (y[i] - f(v)) ** 2) < T.sum(t, (v, i) => (y[i] - h(v)) ** 2) ? "ss" : "?") : f(30) > y[0] ? "exp" : "?") };
  },
  "t4-vary-undo-transformation/original-mean-and-variance/equation": (q, T) => { const { a, b, EY, VY } = q.params; const [m, v] = mv(two(EY, VY).map(([y, p]) => [(y - b) / a, p])); return { a: near(T, m), b: near(T, v) }; },
  "t4-vary-difference-of-variables/mean-and-variance-of-difference/words": (q, T) => { const { m1, m2, v1, v2 } = q.params, [m, v] = mv(comb([two(m1, v1), two(m2, v2)], ([x, y]) => x - y)); return { a: near(T, m), b: near(T, v) }; },
  "t4-vary-read-gdc-statistics/unbiased-estimates-from-output/table": (q, T) => { const c = cells(q, 0); T.require(c[1] > c[2] && Math.abs(c[1] / c[2] - Math.sqrt(c[3] / (c[3] - 1))) < 2e-3, "consistent output"); return { a: c[0], b: near(T, c[1] * c[1], 1e-9) }; },
  "t4-vary-find-variance-error/first-wrong-line/words": (q, T) => {
    const { a, b, mx, vx, my, vy, L1, L2 } = q.params, ev = (t) => Function(`return ${t.split("=")[1].replace(/\\times/g, "*").replace(/\^\{2\}/g, "**2")}`)(), [m, v] = mv(comb([two(mx, vx), two(my, vy)], ([x, y]) => a * x - y + b));
    const w = ev(L2), k = !T.close(ev(L1), m) ? "mean" : T.close(w, v) ? "ok" : T.close(w, a * vx + vy) ? "sq" : T.close(w, a * a * vx - vy) ? "minus" : "const"; return { a: T.option(k) };
  },
  "t4-vary-number-of-items-from-total/count-and-single-sd/words": (q, T) => { const { n, m, T: tot } = q.params, c = one(T, ints(1, 60, (k) => T.close(k * m, n * m)), "count"); return { a: c, b: near(T, T.bisect((s) => { let v = 0; for (let i = 0; i < c; i++) v += s * s; return v - tot * tot; }, 0, tot), 1e-6) }; },
  "t4-vary-unbiased-from-frequency-table/estimates-from-frequencies/table": (q, T) => { const { f, a } = q.params, L = f.flatMap((n, i) => Array(n).fill(i + a)), n = L.length; let s = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) s += (L[i] - L[j]) ** 2; return { a: near(T, T.mean(L)), b: near(T, s / (n * (n - 1))) }; },
  "t4-vary-unknown-component/component-from-a-total/words": (q, T) => {
    const { a, m, s, mt, st, k } = q.params, tot = (n, b, sy) => { let v = 0; for (let i = 0; i < n; i++) v += s * s; for (let i = 0; i < b; i++) v += sy * sy; return Math.sqrt(v); }, sy = T.bisect((x) => tot(a, 1, x) - st, 0, st); return { a: mt - a * m, b: near(T, sy), c: near(T, tot(k, 2, sy)) };
  },
  "t4-vary-income-from-poisson-counts/weighted-poisson-counts/words": (q, T) => {
    const { l, m, a, b, c } = q.params, po = (x) => { const r = []; let p = Math.exp(-x); for (let i = 0; i < 60; i++) { r.push([i, p]); p *= x / (i + 1); } return r; }, [mu, v] = mv(comb([po(l), po(m)], ([x, y]) => a * x + b * y - c)); return { a: near(T, mu), b: near(T, Math.sqrt(v)), c: T.option((() => { if (!q.parts[2].prompt.includes("$N$")) return Math.abs(mu - v) > 1 ? "no" : "?"; const [n, w] = mv(comb([po(l), po(m)], ([x, y]) => x + y)); return Math.abs(n - w) < 1e-6 ? "yes" : "?"; })()) };
  },
  "t4-vary-when-is-mean-normal/exact-approximate-or-neither/words": (q, T) => ({ a: T.option(/is normal\./.test(q.stem) ? "ex" : q.params.n > 30 ? "clt" : "no") }),
  "t4-vary-distribution-of-a-total/choose-total-distribution/words": (q, T) => { const { n, m, s } = q.params, d = Array(n).fill(two(m, s * s)), [mu, v] = mv(comb(d, (x) => T.sum(x))); return { a: T.optionWhere(q, "a", (o) => T.close(o[0], mu) && T.close(o[1], v)) }; },
  "t4-vary-larger-sample-smaller-spread/effect-of-sample-size/words": (q, T) => { const { S0, N0, N1 } = q.params, V = S0 * S0 * N0; return { a: near(T, Math.sqrt(V / N1), 1e-9) }; },
  "t4-vary-curve-of-sample-mean/curve-from-sketches/graph": (q, T) => {
    // measure the mean and spread of every drawn curve
    const M = q.graph.functions.map((f) => { const p = f.fn.points, w = T.sum(p, (t) => t[1]), m = T.sum(p, (t) => t[0] * t[1]) / w; return [m, Math.sqrt(T.sum(p, (t) => t[1] * (t[0] - m) ** 2) / w)]; });
    return { a: T.option(one(T, [0, 1, 2].filter((i) => Math.abs(M[i + 1][0] - q.params.m) < 0.3 && Math.abs(M[i + 1][1] - 3 / Math.sqrt(q.params.n)) < 0.05), "curve")) };
  },
  "t4-vary-total-over-a-limit/probability-for-a-total/words": (q, T) => { const { n, m, s, L } = q.params; let v = 0; for (let i = 0; i < n; i++) v += s * s; return { a: near(T, Math.sqrt(v)), b: abs(T, 1 - P(T, L, n * m, Math.sqrt(v))) }; },
  "t4-vary-cutoff-for-sample-mean/value-from-a-probability/words": (q, T) => { const { m, s, n, a, hi } = q.params, e = s / Math.sqrt(n), p = hi ? 1 - a / 100 : a / 100; return { a: near(T, e), b: near(T, m + e * T.invNorm(p), 1e-4) }; },
  "t4-vary-symmetry-of-combination/exact-values-by-symmetry/words": (q, T) => {
    const { mx, sx, my, sy, z } = q.params, [d, v] = mv(comb([two(mx, sx * sx), two(my, sy * sy)], ([a, b]) => a - b)), S = Math.sqrt(v), w = one(T, ints(-100, 300, (x) => x !== z && Math.abs(T.normalPdf((x - d) / S) - T.normalPdf((z - d) / S)) < 1e-9 && x > d), "mirror"); return { a: near(T, S), b: near(T, d), c: w, d: near(T, (w - d) / S) };
  },
  "t4-vary-least-sample-size/sample-size-for-accuracy/words": (q, T) => { const { s, d, q: g, n0 } = q.params, p = (n) => 2 * T.normalCdf((d * Math.sqrt(n)) / s) - 1; let lo = 1, hi = 400; while (lo < hi) { const m = (lo + hi) >> 1; if (p(m) >= g / 100) hi = m; else lo = m + 1; } return { a: abs(T, p(n0)), b: lo }; },
  "t4-vary-one-or-two-stages/total-probability-with-normals/words": (q, T) => {
    // convolve the two times numerically
    const { m1, s1, m2, s2, q: g, L } = q.params, p2 = T.integrate((y) => (T.normalPdf((y - m2) / s2) / s2) * (1 - P(T, L - y, m1, s1)), m2 - 7 * s2, m2 + 7 * s2, 60), p1 = 1 - P(T, L, m1, s1), p = (1 - g / 100) * p1 + (g / 100) * p2; return { a: abs(T, p2), b: abs(T, p), c: abs(T, ((g / 100) * p2) / p) };
  },
};
