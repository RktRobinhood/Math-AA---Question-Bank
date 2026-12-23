// Independent verifiers for assets/js/engine/generators/vary-a-5.js: searches, counting, numerical limits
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
  "t3-vary-space-midpoint/midpoint-coordinates/equation": (q, T) => {
    // the midpoint is the point on the segment that is equally far from both ends
    const { A, B, i, j } = q.params, at2 = (s) => A.map((v, k) => v + s * (B[k] - v)), dist = (p, r) => Math.hypot(...p.map((v, k) => v - r[k])), s = root((s) => dist(at2(s), A) - dist(at2(s), B), 0, 1), m = at2(s); return { a: near(T, m[i]), b: near(T, m[j]) };
  },
  "t3-vary-angle-in-a-cuboid/choose-the-angle/diagram": (q, T) => {
    const V = { A: [0, 0, 0], B: [7, 0, 0], C: [7, 4, 0], D: [0, 4, 0], E: [0, 0, 5], F: [7, 0, 5], G: [7, 4, 5], H: [0, 4, 5] }, { s, t, F } = q.params, sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((u, v, i) => u + v * b[i], 0), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.sqrt(dot(a, a));
    const n = cross(sub(V[F[1]], V[F[0]]), sub(V[F[3]], V[F[0]])), d = sub(V[t], V[s]), want = Math.asin(Math.abs(dot(d, n)) / len(d) / len(n)), onFace = (p) => Math.abs(dot(sub(V[p], V[F[0]]), n)) < 1e-9;
    T.require(onFace(s), "the line starts on the face");
    return { a: T.optionWhere(q, "a", ([a, b, c]) => { const u = sub(V[a], V[b]), w = sub(V[c], V[b]); return Math.abs(Math.acos(dot(u, w) / len(u) / len(w)) - want) < 1e-9; }) };
  },
  "t3-vary-cone-in-cylinder/compare-cone-and-cylinder/words": (q, T) => { const { v, rev } = q.params, r = 3, cone = (h) => T.integrate((x) => Math.PI * ((r * x) / h) ** 2, 0, h), cyl = (h) => Math.PI * r * r * h, h = root((h) => (rev ? cone(h) - v : cyl(h) - 3 * v), 0.01, 200); return { a: near(T, rev ? cyl(h) : cone(h), 1e-5), b: near(T, cyl(h) - cone(h), 1e-5) }; },
  "t3-vary-solid-from-volume/radius-from-volume/words": (q, T) => {
    // volumes and curved surfaces from integrals over slices
    const { kind, V, h } = q.params, I = (f, a, b) => T.integrate(f, a, b), vol = { sphere: (r) => 2 * I((x) => r * r - x * x, 0, r), cylinder: (r) => r * r * h, cone: (r) => I((x) => ((r * x) / h) ** 2, 0, h) }[kind], r = root((r) => vol(r) - V, 0.1, 60);
    const S = { sphere: () => 2 * T.deriv((x) => (2 / 3) * Math.PI * x ** 3, r), cylinder: () => 2 * Math.PI * r * h + 2 * Math.PI * r * r, cone: () => I((x) => 2 * Math.PI * ((r * x) / h) * Math.sqrt(1 + (r / h) ** 2), 0, h) }[kind]();
    return { a: near(T, r, 1e-4), b: near(T, S, 1e-4) };
  },
  "t3-vary-pyramid-exact/pyramid-from-its-volume/words": (q, T) => {
    const { s, V } = q.params, h = root((h) => T.integrate((x) => (s * (1 - x / h)) ** 2, 0, h) - V, 0.1, 200), v = [0, 0, h], A = [-s / 2, -s / 2, 0], B = [s / 2, -s / 2, 0], sub = (a, b) => a.map((x, i) => x - b[i]), cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], M = [0, -s / 2, 0];
    return { a: near(T, h, 1e-5), b: near(T, Math.hypot(...sub(v, M)), 1e-5), c: near(T, s * s + 2 * Math.hypot(...cr(sub(A, v), sub(B, v))), 1e-5), d: near(T, Math.tan(Math.acos(s / 2 / Math.hypot(...sub(v, M)))), 1e-5) };
  },
  "t3-vary-spheres-in-water/rise-in-water-level/words": (q, T) => { const { R, r, n, H } = q.params, one = 2 * T.integrate((x) => Math.PI * (r * r - x * x), 0, r), up = (k) => (k * one) / (Math.PI * R * R); return { a: near(T, n * one), b: near(T, up(n)), c: only(T, whole(1, 60, (k) => eq(up(k), H, 1e-7))) }; },
  "t3-vary-which-rule/choose-the-rule/words": (q, T) => ({ a: T.option({ SAS: "cos", SSS: "cos", AAS: "sin" }[q.params.known]) }),
  "t3-vary-area-direct/area-in-one-step/words": (q, T) => { const { a, b, t } = q.params, y = b * Math.cos(((90 - t) * Math.PI) / 180); return { a: near(T, Math.abs(a * y) / 2) }; },
  "t3-vary-right-angle-from-sides/angle-from-two-sides/words": (q, T) => { const { s, h, f } = q.params, D = Math.PI / 180; return { a: near(T, root((t) => ({ sin: h * Math.sin(t * D) - s, cos: h * Math.cos(t * D) - s, tan: h * Math.sin(t * D) - s * Math.cos(t * D) })[f], 0, 90)) }; },
  "t3-vary-angle-from-area/both-angles-from-area/words": (q, T) => { const { a, b, S } = q.params, r = T.roots((t) => 0.5 * a * b * Math.sin((t * Math.PI) / 180) - S, 0.01, 179.99, 4000); T.require(r.length === 2, "two angles"); return { a: near(T, r[0]), b: near(T, r[1]) }; },
  "t3-vary-isosceles/isosceles-angle-and-area/words": (q, T) => { const { a, b } = q.params, s = a + b / 2, h = root((h) => Math.hypot(b / 2, h) - a, 0, 60); return { a: near(T, (Math.atan2(h, b / 2) * 180) / Math.PI), b: near(T, Math.sqrt(s * (s - a) ** 2 * (s - b))) }; },
  "t3-vary-cosine-rule-error/find-the-mistake/table": (q, T) => { const { b, c, t, lines } = q.params, D = (t * Math.PI) / 180, d = Math.hypot(b * Math.cos(D) - c, b * Math.sin(D)); return { a: T.option(lines.findIndex((v) => !eq(v, d * d)) + 1), b: near(T, d) }; },
  "t3-vary-side-from-quadratic/two-unknown-sides/words": (q, T) => {
    const { d, m, t } = q.params, D = (t * Math.PI) / 180, gap = (x) => Math.hypot(x - (x + d) * Math.cos(D), (x + d) * Math.sin(D)), x = only(T, whole(1, 200, (x) => eq(gap(x), m)));
    const B = [x, 0], C = [(x + d) * Math.cos(D), (x + d) * Math.sin(D)]; return { a: x, b: near(T, ((0 - B[0]) * (C[0] - B[0])) / (x * m)) };
  },
  "t3-vary-quadrilateral/split-by-a-diagonal/diagram": (q, T) => {
    // place B at the origin, find D from its two distances, then use coordinates
    const { a, b, t, c, d } = q.params, D = (t * Math.PI) / 180, A = [a, 0], C = [b * Math.cos(D), b * Math.sin(D)], e = Math.hypot(A[0] - C[0], A[1] - C[1]), w = [(C[0] - A[0]) / e, (C[1] - A[1]) / e], p = (d * d - c * c + e * e) / (2 * e), k = Math.sqrt(d * d - p * p);
    const P = [1, -1].map((s) => [A[0] + p * w[0] - s * k * w[1], A[1] + p * w[1] + s * k * w[0]]).sort((u, v) => Math.hypot(...v) - Math.hypot(...u))[0], pts = [[0, 0], A, P, C]; let S = 0; pts.forEach((u, i) => { const v = pts[(i + 1) % 4]; S += u[0] * v[1] - u[1] * v[0]; });
    const g = [A[0] - P[0], A[1] - P[1]], h = [C[0] - P[0], C[1] - P[1]];
    return { a: near(T, e), b: near(T, (Math.acos((g[0] * h[0] + g[1] * h[1]) / (d * c)) * 180) / Math.PI), c: near(T, Math.abs(S) / 2) };
  },
  "t3-vary-elevation-equation/choose-the-equation/words": (q, T) => {
    const { d, t, kind } = q.params, D = (t * Math.PI) / 180, h = kind === "sd" ? d * Math.sin(D) : kind === "td" ? (d * Math.sin(D)) / Math.cos(D) : (d * Math.cos(D)) / Math.sin(D);
    return { a: T.optionWhere(q, "a", (k) => ({ tan: eq(Math.tan(D), h / d), sin: eq(Math.sin(D), h / d), cos: eq(Math.cos(D), h / d), cot: eq(Math.tan(D), d / h) })[k]) };
  },
  "t3-vary-compass-to-bearing/bearing-from-directions/words": (q, T) => {
    // unit vectors (east, north), then the clockwise angle from north
    const V = { north: [0, 1], east: [1, 0], south: [0, -1], west: [-1, 0] }, brg = ([e, n]) => ((Math.atan2(e, n) * 180) / Math.PI + 360) % 360, { from, to, turn, D } = q.params, [u, w] = D.split("-").map((k) => V[k]), t = (turn * Math.PI) / 180;
    return { a: near(T, brg([u[0] + w[0], u[1] + w[1]])), b: near(T, brg([0, 1].map((i) => Math.cos(t) * V[from][i] + Math.sin(t) * V[to][i]))) };
  },
  "t3-vary-distance-from-depression/horizontal-distance/words": (q, T) => { const { h, t } = q.params; return { a: near(T, root((d) => (Math.atan2(h, d) * 180) / Math.PI - t, 0.1, 1e4)) }; },
  "t3-vary-leg-components/east-and-north-parts/words": (q, T) => { const { d, b } = q.params, z = ((90 - b) * Math.PI) / 180; return { a: near(T, Math.abs(d * Math.cos(z))), b: near(T, Math.abs(d * Math.sin(z))) }; },
  "t3-vary-right-angled-legs/distance-and-bearing-of-the-end/words": (q, T) => { const { a, b, ns, ew } = q.params, e = ew === "east" ? b : -b, n = ns === "north" ? a : -a; return { a: near(T, Math.sqrt(e * e + n * n)), b: near(T, ((Math.atan2(e, n) * 180) / Math.PI + 360) % 360) }; },
  "t3-vary-shadow-change/angle-after-shadow-grows/words": (q, T) => { const { s, t, d } = q.params, D = 180 / Math.PI, h = root((h) => Math.atan2(h, s) * D - t, 0, 1000); return { a: near(T, h), b: near(T, Math.atan2(h, s + d) * D) }; },
  "t3-vary-two-ships-exact/distance-between-ships/words": (q, T) => {
    const { p, q: r, B1, B2, f } = q.params, pos = (v, b) => [v * f * Math.sin((b * Math.PI) / 180), v * f * Math.cos((b * Math.PI) / 180)], A = pos(p, B1), B = pos(r, B2);
    return { a: near(T, (Math.acos((A[0] * B[0] + A[1] * B[1]) / (p * f * r * f)) * 180) / Math.PI), b: near(T, Math.hypot(A[0] - B[0], A[1] - B[1])), c: near(T, ((Math.atan2(-B[0], -B[1]) * 180) / Math.PI + 360) % 360) };
  },
  "t3-vary-sector-direct/arc-and-area-direct/equation": (q, T) => { const { r, th } = q.params, part = th / (2 * Math.PI); return { a: near(T, part * 2 * Math.PI * r), b: near(T, part * Math.PI * r * r) }; },
  "t3-vary-size-of-radians/type-of-angle/equation": (q, T) => { const d = (q.params.v * 180) / Math.PI; return { a: T.option(d < 90 ? "acute" : d < 180 ? "obtuse" : "reflex") }; },
  "t3-vary-arc-from-degrees/choose-the-expression/equation": (q, T) => { const { r, dg } = q.params; return { a: T.optionWhere(q, "a", (c) => eq(at(c, { p: Math.PI }), (dg / 360) * 2 * Math.PI * r)) }; },
  "t3-vary-sector-perimeter/perimeter-of-a-sector/words": (q, T) => { const { r, th } = q.params; let p = 0; for (let i = 0; i < 20000; i++) p += r * 2 * Math.sin(th / 40000); return { a: near(T, p + r + r) }; },
  "t3-vary-angle-from-perimeter/angle-from-perimeter/words": (q, T) => { const { r, p } = q.params, th = root((t) => (t / (2 * Math.PI)) * 2 * Math.PI * r + r + r - p, 0, 6.3); return { a: near(T, th), b: near(T, T.integrate((x) => x * th, 0, r)) }; },
  "t3-vary-turning-wheel/rate-of-turning/words": (q, T) => { const { n, r, s } = q.params, turns = n / 60; return { a: near(T, turns * 2 * Math.PI), b: near(T, turns * s * 2 * Math.PI * r) }; },
  "t3-vary-ring-sector/ring-area-and-perimeter/diagram": (q, T) => { const { r, R, th } = q.params; return { a: near(T, T.integrate((x) => x * th, r, R)), b: near(T, (th / (2 * Math.PI)) * 2 * Math.PI * R + (th / (2 * Math.PI)) * 2 * Math.PI * r + (R - r) + (R - r)) }; },
  "t3-vary-sector-to-cone/cone-made-from-a-sector/words": (q, T) => {
    // the opening has the same length as the arc, and the curved surface has the same area as the sector
    const { l, n } = q.params, S = (n / l / 2) * Math.PI * l * l, r = root((r) => Math.PI * r * l - S, 0, l), h = root((h) => Math.hypot(r, h) - l, 0, l); return { a: near(T, r), b: near(T, h, 1e-5) };
  },
  "t3-vary-two-tangents/region-outside-the-circle/diagram": (q, T) => {
    const { r, d } = q.params, OT = Math.hypot(r, d), th = 2 * Math.acos(r / OT);
    // area outside the circle: from the arc to the tangent line x cos(h) + y sin(h) = r, in thin radial strips
    const half = th / 2, W = 2 * T.integrate((a) => ((r / Math.cos(a)) ** 2 - r * r) / 2, 0, half);
    return { a: near(T, th), b: near(T, (th / (2 * Math.PI)) * Math.PI * r * r), c: near(T, W), d: near(T, d + d + th * r) };
  },
};
