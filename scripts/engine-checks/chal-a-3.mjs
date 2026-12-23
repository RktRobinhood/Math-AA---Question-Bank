// Independent verifiers for assets/js/engine/generators/chal-a-3.js: step-by-step simulation, searches,
// numerical integrals and exact counting, in place of the formulas the generators use.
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
const tot = (from, to, f) => { let s = 0; for (let k = from; k <= to; k++) s += f(k); return s; };
export default {
  "t1-chal-inv-turning-path/endless-turning-path/words": (q, T) => {
    // walk move by move with a heading and a step length
    const { L, r, m, N, cm, D, way, big } = q.params, walk = (n, k, th) => { let x = 0, y = 0, h = 0, s = L, len = 0; for (let i = 0; i < n; i++) { x += s * Math.cos(h); y += s * Math.sin(h); len += s; h += th; s *= k; } return { x, y, len }; }, th = (m * Math.PI) / N, P0 = walk(4000, r, th), O0 = Math.hypot(P0.x, P0.y), gap = (n, P = P0, k = r) => { const z = walk(n, k, th); return Math.hypot(z.x - P.x, z.y - P.y); };
    const end = (t) => { const e = walk(4000, r, t); return Math.hypot(e.x, e.y); }, k2 = way === "one" ? 1 : big, c = 1 - k2 * Math.cos(th), s = k2 * Math.sin(th), P2 = { x: (L * c) / (c * c + s * s), y: (L * s) / (c * c + s * s) }, g = [3, 10, 25, 40].map((n) => gap(n, P2, k2));
    T.require(gap(1) > gap(5) && gap(5) > gap(20), "gets nearer");
    return { a: rel(T, Math.hypot(...Object.values(walk(2, r, th)).slice(0, 2))), c: rel(T, O0), d: ({ d, n }) => { const e = gap(7) / O0; return d * Math.exp((n * Math.log(e)) / 7); }, e: whole(1, 400, (n) => gap(n) < cm / 100)[0], f: rel(T, P0.len / O0), g: rel(T, root((t) => end(t) - D, 1e-6, Math.PI)), h: T.option(g.every((v) => eq(v, g[0], 1e-6)) ? 1 : g[3] > 2 * g[0] ? 2 : 3) };
  },
  "t1-chal-inv-nearly-whole-powers/powers-near-integers/words": (q, T) => {
    // exact integer arithmetic: (x + y sqrt b) held as a pair of whole numbers
    const { a, b, N, K, c, e, M, way } = q.params, pow = (c0, d, n) => { let x = 1n, y = 0n; const C = BigInt(c0), B = BigInt(d); for (let i = 0; i < n; i++) [x, y] = [x * C + y * B, x + y * C]; return [x, y]; }, SC = 10n ** 60n, isqrt = (v) => { let x = 1n << BigInt(Math.ceil(v.toString(2).length / 2) + 1); for (;;) { const z = (x + v / x) >> 1n; if (z >= x) return x; x = z; } };
    const off = (c0, d, n) => { const [x, y] = pow(c0, d, n), v = x * SC + isqrt(y * y * BigInt(d) * SC * SC), f = v % SC; return f * 2n < SC ? Number(f) / 1e60 : -Number(SC - f) / 1e60; }; // signed distance above the nearest whole number
    const tw = (n) => Number(2n * pow(a, b, n)[0]), al = a + Math.sqrt(b), be = a - Math.sqrt(b), k = Math.abs(off(c, e, M));
    for (let n = 1; n < 40; n++) { const [X, Y, Z] = [n, n + 1, n + 2].map((i) => 2n * pow(a, b, i)[0]); T.require(Z === BigInt(2 * a) * Y - BigInt(a * a - b) * X, "recurrence"); }
    T.require(k > 0 && k < 0.01, "close to a whole number");
    return { a: ({ x }) => (x - al) * (x - be), b: tw(2), d: tw(N), e: rel(T, Math.abs(off(a, b, N))), f: whole(1, 120, (n) => Math.abs(off(a, b, n)) * 10 ** K < 1)[0], g: T.option(off(c, e, M) > 0 ? 1 : -1), h: T.option(way === "display" ? 1 : 5) };
  },
  "t3-chal-inv-functions-that-return/functions-that-return/words": (q, T) => {
    const { x, y, N, m, R, H, g, h, way } = q.params, f = (k, z) => (z + k) / (1 - k * z), it = (k, z, n) => { for (let i = 0; i < n; i++) z = f(k, z); return z; }, first = (k) => whole(1, 60, (n) => [0.2137, 0.5511, 1.317].every((z) => eq(it(k, z, n), z, 1e-7)))[0], c = (u, v) => { const w = [0.05, 0.11].map((z) => { const o = f(u, f(v, z)); return (o - z) / (1 + o * z); }); T.require(eq(w[0], w[1], 1e-8), "one function"); return w[0]; };
    const ks = whole(1, R - 1, (j) => 2 * j < R).map((j) => Math.tan((j * Math.PI) / R)).filter((k) => first(k) === R);
    T.require(whole(0, 60, (n) => Math.abs(Math.cos((n * Math.PI) / H)) < 1e-9).length === 0, "every term exists"); return { a: near(T, it(1, x / y, 3)), c: ({ n }) => { const k = Math.tan(Math.PI / H / 1000); let z = 0, i = 0; for (; i < Math.floor(n * 1000); i++) z = f(k, z); return f(Math.tan(((n * 1000 - i) * Math.PI) / H / 1000), z); }, d: first(Math.tan((m * Math.PI) / N)), e: rel(T, Math.max(...ks)), f: ({ a, b }) => c(a, b), g: near(T, root((b) => c(g / h, b) - 1, 0, 1)), h: (T.require(way !== "rounded" || (Math.abs(it(q.params.kr, 0, q.params.S)) < 0.005 && Math.abs(it(q.params.kr, 0, q.params.S)) > 1e-9), "near but not exact"), T.option(way === "rounded" ? 1 : 5)) };
  },
  "t5-chal-inv-unknown-spinner/learning-from-results/words": (q, T) => {
    const { A, K, t, s, u, W, Z, high } = q.params, I = (m, n) => T.integrate((x) => x ** m * (1 - x) ** n, 0, 1), next = (k, n) => I(k + 1, n - k) / I(k, n - k), dens = (p) => p ** s * (1 - p) ** u, mdl = high ? next(Z, Z) : next(0, Z);
    return { a: near(T, I(A, 1)), c: whole(1, 40, (n) => I(n, n) * 10 ** K < 1)[0], d: ({ n }) => { const c = [2, 3, 4, 5, 6, 7, 8].map((v) => 1 / (T.nCr(v, 2) * I(2, v - 2))); T.require(c.every((w, i) => eq(w, i + 3, 1e-5)), "depends on n only"); return 1 / (c[0] + (n - 2) * (c[1] - c[0])); }, e: ({ k, n }) => next(k, n), f: whole(1, 200, (n) => (n + 1) / (n + 2) > t / 100 + 1e-12 && Math.abs(next(n, n) - (n + 1) / (n + 2)) < 1e-5)[0], g: near(T, T.integrate((p) => p ** (W + 1) * dens(p), 0, 1) / T.integrate((p) => p ** W * dens(p), 0, 1)), h: T.option(mdl > 0.5 ? 1 : 2) };
  },
  "t5-chal-inv-slowing-boat/power-of-the-speed/words": (q, T) => {
    // time and distance as integrals over the speed: dt = dv / (k v^p), ds = v dt; v = w^8 removes the steep part near 0
    const { V, k, D, q: pq, last } = q.params, W = V ** 0.125, time = (p, to = 0) => T.integrate((w) => (8 * w ** 7) / (k * w ** (8 * p)), to ** 0.125 || 1e-9, W), dist = (p, to = 0) => T.integrate((w) => (8 * w ** 15) / (k * w ** (8 * p)), to ** 0.125 || 1e-9, W);
    const lim = (f) => { const v = [1e-6, 1e-9, 1e-12].map((x) => f(pq, x)); return v[2] - v[1] < 0.9 * (v[1] - v[0]); };
    return { a: ({ t }) => { let v = V; const n = 4000, dt = t / n; for (let i = 0; i < n; i++) { const m = v - (k * v * dt) / 2; v -= k * m * dt; } return v; }, b: rel(T, dist(1), 1e-5), d: ({ p }) => time(p), e: ({ p }) => dist(p), f: rel(T, root((p) => dist(p) - D, 0, 1), 1e-5), g: T.option(lim(time) ? 3 : lim(dist) ? 1 : 2), h: T.option(last === "high" ? 1 : 5) };
  },
  "t4-chal-inv-stop-in-time/best-number-of-rounds/words": (q, T) => {
    // the whole game tree, round by round
    const { pr, g, N, c, sec, lose, wins, T: aim } = q.params, E = (n, p) => { let live = 1, e = 0; for (let i = 1; i <= n; i++) live *= p; e = live * (g * n) + (1 - live) * 0; return e; }, best = (p) => { const v = whole(1, 200, () => true).map((n) => E(n, p)), m = Math.max(...v); return v.indexOf(m) + 1; };
    const lo = root((p) => (best(p) >= N ? 1 : -1), 0.3, 0.97), hi = root((p) => (best(p) > N ? 1 : -1), 0.3, 0.97), m = 1e7, after = (S) => (wins.reduce((u, w) => u + S + w, 0) + lose * 0) / sec, prize = whole(1, 40, () => true).map((n) => (n * g >= aim ? pr ** n : 0)), top = prize.indexOf(Math.max(...prize)) + 1;
    T.require(wins.length + lose === sec, "all sectors named");
    return { a: rel(T, E(2, pr)), b: ({ n, p }) => { const x = Math.floor(n); return (E(x + 1, p) / (x + 1)) * p ** (n - x - 1) * n; }, d: rel(T, Math.max(...whole(1, 200, () => true).map((n) => E(n, pr)))), e: near(T, hi - lo), f: T.approx((m / (m + 1)) ** (c * m), 1e-6), g: whole(0, 200, (S) => after(S) > S + 1e-9).pop(), h: T.optionWhere(q, "h", (v, i, o) => o.includes(`$${top}$ rounds`)) };
  },
  "t1-chal-ai-inv-door-codes/growth-of-codes/words": (q, T) => {
    // list or count codes directly: choose the places of the symbols
    const { a, b, N, K, Lb } = q.params, count = (n, B = b) => tot(0, Math.ceil(n / 2), (s) => (n - s + 1 >= s ? T.nCr(n - s + 1, s) * B ** s * a ** (n - s) : 0)); let two = 0;
    for (let i = 0; i < a + b; i++) for (let j = 0; j < a + b; j++) if (!(i >= a && j >= a)) two++;
    const grow = (B) => count(61, B) / count(60, B), end = (n) => { const y = b * (n === 1 ? 1 : a * (n === 2 ? 1 : count(n - 2))); return [count(n) - y, y]; };
    const at2 = q.parts[1].answer.options.map((o) => o.match(/-?\d+/g).map(Number));
    const okM = at2.findIndex(([p, r, s, u]) => [1, 2, 3].every((n) => { const [x, y] = end(n), [X, Y] = end(n + 1); return p * x + r * y === X && s * x + u * y === Y; }));
    return { a: two, b: { index: okM }, c: count(N), d: rel(T, grow(b), 1e-5), e: whole(1, 30, (n) => count(n) >= 10 ** K)[0], f: rel(T, 100 * (1 - count(61) / (a + b) ** 61 / (count(60) / (a + b) ** 60)), 1e-4), g: whole(1, 60, (B) => grow(B) >= Lb)[0], h: T.optionWhere(q, "h", (v) => v === 1 || v === 5) };
  },
  "t4-chal-ai-inv-service-or-wait/critical-service-cost/words": (q, T) => {
    const { a, b, R, a2, fee, way } = q.params, step = ([g, w, h], A) => [g * (1 - A) + h, g * A + w * (1 - b), w * b], far = (f, v) => { for (let i = 0; i < 6000; i++) v = f(v); return v; }, one = (A) => far((v) => step(v, A), [1, 0, 0]), two = (A) => far(([g, w]) => [g * (1 - A) + w, g * A], [1, 0]), x = (A) => (R * one(A)[2]) / two(A)[1];
    const s1 = fee < x(a), s2 = fee < x(a2);
    return { a: rel(T, run(4, [1, 0, 0], (v) => step(v, a))[3][2]), b: rel(T, one(a)[2]), c: rel(T, R * one(a)[2]), d: rel(T, two(a)[1]), e: rel(T, x(a)), f: ({ a: A }) => x(A), g: T.option(s1 && s2 ? 3 : s1 ? 1 : s2 ? 2 : 4), h: T.option(way === "memory" ? 1 : 5) };
  },
  "t5-chal-ai-inv-busy-road/greatest-traffic-flow/words": (q, T) => {
    const { L, b, c, V, Lt, v1, goal, way } = q.params, F = (v, l = L, B = b, C = c) => 3600 / ((l + v * (B + C * v)) / v), top = (l, B, C) => T.extremum((v) => F(v, l, B, C), 0.5, 60, "max", 3000), t0 = top(L, b, c), t1 = way === "b" ? top(L, b * 0.7, c) : way === "c" ? top(L, b, c * 1.4) : top(L * 1.4, b, c), sgn = (u, v) => (Math.abs(u - v) < 1e-3 * v ? 0 : Math.sign(u - v)), key = `${sgn(t1.x, t0.x)},${sgn(t1.value, t0.value)}`;
    return { a: rel(T, F(V)), b: rel(T, t0.x, 1e-4), c: rel(T, t0.value), d: ({ L: l, c: C }) => { let u = 0.5, v = 60; for (let i = 0; i < 200; i++) { const m = u + (v - u) * 0.4, n = u + (v - u) * 0.6; if ((l + C * m * m) / m > (l + C * n * n) / n) u = m; else v = n; } return u; }, e: T.option({ "0,1": 1, "-1,-1": 2, "1,-1": 3, "1,1": 4, "0,-1": 5, "-1,1": 6 }[key]), f: rel(T, root((p) => top(L + ((Lt - L) * p) / 100, b, c).x - v1, 0, 100), 1e-3), g: rel(T, root((B) => top(L, B, c).value - goal, 0.01, b), 1e-4), h: T.option(1) };
  },
  "t4-chal-ai-inv-mixed-samples/best-group-size/words": (q, T) => {
    // expected tests from the distribution of the number of contaminated samples
    const { pr, G, M, H, s, pz } = q.params, tests = (n, p) => tot(0, n, (k) => T.binomPmf(n, p, k) * (k ? n + 1 : 1)), per = (n, p) => tests(n, p) / n, all = whole(2, 80, () => true), least = (p) => all.reduce((u, n) => (per(n, p) < per(u, p) ? n : u), 2), bz = least(pz);
    return { a: rel(T, tot(1, G, (k) => T.binomPmf(G, pr, k))), b: rel(T, tests(G, pr)), c: ({ n }) => (1 * (1 - pr) ** n + (n + 1) * (1 - (1 - pr) ** n)) / n, d: least(pr), e: rel(T, root((p) => tests(M, p) - M, 1e-6, 0.9)), f: rel(T, tot(0, H / 2, (k) => T.binomPmf(H / 2, pr, k) * (k ? H + 1 : 1)) / H), g: rel(T, 1 - s + s * (1 - s)), h: T.option(per(bz, pz) < 1 - 1e-3 ? (bz === 3 ? 1 : 9) : 2) };
  },
};
