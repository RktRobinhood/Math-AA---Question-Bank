// Independent verifiers for assets/js/engine/generators/chal-d-2.js: graphs are scanned, triangles and circles are placed in
// coordinates, vector answers come from searches along the lines, and graph theory answers from matrices, walks and counting.
const near = (T, v, rel = 1e-5) => T.approx(v, rel * Math.max(1, Math.abs(v)));
const whole = (from, to, test) => { const f = []; for (let x = from; x <= to; x++) if (test(x)) f.push(x); return f; };
const only = (T, list, what) => { T.require(list.length === 1, `one ${what}, found ${list.length}`); return list[0]; };
const eq = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;
const PI = Math.PI, rad = (d) => (d * PI) / 180;
const gap = (P, Q) => Math.hypot(...P.map((x, i) => x - Q[i]));
const at = (a, b, t) => a.map((x, i) => x + t * b[i]);
const step = (v, A) => v.map((_, j) => v.reduce((s, x, i) => s + x * A[i][j], 0));

export default {
  "fn-chal-cubic-and-lines/number-of-intersections/equation": (q, T) => {
    const { b, c, d, m } = q.params, f = (x) => ((x + b) * x + c) * x + d, n = (g) => T.roots(g, -40, 40).length, pk = T.roots((x) => T.deriv(f, x), -30, 30); T.require(pk.length === 2, "two turning points"); const hi = f(pk[0]);
    // other meeting points of a line through (0, d): the slope of the chord from that point
    const chord = (x) => (f(x) - d) / x, low = Math.min(chord(T.bisect((x) => T.deriv(chord, x), -b / 2 - 0.9, -b / 2 + 1.1)), 1e9), z = T.roots((x) => f(x) - m * x - d, -40, 40);
    T.require(z.length === 3, "three points"); return { a: near(T, hi, 1e-4), b: whole(-200, 200, (k) => k > f(pk[1]) && k < hi && n((x) => f(x) - k) === 3).length, c: Math.max(...whole(-200, 200, (k) => k < low - 1e-6)), d: near(T, gap([z[0], f(z[0])], [z[2], f(z[2])]), 1e-4) };
  },
  "fn-chal-boat-and-bridge/time-with-enough-space/words": (q, T) => {
    const { d, a, c, B, h, t0 } = q.params, D = (t, r = c) => d + a * Math.cos(rad(30 * t)) + r * t, z = T.roots((t) => D(t) - (B - h), 0, 24); let tot = 0; const e = [0, ...z, 24]; for (let i = 1; i < e.length; i++) if (B - D((e[i] + e[i - 1]) / 2) > h) tot += e[i] - e[i - 1]; let low = 99; for (let i = 0; i <= 12000; i++) low = Math.min(low, D(i / 1000));
    return { a: near(T, D(t0)), b: near(T, low), c: near(T, tot), d: near(T, T.bisect((r) => B - D(18, r) - h, 0, 3)) };
  },
  "fn-chal-curve-from-clues/function-inverse-and-own-inverse/equation": (q, T) => {
    const { p, r, x1, y1, v, w } = q.params, k = only(T, whole(-99, 99, (k) => eq(p + k / (x1 - r), y1)), "constant"), f = (x, s = p) => s + k / (x - r), ys = []; for (let x = w; x < w + 4000; x += 0.25) ys.push(f(x));
    return { a: k, b: only(T, whole(-60, 60, (x) => x !== r && eq(f(x), v)), "input"), c: whole(-60, 60, (y) => y <= Math.max(...ys) + 1e-9 && y > p + 1e-9 && y >= Math.min(...ys) - 0.5).length, d: only(T, whole(-30, 30, (s) => [r + 0.7, r + 2.3, r - 1.9].every((x) => f(x, s) !== r && eq(f(f(x, s), s), x, 1e-7))), "value of p") };
  },
  "t3-chal-rescue-mast/point-with-equal-distances/words": (q, T) => {
    const { A, B, Q, m, c } = q.params, M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], u = [A[1] - B[1], B[0] - A[0]], t = T.bisect((t) => gap(at(M, u, t), Q) - gap(at(M, u, t), A), -60, 60), P = at(M, u, t), x = T.bisect((x) => gap([x, m * x + c], A) - gap([x, m * x + c], B), -200, 200), R = gap(P, A);
    T.require(eq(R, gap(P, B), 1e-6) && eq(R, gap(P, Q), 1e-6), "equal distances"); return { a: ({ x, y }) => gap([x, y], A) ** 2 - gap([x, y], B) ** 2, b: near(T, P[0]), c: near(T, R), d: near(T, gap([x, m * x + c], A) - R) };
  },
  "t3-chal-hidden-sites/sites-from-the-edges/equation": (q, T) => {
    const { A, l1, l2 } = q.params, on = (l, P) => eq(l[0] * P[0] + l[1] * P[1], l[2]), pts = []; for (let x = -20; x <= 25; x++) for (let y = -20; y <= 25; y++) pts.push([x, y]); const W = only(T, pts.filter((P) => on(l1, P) && on(l2, P)), "vertex");
    const image = (l) => only(T, pts.filter((P) => gap(P, A) > 0 && on(l, [(P[0] + A[0]) / 2, (P[1] + A[1]) / 2]) && eq((P[0] - A[0]) * l[1], (P[1] - A[1]) * l[0])), "site"), B = image(l1), Q = image(l2); T.require([B, Q].every((P) => eq(gap(P, W), gap(A, W))), "vertex is equally far from all sites"); return { a: near(T, gap(A, W)), b: B[0], c: ({ x, y }) => gap([x, y], B) ** 2 - gap([x, y], Q) ** 2 };
  },
  "t3-chal-radar-path/path-through-a-circle/words": (q, T) => {
    const { R, b1, b2, v } = q.params, pos = (b) => [R * Math.sin(rad(b)), R * Math.cos(rad(b))], P = pos(b1), Q = pos(b2), u = [Q[0] - P[0], Q[1] - P[1]]; let mn = R; for (let i = 0; i <= 2000; i++) mn = Math.min(mn, Math.hypot(...at(P, u, i / 2000)));
    return { a: near(T, (60 * gap(P, Q)) / v), b: near(T, mn), c: near(T, ((Math.atan2(u[0], u[1]) * 180) / PI + 360) % 360), d: near(T, 2 * T.integrate((x) => Math.sqrt(Math.max(0, R * R - x * x)) - mn, 0, gap(P, Q) / 2), 1e-4) };
  },
  "fn-chal-travel-money/round-trip-loss/words": (q, T) => {
    const { r, c, s, d, Y, pc, r2, s2, X } = q.params, f = (x) => (x - c) * r, g = (y) => y * s - d, ways = [f, (x) => r2 * x].flatMap((a) => [g, (y) => s2 * y].map((b) => b(a(X)))); return { a: near(T, T.bisect((x) => f(x) - Y, 0, 9999)), b: ({ x }) => g(f(x)), c: near(T, T.bisect((x) => (x - g(f(x))) / x - pc / 100, 10, 5000)), d: near(T, Math.max(...ways)) };
  },
  "fn-chal-bees-and-honey/inverse-of-a-logistic-model/words": (q, T) => {
    const { L, Q, k, a, b, H } = q.params, N = (t) => L / (1 + Q * Math.exp(-k * t)), v = [0, 0.001, 1, 5, 20, 90].map(N), inv = (y) => T.bisect((t) => N(t) - y, -5, 400);
    const t = { ok: (y) => y >= N(0) && y < L, all: (y) => y > 0 && y < L, t: (y) => y >= 0, open: (y) => y >= N(0) }, tests = [N(0) - 0.5, N(0), L / 2, L - 0.01, L, L + 3], real = (y) => y >= Math.min(...v) && y < N(1e4) + 1e-12 && y !== L;
    return { a: near(T, N(q.params.t1)), b: ({ N: y }) => inv(y), c: T.optionWhere(q, "c", (o) => tests.every((y) => t[o](y) === real(y))), d: near(T, T.bisect((t) => a * N(t) - b - H, 0, 400)) };
  },
  "fn-chal-breathing/stretch-a-breathing-model/words": (q, T) => {
    const { T0, a, d, rate, lo, hi, lev } = q.params, f = (t) => a * Math.sin((2 * PI * t) / T0) + d, P = 60 / rate, k = T0 / P, pmin = d - a, pmax = d + a, p = (hi - lo) / (pmax - pmin), c = lo - p * pmin, g = (t) => p * f(k * t) + c, z = T.roots((t) => g(t) - lev, 0.0001, P - 0.0001); T.require(z.length === 2 && eq(g(P / 4), hi, 1e-9) && eq(g((3 * P) / 4), lo, 1e-9), "range"); const w = z[1] - z[0], up = g((z[0] + z[1]) / 2) > lev ? w : P - w;
    return { a: 60 / T0, b: near(T, k), c: near(T, p), d: near(T, c), e: near(T, (100 * up) / P) };
  },
  "fn-chal-image-frame/transformation-from-domain-and-range/equation": (q, T) => {
    const { a, b, c, d, D, R, x0, u } = q.params, s = []; for (let p = -9; p < 0; p++) for (let k = -40; k <= 40; k++) if (p * d + k === R[0] && p * c + k === R[1]) s.push([p, k]); const w = []; for (let m = 1; m <= 9; m++) for (let h = -40; h <= 40; h++) if (m * (D[0] - h) === a && m * (D[1] - h) === b) w.push([m, h]); const [p, k] = only(T, s, "vertical pair"), [m, h] = only(T, w, "horizontal pair");
    return { a: p, b: k, c: h, d: only(T, whole(-60, 60, (x) => m * (x - h) === x0), "input"), e: p * u + k };
  },
  "t3-chal-crane-cable/two-positions-of-a-cable/words": (q, T) => {
    const { a, th, b } = q.params, A = [a * Math.cos(rad(th)), a * Math.sin(rad(th))], z = T.roots((x) => gap([x, 0], A) - b, 0.001, 3 * a); T.require(z.length === 2, "two positions"); const area = (x) => (x * A[1]) / 2, ang = (x) => (Math.acos((x * x + b * b - a * a) / (2 * x * b)) * 180) / PI; let mn = 99; for (let i = 0; i <= 4000; i++) mn = Math.min(mn, gap([A[0] - 1 + i / 2000, 0], A));
    T.require(ang(z[0]) > 90 && ang(z[1]) < 90, "one obtuse angle"); return { a: near(T, mn), b: near(T, ang(z[0])), c: near(T, z[1]), d: near(T, area(z[1]) - area(z[0])) };
  },
  "t3-chal-count-trig-solutions/solutions-of-a-mixed-equation/equation": (q, T) => {
    // the equation as it is printed, scanned along the axis; no use of the quadratic
    const { A, B, K, X } = q.params, g = (x) => A * Math.sin(x) ** 2 + B * Math.cos(x) - K, z = T.roots(g, 0, X, 40000), one = z.filter((x) => x <= 2 * PI); T.require(one.length === 2 || one.length === 4, "pairs of solutions"); T.require(q.calculator, "solved with a graph");
    // A cos^2 x + b cos x + c is the opposite of the left side minus K, so its value where cos x = 0 is c
    return { a: near(T, -g(PI / 2)), b: near(T, z[0]), c: near(T, one.reduce((s, x) => s + x, 0)), d: z.length };
  },
  "t3-chal-ai-belt-and-wheels/length-of-a-belt/words": (q, T) => {
    const { R, r, d, rate } = q.params, F = (t) => R - d * Math.cos(t) - r, t = T.bisect(F, 0.01, PI - 0.01), P = [R * Math.cos(t), R * Math.sin(t)], Q = [d + r * Math.cos(t), r * Math.sin(t)], s = gap(P, Q); // the common tangent touches at P and Q
    T.require(eq((Q[0] - P[0]) * Math.cos(t) + (Q[1] - P[1]) * Math.sin(t), 0, 1e-6), "tangent"); const arc = 2 * PI - 2 * t, rim = (rate / 60) * 2 * PI * R; return { a: near(T, s), b: near(T, arc), c: near(T, s + s + R * arc + r * (2 * PI - arc)), d: near(T, rim / r) };
  },
  "t3-chal-mine-tunnel/closest-point-of-a-tunnel/words": (q, T) => {
    const { A, b, z, S } = q.params, t = T.bisect((t) => at(A, b, t)[2] - z, 0, 500), E = at(A, b, t), D = (t) => gap(at(A, b, t), S); let lo = -50, hi = 150; for (let i = 0; i < 200; i++) { const m = lo + (hi - lo) / 3, n = hi - (hi - lo) / 3; if (D(m) < D(n)) hi = n; else lo = m; } T.require(lo > 0 && lo < t, "closest point inside"); return { a: near(T, gap(A, E)), b: near(T, (Math.atan2(A[2] - z, Math.hypot(E[0] - A[0], E[1] - A[1])) * 180) / PI), c: near(T, D(lo)) };
  },
  "t3-chal-lines-and-area/parameter-and-triangle-area/equation": (q, T) => {
    const { a, b, c, d, mu, ar } = q.params, s = []; for (let l = -9; l <= 9; l++) for (let m = -9; m <= 9; m++) if ([0, 1].every((i) => a[i] + l * b[i] === c[i] + m * d[i])) s.push([l, m]); const [l, m] = only(T, s, "meeting point"), P = at(a, b, l), k = P[2] - m * d[2], Q = at([...c, k], d, mu), area = (R) => { const x = gap(P, Q), y = gap(Q, R), z = gap(P, R), h = (x + y + z) / 2; return Math.sqrt(Math.max(0, h * (h - x) * (h - y) * (h - z))); };
    const f = whole(-20, 20, (t) => eq(area(at(a, b, t)), ar, 1e-5)); T.require(f.length === 2, "two points"); return { a: l, b: k, c: Math.max(...f) };
  },
  "t3-chal-every-pair-joined/routes-in-a-complete-graph/words": (q, T) => {
    // the network is built, closed links are taken out, and every pairing of the odd vertices is tried with real shortest distances
    const { n, l, shut } = q.params, A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => Number(i !== j))); for (let c = 0; c < shut; c++) A[2 * c][2 * c + 1] = A[2 * c + 1][2 * c] = 0; const e = A.flat().reduce((s, x) => s + x, 0) / 2, odd = whole(0, n - 1, (i) => A[i].reduce((s, x) => s + x, 0) % 2 === 1); T.require(odd.length <= 4 && odd.length > 0, "at most four odd vertices");
    const dist = (a, b) => { const d = Array(n).fill(-1), Q = [a]; d[a] = 0; for (const x of Q) for (let y = 0; y < n; y++) if (A[x][y] && d[y] < 0) { d[y] = d[x] + 1; Q.push(y); } return d[b]; }, pair = (v) => (v.length ? Math.min(...v.slice(1).map((w) => dist(v[0], w) + pair(v.slice(1).filter((x) => x !== w)))) : 0); let open = 1e9; for (const x of odd) for (const y of odd) if (x < y) open = Math.min(open, pair(odd.filter((z) => z !== x && z !== y)));
    const seen = [0]; let tree = 0; for (const x of seen) for (let y = 0; y < n; y++) if (A[x][y] && !seen.includes(y)) { seen.push(y); tree++; } T.require(seen.length === n, "connected"); return { a: e, b: (e + pair(odd)) * l, c: (e + open) * l, d: e - tree };
  },
  "t3-chal-delivery-robot/walks-and-long-term-visits/table": (q, T) => {
    const { k, u, w, z } = q.params, A = q.table.rows.map((r) => ["A", "B", "C", "D", "E"].map((c) => (r[1].includes(`{${c}}`) ? 1 : 0))); T.require(A.every((r, i) => r.every((x, j) => x === A[j][i]) && !r[i]), "symmetric table"); const walks = (i, m) => (m === 0 ? Number(i === u) : A[i].reduce((s, x, j) => s + (x ? walks(j, m - 1) : 0), 0));
    const go = (M, m) => { let v = [1, 0, 0, 0, 0]; const S = M.map((r) => r.map((x) => x / r.reduce((s, y) => s + y, 0))); for (let i = 0; i < m; i++) v = step(v, S); return v; }, B = A.map((r) => r.slice()), [i, j] = q.params.f; T.require(!A[i][j], "a new corridor"); B[i][j] = B[j][i] = 1; return { a: walks(0, k), b: near(T, go(A, k)[w]), c: near(T, go(A, 4000)[z]), d: near(T, go(B, 4000)[z]) };
  },
};
