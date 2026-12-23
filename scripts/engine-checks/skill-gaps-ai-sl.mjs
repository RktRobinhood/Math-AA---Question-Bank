// Independent verifiers for assets/js/engine/generators/skill-gaps-ai-sl.js. Loans are simulated month
// by month, rank coefficients use the sum-of-squared-differences form or a direct pair count, and
// variation models are rebuilt from ratios.
const near = (T, v, rel = 1e-5) => T.approx(v, rel * Math.max(1, Math.abs(v)));
const cents = (T, v) => T.approx(v, 0.0051);
const key = (T, q, label, want) => T.optionWhere(q, label, (k) => k === want);
const left = (pv, rate, pay, n) => { let b = pv; for (let j = 0; j < n; j++) b = b * (1 + rate / 1200) - pay; return b; };
const ranks = (v) => v.map((x) => v.filter((y) => y < x).length + 1);
const spearman = (x, y) => { const n = x.length, a = ranks(x), b = ranks(y); return 1 - (6 * a.reduce((s, r, i) => s + (r - b[i]) ** 2, 0)) / (n * (n * n - 1)); };
const row = (cells) => cells.slice(1).map((c) => Number(c.replace(/[$]|\\,/g, "")));

export default {
  "t1-gap-finance-solver/rate-from-payments/words": (q, T) => {
    const { pv, n, pay } = q.params;
    return { a: Array.from({ length: n }, () => pay).reduce((s, x) => s + x, 0) - pv, b: near(T, T.bisect((r) => left(pv, r, pay, n), 0.001, 40, 80)) };
  },
  "t1-gap-finance-solver/largest-loan-and-rate/words": (q, T) => {
    const { pay, rate, n, n2, pay2 } = q.params, loan = Math.round(T.bisect((p) => left(p, rate, pay, n), 0, pay * n, 120) * 100) / 100, other = T.bisect((r) => left(loan, r, pay2, n2), 0.001, 40, 80);
    T.require(pay2 < pay, "Bank B asks for less each month");
    return { a: cents(T, loan), b: cents(T, pay * n - loan), c: near(T, other), d: key(T, q, "d", other < rate ? "B" : "A") };
  },
  "t1-gap-rounding-error/effect-of-rounding-inputs/words": (q, T) => {
    const { r, h } = q.params, one = (x) => Math.round(x), vol = (a, b) => T.integrate((x) => 2 * Math.PI * x * b, 0, a), V = vol(r, h), W = vol(one(r), one(h));
    T.require(r > 1 && r < 9.5 && h > 1 && h < 9.5, "one significant figure is the nearest whole number here");
    return { a: near(T, V), b: near(T, W), c: near(T, 100 * Math.abs(1 - W / V)) };
  },
  "fn-gap-variation/form-use-invert/words": (q, T) => {
    const { p, x0, y0, x1, y2, up } = q.params, y = (x) => y0 * (x / x0) ** p;
    return { a: near(T, y(1)), b: near(T, y(x1)), c: near(T, T.bisect((x) => (p > 0 ? 1 : -1) * (y(x) - y2), 1e-3, 1000)), d: near(T, Math.abs((100 * y(x0 * (1 + up / 100))) / y0 - 100)) };
  },
  "t4-gap-rank-test/compare-with-critical-value/table": (q, T) => {
    const [x, y] = q.table.rows.map(row), rs = spearman(x, y);
    T.require(new Set(x).size === x.length && new Set(y).size === y.length, "complete rankings");
    return { a: near(T, rs), b: key(T, q, "b", rs > q.params.cv ? "yes" : "no") };
  },
  "t4-gap-rank-test/rank-raw-data-and-test/table": (q, T) => {
    const x = row(q.table.head), y = row(q.table.rows[0]), rs = spearman(x, y);
    T.require(new Set(x).size === x.length && new Set(y).size === y.length, "no tied values");
    return { a: ranks(x)[q.params.pos], b: near(T, rs), c: key(T, q, "c", rs < -q.params.cv ? "yes" : "no"), d: key(T, q, "d", "same") };
  },
  "t4-gap-rank-coefficient/count-agreeing-pairs/table": (q, T) => {
    const [x, y] = q.table.rows.map(row), n = x.length; let agree = 0, not = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) (x[i] - x[j]) * (y[i] - y[j]) > 0 ? agree++ : not++;
    return { a: agree + not, b: not, c: near(T, (agree - not) / (agree + not)), d: key(T, q, "d", "same") };
  },
};
