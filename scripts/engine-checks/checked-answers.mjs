// Verifiers for single parts that used to be self-marked and are now marked by the engine. They add
// to the verifier of the same generator (which checks its other parts), so this file exports "more".
// An expression is verified by a function of its letters, worked out numerically or from the story
// rather than from the formula; an equation by one that is zero exactly on its solutions.
const slope = (f, x, h = 1e-4) => (8 * (f(x + h) - f(x - h)) - (f(x + 2 * h) - f(x - 2 * h))) / (12 * h);
const simpson = (f, a, b, n = 400) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return (s * h) / 3; };
const v = (optionValue) => ({ optionValue });
const mul = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));

export const more = {
  "t5-ext-context-constraint/least-enclosure-cost/words": ({ params: { a, b, area } }) => ({ a: ({ x }) => a * x + a * x + 2 * b * (area / x) }),
  "t5-ext-context-rate/largest-reading-on-time-interval/words": ({ params: { a, b, d, h } }) => ({ a: ({ t }) => slope((s) => h + a * s - b * Math.exp(s / d), t) }),
  "t1-ai-matrix-algebra/audit-a-recurrence-register-order/equation": (q, T) => {
    // the option whose matrix sends every register to the right next register
    const read = (o) => o.match(/pmatrix\} (.*?) \\end/)[1].split("\\\\").map((r) => r.split("&").map(Number)), { a, b } = q.params;
    const find = (p, make, next) => { const ok = p.answer.options.map((o, i) => [read(o), i]).filter(([M]) => [[1, 0], [0, 1], [3, 7]].every(([c, d]) => JSON.stringify(mul(M, make(c, d))) === JSON.stringify(next(c, d)))); T.require(ok.length === 1, "one matrix works"); return { index: ok[0][1] }; };
    return { a: find(q.parts[0], (c, d) => [[c], [d]], (c, d) => [[a * c + b * d], [c]]), b: find(q.parts[1], (c, d) => [[d], [c]], (c, d) => [[c], [a * c + b * d]]) };
  },
  "t5-next20-animation-dial/recover-allowed-zoom-dials/table": ({ params: { B, revised4 } }) => ({ e: v(revised4 / 4 > B ? "too-high" : revised4 < 0 ? "negative" : "possible") }),
  "t3-next20-camera-rail/select-an-inverse-branch/graph": ({ params: { m, k, length } }, T) => { T.require(m - k >= 0 && m - k <= length && m + k > length, "only the smaller position is on the rail"); return { d: v("past-end") }; },
  "t3-next20-crossing-sprites/find-closest-replay-frame/table": ({ params: { k, v: s } }) => ({ b: v(-4 * s * s * k * k < 0 ? "max" : "min") }),
  "t4-next20-ghost-trial/set-the-shared-timer/table": ({ params: { ma, mb, sa, sb, min, cap } }, T) => {
    const Phi = (z) => 0.5 + simpson((x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI), 0, z);
    return { c: v(Phi((min - ma) / sa) * Phi((min - mb) / sb) <= cap / 100 ? "yes" : "no") };
  },
  "t4-next20-no-double-draw/compare-banking-with-one-draw/table": ({ params: { a, b, n } }) => {
    const total = n.reduce((s, x) => s + x, 0), mean = n.reduce((s, x, r) => s + (r === a || r === b ? 0 : x * (a + b + r)), 0) / total;
    return { c: v(Math.abs(mean - a - b) < 1e-9 ? "tie" : mean > a + b ? "one draw" : "banking") };
  },
  "t4-v13-spectator-point/fit-and-interpret-score-per-round/graph": () => ({ c: v("per-round") }),
  "t3-v15-spatial-rail-junction/audit-a-top-view-crossing/graph": () => ({ c: v("zero") }),
  "t1-w2-third-report-check/third-report-check/equation": (q) => {
    // solve the first two for x and z at two values of y, and see what the third equation says
    const { A, B, off } = q.params, m = /and \$(\d*)x\+(\d*)y\+(\d*)z=c\$/.exec(q.stem), [p, r, s, d] = [...m.slice(1), /when \$c=(\d+)\$/.exec(q.parts[1].prompt)[1]].map((x) => (x === "" ? 1 : Number(x)));
    const ok = [0, 1, 5].map((y) => p * (A - y) + r * y + s * (B - y) === d);
    if (ok.every(Boolean) === Boolean(off)) throw new Error("the offset does not match the third equation");
    return { b: v(ok.every(Boolean) ? "many" : ok.some(Boolean) ? "one" : "none") };
  },
  "t3-wave2-reflected-signal-difference/result/equation": ({ params: { a, b } }) => { const f = (x) => a * Math.sin(x) + b * Math.cos(x); return { a: ({ x }) => f(x) - f(Math.PI - x) }; },
  "t3-wave2-ai-nearest-sensor-switch/result/words": (q) => {
    const [[a, b], [c, d]] = [...q.stem.matchAll(/left\((-?[\d.]+),\\, (-?[\d.]+)\\right/g)].map((m) => [Number(m[1]), Number(m[2])]);
    return { a: ({ x, y }) => (x - a) ** 2 + (y - b) ** 2 - (x - c) ** 2 - (y - d) ** 2 };
  },
  "t4-scale-unequal-experiment-comparison/unequal-experiment-comparison/table": ({ params: { x, y, n, m } }) => ({ c: v(Math.abs(x / n - y / m) < 1e-12 ? "equal" : x / n > y / m ? "A" : "B") }),
  "t4-scale-inverse-regression-disagreement/inverse-regression-disagreement/equation": () => ({ c: v("residuals") }),
  "t4-scale-standardise-opposite-scales/standardise-opposite-scales/table": ({ params: { a, b, s, t, x, y } }) => { const d = (a - x) / s - (y - b) / t; return { c: v(Math.abs(d) < 1e-9 ? "equal" : d > 0 ? "time" : "score") }; },
  "t4-scale-chi-decision-changed-level/chi-decision-changed-level/table": ({ params: { p } }) => ({ c: v([0.01, 0.05].filter((s) => p >= s).length) }),
  "t4-scale-residual-score-model-switch/residual-score-model-switch/table": ({ params: { y, a, b } }) => { const s = (m) => y.reduce((t, o, i) => t + (o - m[i]) ** 2, 0); return { c: v(s(a) < s(b) ? "A" : "B") }; },
  "t4-scale-confidence-interval-deconstruct/confidence-interval-deconstruct/equation": ({ params: { m, r, test } }) => ({ c: v(test >= m - r && test <= m + r ? "inside" : "outside") }),
  "t4-scale-critical-region-from-tail-table/critical-region-from-tail-table/table": () => ({ c: v("keep") }),
  "t5-scale-reciprocal-target-slope/result/words": ({ params: { a, p } }) => ({ a: ({ x }) => slope((s) => a * s ** -p, x) }),
  "t5-scale-steepest-decline/result/words": ({ params: { a, d } }) => ({ a: ({ t }) => slope((s) => a * s * Math.exp(-s / d), t) }),
  "t5-scale-ai-objective-difference/result/words": ({ params: { a, b, c, d } }) => ({ a: ({ q }) => b * q - (a * q * q + c * q + d) }),
  "t5-scale-aa-hl-implicit-horizontal/result/equation": () => ({ a: ({ u, v: w }) => { const F = (p, r) => p * p + p * r + r * r; return -slope((p) => F(p, w), u) / slope((r) => F(u, r), w); } }),
  "t5-scale-aa-hl-parts-frequency/result/equation": ({ params: { a } }) => ({ a: ({ x, k }) => simpson((s) => a * s * Math.sin(k * s), 0, x) }),
  "t5-scale-ai-hl-diff-eq-target-time/result/words": ({ params: { s } }) => ({ a: ({ k, t }) => { let y = s; const n = 2000, h = t / n, f = (z) => -k * z * z; for (let i = 0; i < n; i++) { const A = f(y), B = f(y + (h * A) / 2), C = f(y + (h * B) / 2), D = f(y + h * C); y += (h * (A + 2 * B + 2 * C + D)) / 6; } return 1 / y; } }),
  "fn-scale-ahl-rational-range-disc/reasoning/equation": ({ params: { h, k, a, p } }, T) => {
    const f = (x) => k + a / ((x - h) ** 2 + p), far = f(h + 1e5);
    T.require(far > k && far - k < 1e-6 && [-9, -1, 1, 9].every((d) => f(h + d) < f(h)), "the greatest value is reached and the lower bound is only approached");
    return { b: v("open-closed") };
  },
  "fn-scale-ahl-restricted-sqrt/reasoning/equation": ({ params: { a, h, k } }, T) => { const f = (x) => a * (x - h) ** 2 + k; T.require(f(h) === k && f(h - 3) > k && f(h - 50) > f(h - 3), "the range starts at k"); return { a: v("from-k") }; },
  "fn-scale-ai-functional-calibration/reasoning/words": ({ params: { a, b, p, q } }) => ({ a: ({ x }) => { const raw = a * x + b; return p * raw + q; } }),
  "fn-scale-reciprocal-asymptote-from-samples/reasoning/table": () => ({ e: v("nonzero") }),
  "fn-wave2-aa-rectangular-constraint-design/reasoning/words": ({ params: { F } }) => ({ a: ({ x }) => x * (F - x - x) }),
  "w2-t5-stationary-curvature-from-coeff/curvature/equation": ({ params: { t, k, n } }) => { const f = (x) => n * (x - t) ** 3 + k * (x - t) ** 2, e = 1e-3; return { b: v(f(t - e) > f(t) && f(t + e) > f(t) ? "min" : f(t - e) < f(t) && f(t + e) < f(t) ? "max" : "inflexion") }; },
  "w2-t5-net-inflow-two-decays/change/words": ({ params: { u, v: w, p, q } }) => ({ a: ({ t }) => u * Math.exp((-p * t) / 10) - w * Math.exp((-q * t) / 10) }),
  "w2-t5-reciprocal-sum-area-threshold/upper-bound/equation": ({ params: { a0, b0, u, v: w } }, T) => { const f = (x) => u / (x + a0) + w / (x + b0); T.require([0, 3, 12].every((x) => f(x) > 0), "positive integrand"); return { a: ({ t }) => simpson(f, 0, t), c: v("increasing") }; },
  "w2-t5-isolated-zero-in-increasing-interval/monotonic-set/equation": ({ params: { u, v: w, j } }, T) => { const d = (x) => j * (x - u) * (x - w) ** 2; T.require(d(u - 1) < 0 && d((u + w) / 2) > 0 && d(w + 1) > 0, "sign of the derivative"); return { b: v("after-u") }; },
  "w3-calculus-minimum-acceleration-from-jerk/acceleration-time-and-value/words": (q) => { const [a, b, c] = /=(\d+)t\^7\+(\d+)t\^6-(\d+)t\^3/.exec(q.stem).slice(1).map(Number); const s = (t) => a * t ** 7 + b * t ** 6 - c * t ** 3, h = 0.02; return { a: ({ t }) => { const D = (e) => (s(t + 2 * e) - 2 * s(t + e) + 2 * s(t - e) - s(t - 2 * e)) / (2 * e ** 3); const r1 = D(h), r2 = D(h / 2), r3 = D(h / 4), x1 = (4 * r2 - r1) / 3, x2 = (4 * r3 - r2) / 3; return (16 * x2 - x1) / 15; } }; },
  "w3-calculus-limit-referenced-calibration/positive-threshold/words": ({ params: { k } }, T) => ({ a: T.approx(Math.expm1(k * 1e-7) / (k * 1e-7), 1e-5) }),
  "w3-calculus-substitution-reversed-middle/signed-composite-integral/equation": (q) => { const [l, r] = /int_\{(-?\d+)\}\^\{(-?\d+)\}/.exec(q.stem).slice(1).map(Number), m = /u=\(x([+-]\d+)\)\^2([+-]\d+)/.exec(q.stem), u = (x) => (x + Number(m[1])) ** 2 + Number(m[2]), i = q.parts[0].answer.options.indexOf(`$${u(l)}$ then $${u(r)}$`); return { a: { index: i }, c: v("chain") }; },
  "w3-calculus-axis-crossing-disk-switch/outer-radius-switch/equation": ({ params: { k, c } }, T) => { T.require(-c < 0 && Math.exp(0) > 0, "the region has points on both sides of the axis"); return { a: v("axis") }; },
  "w3-calculus-reverse-second-order-euler/initial-velocity/words": (q) => { const [a, k] = /x''=(\d+)-(\d*)x'/.exec(q.stem).slice(1).map((x) => Number(x || 1)); return { a: ({ v: w }) => a - k * w }; },
  "w3-calculus-phase-portrait-angular-direction/axis-crossing-and-radius/equation": (q) => {
    const [a, b, c, d] = [...q.stem.matchAll(/'=(-?\d*)x([+-]\d*)y/g)].flatMap((m) => [m[1], m[2]].map((x) => (/\d/.test(x) ? Number(x) : Number(x + "1")))), P = [Number(/\((\d+),0\)/.exec(q.stem)[1]), 0], h = 1e-4, Q = [P[0] + h * (a * P[0] + b * P[1]), P[1] + h * (c * P[0] + d * P[1])];
    return { b: v(P[0] * Q[1] - P[1] * Q[0] > 0 ? "anti" : "clock"), d: v(Math.hypot(...Q) < Math.hypot(...P) ? "towards" : "away") };
  },
  "w3-calculus-perpendicular-motion-closest/closest-time/words": ({ params: { u, v: w, x, y } }) => ({ a: ({ t }) => Math.hypot(x + u * t, y - w * t) ** 2, c: v("positive") }),
  "w3-calculus-gradient-from-uneven-times/compare-secant-estimates/table": () => ({ c: v("average") }),
  "w3-calculus-shifted-inverse-drain/time-to-clearance/words": ({ params: { B } }) => ({ a: ({ h, k }) => -k * (1 / (h - B)) }),
  "w3-graph-repair-after-closure/reasoning/table": (q, T) => {
    const { edges, w } = q.params, tree = (skip) => { const comp = {}, find = (x) => (comp[x] === undefined || comp[x] === x ? x : find(comp[x])), out = []; for (const i of w.map((_, i) => i).filter((i) => i !== skip).sort((i, j) => w[i] - w[j])) { const [a, b] = edges[i].map(find); if (a !== b) { comp[a] = b; out.push(i); } } return out; };
    const t0 = tree(-1), t1 = tree(t0[0]), name = (i) => [edges[i].join("–"), [...edges[i]].reverse().join("–")], opts = q.parts[0].answer.options.map((o) => o.split(", ")), hit = opts.findIndex((o) => o.length === t0.length && o.every((x, i) => name(t0[i]).includes(x)));
    const added = t1.filter((i) => !t0.includes(i)); T.require(added.length === 1, "one replacement link");
    return { a: { index: hit }, c: { optionValue: edges[added[0]] } };
  },
  "w3-graph-cycle-chord-route/reasoning/words": ({ params: { nodes, extra } }) => { const deg = Object.fromEntries(nodes.map((n) => [n, 2])); extra.slice(1).flat().forEach((n) => deg[n]++); return { d: v(Object.values(deg).every((d) => d % 2 === 0) ? "both" : "hamiltonian") }; },
  "w4-t3-fundamental-harmonic-crossings/result/equation": ({ params: { m, d } }) => ({ a: ({ u }) => d + m * Math.cos(2 * Math.acos(Math.min(1, u))) - u }),
  "w4-t3-unsigned-signal-tolerance/result/words": (q, T) => { const { d, h } = q.params, sets = q.parts[0].answer.options.map((o) => [...o.matchAll(/\$(-?[\d.]+)\$/g)].map((m) => Number(m[1]))), ok = sets.map((s, i) => [s, i]).filter(([s]) => s.every((y) => T.close(Math.abs(y - d), h, 1e-9))); T.require(ok.length === 1, "one pair works"); return { a: { index: ok[0][1] } }; },
  "w4-t3-double-angle-interval-compatibility/result/words": ({ params: { a, b, y } }) => { let hit = false; for (let i = 0; i < 20000 && !hit; i++) { const p = 1 - 2 * (a + ((b - a) * i) / 20000) ** 2, r = 1 - 2 * (a + ((b - a) * (i + 1)) / 20000) ** 2; hit = (p - y) * (r - y) <= 0; } return { c: v(hit ? "yes" : "no") }; },
  "w4-t5-paired-chord-calibration/separate-even-and-odd-contributions/table": () => ({ c: v("quadratic") }),
  "w4-t5-monotonicity-with-hole/decrease-separated-by-excluded-input/equation": ({ params: { a, b, c } }, T) => { const d = (x) => ((x - a) * (x - b)) / (x - c) ** 2; T.require(a < c && c < b && d((a + c) / 2) < 0 && d((c + b) / 2) < 0 && d(a - 1) > 0 && d(b + 1) > 0, "sign of the derivative"); return { b: v("split") }; },
  "w4-t5-inverse-power-slope-band/two-slope-thresholds/equation": ({ params: { a, b } }) => ({ a: ({ x }) => slope((s) => a * s ** 3 + b / s, x) }),
  "w4-t5-log-power-inflection/nonstationary-concavity-switch/equation": ({ params: { a, b } }) => ({ a: ({ x }) => slope((y) => slope((s) => a * s ** 5 + b * Math.log(s), y, 2e-3), x, 2e-3) }),
  "w4-t5-balanced-chord-quartic/zero-secant-calibrates-monotonicity/equation": (q, T) => {
    const [A, h, r, s] = [/=(\d*)\(x/, /\(x-(\d+)\)\^4/, /x=\d+-(\d+)\$/, /x=\d+\+(\d+)\$/].map((e) => Number(e.exec(q.stem)[1] || 1)), B = A * (r * r + s * s), f = (x) => A * (x - h) ** 4 - B * (x - h) ** 2, k = Math.sqrt(B / 2 / A);
    T.require([[-k / 2, 1], [k + 1, 1], [k / 2, -1], [-k - 1, -1]].every(([d, g]) => slope(f, h + d) * g > 0), "sign of the derivative"); return { b: v("right") };
  },
  "w5-calculus-average-cost-reciprocal/differentiate-average-not-total-cost/words": ({ params: { a, b, c } }) => ({ a: ({ x }) => (b * x * x + c * x + a) / x, c: v("sign") }),
  "w5-calculus-disjoint-operating-bands/compare-stationary-with-feasible-band-ends/equation": ({ params: { a, m, M, l, b, c, d } }, T) => { const F = (x) => M - a * (x - m) ** 2, best = (p, r) => { let y = p; for (let x = p; x <= r + 1e-9; x += 0.25) if (F(x) > F(y)) y = x; return y; }; T.require(best(l, b) === b && best(c, d) === c, "the inner ends are best"); return { b: v("inner") }; },
  "w5-calculus-reverse-chain-calibrated-dose/fit-a-nonlinear-boundary-then-invert/words": ({ params: { k, b, t0, reading } }) => ({ a: ({ t }) => reading + simpson((s) => 3 * b * k * s * s * Math.exp(k * s ** 3), t0, t, 2000) }),
  "w5-calculus-calibrated-relative-decline/recover-decay-from-relative-gradient/words": ({ params: { a, b } }) => ({ a: ({ t, k }) => slope((s) => Math.log((s + a) * Math.exp(-k * s)), t) }),
  "w6-calculus-stationary-spacing-from-slope/reasoning/equation": ({ params: { h, d, a, k } }, T) => { const F = simpson((x) => a * (x - h) ** 2 - k, h - d, h + d); return { c: v(F < 0 ? "left" : "right") }; },
  "w6-calculus-contract-retarget-demand/reasoning/words": (q) => { const b = Number(/k-(\d*)x/.exec(q.stem)[1] || 1); return { a: ({ x, k }) => x * (k - b * x) }; },
  "w6-calculus-stationarity-before-curvature/reasoning/equation": ({ params: { m } }, T) => { T.require(m !== 0, "the gradient is not zero"); return { c: v("not-stationary") }; },
  "w6-calculus-double-zero-is-not-inflexion/reasoning/equation": ({ params: { a, b, C } }) => { const s = (x) => Math.sign(C * (x - a) ** 2 * (x - b)), l = s(a - 0.1), r = s(a + 0.1); return { b: v(l === r ? (l < 0 ? "down" : "up") : l < 0 ? "down-up" : "up-down") }; },
  "w6-calculus-order-after-reversed-input/reasoning/words": (q, T) => {
    const [[l, a], [, u]] = [...q.stem.matchAll(/creasing on \$\[(-?\d+),(-?\d+)\]\$/g)].map((m) => [Number(m[1]), Number(m[2])]), t = Number(/f\((-?\d+)-x\)/.exec(q.stem)[1]), g = (x) => -(-Math.abs(t - x - a));
    const ok = q.parts[3].answer.options.map((o, i) => [/\[(-?\d+),(-?\d+)\]/.exec(o).slice(1).map(Number), i]).filter(([[p, r]]) => p >= t - u && r <= t - l && Array.from({ length: 2 * (r - p) }, (_, i) => p + i / 2).every((x) => g(x + 0.5) > g(x)));
    T.require(ok.length === 1, "one option is an increasing piece"); return { d: { index: ok[0][1] } };
  },
  "w6-geometry-line-one-coordinate-inconsistent/test-membership-after-one-coordinate/equation": (q) => {
    const [p, d] = [...q.stem.matchAll(/begin\{pmatrix\}(.*?)\\end/g)].map((m) => m[1].split("\\\\").map(Number)), P = q.params.P, t = (P[0] - p[0]) / d[0];
    return { c: v(P.every((x, i) => Math.abs(p[i] + t * d[i] - x) < 1e-9) ? "on" : "off") };
  },
  "w6-geometry-audit-one-unlogged-edge/recover-endpoints-from-degree-deficits/words": ({ params: { names, list, degree } }) => { const short = names.filter((n, i) => list.filter((e) => e.includes(n)).length < degree[i]); return { b: v(short.join("")) }; },
};
