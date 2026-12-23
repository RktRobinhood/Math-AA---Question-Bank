// Independent verifiers for assets/js/engine/generators/vary-c-9.js: brute-force search, numerical calculus and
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
  "t5-vary-choose-u-for-parts/choose-parts/equation": (q, T) => {
    // the new integral is simpler when u' is a lower power (or an algebraic function) and v is a standard integral
    const { k } = q.params, power = (s) => /^x(\^\{\d\})?$/.test(s), pick = (s) => { const [, u, v] = s.match(/^\$u = (.*)\$ and \$\\dfrac\{\\mathrm\{d\}v\}\{\\mathrm\{d\}x\} = (.*)\$$/); return [u, v]; };
    return { a: T.optionWhere(q, "a", (v, i, o) => { const [u, w] = pick(typeof o === "string" ? o : o.text); return k < 2 ? power(u) && !power(w) && w !== "1" : !power(u) && power(w) && w !== "1"; }) };
  },
  "t5-vary-constant-after-substitution/outside-constant/equation": (q, T) => { const { m, p, c, b, k, n } = q.params, F = [(u) => u ** n, (u) => Math.sqrt(Math.abs(u)), Math.cos, Math.exp][k], u = (x) => p * x ** (m + 1) + c, lo = Math.max(0, (-c / p)) ** (1 / (m + 1)) + 0.1, hi = lo + 0.05; return { a: near(T, simpson((x) => b * x ** m * F(u(x)), lo, hi, 200) / simpson(F, u(lo), u(hi), 200), 1e-4) }; },
  "t5-vary-spot-the-substitution/choose-substitution/equation": (q, T) => {
    // after the substitution the integrand divided by u' must depend on u alone: compare two points with the same u, or test the derivative as a factor
    const { a, n, f } = q.params, e = Math.exp, l = Math.log, s = Math.sin, c = Math.cos, t = Math.tan, U = { "\\ln x": l, "\\cos x": c, "\\sin x": s, "\\tan x": t, "x \\ln x": (x) => x * l(x), "\\dfrac{1}{x}": (x) => 1 / x, "x^{2}": (x) => x * x, "\\sin x\\cos x": (x) => s(x) * c(x), "\\sec x": (x) => 1 / c(x), "\\mathrm{e}^{2x}": (x) => e(2 * x) };
    const g = f.startsWith("\\dfrac{\\ln x") ? [(x) => l(x) / x, (u) => u] : f.includes("(\\ln x)") ? [(x) => l(x) ** n / (a * x), (u) => u ** n / a] : f.startsWith("\\sin x") ? [(x) => s(x) * c(x) ** n, (u) => -(u ** n)] : f.startsWith("\\cos x") ? [(x) => c(x) * e(a * s(x)), (u) => e(a * u)] : f.startsWith("\\sec") ? [(x) => t(x) ** n / c(x) ** 2, (u) => u ** n] : [(x) => e(x) / (e(x) + a) ** n, (u) => u ** -n];
    const fn = (v) => U[v] || (v === `\\mathrm{e}^{x} + ${a}` ? (x) => e(x) + a : v === `${a}x` ? (x) => a * x : v === `x + ${a}` ? (x) => x + a : v.startsWith("(\\ln") ? (x) => l(x) ** n : v.startsWith("(\\mathrm") ? (x) => (e(x) + a) ** n : v.startsWith("\\dfrac{1}{\\mathrm") ? (x) => 1 / e(x) : (x) => e(c(x)));
    return { a: T.optionWhere(q, "a", (v) => [0.5, 0.8, 1.1].every((x) => eq(g[1](fn(v)(x)) * slope(fn(v), x), g[0](x), 1e-6 * Math.abs(g[0](x)) + 1e-10))) };
  },
  "t5-vary-mistake-in-parts/wrong-line-and-correct-value/table": (q, T) => {
    const { a, c, b } = q.params, s = (x) => Math.sin(a * x), C = (x) => Math.cos(a * x), x = 0.37, f = c * x * C(x), v = b === 0 ? (y) => a * s(y) : (y) => s(y) / a, L2 = eq(slope(v, x), C(x), 1e-6), sg = b === 1 ? 1 : -1, L3 = eq(slope((y) => c * y * v(y), x) + sg * c * v(x), f, 1e-5), L4 = (y) => (c * y * s(y)) / a - (c * C(y)) / (a * a);
    return { a: T.option(!L2 ? 2 : !L3 ? 3 : (T.require(!eq(slope(L4, x), f, 1e-5), "last line is wrong"), 4)) };
  },
  "t5-vary-parts-from-table-values/integral-from-values/equation": (q, T) => {
    // a quadratic with the given values and integral
    const { a, b, fa, fb, S, k } = q.params, w = b - a, L = ((fa + fb) / 2) * w, m = (6 * (S - L)) / w ** 3, f = (x) => fa + ((fb - fa) * (x - a)) / w + m * (x - a) * (b - x); T.require(eq(simpson(f, a, b, 10), S, 1e-8), "the integral"); const g = (x) => slope(f, x, 1e-3); return { a: near(T, simpson((x) => x * g(x), a, b, 200)), b: near(T, simpson((x) => (k * x + 1) * g(x), a, b, 200)) };
  },
  "t5-vary-substitution-for-unknown-function/transformed-integrals/equation": (q, T) => { const { a, U, A, c, n, k, t, m } = q.params, f = (x) => (A * 3 * x * x) / U ** 3; return { a: near(T, simpson(t ? (x) => f(a * x) : (x) => k * x ** (n - 1) * f(x ** n), 0, m)), b: near(T, simpson((x) => f(x - c), c, U + c)) }; },
  "t5-vary-limit-of-integration-by-substitution/unknown-upper-limit/equation": (q, T) => { const { c, m, k, t } = q.params, f = (x) => ((t ? 2 * k : k) * x) / (x * x + c); return { a: near(T, bisect((a) => simpson(f, 0, a, 400) - k * Math.log(m), 0, 40), 1e-4) }; },
  "t5-vary-root-inside-exponential/limits-then-exact-integral/equation": (q, T) => { const { b, m, k } = q.params, U = b * m; return { a: near(T, Math.sqrt(U * U)), b: near(T, simpson((u) => k * Math.exp(u / b) * 2 * u, 0, U, 2000)) }; },
  "t5-vary-signal-energy/integral-half-and-limit/words": (q, T) => { const { A, b, T: E } = q.params, F = (t) => simpson((x) => A * x * Math.exp(-x / b), 0, t, 3000), L = F(40 * b); return { a: near(T, F(E)), b: near(T, L), c: near(T, bisect((t) => F(t) - L / 2, 0, 20 * b), 1e-4) }; },
  "t5-vary-area-under-logarithm/area-and-two-unknown-limits/equation": (q, T) => { const { k, c, M, H } = q.params, F = (a) => simpson((x) => k * Math.log(x), 1, a, 1000); return { a: near(T, F(2) - 2 * k * Math.log(2)), b: near(T, F(c)), c: near(T, bisect((a) => F(a) - M, 1, 200), 1e-4), d: near(T, bisect((a) => F(a) - H * (a - 1), 1.01, 400), 1e-4) }; },
  "t5-vary-choose-volume-about-y-axis/choose-volume-integral/equation": (q, T) => {
    const { a, b, p } = q.params, l = a * p * p + b, x2 = (y) => (y - b) / a, want = simpson((x) => 2 * x * (l - (a * x * x + b)), 0, p, 400), val = { ok: simpson(x2, b, l), xlim: simpson(x2, 0, p), sq: simpson((y) => x2(y) ** 2, b, l), xax: simpson((x) => (a * x * x + b) ** 2, 0, p) }; return { a: T.optionWhere(q, "a", (v) => eq(val[v], want, 1e-6 * want)) }; // cylindrical shells
  },
  "t5-vary-new-limits-on-y-axis/limits-on-y-axis/equation": (q) => { const { k, c, x0, x1, a } = q.params, f = (x) => [x * x * x, a * x, Math.pow(2, x)][k] + c; return { a: f(x0), b: f(x1) }; },
  "t5-vary-cone-by-rotation/volume-of-cone-or-frustum/equation": (q, T) => { const { m, h } = q.params; return { a: near(T, simpson((x) => PI * (m * x) ** 2, 0, h)) }; },
  "t5-vary-stretch-changes-volume/volumes-after-stretch/equation": (q, T) => { const { W, a, k, m } = q.params, s = Math.sqrt((3 * W) / a ** 3), f = (x) => s * x, V = (g, e) => simpson((x) => PI * g(x) ** 2, 0, e); T.require(eq(V(f, a), W * PI, 1e-6 * W), "a first solid"); return { a: near(T, V((x) => k * f(x), a)), b: near(T, V((x) => f(x / m), a * m)) }; },
  "t5-vary-length-from-volume/limit-from-volume/equation": (q, T) => { const { c, b, v } = q.params; return { a: near(T, bisect((a) => simpson((x) => c * x + b, 0, a, 10) - v, 0, 60)) }; },
  "t5-vary-area-with-x-as-function-of-y/crossings-and-area/equation": (q, T) => { const { c } = q.params, f = (y) => at(c, y), r = whole(-20, 20, (y) => f(y) === 0); T.require(r.length === 2, "two crossings"); return { a: r[1], b: near(T, simpson(f, r[0], r[1])) }; },
  "t5-vary-same-region-two-axes/volumes-about-both-axes/equation": (q, T) => { const { a, k } = q.params, p = only(T, whole(1, 60, (x) => a * x * x === k * x)), g = (x) => k * x - a * x * x; return { a: p, b: near(T, simpson((x) => PI * ((k * x) ** 2 - (a * x * x) ** 2), 0, p)), c: near(T, simpson((x) => 2 * PI * x * g(x), 0, p)) }; },
  "t5-vary-cap-of-a-sphere/cap-volume-and-fraction/words": (q, T) => { const { R, h } = q.params, V = (d) => simpson((z) => PI * (2 * R * z - z * z), 0, d); return { a: h - R, b: near(T, V(h)), c: near(T, V(h) / V(R)) }; },
  "t5-vary-filling-a-curved-bowl/volume-depth-and-rate/words": (q, T) => { const { a, h1, r, t } = q.params, V = (h) => simpson((y) => (PI * y) / a, 0, h, 100), H = (s) => bisect((h) => V(h) - r * s, 0, 100); return { a: near(T, V(h1)), b: near(T, H(t)), c: near(T, slope(H, t, 1e-3), 1e-4) }; },
  "t5-vary-glass-tube-with-waves/outer-volume-and-glass/words": (q, T) => { const { a, b, w, L, t, rho } = q.params, V = (c) => simpson((x) => PI * (c + b * Math.sin(w * x)) ** 2, 0, L, 6000), o = V(a), i = V(a - t); return { a: near(T, o), b: near(T, o - i), c: near(T, (o - i) * rho) }; },
  "t5-vary-choose-method-for-equation/choose-method/equation": (q, T) => {
    const { a, b, k, i } = q.params, e = Math.exp, F = { sep: [(x, y) => a * x * (y * y + b), (x, y) => e(a * x) / (y * y + b)], hom: [(x, y) => (a * x * x + b * y * y) / (x * y), (x, y) => (y * y + a * x * y + b * x * x) / (x * x)], lin: [(x, y) => x ** b - a * y, (x, y) => Math.sin(b * x) + a * y] }[k][i], sep = eq(F(0.5, 1) * F(0.8, 2), F(0.5, 2) * F(0.8, 1), 1e-7), hom = eq(F(0.5, 1), F(1, 2), 1e-7), lin = eq(F(0.7, 1) + F(0.7, 3), 2 * F(0.7, 2), 1e-7); T.require([sep, hom, lin].filter(Boolean).length === 1, "one method"); return { a: T.option(sep ? "sep" : hom ? "hom" : "lin") };
  },
  "t5-vary-read-integrating-factor/integrating-factor-value/equation": (q, T) => { const { k, a, b } = q.params, p = [(x) => a / x, (x) => 2 * a * x, () => (a * b) / b][k], I = (n) => [(x) => x ** n, (x) => Math.exp(n * x * x), (x) => Math.exp(n * x)][k]; return { a: only(T, whole(1, 30, (n) => [0.3, 0.6].every((x) => eq(slope(I(n), x) / I(n)(x), p(x), 1e-3)))) }; },
  "t5-vary-check-given-solution/constant-of-proposed-solution/equation": (q, T) => { const { t, n, a, k, r } = q.params, x = 1.2; if (t) return { a: only(T, whole(-40, 40, (K) => eq(x * slope((u) => K * u ** n, x) + a * K * x ** n, r * x ** n, 1e-3))) }; const y = (u) => k * Math.exp(n * u); return { a: near(T, (slope(y, 0.1) + a * y(0.1)) / Math.exp(n * 0.1)) }; },
  "t5-vary-step-length-from-euler/step-then-next-value/equation": (q, T) => { const { x0, y0, a, b, y1 } = q.params, g = (x, y) => a * x + b * y, h = only(T, whole(1, 100, (n) => eq(y0 + (n / 100) * g(x0, y0), y1))) / 100; return { a: near(T, h), b: near(T, y1 + h * g(x0 + h, y1)) }; },
  "t5-vary-tank-with-a-hole/constant-height-and-empty/words": (q, T) => {
    const { H, h1, t1, t2 } = q.params, go = (k, t) => { let h = H; const n = 400, d = t / n, f = (x) => -k * Math.sqrt(Math.max(0, x)); for (let i = 0; i < n; i++) { const a = f(h), b = f(h + (d * a) / 2), c = f(h + (d * b) / 2), e = f(h + d * c); h += (d * (a + 2 * b + 2 * c + e)) / 6; } return h; }, k = bisect((k) => go(k, t1) - h1, 0, (2 * Math.sqrt(H)) / t1); return { a: near(T, k), b: near(T, go(k, t2), 1e-4), c: near(T, simpson((u) => (2 * u) / (k * u || 1), 1e-9, Math.sqrt(H))) }; // time = integral of dh / (k sqrt h), with h = u^2
  },
  "t5-vary-match-function-to-series/choose-function/equation": (q, T) => {
    const { a, k } = q.params, x = 1e-2 / a, F = [(x) => Math.exp(a * x), (x) => Math.sin(a * x), (x) => Math.cos(a * x), (x) => Math.log(1 + a * x)], u = a * x, S = [1 + u + (u * u) / 2, u - u ** 3 / 6, 1 - (u * u) / 2 + u ** 4 / 24, u - (u * u) / 2 + u ** 3 / 3][k]; return { a: T.optionWhere(q, "a", (v) => eq(F[v](x), S, 1e-6)) };
  },
  "t5-vary-series-from-derivative-table/coefficients-from-table/table": (q, T) => { const v = q.table.rows[0].map((s) => +s.replace(/\$/g, "")), co = (n) => { let c = v[n]; for (let m = 1; m <= n; m++) c /= m; return c; }; return { a: near(T, co(q.params.i)), b: near(T, co(q.params.j)) }; },
  "t5-vary-estimate-with-series/estimate-from-terms/equation": (q, T) => { const { k, h } = q.params, f = [Math.exp, Math.cos, (x) => Math.log(1 + x)][k], d = 1e-3; return { a: near(T, f(0) + slope(f, 0) * h + (((f(d) + f(-d) - 2 * f(0)) / (d * d)) * h * h) / 2, 1e-5) }; },
  "t5-vary-first-term-of-product/power-and-coefficient/equation": (q, T) => { const { m, a, k, c } = q.params, f = (x) => c * x ** m * [Math.sin(a * x), 2 * Math.sin((a * x) / 2) ** 2, Math.expm1(a * x)][k], n = Math.round(Math.log2(f(2e-3) / f(1e-3))); return { a: n, b: near(T, (f(1e-5) / 1e-5 ** n + Math.abs(f(-1e-5)) / 1e-5 ** n) / 2, 1e-4) }; },
  "t5-vary-series-of-derivative-and-integral/coefficients-after-calculus/equation": (q, T) => { const { c, g0, n, M } = q.params, d = c.map((v, i) => v * i).slice(1), g = [g0, ...c.map((v, i) => v / (i + 1))]; return { a: d[n], b: near(T, g[M]), c: g[0] }; },
  "t5-vary-constant-from-series-condition/constant-for-zero-coefficient/equation": (q, T) => { const { a, t } = q.params, s = t ? [0, a, -a * a / 2, a ** 3 / 3] : [1, a, (a * a) / 2, a ** 3 / 6], k = bisect((k) => s[2] + k * s[1], -50, 51); return { a: near(T, k), b: near(T, s[3] + k * s[2]) }; },
  "t5-vary-logarithm-of-a-fraction/two-coefficients-with-log-laws/equation": (q, T) => { const { a, b, t } = q.params, f = (x) => Math.log(t ? (1 + a * x) / (1 + b * x) : (1 + a * x) * (1 + b * x)), h = 1e-4; return { a: near(T, slope(f, 0), 1e-4), b: near(T, (f(h) + f(-h)) / (2 * h * h), 1e-4) }; },
  "t5-vary-inverse-tangent-series/series-by-integration-then-limit/equation": (q, T) => { const { a, k } = q.params, h = 0.02 / a, d = (x) => a / (1 + (a * x) ** 2), c4 = (x) => (d(x) - a + a ** 3 * x * x) / x ** 4, L = (x) => (Math.atan(a * x) - a * x) / x ** 3, lim = (F) => (4 * F(h) - F(2 * h)) / 3; return { a: near(T, lim(c4), 1e-3), b: near(T, lim(L), 1e-3), c: near(T, lim(L) / k, 1e-3) }; },
  "t5-vary-series-inside-a-series/composite-coefficients-and-tangent/equation": (q, T) => {
    // repeated derivatives at zero from the exact recurrence f' = g' f
    const { a, b } = q.params, g = [0, a * b, 0, -a * b ** 3], f = [1]; for (let n = 0; n < 3; n++) { let s = 0; for (let j = 0; j <= n; j++) s += [1, n, (n * (n - 1)) / 2][j] * g[j + 1] * f[n - j]; f.push(s); } return { a: near(T, g[3] / 6), b: near(T, f[2] / 2), c: f[3] };
  },
  "t5-vary-error-of-series-estimate/estimate-error-and-range/equation": (q, T) => { const { c, b, d } = q.params, f = (x) => Math.exp((-x * x) / c), p = (x) => { const u = (-x * x) / c; return 1 + u + (u * u) / 2; }, S = simpson(p, 0, b), I = simpson(f, 0, b); return { a: near(T, S), b: near(T, (100 * (S - I)) / I, 1e-4), c: near(T, bisect((x) => p(x) - f(x) - d, 0.01, 20), 1e-4) }; },
};
