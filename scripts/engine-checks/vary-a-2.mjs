// Independent verifiers for assets/js/engine/generators/vary-a-2.js: searches, counting, numerical limits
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
  "t1-vary-proof-represent/algebra-from-words/words": (q, T) => {
    // build the described integers directly, and compare the two sets on a window
    const { kind, m } = q.params, I = whole(-400, 400, () => true), pick = (f) => I.filter(f);
    const next = (l, i) => l[l.indexOf(i) + 1], odd = pick((x) => x % 2), even = pick((x) => x % 2 === 0), mult = pick((x) => x % m === 0), pair = (l, f) => l.slice(0, -1).map((i, j) => f(i, l[j + 1]));
    const target = new Set({ prodcon: () => pair(I, (a, b) => a * b), sqsum: () => pair(I, (a, b) => a * a + b * b), oddsq: () => odd.map((x) => x * x), prododd: () => pair(odd, (a, b) => a * b), prodeven: () => pair(even, (a, b) => a * b), remainder: () => mult.map((x) => x + m - 1), multsum: () => pair(mult, (a, b) => a + b) }[kind]());
    const small = [...target].filter((x) => Math.abs(x) < 40);
    return { a: T.optionWhere(q, "a", (code) => { const got = whole(-40, 40, () => true).map((n) => at(code, { n })); return got.slice(20, 61).every((x) => target.has(x)) && small.every((x) => got.includes(x)); }) };
  },
  "t1-vary-identity-spot/recognise-identity/equation": (q, T) => ({ a: T.optionWhere(q, "a", ([l, r]) => [-2.3, 0, 1, 3.7].every((x) => eq(at(l, { x }), at(r, { x })))) }),
  "t1-vary-proof-conclusion/what-the-last-line-proves/words": (q, T) => { const v = whole(-60, 60, () => true).map((n) => at(q.params.code, { n })); return { a: T.optionWhere(q, "a", ([m, r]) => v.every((x) => (((x - r) % m) + m) % m === 0)) }; },
  "t1-vary-numerical-check/test-a-claimed-identity/equation": (q, T) => {
    const { a, b, t, diff, good } = q.params, s = diff ? -1 : 1, L = (x) => (x + a) * (x + a) + s * b * b, R = (x) => x * x + (good ? 2 * a * x : 0) + a * a + s * b * b;
    T.require(good === [-3.3, 0.4, 7].every((x) => eq(L(x), R(x))), "the claim is what the question says");
    return { a: L(t), b: T.option(eq(L(t), R(t)) ? "open" : "no") };
  },
  "t1-vary-proof-fractions/prove-then-add/equation": (q, T) => { const { k, a } = q.params; return { b: near(T, [0, 1, 2].reduce((s, i) => s + k / ((a + i * k) * (a + i * k + k)), 0)) }; },
  "t1-vary-proof-error/find-the-mistake/table": (q, T) => {
    const { a, b, lines } = q.params, f = (n) => (n + a) ** 2 - (n - b) ** 2, bad = lines.findIndex((l) => [1, 5, -3].some((n) => at(l, { n }) !== f(n))) + 1;
    T.require(bad === 3 || [1, 5, -3].every((n) => at(lines[2], { n }) === at(lines[bad - 1], { n })), "one mistake only");
    return { a: T.option(bad), b: f(1) - f(0), c: f(0) };
  },
  "t1-vary-proof-least-value/always-greater-than/equation": (q, T) => { const { h, c } = q.params, m = T.extremum((x) => x * x - 2 * h * x + c, -30, 30, "min", 6000).value; return { a: near(T, m), b: only(T, whole(-5, 40, (k) => k < m - 1e-6 && k + 1 >= m - 1e-6)) }; },
  "t1-vary-proof-digits/reverse-the-digits/words": (q, T) => {
    const { s, D } = q.params, rev = (n) => (n % 10) * 10 + Math.floor(n / 10), N = only(T, whole(11, 99, (n) => n % 10 && n - rev(n) === D && Math.floor(n / 10) + (n % 10) === s));
    T.require(whole(11, 99, (n) => (n - rev(n)) % 9 !== 0).length === 0, "always a multiple of nine");
    return { b: Math.floor(N / 10) - (N % 10), c: N };
  },
  "t1-vary-log-rewrite/choose-rewritten-form/equation": (q, T) => {
    const ok = (code) => [[2, 3, 1.7], [3, 0.4, 5.1]].every(([a, x, y]) => { const l = (v) => Math.log(v) / Math.log(a); return eq(l(at(q.params.arg, { x, y })), at(code, { p: l(x), q: l(y) })); });
    return { a: T.optionWhere(q, "a", ok) };
  },
  "t1-vary-root-as-power/exponent-of-a-root/equation": (q, T) => { const f = ({ m, n }, s) => { const x = 7.3, v = root((r) => r ** n - x ** m, 0, x ** m + 1); return (s * Math.log(v)) / Math.log(x); }; return { a: near(T, f(q.params.A, 1)), b: near(T, f(q.params.B, -1)) }; },
  "t1-vary-fractional-log/logarithm-that-is-a-fraction/equation": (q, T) => ({ a: near(T, root((x) => q.params.B ** x - q.params.V, 0, 10)) }),
  "t1-vary-solve-rational-power/unknown-base/equation": (q, T) => { const { m, n, V, k, s } = q.params; return { a: only(T, whole(1, 2000, (x) => eq(x ** (m / n), V))), b: only(T, whole(1, 2000, (y) => eq(y ** (-1 / k), 1 / s))) }; },
  "t1-vary-log-error/find-the-mistake/table": (q, T) => {
    const { a, m, d, c, vals } = q.params, v = m * Math.log(a) + Math.log(d) - Math.log(c), l = vals.map(([n, e]) => Math.log(n / e)), bad = l.findIndex((x) => !eq(x, v)) + 1;
    T.require(bad > 0 && l.slice(bad).every((x) => eq(x, l[bad - 1])), "one mistake only");
    return { a: T.option(bad), b: near(T, Math.exp(v)) };
  },
  "t1-vary-log-sequence/arithmetic-sequence-of-logarithms/equation": (q, T) => {
    const { a, r, n } = q.params, t = run(n, a, (x) => x * r).map(Math.log), s = T.sum(t);
    return { a: near(T, Math.exp(t[1] - t[0])), b: only(T, whole(0, 200, (k) => eq(n * Math.log(a) + k * Math.log(r), s))), c: only(T, whole(0, 40, (k) => eq(a * r ** k, Math.exp(t[n - 1]), 1e-8))) };
  },
  "t1-vary-infinite-direct/sum-from-first-term-and-ratio/equation": (q, T) => { const { a, p, q: d } = q.params; return { a: near(T, T.sum(run(400, a, (x) => (x * p) / d))) }; },
  "t1-vary-infinite-from-formula/limit-of-partial-sums/equation": (q, T) => { const { L, p, q: d } = q.params, S = (n) => L * (1 - (p / d) ** n); return { a: near(T, S(500)), b: near(T, S(1) - S(0)) }; },
  "t1-vary-infinite-condition/values-that-converge/equation": (q, T) => {
    const { k, a } = q.params, term = (x, n) => (a * x ** n) / k ** n;
    return { a: near(T, term(2, 5) / term(2, 4)), b: whole(1, 40, (x) => a * (x / k) ** 4000 < 1e-6).pop() };
  },
  "t1-vary-infinite-find-ratio/ratio-from-sum/equation": (q, T) => { const { a, s } = q.params, r = root((r) => T.sum(run(3000, a, (x) => x * r)) - s, -0.9, 0.95); return { a: near(T, r), b: near(T, a * r * r, 1e-5) }; },
  "t1-vary-infinite-dose/long-run-amount/words": (q, T) => { const { D, c } = q.params, d = [0]; for (let i = 0; i < 400; i++) d.push((d[i] * c) / 100 + D); return { a: near(T, d[3]), b: near(T, d[400]) }; },
  "t1-vary-infinite-bounce/total-distance/words": (q, T) => { const { h, p, q: d } = q.params; let x = h, total = h, first; for (let i = 0; i < 500; i++) { x = (x * p) / d; first ??= x; total += 2 * x; } return { a: near(T, first), b: near(T, total) }; },
  "t1-vary-infinite-two-ratios/two-possible-ratios/equation": (q, T) => { const { s, u2 } = q.params, r = T.roots((r) => s * (1 - r) * r - u2, 0.001, 0.999, 3001); T.require(r.length === 2, "two ratios"); return { b: near(T, r[0]), c: near(T, u2 / r[1]) }; },
  "t1-vary-infinite-fraction-left/ratio-from-partial-and-infinite-sum/words": (q, T) => {
    const { L, n, s } = q.params, r = root((r) => T.sum(run(n, L * (1 - r), (x) => x * r)) - s, 0.01, 0.999); let k = 0, t = 0, x = L * (1 - r); while (t <= 0.99 * L) { t += x; x *= r; k++; }
    return { a: near(T, r), b: near(T, L * (1 - r)), c: k };
  },
  "t1-vary-binomial-powers/matching-powers/equation": (q, T) => {
    // multiply the brackets out; the list holds coefficients by power of b
    const { n, j } = q.params; let c = [1]; for (let i = 0; i < n; i++) c = [...c, 0].map((v, r) => v + (r ? c[r - 1] : 0));
    return { a: n - j, b: T.optionWhere(q, "b", (v) => v === c[n - j]) };
  },
  "t1-vary-pascal-next-row/add-neighbours/words": (q, T) => {
    const { row, x } = q.params, R = whole(0, 14, () => true).map((n) => whole(0, n, () => true).map((r) => T.nCr(n, r))), hits = [];
    R.forEach((l, n) => l.forEach((_, i) => { if (row.every((v, j) => l[i + j] === v)) hits.push([n, i]); }));
    const [n, i] = hits[0]; return { a: T.nCr(n + 1, i + x + 1), b: T.nCr(n + 1, i + 3) };
  },
  "t1-vary-binomial-ends/first-and-last-terms/equation": (q, T) => { const { a, b, n } = q.params, mul = (p) => { const o = Array(p.length + 1).fill(0); p.forEach((v, i) => { o[i] += v * b; o[i + 1] += v * a; }); return o; }; let p = [1]; for (let i = 0; i < n; i++) p = mul(p); return { a: p[n], b: p[0] }; },
  "t1-vary-binomial-surd/powers-of-a-surd/equation": (q, T) => { const { n, a, c, s } = q.params; let p = 1, r = 0; for (let i = 0; i < n; i++) [p, r] = [p * a + r * s * c, r * a + p * s]; return { a: p, b: r }; },
  "t1-vary-binomial-estimate/estimate-a-power/equation": (q, T) => {
    const { n, x } = q.params, v = [0, 1, 2].reduce((s, r) => s + T.nCr(n, r) * x ** r, 0), exact = (1 + x) ** n;
    return { a: T.approx(v, 1e-8), b: T.option(v < exact - 1e-12 ? "less" : v > exact + 1e-12 ? "more" : "same") };
  },
  "t1-vary-binomial-index/power-of-the-bracket/equation": (q, T) => { const { a, K } = q.params, n = only(T, whole(2, 60, (n) => T.nCr(n, 2) * a * a === K)); return { a: n, b: near(T, T.deriv((x) => (1 + a * x) ** n, 0), 1e-4) }; },
  "t1-vary-binomial-two-unknowns/power-and-constant/equation": (q, T) => {
    const { A, B } = q.params, hits = []; for (let n = 2; n <= 80; n++) for (let k = -60; k <= 60; k++) if (n * k === A && T.nCr(n, 2) * k * k === B) hits.push([n, k]);
    const [n, k] = only(T, hits, "pair"); return { a: n, b: k, c: T.nCr(n, 3) * k ** 3 };
  },
};
