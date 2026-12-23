// Independent verifiers for assets/js/engine/generators/vary-e-4.js: numerical derivatives and integrals of the
// functions rebuilt from the parameters, shells in place of discs, and searches for special points.
const near = (T, v, r = 1e-5) => T.approx(v, r * Math.max(1, Math.abs(v)));
const abs = (T, v, r = 1e-4) => T.approx(v, r * Math.abs(v));
const ints = (a, b, f) => { const r = []; for (let x = a; x <= b; x++) if (f(x)) r.push(x); return r; };
const one = (T, l, w) => { T.require(l.length === 1, `one ${w}, found ${l.length}`); return l[0]; };
const sg = (x) => (x > 0 ? ">" : "<");

export default {
  "t5-vary-rules-from-a-table/derivatives-from-values/table": (q, T) => {
    // tangent lines have the right values and slopes, so use them in place of the functions
    const { a, b, f, df, g, dg } = q.params, G = (x) => g[0] + dg[0] * (x - a), F1 = (x) => f[0] + df[0] * (x - a), F2 = (x) => f[1] + df[1] * (x - b); T.require(g[0] === b, "g(a) = b"); return { a: near(T, T.deriv((x) => F1(x) * G(x), a)), b: near(T, T.deriv((x) => F2(G(x)), a)) };
  },
  "t5-vary-multiply-two-rates/rate-from-two-given-rates/words": (q, T) => { const { a, b } = q.params; return { a: near(T, T.deriv((t) => a * (10 + b * t), 0)) }; },
  "t5-vary-forgotten-inner-derivative/missing-factor/words": (q, T) => {
    const { t, a, b, n, q: sq, p } = q.params, g = (x) => (sq ? a * x * x : a * x) + b, c = g(p) + 0;
    // the factor does not depend on the outer function, so compare inner changes directly
    T.require(["pow", "sin", "exp", "ln", "cos"].includes(t) && n > 1, "kind"); return { a: near(T, (g(p + 1e-4) - c) / 1e-4, 1e-2) };
  },
  "t5-vary-power-law-rate/rate-and-input-for-rate/words": (q, T) => { const { k, p, x0, r } = q.params, f = (x) => k * Math.exp(p * Math.log(x)), d = (x) => T.deriv(f, x, x * 1e-3); return { a: abs(T, d(x0)), b: abs(T, Math.exp(T.bisect((s) => d(Math.exp(s)) - r, -2, 10))) }; },
  "t5-vary-quotient-model-rate/rates-of-a-quotient-model/words": (q, T) => { const { a, b, t } = q.params, f = (x) => (a * x) / (x * x + b), d = T.deriv(f, t, 1e-3); return { a: near(T, T.deriv(f, 0, 1e-3)), b: near(T, d), c: T.option(d > 0 ? "up" : "down") }; },
  "t5-vary-angle-of-elevation-rate/exact-rate-of-an-angle/words": (q, T) => { const { d, y0, v } = q.params, th = (t) => Math.atan2(y0 + v * t, d); return { b: near(T, Math.cos(th(0)) ** 2, 1e-9), c: near(T, T.deriv(th, 0, 1e-3), 1e-7) }; },
  "t5-vary-second-derivative-test-table/which-x-is-maximum/table": (q, T) => {
    // build the local parabola at each x and look at the neighbours
    const { xs, R, mx } = q.params, loc = R.map(([d, s]) => { const f = (e) => d * e + (s * e * e) / 2, l = f(-0.01), r = f(0.01); return l < 0 && r < 0 ? "max" : l > 0 && r > 0 ? "min" : ""; }), i = loc.indexOf(mx ? "max" : "min"), j = (i + 1) % 4; T.require(q.parts[1].prompt.includes(`x = ${xs[j]}$`), "second x");
    return { a: T.option(xs[i]), b: T.option(R[j][1] > 0 ? "up" : "down") };
  },
  "t5-vary-words-to-signs/signs-from-description/words": (q, T) => {
    // an example curve for each description
    const dn = /it decreases,/.test(q.stem), sl = /more slowly/.test(q.stem), f = { 11: (t) => Math.exp(-t), 10: (t) => -Math.exp(t), "01": (t) => -Math.exp(-t), "00": (t) => Math.exp(t) }[`${dn ? 1 : 0}${sl ? 1 : 0}`]; return { a: T.option(sg(T.deriv(f, 1)) + sg(T.deriv2(f, 1))) };
  },
  "t5-vary-point-with-given-signs/point-on-the-curve/graph": (q, T) => { const f = (x) => T.evalGraph(q.graph.functions[0].fn, x), P = q.graph.points; T.require(P.every((p) => Math.abs(f(p.x) - p.y) < 1e-6 && p.y > 0 && p.y < 10), "points on curve"); const L = P.map((p, i) => i).filter((i) => sg(T.deriv(f, P[i].x)) === q.params.s1 && sg(T.deriv2(f, P[i].x)) === q.params.s2); return { a: T.option(one(T, L, "point")) }; },
  "t5-vary-second-derivative-of-sum/value-of-second-derivative/equation": (q, T) => { const { t, a, b, k, x } = q.params, f = { exp: (x) => a * Math.exp(k * x) + b * x, poly: (x) => a * x ** 3 + b * x * x, sin: (x) => a * Math.cos(k * x) + b * x, inv: (x) => a * x * x + b * Math.log(x) }[t]; return { a: near(T, T.deriv2(f, x), 1e-4) }; },
  "t5-vary-coefficient-from-inflexion/unknown-coefficient/equation": (q, T) => { const { a, h, m, y } = q.params, k = one(T, ints(-60, 60, (k) => Math.abs(T.deriv2((x) => a * x ** 3 + k * x * x + m * x, h)) < 1e-3), "k"); return { a: k, b: one(T, ints(-9, 9, (c) => a * h ** 3 + k * h * h + m * h + c === y), "c") }; },
  "t5-vary-inflexion-on-gradient-graph/inflexion-and-concavity-from-derivative-graph/graph": (q, T) => {
    const g = (x) => T.evalGraph(q.graph.functions[0].fn, x), x0 = q.params.x0, h = one(T, ints(-6, 7, (x) => (g(x + 0.1) - g(x)) * (g(x) - g(x - 0.1)) < 0), "turn"), want = /local maximum/.test(q.parts[2].prompt) ? 1 : -1; return { a: h, b: T.option(T.deriv(g, x0) > 0 ? "up" : "down"), c: one(T, ints(-6, 7, (x) => Math.abs(g(x)) < 1e-9 && g(x - 0.1) * want > 0 && g(x + 0.1) * want < 0), "extremum") };
  },
  "t5-vary-exponential-product-shape/stationary-point-and-inflexion-exactly/equation": (q, T) => { const { a, m } = q.params, f = (x) => m * (x - a) * Math.exp(-x), s = T.bisect((x) => T.deriv(f, x), a, a + 1.9), i = T.bisect((x) => T.deriv2(f, x), a + 1.2, a + 3); return { a: near(T, s, 1e-4), b: near(T, i, 1e-3), c: abs(T, f(i), 1e-3), d: T.option(T.deriv2(f, s) < 0 ? "max" : "min") }; },
  "t5-vary-falling-fastest/time-of-fastest-fall/words": (q, T) => { const { a, b } = q.params, f = (t) => a * t * Math.exp(-b * t), g = T.extremum(f, 0, 30, "max", 3000), d = T.extremum((t) => T.deriv(f, t, 1e-3), 0, 40, "min", 4000); T.require(T.deriv(f, d.x + 2) < 0 && T.deriv(f, d.x + 2) > d.value, "slower later"); return { a: abs(T, g.value), b: abs(T, d.x, 1e-3), c: abs(T, d.value), d: T.option(/after this time/.test(q.parts[3].prompt) ? "slow" : T.deriv(f, d.x * 0.75) < 0 && T.deriv(f, d.x * 0.75) > d.value && T.deriv(f, d.x * 0.6) > T.deriv(f, d.x * 0.75) ? "fast" : "none") }; },
  "t5-vary-steepest-part-of-a-path/greatest-gradient-and-angle/words": (q, T) => { const { A, k, m, c, X } = q.params; T.require(A * k + m < (/road|cycle/.test(q.stem) ? 0.2 : 0.5), "believable gradient"); const h = (x) => c + m * x - A * Math.cos(k * x), g = T.extremum((x) => T.deriv(h, x, 0.05), 0, X, "max", 3000), top = T.extremum(h, 0, X, "max", 3000); return { a: abs(T, g.x, 1e-3), b: abs(T, g.value, 1e-4), c: abs(T, T.deg(Math.atan(g.value)), 1e-3), d: abs(T, top.x, 1e-3) }; },
  "t5-vary-integrate-fractional-power/coefficient-and-index/equation": (q, T) => {
    // the integral from 1 to x of k t^(p/q) is a(x^n - 1): use two values of x to find n, then a
    const { p, q: r, k } = q.params, I = (x) => T.integrate((t) => k * Math.pow(t, p / r), 1, x, 4000), n = T.bisect((n) => (16 ** n - 1) / (4 ** n - 1) - I(16) / I(4), 0.05, 6); return { a: near(T, n, 1e-5), b: near(T, I(4) / (4 ** n - 1), 1e-4) };
  },
  "t5-vary-logarithm-from-reciprocal/coefficient-of-logarithm/equation": (q, T) => { const { k, a, r } = q.params, I = T.integrate((x) => k / x, a, a * r, 4000), pr = []; for (let m = 1; m <= 40; m++) for (let n = 2; n <= 40; n++) if (Math.abs(m * Math.log(n) - I) < 1e-7) pr.push([m, n]); pr.sort((x, y) => x[1] - y[1]); return { a: pr[0][0], b: pr[0][1] }; },
  "t5-vary-pick-the-substitution/expression-for-u/equation": (q, T) => {
    // the integrand must be (outer function of u) times u'(x): test this at several points
    const { t, a, n } = q.params, S = { p2: [(x) => x * (x * x + a) ** n, (x) => x * x + a, (u) => u ** n / 2], p3: [(x) => x * x * (x ** 3 + a) ** n, (x) => x ** 3 + a, (u) => u ** n / 3], sc: [(x) => Math.cos(x) * (Math.sin(x) + a) ** n, (x) => Math.sin(x) + a, (u) => u ** n], ex: [(x) => x * Math.exp(a * x * x + n), (x) => a * x * x + n, (u) => Math.exp(u) / (2 * a)], ln: [(x) => (Math.log(x) + a) ** n / x, (x) => Math.log(x) + a, (u) => u ** n], exl: [(x) => Math.exp(x) / (Math.exp(x) + a) ** n, (x) => Math.exp(x) + a, (u) => u ** -n] }[t];
    for (const x of [0.4, 0.9, 1.2]) T.require(Math.abs(S[0](x) / (S[2](S[1](x)) * T.deriv(S[1], x)) - 1) < 1e-6, "works"); const tex = { p2: `x^{2} + ${a}`, p3: `x^{3} + ${a}`, sc: `\\sin x + ${a}`, ex: `${a}x^{2} + ${n}`, ln: `\\ln x + ${a}`, exl: `\\mathrm{e}^{x} + ${a}` }[t]; return { a: T.optionWhere(q, "a", (v) => v === tex) };
  },
  "t5-vary-exponential-upper-limit/limit-from-integral/equation": (q, T) => { const { a, b, V } = q.params, J = (x) => T.integrate((s) => a * Math.exp(b * s), 0, x, 400); return { a: near(T, J(1) / (Math.exp(b) - 1), 1e-6), b: near(T, T.bisect((k) => J(k) - V[0] / V[1], 0, 3), 1e-6) }; },
  "t5-vary-flow-with-linear-denominator/total-from-a-reciprocal-rate/words": (q, T) => { const { a, b, c, T: e, Q } = q.params, J = (x) => T.integrate((s) => (a * Math.exp(s)) / (b * (Math.exp(s) - 1) + c), 0, Math.log(1 + x), 600); return { a: abs(T, J(e)), b: abs(T, T.bisect((x) => J(x) - Q, 0, 100)) }; },
  "t5-vary-change-the-limits/limits-and-value-after-substitution/equation": (q, T) => { const { a, p, q: r, n, k } = q.params, u = (x) => x * x + a, v = T.integrate((x) => k * x * u(x) ** n, p, r); T.require(T.close(v, T.integrate((s) => (k / 2) * s ** n, u(p), u(r)), 1e-6), "same integral"); return { a: u(p), b: u(r), c: near(T, v, 1e-7) }; },
  "t5-vary-logarithmic-integral-limit/logarithm-then-limit/equation": (q, T) => {
    const { a, m, p, n } = q.params, f = (x) => (2 * m * x) / (x * x + a), J = (x) => T.integrate(f, 0, x, 2000); T.require(Math.abs(T.deriv((x) => m * Math.log(x * x + a), 1.3) - f(1.3)) < 1e-7, "antiderivative"); return { a: T.option("ok"), b: near(T, J(p), 1e-7), c: one(T, ints(1, 40, (k) => Math.abs(J(k) - m * Math.log(n)) < 1e-4), "k") };
  },
  "t5-vary-volume-set-up/correct-volume-integral/equation": (q, T) => {
    // volume by thin shells or discs, then evaluate each printed option
    const { yx, a, b, p } = q.params, f = (x) => a * x * x + b, top = f(p), V = yx ? T.integrate((x) => 2 * Math.PI * x * (top - f(x)), 0, p) : T.integrate((x) => Math.PI * f(x) ** 2, 0, p), g = (y) => (y - b) / a;
    const O = { v: T.integrate((x) => Math.PI * f(x) ** 2, 0, p), s: Math.PI * T.integrate(f, 0, p), w: 2 * Math.PI * T.integrate((x) => f(x) ** 2, 0, p), y: Math.PI * T.integrate(g, b, top), yl: Math.PI * T.integrate(g, 0, p), ys: Math.PI * T.integrate((y) => g(y) ** 2, b, top) }; return { a: T.optionWhere(q, "a", (k) => T.close(O[k], V, 1e-6)) };
  },
  "t5-vary-signed-and-total-area/integral-against-area/graph": (q, T) => { const { p, q: r } = q.params, f = (x) => T.evalGraph(q.graph.functions[0].fn, x), L = T.integrate(f, 0, p, 800), R = T.integrate(f, p, r, 800); return { a: T.approx(L + R, 0.05), b: T.approx(Math.abs(L) + Math.abs(R), 0.05) }; },
  "t5-vary-disc-at-a-height/radius-squared-then-area/words": (q, T) => { const { a, b, h } = q.params, x = T.bisect((x) => a * x * x + b - h, 0, 40); return { a: near(T, x * x, 1e-7), b: near(T, Math.PI * x * x) }; },
  "t5-vary-bowl-capacity/volume-about-y-axis/words": (q, T) => {
    // cylindrical shells in place of discs
    const { t, a, h } = q.params, f = { quad: (x) => a * x * x, ln: (x) => (x < 1 ? 0 : a * Math.log(x)), sqrt: (x) => a * x ** 3 }[t], R = T.bisect((x) => f(x) - h, 0.5, 60), sh = (x) => 2 * Math.PI * x * (h - f(x)); return { a: abs(T, R), b: abs(T, t === "ln" ? T.integrate(sh, 0, 1) + T.integrate(sh, 1, R) : T.integrate(sh, 0, R)) };
  },
  "t5-vary-area-beside-y-axis/area-by-integrating-in-y/equation": (q, T) => { const { t, a, b, p, q: r } = q.params, v = t === "sq" ? T.integrate((y) => a * y * y + b, p, r) : T.integrate((s) => (a * s + b) * 2 * s, Math.sqrt(p), Math.sqrt(r)); return { a: T.option("y"), b: near(T, v, 1e-7) }; },
  "t5-vary-hollow-in-a-cylinder/material-in-a-hollowed-cylinder/words": (q, T) => { const { R, H, c, k } = q.params, h = (x) => c * Math.exp(k * x); T.require(h(H) < R, "hole fits"); return { a: abs(T, T.integrate((x) => Math.PI * h(x) ** 2, 0, H)), b: abs(T, T.integrate((x) => Math.PI * (R * R - h(x) ** 2), 0, H)) }; },
  "t5-vary-ring-between-two-curves/ring-volume-and-mass/equation": (q, T) => {
    // shells about the x-axis: at radius y the length of the solid is 2 sqrt((A - y) / k)
    const { A, k, c, rho } = q.params, b = T.bisect((x) => A - k * x * x - c, 0, 60), S = T.integrate((s) => 2 * (s / Math.sqrt(k)) * 2 * s, 0, Math.sqrt(A - c)), V = T.integrate((s) => 2 * Math.PI * (A - s * s) * 2 * (s / Math.sqrt(k)) * 2 * s, 0, Math.sqrt(A - c)); return { a: abs(T, b), b: abs(T, S), c: abs(T, V), d: abs(T, rho * V) };
  },
};
