// Independent verifiers for assets/js/engine/generators/chal-b-1.js. Derivatives are numerical, tangents
// and least values are found by search, and motion is followed with numerical integrals.
const near = (a, b, tol = 1e-6) => Math.abs(a - b) < tol * (1 + Math.abs(b));
const slope = (f, x, h = 1e-4) => (8 * (f(x + h) - f(x - h)) - (f(x + 2 * h) - f(x - 2 * h))) / (12 * h);

export default {
  "t5-chal-water-slide/curve-from-conditions-then-support/words": (q, T) => {
    const { L, m, H, g, p } = q.params, f = (x) => H + T.integrate((u) => -m * (1 - u / L), 0, x, 200); // the gradient goes from -m to 0 at a constant rate
    const a = (f(2) - 2 * f(1) + f(0)) / 2, x1 = T.bisect((x) => slope(f, x, 1e-2) + g, 0, L), dir = [1, -1 / slope(f, x1, 1e-2)], t = T.bisect((t) => f(x1) + t * dir[1], -50, 50);
    T.require(near(slope(f, L, 1e-2) + 1, 1, 1e-6), "horizontal at the end");
    // where does the tangent at each point of the slide meet the ground? only one of them passes through the start of the bar
    const z = T.roots((x) => f(x) + slope(f, x, 1e-2) * (p - x), 0.0137, L - 1e-3, 401); T.require(z.length === 1 && p > z[0], "one point of contact, above and to the left of the start of the bar");
    return { a: T.approx(a, 1e-6), b: T.approx(f(L), 1e-7), c: T.approx(x1 + t, 1e-5), d: T.approx(z[0], 1e-5) };
  },
  "t5-chal-hidden-ground/line-of-sight-over-a-hill/words": (q, T) => {
    const { s, k, a, Y, d } = q.params, f = (x) => (s * s - x * x) / k;
    // steepest-down ray from the drone that just clears the hill: the largest slope from D to a point of the hill
    const ray = (y) => T.extremum((x) => (f(x) - y) / (x + a), -s, s, "max", 4000), g = ray(Y), hit = (y) => -a - y / ray(y).value;
    T.require(a > s && Y > f(0), "drone above and left of the hill");
    return { a: ({ t }) => f(t) - slope(f, t) * t, b: T.approx(g.x, 1e-4), c: T.approx(hit(Y), 1e-6), d: T.approx(T.bisect((y) => hit(y) - s - d, Y, 400, 60), 1e-5) };
  },
  "t5-chal-normal-meets-again/closest-second-intersection/equation": (q, T) => {
    const { m, a } = q.params, f = (x) => (x * x) / m, B = (p) => { const n = -1 / slope(f, p); return T.bisect((x) => f(x) - f(p) - n * (x - p), -500000, p - 1e-3 * p, 100); }, low = T.extremum((p) => f(B(p)), 0.05 * m, 4 * m, "min", 1500);
    return { a: T.approx(B(a), 1e-6), b: ({ p }) => B(p), c: T.approx(low.x, 1e-3), d: T.approx(low.value, 1e-6) };
  },
  "t5-chal-second-dose/medicine-peak-and-second-dose/words": (q, T) => {
    const { T: P, M, D } = q.params, shape = (k) => (t) => t * Math.exp(-k * t), k = T.bisect((k) => T.extremum(shape(k), 0, 40, "max", 800).x - P, 0.1, 3, 45), A = M / T.extremum(shape(k), 0, 40, "max", 2000).value, C = (t) => (t < 0 ? 0 : A * shape(k)(t));
    return { a: ({ A, k, t }) => slope((x) => A * x * Math.exp(-k * x), t, 1e-3), b: T.approx(A, 1e-4), c: T.approx(T.extremum((t) => slope(C, t, 1e-3), P, 6 * P, "min", 2000).x, 1e-3), d: T.approx(T.extremum((t) => C(t) + C(t - D), D, D + 30, "max", 4000).value, 1e-4) };
  },
  "t5-chal-compare-powers/logarithm-over-power-to-compare/equation": (q, T) => {
    const { n, c, k, a, b } = q.params, f = (x) => (c * Math.log(x)) / x ** n, top = T.extremum(f, 0.8, 6, "max", 4000), g = (u) => f(Math.exp(u)) - k; // x = e^u reaches very small and very large x
    // size of the two powers through their logarithms
    const A = b ** n * Math.log(a), B = a ** n * Math.log(b), left = q.parts[3].prompt.indexOf(`$${a}^`) < q.parts[3].prompt.indexOf(`$${b}^`) ? A - B : B - A;
    T.require(Math.abs(k - top.value) > 0.02 * top.value, "line not close to the highest point");
    return { a: ({ x }) => slope(f, x, 1e-4), b: T.approx(top.value, 1e-7), c: T.roots(g, -6, 40, 9203).length, d: T.option(left > 0 ? "more" : "less") };
  },
  "t5-chal-cyclist-chase/greatest-gap-and-catch-up/words": (q, T) => {
    const { V, u, k } = q.params, v = (t) => V * (1 - Math.exp(-k * t)), gap = (t) => u * t - T.integrate(v, 0, t, 200), best = T.extremum(gap, 0, 40, "max", 800), end = T.bisect(gap, best.x, 400, 60);
    return { a: T.approx(slope(v, 0), 1e-5), b: T.approx(best.value, 1e-5), c: T.approx(end, 1e-4), d: T.approx(T.integrate(v, 0, end, 2000), 1e-3) };
  },
  "t5-chal-never-turns-back/parameter-then-crossings/equation": (q, T) => {
    const { c, U, k, T: end, s0 } = q.params, vel = (k) => (t) => U + T.integrate((x) => 2 * c * x - k, 0, t, 2), v = vel(k), s = (t) => s0 + T.integrate(v, 0, t, 20);
    let best = 0; for (let j = 1; j <= 2 * k; j++) if (T.extremum(vel(j), 0, 60, "min", 600).value > -1e-7) best = j;
    const z = [0, ...T.roots(v, 0.0137, end, 997), end]; let d = 0; for (let i = 1; i < z.length; i++) d += Math.abs(s(z[i]) - s(z[i - 1]));
    return { a: ({ k, t }) => vel(k)(t), b: best, c: T.approx(d, 1e-6), d: T.roots(s, 0.0137, 60, 3001).length };
  },
  "t5-chal-painting-robot/robot-forward-and-back/words": (q, T) => {
    const { A, c, N, D } = q.params, v = (t) => c + A * Math.cos((2 * Math.PI * t) / N), h = 0.0005; let s = 0, d = 0, first = 0, t = 0, turn = 0, sN = 0, dN = 0;
    // follow the robot in small steps
    while (!first) { const m = v(t + h / 2); s += m * h; if (t < N - h / 2) { sN += m * h; dN += Math.abs(m) * h; } if (!turn && m < 0) turn = t; t += h; if (s >= D) first = t; if (t > 1000) throw new Error("never arrives"); }
    return { a: T.approx(turn, 1e-3), b: T.approx(sN, 1e-2), c: T.approx(dN, 1e-2), d: T.approx(first, 2e-3) };
  },
  "t5-chal-cable-to-village/cheapest-route-in-two-parts/words": (q, T) => {
    const { a, b, p, r, b2 } = q.params, C = (b) => (x) => p * Math.hypot(a, x) + r * Math.abs(b - x), m = T.extremum(C(b), 0, b, "min", 4000);
    T.require(m.x > 0.01 && m.x < b - 0.01, "a point between the ends"); return { a: ({ x }) => C(b)(x), b: T.approx(m.x, 1e-4), c: T.approx(m.value, 1e-6), d: T.approx(T.extremum(C(b2), 0, b2, "min", 4000).value, 1e-6) };
  },
  "t5-chal-bent-gutter/best-angle-for-a-gutter/words": (q, T) => {
    const { s, b } = q.params;
    // area of the polygon from its corners
    const area = (t) => { const p = [[0, 0], [b, 0], [b + s * Math.cos(t), s * Math.sin(t)], [-s * Math.cos(t), s * Math.sin(t)]]; let a = 0; p.forEach(([x, y], i) => { const [u, v] = p[(i + 1) % 4]; a += x * v - u * y; }); return a / 2; };
    const m = T.extremum(area, 0, Math.PI / 2, "max", 4000), R = T.bisect((r) => Math.PI * r - (b + 2 * s), 0, 100), semi = T.integrate((u) => 2 * R * Math.cos(u) * R * Math.cos(u), 0, Math.PI / 2, 200);
    return { a: ({ theta }) => area(theta), b: T.approx(Math.cos(m.x), 1e-4), c: T.approx(m.value, 1e-6), d: T.approx((semi / m.value - 1) * 100, 1e-4) };
  },
};
