// Independent verifiers for assets/js/engine/generators/chal-b-3.js: normal areas are integrals of the
// density, binomial probabilities come from adding one trial at a time, and constants are found by search.
const sum = (a) => a.reduce((s, x) => s + x, 0);
const area = (T, a, b, mu, s) => { const A = Math.max(a, mu - 9 * s), B = Math.min(b, mu + 9 * s); return A >= B ? 0 : T.integrate((x) => Math.exp(-(((x - mu) / s) ** 2) / 2) / (s * Math.sqrt(2 * Math.PI)), A, B, 600); };
const below = (T, x, mu, s) => area(T, -Infinity, x, mu, s), above = (T, x, mu, s) => area(T, x, Infinity, mu, s);
// distribution of the number of successes, one trial after another
const trials = (n, p) => { let d = [1]; for (let i = 0; i < n; i++) { const e = Array(d.length + 1).fill(0); d.forEach((v, k) => { e[k] += v * (1 - p); e[k + 1] += v * p; }); d = e; } return d; };
const fit = (X, Y) => { // least squares by solving for the gradient where the sum of squares is stationary
  const mx = sum(X) / X.length, my = sum(Y) / Y.length, S = (m) => sum(X.map((x, i) => (Y[i] - my - m * (x - mx)) ** 2)), h = 1, m = (S(-h) - S(h)) / (2 * (S(h) + S(-h) - 2 * S(0))) * h; return [m, my - m * mx]; };

export default {
  "t4-chal-filling-machine/set-the-mean-then-compare-machines/words": (q, T) => {
    const { label, s1, s2, r, k, n, ex, K } = q.params, set = (s) => T.bisect((m) => below(T, label, m, s) - r / 100, label - s, label + 6 * s, 45), m1 = set(s1), m2 = set(s2);
    return { a: T.approx(m1, 1e-5), b: T.approx(above(T, label + ex, m1, s1), 1e-6), c: T.approx(sum(trials(n, below(T, label, m1, s1)).slice(k + 1)), 1e-6), d: T.approx((K * m1 - K * m2) / 1000, 1e-3) };
  },
  "t4-chal-mountain-sensors/lifetimes-from-two-percentages/words": (q, T) => {
    const { a, b, pa, pb, c, d, n, k } = q.params, mean = (s) => T.bisect((m) => above(T, a, m, s) - pa / 100, a - 4 * s, a + 4 * s, 40), s = T.bisect((s) => above(T, b, mean(s), s) - pb / 100, 5, 400, 36), mu = mean(s), w = above(T, c, mu, s);
    T.require(mu - 3 * s > 0, "lifetimes are positive");
    return { a: T.approx(s, 1e-3), b: T.approx(above(T, d, mu, s) / w, 1e-4), c: T.approx(sum(trials(n, w).slice(k)), 1e-4), d: T.approx(T.bisect((t) => above(T, t, mu, s) ** n - 0.95, mu - 6 * s, mu, 40), 1e-2) };
  },
  "t4-chal-two-routes/compare-and-combine-box-plots/table": (q, T) => {
    // build one list of journeys for each route that has the given quarters
    const { A, B, nA, nB, c, d, days, goal } = q.params, list = (F, n) => { const out = []; for (let k = 0; k < 4; k++) for (let i = 0; i < n / 4; i++) out.push(F[k] + ((F[k + 1] - F[k]) * (i + 0.5)) / (n / 4)); return out; }, a = list(A, nA), b = list(B, nB), over = (l, v) => l.filter((x) => x > v).length;
    T.require([A, B].every((F) => F.every((v, i) => !i || v > F[i - 1])), "five numbers in order"); T.require(over(a, d) === 0 && T.median(b) < T.median(a), "the routes are good for different reasons");
    let ok = 0; const all = 4 ** days; for (let i = 0; i < all; i++) { let j = i, late = false; for (let t = 0; t < days; t++) { if (j % 4 === 0) late = true; j = Math.floor(j / 4); } if (late) ok++; } // four equally likely quarters each day
    T.require(over(b, d) * 4 === nB, "a quarter is later than the limit"); const Q = T.quartiles(b); T.require(Q[0] < B[1] + 0.6 * (B[2] - B[1]) && Q[1] > B[3] - 0.6 * (B[3] - B[2]), "quartiles");
    return { a: B[3] + 3 * ((B[3] - B[1]) / 2), b: over(a, c) + over(b, c), c: over(a, c) / (over(a, c) + over(b, c)), d: ok / all, e: T.option(goal) };
  },
  "t4-chal-waiting-room/estimates-from-cumulative-graph/graph": (q, T) => {
    const { n, i, a, b } = q.params, N = (t) => T.evalGraph(q.graph.functions[0].fn, t), at = (h) => T.bisect((t) => N(t) - h, 0, 60);
    let m = 0; for (let k = 0; k < 6; k++) m += (N(10 * k + 10 - 1e-9) - N(10 * k)) * (10 * k + 5); T.require(Math.abs(N(60) - n) < 1e-6 && N(0) === 0, "graph starts at zero and ends at the total");
    const less = Math.round(N(10 * i));
    let none = 0, all = 0; for (let x = 0; x < n; x++) for (let y = 0; y < x; y++) { all++; if (x < less && y < less) none++; }
    return { a: T.approx(at(n / 2), 0.01), b: T.approx(m / n, 1e-5), c: T.approx(1 - none / all, 1e-7), d: T.approx(a * at(0.9 * n) + b, 0.01) };
  },
  "t4-chal-rescaled-marks/linear-change-of-marks/words": (q, T) => {
    const { m, s, M, S, x, q1, q3, n1, n2, X } = q.params, f = (v) => M + ((v - m) / s) * S; // same number of standard deviations from the mean
    const Q1 = f(q1), Q3 = f(q3); return { a: T.approx(f(x), 1e-8), b: T.approx(T.bisect((v) => f(v) - v, -500, 700), 1e-6), c: T.approx(Q1 - 1.5 * (Q3 - Q1), 1e-8), d: T.approx(T.bisect((v) => (n1 * M + n2 * f(v)) / (n1 + n2) - X, -200, 300), 1e-6) };
  },
  "t4-chal-footprints/two-lines-from-data/table": (q, T) => {
    const { xs, ys: typed, avg, x0, y0 } = q.params, r = (X, Y) => Math.sqrt(Math.max(0, fit(X, Y)[0] * fit(Y, X)[0])), cut = (l, i) => l.filter((_, j) => j !== i);
    // the wrong height is the one without which the others fit best; try values until the mean is right
    const rs = xs.map((_, i) => r(cut(xs, i), cut(typed, i))), i = rs.indexOf(Math.max(...rs)); T.require(rs.every((v, j) => j === i || v < rs[i] - 0.03), "it is clear which height is wrong");
    let right = 0; for (let v = 100; v < 250; v++) if (Math.abs((sum(cut(typed, i)) + v) / 8 - avg) < 1e-9) right = v; const ys = typed.map((y, j) => (j === i ? right : y)), [m, k] = fit(xs, ys), [c, d] = fit(ys, xs);
    // carry out the change that the last part describes and compare
    const ninth = /ninth adult/.test(q.parts[3].prompt), X2 = ninth ? xs.concat(sum(xs) / 8) : xs.map((x) => 10 * x), Y2 = ninth ? ys.concat(sum(ys) / 8) : ys, eq = (a, b) => Math.abs(a - b) < 1e-7 * (1 + Math.abs(b));
    const sameR = eq(r(X2, Y2), r(xs, ys)), l1 = fit(X2, Y2), l2 = fit(Y2, X2), sameL = eq(l1[0], m) && eq(l1[1], k) && eq(l2[0], c) && eq(l2[1], d); T.require(Math.min(...xs) < x0 && x0 < Math.max(...xs) && Math.min(...ys) < y0 && y0 < Math.max(...ys), "estimates inside the data");
    return { a: right, b: T.approx(m * x0 + k, 1e-6), c: T.approx(c * y0 + d, 1e-6), d: T.option(sameR ? (sameL ? "same" : "unit") : sameL ? "lines" : "all") };
  },
  "t4-chal-beehive-records/lost-value-from-two-lines/words": (q, T) => {
    const { a, b, c, d, n, rest, y0 } = q.params, x = T.bisect((x) => c * (a * x + b) + d - x, -500, 500), y = T.bisect((y) => a * (c * y + d) + b - y, -900, 900); T.require(a * c > 0 && a * c < 1, "possible pair of lines");
    const line = (F) => a * ((F - 32) / 1.8) + b; let lost = -1; for (let v = 0; v < 300; v++) if (Math.abs((rest + v) / n - y) < 1e-6) lost = v; T.require(lost > 0, "a positive whole number of bees");
    return { a: T.approx(x, 1e-7), b: lost, c: T.bisect((x) => (x - d) / c - y0, -500, 500), d: T.approx(line(61) - line(60), 1e-8) };
  },
  "t4-chal-how-many-cakes/best-number-to-make/table": (q, T) => {
    // a hundred typical days, customer by customer
    const { D, pr, p, c, n } = q.params, miss = 100 - sum(pr.filter((x) => x !== null).map((x) => Math.round(100 * x))), days = []; pr.forEach((x, i) => { for (let j = 0; j < (x === null ? miss : Math.round(100 * x)); j++) days.push(D[i]); });
    const profit = (m, price) => { let e = 0; for (const d of days) { let left = m; for (let k = 0; k < d && left; k++) { left--; e += price; } e -= c * m; } return e / 100; }; T.require(days.length === 100 && miss > 0, "probabilities");
    const E = D.map((m) => profit(m, p)), top = Math.max(...E); T.require(E.filter((e) => top - e < 0.05).length === 1, "one best number");
    return { a: T.mean(days), b: T.approx(profit(n, p), 1e-7), c: D[E.indexOf(top)], d: T.approx(T.bisect((x) => profit(D[3], x) - profit(D[2], x), 0, 5000), 1e-5) };
  },
  "t4-chal-overbooked-boat/expected-cost-of-overbooking/words": (q, T) => {
    const { S, p, t, c } = q.params, income = (n, c) => n * t - sum(trials(n, p).map((v, k) => v * c * Math.max(0, k - S))), d = trials(S + 2, p);
    return { a: T.approx(sum(d.slice(0, S + 1)), 1e-9), b: T.approx(sum(d.map((v, k) => v * Math.max(0, k - S))), 1e-9), c: T.approx(income(S + 2, c) - income(S, c), 1e-6), d: T.approx(T.bisect((c) => income(S + 2, c) - income(S + 1, c), 0, 1e5), 1e-4) };
  },
  "t4-chal-most-likely-value/ratio-of-binomial-probabilities/equation": (q, T) => {
    const { mu, va, k } = q.params, hits = []; for (let n = 1; n <= 200; n++) { const d = n < 70 ? trials(n, Math.min(1, mu / n)) : null; if (d && mu <= n && Math.abs(sum(d.map((v, i) => v * (i - mu) ** 2)) - va) < 1e-6) hits.push(n); }
    T.require(hits.length === 1, "one value of n"); const n = hits[0], d = trials(n, mu / n), top = Math.max(...d); T.require(d.filter((v) => top - v < 1e-9).length === 1, "one most likely value");
    // the ratio at whole numbers r fixes a quotient of two straight lines: gamma-free check through logarithms of factorials
    const lg = (x) => { let s = 0; while (x < 12) { s -= Math.log(x); x += 1; } return s + (x - 0.5) * Math.log(x) - x + 0.5 * Math.log(2 * Math.PI) + 1 / (12 * x) - 1 / (360 * x ** 3) + 1 / (1260 * x ** 5); }, P = (r) => Math.exp(lg(n + 1) - lg(r + 1) - lg(n - r + 1) + r * Math.log(mu / n) + (n - r) * Math.log(1 - mu / n));
    return { a: n, b: ({ r }) => P(r + 1) / P(r), c: d.indexOf(top), d: T.approx(T.bisect((s) => { const e = trials(n, s); return e[k + 1] - e[k]; }, 1e-4, 1 - 1e-4), 1e-7) };
  },
  "t4-chal-three-events/independent-and-exclusive-events/equation": (q, T) => {
    // a square of equally likely cells: the column decides A and C, the row decides B
    const { d, u, w } = q.params, cells = (x) => { const g = []; for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) g.push({ A: i < x, C: i >= x && i < x + w, B: j < x + d }); return g; }, hits = []; for (let x = 0; x <= 10 - d; x++) if (cells(x).filter((s) => s.A || s.B).length === u) hits.push(x);
    T.require(hits.length === 1 && hits[0] + w <= 10, "one possible x"); const g = cells(hits[0]), U = g.filter((s) => s.A || s.B); T.require(g.filter((s) => s.C).length === 10 * w, "size of C");
    return { a: ({ x }) => 1 - (1 - x) * (1 - x - d / 10), b: hits[0] / 10, c: U.filter((s) => s.A).length / U.length, d: g.filter((s) => !s.A && !s.B && !s.C).length / 100 };
  },
  "t4-chal-plant-virus-test/how-much-to-trust-a-test/words": (q, T) => {
    // follow a million plants
    const { p, s, f, r } = q.params, field = (x, tests) => { const ill = 1e6 * x, well = 1e6 - ill; return [ill * s ** tests, well * f ** tests]; }, share = (x, t) => { const [a, b] = field(x, t); return a / (a + b); }, one = field(p, 1);
    return { a: T.approx((one[0] + one[1]) / 1e6, 1e-9), b: T.approx(share(p, 1), 1e-9), c: ({ x }) => share(x, 1), d: T.approx(T.bisect((x) => share(x, 1) - r, 1e-5, 1), 1e-7), e: T.approx(share(p, 2), 1e-9) };
  },
  "t4-chal-apple-sizes/income-from-normal-classes/words": (q, T) => {
    const { mu, s, lo, hi, v, a, b, c, mid, r } = q.params, pay = 10 * (a * below(T, lo, mu, s) + b * area(T, lo, hi, mu, s) + c * above(T, hi, mu, s)), half = T.bisect((h) => area(T, mu - h, mu + h, mu, s) - mid / 100, 0, 6 * s, 45);
    return { a: T.approx(pay, 1e-4), b: T.approx(above(T, v, mu, s) / above(T, hi, mu, s), 1e-6), c: T.approx(mu - half, 1e-4), d: T.approx(T.bisect((m) => below(T, lo, m, s) - r / 100, lo, lo + 6 * s, 45), 1e-4) };
  },
  "t4-chal-distribution-with-k/greatest-mean-with-parameter/table": (q, T) => {
    const { c, u, w, E0 } = q.params, X = [0, 1, w, u], P = (k) => [1 - 2 * k, c * k * k, k, k - c * k * k], E = (k) => sum(P(k).map((p, i) => p * X[i])), ok = (k) => P(k).every((p) => p >= -1e-12);
    let top = 0; for (let i = 1; i <= 60000; i++) if (ok(i / 60000)) top = i / 60000; T.require(X.every((x, i) => !i || x > X[i - 1]), "values in order");
    const z = T.roots((k) => E(k) - E0, 0.0001, top, 2003); T.require(z.length === 1, "one possible k"); const p = P(z[0]);
    return { a: T.approx(top, 2e-5), b: ({ k }) => E(k), c: T.approx(T.extremum(E, 0, top, "max", 2000).value, 1e-7), d: T.approx(p[3] / (p[1] + p[2] + p[3]), 1e-6) };
  },
};
