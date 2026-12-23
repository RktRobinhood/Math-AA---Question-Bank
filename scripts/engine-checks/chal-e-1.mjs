// Independent verifiers for assets/js/engine/generators/chal-e-1.js: graphs are read by bisection, tables are expanded
// into lists, tests are recomputed from raw data with numerical integrals, and optima are found by searching.
const near = (T, v, r = 1e-5) => T.approx(v, r * Math.max(1, Math.abs(v)));
const abs = (T, v, r = 1e-4) => T.approx(v, r * Math.abs(v));
const ints = (a, b, f) => { const r = []; for (let x = a; x <= b; x++) if (f(x)) r.push(x); return r; };
const one = (T, l, w) => { T.require(l.length === 1, `one ${w}, found ${l.length}`); return l[0]; };
const least = (T, f, max, w) => { for (let n = 1; n <= max; n++) if (f(n)) return n; T.require(false, `no ${w}`); };
const nums = (row) => row.slice(1).map((s) => String(s).replace(/[$\\,]/g, "")).filter((s) => s !== "–").map(Number);
const lg = (z) => { let s = 0; while (z < 9) { s -= Math.log(z); z += 1; } return s + (z - 0.5) * Math.log(z) - z + 0.5 * Math.log(2 * Math.PI) + 1 / (12 * z) - 1 / (360 * z ** 3); };
const chiTail = (T, x, k) => T.integrate((u) => { const t = Math.exp(u); return Math.exp((k / 2) * u - t / 2 - (k / 2) * Math.log(2) - lg(k / 2)); }, Math.log(x), Math.log(200), 4000);
const tail = (T, t, v) => 0.5 - T.integrate((u) => Math.exp(lg((v + 1) / 2) - lg(v / 2)) / Math.sqrt(v * Math.PI) * (1 + (u * u) / v) ** (-(v + 1) / 2), 0, t, 2000);
const P = (T, x, m, s) => T.normalCdf((x - m) / s);
const pear = (T, x, y) => { const n = x.length, S = T.sum, sxy = S(x.map((v, i) => v * y[i])) - (S(x) * S(y)) / n, q = (z) => S(z.map((v) => v * v)) - S(z) ** 2 / n; return sxy / Math.sqrt(q(x) * q(y)); };
const spear = (T, x, y) => { const pos = (z) => { const s = [...z].sort((a, b) => a - b); return z.map((v) => s.indexOf(v) + 1); }, a = pos(x), b = pos(y), n = x.length; return 1 - (6 * T.sum(a.map((v, i) => (v - b[i]) ** 2))) / (n * (n * n - 1)); };
const tstat = (T, a, b) => { const v = (z) => { const m = T.mean(z); return T.sum(z.map((x) => (x - m) * (x - m))); }, d = a.length + b.length - 2, s = Math.sqrt((v(a) + v(b)) / d); return (T.mean(a) - T.mean(b)) / (s * Math.sqrt(1 / a.length + 1 / b.length)); };

export default {
  "t4-chal-two-services/graph-against-table/graph": (q, T) => {
    const { n, m, T: t } = q.params, fn = q.graph.functions[0].fn, top = q.graph.x[1], at = (c) => T.bisect((x) => T.evalGraph(fn, x) - c, 0, top), five = nums(q.table.rows[0]), [q1, q2, q3] = [n / 4, n / 2, (3 * n) / 4].map(at), i = five.indexOf(t);
    T.require(five.every((v, j) => !j || v > five[j - 1]) && i > 0 && i < 4 && Math.abs(q3 - q1 - five[3] + five[1]) > 1 && Math.abs(q2 - five[2]) > 0.5, "clear comparison");
    const over = n - T.evalGraph(fn, t) + m * (1 - i / 4), lo = q2 < five[2], ti = q3 - q1 < five[3] - five[1];
    return { a: near(T, q3 - q1), b: five[3] + 1.5 * (five[3] - five[1]), c: T.optionWhere(q, "c", (_, j, s) => /lower median/.test(s) === lo && /less spread/.test(s) === ti), d: abs(T, (100 * over) / (n + m)) };
  },
  "t4-chal-lost-frequencies/frequencies-then-quartile-and-pair/table": (q, T) => {
    const { L, W, n, m, k, known: [a, c, e] } = q.params, make = (p) => [a, p, c, n - a - c - e - p, e], list = (f) => f.flatMap((v, i) => Array(v).fill(L + W * i + W / 2)), p = one(T, ints(1, n - a - c - e - 1, (x) => Math.abs(T.mean(list(make(x))) - m) < 1e-9), "p"), f = make(p);
    const cum = (x) => T.sum(f.map((v, i) => v * Math.min(1, Math.max(0, (x - L - W * i) / W)))), v = list(f), big = v.map((x) => x > L + 3 * W); let both = 0, any = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { if (big[i] && big[j]) both++; if (big[i] || big[j]) any++; }
    const g = [...f]; g[4] -= k; g[0] += k; T.require(g[4] > 0, "enough values"); return { a: p, b: abs(T, T.bisect((x) => cum(x) - 0.75 * n, L, L + 5 * W)), c: abs(T, both / any), d: near(T, T.mean(v) - T.mean(list(g))) };
  },
  "t4-chal-is-it-normal/test-a-normal-model/table": (q, T) => {
    const { m, s, o, q: g, j } = q.params, n = T.sum(o), b = [-Infinity, m - 1.5 * s, m - s / 2, m + s / 2, m + 1.5 * s, Infinity], F = (x) => (x === Infinity ? 1 : x === -Infinity ? 0 : P(T, x, m, s)), e = o.map((_, i) => n * (F(b[i + 1]) - F(b[i]))), x2 = T.sum(o.map((v, i) => (v * v) / e[i])) - n, p = chiTail(T, x2, 4); T.require(e.every((v) => v > 5), "expected over 5");
    const dl = o[0] - e[0], dh = o[4] - e[4]; T.require(Math.min(Math.abs(dl), Math.abs(dh)) > 1.5, "clear pattern");
    return { a: abs(T, T.bisect((x) => 1 - P(T, x, m, s) - g / 100, m - 5 * s, m + 5 * s), 1e-5), b: abs(T, e[j]), c: abs(T, p, 1e-3), d: T.option(p < 0.05), e: T.optionWhere(q, "e", (_, i, t) => (/fewer.*and/.test(t.split(" and ")[0] + " and") ? dl < 0 : dl > 0) && (/fewer/.test(t.split(" and ")[1]) ? dh < 0 : dh > 0)) };
  },
  "t4-chal-two-machines/accept-reject-and-profit/words": (q, T) => {
    const { q: g, t, sA, mB, sB, lo, hi, bx, k, a, c } = q.params, bad = (m, s) => 1 - T.integrate((x) => T.normalPdf((x - m) / s) / s, lo, hi), w = g / 100, A = bad(t, sA), B = bad(mB, sB), r = w * A + (1 - w) * B; let two = 0; for (let x = 2; x <= bx; x++) two += T.binomPmf(bx, r, x);
    const profit = (N, x, cost) => N * ((1 - x) * a - x * c) - cost; return { a: abs(T, A), b: abs(T, 1 - (w * A) / r), c: abs(T, two), d: abs(T, T.bisect((N) => profit(N, w * A, k) - profit(N, r, 0), 1, 40000), 1e-4) };
  },
  "t4-chal-ranks-and-line/two-coefficients-and-a-correction/table": (q, T) => {
    const { X, Y, g, s } = q.params, r = pear(T, X, Y), rs = spear(T, X, Y); T.require(Math.abs(Math.abs(rs) - Math.abs(r)) > 0.03, "clear difference");
    const top = Math.max(...Y) + 50, ok = ints(Y[g] + 1, top, (v) => { const Z = [...Y]; Z[g] = v; return new Set(Z).size === Z.length && Z.every((u, i) => Z.every((w, j) => (w > u) === (Y[j] > Y[i]))); });
    const hi = Math.max(...ok);
    return { a: abs(T, rs), b: abs(T, r), c: T.optionWhere(q, "c", (_, i, t) => / tends to increase/.test(t) === r > 0 && /The order of the values shows a stronger/.test(t) === Math.abs(rs) > Math.abs(r)), d: hi, e: abs(T, spear(T, [...X, 1e6], [...Y, s > 0 ? -1e6 : 1e6])) };
  },
  "t4-chal-timing-mistake/t-test-after-a-correction/table": (q, T) => {
    const { a, b, c, yes } = q.params, v = a.length + b.length - 2, p = tail(T, tstat(T, a, b), v); T.require(nums(q.table.rows[0]).join() === a.join() && nums(q.table.rows[1]).join() === b.join(), "table");
    const t0 = tstat(T, a, b), ch = { "Add $5$ to every value in both": [a.map((x) => x + 5), b.map((x) => x + 5), 1], "Change the unit": [a.map((x) => x / 10), b.map((x) => x / 10), 1], "Give the name": [b, a, -1], "Add $5$ to every value in group $2$": [a, b.map((x) => x + 5), 1], "Multiply every": [a.map((x) => 2 * x), b, 1] };
    return { a: abs(T, p, 1e-3), b: T.option(p < 0.05), c: least(T, (k) => k / 100 > 2 * p, 100, "level"), d: abs(T, tail(T, tstat(T, a.map((x) => x - c), b), v), 1e-3), e: T.optionWhere(q, "e", (_, i, s) => { const k = Object.keys(ch).find((h) => s.startsWith(h)); return !!k && Math.abs(ch[k][2] * tstat(T, ch[k][0], ch[k][1]) - t0) < 1e-9; }) };
  },
  "t4-chal-bigger-survey/scale-the-table/table": (q, T) => {
    const { t, i, j } = q.params, stat = (k) => { const m = t.map((r) => r.map((v) => k * v)), R = m.map((r) => T.sum(r)), C = m[0].map((v, c) => v + m[1][c]), N = T.sum(R); return N * (T.sum(m.flatMap((r, a) => r.map((v, c) => (v * v) / (R[a] * C[c])))) - 1); }, ppl = t.flatMap((r, a) => r.flatMap((v, c) => Array(v).fill([a, c]))), N = ppl.length;
    let same = 0; for (let x = 0; x < N; x++) for (let y = 0; y < x; y++) if (ppl[x][1] === ppl[y][1]) same++; T.require(stat(1) < 5.991, "not rejected at first");
    return { a: abs(T, (ppl.filter(([a]) => a === i).length / N) * ppl.filter(([, c]) => c === j).length), b: abs(T, chiTail(T, stat(1), 2), 1e-3), c: abs(T, (2 * same) / N / (N - 1)), d: least(T, (k) => stat(k) > 5.991, 60, "factor") };
  },
  "t5-chal-beam-on-a-curve/chord-limit-and-tangent/words": (q, T) => {
    const { A, b, c, p, dd } = q.params, y = (x) => c + x * (b - x / A), g = T.deriv(y, p, 1e-3), t = (x) => y(p) + g * (x - p); return { a: near(T, y(p + 1) - y(p), 1e-9), b: near(T, g, 1e-6), c: ({ x, y: v }) => v - t(x), d: near(T, T.bisect((h) => t(p + h) - y(p + h) - dd, 0, 60), 1e-4) };
  },
  "t5-chal-behind-the-hill/tangent-from-outside-point/words": (q, T) => {
    const { d, A, H0, b, away } = q.params, y = (x) => H0 - (x * x) / A, w = Math.sqrt(H0 * A), view = (D) => T.extremum((x) => y(x) / (x + D), -w, w, "max", 4000), v = view(d), ht = (D) => view(D).value * (b + D); T.require(b > w && d > w, "outside the hill");
    const e = away ? 1 : -1, z = ht(d + e) - ht(d); return { a: ({ a }) => T.deriv(y, -a, 1e-3), b: T.approx(-v.x, 1e-2), c: abs(T, ht(d)), d: T.option(z > 1e-6 ? "up" : z < -1e-6 ? "dn" : "same") };
  },
  "t5-chal-cost-of-speed/least-cost-with-a-limit/words": (q, T) => {
    const { w, c, L, S } = q.params, trip = (v, km) => (km / v) * w + km * c * v * v, best = T.extremum((v) => trip(v, 100), 2, 200, "min", 6000), lim = T.extremum((v) => trip(v, S), 2, L, "min", 4000);
    return { a: ({ v }) => trip(v, 1), b: abs(T, best.x, 1e-3), c: abs(T, lim.value, 1e-3), d: abs(T, T.bisect((k) => w / (L + 1e-3) + k * (L + 1e-3) ** 2 - w / (L - 1e-3) - k * (L - 1e-3) ** 2, 0, 9 * c), 1e-3) };
  },
  "t5-chal-cubic-from-turning-points/coefficients-solutions-and-domain/equation": (q, T) => {
    const { p, q: r, c, L } = q.params, sol = []; for (let a = -60; a <= 60; a++) for (let b = -200; b <= 200; b++) if (3 * p * p + 2 * a * p + b === 0 && 3 * r * r + 2 * a * r + b === 0) sol.push([a, b]); const [a, b] = one(T, sol, "pair"), f = (x) => ((x + a) * x + b) * x + c, rt = (k) => T.roots((x) => f(x) - k, -30.013, 30.027, 6000).length;
    T.require(f(L) < f(p), "start of the domain"); let w = p + 0.01; while (f(w) < f(p)) w += 0.01; const s = T.extremum(f, p, r + 1, "min").value; T.require(rt(s + 0.01) === 3 && rt(s - 0.01) === 1, "three solutions");
    return { a, b: near(T, s, 1e-4), c: rt(c), d: near(T, T.bisect((x) => f(x) - f(p), w - 0.02, w + 0.02), 1e-5) };
  },
  "t5-chal-how-many-strips/error-of-trapezoidal-rule/words": (q, T) => {
    const { T: zero, S: end, k, ty, e } = q.params, f = (t) => k * t ** ty * (zero - t), tr = (n) => { let s = 0; for (let i = 0; i < n; i++) s += ((f((end * i) / n) + f((end * (i + 1)) / n)) / 2) * (end / n); return s; }, I = T.integrate(f, 0, end); T.require(Math.abs((I - tr(4)) / (I - tr(8)) - 4) < 1e-6, "error is divided by 4");
    let n = 4; while (I - tr(n) >= e) n *= 2; return { a: abs(T, tr(4)), b: abs(T, I), c: abs(T, (100 * (I - tr(4))) / I), d: n };
  },
  "t5-chal-curve-that-touches-the-axis/function-from-derivative-and-area/equation": (q, T) => {
    const { fp } = q.params, g = (x) => T.poly(fp, x), rt = T.roots(g, -60.013, 60.027, 9000), x0 = one(T, rt.filter((x) => g(x + 0.1) > 0), "turning point"), f = (x) => T.integrate(g, x0, x, 200), oth = one(T, T.roots(f, -40.013, 40.027, 900).filter((x) => Math.abs(x - x0) > 0.5), "other crossing");
    T.require(f((x0 + oth) / 2) > 0, "region above the axis"); return { a: near(T, x0), b: ({ x }) => f(x), c: abs(T, Math.abs(T.integrate(f, x0, oth, 200)), 1e-3), d: near(T, T.extremum(g, -60, 60, "min", 6000).value, 1e-4) };
  },
};
