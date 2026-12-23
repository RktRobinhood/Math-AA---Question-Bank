/* More kinds of question for straight-line motion (SL5.9), and one each for SL5.2 and SL5.3. Home aa-sl, so they are also offered in AI HL.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-e-6.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, sf, signed, paren, br, unit, poly, frac, expr, coef } = fmt;
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (value, text, why) => ({ value, text, why });
  const M = (s) => `$${s}$`, H = (i) => `$\\mathrm{H}_{${i}}$`, UP = (s) => `$\\mathrm{${s}}$`, EX = "\\mathrm{e}";
  const D = (y, x) => `\\dfrac{\\mathrm{d}${y}}{\\mathrm{d}${x}}`, EE = (s) => `\\mathrm{E}(${s})`, VA = (s) => `\\mathrm{Var}(${s})`, PR = (s) => `\\mathrm{P}(${s})`;
  const add = (code, level, calculator, type, unknown, representation, skills, title, build) =>
    E.registerAll({ home: "aa-sl", format: "value" }, [{ type, unknown, representation, levels: [level], syllabus: [].concat(code), skills: skills.map((s) => (s.startsWith("AI") || s.startsWith("SL") ? s : `SL${[].concat(code)[0]}.${s}`)), calculator, title, niceOk: false, build }]);
  const until = (make) => { for (let i = 0; i < 5000; i++) { const r = make(); if (r) return r; } throw new Error("no parameters found"); };
  const edge = (v) => { if (Math.abs(v) < 1e-9) return true; const s = Math.abs(v) / Math.pow(10, Math.floor(Math.log10(Math.abs(v))) - 2); return Math.abs(s - Math.floor(s) - 0.5) < 0.03; };
  const sum = (a) => a.reduce((s, x) => s + x, 0), r2 = (x) => Number(x.toFixed(2)), r4 = (x) => Number(x.toFixed(4)), rnd = (x) => Number(x.toPrecision(10));
  const WORD = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const cdf = (z) => { if (z < -8) return 0; if (z > 8) return 1; const n = 200, h = z / n, f = (t) => Math.exp(-t * t / 2); let s = f(0) + f(z); for (let i = 1; i < n; i++) s += f(i * h) * (i % 2 ? 4 : 2); return 0.5 + s * h / 3 / Math.sqrt(2 * Math.PI); };
  const solve = (f, a, b) => { const s = f(a) < 0; for (let i = 0; i < 70; i++) { const m = (a + b) / 2; if (f(m) < 0 === s) a = m; else b = m; } return (a + b) / 2; }, inv = (p) => solve((x) => cdf(x) - p, -8, 8);
  const mean = (a) => sum(a) / a.length, sdu = (a) => { const m = mean(a); return Math.sqrt(sum(a.map((v) => (v - m) ** 2)) / (a.length - 1)); };
  const mis = (v, l) => ({ misconceptions: l.filter((m) => Math.abs(m.value / v - 1) > 0.03) });
  const V = "\\text{ m s}^{-1}", WHO = ["A drone", "A robot", "A toy train", "A crane hook", "A lift", "A swimmer", "A shuttle in a loom", "A tram"];
  const poly1 = (c) => poly(c, "t");

  add("5.9", 1, false, "t5-vary-speeding-or-slowing", "change-of-speed-from-signs", "equation", ["velocity-acceleration"], "Decide whether an object speeds up or slows down", ({ rng }) => {
    const { a, b, c, t, v, w } = until(() => { const a = rng.nonzero(-3, 3), b = rng.int(-14, 14), c = rng.int(-15, 15), t = rng.int(1, 5), v = a * t * t + b * t + c, w = 2 * a * t + b; return b && c && v && w && Math.abs(v) < 26 && Math.abs(w) < 15 && { a, b, c, t, v, w }; }), up = v * w > 0;
    return { params: { a, b, c, t }, stem: `A particle moves in a straight line. Its velocity after $t$ seconds is $v = ${poly1([a, b, c])}$ metres per second.`, parts: [
      P(`Find the acceleration when $t = ${t}$, in metres per second squared.`, 1, ans.int(w, { misconceptions: v === w ? [] : [{ value: v, text: "This is the velocity. Differentiate it to find the acceleration." }] }), `$${D("v", "t")} = ${poly1([2 * a, b])} = ${w}$`),
      P(`What happens to the speed of the particle when $t = ${t}$?`, 1, ans.choice(rng, up ? O("up", "It is increasing.") : O("down", "It is decreasing."), [up ? O("down", "It is decreasing.", "The velocity and the acceleration have the same sign.") : O("up", "It is increasing.", "The velocity and the acceleration have different signs."), O("zero", "It is zero.", "Substitute the time in the expression for the velocity."), O("same", "It is constant.", "The acceleration is not zero.")]), `The velocity is $${v}$ and the acceleration is $${w}$. ${up ? "They have the same sign" : "They have different signs"}, so the speed is ${up ? "increasing" : "decreasing"}.`),
    ] };
  });
  add("5.9", 1, false, "t5-vary-areas-to-displacement", "displacement-and-distance-from-areas", "graph", ["displacement-from-velocity", "total-distance", "motion-graphs"], "Use the areas between a velocity graph and the axis", ({ rng }) => {
    const { p, q, k, A, C, s } = until(() => { const p = rng.int(2, 5), q = p + rng.int(2, 4), k = rng.pick([1, 2, 3]) / 2 * rng.sign(), F = (t) => k * (t ** 3 / 3 - (p + q) * t * t / 2 + p * q * t), A = Math.abs(F(p)), C = Math.abs(F(q) - F(p)), r = (x) => Number(x.toFixed(1)); return Math.abs(k * p * q) < 19 && r(A) !== r(C) && { p, q, k, A: r(A), C: r(C), s: Math.sign(k) }; }), d = rnd(s * (A - C));
    return { params: { p, q, k, A, C }, stem: `The graph shows the velocity, $v$ metres per second, of a particle after $t$ seconds, for $0 \\le t \\le ${q}$. The particle moves in a straight line. The area between the graph and the $t$-axis is $${num(A)}$ for $0 \\le t \\le ${p}$ and $${num(C)}$ for $${p} \\le t \\le ${q}$.`, graph: { x: [-0.5, 9.5], y: [-20, 20], xStep: 1, yStep: 5, functions: [{ fn: { type: "poly", coeffs: [k * p * q, -k * (p + q), k] }, domain: [0, q] }], xLabel: "t", yLabel: "v", alt: "A curved velocity graph that crosses the time axis once before it ends on the axis" }, parts: [
      P("Find the displacement of the particle from its starting point at the end of this time, in metres.", 1, ans.dec(d, { misconceptions: [{ value: rnd(A + C), text: "This is the total distance. An area below the axis counts as negative displacement." }] }), `The ${s > 0 ? "second" : "first"} area is below the axis, so it is negative.`, `$${s > 0 ? `${num(A)} - ${num(C)}` : `-${num(A)} + ${num(C)}`} = ${num(d)}$`),
      P("Find the total distance that the particle travels, in metres.", 1, ans.dec(rnd(A + C)), `$${num(A)} + ${num(C)} = ${num(rnd(A + C))}$`),
    ] };
  });
  add("5.9", 1, false, "t5-vary-start-from-integral", "initial-position", "words", ["initial-displacement", "displacement-from-velocity"], "Find where an object started", ({ rng }) => {
    const { T, I, e, s0 } = until(() => { const T = rng.int(3, 15), I = rng.nonzero(-60, 60) / 2, e = rng.int(-30, 40), s0 = rnd(e - I); return s0 !== e && s0 !== I && s0 && Math.abs(I) <= 3 * T && Math.abs(I) > 1 && e && { T, I, e, s0 }; }), w = rng.pick(WHO.filter((x) => !/swimmer|lift|loom/.test(x)));
    return { params: { T, I, e }, stem: `${w} moves along a straight line. Its velocity after $t$ seconds is $v$ metres per second, and $\\displaystyle\\int_{0}^{${T}} v\\,\\mathrm{d}t = ${num(I)}$. When $t = ${T}$, its displacement from a fixed point $\\mathrm{O}$ is $${e}$ metres.`, parts: [
      P("Find its displacement from $\\mathrm{O}$ when $t = 0$, in metres.", 2, ans.dec(s0, { misconceptions: [{ value: rnd(e + I), text: "The integral is the final displacement minus the initial displacement." }] }), "The integral is the change in displacement: final minus initial.", `$${e} - s_{0} = ${num(I)}$, so $s_{0} = ${num(s0)}$.`),
    ] };
  });
  add("5.9", 1, false, "t5-vary-read-motion-from-displacement", "rest-and-direction-from-displacement-graph", "graph", ["motion-graphs", "rest-and-direction"], "Read the motion from a displacement graph", ({ rng }) => {
    const { m, k, h, t1, dir } = until(() => { const m = rng.int(2, 6), k = rng.sign() * rng.pick([0.5, 1]), h = rng.int(-4, 5), t1 = rng.pick([m - 2, m - 1, m + 1, m + 2]), y0 = h + k * m * m, y8 = h + k * (8 - m) ** 2; return Math.max(Math.abs(y0), Math.abs(y8)) < 19 && h && { m, k, h, t1, dir: Math.sign(k * (t1 - m)) }; });
    const T = { pos: "In the positive direction", neg: "In the negative direction", rest: "It is at rest" }, ok = dir > 0 ? "pos" : "neg";
    return { params: { m, k, h, t1 }, stem: "The graph shows the displacement, $s$ metres, of a particle from a fixed point after $t$ seconds. The particle moves in a straight line.", graph: { x: [-0.5, 8.5], y: [-20, 20], xStep: 1, yStep: 5, functions: [{ fn: { type: "poly", coeffs: [h + k * m * m, -2 * k * m, k] }, domain: [0, 8] }], xLabel: "t", yLabel: "s", alt: "A curved displacement graph with one turning point" }, parts: [
      P("Write down the time at which the particle is at rest, in seconds.", 1, ans.int(m), "The velocity is the gradient of this graph. It is zero at the turning point.", `This is at $t = ${m}$.`),
      P(`In which direction does the particle move when $t = ${t1}$?`, 1, ans.choice(rng, O(ok, T[ok]), Object.keys(T).filter((j) => j !== ok).map((j) => O(j, T[j], "Look at the gradient of the graph at this time."))), `The graph ${dir > 0 ? "goes up" : "goes down"} at $t = ${t1}$, so the velocity is ${dir > 0 ? "positive" : "negative"}.`),
    ] };
  });
  add("5.9", 2, false, "t5-vary-greatest-speed", "greatest-speed-on-interval", "equation", ["max-speed", "velocity-acceleration"], "Find the greatest speed, not the greatest velocity", ({ rng }) => {
    const { a, m, h, T, V0, VT, sp, at } = until(() => { const a = rng.sign() * rng.int(1, 3), m = rng.int(1, 5), h = -Math.sign(a) * rng.int(2, 25), T = m + rng.int(1, 4), V0 = h + a * m * m, VT = h + a * (T - m) ** 2, L = [[V0, 0], [h, m], [VT, T]].sort((x, y) => Math.abs(y[0]) - Math.abs(x[0])); return V0 * h < 0 && V0 !== VT && Math.abs(L[0][0]) !== Math.abs(L[1][0]) && Math.abs(L[0][0]) < 40 && { a, m, h, T, V0, VT, sp: Math.abs(L[0][0]), at: L[0][1] }; }), c = [a, -2 * a * m, V0];
    return { params: { c, T }, stem: `A particle moves in a straight line. Its velocity after $t$ seconds is $v = ${poly1(c)}$ metres per second, for $0 \\le t \\le ${T}$.`, parts: [
      P("Find the time at which the acceleration is zero, in seconds.", 2, ans.int(m), `$${D("v", "t")} = ${poly1([2 * a, -2 * a * m])}$`, `This is zero when $t = ${m}$.`),
      P(`Find the greatest speed of the particle for $0 \\le t \\le ${T}$, in metres per second.`, 2, ans.int(sp), "The greatest speed is at a time when the acceleration is zero or at one end of the interval.", `The velocities at $t = 0$, $t = ${m}$ and $t = ${T}$ are $${V0}$, $${h}$ and $${VT}$.`, `Speed is the size of the velocity, so the greatest speed is $${sp}$.`),
    ] };
  });
  add("5.9", 2, true, "t5-vary-average-velocity-and-speed", "average-velocity-against-average-speed", "words", ["total-distance", "displacement-from-velocity"], "Compare average velocity with average speed", ({ rng }) => {
    const { p, w, c, T, I, A } = until(() => { const p = rng.int(12, 45) / 10, w = rng.int(5, 16) / 10, c = rng.int(2, 15) / 10, T = rng.int(5, 12), f = (t) => p * Math.cos(w * t) + c, n = 4000, h = T / n; if (c > p * 0.8 || w === 1) return 0; const I = p / w * Math.sin(w * T) + c * T; let A = 0; for (let i = 0; i < n; i++) A += Math.abs(f((i + 0.5) * h)) * h; return ![I, I / T, A / T].some(edge) && Math.abs(I) > 0.5 && A - Math.abs(I) > 1 && { p, w, c, T, I, A }; }), o = rng.pick(["A model boat moves along a straight channel", "A cleaning robot moves along a straight wall", "A camera moves along a straight rail", "A bead moves along a straight wire"]);
    return { params: { p, w, c, T }, stem: `${o}. Its velocity after $t$ seconds is $v = ${num(p)}\\cos(${num(w)}t) + ${num(c)}$, in ${/robot|camera/.test(o) ? "metres per minute" : "centimetres per second"}, for $0 \\le t \\le ${T}$. The angle is in radians.`.replace(/after \$t\$ seconds is (.*) in metres per minute/, "after $t$ minutes is $1 in metres per minute"), parts: [
      P("The average velocity is the displacement divided by the time. Find the average velocity for this motion.", 2, ans.sf(I / T), `$\\displaystyle\\int_{0}^{${T}} v\\,\\mathrm{d}t = ${sf(I, 4)}$, from the GDC.`, `$${sf(I, 4)} \\div ${T} = ${sf(I / T)}$`),
      P("The average speed is the total distance divided by the time. Find the average speed for this motion.", 2, ans.sf(A / T, 3, mis(A / T, [{ value: Math.abs(I) / T, text: "This uses the displacement. The direction changes, so the distance is greater." }])), `$\\displaystyle\\int_{0}^{${T}} |v|\\,\\mathrm{d}t = ${sf(A, 4)}$, from the GDC.`, `$${sf(A, 4)} \\div ${T} = ${sf(A / T)}$`),
    ] };
  });
  add("5.9", 3, false, "t5-vary-back-at-the-start", "constant-from-return-time", "equation", ["displacement-from-velocity", "rest-and-direction", "total-distance"], "Use the time when a particle returns to its start", ({ rng }) => {
    const { m, R, k, r, far } = until(() => { const m = rng.pick([1, 2, 3]), R = 3 * rng.int(1, 4), k = 2 * m * R, r = 2 * R / 3, s = rng.sign(); return { m: s * m, R, k, r, far: s * m * (r ** 3 - R * r * r) }; });
    // v = 3 m t^2 - k' t with displacement m t^3 - m R t^2, zero again at t = R
    const K = Math.abs(2 * m * R), lead = 3 * m, sg = m > 0 ? "-" : "+";
    return { params: { m, R }, stem: `A particle moves in a straight line and starts at the point $\\mathrm{O}$. Its velocity after $t$ seconds is $v = ${poly([lead, 0, 0], "t")} ${sg} kt$ metres per second, where $k$ is a positive constant. The particle returns to $\\mathrm{O}$ for the first time when $t = ${R}$.`, parts: [
      P("Find the value of $k$.", 3, ans.int(K), `The displacement is $s = ${poly([m, 0, 0, 0], "t")} ${sg} \\dfrac{k}{2}t^{2}$, because $s = 0$ when $t = 0$.`, `When $t = ${R}$, $s = 0$: $${m * R ** 3} ${sg} \\dfrac{${R * R}}{2}k = 0$`, `$k = ${K}$`),
      P("Find the time, after the start, at which the particle changes direction, in seconds.", 2, ans.int(r), `$${poly([lead, m > 0 ? -K : K, 0], "t")} = 0$`, `$t = 0$ or $t = ${r}$. The velocity changes sign at $t = ${r}$.`),
      P(`Find the total distance travelled for $0 \\le t \\le ${R}$, in metres.`, 2, ans.int(2 * Math.abs(far)), `When $t = ${r}$, $s = ${far}$.`, `The particle travels $${Math.abs(far)}$ metres away and the same distance back: $${2 * Math.abs(far)}$ metres.`),
    ] };
  });
  add("5.9", 4, true, "t5-vary-gap-between-two-movers", "greatest-gap-and-meeting-time", "words", ["use-velocity-model", "displacement-from-velocity"], "Follow the gap between two objects", ({ rng }) => {
    const { a, b, c, T, t1, g1, tm, da } = until(() => { const a = rng.int(50, 90) / 10, b = rng.int(20, 60) / 100, c = rng.int(25, 48) / 10, s = (t) => a * t - a / b * (1 - Math.exp(-b * t)), t1 = -Math.log(1 - c / a) / b, g = (t) => c * t - s(t), g1 = g(t1); if (c >= a * 0.85 || !(t1 > 1)) return 0; const tm = solve(g, t1, 400); return tm < 60 && g1 > 3 && g1 < 60 && ![t1, g1, tm, c * tm].some(edge) && { a, b, c, t1, g1, tm, da: c * tm }; }), [x, y, pl] = rng.pick([["runner", "cyclist", "a straight road"], ["walker", "skater", "a straight path"], ["jogger", "person on a scooter", "a straight track"]]);
    return { params: { a, b, c }, stem: `At time $t = 0$, a ${x === "walker" ? "jogger" : x} passes a ${y} on ${pl}. The ${x === "walker" ? "jogger" : x} has a constant velocity of $${num(c)}$ metres per second. The ${y} starts from rest at this moment and follows in the same direction, with velocity $v = ${num(a)}(1 - \\mathrm{e}^{-${num(b)}t})$ metres per second after $t$ seconds.`, parts: [
      P("Find the time at which the two velocities are equal, in seconds.", 2, ans.sf(t1), `$${num(a)}(1 - \\mathrm{e}^{-${num(b)}t}) = ${num(c)}$`, `The graphs of the two velocities meet at $t = ${sf(t1)}$, from the GDC.`),
      P(`Find the greatest distance between them before the ${y} catches up, in metres.`, 2, ans.sf(g1), "The gap increases until the velocities are equal.", `$\\displaystyle\\int_{0}^{${sf(t1)}} \\left(${num(c)} - ${num(a)}(1 - \\mathrm{e}^{-${num(b)}t})\\right)\\mathrm{d}t = ${sf(g1)}$, using the unrounded time.`),
      P(`Find the time at which the ${y} catches up, in seconds.`, 3, ans.sf(tm), "The two distances from the starting point are equal.", `$\\displaystyle\\int_{0}^{T} ${num(a)}(1 - \\mathrm{e}^{-${num(b)}t})\\,\\mathrm{d}t = ${num(c)}T$`, `The graphs of the two sides, for $T > 0$, meet at $T = ${sf(tm)}$.`),
    ] };
  });

  add(["5.2", "5.3"], 3, false, "t5-vary-cubic-from-decreasing-interval", "coefficients-from-interval", "equation", ["increasing-decreasing-intervals", "parameter-for-monotonic", "SL5.3.power-rule"], "Find a cubic from the interval where it decreases", ({ rng }) => {
    const { p, q, a, b, c, x1, x2 } = until(() => { const p = rng.int(-5, 4), q = p + 2 * rng.int(1, 3), a = -3 * (p + q) / 2, b = 3 * p * q, c = rng.int(-9, 9), x1 = q + rng.int(1, 2), x2 = q + 3; return a && b && c && Number.isInteger(a) && { p, q, a, b, c, x1, x2 }; }), f = (x) => x ** 3 + a * x * x + b * x + c, drop = f(p) - f(q);
    return { params: { p, q, c }, stem: `The function $f(x) = x^{3} + ax^{2} + bx ${signed(c)}$ is decreasing for $${p} < x < ${q}$ and increasing for $x < ${p}$ and for $x > ${q}$.`, parts: [
      P("Find the value of $a$.", 2, ans.int(a), `$f'(x) = 3x^{2} + 2ax + b$ is zero at $x = ${p}$ and $x = ${q}$, where $f$ changes between increasing and decreasing.`, `$f'(x) = 3${p === 0 ? "x" : `(x ${signed(-p)})`}${q === 0 ? "x" : `(x ${signed(-q)})`} = ${poly([3, -3 * (p + q), 3 * p * q], "x")}$`, `$2a = ${2 * a}$, so $a = ${a}$.`),
      P("Find the value of $b$.", 1, ans.int(b), `The constant term of $f'(x)$ gives $b = ${b}$.`),
      P(`Find how much the value of $f(x)$ decreases from $x = ${p}$ to $x = ${q}$.`, 3, ans.int(drop), `$f(${p}) = ${f(p)}$`, `$f(${q}) = ${f(q)}$`, `$${f(p)} - ${paren(f(q))} = ${drop}$`),
    ] };
  });
  add("5.3", 3, false, "t5-vary-tangent-parallel-to-chord", "point-with-gradient-of-chord", "equation", ["negative-powers", "point-with-given-gradient"], "Find where the gradient equals the mean gradient", ({ rng }) => {
    const { m, k, p, q, r, g } = until(() => { const r = rng.int(2, 8), d = [1, 2, 3, 4, 6, 8, 9, 12, 16, 18].filter((x) => r * r % x === 0 && x < r), p = rng.pick(d), q = r * r / p, m = rng.nonzero(-5, 6), k = rng.sign() * r * r * rng.int(1, 3); return q < 40 && m - k / (p * q) !== 0 && Math.abs(k) < 150 && { m, k, p, q, r, g: m - k / (p * q) }; }), f = (x) => m * x + k / x, co = m === 1 ? "" : m === -1 ? "-" : m;
    return { params: { m, k, p, q }, stem: `A curve has equation $y = ${co}x ${k < 0 ? "-" : "+"} \\dfrac{${Math.abs(k)}}{x}$ for $x > 0$. The points $\\mathrm{A}$ and $\\mathrm{B}$ on the curve have $x$-coordinates $${p}$ and $${q}$.`, parts: [
      P("Find the gradient of the line $\\mathrm{AB}$.", 3, ans.int(g), `When $x = ${p}$, $y = ${f(p)}$.`, `When $x = ${q}$, $y = ${f(q)}$.`, `$\\dfrac{${f(q)} - ${paren(f(p))}}{${q} - ${p}} = ${g}$`),
      P("Find the $x$-coordinate of the point on the curve at which the tangent is parallel to $\\mathrm{AB}$.", 3, ans.int(r, { misconceptions: [{ value: (p + q) / 2, text: "This is the midpoint of the two $x$-coordinates. Use the derivative." }] }), `$${D("y", "x")} = ${m} ${k < 0 ? "+" : "-"} \\dfrac{${Math.abs(k)}}{x^{2}}$`, `$${m} ${k < 0 ? "+" : "-"} \\dfrac{${Math.abs(k)}}{x^{2}} = ${g}$ gives $x^{2} = ${r * r}$.`, `$x > 0$, so $x = ${r}$.`),
    ] };
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
