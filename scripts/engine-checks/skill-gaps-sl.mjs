// Independent verifiers for assets/js/engine/generators/skill-gaps-sl.js. Curves are rebuilt from the
// printed coefficients and answered by searching, differencing or integrating numerically, by counting
// simulated data, or by substituting back; the generators' closed forms are not reused.
const near = (T, v, rel = 1e-5) => T.approx(v, rel * Math.max(1, Math.abs(v)));
const key = (T, q, label, want) => T.optionWhere(q, label, (k) => k === want);
const slope = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
const whole = (from, to, test) => { for (let x = from; x <= to; x++) if (test(x)) return x; return NaN; };
const zero = (v) => Math.abs(v) < 1e-6;
const spread = (w, cf) => cf.flatMap((c, i) => Array(c - (i ? cf[i - 1] : 0)).fill(w * i + w / 2));
const biggest = (f, a, b, n = 200000) => { let m = -Infinity; for (let i = 0; i <= n; i++) m = Math.max(m, f(a + ((b - a) * i) / n)); return m; };
const angleAt = (o, a, b) => { const u = a.map((x, i) => x - o[i]), v = b.map((x, i) => x - o[i]), d = (p, r) => p.reduce((s, x, i) => s + x * r[i], 0); return (Math.acos(d(u, v) / Math.sqrt(d(u, u) * d(v, v))) * 180) / Math.PI; };

export default {
  "fn-gap-midpoint/midpoint-and-parallel/equation": (q, T) => {
    const { x1, y1, x2, y2, g } = q.params, n = 2, at = (t) => [x1 + t * (x2 - x1), y1 + t * (y2 - y1)], [mx, my] = at(1 / n);
    T.require(T.close(Math.hypot(mx - x1, my - y1), Math.hypot(mx - x2, my - y2)), "M is equidistant from both ends");
    return { a: mx, b: my, c: whole(-80, 80, (k) => g * mx + k === my) };
  },
  "fn-gap-midpoint/other-end-from-midpoint/words": (q, T) => {
    const { ax, ay, mx, my } = q.params, bx = whole(-40, 40, (x) => (ax + x) / 2 === mx), by = whole(-40, 40, (y) => (ay + y) / 2 === my);
    // points equidistant from A and B at two x-values give the perpendicular bisector
    const on = (x) => T.bisect((y) => (x - ax) ** 2 + (y - ay) ** 2 - (x - bx) ** 2 - (y - by) ** 2, -2000, 2000);
    return { a: bx, b: by, c: near(T, on(1) - on(0)), d: near(T, on(0)) };
  },
  "fn-gap-identity/undo-with-inverse/equation": (q) => {
    const { a, b, n, k, t } = q.params, f = (x) => a * x + b, g = (y) => whole(-3000, 3000, (x) => f(x) === y);
    return { a: g(f(n)), b: g(k), c: whole(-400, 400, (x) => { const y = g(x); return Number.isInteger(y) && f(t) === y; }) };
  },
  "fn-gap-quadratic-y-intercept/intercept-and-mirror-point/equation": (q) => {
    const { a, h, k } = q.params, f = (x) => a * (x * x - 2 * h * x + h * h) + k;
    return { a: f(0), b: whole(-20, 20, (x) => x !== 0 && f(x) === f(0)) };
  },
  "fn-gap-reciprocal/constant-and-self-inverse/equation": (q, T) => {
    const { p, q: y, n } = q.params, k = whole(-100, 100, (c) => c / p === y), f = (x) => k / x;
    return { a: k, b: key(T, q, "b", f(1) > 0 && f(-1) < 0 ? "same" : "opp"), c: near(T, f(f(n)), 1e-9) };
  },
  "fn-gap-rational-features/constants-from-features/words": (q, T) => {
    const { a, d, y0 } = q.params, b = whole(-60, 60, (c) => c / d === y0), f = (x) => (a * x + b) / (x + d);
    T.require(Math.abs(f(-d + 1e-9)) > 1e6 && Math.abs(f(1e7) - a) < 1e-4 && a * -d + b !== 0, "features match the function");
    return { a: d, b, c: near(T, T.roots((x) => a * x + b, -60, 60)[0]) };
  },
  "fn-gap-log-domain/boundary-and-zero/equation": (q, T) => {
    const { a, b } = q.params, edge = T.bisect((x) => (Number.isNaN(Math.log(a * x + b)) ? -1 : 1), -20, 20);
    return { a: near(T, edge), b: near(T, T.bisect((x) => (a * x + b <= 0 ? -1 : Math.log(a * x + b)), -20, 20)) };
  },
  "fn-gap-inequality-gdc/interval-endpoints/equation": (q, T) => {
    const { a, c, d } = q.params, gap = (x) => a - x * x - d * Math.exp(-c * x), r = T.roots(gap, -30, 30);
    T.require(r.length === 2 && gap((r[0] + r[1]) / 2) > 0, "one interval between two intersections");
    return { a: near(T, r[0]), b: near(T, r[1]), c: Array.from({ length: 61 }, (_, i) => i - 30).filter((x) => gap(x) > 0).length };
  },
  "t3-gap-angle-two-lines/pyramid-edges/words": (q, T) => {
    const { s, h } = q.params, A = [0, 0, 0], B = [s, 0, 0], C = [s, s, 0], V = [s / 2, s / 2, h];
    return { a: near(T, Math.hypot(...V)), b: near(T, angleAt(V, A, B)), c: near(T, angleAt(V, A, C)) };
  },
  "t3-gap-three-sides/largest-angle-area-height/words": (q, T) => {
    const { a, b, c } = q.params, x = (b * b - a * a + c * c) / (2 * c), y = Math.sqrt(b * b - x * x);
    T.require(c > a && c > b && T.close(Math.hypot(c - x, y), a), "the longest side is the base of a real triangle");
    return { a: near(T, angleAt([x, y], [0, 0], [c, 0])), b: near(T, (c * y) / 2), c: near(T, y) };
  },
  "t4-gap-data-type/classify/words": (q, T) => {
    const counted = (t) => /^The number of /.test(t);
    return { a: T.optionWhere(q, "a", (_, i, text) => counted(text) === (q.params.want === "discrete")) };
  },
  "t4-gap-cumulative-table/recover-frequencies/table": (q, T) => {
    const { w, cf, i } = q.params, xs = spread(w, cf), inClass = (k) => xs.filter((x) => x > w * k && x <= w * (k + 1)).length;
    const counts = cf.map((_, k) => inClass(k)), top = Math.max(...counts);
    T.require(counts.filter((n) => n === top).length === 1, "one modal class");
    return { a: inClass(i), b: xs.filter((x) => x > w * (i + 1)).length, c: T.optionWhere(q, "c", (k) => counts[k] === top) };
  },
  "t4-gap-cumulative-table/mean-from-cumulative/table": (q, T) => {
    const { w, cf, i } = q.params, xs = spread(w, cf), mean = xs.reduce((s, x) => s + x, 0) / xs.length;
    return { a: xs.filter((x) => x > w * i && x <= w * (i + 1)).length, b: near(T, mean), c: near(T, Math.sqrt(xs.reduce((s, x) => s + x * x, 0) / xs.length - mean * mean)), d: key(T, q, "d", "mid") };
  },
  "t4-gap-quartiles-from-iqr/quartiles-and-fence/words": (q) => {
    const { iqr, med } = q.params, lo = whole(0, 200, (x) => { const hi = 2 * med - x; return hi - x === iqr; }), hi = lo + iqr;
    let last = hi; while (last + 1 - hi <= 1.5 * iqr) last++;
    return { a: lo, b: hi, c: last };
  },
  "t4-gap-mutually-exclusive/test-from-union/words": (q, T) => {
    const { a, b, u } = q.params, both = whole(0, 100, (n) => (a - n) + n + (b - n) === u);
    T.require(both < Math.min(a, b) && u < 100, "a possible Venn diagram");
    return { a: T.approx(both / 100, 1e-9), b: key(T, q, "b", both ? "no" : "yes") };
  },
  "t4-gap-mutually-exclusive/unknown-probability/words": (q, T) => {
    const A = q.params.a / q.params.d, U = q.params.u / q.params.d;
    return { a: near(T, T.bisect((p) => A + p - U, 0, 1)), b: near(T, T.bisect((p) => 1 - (1 - A) * (1 - p) - U, 0, 1)), c: key(T, q, "c", "not") };
  },
  "t5-gap-always-increasing/least-gradient/equation": (q, T) => {
    const { a, b, c, s, x } = q.params, f = (t) => s * (a * t ** 3 + b * t) + c;
    for (let t = -5; t < 5; t += 0.25) T.require(s * (f(t + 0.25) - f(t)) > 0, "monotonic");
    return { a: near(T, slope(f, x), 1e-4), b: key(T, q, "b", "sq") };
  },
  "t5-gap-always-increasing/parameter-range/equation": (q, T) => {
    const { h, k, c } = q.params, f = (x) => x ** 3 - 3 * h * x * x + (3 * h * h + k) * x + c, d = (x) => slope(f, x, 1e-3);
    let at = -10; for (let x = -10; x <= 10; x++) if (d(x) < d(at)) at = x;
    let m = NaN; for (let p = 0; p <= 60 && Number.isNaN(m); p++) if (Math.min(...T.range(-10, 10, 0.5).map((x) => 3 * x * x - 6 * h * x + p)) >= 0) m = p;
    return { a: at, b: near(T, d(at), 1e-4), d: m };
  },
  "t5-gap-tangent-direction/parallel-to-a-line/equation": (q, T) => {
    const { b, c, m } = q.params, f = (x) => x ** 3 + b * x + c, at = whole(1, 12, (x) => Math.abs(slope(f, x) - m) < 1e-4), other = whole(-12, -1, (x) => Math.abs(slope(f, x) - m) < 1e-4);
    return { a: at, b: near(T, f(at) + slope(f, at) * (0 - at), 1e-3), c: near(T, f(other) + slope(f, other) * (0 - other), 1e-3) };
  },
  "t5-gap-tangent-direction/horizontal-tangents/equation": (q, T) => {
    const { p, q: r, c } = q.params, f = (x) => 2 * x ** 3 - 3 * (p + r) * x * x + 6 * p * r * x + c;
    const flat = T.range(-12, 12).filter((x) => Math.abs(slope(f, x)) < 1e-4);
    T.require(flat.length === 2, "two horizontal tangents");
    return { a: flat[0], b: Math.abs(f(flat[1]) - f(flat[0])), c: near(T, -1 / slope(f, 0), 1e-4) };
  },
  "t5-gap-velocity-model/value-and-times/words": (q, T) => {
    const { s, r, k, u } = q.params, v = (t) => t * t - s * t + r, t1 = whole(0, 20, (t) => v(t) === k);
    return { a: v(u), b: t1, c: near(T, slope(v, t1), 1e-4) };
  },
  "t5-gap-greatest-speed/velocity-versus-speed/equation": (q, T) => {
    const { cs, T: end } = q.params, v = (t) => cs[0] * t * t + cs[1] * t + cs[2], ts = T.range(0, end, 0.5);
    const top = Math.max(...ts.map(v));
    return { a: ts.find((t) => v(t) === top), b: top, c: Math.max(...ts.map((t) => Math.abs(v(t)))) };
  },
  "t5-gap-greatest-speed/speed-from-technology/words": (q, T) => {
    const { A, w, d, T: end } = q.params, v = (t) => A * t * Math.exp(-w * t) - d;
    return { a: near(T, T.roots(v, 0, end)[0]), b: near(T, biggest(v, 0, end)), c: near(T, biggest((t) => Math.abs(v(t)), 0, end)) };
  },
  "t5-gap-rewrite-integrand/split-the-fraction/equation": (q, T) => {
    const { a, b, c, k } = q.params, f = (x) => (a * x * x + b * x + c) / x, area = T.integrate(f, 1, k);
    const ps = T.range(-80, 200).flatMap((p) => T.range(1, 12).filter((n) => Math.abs(p + n * Math.log(k) - area) < 1e-6).map((n) => [p, n]));
    T.require(ps.length === 1, "one integer pair");
    return { a: key(T, q, "a", "ok"), b: ps[0][1], c: ps[0][0] };
  },
  "t5-gap-form-integral/choose-limits-and-order/equation": (q, T) => {
    const { p, q: r, g, e } = q.params, curve = (x) => x * x + (g - p - r) * x + e + p * r, line = (x) => g * x + e, meets = T.range(-12, 12).filter((x) => zero(curve(x) - line(x)));
    T.require(meets.length === 2 && line((p + r) / 2) > curve((p + r) / 2), "line above curve between two meetings");
    return { a: meets[0], b: key(T, q, "b", "ok"), c: near(T, T.integrate((x) => line(x) - curve(x), meets[0], meets[1])) };
  },
};
