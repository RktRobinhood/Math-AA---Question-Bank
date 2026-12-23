// Independent verifiers for assets/js/engine/generators/vary-d-2.js: areas are measured by summing strips and
// distances, bisectors are tested by equal distances, in place of the formulas the generators use.
const near = (T, v, rel = 1e-5) => T.approx(v, rel * Math.max(1, Math.abs(v)));
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what) => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const eq = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const rad = (t) => (t * Math.PI) / 180;
// length of an arc (radius r, t degrees) as a chain of short chords, and area of a sector as thin triangles
const arc = (r, t, n = 20000) => n * 2 * r * Math.sin(rad(t) / 2 / n);
const fan = (r, t, n = 20000) => (n * r * r * Math.sin(rad(t) / n)) / 2;
const shoelace = (v) => Math.abs(v.reduce((s, p, i) => { const w = v[(i + 1) % v.length]; return s + p[0] * w[1] - w[0] * p[1]; }, 0)) / 2;
// whole-number points the same distance from a and b, in a square window
const equidistant = (a, b, R = 40) => { const f = []; for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) if ((x - a[0]) ** 2 + (y - a[1]) ** 2 === (x - b[0]) ** 2 + (y - b[1]) ** 2) f.push([x, y]); return f; };

export default {
  "t3-vary-ai-clock-hand/angle-and-distance-of-the-tip/words": (q, T) => { const { m, r } = q.params; let a = 0; for (let i = 0; i < m; i++) a += 6; return { a, b: near(T, arc(r, a)) }; },
  "t3-vary-ai-turning-rate/time-from-a-rate-of-turning/words": (q, T) => { const f = (goal) => only(T, whole(1, 400, (t) => eq(t * q.params.w, goal)), "time"); return { a: f(360), b: f(q.params.a) }; },
  "t3-vary-ai-sector-expression/choose-the-measure/words": (q, T) => {
    const { t, r } = q.params, p = q.parts[0], want = /whole edge/.test(p.prompt) ? arc(r, t) + 2 * r : /curved edge only/.test(p.prompt) ? arc(r, t) : fan(r, t);
    const val = p.answer.options.map((o) => Function(`return ${o.replace(/\$/g, "").replace(/\\dfrac\{(\d+)\}\{(\d+)\}/g, "($1/$2)").replace(/\\times/g, "*").replace(/(\d)\\pi/g, "$1*Math.PI").replace(/\\pi/g, "Math.PI").replace(/\^\{2\}/g, "**2")}`)());
    return { a: T.index(only(T, val.map((v, i) => (Math.abs(v - want) < 1e-5 * want ? i : -1)).filter((i) => i >= 0), "expression")) };
  },
  "t3-vary-ai-compare-slices/which-sector-is-larger/words": (q, T) => { const { r, t, s, u } = q.params, a = fan(r, t), b = fan(s, u); return { a: T.option(Math.abs(a - b) < 1e-4 ? "same" : a > b ? "A" : "B") }; },
  "t3-vary-ai-what-is-left/area-and-edge-after-a-cut/words": (q, T) => { const { r, t } = q.params; return { a: near(T, fan(r, 360) - fan(r, t)), b: near(T, arc(r, 360) - arc(r, t) + 2 * r) }; },
  "t3-vary-ai-sector-for-cone/angle-that-makes-a-cone/words": (q, T) => { const { r, l } = q.params, c = arc(r, 360); return { a: near(T, c), b: near(T, T.bisect((t) => arc(l, t) - c, 1, 360)) }; },
  "t3-vary-ai-radius-from-area/radius-then-fence/words": (q, T) => { const { S, t } = q.params, r = T.bisect((r) => fan(r, t) - S, 0.1, 100); return { a: near(T, r), b: near(T, 2 * r + arc(r, t)) }; },
  "t3-vary-ai-ring-sector/angle-and-edge-of-a-ring-piece/words": (q, T) => { const { r, R, a } = q.params, t = T.bisect((t) => fan(R, t) - fan(r, t) - a * Math.PI, 1, 360); return { a: near(T, Math.round(t)), b: near(T, arc(R, t) + arc(r, t) + 2 * (R - r)) }; },
  "t3-vary-ai-right-angle-segment/exact-segment-and-share/words": (q, T) => {
    const r = q.params.r, s = T.integrate((x) => 2 * Math.sqrt(Math.max(0, r * r - x * x)), r * Math.SQRT1_2, r, 400000); // strips parallel to the chord
    return { a: near(T, s), b: near(T, fan(r, 360) - s) };
  },
  "t3-vary-ai-rolling-wheel/turns-angle-and-height/words": (q, T) => {
    const { r, k } = q.params; let d = k, n = 0; while (d >= 2 * r) { d -= 2 * r; n++; }
    const t = only(T, whole(1, 359, (t) => eq((t * 2 * r) / 360, d)), "angle"); return { a: n, b: t, c: near(T, r + r * Math.sin(rad(t - 90))) };
  },
  "t3-vary-ai-test-bisector/why-is-it-not-the-bisector/equation": (q, T) => {
    const { a, b, m, c } = q.params, f = (x) => [x, m * x + c], d = (x) => dist(f(x), a) ** 2 - dist(f(x), b) ** 2, perp = eq(d(0), d(7), 1e-6), mid = eq(dist(a, b), dist(a, f((a[0] + b[0]) / 2)) + dist(f((a[0] + b[0]) / 2), b), 1e-9);
    return { a: T.option(perp && mid ? "yes" : mid ? "mid" : perp ? "perp" : "none") };
  },
  "t3-vary-ai-point-on-bisector/point-equidistant-from-two/equation": (q, T) => ({ a: T.optionWhere(q, "a", (v) => eq(dist(v, q.params.a), dist(v, q.params.b))) }),
  "t3-vary-ai-mirror-site/other-end-from-the-bisector/equation": (q, T) => {
    const { x, y, k, v } = q.params, on = v ? [[k, 0], [k, 5]] : [[0, k], [5, k]], f = [];
    for (let X = -30; X <= 30; X++) for (let W = -30; W <= 30; W++) if ((X !== x || W !== y) && on.every((p) => eq(dist(p, [X, W]), dist(p, [x, y])))) f.push([X, W]);
    const [X, W] = only(T, f, "mirror point"); return { a: X, b: W };
  },
  "t3-vary-ai-other-end/end-point-from-bisector/equation": (q, T) => {
    const { a, m, c, mx } = q.params, on = [0, 5].map((x) => [x, m * x + c]), f = [];
    for (let X = -30; X <= 30; X++) for (let W = -30; W <= 30; W++) if ((X !== a[0] || W !== a[1]) && on.every((p) => eq(dist(p, [X, W]), dist(p, a), 1e-7))) f.push([X, W]);
    const [X, W] = only(T, f, "mirror point"); T.require(X + a[0] === 2 * mx, "the stated midpoint"); return { a: (W + a[1]) / 2, b: X, c: W };
  },
  "t3-vary-ai-missing-coordinate/coordinate-from-bisector-gradient/equation": (q, T) => {
    const { x, y, X, m } = q.params, k = only(T, whole(-40, 40, (k) => { const M = [(x + X) / 2, (y + k) / 2], p = [M[0] + m[1], M[1] + m[0]]; return (k !== y || X !== x) && eq(dist(p, [x, y]), dist(p, [X, k])); }), "k");
    return { a: near(T, (k - y) / (X - x)), b: k, c: (y + k) / 2 };
  },
  "t3-vary-ai-stop-on-road/equal-distance-point-on-a-road/words": (q, T) => {
    const { a, b } = q.params, on = equidistant(a, b), x = T.bisect((x) => dist([x, 0], a) - dist([x, 0], b), -200, 200);
    return { a: near(T, (on[on.length - 1][1] - on[0][1]) / (on[on.length - 1][0] - on[0][0])), b: near(T, x) };
  },
  "t3-vary-ai-general-form/constants-in-general-form/equation": (q, T) => {
    const { a, b, p } = q.params, on = equidistant(a, b, 60), f = [];
    for (let k = -30; k <= 30; k++) { const v = new Set(on.map(([x, y]) => p * x + k * y)); if (v.size === 1) f.push([k, [...v][0]]); }
    T.require(on.length > 1, "points on the bisector"); const [k, r] = only(T, f, "equation"); return { a: k, b: r };
  },
  "t3-vary-ai-square-from-diagonal/other-corners-of-a-square/equation": (q, T) => {
    const { a, c } = q.params, s2 = dist(a, c) ** 2 / 2, f = equidistant(a, c).filter((p) => eq(dist(p, a) ** 2, s2, 1e-6)); T.require(f.length === 2, "two other corners");
    const [d, b] = f.sort((u, v) => u[0] - v[0]); return { a: near(T, (b[1] - d[1]) / (b[0] - d[0])), b: b[0], c: b[1] };
  },
  "t3-vary-ai-isosceles-apex/apex-and-area-of-a-triangle/equation": (q, T) => {
    const { a, b } = q.params, y = only(T, whole(-60, 60, (y) => eq(dist([0, y], a), dist([0, y], b))), "apex"), M = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    return { a: near(T, (y - M[1]) / (0 - M[0])), b: y, c: near(T, shoelace([a, b, [0, y]])) };
  },
  "t3-vary-ai-place-from-distances/cell-edge-or-vertex/table": (q, T) => {
    const d = q.table.rows[0].slice(1).map((c) => Number(c.replace(/\$/g, ""))), m = Math.min(...d); return { a: T.option("ABCD".split("").filter((_, i) => d[i] === m).join("")) };
  },
  "t3-vary-ai-farthest-vertex/vertex-farthest-from-towns/table": (q, T) => {
    const m = q.table.rows.map((r) => r.slice(1).map((c) => Number(c.replace(/\$/g, ""))).sort((x, y) => x - y)[0]), top = [...m].sort((x, y) => y - x); T.require(top[0] > top[1], "one farthest vertex");
    return { a: T.option(m.indexOf(top[0])), b: top[0] };
  },
  "t3-vary-ai-new-site-switch/does-the-nearest-site-change/words": (q, T) => { const { x, y, X, W, d } = q.params, n = dist([x, y], [X, W]); return { a: near(T, n), b: T.option(eq(n, d) ? "edge" : n < d ? "new" : "old") }; },
  "t3-vary-ai-side-of-edge/point-in-the-same-cell/equation": (q, T) => {
    const { m, c, a } = q.params; // find B by walking from A across the edge to equal distance, then compare distances
    const len = Math.hypot(m, 1), s = Math.sign(m * a[0] + c - a[1]), u = [(-m * s) / len, s / len], h = T.bisect((t) => { const p = [a[0] + t * u[0], a[1] + t * u[1]]; return p[1] - m * p[0] - c; }, 0, 200), b = [a[0] + 2 * h * u[0], a[1] + 2 * h * u[1]];
    return { a: T.optionWhere(q, "a", (p) => dist(p, a) < dist(p, b)) };
  },
  "t3-vary-ai-cell-share/area-of-a-cell-and-its-share/words": (q, T) => { const { W, H, v } = q.params, a = shoelace(v); return { a: near(T, a), b: near(T, (100 * a) / shoelace([[0, 0], [W, 0], [W, H], [0, H]])) }; },
  "t3-vary-ai-vertex-from-edges/vertex-and-nearest-distance/equation": (q, T) => {
    const { x, m, c, a } = q.params, b = [2 * x - a[0], a[1]], mir = (p) => { const f = (m * p[0] - p[1] + c) / (m * m + 1); return [p[0] - 2 * m * f, p[1] + 2 * f]; }, C3 = mir(b); // reflect A in one edge, then B in the other
    const y = only(T, whole(-60, 60, (y) => eq(dist([x, y], b), dist([x, y], C3), 1e-7)), "vertex"); return { a: y, b: near(T, dist([x, y], C3)) };
  },
  "t3-vary-ai-mean-over-cells/area-weighted-estimate/table": (q, T) => {
    const { W, H, w, p, q: Q, a2, r } = q.params, a1 = shoelace([[0, 0], [w, 0], [w, Q], [0, p]]); let sum = 0, n = 0, c = 0; // one entry for each square kilometre, in halves
    for (let i = 0; i < 2 * W * H; i++) { const k = i < 2 * a1 ? 0 : i < 2 * (a1 + a2) ? 1 : 2; if (k === 2) c += 0.5; sum += r[k]; n++; }
    const m = sum / n; return { a: c, b: near(T, m), c: near(T, 100 * Math.abs(T.mean(r) / m - 1)) };
  },
};
