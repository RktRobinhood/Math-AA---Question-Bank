// Independent verifiers for assets/js/engine/generators/chal-a-1.js: step-by-step simulation, searches,
// numerical limits and coordinates, in place of the formulas the generators use.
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
const rel = (T, v, r = 1e-6) => T.approx(v, r * Math.abs(v));
export default {
  "t1-chal-oil-slick/time-to-clear/words": (q, T) => {
    const { V, t, m, b, q: boats } = q.params, r = root((x) => (Math.PI * x * x * t) / V - 1, 0, 1e5), R = m * r, th = V / (Math.PI * R * R), hours = (extra) => root((h) => (b * Math.PI * R * R * h + (extra * h) / 24) / V - 1, 0, 1e6);
    return { a: rel(T, Math.PI * r * r), b: rel(T, th), c: rel(T, hours(0) / 24), d: rel(T, hours(boats) / 24) };
  },
  "t1-chal-copy-dna/start-from-threshold/words": (q, T) => {
    const { e, a, n, T: goal, m, k, g, end } = q.params, step = (x, p = e) => x + (x * p) / 100, after = (x, c, p) => { for (let i = 0; i < c; i++) x = step(x, p); return x; }, cycles = (x) => { let c = 0; while (x < goal) { x = step(x); c++; } return c; };
    let lo = 1, hi = 1e7; while (hi - lo > 1) { const mid = Math.floor((lo + hi) / 2); if (cycles(mid) <= m) hi = mid; else lo = mid; }
    T.require(cycles(hi) === m, "the second sample can take exactly this number of cycles");
    const f = root((p) => after(after(a, k), g, p) - end, 0, e); T.require(f < e - 5, "the fault lowers the percentage");
    return { a: rel(T, after(a, n)), b: cycles(a), c: hi, d: rel(T, f, 1e-5) };
  },
  "t1-chal-acid-mixture/mix-and-dilute/words": (q, T) => {
    const { p1, p2, V1, V2, p3, w } = q.params, H = (p) => root((h) => -Math.log10(h) - p, 1e-9, 1), pH = (h) => -Math.log(h) / Math.LN10, acid = V1 * H(p1) + V2 * H(p2), mix = acid / (V1 + V2);
    return { a: rel(T, H(p1)), b: rel(T, pH(mix)), c: rel(T, root((x) => pH(acid / (V1 + V2 + x)) - p3, 0, 1e5)), d: rel(T, pH(0.004 / w) - pH(0.004)) };
  },
  "t1-chal-earthquake-energy/largest-possible-magnitude/words": (q, T) => {
    const { M1, m, s, Y, n } = q.params, E = (M) => 10 ** root((x) => x - 4.8 - 1.5 * M, 0, 30); let store = 0; for (let y = 0; y < Y; y++) store += s; for (let i = 0; i < n; i++) store -= E(m);
    let c = 0, sum = 0; while (sum < E(M1)) { sum += E(m); c++; }
    return { a: rel(T, E(M1)), b: rel(T, E(M1) / s), c, d: rel(T, root((M) => E(M) - store, 0, 9)) };
  },
  "t1-chal-simple-or-compound/when-the-lead-changes/words": (q, T) => {
    const { C, s, r, n, T: Y } = q.params, a = [C], b = [C]; for (let y = 1; y <= 60; y++) { a.push(a[y - 1] + (C * s) / 100); let v = b[y - 1]; for (let k = 0; k < 12; k++) v += (v * r) / 1200; b.push(v); }
    const N = whole(1, 60, (y) => b[y] > a[y])[0], lead = a.map((v, y) => v - b[y]), top = Math.max(...lead.slice(0, N));
    T.require(lead[n] > 0, "account A is ahead in part (a)");
    const end = (x) => { let v = C; for (let k = 0; k < 12 * Y; k++) v += (v * x) / 1200; return v; };
    return { a: T.approx(lead[n], 0.0051), b: N, c: only(T, whole(1, N, (y) => lead[y] === top)), d: rel(T, root((x) => end(x) - a[Y], 0, 20)) };
  },
  "t1-chal-replace-the-van/yearly-saving-for-replacement/words": (q, T) => {
    const { C, d, i, n, r, D2 } = q.params, need = (y) => { let o = C, w = C; for (let k = 0; k < y; k++) { o -= (o * d) / 100; w += (w * i) / 100; } return w - o; }, bank = (pay, y) => { let s = 0; for (let k = 0; k < y; k++) { s += pay; s += (s * r) / 100; } return s; };
    return { a: T.approx(need(n), 0.51), b: T.approx(root((x) => bank(x, n) - need(n), 0, C), 0.51), c: whole(1, 40, (y) => bank(D2, y) >= need(y))[0] };
  },
  "t1-chal-theatre-rows/count-the-designs/words": (q, T) => {
    const { a, L, S, pc, a2, lo, hi, S2 } = q.params, tot = (f, d, n) => run(n, f, (x) => x + d).reduce((x, y) => x + y, 0), found = [];
    for (let d = 1; d < 20; d++) for (let n = 2; n < 60; n++) if (a + (n - 1) * d === L && tot(a, d, n) === S) found.push([n, d]);
    T.require(found.length === 1, "one theatre"); const [n, d] = found[0]; let c = 0; for (let k = lo; k <= hi; k++) for (let e = 1; e < 200; e++) if (tot(a2, e, k) === S2) c++;
    return { a: n, b: d, c: whole(1, n, (k) => tot(a, d, k) <= (pc / 100) * S).pop(), d: c };
  },
  "t1-chal-two-coefficients/recover-then-cancel/equation": (q, T) => {
    const { A, B, m } = q.params, mul = (u, v) => { const w = [0, 0, 0, 0]; u.forEach((x, i) => v.forEach((y, j) => { if (i + j < 4) w[i + j] += x * y; })); return w; }, pow = (k, n) => run(n + 1, [1, 0, 0, 0], (w) => mul(w, [1, k]))[n], hits = [];
    for (let n = 1; n <= 40; n++) for (let k = -40; k <= 40; k++) { const w = pow(k, n); if (w[1] === A && w[2] === B) hits.push([n, k]); }
    T.require(hits.length === 1, "one pair"); const [n, k] = hits[0], c = (z) => mul([m, z], pow(k, n))[3];
    return { a: ({ n: N }) => { const K = A / N, f = (x) => (1 + K * x) ** N, h = 1e-3 / Math.abs(K); return (-f(2 * h) + 16 * f(h) - 30 + 16 * f(-h) - f(-2 * h)) / (24 * h * h); }, b: n, c: k, d: only(T, whole(-500, 500, (z) => c(z) === 0)) };
  },
  "t1-chal-interest-by-hand/estimate-compound-interest/words": (q, T) => {
    const { n, r, C, w } = q.params, c = (k) => T.nCr(n, k), four = (x) => c(0) + c(1) * x + c(2) * x * x + c(3) * x ** 3, est = C * four(r / 100), real = run(n + 1, C, (v) => v + (v * r) / 100)[n];
    T.require(est < real && real - est < 0.01 * real, "a good estimate");
    return { a: ({ x }) => four(x), b: T.approx(est, 1e-6), c: near(T, root((R) => (c(2) * R) / 100 - (w / 100) * c(1), 0.001, 100)) };
  },
  "t1-chal-neighbouring-coefficients/ratio-of-neighbours/equation": (q, T) => {
    const { T: t, k, m } = q.params, hits = []; for (let n = 2; n <= 60; n++) for (let r = 0; r + 2 <= n; r++) if (eq(T.nCr(n, r) * k ** r * t[1], T.nCr(n, r + 1) * k ** (r + 1) * t[0]) && eq(T.nCr(n, r + 1) * k ** (r + 1) * t[2], T.nCr(n, r + 2) * k ** (r + 2) * t[1])) hits.push(n);
    const c = whole(0, m, () => true).map((i) => T.nCr(m, i) * k ** i), top = Math.max(...c);
    // binomial coefficients at values that are not whole numbers, through the logarithm of the gamma function
    const lg = (z) => { let s = 0; while (z < 12) { s -= Math.log(z); z++; } return s + (z - 0.5) * Math.log(z) - z + 0.5 * Math.log(2 * Math.PI) + 1 / (12 * z) - 1 / (360 * z ** 3) + 1 / (1260 * z ** 5); }, C = (n, r) => lg(n + 1) - lg(r + 1) - lg(n - r + 1);
    return { a: ({ n, r }) => (Math.exp(C(n, r + 1) - C(n, r)) * k ** (r + 1)) / k ** r, b: only(T, hits), c: only(T, whole(0, m, (i) => c[i] === top)) };
  },
  "t1-chal-consecutive-integers/count-the-sums/equation": (q, T) => {
    const { k, N } = q.params, sum = (n) => run(k, n, (x) => x + 1).reduce((a, b) => a + b, 0), rem = new Set([3, 8, 17, 41].map((n) => sum(n) % k)); T.require(rem.size === 1, "always the same remainder");
    let ways = 0; for (let s = 1; s < N; s++) { let t = s, x = s; while (t < N) t += ++x; if (t === N) ways++; }
    return { a: ({ n }) => sum(n), b: [...rem][0], d: ways };
  },
  "t1-chal-collapsing-sum/sum-from-an-identity/equation": (q, T) => {
    const { a, d, m, F } = q.params, S = (k) => { let s = 0; for (let i = 0; i < k; i++) s += 1 / ((a + i * d) * (a + (i + 1) * d)); return s; }, g = F[0] / F[1]; let c = 0; while (S(c) <= g + 1e-12) c++;
    return { a: ({ n }) => 1 / n - 1 / (n + d), b: near(T, S(m), 1e-9), c, d: T.approx(S(200000), 1e-5) };
  },
  "t1-chal-reversed-number-trick/explain-the-trick/words": (q, T) => {
    const { k, s, first, j0 } = q.params, seen = new Set(), ok = []; const told = first ? k - 1 : 10 - k;
    for (let x = 100; x < 1000; x++) { const [a, b, c] = String(x).split("").map(Number); if (c < 1 || a <= c + 1) continue; const v = x - Number(`${c}${b}${a}`); T.require(String(v)[1] === "9", "middle digit 9"); if (Number(String(v)[first ? 0 : 2]) === told) { seen.add(v); if (a + b + c === s) ok.push(x); } }
    return { a: ({ a }) => 100 * a + 50 + j0 - (100 * j0 + 50 + a), c: only(T, [...seen]), d: ok.length };
  },
  "t1-chal-logs-of-a-sequence/product-through-logs/equation": (q, T) => {
    const { b, k, q: e, m, c } = q.params, lg = (x, B) => Math.log(x) / Math.log(B), u = run(60, b ** k, (x) => x * b ** e); let P = 1, n = 0; do { P *= u[n++]; } while (P <= 1 + 1e-9);
    return { a: ({ n: N }) => lg(b ** k * (b ** e) ** (N - 1), b), b: near(T, u.slice(0, m).reduce((s, x) => s + lg(x, b), 0)), c: n, d: near(T, u.slice(0, m).reduce((s, x) => s + lg(x, b ** c), 0)) };
  },
};
