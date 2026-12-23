// Independent verifiers for assets/js/engine/generators/vary-d-4.js: powers by repeated multiplication, unknowns by
// search or bisection, eigenvalues from directions that a matrix keeps, waves by direct sampling.
const near = (T, v, rel = 1e-5) => T.approx(v, rel * Math.max(1, Math.abs(v)));
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what) => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const eq = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;
const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], pol = (r, t) => [r * Math.cos(t), r * Math.sin(t)], same = (u, v, tol = 1e-6) => Math.hypot(u[0] - v[0], u[1] - v[1]) < tol;
const mat = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0))), on = (A, v) => mat(A, v.map((x) => [x])).map((r) => r[0]);
const pow = (A, n) => { let R = [[1, 0], [0, 1]]; for (let i = 0; i < n; i++) R = mat(R, A); return R; };
const alike = (A, B) => A.flat().every((x, i) => eq(x, B.flat()[i], 1e-7));
// whole numbers for which A - x I sends some direction to zero (its rows are parallel)
const wholeEig = (A, R = 60) => whole(-R, R, (x) => (A[0][0] - x) * (A[1][1] - x) === A[0][1] * A[1][0]);
// growth factor and direction in the long term, by repeated multiplication
const power = (A) => { let v = [1, 1], l = 0; for (let i = 0; i < 3000; i++) { const w = on(A, v), m = w[0] + w[1]; l = m / (v[0] + v[1]); v = [w[0] / m, w[1] / m]; } return { l, v }; };
const turn = (n, d) => { const t = (n * Math.PI) / d; return [Math.cos(t), Math.sin(t)]; };

export default {
  "t1-vary-ai-quarter-turn/image-of-a-point/equation": (q, T) => {
    const { a, b, s } = q.params, w = mul([0, s], [a, b]), at = (t) => mul(pol(1, t), [a, b]);
    return { a: T.option(same(w, at(Math.PI / 2)) ? 1 : same(w, at(-Math.PI / 2)) ? -1 : 2), b: w[0] };
  },
  "t1-vary-ai-right-quadrant/choose-the-polar-form/equation": (q, T) => ({ a: T.optionWhere(q, "a", ([r, t]) => same(pol(r, t), [q.params.a, q.params.b])) }),
  "t1-vary-ai-same-number/equal-argument-after-full-turns/equation": (q, T) => { const { r, n, d } = q.params; return { a: T.optionWhere(q, "a", ([R, m, e]) => same(pol(R, (m * Math.PI) / e), pol(r, (n * Math.PI) / d))) }; },
  "t1-vary-ai-read-the-wave/amplitude-and-start-from-exponential/words": (q, T) => { const { A, w, c } = q.params, f = (t) => pol(A, w * t + c)[0]; return { a: T.approx(T.extremum(f, 0, 7 / w, "max").value, 0.01), b: near(T, f(0)) }; },
  "t1-vary-ai-first-real-power/smallest-power-on-the-positive-axis/equation": (q, T) => {
    const { r, a, d } = q.params, z = turn(a, d); let w = [1, 0], n = 0, real = 0; do { w = mul(w, z); n++; if (!real && Math.abs(w[1]) < 1e-7) real = n; } while (!same(w, [1, 0], 1e-7)); return { a: real, b: n, c: r ** n };
  },
  "t1-vary-ai-find-the-multiplier/scale-and-turn-between-points/equation": (q, T) => {
    const { a, b, c, d } = q.params, D = a * a + b * b, m = [(a * c + b * d) / D, (a * d - b * c) / D]; T.require(same(mul(m, [a, b]), [c, d]), "the multiplier works"); return { a: near(T, Math.hypot(...m)), b: near(T, Math.atan2(m[1], m[0])) };
  },
  "t1-vary-ai-product-and-quotient/two-numbers-from-product-and-quotient/equation": (q, T) => {
    const { R, k, d, u, v } = q.params, r = only(T, whole(1, 100, (r) => eq(r / (R / r), k)), "modulus"), f = [];
    for (let p = 1; p < d; p++) for (let s = 1; s < d; s++) if (p + s < d && same(mul(turn(p, d), turn(s, d)), turn(u, d)) && same(turn(p - s, d), turn(v, d))) f.push(p);
    return { a: r, b: near(T, (only(T, f, "argument") * Math.PI) / d) };
  },
  "t1-vary-ai-diagonal-power/power-of-a-diagonal-number/equation": (q, T) => { const { a, b, n } = q.params; let w = [1, 0]; for (let i = 0; i < n; i++) w = mul(w, [a, b]); return { a: a * a + b * b, b: near(T, Math.atan2(b, a)), c: w[0], d: w[1] }; },
  "t1-vary-ai-turn-about-a-centre/square-by-complex-rotation/words": (q, T) => {
    const { c, a, s } = q.params, d2 = (p) => (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2, f = []; // same distance, a right angle, and the correct side
    for (let x = -30; x <= 30; x++) for (let y = -30; y <= 30; y++) { const cr = (a[0] - c[0]) * (y - c[1]) - (a[1] - c[1]) * (x - c[0]); if (d2([x, y]) === d2(a) && (x - c[0]) * (a[0] - c[0]) + (y - c[1]) * (a[1] - c[1]) === 0 && cr * s > 0) f.push([x, y]); }
    const b = only(T, f, "point"); return { a: d2(a), b: b[0], c: b[1] };
  },
  "t1-vary-ai-difference-of-waves/first-greatest-difference/words": (q, T) => {
    const { A, B, p, q: Q, w } = q.params, f = (t) => A * Math.cos(w * t + p) - B * Math.cos(w * t + Q), g = (t) => -A * Math.sin(w * t + p) + B * Math.sin(w * t + Q), L = (2 * Math.PI) / w; // zeros of the rate of change
    const N = 2000, z = []; for (let i = 0; i < N; i++) { const u = (i * L) / N, v = ((i + 1) * L) / N; if (g(u) > 0 && g(v) <= 0) z.push(T.bisect(g, u, v)); }
    const t = only(T, z, "maximum"); let th = -w * t; while (th <= -Math.PI) th += 2 * Math.PI; return { a: near(T, f(t)), b: near(T, th), c: near(T, t) };
  },
  "t1-vary-ai-which-inverse/choose-the-inverse/equation": (q, T) => ({ a: T.optionWhere(q, "a", (B) => alike(mat(q.params.A, B), [[1, 0], [0, 1]])) }),
  "t1-vary-ai-singular-value/entry-with-no-inverse/equation": (q, T) => { const { a, b, c, pos } = q.params; return { a: only(T, whole(-100, 100, (k) => { const A = pos ? [[a, b], [c, k]] : [[k, b], [c, a]]; return A[0][0] * A[1][1] === A[0][1] * A[1][0]; }), "k") }; },
  "t1-vary-ai-combined-entries/multiple-and-difference-of-matrices/table": (q, T) => { const { A, B, n, i, j } = q.params; let s = 0; for (let d = 0; d < n; d++) s += A[i][j]; return { a: T.option("nA"), b: s + B[i][j] }; },
  "t1-vary-ai-commuting-matrices/entries-so-that-order-does-not-matter/equation": (q, T) => {
    const { A, e, f } = q.params, s = []; for (let p = -60; p <= 60; p++) for (let r = -60; r <= 60; r++) if (alike(mat(A, [[e, f], [p, r]]), mat([[e, f], [p, r]], A))) s.push([p, r]); const [p, r] = only(T, s, "pair"); return { a: p, b: r };
  },
  "t1-vary-ai-decode-message/message-from-a-coded-pair/table": (q, T) => {
    const { K, e } = q.params, s = []; for (let x = 1; x <= 26; x++) for (let y = 1; y <= 26; y++) if (alike([on(K, [x, y])], [e])) s.push([x, y]); const [x, y] = only(T, s, "word");
    const D = K[0][0] * K[1][1] - K[0][1] * K[1][0]; return { a: near(T, -K[0][1] / D), b: x, c: y };
  },
  "t1-vary-ai-square-relation/relation-then-inverse/equation": (q, T) => {
    const { A } = q.params, S = mat(A, A), s = []; for (let p = -20; p <= 20; p++) for (let r = -60; r <= 60; r++) if (alike(S, [[p * A[0][0] + r, p * A[0][1]], [p * A[1][0], p * A[1][1] + r]])) s.push([p, r]);
    const [p, r] = only(T, s, "relation"), B = [[A[0][0] - p, A[0][1]], [A[1][0], A[1][1] - p]]; return { a: S[0][1], b: p, c: r, d: near(T, 1 / mat(A, B)[0][0]) };
  },
  "t1-vary-ai-age-groups/matrix-power-population/table": (q, T) => { const { A, x, n } = q.params; let v = x; for (let i = 0; i < n; i++) v = on(A, v); return { a: T.option("sy"), b: near(T, v[0] + v[1]), c: near(T, (100 * v[0]) / (v[0] + v[1])) }; },
  "t1-vary-ai-triangular-eigenvalues/eigenvalues-by-inspection/equation": (q, T) => ({ a: Math.max(...wholeEig(q.params.A)), b: Math.max(...wholeEig(mat(q.params.A, q.params.A), 100)) }),
  "t1-vary-ai-which-characteristic/choose-the-characteristic-equation/equation": (q, T) => {
    const { a, b, c, d } = q.params, A = [[a, b], [c, d]], S = mat(A, A); // a matrix satisfies its own characteristic equation
    return { a: T.optionWhere(q, "a", ([p, r]) => alike(S.map((z, i) => z.map((x, j) => x + p * A[i][j] + (i === j ? r : 0))), [[0, 0], [0, 0]])) };
  },
  "t1-vary-ai-power-on-eigenvector/repeated-multiplication-of-an-eigenvector/equation": (q, T) => { const { A, u, n, l } = q.params; T.require(alike([on(A, u)], [u.map((x) => l * x)]), "eigenvector"); return { a: on(pow(A, n), u)[0] }; },
  "t1-vary-ai-order-of-columns/match-the-diagonal-matrix/equation": (q, T) => ({ a: T.optionWhere(q, "a", (D) => alike(mat(q.params.A, q.params.P), mat(q.params.P, D))) }),
  "t1-vary-ai-split-into-eigenvectors/power-by-splitting-a-vector/equation": (q, T) => {
    const { A, s, b, n, l, k, u, v } = q.params; T.require(alike([on(A, u), on(A, v)], [u.map((x) => l * x), v.map((x) => k * x)]), "eigenvectors");
    return { a: only(T, whole(-30, 30, (a) => a * u[0] + b * v[0] === s[0] && a * u[1] + b * v[1] === s[1]), "a"), b: on(pow(A, n), s)[0] };
  },
  "t1-vary-ai-other-eigenvalue/unknown-entry-and-second-eigenvalue/equation": (q, T) => {
    const { a, b, c, l } = q.params, k = only(T, whole(-60, 60, (k) => wholeEig([[a, b], [c, k]]).includes(l)), "k"); return { a: k, b: only(T, wholeEig([[a, b], [c, k]]).filter((x) => x !== l), "other eigenvalue") };
  },
  "t1-vary-ai-eigenvector-ratio/missing-part-of-an-eigenvector/equation": (q, T) => {
    const { A, l, k, x, y } = q.params, is = (v, m) => alike([on(A, v)], [v.map((z) => m * z)]); return { a: only(T, whole(-40, 40, (p) => is([x, p], l)), "p"), b: only(T, whole(-40, 40, (r) => is([r, y], k)), "q") };
  },
  "t1-vary-ai-formula-for-power/entry-as-a-sum-of-powers/equation": (q, T) => {
    const { A, n } = q.params, [s, r] = wholeEig(A), e = (m) => pow(A, m)[0][0], a = only(T, whole(-60, 60, (a) => [1, 2, 3].every((m) => a * r ** m + (1 - a) * s ** m === e(m))), "a"); return { a: r, b: a, c: e(n) };
  },
  "t1-vary-ai-growth-in-the-long-term/growth-rate-and-share-in-the-long-term/words": (q, T) => { const { l, v } = power(q.params.A); return { a: near(T, l), b: near(T, 100 * v[0]), c: near(T, T.bisect((t) => l ** t - 2, 0, 200)) }; },
};
