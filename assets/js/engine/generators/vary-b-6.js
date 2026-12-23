/* More kinds of question for long sessions on one subtopic: calculus, 5.9 to 5.11.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-b-6.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, frac, signed, paren, br, lin, poly, coef, gcd, sf } = fmt;
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (value, text, why) => ({ value, text, why });
  const add = (level, calculator) => (id, unknown, representation, code, skills, title, build) =>
    E.registerAll({ home: "aa-sl", format: "value", calculator: () => calculator, niceOk: true }, [{ type: id, unknown, representation, levels: [level], syllabus: [code], skills: skills.map((s) => `SL${code}.${s}`), title, build }]);
  const L1 = add(1, false), L2 = add(2, false), L3 = add(3, false), L4 = add(4, true), L2c = add(2, true), L1c = add(1, true);
  const until = (make) => { for (let i = 0; i < 60000; i++) { const r = make(); if (r) return r; } throw new Error("no parameters found"); };
  // likely wrong answers with the reason, without any that happen to equal the right one
  const mis = (right, ...list) => ({ misconceptions: list.filter(([v]) => Math.abs(v - right) > 0.02 * Math.abs(right) + 1e-9).map(([value, text]) => ({ value, text })) });
  const sum = (a) => a.reduce((s, x) => s + x, 0);
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  // a fraction as counted, then reduced when it can be
  const red = (a, b) => (gcd(a, b) > 1 ? `\\dfrac{${a}}{${b}} = ${frac(a, b)}` : frac(a, b));
  // polynomials as lists of coefficients, highest power first
  const ev = (c, x) => c.reduce((s, k) => s * x + k, 0);
  const D = (c) => c.slice(0, -1).map((k, i) => k * (c.length - 1 - i));
  const dd = (x) => Number(x.toFixed(6));
  const curve = (c, extra = {}) => ({ fn: { type: "poly", coeffs: c.slice().reverse() }, ...extra });
  const solve = (g, a, b) => { let u = g(a); for (let i = 0; i < 100; i++) { const m = (a + b) / 2, v = g(m); if (u * v <= 0) b = m; else { a = m; u = v; } } return (a + b) / 2; };
  const pt = (x, y) => `(${typeof x === "string" ? x : num(x)},\\, ${typeof y === "string" ? y : num(y)})`;
  const int = (a, b, body, v = "x") => `\\displaystyle\\int_{${a}}^{${b}} ${body} \\,\\mathrm{d}${v}`;
    const tint = (a, b, body) => int(a, b, body, "t");

  // ======== 5.9 ========
  L1("t5-vary-displacement-graph", "velocity-from-displacement-graph", "graph", "5.9", ["motion-graphs", "velocity-acceleration"], "Read velocity from a displacement graph", ({ rng }) => {
    const { p, tr } = until(() => { const t1 = rng.int(1, 3), t2 = t1 + rng.int(1, 3), t3 = t2 + rng.int(1, 3), s0 = rng.int(0, 4), v1 = rng.int(1, 4), s1 = s0 + v1 * t1, v3 = -rng.int(1, 4), s3 = s1 + v3 * (t3 - t2); return s1 < 10 && s3 >= 0 && t3 < 10 && v1 !== -v3 && { p: [[0, s0], [t1, s1], [t2, s1], [t3, s3]], tr: [v1, v3] }; }), i = rng.int(0, 1), seg = i ? [p[2], p[3]] : [p[0], p[1]];
    return { params: { i }, graph: { x: [0, 10], y: [0, 10], xStep: 1, yStep: 1, xLabel: "t", yLabel: "s", functions: [{ fn: { type: "pwl", points: p }, domain: [0, p[3][0]] }], alt: "A displacement graph made of three straight parts, the middle one horizontal" }, stem: "A particle moves in a straight line. The graph shows its displacement, $s$ metres, from a fixed point after $t$ seconds.", parts: [
      P(`Find the velocity of the particle, in metres per second, between $t = ${seg[0][0]}$ and $t = ${seg[1][0]}$.`, 1, ans.int(tr[i], mis(tr[i], [i ? -tr[i] : tr[i] + p[0][1], i ? "The displacement decreases, so the velocity is negative." : "Use the change in displacement."])), "The velocity is the gradient of the displacement graph.", `$\\dfrac{${seg[1][1]} - ${seg[0][1]}}{${seg[1][0]} - ${seg[0][0]}} = ${tr[i]}$`),
      P("Find the length of time, in seconds, for which the particle is at rest.", 1, ans.int(p[2][0] - p[1][0]), "The particle is at rest where the graph is horizontal.", `$${p[2][0]} - ${p[1][0]} = ${p[2][0] - p[1][0]}$`),
    ] };
  });
  L1("t5-vary-which-calculation", "choose-operation", "words", "5.9", ["velocity-acceleration", "displacement-from-velocity", "total-distance"], "Choose the calculation for a motion question", ({ rng }) => {
    const T = rng.int(3, 12), a = T, all = { dist: O("dist", `$${tint(0, T, "|v(t)|")}$`), disp: O("disp", `$${tint(0, T, "v(t)")}$`), acc: O("acc", `$v'(${a})$`), avg: O("avg", `$v(${T}) - v(0)$`) }, k = rng.pick(["dist", "disp", "acc", "avg"]);
    const q = { dist: `the total distance travelled from $t = 0$ to $t = ${T}$`, disp: `the change in displacement from $t = 0$ to $t = ${T}$`, acc: `the acceleration when $t = ${a}$`, avg: `the change in velocity from $t = 0$ to $t = ${T}$` }, w = { dist: "This gives the total distance.", disp: "This gives the change in displacement. Movement backwards is subtracted.", acc: "This gives an acceleration.", avg: "This gives a change in velocity." };
    return { params: { T, a, k }, stem: "A particle moves in a straight line. Its velocity after $t$ seconds is $v(t)$ metres per second. The particle changes direction several times.", parts: [
      P(`Which calculation gives ${q[k]}?`, 1, ans.choice(rng, all[k], Object.keys(all).filter((j) => j !== k).map((j) => ({ ...all[j], why: w[j] }))), { dist: "Distance counts all movement as positive, so integrate the speed, which is the absolute value of the velocity.", disp: "Displacement is found by integrating the velocity.", acc: "Acceleration is the derivative of the velocity.", avg: "A change in velocity is the final velocity minus the initial velocity." }[k], `The calculation is ${all[k].text}.`),
    ] };
  });
  L1("t5-vary-fastest-and-slowest", "speed-from-velocity-table", "table", "5.9", ["max-speed", "velocity-acceleration"], "Compare speeds when some velocities are negative", ({ rng }) => {
    const n = ["A", "B", "C", "D"], [big, mid, sm, tiny] = [rng.int(12, 18), rng.int(8, 11), rng.int(4, 7), rng.int(1, 3)], vs = rng.shuffle([-big, mid, -sm, tiny * rng.sign()]), fast = rng.bool(0.7), t = fast ? -big : vs.find((v) => Math.abs(v) === tiny);
    return { params: { vs, fast }, stem: "Four particles move along the same straight line. The table shows the velocity of each particle at one instant, in metres per second.", table: { head: ["Particle", ...n.map((c) => `$\\mathrm{${c}}$`)], rows: [["Velocity", ...vs.map((v) => `$${v}$`)]] }, parts: [
      P(`Which particle has the ${fast ? "greatest" : "least"} speed at this instant?`, 1, ans.choice(rng, O(t, `$\\mathrm{${n[vs.indexOf(t)]}}$`), vs.map((v, i) => O(v, `$\\mathrm{${n[i]}}$`, `Its speed is $${Math.abs(v)}$ metres per second.`)).filter((o) => o.value !== t)), "Speed is the size of the velocity, without its sign.", `The speeds are $${vs.map((v) => Math.abs(v)).join(",\\; ")}$. The ${fast ? "greatest" : "least"} is $${Math.abs(t)}$, for $\\mathrm{${n[vs.indexOf(t)]}}$.`),
    ] };
  });
  L1("t5-vary-change-in-position", "displacement-over-interval", "equation", "5.9", ["displacement-from-velocity", "initial-displacement"], "Find a change in displacement from a displacement function", ({ rng }) => {
    const { c, T } = until(() => { const c = [rng.nonzero(-3, 4), rng.nonzero(-9, 12), rng.nonzero(-9, 12)], T = rng.int(2, 6); return ev(c, T) !== c[2] && { c, T }; }), d = ev(c, T) - c[2];
    return { params: { c, T }, stem: `A particle moves in a straight line. Its displacement from a fixed point $\\mathrm{O}$ after $t$ seconds is $s$ metres, where $s = ${poly(c, "t")}$.`, parts: [
      P("Write down the displacement of the particle from $\\mathrm{O}$ when $t = 0$, in metres.", 1, ans.int(c[2]), `When $t = 0$, $s = ${c[2]}$.`),
      P(`Find the change in the displacement, in metres, from $t = 0$ to $t = ${T}$.`, 1, ans.int(d, mis(d, [d + c[2], "That is the displacement from $\\mathrm{O}$. Subtract the displacement at the start."])), `When $t = ${T}$, $s = ${ev(c, T)}$.`, `$${ev(c, T)} - ${paren(c[2])} = ${d}$`),
    ] };
  });
  L2("t5-vary-speeding-up-or-slowing-down", "compare-signs-of-v-and-a", "equation", "5.9", ["velocity-acceleration", "max-speed"], "Decide whether a particle is speeding up or slowing down", ({ rng }) => {
    const want = rng.sign(), dir = rng.sign(), { c, k, v, a } = until(() => { const c = [rng.int(1, 2), -rng.int(2, 9), rng.int(1, 20), 0], k = rng.int(1, 5), v = ev(D(c), k), a = ev(D(D(c)), k); return v * a * want > 0 && v * dir > 0 && Math.abs(v) < 40 && { c, k, v, a }; }), up = v * a > 0;
    const t = { up: O("up", "The speed of the particle is increasing."), dn: O("dn", "The speed of the particle is decreasing."), z: O("z", "The speed of the particle is not changing at this instant.", "The acceleration is not zero, so the speed is changing.") }, w = `Compare the signs. The velocity is ${v > 0 ? "positive" : "negative"} and the acceleration is ${a > 0 ? "positive" : "negative"}.`;
    return { params: { c, k }, stem: `A particle moves in a straight line. Its displacement after $t$ seconds is $s$ metres, where $s = ${poly(c, "t")}$ for $t \\ge 0$.`, parts: [
      P(`Find the velocity of the particle when $t = ${k}$, in metres per second.`, 2, ans.int(v), `$v = \\dfrac{\\mathrm{d}s}{\\mathrm{d}t} = ${poly(D(c), "t")}$`, `When $t = ${k}$, $v = ${v}$.`),
      P(`Find the acceleration of the particle when $t = ${k}$, in metres per second squared.`, 1, ans.int(a), `$a = \\dfrac{\\mathrm{d}v}{\\mathrm{d}t} = ${lin(6 * c[0], 2 * c[1], "t")}$, so $a = ${a}$ when $t = ${k}$.`),
      P(`Which statement is true when $t = ${k}$?`, 1, ans.choice(rng, up ? t.up : t.dn, [{ ...(up ? t.dn : t.up), why: w }, t.z]), "The speed increases when the velocity and the acceleration have the same sign, and decreases when their signs are different.", `Here the signs are ${up ? "the same" : "different"}, so the speed is ${up ? "increasing" : "decreasing"}.`),
    ] };
  });
  L2("t5-vary-greatest-velocity-from-acceleration", "v-max-from-acceleration", "equation", "5.9", ["max-speed", "velocity-acceleration", "displacement-from-velocity"], "Find a greatest velocity when the acceleration is given", ({ rng }) => {
    const { p, q, T, v0 } = until(() => { const q = 2 * rng.int(1, 4), T = rng.int(1, 6), v0 = rng.nonzero(-9, 12); return { p: q * T, q, T, v0 }; }), m = v0 + (p * T) / 2;
    return { params: { p, q, v0 }, stem: `A particle moves in a straight line. Its acceleration after $t$ seconds is $a = ${p} - ${q}t$, in metres per second squared, for $t \\ge 0$. When $t = 0$, its velocity is $${v0}$ ${v0 === 1 ? "metre" : "metres"} per second.`, parts: [
      P("Find the time, in seconds, at which the velocity is greatest.", 1, ans.int(T), "The velocity is greatest when the acceleration is zero and changes from positive to negative.", `$${p} - ${q}t = 0$, so $t = ${T}$.`),
      P("Find the greatest velocity of the particle, in metres per second.", 3, ans.int(m, mis(m, [m - v0, "Add the initial velocity."])), `Integrate: $v = ${p}t - ${coef(q / 2, "t^{2}")} + c$`, `When $t = 0$, $v = ${v0}$, so $c = ${v0}$.`, `When $t = ${T}$, $v = ${p}(${T}) - ${q / 2 === 1 ? "" : q / 2}${q / 2 === 1 ? `${T}^{2}` : `(${T})^{2}`} ${signed(v0)} = ${m}$.`),
    ] };
  });
  L4("t5-vary-return-to-start", "time-of-return", "words", "5.9", ["use-velocity-model", "rest-and-direction", "displacement-from-velocity"], "Find when a moving object returns to its starting point", ({ rng }) => {
    const g = until(() => { const A = rng.int(6, 18) / 10, k = rng.pick([0.15, 0.2, 0.25, 0.3, 0.4, 0.5]), b = rng.int(8, 40) / 100, s = (t) => (A / k) * (1 - Math.exp(-k * t)) - b * t, t0 = Math.log(A / b) / k; return A / b > 2.2 && A / b < 7 && t0 < 9 && { A, k, b, s, t0, t1: solve(s, t0, 400) }; }), w = rng.pick(["A toy car is pushed up a slope and later rolls back down.", "A swimmer in a river swims away from a post, gets tired, and is carried back.", "A small boat leaves a buoy, and later the wind pushes it back."]);
    return { params: { A: g.A, k: g.k, b: g.b }, stem: `${w} The movement is in a straight line. The velocity $t$ seconds after the start is $v(t) = ${num(g.A)}\\mathrm{e}^{-${num(g.k)}t} - ${num(g.b)}$, in metres per second.`, parts: [
      P("Find the time, in seconds, at which the velocity is zero.", 2, ans.sf(g.t0), `Solve $${num(g.A)}\\mathrm{e}^{-${num(g.k)}t} = ${num(g.b)}$.`, `$t = ${sf(g.t0)}$`),
      P("Find the greatest distance from the starting point before the return, in metres.", 2, ans.sf(g.s(g.t0)), "The distance is greatest when the velocity changes from positive to negative.", `$${tint(0, sf(g.t0, 5), "v(t)")} = ${sf(g.s(g.t0))}$`),
      P("Find the time, in seconds, at which the starting point is reached again.", 3, ans.sf(g.t1, 3, mis(g.t1, [2 * g.t0, "The return does not take the same time as the journey out."])), "At the starting point the displacement is zero.", `Solve $${tint(0, "T", "v(t)")} = 0$ for $T > 0$ on the GDC.`, `$T = ${sf(g.t1)}$`),
    ] };
  });

  // ======== 5.10 ========
  L1("t5-vary-integrate-reciprocal", "special-case-of-power-rule", "equation", "5.10", ["standard-integrals"], "Integrate a constant divided by x", ({ rng }) => {
    const a = rng.int(2, 12), f = rng.bool() ? `\\dfrac{${a}}{x}` : `${a}x^{-1}`;
    return { params: { a }, stem: `Consider the function $f(x) = ${f}$, for $x > 0$.`, parts: [
      P("Which expression is the integral of $f(x)$ with respect to $x$?", 1, ans.choice(rng, O("ln", `$${a}\\ln x + C$`), [O("d", `$-\\dfrac{${a}}{x^{2}} + C$`, "This is the derivative of $f(x)$, with a constant added."), O("x0", `$${a}x + C$`, `The derivative of $${a}x$ is $${a}$.`), O("lnk", `$\\dfrac{1}{${a}}\\ln x + C$`, `The number $${a}$ multiplies the integral. It does not divide it.`)]), "The power rule cannot be used here, because it would mean dividing by zero.", `The derivative of $\\ln x$ is $\\dfrac{1}{x}$, so the integral is $${a}\\ln x + C$.`),
    ] };
  });
  L1("t5-vary-linear-inside-factor", "constant-in-antiderivative", "equation", "5.10", ["linear-composites"], "Find the constant when a linear expression is inside a function", ({ rng }) => {
    const a = rng.int(2, 9), b = rng.nonzero(-7, 9), m = rng.int(1, 12), L = lin(a, b), M = m === 1 ? "" : m, n = rng.int(2, 6), [f, F, k, w] = rng.pick([[`${M}\\mathrm{e}^{${L}}`, `k\\mathrm{e}^{${L}}`, [m, a], `The derivative of $\\mathrm{e}^{${L}}$ is $${a}\\mathrm{e}^{${L}}$, so divide by $${a}$.`], [`${M}\\cos (${L})`, `k\\sin (${L})`, [m, a], `The derivative of $\\sin (${L})$ is $${a}\\cos (${L})$, so divide by $${a}$.`], [`${M}\\sin (${L})`, `k\\cos (${L})`, [-m, a], `The derivative of $\\cos (${L})$ is $-${a}\\sin (${L})$, so divide by $-${a}$.`], [`${M}(${L})^{${n}}`, `k(${L})^{${n + 1}}`, [m, a * (n + 1)], `The derivative of $(${L})^{${n + 1}}$ is $${n + 1} \\times ${a}(${L})^{${n}}$, so divide by $${a * (n + 1)}$.`]]), v = k[0] / k[1];
    return { params: { f, F }, stem: `It is given that $\\displaystyle\\int ${f} \\,\\mathrm{d}x = ${F} + C$, where $k$ is a constant.`, parts: [
      P("Find the value of $k$.", 2, ans.frac(k[0], k[1], mis(v, [v * a * a, `Divide by $${a}$. Do not multiply by it.`], [v * a, `The derivative of the inside function is $${a}$, so divide by it.`], [-v, "Check the sign."])), w, `$k = ${frac(k[0], k[1])}$`),
    ] };
  });
  L1("t5-vary-integrate-a-root", "coefficient-for-root", "equation", "5.10", ["standard-integrals", "rewrite-before-integrating"], "Integrate a multiple of a root of x", ({ rng }) => {
    const a = rng.nonzero(-9, 12), inv = rng.bool(0.4), f = inv ? `${a < 0 ? "-" : ""}\\dfrac{${Math.abs(a)}}{\\sqrt{x}}` : coef(a, "\\sqrt{x}"), k = inv ? [2 * a, 1] : [2 * a, 3], v = k[0] / k[1];
    return { params: { a, inv }, stem: `For $x > 0$, it is given that $\\displaystyle\\int ${f} \\,\\mathrm{d}x = kx^{n} + C$, where $k$ and $n$ are constants.`, parts: [
      P("Find the value of $n$.", 1, inv ? ans.frac(1, 2) : ans.frac(3, 2), `$${f} = ${coef(a, inv ? "x^{-\\frac{1}{2}}" : "x^{\\frac{1}{2}}")}$`, `Add one to the power: $n = ${inv ? "\\dfrac{1}{2}" : "\\dfrac{3}{2}"}$`),
      P("Find the value of $k$.", 1, ans.frac(k[0], k[1], mis(v, [inv ? a / 2 : 1.5 * a, "Divide by the new power. Do not multiply by it."])), `Divide by the new power: $k = ${a} \\div ${inv ? "\\dfrac{1}{2}" : "\\dfrac{3}{2}"} = ${frac(k[0], k[1])}$`),
    ] };
  });
  L1("t5-vary-choose-the-substitution", "best-substitution", "equation", "5.10", ["inspection-substitution"], "Choose a substitution for an integral", ({ rng }) => {
    const n = rng.int(2, 4), b = rng.int(1, 9), m = rng.int(3, 6), c = n * rng.int(1, 4), xp = n === 2 ? "x" : `x^{${n - 1}}`, u = `x^{${n}} + ${b}`, [f, r, l] = rng.pick([[`${c}${xp}(${u})^{${m}}`, u, [`$u = ${c}${xp}$`, `$u = (${u})^{${m}}$`]], [`\\dfrac{${c}${xp}}{${u}}`, u, [`$u = ${c}${xp}$`, `$u = \\dfrac{1}{${u}}$`]], [`${c}${xp}\\mathrm{e}^{${u}}`, u, [`$u = ${c}${xp}$`, `$u = \\mathrm{e}^{x}$`]], [`${c}${xp}\\cos (${u})`, u, [`$u = ${c}${xp}$`, `$u = \\cos x$`]], [`${c}${xp}\\sqrt{${u}}`, u, [`$u = ${c}${xp}$`, `$u = \\sqrt{x}$`]]]);
    return { params: { n, b }, stem: `A student wants to use a substitution to find $\\displaystyle\\int ${f} \\,\\mathrm{d}x$.`, parts: [
      P("Which substitution changes the integral directly into a standard integral in $u$?", 1, ans.choice(rng, O("in", `$u = ${r}$`), [O("out", l[0], `Then the rest of the integral does not become a simple function of $u$.`), O("x", `$u = x + ${b}$`, `The derivative of $x + ${b}$ is $1$, which does not remove the factor $${xp}$.`), O("whole", l[1], "The derivative of this function is not a multiple of the other factor.")]), "Look for an inside function whose derivative, or a multiple of it, is the other factor.", `If $u = ${u}$, then $\\dfrac{\\mathrm{d}u}{\\mathrm{d}x} = ${n}${xp}$, and $${c}${xp}$ is a multiple of this.`),
    ] };
  });
  L2("t5-vary-differentiate-then-integrate", "p-then-m", "equation", "5.10", ["hence-from-derivative", "inspection-substitution"], "Use a derivative to find an integral", ({ rng }) => {
    const n = rng.int(3, 7), b = rng.nonzero(-9, 9), a = rng.int(1, 4), e = rng.bool(0.4), In = `${coef(a, "x^{2}")} ${signed(b)}`, p = e ? 2 * a : 2 * a * n, m = until(() => { const v = rng.int(1, 30); return v !== p && v !== 1 && gcd(v, p) > 1 && v; }), G = e ? `x\\mathrm{e}^{${In}}` : `x(${In})^{${n - 1}}`, Y = e ? `\\mathrm{e}^{${In}}` : `(${In})^{${n}}`;
    return { params: { n, b, a, e, m }, stem: `The curve $C$ has equation $y = ${Y}$. Its derivative can be written as $\\dfrac{\\mathrm{d}y}{\\mathrm{d}x} = p${G}$, where $p$ is a constant.`, parts: [
      P("Find the value of $p$.", 2, ans.int(p, mis(p, [n, "Multiply by the derivative of the inside function as well."])), e ? `Multiply by the derivative of the power, which is $${2 * a}x$.` : `Multiply by the power $${n}$ and by the derivative of the bracket, which is $${2 * a}x$.`, `$p = ${e ? 2 * a : `${n} \\times ${2 * a} = ${p}`}$`),
      P(`Hence $\\displaystyle\\int ${m}${G} \\,\\mathrm{d}x = q${Y} + C$, where $q$ is a constant. Find the value of $q$.`, 2, ans.frac(m, p, mis(m / p, [m * p, `Divide by $${p}$, because integration reverses the first result.`], [m, `The derivative of $${Y}$ has the factor $${p}$, not $1$.`])), `From the first part, $\\displaystyle\\int ${p}${G} \\,\\mathrm{d}x = ${Y} + C$.`, `$q = ${red(m, p)}$`),
    ] };
  });
  L2("t5-vary-exponential-with-start-value", "value-of-exponential-function", "equation", "5.10", ["find-function-from-derivative", "linear-composites"], "Find a function from an exponential derivative", ({ rng }) => {
    const b = rng.int(2, 4), a = rng.nonzero(-4, 6), m = b === 2 ? rng.int(2, 6) : rng.int(2, 3), d = until(() => { const d = rng.int(-9, 12); return d !== a && d; }), c = d - a, v = a * m ** b + c, W = coef(a * b, `\\mathrm{e}^{${b}x}`);
    return { params: { a, b, m, d }, stem: `The function $f$ satisfies $f'(x) = ${W}$ and $f(0) = ${d}$.`, parts: [
      P("Find the constant term in the expression for $f(x)$.", 3, ans.int(c, mis(c, [d, "The exponential term is not zero when $x = 0$."])), `Integrate: $f(x) = ${coef(a, `\\mathrm{e}^{${b}x}`)} + C$`, `When $x = 0$, $\\mathrm{e}^{0} = 1$, so $${a} + C = ${d}$.`, `$C = ${c}$`),
      P(`Find the value of $f(\\ln ${m})$.`, 1, ans.int(v), `$\\mathrm{e}^{${b}\\ln ${m}} = ${m}^{${b}} = ${m ** b}$`, `$f(\\ln ${m}) = ${paren(a)} \\times ${m ** b} ${signed(c)} = ${v}$`),
    ] };
  });
  L2("t5-vary-expand-with-roots", "coefficients-after-expanding", "equation", "5.10", ["rewrite-before-integrating", "standard-integrals"], "Expand a bracket with a root before integrating", ({ rng }) => {
    const a = rng.nonzero(-9, 9), b = rng.int(1, 4);
    return { params: { a, b }, stem: `For $x > 0$, it is given that $\\displaystyle\\int \\left(${coef(b, "\\sqrt{x}")} ${signed(a)}\\right)^{2} \\,\\mathrm{d}x = px^{2} + qx^{\\frac{3}{2}} + rx + C$, where $p$, $q$ and $r$ are constants.`, parts: [
      P("Find the value of $q$.", 2, ans.frac(4 * a * b, 3, mis((4 * a * b) / 3, [2 * a * b, "Divide by the new power as well."], [3 * a * b, "Divide by the new power. Do not multiply by it."])), `Expand: $\\left(${coef(b, "\\sqrt{x}")} ${signed(a)}\\right)^{2} = ${coef(b * b, "x")} ${signed(2 * a * b)}\\sqrt{x} + ${a * a}$`, `The integral of $${2 * a * b}x^{\\frac{1}{2}}$ is $${2 * a * b} \\times \\dfrac{2}{3}x^{\\frac{3}{2}}$, so $q = ${frac(4 * a * b, 3)}$.`),
      P("Find the value of $p$.", 1, ans.frac(b * b, 2), `The integral of $${coef(b * b, "x")}$ is $${b * b === 2 ? "" : frac(b * b, 2)}x^{2}$, so $p = ${frac(b * b, 2)}$.`),
      P("Write down the value of $r$.", 1, ans.int(a * a), `The integral of the constant $${a * a}$ is $${coef(a * a, "x")}$, so $r = ${a * a}$.`),
    ] };
  });
  L3("t5-vary-power-of-sine-function", "greatest-value-after-integrating", "equation", "5.10", ["inspection-substitution", "find-function-from-derivative"], "Integrate a power of sine and use the result", ({ rng }) => {
    const n = rng.int(1, 3), a = rng.int(1, 4), sn = rng.bool(), A = a * 2 ** (n + 1), c = rng.nonzero(-6, 7), k = sn ? 1 : -1, F = sn ? "\\sin" : "\\cos", G = sn ? "\\cos" : "\\sin", pw = (e) => (e === 1 ? "" : `^{${e}}`), x0 = sn ? "\\dfrac{\\pi}{6}" : "\\dfrac{\\pi}{3}", K = A * (n + 1);
    return { params: { K, n, sn, y0: a + c }, stem: `The function $f$ satisfies $f'(x) = ${sn ? "" : "-"}${K} ${G} x \\, ${F}${pw(n)} x$ for all real values of $x$, where $x$ is in radians. The curve $y = f(x)$ passes through the point $\\left(${x0},\\, ${a + c}\\right)$.`, parts: [
      P(`The function can be written as $f(x) = p ${F}^{${n + 1}} x + q$. Find the value of $p$.`, 3, ans.int(A, mis(A, [K, `Divide by the new power, $${n + 1}$.`], [-A, "Check the sign by differentiating."])), `Let $u = ${F} x$. Then $\\dfrac{\\mathrm{d}u}{\\mathrm{d}x} = ${sn ? "" : "-"}${G} x$.`, `The integral becomes $\\displaystyle\\int ${K}u${pw(n)} \\,\\mathrm{d}u = ${A}u^{${n + 1}} + C$.`, `So $f(x) = ${A} ${F}^{${n + 1}} x + q$ and $p = ${A}$.`),
      P("Find the value of $q$.", 2, ans.int(c), `$${F} \\left(${x0}\\right) = \\dfrac{1}{2}$, so $${A} \\times \\left(\\dfrac{1}{2}\\right)^{${n + 1}} + q = ${a + c}$.`, `$${a} + q = ${a + c}$, so $q = ${c}$.`),
      P("Find the greatest value of $f(x)$.", 1, ans.int(A + c), `The greatest value of $${F}^{${n + 1}} x$ is $1$, so the greatest value of $f(x)$ is $${A} ${signed(c)} = ${A + c}$.`),
    ] };
  });
  L4("t5-vary-growth-by-substitution", "time-from-integrated-rate", "words", "5.10", ["inspection-substitution", "find-function-from-derivative"], "Integrate a rate by substitution and find when a value is reached", ({ rng }) => {
    const [w, tt] = rng.pick([["A lake is being cleaned. The mass of waste removed, $M$ tonnes,", "weeks"], ["A new song is released. The number of downloads, $M$ thousand,", "days"], ["Rain falls on a field. The volume of water collected in a drain, $M$ cubic metres,", "hours"]]), a = rng.int(20, 90) / 10, b = rng.pick([0.02, 0.03, 0.04, 0.05, 0.06, 0.08]), lim = a / (2 * b), T = rng.int(2, 5), f = (t) => lim * (1 - Math.exp(-b * t * t)), q = rng.pick([0.4, 0.5, 0.6, 0.7]), V = Number((lim * q).toPrecision(2)), t1 = Math.sqrt(-Math.log(1 - V / lim) / b);
    return { params: { a, b, T, V }, stem: `${w} after $t$ ${tt} has rate of change $\\dfrac{\\mathrm{d}M}{\\mathrm{d}t} = ${num(a)}t\\mathrm{e}^{-${num(b)}t^{2}}$. When $t = 0$, $M = 0$.`, parts: [
      P("The integral of the rate has the form $k\\mathrm{e}^{-" + num(b) + "t^{2}} + C$. Find the value of $k$.", 2, ans.sf(-lim, 3, mis(-lim, [lim, "The derivative of the power is negative, so $k$ is negative."])), `The derivative of $\\mathrm{e}^{-${num(b)}t^{2}}$ is $-${num(dd(2 * b))}t\\mathrm{e}^{-${num(b)}t^{2}}$.`, `$-${num(dd(2 * b))}k = ${num(a)}$, so $k = ${sf(-lim)}$.`),
      P(`Find the value of $M$ when $t = ${T}$.`, 2, ans.sf(f(T)), `$M = 0$ when $t = 0$, so $C = ${sf(lim)}$.`, `$M = ${sf(lim, 5)}\\left(1 - \\mathrm{e}^{-${num(b)} \\times ${T}^{2}}\\right) = ${sf(f(T))}$`),
      P(`Find the time, in ${tt}, at which $M = ${num(V)}$.`, 3, ans.sf(t1), `Solve $${sf(lim, 5)}\\left(1 - \\mathrm{e}^{-${num(b)}t^{2}}\\right) = ${num(V)}$ on the GDC.`, "The time is positive, so take the positive solution.", `$t = ${sf(t1)}$`),
    ] };
  });

  // ======== 5.11 ========
  L1("t5-vary-swap-and-multiply", "integral-from-known-integral", "equation", "5.11", ["integral-properties"], "Swap the limits or multiply the function", ({ rng }) => {
    const a = rng.int(-3, 4), b = a + rng.int(2, 7), I = rng.nonzero(-9, 14), k = rng.pick([-3, -2, 2, 3, 4, 5]);
    return { params: { a, b, I, k }, stem: `It is given that $${int(a, b, "f(x)")} = ${I}$.`, parts: [
      P(`Write down the value of $${int(b, a, "f(x)")}$.`, 1, ans.int(-I, mis(-I, [I, "The limits have been swapped, so the sign changes."])), "Swapping the limits changes the sign.", `$-1 \\times ${paren(I)} = ${-I}$`),
      P(`Find the value of $${int(a, b, `${k}f(x)`)}$.`, 1, ans.int(k * I), "A constant factor can be taken outside the integral.", `$${k} \\times ${paren(I)} = ${k * I}$`),
    ] };
  });
  L1("t5-vary-join-or-split-interval", "missing-piece-of-integral", "equation", "5.11", ["integral-properties"], "Join or split an interval of integration", ({ rng }) => {
    const a = rng.int(-4, 3), b = a + rng.int(1, 5), c = b + rng.int(1, 6), p = rng.nonzero(-9, 12), q = until(() => { const q = rng.nonzero(-9, 12); return q !== p && p + q && q; }), join = rng.bool(0.35);
    return { params: { a, b, c, p, q, join }, stem: join ? `It is given that $${int(a, b, "f(x)")} = ${p}$ and $${int(b, c, "f(x)")} = ${q}$.` : `It is given that $${int(a, b, "f(x)")} = ${p}$ and $${int(a, c, "f(x)")} = ${p + q}$.`, parts: [
      P(`Find the value of $${join ? int(a, c, "f(x)") : int(b, c, "f(x)")}$.`, 2, ans.int(join ? p + q : q, join ? {} : mis(q, [2 * p + q, "Subtract, because the interval is only one part of the longer interval."])), `$${int(a, b, "f(x)")} + ${int(b, c, "f(x)")} = ${int(a, c, "f(x)")}$`, join ? `$${p} ${signed(q)} = ${p + q}$` : `$${p + q} - ${paren(p)} = ${q}$`),
    ] };
  });
  L1("t5-vary-integral-or-area", "integral-and-total-area", "graph", "5.11", ["area-with-negative-regions", "integral-properties"], "Tell the difference between an integral and a total area", ({ rng }) => {
    const { p, q, r, s, c, A, B } = until(() => {
      const p = rng.int(-4, 1), q = p + rng.int(1, 4), r = q + rng.int(1, 4), s = rng.sign(), k = rng.int(4, 40) / 20, c = [1, -(p + q + r), p * q + q * r + p * r, -p * q * r].map((v) => v * s * k), F = (x) => c[0] * x ** 4 / 4 + c[1] * x ** 3 / 3 + c[2] * x * x / 2 + c[3] * x, u = Math.abs(F(q) - F(p)), w = Math.abs(F(r) - F(q)), A = dd(Math.round(u * 10) / 10), B = dd(Math.round(w * 10) / 10), top = Math.max(...[...Array(41)].map((_, i) => Math.abs(ev(c, p + ((r - p) * i) / 40))));
      return r < 7 && top < 5.6 && top > 2 && A !== B && A > 0.8 && B > 0.8 && Math.abs(u - A) < 0.045 && Math.abs(w - B) < 0.045 && { p, q, r, s, c, A, B };
    }), I = dd(s * (A - B)), d1 = (x) => fmt.dp(x, 1);
    return { params: { A, B, s }, graph: { x: [-5, 7], y: [-6, 6], xStep: 1, yStep: 1, functions: [curve(c)], regions: [{ x: [p, q], fn: 0 }, { x: [q, r], fn: 0 }], alt: "A curve with one shaded region above the horizontal axis and one shaded region below it" }, stem: `The graph shows the curve $y = f(x)$, which crosses the $x$-axis at $x = ${p}$, $x = ${q}$ and $x = ${r}$. The area of the shaded region from $x = ${p}$ to $x = ${q}$ is $${d1(A)}$, and the area of the shaded region from $x = ${q}$ to $x = ${r}$ is $${d1(B)}$. These areas are correct to one decimal place.`, parts: [
      P(`Use these areas to find the value of $${int(p, r, "f(x)")}$.`, 1, ans.dec(I, mis(I, [A + B, "A region below the $x$-axis makes a negative contribution."], [-I, "The region above the $x$-axis is positive, and the region below it is negative."])), "A region above the axis counts as positive, and a region below the axis counts as negative.", s > 0 ? `$${d1(A)} - ${d1(B)} = ${d1(I)}$` : `$-${d1(A)} + ${d1(B)} = ${d1(I)}$`),
      P("Write down the total area of the shaded regions.", 1, ans.dec(dd(A + B)), `$${d1(A)} + ${d1(B)} = ${d1(A + B)}$`),
    ] };
  });
  L1("t5-vary-logarithm-between-limits", "evaluate-reciprocal", "equation", "5.11", ["evaluate-definite"], "Evaluate a definite integral with a power of e as a limit", ({ rng }) => {
    const a = rng.int(2, 15) * rng.sign(), l = 0, k = rng.int(2, 8), en = (n) => (n === 0 ? "1" : n === 1 ? "\\mathrm{e}" : `\\mathrm{e}^{${n}}`);
    return { params: { a, k, l }, stem: `Consider the function $f(x) = ${a < 0 ? "-" : ""}\\dfrac{${Math.abs(a)}}{x}$, for $x > 0$.`, parts: [
      P(`Find the value of $${int(en(l), en(k), "f(x)")}$.`, 2, ans.int(a * (k - l), mis(a * (k - l), [a * k - a, "$\\ln 1$ is $0$, not $1$."])), `An antiderivative is $${coef(a, "\\ln x")}$.`, `$\\ln ${en(k)} = ${k}$ and $\\ln ${en(l)} = ${l}$, so the integral is $${a} \\times ${k} = ${a * (k - l)}$.`),
    ] };
  });
  L2("t5-vary-exponential-exact-limits", "evaluate-exponentials", "equation", "5.11", ["evaluate-definite"], "Evaluate exponentials exactly with a logarithm as a limit", ({ rng }) => {
    const m = rng.int(2, 6), a = rng.int(1, 6), b = rng.nonzero(-7, 9), v1 = b * (m - 1), tot = [a * (m * m - 1) + 2 * v1, 2];
    return { params: { a, b, m }, stem: `The function $f$ is given by $f(x) = ${coef(a, "\\mathrm{e}^{2x}")} ${signed(b)}\\mathrm{e}^{x}$.`.replace(/([+-]) 1\\mathrm/, "$1 \\mathrm"), parts: [
      P(`Find the value of $${int(0, `\\ln ${m}`, "f(x)")}$.`, 4, ans.frac(tot[0], 2, mis(tot[0] / 2, [a * m * m / 2 + b * m, "Subtract the value at the lower limit. It is not zero, because $\\mathrm{e}^{0} = 1$."], [a * (m * m - 1) + v1, "Divide by $2$ when you integrate $\\mathrm{e}^{2x}$."])), `An antiderivative is $${(a === 2 ? "" : frac(a, 2)) + "\\mathrm{e}^{2x}"} ${signed(b)}\\mathrm{e}^{x}$.`.replace(/([+-]) 1\\mathrm/, "$1 \\mathrm"), `$\\mathrm{e}^{2\\ln ${m}} = ${m}^{2} = ${m * m}$ and $\\mathrm{e}^{\\ln ${m}} = ${m}$`, `Upper limit: $${frac(a * m * m, 2)} ${signed(b * m)} = ${frac(a * m * m + 2 * b * m, 2)}$. Lower limit: $${frac(a, 2)} ${signed(b)} = ${frac(a + 2 * b, 2)}$.`, `$${frac(a * m * m + 2 * b * m, 2)} - ${a + 2 * b < 0 ? `\\left(${frac(a + 2 * b, 2)}\\right)` : frac(a + 2 * b, 2)} = ${frac(tot[0], 2)}$`),
    ] };
  });
  L2("t5-vary-move-the-curve", "integral-of-transformed-function", "equation", "5.11", ["integral-properties"], "Use a translation to find an integral", ({ rng }) => {
    const a = rng.int(0, 4), b = a + rng.int(2, 6), A = rng.int(5, 30), h = rng.int(1, 6), c = rng.int(1, 6), k = rng.int(2, 4);
    return { params: { a, b, A, h, c, k }, stem: `The function $f$ is positive for all values of $x$. The area between the curve $y = f(x)$ and the $x$-axis from $x = ${a}$ to $x = ${b}$ is $${A}$.`, parts: [
      P(`Find the value of $${int(a + h, b + h, `f(x - ${h})`)}$.`, 1, ans.int(A), `The curve $y = f(x - ${h})$ is the curve $y = f(x)$ moved $${h}$ to the right, and both limits move by the same amount.`, `The area does not change, so the value is $${A}$.`),
      P(`Find the value of $${int(a, b, `(f(x) + ${c})`)}$.`, 2, ans.int(A + c * (b - a), mis(A + c * (b - a), [A + c, `The curve moves up by $${c}$ along the whole width, so a rectangle is added.`])), `Moving the curve up by $${c}$ adds a rectangle with height $${c}$ and width $${b - a}$.`, `$${A} + ${c} \\times ${b - a} = ${A + c * (b - a)}$`),
      P(`Find the value of $${int(a, b, `${k}f(x)`)}$.`, 1, ans.int(k * A), `Every height is multiplied by $${k}$: $${k} \\times ${A} = ${k * A}$`),
    ] };
  });
  L2("t5-vary-area-mistake", "correct-total-area", "equation", "5.11", ["area-with-negative-regions", "evaluate-definite"], "Explain and correct a mistake in finding an area", ({ rng }) => {
    const m = rng.int(1, 3), n = m + rng.int(1, 3), nm = rng.pick(["Ali", "Rosa", "Finn", "Hana"]), k = rng.int(1, 3), F = (x) => k * (x ** 3 - 3 * m * m * x), below = -F(m), above = F(n) - F(m), I = F(n), f = poly([3 * k, 0, -3 * k * m * m]);
    const kind = rng.pick(["sign", "left", "anti"]), one = `\\left(${f}\\right)`, anti = fmt.expr([[3 * k, "x^{3}"], [-3 * k * m * m, "x"]]);
    const o = [O("sign", "Part of the region is below the $x$-axis, and its area has been counted as negative.", kind === "left" ? `The integral used starts at $x = ${m}$, so it does not include the part below the axis.` : `The minus sign in front of the first integral already deals with the part below the axis.`), O("left", "Part of the region has been left out.", `The limits cover the whole region from $x = 0$ to $x = ${n}$.`), O("anti", "The antiderivative is wrong.", "The value of the integral is correct."), O("const", "The constant of integration is missing.", "A definite integral does not need a constant.")];
    return { params: { k, m, n, kind }, stem: `The curve $y = ${f}$ crosses the positive $x$-axis at $x = ${m}$. ${nm} wants to find the total area between the curve and the $x$-axis from $x = 0$ to $x = ${n}$. ${kind === "anti" ? `${nm} writes: area $= -${int(0, m, one)} + ${int(m, n, one)}$, and uses the antiderivative $${anti}$ for both integrals.` : kind === "left" ? `${nm} writes: area $= ${int(m, n, one)} = ${above}$. The value of this integral is correct.` : `${nm} writes: area $= ${int(0, n, one)} = ${I}$. The value of this integral is correct.`}`, parts: [
      P(`What is wrong with ${nm}'s solution?`, 1, ans.choice(rng, o.find((x) => x.value === kind), o.filter((x) => x.value !== kind)), kind === "anti" ? `Differentiate $${anti}$ to check: the result is $${poly([9 * k, 0, -3 * k * m * m])}$, which is not the function.` : `The curve is below the $x$-axis for $0 < x < ${m}$, so there are two parts to the region.`, kind === "anti" ? "So the antiderivative is wrong. The first integral is negative, and the minus sign in front of it is correct." : kind === "left" ? `The integral covers only the part from $x = ${m}$ to $x = ${n}$.` : "The integral over the first part is negative, so it takes away from the total."),
      P("Find the correct total area.", 3, ans.int(below + above, mis(below + above, [I, "That is the integral, not the total area."])), `An antiderivative is $${fmt.expr([[k, "x^{3}"], [-3 * k * m * m, "x"]])}$.`, `From $x = 0$ to $x = ${m}$ the integral is $${F(m)}$, so this area is $${below}$.`, `From $x = ${m}$ to $x = ${n}$ the integral is $${F(n)} - (${F(m)}) = ${above}$. The total area is $${below} + ${above} = ${below + above}$.`),
    ] };
  });
  L3("t5-vary-line-that-halves-area", "k-that-halves-area", "equation", "5.11", ["unknown-limit-or-parameter", "evaluate-definite"], "Find the vertical line that divides a region into two equal areas", ({ rng }) => {
    const p = rng.int(1, 3), m = rng.int(2, 5), a = rng.int(1, 9), q = p * m * m, k = p * m, L = (n) => (a * n === 1 ? "" : a * n) + `\\ln ${m}`;
    return { params: { p, q, a }, stem: `The region $R$ is bounded by the curve $y = \\dfrac{${a}}{x}$, the $x$-axis and the lines $x = ${p}$ and $x = ${q}$.`, parts: [
      P(`The area of $R$ can be written as $n \\ln ${m}$, where $n$ is an integer. Find the value of $n$.`, 3, ans.int(2 * a), `The area is $${int(p, q, `\\dfrac{${a}}{x}`)} = ${coef(a, `\\ln ${q}`)} - ${coef(a, `\\ln ${p}`)}$.`, `$= ${coef(a, `\\ln ${m * m}`)}$, since $${q} \\div ${p} = ${m * m}$`, `$${m * m} = ${m}^{2}$, so the area is $${L(2)}$ and $n = ${2 * a}$.`),
      P("The line $x = k$ divides $R$ into two regions of equal area. Find the value of $k$.", 3, ans.int(k, mis(k, [(p + q) / 2, "The curve is higher on the left, so the line is not in the middle."])), `The region from $x = ${p}$ to $x = k$ has area $${L(1)}$.`, `$${coef(a, "\\ln k")} - ${coef(a, `\\ln ${p}`)} = ${L(1)}$`, p === 1 ? `$\\ln 1 = 0$, so $k = ${k}$.` : `$\\ln k = \\ln ${m} + \\ln ${p} = \\ln ${k}$, so $k = ${k}$.`),
    ] };
  });
  L4("t5-vary-region-with-thickness", "area-then-volume", "words", "5.11", ["area-between-curves", "composite-region-area"], "Find a region between two curves and use it in context", ({ rng }) => {
    const g = until(() => { const a = rng.int(30, 80) / 10, b = rng.pick([0.4, 0.5, 0.6, 0.7]), c = rng.int(2, 9) / 10, f = (x) => a * Math.cos(b * x), h = (x) => c * x * x, x0 = solve((x) => f(x) - h(x), 0, Math.PI / 2 / b); return x0 > 1.2 && x0 < 3.2 && { a, b, c, x0, A: 2 * ((a / b) * Math.sin(b * x0) - (c * x0 ** 3) / 3) }; }), t = rng.pick([1.5, 2, 2.5, 3, 4]), n = rng.pick([20, 25, 40, 50]), [w, m] = rng.pick([["badge", "metal"], ["tile", "clay"], ["chocolate", "chocolate mixture"], ["key ring", "plastic"]]);
    return { params: { a: g.a, b: g.b, c: g.c, t, n }, stem: `The front of a ${w} has the shape of the region between the curves $y = ${num(g.a)}\\cos (${num(g.b)}x)$ and $y = ${num(g.c)}x^{2}$, where $x$ and $y$ are in centimetres and the angle is in radians. The region contains part of the $y$-axis.`, parts: [
      P("Find the positive $x$-coordinate of the point where the two curves meet.", 2, ans.sf(g.x0), `Solve $${num(g.a)}\\cos (${num(g.b)}x) = ${num(g.c)}x^{2}$ on the GDC.`, `$x = ${sf(g.x0)}$`),
      P(`Find the area of the front of the ${w}, in square centimetres.`, 3, ans.sf(g.A, 3, mis(g.A, [g.A / 2, "The region is on both sides of the $y$-axis."])), "Both curves are symmetrical about the $y$-axis, and the cosine curve is above the other curve.", `$${int(`-${sf(g.x0, 5)}`, sf(g.x0, 5), `\\left(${num(g.a)}\\cos (${num(g.b)}x) - ${num(g.c)}x^{2}\\right)`)}$`, `$= ${sf(g.A)}$`),
      P(`Each ${w} is a solid with this front and the same shape all the way through. It is $${num(t)}$ millimetres thick. Find the volume of ${m} needed for $${n}$ of them, in cubic centimetres.`, 2, ans.sf((g.A * t * n) / 10, 3, mis((g.A * t * n) / 10, [g.A * t * n, "Change the thickness to centimetres first."])), `The thickness is $${num(t / 10)}$ centimetres.`, `$${sf(g.A, 5)} \\times ${num(t / 10)} \\times ${n} = ${sf((g.A * t * n) / 10)}$`),
    ] };
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
