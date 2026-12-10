export default {
  "t3-ahl-trig-symmetry/centres-of-a-two-harmonic-graph/equation": (q, T) => {
    const { h, k, a, b, third } = q.params;
    const H = h * Math.PI / 6, c0 = third * Math.PI / 6;
    const f = (x) => k + a * Math.sin(x - H) + b * Math.sin(2 * (x - H));
    const ts = Array.from({length: 16}, (_, i) => i * Math.PI / 8);
    const residual = (x, t) => f(x + t) + f(x - t) - 2 * f(x);
    // The first Fourier coefficient of the symmetry residual equals 2a sin(c-H).
    // No constant or second harmonic can cancel it. Numerically verify the coefficient
    // and both full-period checks, rather than inserting the model solution's t=pi.
    const first = (x) => ts.reduce((acc, t) => acc + residual(x, t) * Math.cos(t), 0) / 8;
    for (const x of ts.map((t) => t + H)) T.require(T.close(first(x), 2 * a * Math.sin(x - H)));
    for (const x of [H, H + Math.PI]) {
      T.require(T.close(f(x), k) && ts.every(t => Math.abs(residual(x, t)) < 1e-8));
    }
    T.require(a !== 0 && T.close(f(c0), k) && Math.abs(first(c0)) > 1e-6);
    return { b: H, c: H + Math.PI, d: k, e: T.optionWhere(q, "e", (v) => v === "odd-test") };
  },
  "t3-ai-voronoi/nearest-and-in-range-after-a-site-closes/words": (q, T) => {
    const { sites, points, radius } = q.params;
    const euclidean = (v, s) => Math.hypot(s[0] - v[0], s[1] - v[1]);
    const winners = (p, from) => {
      const distances = sites.slice(from).map(s => euclidean(p, s)), closest = Math.min(...distances);
      return distances.flatMap((d, i) => Math.abs(d - closest) < 1e-9 ? [i + from] : []);
    };
    T.require(points.every(p => JSON.stringify(winners(p, 0)) === "[0]"));
    const [a, b, c, u] = points.map(p => winners(p, 1));
    T.require([a, b, c].every(x => x.length === 1) && new Set([a[0], b[0], c[0]]).size === 3);
    T.require(u.length === 2 && radius > 0);
    const d = euclidean(points[3], sites[u[0]]);
    T.require(d > radius);
    const eq = (label, v) => T.optionWhere(q, label, (actual) => actual === v);
    return { a: eq("a", a[0]), b: eq("b", b[0]), c: eq("c", c[0]),
      d: eq("d", u.join(",")), e: d ** 2, f: eq("f", "none") };
  },
};
