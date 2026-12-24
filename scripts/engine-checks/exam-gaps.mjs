// Independent verifiers for assets/js/engine/generators/exam-gaps.js: root searches, counting, small
// time steps and direct evaluation, in place of the algebra the generators use.
const near = (T, v, rel = 1e-6) => T.approx(v, rel * Math.max(1, Math.abs(v)));
const only = (T, list, what) => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
// an equilibrium by Newton's method on numerical slopes
function rest(F, x, y) {
  for (let i = 0; i < 60; i++) {
    const h = 1e-5, [p, q] = F(x, y), [px, qx] = F(x + h, y), [py, qy] = F(x, y + h);
    const A = (px - p) / h, B = (py - p) / h, C = (qx - q) / h, D = (qy - q) / h, det = A * D - B * C;
    x -= (p * D - q * B) / det; y -= (q * A - p * C) / det;
  }
  return [x, y];
}
export default {
  "t3-exam-prove-then-use/tangent-identity/equation": (q, T) => {
    const { form, m, i, j } = q.params, f = (t) => (form ? Math.sin(2 * t) / (1 + Math.cos(2 * t)) : (1 - Math.cos(2 * t)) / Math.sin(2 * t));
    for (const t of [0.3, 1.1, 2, 2.9]) T.require(T.close(f(t), Math.tan(t)), "the identity holds");
    const right = m * Math.tan((Math.PI * [1 / 6, 1 / 4, 1 / 3, 2 / 3, 3 / 4, 5 / 6][i]));
    const s = only(T, T.roots((t) => m * f(t) - right, 0.0137, Math.PI / 2 - 0.0021, 3001).concat(T.roots((t) => m * f(t) - right, Math.PI / 2 + 0.0021, Math.PI - 0.0137, 3001)), "solution");
    return { b: near(T, s), c: near(T, f(Math.PI * [1 / 8, 3 / 8, 1 / 12, 5 / 12][j])) };
  },
  "t3-exam-squared-sine-model/rewrite-then-find-a-time/words": (q, T) => {
    const { A, B, k, H } = q.params, h = (t) => A * Math.sin(k * t) ** 2 + B, r = T.roots((t) => h(t) - H, 0, (2.2 * Math.PI) / k, 9001);
    T.require(r.length >= 2, "the height is reached twice");
    return { b: near(T, T.extremum(h, 0, Math.PI / k).value), c: near(T, r[0]), d: near(T, r[1]) };
  },
  "fn-ahl-exam-even-reflection/features-of-f-of-modulus/equation": (q, T) => {
    const { S, C } = q.params, g = (x) => Math.abs(x) ** 2 - S * Math.abs(x) + C, whole = T.range(-40, 40), least = Math.min(...whole.map(g));
    // solutions of g(x) = k: exact hits at whole numbers, sign changes elsewhere
    const count = (k) => whole.filter((x) => g(x) === k).length + T.range(-40, 39).filter((x) => (g(x) - k) * (g(x + 1) - k) < 0).length;
    const three = T.range(least, 120).filter((k) => count(k) === 3);
    T.require(T.extremum(g, 0, 30, "min").value > least - 1e-9, "the vertex is at a whole number");
    return { a: count(0), b: least, c: only(T, three, "value of k with three solutions") };
  },
  "t5-ai-exam-moved-equilibrium/locate-then-classify/equation": (q, T) => {
    const { a, b, c, d, e, f, real } = q.params, F = (x, y) => [a * x + b * y + e, c * x + d * y + f], [X, Y] = rest(F, 0.3, 0.7);
    const p = (l) => (a - l) * (d - l) - b * c, roots = T.roots(p, -20.013, 20.017, 8009);
    T.require(roots.length === (real ? 2 : 0), "eigenvalues are of the stated kind");
    // the square of a complex pair's imaginary part is the least value of the characteristic polynomial
    const part = real ? Math.max(...roots) : Math.sqrt(T.extremum(p, -20, 20, "min").value);
    // follow two trajectories in small steps: distance from the equilibrium point, forwards in time
    const dist = (u, v) => { let x = u, y = v; const h = 0.0005, n = 12000; for (let i = 0; i < n; i++) { const r = Math.hypot(x, y); if (r > 1e6 || r < 1e-6) return r; const k1 = [a * x + b * y, c * x + d * y], mx = x + (h / 2) * k1[0], my = y + (h / 2) * k1[1]; x += h * (a * mx + b * my); y += h * (c * mx + d * my); } return Math.hypot(x, y); };
    let kind;
    if (!real) kind = dist(1, 0) < 1 ? "spiralIn" : "spiralOut";
    else { const s = roots.map((l) => Math.sign(l)); kind = s[0] !== s[1] ? "saddle" : dist(1, 0.3) < 1 ? "sink" : "source"; }
    return { a: near(T, X), b: near(T, Y), c: near(T, part, 1e-5), d: T.option(kind) };
  },
  "t5-ai-exam-competing-species/coexistence-and-direction/words": (q, T) => {
    const { a, b, c, d, e, f, x1, y1 } = q.params, F = (x, y) => [x * (a - b * x - c * y), y * (d - e * x - f * y)];
    const [X, Y] = rest((x, y) => [F(x, y)[0] / x, F(x, y)[1] / y], 5.1, 4.9);
    T.require(X > 0 && Y > 0 && F(X, Y).every((v) => Math.abs(v) < 1e-6), "both species are present at the equilibrium point");
    const h = 1e-5, [dx, dy] = F(x1, y1), after = [x1 + h * dx, y1 + h * dy];
    return { a: near(T, X), b: near(T, Y), c: near(T, dx), d: T.option(`${+(after[0] > x1)}${+(after[1] > y1)}`) };
  },
};
