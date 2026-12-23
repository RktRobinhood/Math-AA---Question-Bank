// Independent verifiers for assets/js/engine/generators/vary-b-3.js: regression lines are refitted by least squares,
// events are counted in lists of equally likely outcomes, and normal areas are integrated numerically.
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what) => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const eq = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;
const sum = (a) => a.reduce((s, x) => s + x, 0);
// least squares line of the second list on the first
const fit = (us, vs) => { const n = us.length, U = sum(us), V = sum(vs); let uv = 0, uu = 0; us.forEach((u, i) => { uv += u * vs[i]; uu += u * u; }); const a = (n * uv - U * V) / (n * uu - U * U); return [a, (V - a * U) / n]; };
const trials = (n, p) => { let d = [1]; for (let i = 0; i < n; i++) { const e = Array(d.length + 1).fill(0); d.forEach((v, k) => { e[k] += v * (1 - p); e[k + 1] += v * p; }); d = e; } return d; };
const below = (T, x, mu, s) => T.normalCdf((x - mu) / s);

export default {
  "t4-vary-estimate-x-directly/substitute-y/equation": (q) => { const { c, d, y } = q.params; let x = d; for (let i = 0; i < y; i++) x += c; return { a: x }; },
  "t4-vary-coefficient-of-y/interpret-coefficient/words": (q, T) => { const { c, d } = q.params, f = (y) => c * y + d; return { a: T.optionWhere(q, "a", ([kind, v]) => kind === 1 && eq(f(8) - f(7), v)) }; },
  "t4-vary-lines-cross-at-mean/mean-point-from-graph/graph": (q, T) => {
    const [f, g] = q.graph.functions, x = only(T, T.roots((x) => T.evalGraph(f.fn, x) - T.evalGraph(g.fn, x), 0, 10, 3001), "crossing"), s = (h) => T.evalGraph(h.fn, 1) - T.evalGraph(h.fn, 0);
    T.require(s(f) / s(g) > 0 && s(f) / s(g) < 1, "slopes possible for two regression lines"); return { a: x, b: T.evalGraph(f.fn, x) };
  },
  "t4-vary-known-y-in-range/reliable-y-value/words": (q, T) => ({ a: T.optionWhere(q, "a", (v) => v >= q.params.y0 && v <= q.params.y1) }),
  "t4-vary-limits-without-extrapolation/smallest-and-largest-estimate/words": (q) => { const { c, d, y0, y1, h } = q.params, v = whole(y0, y1, () => true).map((y) => c * y + d); return { a: Math.min(...v), b: Math.max(...v), c: v[h] - v[0] }; },
  "t4-vary-wrong-line-used/find-mistake-and-correct/words": (q, T) => { const { c, d, y, a, b, lo, hi, y0 } = q.params, w = Number(/ = (-?[\d.]+)\$\.$/.exec(q.stem)[1]), kind = y0 < lo || y0 > hi ? "ext" : eq(a * w + b, y0, 1e-6) ? "line" : eq((w - d) / c, y0, 1e-6) ? "" : "calc"; return { a: T.option(kind), b: T.bisect((x) => (x - d) / c - y, -1000, 1000) }; },
  "t4-vary-missing-x-in-data/x-value-from-line/table": (q, T) => {
    // the mean point lies on both lines: search for it, then try whole numbers for p
    const { a, b, c, d, xs, y0 } = q.params, m = T.bisect((x) => c * (a * x + b) + d - x, -500, 500); T.require(a * c > 0 && a * c < 1, "possible pair of lines");
    return { a: only(T, whole(-200, 400, (p) => eq(T.mean(xs.map((x) => (x === null ? p : x))), m, 1e-6)), "p"), b: T.bisect((x) => (x - d) / c - y0, -1000, 1000) };
  },
  "t4-vary-missing-pair-from-two-lines/two-values-from-lines/table": (q, T) => {
    const { a, b, c, d, xs, ys } = q.params, hits = []; for (let p = 0; p <= 40; p++) for (let r = 0; r <= 120; r++) { const X = xs.map((x) => (x === null ? p : x)), Y = ys.map((y) => (y === null ? r : y)); if (new Set(X).size < 2 || new Set(Y).size < 2) continue; const [m, k] = fit(X, Y), [n, l] = fit(Y, X); if (eq(m, a, 1e-7) && eq(k, b, 1e-6) && eq(n, c, 1e-5) && eq(l, d, 1e-4)) hits.push([p, r]); }
    const [p, r] = only(T, hits, "pair"); return { a: T.mean(xs.map((x) => (x === null ? p : x))), b: p, c: r };
  },
  "t4-vary-unknown-constant-in-line/constant-then-two-estimates/words": (q, T) => {
    const { a, b, n, q: Q, mx, X, Y } = q.params, my = only(T, whole(-500, 500, (y) => eq((y - b) / a, mx)), "mean"), d = only(T, whole(-300, 300, (d) => eq((n * my) / Q + d, mx, 1e-8)), "d"); T.require((a * n) / Q < 1, "possible slopes");
    return { a: my, b: d, c: T.bisect((x) => (x - d) * Q - n * Y, -1000, 1000), d: T.bisect((y) => (y - b) / a - X, -2000, 2000) };
  },
  "t4-vary-model-output-to-x/model-then-x-on-y/table": (q, T) => {
    // minimise the squared errors in the x direction by search
    const { xs, ys, A, k, t } = q.params, [m, c] = fit(ys, xs), err = (m, c) => sum(xs.map((x, i) => (x - m * ys[i] - c) ** 2)), e = err(m, c); T.require([[1e-3, 0], [-1e-3, 0], [0, 0.05], [0, -0.05]].every(([u, v]) => err(m + u, c + v) > e), "least squares");
    let y = A; const N = 200000; for (let i = 0; i < N; i++) y *= 1 - (k * t) / N; T.require(y > Math.min(...ys) && y < Math.max(...ys), "inside the data");
    return { a: m, b: T.approx(c, 1e-6), c: T.approx(y, 1e-4), d: T.approx(m * y + c, 1e-3) };
  },
  "t4-vary-conditional-notation/words-to-notation/words": (q, T) => {
    const text = /description: "(.*)"/.exec(q.stem)[1], and = /randomly chosen/.test(text), [, A] = /Let \$(\w)\$/.exec(q.stem), i = q.parts[0].answer.options.findIndex((o) => (and ? o.includes("\\cap") : new RegExp(`mid ${A}\\)`).test(o))); return { a: T.index(i) };
  },
  "t4-vary-independent-given/condition-changes-nothing/words": (q) => {
    // a grid of equally likely outcomes
    const { x, y, neg } = q.params, g = []; for (let i = 0; i < 100; i++) for (let j = 0; j < 100; j++) g.push([i + 0.5 < 100 * x, j + 0.5 < 100 * y]);
    const c = g.filter((o) => o[1] !== neg), a = g.filter((o) => o[0]); return { a: c.filter((o) => o[0]).length / c.length, b: a.filter((o) => !o[1]).length / a.length };
  },
  "t4-vary-certain-or-impossible/relation-to-conditional/words": (q, T) => {
    const { n, A, B } = q.params, test = (s) => { const k = Number((/\$(\d+)\$/.exec(s) || [])[1]); return s.startsWith("a multiple") ? (x) => x % k === 0 : s.startsWith("greater") ? (x) => x > k : s.startsWith("less") ? (x) => x < k : s.includes("even") ? (x) => x % 2 === 0 : s.includes("odd") ? (x) => x % 2 === 1 : s.includes("prime") ? (x) => whole(1, x, (d) => x % d === 0).length === 2 : (x) => whole(1, x, (d) => d * d === x).length === 1; };
    const b = whole(1, n, test(B)); T.require(b.length > 0, "B is possible"); return { a: T.option(b.filter(test(A)).length / b.length) };
  },
  "t4-vary-two-conditionals/event-from-both-conditionals/equation": (q, T) => {
    const { a, ab, ba } = q.params, both = a * ba, b = T.bisect((b) => both / b - ab, 1e-6, 1); T.require(b >= both && a + b - both <= 1, "possible events"); return { a: both, b: T.approx(b, 1e-9), c: T.approx(both + (a - both) + (b - both), 1e-9) };
  },
  "t4-vary-given-neither/conditional-of-complements/words": (q, T) => {
    const { a, b, m } = q.params, g = [...Array(100)].map((_, i) => [i < a, i >= a - m && i < a - m + b]); T.require(g.filter((o) => o[0] && o[1]).length === m && a - m + b <= 100, "possible events");
    const nb = g.filter((o) => !o[1]); return { a: g.filter((o) => o[0] || o[1]).length / 100, b: g.filter((o) => !o[0] && !o[1]).length / 100, c: nb.filter((o) => !o[0]).length / nb.length };
  },
  "t4-vary-unknown-first-branch/x-from-total-probability/words": (q, T) => {
    const { r, s, t } = q.params, make = (u) => { const g = []; for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) g.push([i < u, j < (i < u ? r : s)]); return g; }, u = only(T, whole(1, 9, (u) => make(u).filter((o) => o[1]).length === t), "x"), b = make(u).filter((o) => o[1]);
    return { a: u / 10, b: b.filter((o) => o[0]).length / b.length };
  },
  "t4-vary-independence-quadratic/p-from-independent-product/equation": (q, T) => {
    const { n, dn, m } = q.params, p = only(T, whole(1, n - 1, (p) => p * (p + dn) === m), "p"), r = p + dn, g = []; T.require(r < n, "a probability"); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) g.push([i < p, j < r]);
    const na = g.filter((o) => !o[0]); return { a: p / n, b: g.filter((o) => o[0] || o[1]).length / g.length, c: na.filter((o) => o[1]).length / na.length };
  },
  "t4-vary-normal-given-then-binomial/conditional-normal-group/words": (q, T) => {
    const { mu, s, a, b, n, k } = q.params, ra = below(T, a, mu, s), c = (1 - below(T, b, mu, s)) / (1 - ra); return { a: T.approx(ra, 1e-7), b: T.approx(c, 1e-7), c: T.approx(trials(n, c)[k], 1e-6) };
  },
  "t4-vary-meaning-of-z/interpret-z/words": (q, T) => ({ a: T.optionWhere(q, "a", ([s, u]) => u === "sd" && s * q.params.z > 0) }),
  "t4-vary-most-unusual/largest-distance/words": (q, T) => { const v = q.parts[0].answer.values, d = v.map((z) => Math.min(below(T, z, 0, 1), 1 - below(T, z, 0, 1))), t = q.params.most ? Math.min(...d) : Math.max(...d); return { a: T.index(d.indexOf(t)) }; },
  "t4-vary-parameter-from-z/mean-or-sd-from-z/words": (q, T) => { const { mu, s, z, x } = q.params; return { a: mu === null ? only(T, whole(-200, 300, (m) => eq((x - m) / s, z)), "mean") : only(T, whole(1, 100, (s) => eq((x - mu) / s, z)), "sd") }; },
  "t4-vary-same-area-under-z/match-standard-event/equation": (q, T) => { const { mu, s, x, lt } = q.params, a = below(T, x, mu, s), t = lt ? a : 1 - a; return { a: T.optionWhere(q, "a", ([l, z]) => { const b = below(T, z, 0, 1); return eq(l ? b : 1 - b, t, 1e-6); }) }; },
  "t4-vary-equal-tails-to-parameters/mean-and-sd-from-tails/words": (q, T) => {
    const { a, b, z, k } = q.params, mu = only(T, whole(a, b, (m) => eq(m - a, b - m)), "mean"), s = only(T, whole(1, 100, (s) => eq(mu + z * s, b, 1e-7)), "sd"); return { a: mu, b: s, c: mu + k * s };
  },
  "t4-vary-from-one-z-probability/x-probabilities-from-z/words": (q, T) => {
    const { mu, s, z, p, d } = q.params; T.require(Math.abs(below(T, z, 0, 1) - p) < 0.00051, "given probability"); T.require(eq(z * s, d, 1e-9), "whole value");
    return { a: T.bisect((t) => mu + t * s - (mu - d), -5, 5), b: T.approx(below(T, mu - d, mu, s), 6e-4), c: T.approx(below(T, mu + d, mu, s) - below(T, mu - d, mu, s), 1.2e-3) };
  },
  "t4-vary-both-parameters-by-hand/mean-and-sd-from-z-table/table": (q, T) => {
    const { a, b, pa, pb } = q.params, hits = []; for (let m = 20; m <= 110; m++) for (let s = 1; s <= 20; s++) if (Math.abs(below(T, a, m, s) - pa) < 0.00051 && Math.abs(below(T, b, m, s) - pb) < 0.00051) hits.push([m, s]);
    // tails beyond two standard deviations change little, so take the pair with half-unit z-values
    const [m, s] = only(T, hits.filter(([m, s]) => Number.isInteger((2 * (a - m)) / s) && Number.isInteger((2 * (b - m)) / s)), "pair"); return { a: (a - m) / s, b: s, c: m };
  },
  "t4-vary-sd-from-iqr/sd-from-quartiles/words": (q, T) => {
    const { mu, w4, c } = q.params, half = (s) => below(T, mu + w4 / 2, mu, s) - below(T, mu - w4 / 2, mu, s) - 0.5, s = T.bisect((s) => half(s), 0.2 * w4, 3 * w4, 50); return { a: mu + w4 - w4 / 2, b: T.approx(s, 1e-4), c: T.approx(1 - below(T, c, mu, s), 1e-5) };
  },
  "t4-vary-adjust-the-machine/mean-then-new-sd/words": (q, T) => {
    const { L, s, p, m2 } = q.params, mu = T.bisect((m) => below(T, L, m, s) - p / 100, L, L + 6 * s, 50), t = T.bisect((s) => below(T, L, m2, s) - p / 100, (m2 - L) / 8, 5 * (m2 - L), 50); return { a: T.approx(mu, 0.051), b: T.approx(t, 1e-4) };
  },
};
