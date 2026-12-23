// Independent verifiers for assets/js/engine/generators/vary-c-2.js: brute-force search, numerical calculus and
// direct arithmetic on the raw parameters, in place of the algebra the generators use.
const near = (T, v, rel = 1e-5) => T.approx(v, rel * Math.max(1, Math.abs(v)));
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what = "value") => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const simpson = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; };
const slope = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
const bisect = (f, a, b) => { let u = f(a); for (let i = 0; i < 100; i++) { const m = (a + b) / 2, v = f(m); if (u * v <= 0) b = m; else { a = m; u = v; } } return (a + b) / 2; };
const eq = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), len = (a) => Math.hypot(...a);
const pairs = (lo, hi, test) => { const f = []; for (let a = lo; a <= hi; a++) for (let b = lo; b <= hi; b++) if (test(a, b)) f.push([a, b]); return f; };
// complex numbers as [re, im]
const mul = (z, w) => [z[0] * w[0] - z[1] * w[1], z[0] * w[1] + z[1] * w[0]], add = (z, w) => [z[0] + w[0], z[1] + w[1]], pol = (r, t) => [r * Math.cos(t), r * Math.sin(t)], arg = (z) => Math.atan2(z[1], z[0]), same = (z, w, tol = 1e-7) => Math.hypot(z[0] - w[0], z[1] - w[1]) < tol;
const mean = (f, n = 4000) => { let s = 0; for (let i = 0; i < n; i++) s += f(((i + 0.5) * 2 * Math.PI) / n); return s / n; };
const PI = Math.PI;
// all complex roots of a polynomial, highest power first (Durand-Kerner)
const croots = (c) => { const n = c.length - 1; let z = whole(0, n - 1, () => true).map((k) => pol(1.7, 0.4 + (2 * PI * k) / n)); for (let it = 0; it < 500; it++) z = z.map((x, i) => { let p = [c[0], 0]; for (let j = 1; j <= n; j++) p = add(mul(p, x), [c[j], 0]); let d = [c[0], 0]; z.forEach((y, j) => { if (j !== i) d = mul(d, [x[0] - y[0], x[1] - y[1]]); }); const D = dot(d, d) || 1e-30; const q = mul(p, [d[0] / D, -d[1] / D]); return [x[0] - q[0], x[1] - q[1]]; }); return z; };
const csum = (z) => z.reduce(add, [0, 0])[0], cprod = (z) => z.reduce(mul, [1, 0])[0];
const at = (c, x) => c.reduce((s, v) => s * x + v, 0);
// vectors in space: vector product, a + k b, area of a triangle from its sides, distance to a plane along its normal
const X3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], P3 = (a, b, k = 1) => a.map((x, i) => x + k * b[i]);
const tri = (A, B, C) => { const a = len(P3(B, C, -1)), b = len(P3(A, C, -1)), c = len(P3(A, B, -1)), h = (a + b + c) / 2; return Math.sqrt(Math.max(0, h * (h - a) * (h - b) * (h - c))); };
const planeDist = (T, n, d, Q) => { const s = bisect((s) => dot(n, P3(Q, n, s)) - d, -900, 901); return Math.abs(s) * len(n); };

export default {
  "t1-vary-undo-power/base-from-power/equation": (q, T) => {
    const { n, R, t } = q.params, r = only(T, whole(1, 200, (r) => r ** n === R)), w = pol(R, t * PI);
    const th = only(T, T.roots((x) => { const z = pol(r ** n, n * x); return z[0] * w[1] - z[1] * w[0]; }, 0.001, PI / 2 - 0.001, 3000).filter((x) => same(pol(r ** n, n * x), w, 1e-5)));
    return { a: r, b: near(T, th) };
  },
  "t1-vary-root-circle/radius-and-spacing/equation": (q, T) => {
    const { n, R, t } = q.params, r = bisect((x) => x ** n - R, 0, 50), as = T.roots((x) => Math.sin(n * x - t * PI), 0.0001, 2 * PI + 0.0001, 6000).filter((x) => Math.cos(n * x - t * PI) > 0);
    T.require(as.length === n, "n solutions");
    return { a: near(T, r), b: near(T, as[1] - as[0]) };
  },
  "t1-vary-possible-root-list/choose-root-list/equation": (q, T) => ({ a: T.optionWhere(q, "a", (rs) => { let p = [[1, 0]]; for (const r of rs) p = [...p, [0, 0]].map((c, i) => add(c, i ? mul(p[i - 1], [-r[0], -r[1]]) : [0, 0])); return rs.length === q.params.deg && p.every((c) => Math.abs(c[1]) < 1e-9); }) }),
  "t1-vary-equation-from-root-plot/power-and-constant/graph": (q, T) => {
    const { pts } = q.params, pw = (z, n) => { let w = [1, 0]; for (let i = 0; i < n; i++) w = mul(w, z); return w; };
    const n = whole(1, 9, (n) => pts.every((z) => same(pw(z, n), pw(pts[0], n), 1e-2)))[0];
    T.require(n === pts.length, "all the solutions are shown");
    return { a: n, b: T.approx(Math.round(pw(pts[0], n)[0]), 1e-9) };
  },
  "t1-vary-power-plus-conjugate-power/real-sum-of-powers/equation": (q, T) => {
    const { t, n, r } = q.params, z = pol(r, t * PI); let w = [1, 0], v = [1, 0]; for (let i = 0; i < n; i++) { w = mul(w, z); v = mul(v, [z[0], -z[1]]); }
    return { a: near(T, arg(w)), b: near(T, w[0] + v[0]) };
  },
  "t1-vary-square-of-roots/next-root-by-rotation/words": (q, T) => {
    const { a, b } = q.params, p4 = (z) => mul(mul(z, z), mul(z, z)), w = p4([a, b]);
    const o = pairs(-8, 8, (x, y) => same(p4([x, y]), w)); T.require(o.length === 4, "four corners");
    const z = only(T, o.filter((z) => a * z[1] - b * z[0] > 0 && a * z[0] + b * z[1] === 0));
    return { a: z[0], b: z[1], c: dot([z[0] - a, z[1] - b], [z[0] - a, z[1] - b]) };
  },
  "t1-vary-cube-root-of-unity/simplify-with-omega/equation": (q, T) => {
    const { p, q: Q, k, a } = q.params, w = (n) => pol(1, (2 * PI * n) / 3);
    return { a: near(T, k + w(p)[0] + w(Q)[0]), b: near(T, mul(add([a, 0], w(1)), add([a, 0], w(2)))[0]) };
  },
  "t1-vary-growing-powers/least-power-and-argument/equation": (q, T) => {
    const { a, b, M } = q.params; let z = [a, b], n = 1; while (len(z) <= M) { z = mul(z, [a, b]); n++; }
    return { a: near(T, len([a, b])), b: n, c: near(T, arg(z)) };
  },
  "t1-vary-triangle-of-cube-roots/root-and-area/equation": (q, T) => {
    const { p, q: Q } = q.params, rs = []; // Newton's method on z^3 = w from starting points round a circle
    for (let k = 0; k < 24; k++) { let z = pol(3, (2 * PI * k) / 24 + 0.05); for (let i = 0; i < 80; i++) { const s = mul(z, z), f = add(mul(s, z), [-p, -Q]), d = [3 * s[0], 3 * s[1]], D = dot(d, d); z = [z[0] - dot(f, d) / D, z[1] - (f[1] * d[0] - f[0] * d[1]) / D]; } if (!rs.some((r) => same(r, z, 1e-6))) rs.push(z); }
    T.require(rs.length === 3, "three solutions");
    const [A, B, C] = rs, z = only(T, rs.filter((r) => r[0] > 0 && r[1] > 0));
    return { a: near(T, len(A)), b: near(T, z[0]), c: near(T, Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2) };
  },
  // conceptual: the option must be the logical opposite of the statement, judged from the wording
  "t1-vary-contradiction-opening/choose-assumption/words": (q, T) => {
    const s = q.params.st, a = q.parts[0].answer, neg = [[/is irrational/, (o) => /sqrt.*is rational/.test(o)], [/if \$n\^/, (o) => /^For some integer \$n\$, \$n\^\{2\}\$ is a multiple .* but \$n\$ is not/.test(o)], [/no greatest/, (o) => /is a greatest/.test(o)], [/at least one/, (o) => /^\$x \+ y >/.test(o) && (o.match(/\\le/g) || []).length === 2], [/no integers/, (o) => /^There are integers/.test(o) && / = /.test(o)]].filter(([r]) => r.test(s));
    T.require(neg.length === 1, "one kind of statement");
    return { a: T.optionWhere(q, "a", (v, i) => neg[0][1](a.options[i])) };
  },
  "t1-vary-term-added-in-step/choose-next-term/equation": (q, T) => {
    const { f, a, b } = q.params, S = (n) => { let s = 0; for (let r = 1; r <= n; r++) s += [a * r + b, r * (r + a), r * a ** r][f]; return s; };
    return { a: T.optionWhere(q, "a", ([u, v]) => u === S(7) - S(6) && v === S(10) - S(9)) };
  },
  "t1-vary-first-failure/least-counterexample/words": (q) => {
    const { kind, a, c } = q.params, prime = (m) => m > 1 && whole(2, m - 1, (d) => m % d === 0).length === 0;
    for (let n = 1; ; n++) if (!(kind === 2 ? prime(a * n + c) : (kind ? n * n : 2 ** n) < a * n + c)) return { a: n };
  },
  "t1-vary-always-divides/recursion-and-common-divisor/equation": (q, T) => {
    const { a, b } = q.params, f = (n) => a ** n + b, c = whole(-200, 200, (c) => [1, 2, 3].every((k) => f(k + 1) === a * f(k) + c));
    return { a: only(T, c), b: whole(1, f(1), (d) => whole(1, 8, (n) => f(n) % d).length === 0).pop() };
  },
  "t1-vary-which-step-fails/test-base-and-step/equation": (q, T) => {
    const { a, b, L, K } = q.params, u = (r) => 2 * a * r + b, F = (n) => a * n * n + L * n + K, base = F(1) === u(1), step = whole(1, 30, (k) => F(k) + u(k + 1) !== F(k + 1)).length === 0;
    return { a: u(1), b: F(1), c: T.option(base ? (step ? "both" : "step") : step ? "base" : "neither") };
  },
  "t1-vary-finish-the-step/constants-in-inductive-step/equation": (q, T) => {
    const { a, b } = q.params, S = (n) => T.sum(T.range(1, n), (r) => a * r + b);
    return { a: only(T, whole(-60, 60, (c) => [3, 8].every((k) => S(k + 1) - S(k) === a * k + c))), b: only(T, whole(-60, 60, (m) => [3, 8].every((k) => 2 * S(k + 1) === (k + 1) * (a * k + m)))) };
  },
  "t1-vary-check-solution/choose-solution/equation": (q, T) => ({ a: T.optionWhere(q, "a", (v) => q.params.rows.every((r) => dot(r.slice(0, 3), v) === r[3])) }),
  "t1-vary-row-operation/new-second-equation/equation": (q, T) => {
    // eliminate by solving both equations for x at chosen (y, z): p and s come from where the difference vanishes
    const { r1, r2 } = q.params, f = (y, z) => { const x = r1[3] - r1[1] * y - r1[2] * z; return r2[0] * x + r2[1] * y + r2[2] * z - r2[3]; };
    return { a: f(1, 0) - f(0, 0), b: -f(0, 0) };
  },
  "t1-vary-work-back-up/back-substitution/equation": (q, T) => {
    const s = []; for (let x = -9; x <= 9; x++) for (let y = -9; y <= 9; y++) for (let z = -9; z <= 9; z++) if (q.params.rows.every((r) => dot(r.slice(0, 3), [x, y, z]) === r[3])) s.push([x, y, z]);
    const v = only(T, s); return { a: v[1], b: v[0] };
  },
  "t1-vary-read-general-solution/coefficients-of-parameter/equation": (q, T) => {
    const { a, b, c, d, e } = q.params, at = (t) => { const y = only(T, whole(-60, 60, (y) => y + d * t === e)); return [only(T, whole(-400, 400, (x) => x + a * y + b * t === c)), y]; }, [p, r] = at(0), [x, y] = at(1);
    return { a: y - r, b: p, c: x - p };
  },
  "t1-vary-ticket-possibilities/count-integer-solutions/words": (q, T) => {
    const { c, m, N, T: tot } = q.params, l = []; for (let x = 1; x < N; x++) for (let y = 1; x + y < N; y++) if ((c + m) * x + (c + 1) * y + c * (N - x - y) === tot) l.push([x, y]);
    T.require(l.length > 1, "several possibilities");
    return { a: l[0][1] - (l[1][1] - l[0][1]) * l[0][0], b: new Set(l.map((v) => v[0])).size };
  },
  "t1-vary-curve-from-conditions/cubic-coefficients/equation": (q, T) => {
    const { p, q: Q, g } = q.params, s = []; for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) { const f = (c) => (x) => a * x ** 3 + b * x * x + c * x, c = p - a - b; if (f(c)(-1) === Q && Math.abs(slope(f(c), 2) - g) < 1e-4) s.push([a, b, c]); }
    const [a, b, c] = only(T, s); return { a: b, b: a, c };
  },
  "t1-vary-two-constants-many-solutions/two-constants-then-classify/equation": (q, T) => {
    // two points common to the first two planes fix the third
    const { r1, r2, c, w, ch } = q.params, at = (z) => { const D = r1[0] * r2[1] - r1[1] * r2[0], p = r1[3] - r1[2] * z, s = r2[3] - r2[2] * z; return [(p * r2[1] - r1[1] * s) / D, (r1[0] * s - p * r2[0]) / D]; };
    const f = (z) => dot(c, at(z)), a = -(f(1) - f(0)), b = f(0);
    return { a: near(T, a), b: near(T, b), c: T.option(ch ? (Math.abs((w - a) * 1) > 1e-6 ? "one" : "many") : eq(w, b, 1e-6) ? "many" : "none") };
  },
  "t1-vary-smallest-solution/least-sum-of-squares/equation": (q, T) => {
    const { r1, r2 } = q.params, D = r2[1] - r1[1], xy = (z) => { const y = (r2[3] - r1[3] - (r2[2] - r1[2]) * z) / D; return [r1[3] - r1[1] * y - r1[2] * z, y, z]; }, f = (t) => dot(xy(t), xy(t)), e = T.extremum(f, -60, 60, "min", 8000);
    return { a: xy(1)[0] - xy(0)[0], b: near(T, e.x, 1e-5), c: near(T, e.value) };
  },
};
