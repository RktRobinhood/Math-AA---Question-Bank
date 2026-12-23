// Independent verifiers for assets/js/engine/generators/vary-a-1.js: searches, counting, numerical limits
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
  "t1-vary-standard-form-order/extreme-of-four/equation": (q, T) => {
    const v = q.parts[0].answer.values.map(([a, k]) => a * 10 ** k), best = q.params.big ? Math.max(...v) : Math.min(...v);
    return { a: T.optionWhere(q, "a", ([a, k]) => a * 10 ** k === best) };
  },
  "t1-vary-standard-form-display/read-calculator-display/equation": (q, T) => ({ a: T.optionWhere(q, "a", (v) => eq(v / Number(`${q.params.a}e${q.params.k}`), 1)) }),
  "t1-vary-standard-form-ratio/times-as-large/words": (q, T) => {
    const { a, b, k, d } = q.params, big = Number(`${a}e${k}`), small = Number(`${b}e${k - d}`);
    return { a: only(T, whole(1, 5000, (n) => eq(n * small / big, 1))) };
  },
  "t1-vary-standard-form-adjust/repair-the-form/equation": (q, T) => { const f = form(Number(`${q.params.w}e${q.params.k}`)); return { a: T.optionWhere(q, "a", ([a, k]) => eq(a, f.a) && k === f.k) }; },
  "t1-vary-standard-form-root/square-and-root/equation": (q, T) => {
    const { m, j, c, K } = q.params, p = Number(`${m}e${j}`), s = Number(`${c}e${K}`), r = root((x) => (x * x) / s - 1, 0, Math.max(1, s));
    return { a: form(p * p).k, b: T.approx(r, r * 1e-6) };
  },
  "t1-vary-standard-form-error/find-the-mistake/table": (q, T) => {
    const { a, b, k, values } = q.params, sum = Number(`${a}e${k + 1}`) + Number(`${b}e${k}`), bad = values.findIndex((v) => !eq(v / sum, 1)) + 1, f = form(sum);
    T.require(values.slice(bad - 1).every((v, i, l) => !i || bad === 3 || eq(v / l[0], 1)), "only one mistake");
    return { a: T.option(bad), b: near(T, f.a), c: f.k };
  },
  "t1-vary-standard-form-units/convert-then-divide/words": (q, T) => { const { L, d, e, j } = q.params, f = form(Number(`${L}e${e}`) / Number(`${d}e${j}`)); return { a: form(Number(`${L}e${e}`)).k, b: near(T, f.a), c: f.k }; },
  "t1-vary-standard-form-missing/missing-factor-and-power/equation": (q, T) => {
    const { p, j, c, K } = q.params, hits = [];
    for (let t = 10; t < 100; t++) for (let m = -20; m <= 20; m++) if (eq((p * (t / 10) * 10 ** (m + j)) / (c * 10 ** K), 1)) hits.push([t / 10, m]);
    const [a, m] = only(T, hits, "pair");
    return { a, b: m, c: near(T, form(p * 10 ** m + a * 10 ** j).a) };
  },
  "t1-vary-standard-form-orbit/orbit-and-speed/words": (q, T) => {
    // length of a many-sided polygon in place of the circumference formula
    const { r, T: hours, D } = q.params, n = 1e5, len = n * 2 * r * Math.sin(Math.PI / n), v = len / (hours * 3600);
    return { a: near(T, form(len).a), b: form(len).k, c: near(T, v), d: near(T, (D * 1e10) / (v * 86400)) };
  },
  "t1-vary-arithmetic-spot/recognise-arithmetic/equation": (q, T) => ({ a: T.optionWhere(q, "a", (t) => t.slice(1).every((x, i) => x - t[i] === t[1] - t[0])) }),
  "t1-vary-arithmetic-formula/read-the-general-term/equation": (q) => { const { c, d } = q.params, u = (n) => c + d * n; return { a: u(1), b: u(8) - u(7) }; },
  "t1-vary-arithmetic-middle/missing-middle-term/equation": (q, T) => { const { a, b, n } = q.params, d = only(T, whole(-200, 200, (d) => run(n + 1, a, (x) => x + d)[n] === b)); return { a: d, b: a + d }; },
  "t1-vary-arithmetic-count-terms/terms-from-last-term/equation": (q, T) => { const { a, d, l } = q.params, t = [a]; while (t[t.length - 1] !== l && t.length < 500) t.push(t[t.length - 1] + d); return { a: t.length, b: T.sum(t) }; },
  "t1-vary-arithmetic-parameter/parameter-in-the-terms/equation": (q, T) => {
    const u = (k) => q.params.c.map(([m, b]) => m * k + b), k = only(T, whole(-300, 300, (k) => { const t = u(k); return t[1] - t[0] === t[2] - t[1]; }));
    return { a: k, b: u(k)[2] - u(k)[1] };
  },
  "t1-vary-geometric-percent/ratio-and-percentage/words": (q, T) => {
    const { p, r2, down } = q.params, v = 5000;
    return { a: near(T, (down ? v - (p * v) / 100 : v + (p * v) / 100) / v), b: near(T, (Math.abs(v * r2 - v) / v) * 100) };
  },
  "t1-vary-geometric-evaluate/term-from-general-term/equation": (q) => { const { a, r, m } = q.params; return { a: run(m, a, (x) => x * r)[m - 1] }; },
  "t1-vary-geometric-rule/choose-general-term/equation": (q, T) => ({ a: T.optionWhere(q, "a", ([a, r, s]) => q.params.t.every((x, i) => a * r ** (i + 1 - s) === x)) }),
  "t1-vary-geometric-middle/missing-middle-term/equation": (q, T) => { const { a, b } = q.params; return { a: only(T, whole(1, 500, (x) => eq(x / a, b / x))) }; },
  "t1-vary-geometric-parameter/parameter-in-the-terms/equation": (q, T) => {
    const { p, q: s } = q.params, k = only(T, whole(Math.abs(Math.min(p, s)) + 1, 500, (k) => eq(k / (k + p), (k + s) / k)));
    return { a: k, b: near(T, k / (k + p)), c: near(T, ((k + s) * k) / (k + p)) };
  },
  "t1-vary-interest-periods/periods-and-rate/words": (q, T) => { const { k, y, R } = q.params; let n = 0; for (let i = 0; i < y * 12; i++) if ((i + 1) % (12 / k) === 0) n++; return { a: n, b: near(T, (R * y) / n) }; },
  "t1-vary-interest-expression/choose-expression/equation": (q, T) => {
    const { k, y, R, C } = q.params; let v = C; for (let i = 0; i < k * y; i++) v += (v * R) / k / 100;
    return { a: T.optionWhere(q, "a", ([c, n]) => eq(C * (1 + R / 100 / c) ** n, v)) };
  },
  "t1-vary-two-changes/overall-percentage-change/words": (q, T) => { const { u, d } = q.params; let v = 1000; v -= (v * d) / 100; v += (v * u) / 100; return { a: near(T, v / 1000), b: near(T, Math.abs(v - 1000) / 10) }; },
  "t1-vary-offer-compare/better-account/words": (q, T) => {
    const { C, y, r, s, k } = q.params; let a = C, b = C; for (let i = 0; i < y; i++) a += (a * r) / 100; for (let i = 0; i < y * k; i++) b += (b * s) / k / 100;
    return { a: T.approx(a, 0.0051), b: T.option(a > b ? "A" : "B") };
  },
  "t1-vary-present-value/amount-to-invest-now/words": (q, T) => {
    const { k, F, y, R } = q.params, grow = (v) => { for (let i = 0; i < k * y; i++) v += (v * R) / k / 100; return v; }, C = root((v) => grow(v) - F, 0, F);
    return { a: T.approx(C, 0.0051), b: T.approx(F - C, 0.0051) };
  },
  "t1-vary-growth-rate/average-annual-rate/words": (q, T) => {
    const { A, F, y } = q.params, grow = (r) => { let v = A; for (let i = 0; i < y; i++) v += (v * r) / 100; return v; };
    return { a: near(T, ((F - A) * 100) / A), b: near(T, root((r) => grow(r) - F, 0, 50)) };
  },
  "t1-vary-index-true/true-statement/equation": (q, T) => ({ a: T.optionWhere(q, "a", ([l, r]) => [1.3, -0.7, 2.1].every((a) => eq(at(l, { a }), at(r, { a }), 1e-8))) }),
  "t1-vary-log-between/integers-either-side/equation": (q) => ({ a: Math.floor(Math.log(q.params.N) / Math.log(q.params.b)) }),
  "t1-vary-log-argument/number-from-its-logarithm/equation": (q, T) => { const { b, n, c, m } = q.params; return { a: only(T, whole(1, 20000, (x) => eq(Math.log(x) / Math.log(b), n))), b: near(T, Math.exp(-m * Math.log(c))) }; },
  "t1-vary-power-from-power/related-powers/equation": (q, T) => { const { b, c, m, j } = q.params, x = Math.log(c) / Math.log(b); return { a: near(T, b ** (x + m)), b: near(T, (b * b) ** x), c: near(T, b ** (j - x)) }; },
  "t1-vary-log-unknown-base/base-from-logarithm/equation": (q, T) => { const { V, m, w } = q.params, a = only(T, whole(2, 2000, (a) => eq(Math.log(V) / Math.log(a), m))); return { a, b: near(T, Math.log(w[0] / w[1]) / Math.log(a)) }; },
  "t1-vary-prime-powers/powers-of-two-and-three/equation": (q, T) => {
    // count the factors of 2 and 3 of the exact integers
    const { X, m, Y, n } = q.params, count = (N, p) => { let c = 0; while (N % p === 0n) { N /= p; c++; } return c; }, x = BigInt(X) ** BigInt(m), y = BigInt(Y) ** BigInt(Math.abs(n)), s = Math.sign(n);
    return { a: count(x, 2n) + s * count(y, 2n), b: count(x, 3n) + s * count(y, 3n) };
  },
  "t1-vary-index-factor/take-out-common-power/equation": (q, T) => {
    const { b, m, s, V, W } = q.params, f = (x) => b ** (x + m) + s * b ** x;
    return { a: near(T, f(1.7) / b ** 1.7), b: only(T, whole(-20, 20, (x) => eq(f(x), V))), c: only(T, whole(-20, 20, (x) => eq(f(x) / (W[0] / W[1]), 1))) };
  },
  "t1-vary-log-counting/count-integers-and-digits/equation": (q, T) => {
    const { b, p, q: s, L } = q.params, digits = (l) => (10n ** BigInt(Math.floor(l)) * BigInt(Math.floor(10 ** (l % 1) * 1000)) / 1000n).toString().length;
    T.require([L - 0.05, L + 0.0499].every((l) => digits(l) === digits(L) && digits(2 * l) === digits(2 * L)), "rounding does not change the number of digits");
    return { a: whole(1, 1000, (n) => { const l = Math.log(n) / Math.log(b); return l > p + 1e-9 && l < s - 1e-9; }).length, b: digits(L), c: digits(2 * L) };
  },
};
