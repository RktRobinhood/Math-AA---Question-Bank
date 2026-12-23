// Independent verifiers for assets/js/engine/generators/vary-d-1.js: loans are followed month by month,
// roots are searched for, bounds are checked by trying values, in place of the formulas in the generators.
const near = (T, v, rel = 1e-5) => T.approx(v, rel * Math.max(1, Math.abs(v)));
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what) => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const eq = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;
// the balance after each payment, one month at a time (rate: % per year, compounded monthly)
const after = (b, rate, pay, n) => { for (let k = 0; k < n; k++) b += (b * rate) / 1200 - pay; return b; };

export default {
  "t1-vary-ai-undo-rounding/possible-exact-value/words": (q, T) => {
    const { u, r } = q.params; // round each option half up, in whole steps of u
    return { a: T.optionWhere(q, "a", (v) => eq(Math.floor(v / u + 0.5 + 1e-7) * u, r, 1e-6)) };
  },
  "t1-vary-ai-direct-percentage-error/percentage-error-of-a-report/words": (q, T) => {
    const { v, a } = q.params;
    return { a: only(T, whole(1, 99, (e) => eq(v + (v * e) / 100, a, 1e-6) || eq(v - (v * e) / 100, a, 1e-6)), "percentage") };
  },
  "t1-vary-ai-sensible-result/estimate-then-judge/words": (q, T) => {
    const [a, b, c] = q.params.x.map((v) => Number(v.toPrecision(1))), val = (q.params.x[0] * q.params.x[1]) / q.params.x[2], est = only(T, whole(1, 9999, (e) => eq(e * c, a * b, 1e-6)), "estimate");
    const nums = q.parts[1].answer.options.map((o) => Number(o.replace(/[$\\,]/g, "")));
    return { a: est, b: T.index(only(T, nums.map((v, i) => (Math.abs(v - val) / val < 0.01 && v / est < 1.4 && v / est > 0.7 ? i : -1)).filter((i) => i >= 0), "sensible option")) };
  },
  "t1-vary-ai-guaranteed-pieces/number-that-can-be-guaranteed/words": (q, T) => {
    const { L, p } = q.params; let n = 0; for (let used = p + 0.05; used <= L - 0.5 + 1e-9; used += p + 0.05) n++;
    return { a: T.approx(p + 0.05, 1e-9), b: n };
  },
  "t1-vary-ai-worst-rounding-error/greatest-percentage-error/words": (q, T) => {
    const { u, m } = q.params; let worst = 0; for (let i = 0; i <= 1000; i++) { const x = m - u / 2 + (u * i) / 1000; worst = Math.max(worst, Math.abs(m - x) / x); }
    return { a: near(T, m - u / 2), b: near(T, 100 * worst) };
  },
  "t1-vary-ai-compare-estimates/which-estimate-is-more-accurate/words": (q, T) => {
    const { v, a, w, b } = q.params;
    return { a: near(T, Math.abs((100 * a) / v - 100)), b: T.option(Math.abs(a * w - v * w) < Math.abs(b * v - w * v) ? "first" : "second") };
  },
  "t1-vary-ai-certain-of-speeding/least-speed-and-verdict/words": (q, T) => {
    const { d, t, L } = q.params; let least = Infinity, over = true;
    for (let s = t - 0.5; s <= t + 0.5 + 1e-9; s += 0.01) { const v = d / 1000 / (s / 3600); least = Math.min(least, v); if (v <= L) over = false; }
    return { a: t + 0.5, b: near(T, least, 1e-4), c: T.option(over ? "yes" : "no") };
  },
  "t1-vary-ai-suitable-accuracy/accuracy-justified-by-bounds/words": (q, T) => {
    const { m, v } = q.params, all = []; for (const x of [-0.05, 0, 0.05]) for (const y of [-0.05, 0, 0.05]) all.push((m + x) / (v + y));
    const lo = Math.min(...all), hi = Math.max(...all), two = new Set(all.map((x) => x.toPrecision(2)));
    T.require(two.size === 1 && lo.toPrecision(3) !== hi.toPrecision(3), "agree to two figures only");
    return { a: near(T, lo), b: near(T, hi), c: Number([...two][0]) };
  },
  "t1-vary-ai-rate-from-statement/interest-and-rate-from-balances/table": (q, T) => {
    const { b, p, c } = q.params, r = only(T, whole(1, 400, (k) => eq(b * (1 + k / 10000) - p, c, 1e-6)), "rate") / 100;
    return { a: c + p - b, b: r };
  },
  "t1-vary-ai-solver-entries/number-and-rate-entries/words": (q, T) => {
    let n = 0; for (let t = 1 / q.params.k; t <= q.params.y + 1e-9; t += 1 / q.params.k) n++;
    return { a: n, b: T.option(q.params.r) };
  },
  "t1-vary-ai-payment-large-enough/does-the-debt-fall/words": (q, T) => {
    const { b, r, p } = q.params, e = after(b, 12 * r, p, 1) - b;
    return { a: near(T, e + p), b: T.option(eq(e, 0, 1e-6) ? "same" : e < 0 ? "falls" : "grows") };
  },
  "t1-vary-ai-deposit-for-target/deposit-needed/words": (q, T) => {
    const { T: goal, r, n } = q.params, d = Math.round(100 * T.bisect((d) => after(0, r, -d, n) - goal, 0, goal)) / 100;
    return { a: d, b: near(T, goal - n * d) };
  },
  "t1-vary-ai-how-long-fund-lasts/full-withdrawals-and-remainder/words": (q, T) => {
    const { F, r, w } = q.params, n = whole(1, 400, (k) => after(F, r, w, k) >= 0).filter((k, i) => k === i + 1).pop();
    return { a: n, b: near(T, after(F, r, w, n)) };
  },
  "t1-vary-ai-clear-loan-faster/larger-payment-and-saving/words": (q, T) => {
    const { F, r, y, q: pay } = q.params, p = Math.round(100 * T.bisect((p) => after(F, r, p, 12 * y), 0, F)) / 100;
    let n = 0; while (after(F, r, pay, n + 1) > 0) n++;
    return { a: p, b: n, c: near(T, 12 * y * p - n * pay - after(after(F, r, pay, n), r, 0, 1)) };
  },
  "t1-vary-ai-box-root-choice/roots-that-fit-a-box/words": (q, T) => {
    const { w, l, V } = q.params, x = T.roots((x) => x * (w - 2 * x) * (l - 2 * x) - V, 0.01, 60, 6000), ok = x.filter((v) => w - 2 * v > 0 && l - 2 * v > 0);
    T.require(x.length === 3 && ok.length === 2, "two possible roots"); const R = (v) => Number(v.toPrecision(3));
    return { a: R(x.find((v) => !ok.includes(v))), b: R(Math.max(...ok)) };
  },
  "t1-vary-ai-standard-form-entries/coefficients-to-enter/equation": (q, T) => {
    // read the printed equation, take two points on it, and find the only q and r that fit both
    const { a } = q.params, tex = /equations is \$([^$]*)\$/.exec(q.stem)[1], [lhs, rhs] = tex.split("=");
    const f = (x, y) => { const v = (s) => (s.replace(/\s/g, "").match(/[+-]?[^+-]+/g) || []).reduce((t, m) => { const k = /[xy]/.exec(m), c = m.replace(/[xy]/, ""), n = c === "" || c === "+" ? 1 : c === "-" ? -1 : Number(c); return t + n * (k ? (k[0] === "x" ? x : y) : 1); }, 0); return v(lhs) - v(rhs); };
    const s = a / (f(1, 0) - f(0, 0));
    return { a: Math.round(s * (f(0, 1) - f(0, 0))), b: Math.round(-s * f(0, 0)) };
  },
  "t1-vary-ai-block-dimensions/build-and-solve-a-cubic/words": (q, T) => {
    const { a, b, V } = q.params, f = (x) => x * (x + a) * (x + b), g = (x) => f(x) - x ** 3; // = c x^2 + d x
    const c = (g(2) - 2 * g(1)) / 2;
    return { a: c, b: g(1) - c, c: near(T, only(T, T.roots((x) => f(x) - V, 0, 60), "positive root")) };
  },
  "t1-vary-ai-mixture/amounts-in-a-mixture/words": (q, T) => {
    const { p, q: Q, T: tot, m } = q.params, x = T.bisect((x) => (p * x + Q * (tot - x)) / tot - m, 0, tot);
    const fits = q.parts[0].answer.options.map((o) => { const [, a, b, c] = /\$([\d.]+)x \+ ([\d.]+)y = ([\d.]+)\$/.exec(o.replace(/\\,/g, "")); return eq(Number(a) * x + Number(b) * (tot - x), Number(c), 1e-6); });
    return { a: T.index(only(T, fits.map((v, i) => (v ? i : -1)).filter((i) => i >= 0), "equation that fits")), b: near(T, x), c: near(T, tot - x) };
  },
  "t1-vary-ai-whole-number-root/integer-root-in-context/words": (q, T) => {
    const { k, a, S } = q.params, count = [(n) => { let t = 0; for (let i = 0; i < n; i++) t += n + a; return t; }, (n) => { let t = 0; for (let i = 1; i <= n; i++) for (let j = i + 1; j <= n; j++) t++; return t; }, (n) => { let t = 0; for (let i = 0; i < n; i++) t += 2 * n - a; return t; }][k];
    const n = only(T, whole(1, 60, (n) => count(n) === S), "n");
    return { a: n, b: k === 1 ? n - 1 : S / n };
  },
  "t1-vary-ai-cubic-from-roots/coefficients-from-three-roots/equation": (q, T) => {
    const { r, k } = q.params, f = [];
    for (let b = -14; b <= 14; b++) for (let c = -40; c <= 40; c++) { const d = -(r[0] ** 3 + b * r[0] ** 2 + c * r[0]); if ([r[1], r[2]].every((x) => x ** 3 + b * x * x + c * x + d === 0)) f.push([b, c, d]); }
    const [b, c, d] = only(T, f, "cubic");
    return { a: d, b, c, d: k ** 3 + b * k * k + c * k + d };
  },
  "t1-vary-ai-break-even-range/whole-number-range-for-profit/words": (q, T) => {
    const { a, b, F, p } = q.params, g = (x) => p * x - (a * x ** 3 + b * x + F), ok = whole(1, 400, (x) => g(x) > 0);
    return { a: near(T, T.roots(g, 0, 400, 8000)[0]), b: ok[ok.length - 1], c: ok.length };
  },
  "fn-vary-ai-start-and-limit/initial-and-long-term-values/words": (q, T) => { const { k, a, c } = q.params, f = (t) => c + k / a ** t; return { a: f(0), b: T.approx(f(2000), 1e-6) }; },
  "fn-vary-ai-parabola-symmetry/time-of-greatest-height/words": (q, T) => {
    const { p, q: Q } = q.params, h = (t, L) => t * (L - t), L = T.bisect((L) => h(p, L) - h(Q, L), 0, 200); // h(p) = h(Q) fixes the landing time
    return { a: T.approx(T.extremum((t) => h(t, L), 0, L).x, 1e-4), b: near(T, L) };
  },
  "fn-vary-ai-model-stops/greatest-sensible-input/words": (q, T) => ({ a: whole(0, 400, (t) => q.params.S - q.params.r * t >= 0).pop() }),
  "fn-vary-ai-match-family/family-from-description/words": (q, T) => {
    const s = q.stem, sig = [[/(goes up|falls|grows) .*(by )?\$\d+\$ (euros|centimetres|millimetres)/, "add"], [/\\%/, "times"], [/up and down|rises and falls/, "wave"], [/rises/, "arch"]];
    return { a: T.option((sig.find(([re]) => re.test(s)) || [])[1]) };
  },
  "fn-vary-ai-vertex-model/constant-from-vertex-and-start/words": (q, T) => {
    const { h, k, y0, x } = q.params, a = T.bisect((a) => a * h * h + k - y0, -9, 0);
    // the parabola through the start, the top and the mirror image of the start, by Lagrange's formula
    const L = (x) => (y0 * (x - h) * (x - 2 * h)) / (2 * h * h) - (k * x * (x - 2 * h)) / (h * h) + (y0 * x * (x - h)) / (2 * h * h);
    return { a: near(T, a), b: near(T, L(x)) };
  },
  "fn-vary-ai-change-time-unit/base-for-a-new-time-unit/words": (q, T) => {
    let k = 1; for (let i = 0; i < q.params.n; i++) k *= q.params.b;
    return { a: near(T, k), b: near(T, 100 * Math.abs(k - 1)) };
  },
};
