// Independent verifiers for assets/js/engine/generators/chal-a-2.js: step-by-step simulation, searches,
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
  "fn-chal-second-tablet/safe-waiting-time/words": (q, T) => {
    const { a, b, W, L, level } = q.params, C = (t) => (t < 0 ? 0 : (a * t) / Math.exp(b * t)), peak = (w) => T.extremum((t) => C(t) + C(t - w), w, w + 40, "max", 4000).value, r = T.roots((t) => C(t) - level, 0, 80, 8000);
    T.require(r.length === 2, "two times at this level"); const N = whole(1, 40, (w) => peak(w) <= L);
    T.require(N.every((w, i) => !i || w === N[i - 1] + 1) && N[N.length - 1] === 40, "every longer wait is safe too");
    return { a: rel(T, T.extremum(C, 0, 60).value), b: rel(T, r[1] - r[0]), c: rel(T, peak(W)), d: N[0] };
  },
  "fn-chal-two-drones/greatest-gap/graph": (q, T) => {
    const [fa, fb] = q.graph.functions.map((f) => f.fn), at2 = (f, t) => T.evalGraph(f, t), { D } = q.params, tb = fb.points[1][0], t2 = fa.points[2][0], gap = (t) => at2(fb, t) - at2(fa, t);
    const all = whole(0, tb, () => true); T.require(all.filter((t) => t > t2).every((t) => gap(t) > 0), "B stays ahead");
    return { a: only(T, T.roots(gap, 1, tb, 4001).map((x) => Math.round(x * 1e6) / 1e6)), b: ({ t }) => gap(t), c: Math.max(...all.map((t) => Math.abs(gap(t)))), d: near(T, root((v) => at2(fa, t2) + v * (tb - t2) - D, 0, 100)) };
  },
  "fn-chal-milk-now-or-later/two-cooling-plans/words": (q, T) => {
    const { R, T0, t1, T1, V, v, m, W, goal } = q.params, k = root((x) => R + (T0 - R) * Math.exp(-x * t1) - T1, 0, 2), cool = (x, t) => { const n = 4000; for (let i = 0; i < n; i++) { const h = t / n, a = -k * (x - R), b = -k * (x + (h * a) / 2 - R); x += h * b; } return x; };
    const mix = (x) => x + ((m - x) * v) / (V + v), one = cool(mix(T0), W), two = mix(cool(T0, W)); T.require(one > two, "plan 2 is cooler");
    return { a: rel(T, k), b: rel(T, root((t) => cool(T0, t) - goal, 0, 60), 1e-5), c: rel(T, one, 1e-5), d: T.approx(one - two, 0.0501) };
  },
  "fn-chal-log-inverse-and-intersections/two-meeting-points/equation": (q, T) => {
    const { b, p, q: up, r, s, k } = q.params, lg = (x) => Math.log(x) / Math.log(b), f = (x) => lg(x - p) + up, meet = (a) => T.roots((x) => 2 * lg(x) - k - lg(x - a), a + 1e-7, 60, 30000).length;
    let u = 1e-3, v = 30; T.require(meet(0.02) === 2 && meet(v) < 2, "the count changes"); for (let i = 0; i < 16; i++) { const m = (u + v) / 2; if (meet(m) === 2) u = m; else v = m; }
    return { a: ({ x }) => root((y) => f(y) - x, p + 1e-14, p + 1e4), b: T.approx(root((y) => f(y) + 40, p, p + 1), 1e-6), c: near(T, only(T, T.roots((x) => f(x) + lg(x - r) - s, p + 1e-6, 80, 20000))), d: T.approx(u, 5e-3) };
  },
  "fn-chal-same-graph-two-ways/equivalent-transformations/equation": (q, T) => {
    const { a, c, n, h, B, C, m, e } = q.params, xs = [0.4, 1.1, 2.3], same = (f) => { const v = xs.map(f); T.require(v.every((y) => eq(y, v[0], 1e-6)), "one value works for every point"); return v[0]; };
    // follow single points of each graph
    const V = same((x) => a ** x / a ** (x + c)), H = same((x) => root((z) => z ** n - h ** n * x ** n, 0, 100) ** -1 * x), U = same((x) => root((z) => C * a ** z - B * a ** x, -20, 60) - x);
    const N = same((x) => { const X = x * a ** m, y = -Math.log(x) / Math.log(a) + e; return a ** y * X; });
    return { a: near(T, V), b: near(T, H), c: near(T, U), d: near(T, N) };
  },
  "fn-chal-sound-editor/order-of-effects/words": (q, T) => {
    const { L, m, s, d, g, first, L2, m2, A, B } = q.params, slow = (t) => s * t, delay = (t) => t + d, loud = (t) => (t < 0 || t > L ? 0 : 5 + Math.sin(t) + t / 9), other = [...Array(9).keys()].map((i) => ((i + 1) * L) / 11);
    const rule = { sd: (t) => g * loud((t - d) / s), ds: (t) => g * loud(t / s - d), fast: (t) => g * loud(s * t - d), early: (t) => g * loud((t + d) / s) }, moved = (t) => (first ? delay(slow(t)) : slow(delay(t)));
    const hits = []; for (let u = 1; u <= 40; u++) for (let w = 0; w <= 60; w++) if (eq((m2 * u) / 4 + w, A) && eq((L2 * u) / 4 + w, B)) hits.push([u / 4, w]);
    return { a: first ? slow(delay(m)) : delay(slow(m)), b: T.optionWhere(q, "b", (v) => other.every((t) => eq(rule[v](moved(t)), g * loud(t)))), c: slow(delay(0)) - delay(slow(0)), d: near(T, only(T, hits)[0]), e: hits[0][1] };
  },
  "t3-chal-radio-range/time-in-range/words": (q, T) => {
    const { be, ph, d, r, v } = q.params, dir = (b) => [Math.sin(T.rad(b)), Math.cos(T.rad(b))], L = dir(be).map((x) => d * x), u = dir(ph), F = (t) => u.map((x) => x * t), dist = (t) => Math.hypot(F(t)[0] - L[0], F(t)[1] - L[1]), x = T.roots((t) => dist(t) - r, 0, 60, 6000);
    T.require(x.length === 2 && x[0] > 0, "the ferry enters and leaves the range"); const B = F(x[0]), back = (T.deg(Math.atan2(B[0] - L[0], B[1] - L[1])) + 360) % 360;
    return { a: rel(T, T.extremum(dist, 0, 60, "min").value), b: rel(T, x[0]), c: rel(T, ((x[1] - x[0]) / v) * 60), d: rel(T, back) };
  },
  "t3-chal-mast-beside-road/elevation-along-road/words": (q, T) => {
    const { a, b, c, e } = q.params, y = root((z) => z / Math.tan(T.rad(a)) + z / Math.tan(T.rad(b)) - c, 0, 1e4), x = y / Math.tan(T.rad(a)), AF = Math.hypot(x, y), h = AF * Math.tan(T.rad(e)), el = (t) => T.deg(Math.atan2(h, Math.hypot(t - x, y))), TA = [-x, -y, -h], TM = [c / 2 - x, -y, -h], dot = (u, w) => u.reduce((s, z, i) => s + z * w[i], 0);
    T.require(x > 0 && x < c, "the mast is beside the road");
    return { a: rel(T, AF), b: rel(T, h), c: rel(T, T.extremum(el, 0, c).value), d: rel(T, T.deg(Math.acos(dot(TA, TM) / Math.sqrt(dot(TA, TA) * dot(TM, TM))))) };
  },
  "t3-chal-double-angle-triangle/third-side-exactly/equation": (q, T) => {
    const { a, b, area } = q.params, side = (th) => (a * Math.sin(2 * th)) / Math.sin(th) - b, th = root(side, 1e-6, Math.PI / 3), C = Math.PI - 3 * th, X = [b * Math.cos(th), b * Math.sin(th)], c = b * Math.cos(th) + a * Math.cos(2 * th), Y = [c, 0];
    T.require(C > 0 && eq(Math.hypot(X[0] - Y[0], X[1] - Y[1]), a, 1e-6), "the triangle closes");
    return { a: near(T, Math.cos(th)), b: near(T, Math.sin(th)), c: near(T, c), d: near(T, area ? Math.abs(X[1] * Y[0]) / 2 : T.extremum((x) => Math.hypot(X[0] - x, X[1]), -100, 200, "min").value, 1e-6) };
  },
  "t3-chal-how-many-solutions/four-solutions/equation": (q, T) => {
    const { A, B, C } = q.params, f = (x) => A * Math.cos(2 * x) + B * Math.sin(x) + C, n = 7200, v = whole(0, n - 1, () => true).map((i) => f(((i + 0.37) * 2 * Math.PI) / n)), count = (k) => v.filter((y, i) => (y < k) !== (v[(i + 1) % n] < k)).length;
    const hi = T.extremum(f, 0, 2 * Math.PI, "max", 5000).value, lo = T.extremum(f, 0, 2 * Math.PI, "min", 5000).value, four = whole(1, 2999, (i) => count(lo + ((hi - lo) * i) / 3000) === 4).map((i) => lo + ((hi - lo) * i) / 3000);
    T.require(four[four.length - 1] > hi - (hi - lo) / 1000, "four solutions up to the greatest value");
    return { a: ({ s }) => (Math.abs(s) <= 1 ? f(Math.asin(s)) : A * (1 - 2 * s * s) + B * s + C), b: near(T, hi), c: near(T, lo), d: T.approx(four[0], (hi - lo) / 1000) };
  },
  "t3-chal-two-cabins/both-cabins-above/words": (q, T) => {
    const { g, R, P0, t1, tau, W } = q.params, h = (t) => { const a = (t / P0) * 2 * Math.PI - Math.PI / 2; return g + R + R * Math.sin(a); }, r = T.roots((t) => h(t) - W, 0, P0, 6000), both = T.roots((t) => Math.min(h(t), h(t - tau)) - W, 0, P0, 6000);
    T.require(r.length === 2 && both.length === 2, "one time interval each");
    return { a: rel(T, h(t1)), b: rel(T, r[1] - r[0]), c: near(T, T.roots((t) => h(t) - h(t - tau), tau + 1e-6, tau + P0, 6001)[0]), d: rel(T, both[1] - both[0]) };
  },
  "t3-chal-breathing/rest-to-exercise/words": (q, T) => {
    const { lo, hi, P0, lo2, hi2, V } = q.params, f = (t) => lo + (hi - lo) * Math.sin((Math.PI * t) / P0) ** 2, r = T.roots((t) => f(t) - V, 0, P0, 6000);
    T.require(r.length === 2, "one interval above the level"); const m = root((s) => s * f(P0 / 2) - s * f(0) - (hi2 - lo2), 0, 50);
    return { a: ({ t }) => f(t), b: rel(T, r[1] - r[0]), c: near(T, m), d: near(T, root((n) => m * lo + n - lo2, -50, 50)) };
  },
  "t3-chal-fountain/design-the-jet/words": (q, T) => {
    const { v, th, D, L, H, up } = q.params, G = 9.8;
    // follow the water: time in the air from the height, then the distance and the greatest height
    const fly = (s, a) => { const u = s * Math.sin(T.rad(a)), t = (2 * u) / G; return [s * Math.cos(T.rad(a)) * t, T.extremum((x) => u * x - (G * x * x) / 2, 0, t, "max", 50).value]; }, r = T.roots((a) => fly(v, a)[0] - D, 1, 89, 900);
    T.require(r.length === 2, "two angles"); const angle = root((a) => fly(9, a)[1] / fly(9, a)[0] - H / L, 1, 89);
    return { a: rel(T, fly(v, th)[0]), b: rel(T, r[1]), c: ({ x }) => { const w = fly(7, T.deg(Math.atan(x))); return up ? w[1] / w[0] : w[0] / w[1]; }, d: rel(T, root((s) => fly(s, angle)[0] - L, 0.1, 100)) };
  },
  "t3-chal-belt-and-wheels/length-of-belt/diagram": (q, T) => {
    const { r, R, c, n, N } = q.params, pts = []; // the belt is the edge of the smallest convex shape around both wheels
    for (let i = 0; i < 20000; i++) { const a = (2 * Math.PI * i) / 20000, u = [Math.cos(a), Math.sin(a)]; pts.push(Math.max(R, c * u[0] + r)); }
    const len = (T.sum(pts) * 2 * Math.PI) / 20000, turn = root((a) => R - c * Math.cos(a) - r, 0, Math.PI), P = [R * Math.cos(turn), R * Math.sin(turn)], Q = [c + r * Math.cos(turn), r * Math.sin(turn)];
    return { a: rel(T, Math.hypot(P[0] - Q[0], P[1] - Q[1])), b: rel(T, turn), c: rel(T, len, 1e-5), d: rel(T, N / ((n / 60) * (R / r))) };
  },
  "t3-chal-unit-circle-points/points-from-one-ratio/equation": (q, T) => {
    const { val, give, obt } = q.params, th = root((x) => Math[give](x) - val[0] / val[1], obt ? Math.PI / 2 + 1e-9 : 0, obt ? Math.PI : Math.PI / 2 - 1e-9), at2 = (a) => [Math.cos(a), Math.sin(a)], area = (A, B, C) => Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2, P = at2(th), S = at2(2 * th);
    return { a: near(T, give === "cos" ? P[1] : P[0]), b: near(T, S[1]), c: near(T, (S[1] - P[1]) / (S[0] - P[0]), 1e-5), d: near(T, area([0, 0], P, S)), e: near(T, area(P, at2(Math.PI - th), at2(Math.PI + th))) };
  },
};
