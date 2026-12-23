// Independent verifiers for assets/js/engine/generators/vary-b-1.js: rules are carried out step by step,
// outcomes are listed and counted, and regression lines are refitted by least squares.
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what) => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const eq = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;
const fit = (xs, ys) => { const n = xs.length, X = xs.reduce((s, x) => s + x, 0), Y = ys.reduce((s, y) => s + y, 0); let xy = 0, xx = 0; xs.forEach((x, i) => { xy += x * ys[i]; xx += x * x; }); const a = (n * xy - X * Y) / (n * xx - X * X); return [a, (Y - a * X) / n]; };
const prop = { mult: (x, k) => x % k === 0, fact: (x, k) => k % x === 0, prime: (x) => whole(1, x, (d) => x % d === 0).length === 2, square: (x) => whole(1, x, (d) => d * d === x).length === 1, more: (x, k) => x > k };
// one entry per item, so that totals and conditional probabilities are counted
const crowd = (t) => t.flatMap((n, i) => Array(n).fill(i));

export default {
  "t4-vary-population-or-sample/name-population/words": (q, T) => {
    const { N, n, k } = q.params; T.require(k < n && n < N, "a part of a sample of a population");
    return { a: T.option(Math.max(N, n, k)), b: only(T, whole(1, 100, (p) => eq((p / 100) * N, n)), "percentage") };
  },
  "t4-vary-one-stratum/one-group-share/words": (q, T) => { const { N, G, n } = q.params; return { a: only(T, whole(1, n - 1, (s) => s * (N - G) === (n - s) * G), "allocation") }; },
  "t4-vary-random-digits/follow-random-numbers/words": (q) => {
    const { N, list } = q.params, on = new Set(whole(1, N, () => true)), got = [];
    for (const x of list) if (got.length < 5 && on.delete(x)) got.push(x);
    return { a: got[2], b: got[4] };
  },
  "t4-vary-scale-up-sample/estimate-population-count/words": (q, T) => {
    const { N, n, k } = q.params; T.require(N % n === 0 || Number.isInteger((N * k) / n), "whole estimate");
    return { a: only(T, whole(0, N, (x) => x * n === k * N), "estimate"), b: T.optionWhere(q, "b", ([size, random]) => random === 1 && size > n) };
  },
  "t4-vary-histogram-read/count-from-bars/graph": (q, T) => {
    const { lo, w, cut } = q.params, bars = q.graph.regions; let all = 0, above = 0;
    for (const b of bars) { const h = T.evalGraph(b.fn, b.x[0]); T.require(eq(b.x[1] - b.x[0], w), "equal widths"); all += h; if (b.x[0] >= cut) above += h; }
    T.require(eq(bars[0].x[0], lo), "first bar"); return { a: all, b: above };
  },
  "t4-vary-cumulative-error/correct-one-entry/table": (q, T) => {
    const { f, shown } = q.params, wrong = []; let run = 0;
    f.forEach((x, i) => { run += x; if (run !== shown[i]) wrong.push(run); });
    return { a: only(T, wrong, "wrong entry") };
  },
  "t4-vary-quarters-of-data/count-between-quartiles/table": (q, T) => {
    // build a data set with this summary and count
    const { v, n, a, b } = q.params, data = [];
    for (let j = 0; j < 4; j++) for (let i = 0; i < n / 4; i++) data.push(j === 0 && i === 0 ? v[0] : j === 3 && i === n / 4 - 1 ? v[4] : v[j] + ((v[j + 1] - v[j]) * (i + 1)) / (n / 4 + 1));
    T.require(v.every((x, i) => !i || x > v[i - 1]), "increasing summary");
    return { a: data.filter((x) => x >= v[a] && x <= v[b]).length };
  },
  "t4-vary-compare-two-samples/median-and-iqr-conclusion/table": (q, T) => {
    const { a, b } = q.params, S = (x) => { const [l, u] = T.quartiles(x); return { m: T.median(x), i: u - l }; }, s = S(a), t = S(b);
    return { a: Math.abs(s.m - t.m), b: s.i, c: t.i, d: T.optionWhere(q, "d", ([m, i]) => m === s.m < t.m && i === s.i < t.i) };
  },
  "t4-vary-missing-value/value-from-mean/words": (q, T) => {
    const { d, m } = q.params, x = only(T, whole(-100, 300, (x) => eq(T.mean([...d, x]), m)), "value");
    return { a: d.reduce((s, y) => s + y, x), b: x };
  },
  "t4-vary-spread-by-eye/compare-standard-deviations/words": (q, T) => {
    const v = q.parts[0].answer.values, sd = (s) => Math.sqrt(T.mean(s.map((x) => (x - T.mean(s)) ** 2))), all = v.map(sd).sort((a, b) => a - b), t = q.params.big ? all[3] : all[0];
    T.require(all.every((x, i) => !i || x > 1.3 * all[i - 1]), "spreads clearly different");
    const ms = v.map((s) => T.mean(s)), m = ms[v.findIndex((s) => sd(s) === t)]; T.require(q.params.big ? m < Math.max(...ms) : m > Math.min(...ms), "comparing means does not give the answer");
    return { a: T.optionWhere(q, "a", (s) => sd(s) === t) };
  },
  "t4-vary-unknown-frequency/frequency-from-mean/table": (q, T) => {
    const { xs, f, m } = q.params, data = (k) => xs.flatMap((x, i) => Array(f[i] === null ? k : f[i]).fill(x)), k = only(T, whole(1, 200, (k) => eq(T.mean(data(k)), m)), "frequency");
    return { a: k, b: T.median(data(k)) };
  },
  "t4-vary-two-unknown-values/ends-from-range-and-mean/words": (q, T) => {
    const { d, R, m, k, c } = q.params, a = only(T, whole(-100, d[0], (a) => a + R >= d[3] && eq(T.mean([a, ...d, a + R]), m)), "a"), y = [a, ...d, a + R].map((x) => k * x + c);
    return { a: 2 * a + R, b: a, c: a + R, d: Math.max(...y) - Math.min(...y) };
  },
  "t4-vary-match-r/choose-r/graph": (q, T) => {
    const xs = q.graph.points.map((p) => p.x), ys = q.graph.points.map((p) => p.y), g = fit(xs, ys)[0], r = Math.sign(g) * Math.sqrt(g * fit(ys, xs)[0]);
    T.require(q.parts[0].answer.values.filter((v) => Math.abs(v - r) < 0.25).length === 1, "options far apart");
    return { a: T.optionWhere(q, "a", (v) => Math.abs(v - r) < 0.0051) };
  },
  "t4-vary-describe-r/describe-in-words/words": (q, T) => {
    const { r } = q.params; T.require(Math.abs(r) > 0.85 || Math.abs(r) < 0.4, "clearly strong or weak");
    return { a: T.optionWhere(q, "a", ([strong, s]) => strong === r * r > 0.7 && s * r > 0) };
  },
  "t4-vary-impossible-r/reject-a-value/words": (q, T) => ({ a: T.optionWhere(q, "a", (v) => v * v > 1) }),
  "t4-vary-inside-the-data/most-reliable-estimate/words": (q, T) => ({ a: T.optionWhere(q, "a", (v) => v > q.params.lo && v < q.params.hi) }),
  "t4-vary-missing-data-value/value-from-regression-line/table": (q, T) => {
    const { a, b, xs, ys } = q.params, k = only(T, whole(-300, 600, (k) => { const [s, c] = fit(xs, ys.map((y) => (y === null ? k : y))); return eq(s, a, 1e-7) && eq(c, b, 1e-6); }), "value");
    return { a: T.mean(xs), b: T.mean(ys.map((y) => (y === null ? k : y))), c: k };
  },
  "t4-vary-line-by-eye/line-through-mean-point/graph": (q, T) => {
    const { c, x0 } = q.params, p = q.graph.points, mx = T.mean(p.map((t) => t.x)), my = T.mean(p.map((t) => t.y));
    return { a: mx, b: my, c: c + ((my - c) * x0) / mx };
  },
  "t4-vary-shift-every-value/r-and-line-after-shift/words": (q, T) => {
    // data with this line and this r, then shifted
    const { a, b, s, r } = q.params, xs = [1, 2, 3, 4, 5], e = [1, -2, 0, 2, -1], data = (h) => xs.map((x, i) => a * x + b + h * e[i]), R = (ys) => { const g = fit(xs, ys)[0]; return Math.sign(g) * Math.sqrt(g * fit(ys, xs)[0]); };
    const ys = data(T.bisect((h) => R(data(h)) - r, 1e-6, 50)).map((y) => y + s), [g, c] = fit(xs, ys);
    return { a: T.approx(R(ys), 1e-6), b: T.approx(g, 1e-6), c: T.approx(g * 10 + c, 1e-6) };
  },
  "t4-vary-new-pair-moves-line/line-after-new-data/words": (q, T) => {
    // build data with the first line, then choose the spread of x so that the second gradient comes out
    const { n, a, b, mx, X, Y, a2 } = q.params;
    const make = (h) => { const xs = Array(n).fill(mx); xs[0] -= h; xs[1] += h; return [[...xs, X], [...xs.map((x) => a * x + b), Y]]; };
    const g = (h) => fit(...make(h))[0] - a2; T.require(g(1e-3) * g(1e4) < 0, "the second gradient is possible");
    const [xs, ys] = make(T.bisect(g, 1e-3, 1e4));
    return { a: T.approx(T.mean(ys.slice(0, n)), 1e-6), b: T.approx(T.mean(xs), 1e-6), c: T.approx(T.mean(ys), 1e-6), d: T.approx(fit(xs, ys)[1], 1e-5) };
  },
  "t4-vary-same-unknown-twice/unknown-in-both-rows/table": (q, T) => {
    const { xs, ys, m, a, b } = q.params, X = (p) => T.mean(xs.map((x) => (x === null ? p : x))), Y = (p) => T.mean(ys.map((y) => (y === null ? m * p : y))), p = only(T, whole(1, 100, (p) => eq(Y(p), a * X(p) + b)), "p");
    return { a: p, b: X(p), c: Y(p) };
  },
  "t4-vary-number-set/count-the-outcomes/words": (q) => { const { n, kind, k } = q.params; return { a: whole(1, n, (x) => prop[kind](x, k)).length / n }; },
  "t4-vary-complement-in-words/opposite-event/words": (q, T) => {
    const { n, event } = q.params, inside = (r, x) => x >= r[0] && x <= r[1];
    return { a: T.optionWhere(q, "a", (r) => whole(0, n, (x) => inside(r, x) !== inside(event, x)).length === n + 1) };
  },
  "t4-vary-count-from-probability/how-many-in-bag/words": (q, T) => { const { a, b, N } = q.params; return { a: only(T, whole(1, N - 1, (x) => (N - x) * b === a * N), "count") }; },
  "t4-vary-venn-read/add-the-regions/diagram": (q) => { const { a, m, b, z } = q.params, c = crowd([a, m, b, z]); return { a: c.filter((x) => x < 2).length, b: c.filter((x) => x < 3).length / c.length }; },
  "t4-vary-tree-branch/missing-branch/words": (q) => {
    // a hundred equally likely days
    const { p, q: Q } = q.params, days = []; for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) days.push([i < p, j < Q]);
    const f = days.filter((d) => d[0]); return { a: f.filter((d) => !d[1]).length / f.length, b: f.filter((d) => !d[1]).length / 100 };
  },
  "t4-vary-exclusive-pair/choose-exclusive-pair/words": (q, T) => {
    const ev = [(x) => x % 3 === 0, (x) => x % 4 === 0, (x) => x % 5 === 0, prop.prime, (x) => x % 2 === 0, (x) => x % 2 === 1, prop.square, (x) => x < 5, (x) => x > 7, (x) => 6 % x === 0];
    return { a: T.optionWhere(q, "a", ([i, j]) => whole(1, q.params.n, (x) => ev[i](x) && ev[j](x)).length === 0) };
  },
  "t4-vary-given-that-table/condition-picks-row/table": (q) => {
    const { t, i, j, byRow } = q.params, c = crowd(t).map((x) => [x >> 1, x & 1]), given = c.filter((x) => (byRow ? x[0] === i : x[1] === j));
    return { a: given.filter((x) => x[0] === i && x[1] === j).length / given.length };
  },
  "t4-vary-best-of-three/win-a-short-match/words": (q) => {
    // play every sequence of results until one player has two wins
    const { p } = q.params; let three = 0, win = 0, both = 0;
    const play = (a, b, w) => { if (a === 2 || b === 2) { if (a + b === 3) three += w; if (a === 2) { win += w; if (b === 1) both += w; } return; } play(a + 1, b, w * p); play(a, b + 1, w * (1 - p)); };
    play(0, 0, 1); return { a: three, b: win, c: both / win };
  },
  "t4-vary-unknown-total-two-draws/total-from-two-draws/words": (q, T) => {
    const { R, pn, pd, ex } = q.params, pairs = (n) => { let both = 0, one = 0, all = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) { all++; const c = (i < R) + (j < R); if (c === 2) both++; if (c === 1) one++; } return { both: both / all, one: one / all }; };
    const n = only(T, whole(R + 1, 60, (n) => eq(pairs(n).both, pn / pd)), "total"), one = pairs(n).one; return { a: n, b: one, c: ex * one };
  },
};
