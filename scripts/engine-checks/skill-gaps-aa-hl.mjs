// Independent verifiers for assets/js/engine/generators/skill-gaps-aa-hl.js: complex arithmetic,
// numerical derivatives and integrals, direct sums and brute-force searches in place of the
// identities, reduction formulae and coefficient relations that the generators use.
const near = (T, v, rel = 1e-5) => T.approx(v, rel * Math.max(1, Math.abs(v)));
const key = (T, q, label, want) => T.optionWhere(q, label, (k) => k === want);
const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
const add = ([a, b], [c, d]) => [a + c, b + d];
const cis = (t) => [Math.cos(t), Math.sin(t)];
const cpow = (z, n) => { let w = [1, 0]; for (let i = 0; i < n; i++) w = mul(w, z); return w; };
const whole = (from, to, test) => { for (let x = from; x <= to; x++) if (test(x)) return x; return NaN; };
// solve a small linear system by elimination
const solve = (A, b) => { const m = A.map((r, i) => [...r, b[i]]), n = b.length; for (let c = 0; c < n; c++) { let p = c; for (let r = c; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r; [m[c], m[p]] = [m[p], m[c]]; for (let r = 0; r < n; r++) if (r !== c) { const f = m[r][c] / m[c][c]; for (let k = c; k <= n; k++) m[r][k] -= f * m[c][k]; } } return m.map((r, i) => r[n] / r[i]); };

export default {
  "t1-gap-roots-of-unity/sum-and-product/equation": (q, T) => {
    const { n, k, c, a } = q.params, w = cis((2 * Math.PI) / n);
    let sum = [c, 0], prod = [1, 0];
    for (let r = 1; r < n; r++) { sum = add(sum, cpow(w, r)); const z = cpow(w, r); prod = mul(prod, [a - z[0], -z[1]]); }
    T.require(Math.abs(sum[1]) < 1e-9 && Math.abs(prod[1]) < 1e-6, "real results");
    return { a: near(T, cpow(w, n * k)[0]), c: near(T, sum[0]), d: near(T, prod[0]) };
  },
  "t1-gap-de-moivre-identity/multiple-angle-coefficients/equation": (q, T) => {
    const { n, f, p, q: d } = q.params, cos = f === "cos", F = cos ? Math.cos : Math.sin;
    // fit the powers with the parity of n through sampled angles
    const pw = cos ? (n % 2 ? [n, n - 2, n - 4] : [n, n - 2, n - 4]).filter((x) => x >= 0) : [n, n - 2, n - 4].filter((x) => x >= 0);
    const ts = [0.3, 0.7, 1.1].slice(0, pw.length), co = solve(ts.map((t) => pw.map((e) => F(t) ** e)), ts.map((t) => F(n * t)));
    // coefficient in the binomial expansion, by picking which factors supply i sin
    let count = 0; const pick = cos ? 2 : 1; for (let s = 0; s < 1 << n; s++) if ([...s.toString(2)].filter((x) => x === "1").length === pick) count++;
    const th = cos ? Math.acos(p / d) : Math.asin(p / d);
    return { a: cos ? -count : count, b: near(T, co[0]), c: near(T, F(n * th), 1e-9) };
  },
  "t1-gap-euler-powers/linearise-then-integrate/equation": (q, T) => {
    const { n, f, k } = q.params, F = f === "cos" ? Math.cos : Math.sin, m = n - 2;
    // Fourier coefficient of (2f)^n
    const c = T.integrate((t) => (2 * F(t)) ** n * Math.cos(m * t), 0, 2 * Math.PI) / (m === 0 ? 2 * Math.PI : Math.PI);
    return { a: key(T, q, "a", "ok"), b: near(T, c), c: near(T, T.integrate((t) => k * F(t) ** n, 0, Math.PI / 2)) };
  },
  "t1-gap-induction-derivative/nth-derivative-proof/equation": (q) => {
    const { a, b, n } = q.params;
    // coefficients of the Maclaurin series: nth derivative at zero is n! times the coefficient of x^n
    const fact = (m) => (m < 2 ? 1 : m * fact(m - 1)), e = (m) => (m < 0 ? 0 : a ** m / fact(m)), d = (m) => Math.round(fact(m) * (b * e(m) + e(m - 1)));
    return { a: d(1), c: d(n) };
  },
  "t1-gap-induction-inequality/find-start-then-prove/equation": (q, T) => {
    const { a, b, c } = q.params, N = whole(1, 30, (n) => a ** n - b * n - c > 0);
    for (let n = N; n < N + 12; n++) T.require(a ** n > b * n + c && a * (b * n + c) > b * (n + 1) + c, "inequality and the inductive step hold from N on");
    return { a: N };
  },
  "t1-gap-conjecture/conjecture-then-prove/equation": (q, T) => {
    const { a, d } = q.params, S = (n) => T.sum(T.range(1, n), (r) => 1 / ((a + (r - 1) * d) * (a + r * d)));
    const p = whole(1, 200, (v) => T.close(1 / (v + a * a), S(1), 1e-12));
    for (const n of [2, 3, 7, 20]) T.require(T.close(n / (p * n + a * a), S(n), 1e-10), "the conjecture is true");
    return { a: near(T, S(2), 1e-9), b: p };
  },
  "fn-gap-polynomial-from-roots/coefficients-from-roots/words": (q, T) => {
    const { a, b, r } = q.params, zs = [[a, b], [r, 0]], rows = [], rhs = [];
    // P(z) = 0 at the two given zeros: three real equations for B, C, D
    for (const z of zs) { const z2 = mul(z, z), z3 = mul(z2, z); for (const i of [0, 1]) if (!(i === 1 && z[1] === 0)) { rows.push([z2[i], z[i], i ? 0 : 1]); rhs.push(-z3[i]); } }
    const [B, C, D] = solve(rows, rhs);
    return { a: key(T, q, "a", "conj"), b: near(T, B), c: near(T, C), d: near(T, D) };
  },
  "fn-gap-root-property/roots-in-sequence/words": (q, T) => {
    const { p, q: c } = q.params, hits = [];
    // try every arithmetic triple of integers and match the two printed coefficients
    for (let m = -12; m <= 12; m++) for (let d = 1; d <= 12; d++) { const [x, y, z] = [m - d, m, m + d]; if (-(x + y + z) === p && x * y + y * z + z * x === c) hits.push([m, d, -x * y * z]); }
    T.require(hits.length === 1, "one arithmetic triple");
    return { a: hits[0][0], b: hits[0][1], c: hits[0][2] === 0 ? 0 : hits[0][2] };
  },
  "fn-gap-polynomial-graph/stationary-values-and-intersections/equation": (q, T) => {
    const { a, b, c, d } = q.params, f = (x) => a * x ** 3 + b * x * x + c * x + d, turn = T.roots((x) => T.deriv(f, x, 1e-3), -15, 15), ys = turn.map(f);
    T.require(turn.length === 2, "two turning points");
    return { a: near(T, T.roots(f, -25, 25).at(-1)), b: near(T, ys[0]), c: near(T, ys[1]), d: T.range(Math.round(ys[1]) - 3, Math.round(ys[0]) + 3).filter((k) => T.roots((x) => f(x) - k, -20, 20, 401).length === 3).length };
  },
  "t3-gap-reciprocal-ratios/ratios-in-a-quadrant/equation": (q, T) => {
    const { X, Y, bySec } = q.params, t = Math.atan2(Y, X);
    return { a: near(T, Math.cos(t) / Math.sin(t)), b: near(T, bySec ? 1 / Math.sin(t) : 1 / Math.cos(t)), c: near(T, 1 / Math.tan(2 * t)) };
  },
  "t3-gap-prove-identity/prove-then-solve/equation": (q, T) => {
    const { id, k, rhs } = q.params, L = { "tan-half": (x) => Math.sin(2 * k * x) / (1 + Math.cos(2 * k * x)), "cot-half": (x) => Math.sin(2 * k * x) / (1 - Math.cos(2 * k * x)), "tan-cot": (x) => Math.tan(k * x) + 1 / Math.tan(k * x) }[id];
    const value = { "\\sqrt{3}": Math.sqrt(3), "1": 1, "\\dfrac{\\sqrt{3}}{3}": 1 / Math.sqrt(3), "4": 4, "\\dfrac{4\\sqrt{3}}{3}": 4 / Math.sqrt(3), "2\\sqrt{2}": Math.sqrt(8) }[rhs];
    return { b: near(T, T.roots((x) => L(x) - value, 1e-6, Math.PI / (2 * k) - 1e-6)[0]) };
  },
  "t3-gap-vector-proof/parallel-and-ratio/words": (q, T) => {
    const { m, n } = q.params, A = [5, 1], B = [2, 7], mix = (P, Q, s) => P.map((x, i) => x + s * (Q[i] - x));
    const Mp = mix([0, 0], A, m / (m + n)), N = mix(B, A, m / (m + n)), area = (P, Q, R) => Math.abs((Q[0] - P[0]) * (R[1] - P[1]) - (Q[1] - P[1]) * (R[0] - P[0])) / 2;
    T.require(Math.abs((N[0] - Mp[0]) * B[1] - (N[1] - Mp[1]) * B[0]) < 1e-9, "MN is parallel to OB");
    return { a: near(T, solve([[A[0], B[0]], [A[1], B[1]]], N)[0]), c: near(T, area(A, Mp, N) / area(A, [0, 0], B)) };
  },
  "t3-gap-line-forms/cartesian-to-point-and-parameter/equation": (q, T) => {
    const { A, D, t } = q.params, z = A[2] + t * D[2], onLine = (p) => { const r = p.map((x, i) => (x - A[i]) / D[i]); return Math.abs(r[0] - r[2]) < 1e-9 && Math.abs(r[1] - r[2]) < 1e-9; };
    const find = (zz) => { for (let x = -60; x <= 60; x++) for (let y = -60; y <= 60; y++) if (onLine([x, y, zz])) return [x, y]; return [NaN, NaN]; };
    const parse = (text) => [...text.matchAll(/begin\{pmatrix\} (.*?) \\end/g)].map((m) => m[1].split(" \\\\ ").map(Number));
    const Q = find(z);
    return { a: T.optionWhere(q, "a", (_, i, text) => { const [p, d] = parse(text); return [0, 1].every((s) => onLine(p.map((x, j) => x + s * d[j]))); }), b: Q[0], c: Q[1], d: find(0)[0] };
  },
  "t5-gap-reduction-formula/derive-and-apply/equation": (q, T) => {
    const { mode, k } = q.params, F = { exp: (n) => T.integrate((x) => x ** n * Math.exp(x), 0, k), decay: (n) => T.integrate((x) => x ** n * Math.exp(-x), 0, k), log: (n) => T.integrate((x) => Math.log(x) ** n, 1, Math.exp(k), 20000) }[mode];
    const v = Math.exp(mode === "decay" ? -k : k);
    // the integer constants are the values of the antiderivative at the lower limit
    const c2 = mode === "decay" ? 2 : -2;
    const pairs = T.range(-60, 60).filter((a) => Math.abs(a * v + c2 - F(2)) < 1e-4);
    T.require(pairs.length === 1, "one integer coefficient");
    return { b: pairs[0], c: near(T, (F(3) - 6) / v, 1e-4) };
  },
};
