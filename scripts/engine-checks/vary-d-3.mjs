// Independent verifiers for assets/js/engine/generators/vary-d-3.js: logarithms and powers are evaluated numerically,
// unknowns are found by search, complex numbers use a small arithmetic of their own.
const near = (T, v, rel = 1e-5) => T.approx(v, rel * Math.max(1, Math.abs(v)));
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what) => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const eq = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;
const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], inv = ([a, b]) => [a / (a * a + b * b), -b / (a * a + b * b)], abs = ([a, b]) => Math.hypot(a, b);
// both complex roots of a x^2 + b x + c by Newton's method from the upper half-plane
const root = (a, b, c) => { let z = [0.4, 9]; for (let i = 0; i < 200; i++) { const f = mul(z, [a * z[0] + b, a * z[1]]), g = [2 * a * z[0] + b, 2 * a * z[1]], q = mul([f[0] + c, f[1]], inv(g)); z = [z[0] - q[0], z[1] - q[1]]; } return z; };

export default {
  "t1-vary-ai-false-law/spot-the-false-statement/equation": (q, T) => {
    const L = Math.log10, S = { sum: (p, q) => L(p) + L(q) - L(p * q), diff: (p, q) => L(p) - L(q) - L(p / q), pow: (p, q, n) => n * L(q) - L(q ** n), rec: (p) => L(1 / p) + L(p), sumadd: (p, q) => L(p) + L(q) - L(p + q), diffsub: (p, q) => L(p) - L(q) - L(p - q), powmul: (p, q, n) => n * L(q) - L(n * q), quot: (p, q) => L(p) / L(q) - L(p / q) };
    return { a: T.optionWhere(q, "a", (v) => Math.abs(S[v.k](v.p, v.q, v.n)) > 1e-9) };
  },
  "t1-vary-ai-known-logs/build-from-two-logs/equation": (q, T) => { const v = (i) => T.approx(Math.log10(q.params.n[i]), 0.0021); return { a: v(0), b: v(1) }; },
  "t1-vary-ai-undo-one-log/number-from-its-logarithm/equation": (q, T) => {
    const { n, k, f } = q.params, g = (x) => [Math.log10(k * x), Math.log10(x) - Math.log10(k), Math.log10(x) + Math.log10(k)][f] - n; return { a: near(T, 10 ** T.bisect((u) => g(10 ** u), -9, 9)) };
  },
  "t1-vary-ai-remove-logs/relation-without-logs/equation": (q, T) => {
    const { n, c, u, Y } = q.params, y = (x) => Math.exp(n * Math.log(x) + Math.log(c)); return { a: near(T, y(u)), b: only(T, whole(1, 60, (x) => eq(y(x), Y, 1e-6)), "x") };
  },
  "t1-vary-ai-log-difference-equation/solve-difference-of-logs/equation": (q, T) => { const { a, c } = q.params, x = T.bisect((x) => Math.log(x + a) - Math.log(x) - c, 1e-6, 1e4); return { a: near(T, (x + a) / x), b: near(T, x) }; },
  "t1-vary-ai-simultaneous-logs/two-unknowns-in-logs/equation": (q, T) => {
    const { a, b, p, q: Q, c } = q.params, f = []; for (let u = -20; u <= 20; u++) for (let v = -20; v <= 20; v++) { const x = 10 ** u, y = 10 ** v; if (eq(Math.log10(x) + a * Math.log10(y), p, 1e-6) && eq(b * Math.log10(x) - Math.log10(y), Q, 1e-6)) f.push([x, y]); }
    const [x, y] = only(T, f, "pair"); return { a: near(T, x), b: near(T, y), c: near(T, Math.log10(x * x * y ** c)) };
  },
  "t1-vary-ai-repair-log-solution/first-wrong-line-and-solution/equation": (q, T) => {
    const { a, b, k, bad } = q.params, x = only(T, whole(1, 60, (x) => eq(Math.log(x + a) - Math.log(x + b), Math.log(k))), "solution");
    const line2 = bad === 1 ? Math.log(a - b) - Math.log(k) : Math.log((x + a) / (x + b)) - Math.log(k); // the true x must satisfy every correct line
    return { a: T.option(Math.abs(line2) > 1e-9 ? 1 : k * (x + a) === x + b ? 3 : 2), b: x, c: near(T, T.bisect((x) => Math.log(x + a) - Math.log(x + b) - 2 * Math.log(k), 1e-6, 100)) };
  },
  "t1-vary-ai-growth-crossing/time-from-two-growth-models/words": (q, T) => { const { A, B, p, q: Q, m } = q.params, t = (k) => T.bisect((t) => A * (1 + p / 100) ** t - k * B * (1 + Q / 100) ** t, 0, 300); return { a: near(T, t(1)), b: near(T, t(m)) }; },
  "t1-vary-ai-between-integers/consecutive-integers-around-a-root/equation": (q, T) => ({ a: whole(1, 100, (m) => m ** q.params.d < q.params.n).pop() }),
  "t1-vary-ai-compare-powers/order-powers-of-one-base/equation": (q, T) => { const { b, den, up } = q.params, v = q.parts[0].answer.values.map(([n, d]) => (b / den) ** (n / d)); return { a: T.index(v.indexOf(up ? Math.max(...v) : Math.min(...v))) }; },
  "t1-vary-ai-missing-exponent/exponent-in-a-product/equation": (q, T) => {
    const { f, a, b, c } = q.params, x = 1.7, e = x ** (a / b), g = (k) => [e * x ** k, x ** k / e, e ** k][f] - x ** c; return { a: near(T, T.bisect(g, -30, 40)) };
  },
  "t1-vary-ai-name-the-mistake/what-went-wrong/equation": (q, T) => {
    const { b, n, d, w } = q.params, r = b ** (1 / d), m = { mult: (b * n) / d, root: r, pow: b ** n, sum: r * n };
    return { a: near(T, b ** (n / d)), b: T.option(only(T, Object.keys(m).filter((k) => eq(m[k], w, 1e-6)), "matching mistake")) };
  },
  "t1-vary-ai-undo-fraction-power/base-from-a-power/equation": (q, T) => { const { n, d, c, K, m, e, S } = q.params; return { a: only(T, whole(1, 4000, (x) => eq(c * x ** (n / d), K, 1e-7)), "root"), b: only(T, whole(1, 4000, (x) => eq(x ** (-m / e), 1 / S, 1e-9)), "root") }; },
  "t1-vary-ai-scaling-by-powers/factor-in-and-factor-out/words": (q, T) => { const { n, d, u, v } = q.params, f = (x) => 3 * x ** (n / d); return { a: near(T, f(7 * u ** d) / f(7)), b: near(T, T.bisect((k) => f(7 * k) / f(7) - v ** n, 1, 1e4)) }; },
  "t1-vary-ai-wrong-exponent-line/find-and-correct-the-line/equation": (q, T) => {
    const { d, p, q: Q, s, bad } = q.params, x = 1.6, val = (x ** p) ** (1 / d) * x ** Q / x ** s, k = Math.log(val) / Math.log(x);
    // evaluate the lines printed in the question at x = 1.6: each step must keep the value
    const ev = (t) => Function("x", `return ${t.replace(/\\frac\{(-?\d+)\}\{(\d+)\}/g, "($1/$2)").replace(/\^\{([^{}]*)\}/g, "**($1)").replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/, "($1)/($2)").replace(/\\times/g, "*")}`)(x);
    const L = [...q.stem.matchAll(/\$([^$]*)\$/g)].map((m) => m[1]).slice(-3).map(ev), all = [val, ...L], wrong = all.findIndex((v, i) => i && Math.abs(v - all[i - 1]) > 1e-9);
    return { a: T.option(wrong), b: near(T, k) };
  },
  "t1-vary-ai-nested-roots/exponent-of-nested-roots/equation": (q, T) => {
    const { a, b, m, t, w } = q.params, f = (x) => (x ** a * x ** (1 / b)) ** (1 / m); return { a: near(T, Math.log(f(3)) / Math.log(3)), b: near(T, T.bisect((x) => f(x) - t, 0.01, 1e5)), c: near(T, Math.log(3 ** w / f(3)) / Math.log(3)) };
  },
  "t1-vary-ai-match-parts/unknowns-from-equal-numbers/equation": (q, T) => { const { p, q: Q, u, v, R, J } = q.params; return { a: only(T, whole(-60, 60, (a) => p * a + u === R), "a"), b: only(T, whole(-60, 60, (b) => Q * b + v === J), "b") }; },
  "t1-vary-ai-powers-of-i/high-power-of-i/equation": (q, T) => { let z = [q.params.k, 0]; for (let i = 0; i < q.params.n; i++) z = mul(z, [0, 1]); return { a: T.option(z[0] > 0 ? 0 : z[1] > 0 ? 1 : z[0] < 0 ? 2 : 3) }; },
  "t1-vary-ai-which-has-complex-roots/quadratic-with-no-real-roots/equation": (q, T) => ({ a: T.optionWhere(q, "a", ([a, b, c]) => T.extremum((x) => a * x * x + b * x + c, -30, 30, "min").value > 1e-6) }),
  "t1-vary-ai-quadratic-from-root/coefficients-from-one-root/equation": (q, T) => {
    const { a, b } = q.params, z = mul([a, b], [a, b]), f = []; for (let p = -20; p <= 20; p++) for (let k = 0; k <= 150; k++) if (z[0] + p * a + k === 0 && z[1] + p * b === 0) f.push([p, k]);
    const [p, k] = only(T, f, "quadratic"); return { a: near(T, Math.sign(-b) * root(1, p, k)[1] * Math.sign(root(1, p, k)[1])), b: p, c: k };
  },
  "t1-vary-ai-make-it-real/parameter-for-a-real-product/equation": (q, T) => { const { a, b, d } = q.params, k = only(T, whole(-80, 80, (k) => mul([a, b], [k, d])[1] === 0), "k"); return { a: k, b: mul([a, b], [k, d])[0] }; },
  "t1-vary-ai-distance-on-argand/distance-and-middle/equation": (q, T) => { const { a, b, c, d } = q.params; return { a: near(T, Math.sqrt((a - c) ** 2 + (b - d) ** 2)), b: (a + c) / 2, c: (b + d) / 2 }; },
  "t1-vary-ai-roots-from-graph/complex-roots-from-a-parabola/graph": (q, T) => {
    const f = (x) => T.evalGraph(q.graph.functions[0].fn, x), c = f(0), a = (f(1) + f(-1)) / 2 - c, z = root(a, (f(1) - f(-1)) / 2, c); return { a: near(T, z[0]), b: near(T, Math.abs(z[1])) };
  },
  "t1-vary-ai-roots-triangle/area-from-complex-roots/equation": (q, T) => {
    const { p, q: Q, k } = q.params, z = root(1, p, Q), area = (s) => { const u = [s * z[0], s * z[1]], w = [u[0], -u[1]]; return Math.abs(u[0] * w[1] - u[1] * w[0]) / 2; }; return { a: near(T, Math.abs(z[1])), b: near(T, area(1)), c: near(T, area(k)) };
  },
  "t1-vary-ai-imaginary-quotient/parameter-for-an-imaginary-quotient/equation": (q, T) => {
    const { c, d, b } = q.params, w = (k) => mul([k, b], inv([c, d])), k = only(T, whole(-60, 60, (k) => eq(w(k)[0], 0)), "k"); return { a: k, b: near(T, w(k)[1]), c: near(T, mul(w(k), w(k))[0]) };
  },
  "t1-vary-ai-parallel-impedance/combine-by-a-reciprocal-rule/words": (q, T) => { const { a, b, c, d } = q.params, u = inv([a, b]), v = inv([c, d]), z = inv([u[0] + v[0], u[1] + v[1]]); return { a: near(T, z[0]), b: near(T, abs(z)), c: near(T, Math.atan2(z[1], z[0])) }; },
};
