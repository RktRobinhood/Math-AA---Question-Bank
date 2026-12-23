// Independent verifiers for assets/js/engine/generators/chal-c-1.js: search, simulation and numerical calculus on
// the raw parameters, in place of the algebra the generators use.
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
  "t1-chal-shuffled-playlist/arrangements-then-size/words": (q, T) => {
    const { p, b, k, w } = q.params, N = p + b, pop = (m) => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; }, sets = (n, r) => whole(0, 2 ** n - 1, (m) => pop(m) === r), fac = (n) => (n < 2 ? 1 : n * fac(n - 1)), all = sets(N, b);
    const block = all.filter((m) => { while (!(m & 1)) m >>= 1; return m === 2 ** b - 1; }).length, P = (n) => { const N = n + b; let v = 1; for (let i = 0; i < b; i++) v *= (n + 1 - i) / (N - i); return v; }, apart = all.filter((m) => !(m & (m >> 1))).length / all.length;
    T.require(T.close(P(p), apart), "the product agrees with the list"); return { a: block * fac(p) * fac(b), b: apart, c: sets(N, k).filter((m) => pop(m & (2 ** b - 1)) >= 2).length, d: whole(p, 200, (n) => P(n) > w / 100)[0] };
  },
  "t1-chal-sum-with-a-gap/telescoping-general-gap/equation": (q, T) => {
    const { m, c, g, u } = q.params, S = (n, m) => { let s = 0; for (let k = 1; k <= n; k++) s += c / (k * (k + m)); return s; }, lim = (m) => { const f = (n) => S(n, m) + c / n - (c * (m + 1)) / (2 * n * n); return f(200000); }, L = lim(m);
    let n = 1, s = c / (1 + m); while (L - s >= c / u) { n++; s += c / (n * (n + m)); }
    // between whole numbers the finite sum is continued with the tail from n to infinity
    return { a: near(T, (c / (2 * (2 + m))) / (1 / 2 - 1 / (2 + m))), b: ({ n }) => { let t = 0; for (let k = 1; k <= 200000; k++) t += c / (k * (k + m)) - c / ((k + n) * (k + n + m)); return t + c / 200000 - c / (200000 + n); }, c: near(T, L, 1e-7), d: near(T, lim(g), 1e-7), e: n };
  },
  "t1-chal-robot-with-shorter-legs/spiral-limit-point/words": (q, T) => {
    const { L, r, n, d, e, D2 } = q.params, walk = (th) => { const pts = [[0, 0]]; let l = L, a = 0; for (let i = 0; i < 700; i++) { pts.push(add(pts[i], pol(l, a))); l *= r; a += th; } return pts; }, w = walk((n * PI) / d), Q = w[700];
    let tot = 0; for (let i = 0; i < 700; i++) tot += len(add(w[i + 1], mul([-1, 0], w[i])));
    return { a: near(T, len(w[2])), b: near(T, tot), c: near(T, len(Q)), d: w.findIndex((z) => len(add(z, mul([-1, 0], Q))) < e), e: near(T, bisect((t) => len(walk(t)[700]) - D2, 0.001, PI), 1e-4) };
  },
  "t1-chal-triangle-of-roots/cubic-roots-geometry/equation": (q, T) => {
    const { u, v, r, up, big } = q.params, S = 2 * u + r, w = [u, v], w2 = mul(w, w), w3 = mul(w2, w), im = (k) => w3[1] - S * w2[1] + k * w[1], k = bisect(im, -999, 999), m = -(w3[0] - S * w2[0] + k * w[0]), f = (x) => x ** 3 - S * x * x + k * x + m, real = only(T, whole(-60, 60, (x) => eq(f(x), 0, 1e-6)));
    const side = (t) => Math.hypot(t - u, v), right = whole(-30, 30, (t) => eq(2 * side(t) ** 2, 4 * v * v)), e = [bisect((t) => side(t) - 2 * v, -40, u), bisect((t) => side(t) - 2 * v, u, 40)];
    return { a: real, b: near(T, k), c: near(T, tri([u, v, 0], [u, -v, 0], [real, 0, 0])), d: right[big ? 1 : 0], e: near(T, e[up ? 1 : 0]) };
  },
  "t1-chal-cubic-by-triple-angle/trigonometric-solution/equation": (q, T) => {
    const { k, n, r } = q.params, c0 = -n * Math.sqrt(r) * k ** 3, x = T.roots((x) => x ** 3 - 3 * k * k * x + c0, -4 * k - 0.0137, 4 * k, 9001); T.require(x.length === 3, "three solutions");
    const p = only(T, whole(1, 40, (p) => { const v = x.map((t) => (Math.abs(t) <= p ? Math.cos(3 * Math.acos(t / p)) : NaN)); return eq(v[0], v[1], 1e-6) && eq(v[1], v[2], 1e-6); }));
    return { a: ({ c }) => { const z = [c, 0], s2 = 1 - c * c; return mul(mul(z, z), z)[0] - 3 * c * s2; }, b: p, c: near(T, Math.cos(3 * Math.acos(x[0] / p))), d: near(T, Math.acos(x[2] / p)), e: near(T, (x[0] * x[1] * x[2]) / p ** 3), f: near(T, x[0] ** 2 + x[1] ** 2 + x[2] ** 2) };
  },
  "t1-chal-one-way-streets/free-flow-in-a-network/words": (q, T) => {
    const { e, o, M, z0, ok, more } = q.params, sol = (e, o, k) => T.range(0, M).filter((z) => { const x = z + e, y = x - o; return y - k === z; }).map((z) => [z + e, z + e - o, z]), k = only(T, whole(-60, 60, (k) => sol(e, o, k).length > 0)), l = sol(e, o, k).filter((s) => s.every((v) => v >= 0 && v <= M)), t = l.map((s) => T.sum(s)), at0 = sol(e, o, k).filter((s) => s[2] === z0)[0];
    T.require(q.parts[2].prompt.includes(`$${T.sum(at0)}$`), "the printed total"); const now = sol(e + more, ok ? o + more : o - more, k);
    return { a: k, b: ({ z }) => z + e - o, c: at0[0], d: Math.max(...t) - Math.min(...t), e: T.option(now.length > 3 ? "many" : now.length === 0 ? "none" : "one") };
  },
  "fn-chal-dose-window/dose-from-duration/words": (q, T) => {
    const { k, b, m, Mx, D, T: H } = q.params, C = (D) => (t) => (k * D * t) / (t * t + b), len0 = (D) => { const r = T.roots((t) => C(D)(t) - m, 0.0001, 200, 40000); return r.length === 2 ? r[1] - r[0] : 0; }, top = (D) => T.extremum(C(D), 0, 60, "max", 3000).value, lo = bisect((D) => len0(D) - H, 10, 1500 * 1), hi = bisect((D) => top(D) - Mx, 1, 5000);
    return { a: near(T, top(D)), b: near(T, len0(D)), c: near(T, lo, 1e-4), d: near(T, hi, 1e-4), e: whole(1, 200, (n) => top(10 * n) <= Mx && len0(10 * n) >= H).length };
  },
  "fn-chal-line-across-a-folded-parabola/line-position-by-count/equation": (q, T) => {
    const { a, p, c, c1, ks } = q.params, f = (x) => Math.abs(x * x - a * a), meet = (p, k) => { const g = (x) => f(x) - p * x - k, r = T.roots(g, -20.00371, 20, 40007); let extra = 0; for (const x of [-a, a, -p / 2]) if (Math.abs(g(x)) < 1e-9 && !r.some((y) => Math.abs(y - x) < 1e-3)) extra++; return r.length + extra; };
    const xs = T.roots((x) => f(x) - c, -20.00371, 20, 40007); T.require(xs.length === 4, "two intervals");
    const v = T.extremum((x) => a * a - x * x - p * x, -a, a, "max").value, u = whole(-60, 90, (k) => meet(p, k) === 3)[0]; T.require(meet(p, u + 0.05) === 4 && meet(p, v - 0.02) === 4 && meet(p, v + 0.02) === 2 && meet(p, u - 0.05) === 2, "four points between u and v");
    return { a: meet(0, c1), b: near(T, xs[1] - xs[0] + xs[3] - xs[2]), c: near(T, v), d: u, e: meet(p, ks) };
  },
  "fn-chal-power-of-a-heater/squared-wave/words": (q, T) => {
    const { A, c, R, T: W, f } = q.params, pw = (c) => (t) => (A * Math.sin((2 * PI * t) / W) + c) ** 2 / R, P0 = pw(0), P1 = pw(c), per = whole(1, W, (s) => [0.3, 1.1, 2.7].every((t) => eq(P0(t + s), P0(t), 1e-7)))[0], n = 720000; let k = 0; for (let i = 0; i < n; i++) if (P0(((i + 0.5) * W) / n) >= (f * A * A) / R) k++;
    const v = (t) => A * Math.sin((2 * PI * t) / W) + c, lo = Math.min(...T.range(0, W, W / 4000).map(v)), z = eq(lo, 0, 1e-9) ? 1 : lo > 0 ? 0 : T.roots(v, 0.00013, W, 5000).length;
    return { a: per, b: T.approx(k / n, 1e-4), c: near(T, T.extremum(P1, 0, W).value), d: z, e: near(T, simpson(P1, 0, W) / W) };
  },
  "t3-chal-pilot-boat-meets-ship/interception-time-and-speed/words": (q, T) => {
    const { S, u, v } = q.params, D = (t) => len([S[0] + t * u[0], S[1] + t * u[1]]), sp = (t) => D(t) / t;
    return { a: near(T, T.extremum(D, 0, 20, "min", 8000).value), b: near(T, bisect((t) => sp(t) - v, 1e-6, 100)), c: near(T, T.extremum((s) => sp(Math.exp(s)), -5, 6, "min", 9000).value) };
  },
  "t3-chal-laser-off-a-mirror/reflection-point/words": (q, T) => {
    const { n, D0, A, B, ax, ay } = q.params, side = (X) => dot(n, X) - D0, F = P3(A, n, -side(A) / dot(n, n)), A1 = P3(A, P3(F, A, -1), 2); T.require(eq(dot(n, F), D0) && side(A) * side(B) > 0, "same side");
    // H gives the shortest path from A to the mirror and on to B: search in the plane
    const e1 = X3(n, Math.abs(n[0]) < 2 ? [1, 0, 0] : [0, 1, 0]), e2 = X3(n, e1), pt = (s, t) => P3(P3(F, e1, s), e2, t), L = (s, t) => len(P3(pt(s, t), A, -1)) + len(P3(pt(s, t), B, -1)); let s = 0, t = 0; for (let i = 0; i < 60; i++) { s = T.extremum((x) => L(x, t), -8, 8, "min", 60).x; t = T.extremum((x) => L(s, x), -8, 8, "min", 60).x; } const H = pt(s, t);
    return { a: near(T, F[ax]), b: near(T, A1[ax]), c: T.approx(H[ay], 2e-2), d: near(T, L(s, t)), e: near(T, dot(n, P3(A, H, -1)) / len(n) / len(P3(A, H, -1)), 2e-3) };
  },
  "t3-chal-shortest-in-a-family/least-length-by-product/equation": (q, T) => {
    const { p, q: Q, m } = q.params, th = Math.acos(m / (p * Q)), a = [p * Math.cos(th), p * Math.sin(th)], b = [Q, 0], c = (t) => [a[0] - t * b[0], a[1] - t * b[1]], e = T.extremum((t) => len(c(t)), -20, 20, "min", 9000);
    return { a: near(T, len(c(-1))), b: near(T, bisect((t) => dot(c(t), b), -50, 50)), c: near(T, e.value), d: near(T, tri([0, 0, 0], [...a, 0], [...b, 0])), e: near(T, bisect((t) => len(c(t)) - p, e.x, 50)) };
  },
  "t3-chal-solar-panels-on-a-frame/power-from-direction/words": (q, T) => {
    const { A, B, Dy, Dz, r, E } = q.params, D = (d) => [d, Dy, Dz], d = bisect((d) => len(P3(D(d), B, -1)) ** 2 - len(P3(D(d), A, -1)) ** 2 - len(P3(B, A, -1)) ** 2, 90, -90), S = 2 * tri(A, B, D(d)), u = P3(B, A, -1), v = P3(D(d), A, -1);
    // the part of the ray direction inside the plane, from two perpendicular sides
    const R = len(r), i = dot(r, u) / len(u) / R, j = dot(r, v) / len(v) / R, c = Math.sqrt(1 - i * i - j * j); return { a: near(T, d), b: near(T, S), c: near(T, Math.acos(c)), d: near(T, E * S * c), e: near(T, 100 / c - 100) };
  },
  "t3-chal-tube-between-two-pipes/common-perpendicular/words": (q, T) => {
    const { A, B, u, v } = q.params, D = (l, m) => len(P3(P3(A, u, l), P3(B, v, m), -1)), best = (l) => T.extremum((m) => D(l, m), -30, 30, "min", 300), e = T.extremum((l) => best(l).value, -9, 9, "min", 180), l = whole(-9, 9, (x) => eq(best(x).value, e.value, 1e-7));
    return { a: near(T, Math.abs(dot(u, v)) / len(u) / len(v)), b: only(T, l), c: near(T, e.value), d: near(T, e.value / 2) };
  },
  "t3-chal-pole-round-a-corner/longest-pole/words": (q, T) => {
    // inner corner at the origin; the pole meets the outer walls y = -b and x = -a ... its length for a slope angle t
    const { a, b, h, l2 } = q.params, L = (a, b) => (t) => { const s = Math.tan(t), P = [b / s, -b], Q = [-a, a * s]; return Math.hypot(P[0] - Q[0], P[1] - Q[1]); }, m = (a, b) => T.extremum(L(a, b), 0.02, 1.55, "min", 4000), e = m(a, b);
    return { a: ({ theta }) => L(a, b)(theta), b: near(T, Math.tan(e.x) ** 3, 1e-4), c: near(T, e.value), d: near(T, Math.sqrt(e.value ** 2 + h * h)), e: near(T, bisect((w) => m(a, w).value - l2, 0.05, 20), 1e-4) };
  },
  "t3-chal-triangle-from-two-tangents/tangents-in-a-triangle/equation": (q, T) => {
    const { p, q: Q, c, t } = q.params, A = Math.atan(p), B = Math.atan(Q), C = PI - A - B, b = (c * Math.sin(B)) / Math.sin(C);
    return { a: near(T, Math.tan(C)), b: near(T, Math.sin(C)), c: near(T, (b * c * Math.sin(A)) / 2), d: near(T, Math.tan((PI - Math.atan(t)) / 2)) };
  },
};
