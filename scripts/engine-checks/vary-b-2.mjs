// Independent verifiers for assets/js/engine/generators/vary-b-2.js: outcomes are listed, distributions are built
// by adding one trial at a time, and normal areas are integrated numerically.
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what) => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const eq = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;
const sum = (a) => a.reduce((s, x) => s + x, 0);
// the distribution of the number of successes, one trial at a time
const trials = (n, p) => { let d = [1]; for (let i = 0; i < n; i++) { const e = Array(d.length + 1).fill(0); d.forEach((v, k) => { e[k] += v * (1 - p); e[k + 1] += v * p; }); d = e; } return d; };
const N = (T, x, mu, s) => (x === null ? NaN : T.normalCdf((x - mu) / s));
const area = (T, [l, h], mu, s) => (h === null ? 1 : N(T, h, mu, s)) - (l === null ? 0 : N(T, l, mu, s));

export default {
  "t4-vary-valid-distribution/choose-valid-list/words": (q, T) => ({ a: T.optionWhere(q, "a", (v) => v.length === 4 && v.every((x) => x >= 0 && x <= 1) && eq(sum(v), 1)) }),
  "t4-vary-possible-values/values-of-x/words": (q) => {
    const { a, b, kind } = q.params, f = kind.includes("product") ? (x, y) => x * y : kind.includes("twice") ? (x, y) => x + x + y : kind.includes("larger") ? (x, y) => Math.max(x, y) - Math.min(x, y) : (x, y) => x + y, seen = new Set();
    for (let x = 1; x <= a; x++) for (let y = 1; y <= b; y++) seen.add(f(x, y)); return { a: Math.max(...seen), b: seen.size };
  },
  "t4-vary-mean-of-small-table/expected-value-direct/table": (q, T) => { const { x, p } = q.params, d = x.flatMap((v, i) => Array(Math.round(p[i] * 10)).fill(v)); T.require(d.length === 10, "probabilities add to 1"); return { a: T.mean(d) }; },
  "t4-vary-net-gain/gain-from-prize/words": (q, T) => { const { c, w } = q.params; return { a: only(T, whole(-100, 100, (x) => c + x === w), "gain"), b: only(T, whole(-100, 100, (x) => c + x === 0), "gain") }; },
  "t4-vary-distribution-from-draws/build-from-two-draws/words": (q, T) => {
    const { R, W } = q.params, n = R + W, xs = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) xs.push((i < R) + (j < R));
    return { a: xs.filter((x) => x === 0).length / xs.length, b: xs.filter((x) => x === 1).length / xs.length, c: T.mean(xs) };
  },
  "t4-vary-value-from-mean/missing-value-of-x/table": (q, T) => {
    const { x, p, e } = q.params, k = only(T, whole(0, 10, (k) => eq(sum(p.map((v) => (v === null ? k / 10 : v))), 1)), "k") / 10, pr = p.map((v) => (v === null ? k : v));
    return { a: k, b: only(T, whole(-50, 100, (a) => eq(sum([...x, a].map((v, i) => v * pr[i])), e)), "a") };
  },
  "t4-vary-quadratic-probabilities/reject-negative-root/table": (q, T) => {
    const { a, b, cn, cd, x } = q.params, P = (k) => [a * k * k, b * k, cn / cd], ok = T.roots((k) => sum(P(k)) - 1, -10, 10, 20001).filter((k) => P(k).every((v) => v >= 0 && v <= 1)), k = only(T, ok, "root");
    return { a: T.approx(k, 1e-7), b: T.approx(sum(P(k).map((v, i) => v * x[i])), 1e-6) };
  },
  "t4-vary-stop-when-you-win/profit-from-early-stop/words": (q) => {
    // every pattern of three tries, whether or not they are all needed
    const { p, A, B, C, c, M } = q.params, d = { [A]: 0, [B]: 0, [C]: 0, 0: 0 }; for (let m = 0; m < 8; m++) { const h = [m & 1, m & 2, m & 4].map(Boolean), w = h.reduce((s, x) => s * (x ? p : 1 - p), 1), i = h.indexOf(true); d[i < 0 ? 0 : [A, B, C][i]] += w; }
    const e = sum(Object.keys(d).map((k) => k * d[k])); return { a: d[C], b: e, c: M * c - M * e };
  },
  "t4-vary-binomial-or-not/choose-binomial-situation/words": (q, T) => {
    // read the conditions from the words of each option
    const o = q.parts[0].answer.options, bad = o.map((s) => /until/.test(s) || /without replacement|are chosen from a class/.test(s) || /(sum of|mean height|highest score)/.test(s));
    T.require(bad.filter((b) => !b).length === 1, "one binomial situation"); return { a: T.index(bad.indexOf(false)) };
  },
  "t4-vary-state-n-and-p/parameters-from-words/words": (q, T) => {
    const { q: pc, n } = q.params, opposite = /that are not faulty|do not cycle|seeds that grow|do not buy/.test(q.stem.split("Let $X$")[1]);
    T.require(q.stem.includes(`$${n}$`), "n in the words"); return { a: n, b: whole(1, 100, (i) => (opposite ? i > pc : i <= pc)).length / 100 };
  },
  "t4-vary-cumulative-form/words-to-calculator-form/words": (q, T) => {
    const { word, k } = q.params, d = trials(20, 0.37), t = { "at least": (x) => x >= k, "more than": (x) => x > k, "fewer than": (x) => x < k, "at most": (x) => x <= k }[word], v = sum(d.filter((_, x) => t(x)));
    return { a: T.optionWhere(q, "a", ([c, j]) => { const s = sum(d.slice(0, j + 1)); return eq(c ? 1 - s : s, v, 1e-12); }) };
  },
  "t4-vary-binomial-by-hand/exact-fraction/words": (q) => { const { n, a, b, r } = q.params, d = trials(n, a / b); return { a: d[r], b: sum(d.slice(1)) }; },
  "t4-vary-boxes-of-items/expected-number-of-boxes/words": (q) => { const { n, p, k, M } = q.params, v = sum(trials(n, p).slice(k + 1)); return { a: v, b: M * v }; },
  "t4-vary-ratio-of-probabilities/p-from-ratio/equation": (q, T) => {
    const { n, r, k } = q.params, g = (p) => { const d = trials(n, p); return d[r + 1] / d[r] - k; }, p = T.bisect(g, 1e-6, 1 - 1e-6), d = trials(n, p), m = sum(d.map((v, x) => v * x));
    return { a: T.approx(p, 1e-8), b: T.approx(m, 1e-7), c: T.approx(sum(d.map((v, x) => v * (x - m) ** 2)), 1e-7) };
  },
  "t4-vary-p-from-at-least-one/p-from-complement/words": (q, T) => {
    const { n, num, den } = q.params, p = T.bisect((p) => sum(trials(n, p).slice(1)) - num / den, 0, 1), m = Number(/in \$(\d+)\$ /.exec(q.parts[2].prompt)[1]);
    return { a: T.approx(p, 1e-8), b: T.approx(trials(n, p)[1], 1e-7), c: T.approx(sum(trials(m, p).map((v, x) => v * x)), 1e-6) };
  },
  "t4-vary-too-many-tickets/largest-n-with-small-risk/words": (q) => {
    const { S, p, n } = q.params, over = (m) => sum(trials(m, p).slice(S + 1));
    return { a: trials(n, p)[S], b: over(n), c: whole(S, S + 40, (m) => over(m) < 0.05).pop() };
  },
  "t4-vary-read-normal-notation/sd-from-notation/equation": (q, T) => { const { mu, v } = q.params; T.require(q.stem.includes(`(${mu},\\, ${v})`), "notation"); return { a: mu, b: only(T, whole(1, 100, (s) => s * s === v), "sd") }; },
  "t4-vary-parameters-from-band/mean-and-sd-from-interval/words": (q, T) => {
    const { a, b, pc } = q.params, mu = only(T, whole(a, b, (m) => m - a === b - m), "mean");
    return { a: mu, b: whole(1, b - a, () => true).map((s) => [Math.abs(area(T, [a, b], mu, s) - pc / 100), s]).sort((x, y) => x[0] - y[0])[0][1] };
  },
  "t4-vary-order-by-area/extreme-probability/words": (q, T) => {
    const { mu, s, big } = q.params, v = q.parts[0].answer.values.map((r) => area(T, r, mu, s)), o = v.slice().sort((x, y) => x - y);
    T.require(o.every((x, i) => !i || x - o[i - 1] > 0.1), "areas clearly different"); return { a: T.index(v.indexOf(big ? o[3] : o[0])) };
  },
  "t4-vary-name-shaded-area/probability-of-shaded-region/graph": (q, T) => {
    const { mu, s } = q.params, g = q.graph, sh = T.integrate((x) => T.evalGraph(g.functions[0].fn, x), ...g.regions[0].x);
    return { a: T.optionWhere(q, "a", (r) => Math.abs(area(T, r, mu, s) - sh) < 0.002 && [r[0] ?? mu - 4 * s, r[1] ?? mu + 4 * s].every((x, i) => eq(x, g.regions[0].x[i]))) };
  },
  "t4-vary-between-two-tails/middle-from-tails/words": (q, T) => {
    const { p, r, a, b, M } = q.params, za = T.invNorm(p), zb = -T.invNorm(r), s = (b - a) / (zb - za), mu = a - za * s, d = Math.abs(a - mu) - Math.abs(b - mu);
    return { a: T.approx(N(T, b, mu, s), 1e-6), b: T.approx(area(T, [a, b], mu, s), 1e-6), c: T.option(d < 0 ? -1 : 1), d: T.approx(M * area(T, [a, b], mu, s), 1e-4) };
  },
  "t4-vary-grade-boundaries/boundaries-then-binomial/words": (q, T) => {
    const { mu, s, p, r, n } = q.params, at = (t) => T.bisect((x) => 1 - N(T, x, mu, s) - t, mu - 5 * s, mu + 5 * s, 60);
    return { a: T.approx(at(p / 100), 1e-4), b: T.approx(at((p + r) / 100), 1e-4), c: T.approx(trials(n, p / 100)[1], 1e-7) };
  },
};
