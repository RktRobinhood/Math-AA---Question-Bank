// Independent verifiers for assets/js/engine/generators/vary-a-3.js: searches, counting, numerical limits
// and direct evaluation of the options, in place of the algebra the generators use.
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
export default {
  "fn-vary-line-relation/classify-two-lines/equation": (q, T) => { const { m, n, a, b } = q.params, u = [n, m], w = [b, -a]; return { a: T.option(u[0] * w[1] === u[1] * w[0] ? "par" : u[0] * w[0] + u[1] * w[1] === 0 ? "per" : "not") }; },
  "fn-vary-point-on-line/which-point-lies-on-line/equation": (q, T) => { const { a, b, c } = q.params; return { a: T.optionWhere(q, "a", ([x, y]) => a * x + b * y === c) }; },
  "fn-vary-line-meaning/meaning-of-constants/words": (q, T) => { const { m, k, x, s, useM } = q.params; let v = k; for (let i = 0; i < x; i++) v += s * m; return { a: T.option(useM ? "rate" : "start"), b: near(T, v) }; },
  "fn-vary-line-collinear/missing-coordinate/equation": (q, T) => {
    const { x1, y1, x2, y2, x3, y3, ky } = q.params, on = (x, y) => (x - x1) * (y2 - y1) === (y - y1) * (x2 - x1);
    return { a: near(T, (y2 - y1) / (x2 - x1)), b: only(T, whole(-80, 80, (k) => (ky ? on(x3, k) : on(k, y3)))) };
  },
  "fn-vary-line-parameter/parameter-in-the-gradient/equation": (q, T) => {
    // direction vectors (b, a) and (p, -k): cross product zero, then dot product zero
    const { a, b, p } = q.params; return { a: near(T, root((k) => -b * k - a * p, -200, 200)), b: near(T, root((k) => b * p - a * k, -200, 200)) };
  },
  "fn-vary-is-function/recognise-a-function/table": (q, T) => ({ a: T.optionWhere(q, "a", (p) => p.every(([x, y]) => p.every(([u, v]) => u !== x || v === y))) }),
  "fn-vary-domain-limits/values-that-are-not-allowed/equation": (q, T) => {
    const { a, b, m, low } = q.params, ok = whole(-40, 40, (x) => !Number.isNaN(Math.sqrt(low ? x - a : a - x)));
    return { a: low ? ok[0] : ok.pop(), b: only(T, whole(-40, 40, (x) => !Number.isFinite(1 / (m * x - m * b)))) };
  },
  "fn-vary-function-from-values/constants-from-two-values/equation": (q, T) => { const { p, q: r, u, v } = q.params, h = []; for (let a = -30; a <= 30; a++) for (let c = -60; c <= 60; c++) if (a * p * p + c === u && a * r * r + c === v) h.push([a, c]); const [a, c] = only(T, h, "pair"); return { a, b: c }; },
  "fn-vary-root-function/square-root-function/equation": (q, T) => {
    const { h, k, a, v, w } = q.params, f = (x) => k - a * Math.sqrt(x - h), I = whole(-60, 60, (x) => !Number.isNaN(f(x)));
    return { a: I[0], b: Math.max(...I.map(f)), c: only(T, I.filter((x) => eq(f(x), v))), d: only(T, I.filter((x) => eq(f(x), w))) };
  },
  "fn-vary-sign-interval/where-the-graph-is-positive/graph": (q, T) => {
    const { above, p, q: r } = q.params, h = (p + r) / 2, fn = q.graph.functions[0].fn, S = { in: (x) => x > p && x < r, out: (x) => x < p || x > r, left: (x) => x < h, right: (x) => x > h }, xs = [...Array(81)].map((_, i) => p - 3.01 + (i * (r - p + 6)) / 80);
    return { a: T.optionWhere(q, "a", (k) => xs.every((x) => S[k](x) === (above ? T.evalGraph(fn, x) > 0 : T.evalGraph(fn, x) < 0))) };
  },
  "fn-vary-match-line/equation-of-a-drawn-line/graph": (q, T) => { const fn = q.graph.functions[0].fn; return { a: T.optionWhere(q, "a", ([m, c]) => [-1, 0, 1].every((x) => eq(m * x + c, T.evalGraph(fn, x)))) }; },
  "fn-vary-table-sum/sum-and-difference-from-table/table": (q, T) => { const { X, f, g, x, s } = q.params, i = X.indexOf(x); return { a: f[i] - g[i], b: only(T, X.filter((_, k) => f[k] + g[k] === s)) }; },
  "fn-vary-heights-with-three-solutions/heights-by-number-of-solutions/graph": (q, T) => {
    const { fn, domain: [a, b] } = q.graph.functions[0], n = 40 * (b - a), xs = whole(0, n, () => true).map((i) => a + i / 40), v = xs.map((x) => T.evalGraph(fn, x));
    // crossings between grid points; a corner that only touches the line counts once
    const count = (k) => { const s = v.map((y) => (Math.abs(y - k) < 1e-9 ? 0 : Math.sign(y - k))); return s.filter((x) => x === 0).length + s.slice(1).filter((x, i) => x * s[i] < 0).length; };
    return { a: Math.max(...v), b: count(q.params.c), c: whole(-9, 9, (k) => count(k) === 3).length, d: Math.min(...whole(-9, 9, (p) => count(-p) === 2)) };
  },
  "fn-vary-range-from-graph/greatest-and-least-on-domain/graph": (q, T) => { const { fn, domain: [a, b] } = q.graph.functions[0], xs = whole(0, 10 * (b - a), () => true).map((i) => a + i / 10), v = xs.map((x) => T.evalGraph(fn, x)); return { a: near(T, Math.max(...v)), b: near(T, xs[v.indexOf(Math.min(...v))]) }; },
  "fn-vary-intercepts-from-table/intercepts-from-values/table": (q, T) => { const { X, f } = q.params; return { a: f[X.findIndex((x) => x === 0)], b: only(T, X.filter((_, i) => f[i] === 0)) }; },
  "fn-vary-long-run-table/asymptotes-from-values/table": (q, T) => { const { k, h, c } = q.params, f = (x) => k + c / (x - h); return { a: Math.round(f(1e7)), b: only(T, whole(-30, 30, (x) => Math.abs(f(x + 1e-6)) > 1e5)) }; },
  "fn-vary-extremes-on-interval/greatest-and-least-with-technology/equation": (q, T) => { const { c, a, b } = q.params, f = (x) => T.poly(c.slice().reverse(), x); return { a: near(T, T.extremum(f, a, b, "max").value), b: near(T, T.extremum(f, a, b, "min").value) }; },
  "fn-vary-hump-features/features-of-a-new-curve/equation": (q, T) => {
    const { a, b, c, k } = q.params, f = (x) => a * x * Math.exp(-b * x) + c, m = T.extremum(f, 0, 30), r = T.roots((x) => f(x) - k, 0, 120, 12000);
    T.require(r.length === 2, "two solutions");
    return { a: f(0), b: near(T, m.x, 1e-4), c: near(T, m.value), d: near(T, f(1000)), e: near(T, r[1]) };
  },
  "fn-vary-composite-order/order-from-a-description/words": (q, T) => {
    const { a, b, sq, first } = q.params, f = (x) => (sq ? x ** 2 : x * a), machine = (x) => { let y = x; if (first) { y = f(y); y += b; } else { y += b; y = f(y); } return y; };
    return { a: T.optionWhere(q, "a", (code) => [-2, 1, 3.5].every((x) => eq(at(code, { x }), machine(x)))) };
  },
  "fn-vary-composite-table/composite-and-inverse-from-table/table": (q, T) => { const { f, g, a, b } = q.params, X = [1, 2, 3, 4, 5], F = new Map(X.map((x, i) => [x, f[i]])), G = new Map(X.map((x, i) => [x, g[i]])); return { a: F.get(G.get(a)), b: only(T, X.filter((x) => F.get(x) === b)) }; },
  "fn-vary-inverse-meaning/meaning-of-an-inverse-value/words": (q, T) => ({ a: T.optionWhere(q, "a", (v) => Array.isArray(v) && new Map([[v[0], v[1]]]).get(q.params.a) === q.params.b) }),
  "fn-vary-composite-constant/constant-from-a-composite-value/equation": (q, T) => { const { b, c, p, v } = q.params, g = (x) => x * x + c, a = only(T, whole(-60, 60, (a) => a * g(p) + b === v)); return { a: g(p), b: a, c: g(a + b) }; },
  "fn-vary-composite-undo/recover-the-inner-function/equation": (q, T) => {
    const { a, b, A, B, t } = q.params, f = (x) => a * x + b, h = []; for (let m = -40; m <= 40; m++) for (let c = -40; c <= 40; c++) if ([0, 1].every((x) => f(m * x + c) === A * x + B)) h.push([m, c]);
    const [m, c] = only(T, h, "inner function"); return { a: m, b: c, c: m * f(t) + c };
  },
  "fn-vary-inverse-domain/domain-of-the-inverse/equation": (q, T) => { const { h, k, v } = q.params, f = (x) => (x - h) ** 2 + k, I = whole(h, h + 40, () => true); return { a: Math.min(...I.map(f)), b: only(T, I.filter((x) => f(x) === v)) }; },
  "fn-vary-inverse-error/find-the-mistake/table": (q, T) => {
    // a line is right when the true pair (x, y) with x = f(y) satisfies it
    const { a, b, c, t, lines } = q.params, f = (y) => (a * y + b) / c, bad = lines.findIndex((l) => [1, 2.5, -3].some((y) => Math.abs(at(l, { x: f(y), y })) > 1e-9)) + 1;
    return { a: T.option(bad), b: only(T, whole(-80, 80, (x) => eq(f(x), t))) };
  },
  "fn-vary-composite-logarithm/composite-with-logarithm/equation": (q, T) => {
    const { a, b, p, w, v } = q.params, f = (x) => Math.log(x + a), g = (x) => x * x + b;
    return { a: near(T, f(g(p))), b: near(T, root((x) => f(x) - v, -a + 1e-9, 1e4)), c: near(T, root((x) => g(f(x)) - w, 1 - a, 1e4)) };
  },
};
