/* More kinds of question for AI HL vector lines, vector motion, and scalar and vector products (3.11 to 3.13).
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-d-7.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, frac, signed, br, paren, poly, lin, factor, point, sf, dp, coef, expr, surd, piFrac, list } = fmt;
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (value, text, why) => ({ value, text, why });
  const M = (s) => `$${s}$`;
  const until = (make) => { for (let i = 0; i < 3000; i++) { const r = make(); if (r) return r; } throw new Error("no parameters found"); };
  // keeps an answer away from a rounding boundary at three significant figures
  const edge = (v) => { if (Math.abs(v) < 1e-9) return true; const s = Math.abs(v) / Math.pow(10, Math.floor(Math.log10(Math.abs(v))) - 2); return Math.abs(s - Math.floor(s) - 0.5) < 0.03; };
  const r9 = (x) => Number(x.toFixed(9)), C = true, N = false; // C: calculator; N: set to be done by hand
  // a choice from a set of options {key: O(...)}: the one called k is right, the others keep their reasons
  const pickOne = (rng, set, k) => ans.choice(rng, set[k], Object.keys(set).filter((x) => x !== k).map((x) => set[x]));
  const add = (type, unknown, representation, level, calc, code, skills, title, build, extra) =>
    E.registerAll({ home: "ai-hl", format: "value", calculator: () => calc }, [Object.assign({ type, unknown, representation, levels: [level], syllabus: [code], skills: skills.split(" ").map((s) => `AI-AHL${code}.${s}`), title, build }, extra)]);
  const I = "\\mathrm{i}", EX = "\\mathrm{e}", V = (s) => `\\boldsymbol{${s}}`, tx = (x) => (typeof x === "string" ? x : num(x));
  const mat = (rows) => `\\begin{pmatrix} ${rows.map((r) => r.map(tx).join(" & ")).join(" \\\\ ")} \\end{pmatrix}`, col = (...v) => mat(v.map((x) => [x]));
  // a + bi, and a + bi with an exact coefficient of i given as text
  const cx = (a, b) => expr([[a, ""], [b, I]]);
  const pt = (...v) => `(${v.map(tx).join(",\\, ")})`, PI = Math.PI, LM = "\\lambda", RL = "\\boldsymbol{r}";
  const lineTex = (a, d, l = LM, r = RL) => `${r} = ${col(...a)} + ${l}${col(...d)}`, at = (a, d, t) => a.map((x, i) => x + t * d[i]);
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.sqrt(dot(a, a));
  const v3 = (rng, k = 6) => [rng.nonzero(-k, k), rng.nonzero(-k, k), rng.nonzero(-k, k)], prim = (v) => v.reduce((g, x) => fmt.gcd(g, x), 0) === 1;
  const sumTex = (a, b) => a.map((x, i) => `${paren(x)} \\times ${paren(b[i])}`).join(" + ");
  const LENS = [[1, 2, 2, 3], [2, 1, 2, 3], [2, 3, 6, 7], [3, 6, 2, 7], [4, 4, 7, 9], [1, 4, 8, 9], [8, 1, 4, 9], [6, 2, 3, 7], [2, 4, 4, 6]];
  const wholeLen = (rng) => { const [a, b, c, L] = rng.pick(LENS), s = () => rng.pick([1, -1]); return { d: [a * s(), b * s(), c * s()], L }; };

  // ======== 3.11 vector equation of a line ========
  add("t3-vary-ai-which-line-equation", "choose-the-equation", "equation", 1, N, "3.11", "line-equation", "Which equation describes the line?", ({ rng }) => {
    const { a, d } = until(() => { const a = v3(rng, 8), d = v3(rng, 5); return prim(d) && cross(a, d).filter(Boolean).length === 3 && { a, d }; }), k = rng.pick([1, -1, 2]), b = at(a, d, k), o = (p, v, w) => O([p, v], M(lineTex(p, v)), w);
    return { params: { a, d }, stem: `A line passes through the point $${pt(...a)}$ and is parallel to the vector $${col(...d)}$.`, parts: [P("Which equation describes this line?", 1, ans.choice(rng, o(k === 1 ? b : a, d), [o(d, a, "The position vector of the point and the direction vector have changed places."), o(a.map((x) => -x), d, "Put the parameter equal to zero. This line starts from a different point."), o(a, b, "The direction must be parallel to the given vector.")]), k === 1 ? `The direction is correct. When $${LM} = -1$ the point is $${pt(...a)}$, so the line passes through the given point.` : "The first vector is a point on the line. The vector with the parameter is the direction.")] };
  });
  add("t3-vary-ai-parameter-of-a-point", "parameter-then-missing-coordinate", "equation", 1, N, "3.11", "point-on-line", "Find the parameter of a point on a line", ({ rng }) => {
    const { a, d, t } = until(() => { const a = v3(rng, 7), d = v3(rng, 5), t = rng.nonzero(-4, 6); return Math.abs(d[0]) > 1 && Math.abs(t) > 1 && { a, d, t }; }), p = at(a, d, t);
    return { params: { a, d, x: p[0] }, stem: `The point $\\mathrm{P}${pt(p[0], "p", "q")}$ is on the line $${lineTex(a, d)}$.`, parts: [
      P(`Find the value of $${LM}$ at $\\mathrm{P}$.`, 1, ans.int(t), `$${expr([[a[0], ""], [d[0], LM]])} = ${num(p[0])}$, so $${LM} = ${num(t)}$.`),
      P("Find the value of $q$.", 1, ans.int(p[2]), `$q = ${num(a[2])} + ${paren(t)} \\times ${paren(d[2])} = ${num(p[2])}$`),
    ] };
  });
  add("t3-vary-ai-parallel-line-choice", "choose-a-parallel-line", "equation", 1, N, "3.11", "line-equation", "Which line is parallel to the given line?", ({ rng }) => {
    const { a, d, b, k } = until(() => { const a = v3(rng, 8), d = v3(rng, 5), b = v3(rng, 8), k = rng.pick([-1, -2, 2, 3]), u = b.map((x, i) => x - a[i]); return prim(d) && d[1] + k && cross(u, d).some(Boolean) && cross(a, d).some(Boolean) && { a, d, b, k }; }), g = d.map((x) => k * x), o = (p, v, w) => O([p, v], M(lineTex(p, v, "\\mu")), w);
    return { params: { a, d }, stem: `Two straight tunnels are parallel. One tunnel is along the line $${lineTex(a, d)}$.`, parts: [P("Which line can describe the other tunnel?", 1, ans.choice(rng, o(b, g), [o(a, [d[0], d[1], -d[2]], "Two lines are parallel only when the direction vectors are multiples of each other."), o(b, [d[0], d[1] + k, d[2]], "Every component of the direction must have the same multiplier."), o(d, a, "The starting point does not decide whether two lines are parallel. Look at the vector with the parameter.")]), `The direction $${col(...g)}$ is $${num(k)}$ times $${col(...d)}$.`)] };
  });
  add("t3-vary-ai-crossing-a-floor", "parameter-and-point-at-zero-height", "words", 1, N, "3.11", "parametric-form point-on-line", "Find where a straight path reaches height zero", ({ rng }) => {
    const t = rng.int(2, 6), dz = -rng.int(1, 5), a = [rng.nonzero(-9, 9), rng.nonzero(-9, 9), -dz * t], d = [rng.nonzero(-5, 5), rng.nonzero(-5, 5), dz], p = at(a, d, t), i = rng.int(0, 1), s = rng.pick(["A laser beam", "A slide in a water park", "A thin pipe"]);
    return { params: { a, d, i }, stem: `${s} is along the line $x = ${expr([[a[0], ""], [d[0], LM]])}$, $y = ${expr([[a[1], ""], [d[1], LM]])}$, $z = ${expr([[a[2], ""], [d[2], LM]])}$, where $z$ is the height above the floor in metres.`, parts: [
      P(`Find the value of $${LM}$ where the line meets the floor.`, 1, ans.int(t), `$${expr([[a[2], ""], [d[2], LM]])} = 0$, so $${LM} = ${t}$.`),
      P(`Find the $${["x", "y"][i]}$-coordinate of this point.`, 1, ans.int(p[i]), `$${num(a[i])} + ${paren(d[i])} \\times ${t} = ${num(p[i])}$`),
    ] };
  });
  add("t3-vary-ai-spacing-on-a-line", "parameters-at-a-given-distance", "equation", 2, N, "3.11", "point-on-line line-equation", "Find points on a line at a given distance", ({ rng }) => {
    const { d, L } = wholeLen(rng), a = v3(rng, 7), m = rng.int(1, 3), n = m + rng.int(1, 3), k = rng.int(2, 5), t0 = rng.int(1, 4);
    return { params: { a, d, m, n, k: k * L, t0 }, stem: `Lamps are placed along the line $${lineTex(a, d)}$, where the units are metres.`, parts: [
      P(`Find the distance in metres between the lamps at $${LM} = ${m}$ and $${LM} = ${n}$.`, 2, ans.int((n - m) * L), `The direction vector has length $\\sqrt{${d.map((x) => `${paren(x)}^{2}`).join(" + ")}} = ${L}$.`, n - m === 1 ? `The parameter changes by $1$, so the distance is $${L}$.` : `The distance is $${n - m} \\times ${L} = ${(n - m) * L}$.`),
      P(`Two other lamps are both $${k * L}$ metres from the lamp at $${LM} = ${t0}$. Find the greater value of $${LM}$ for these lamps.`, 2, ans.int(t0 + k), `The change in $${LM}$ is $${k * L} \\div ${L} = ${k}$.`, `$${t0} + ${k} = ${t0 + k}$`),
    ] };
  });
  add("t3-vary-ai-line-as-gradient", "gradient-and-intercept-from-a-vector-line", "equation", 2, N, "3.11", "parametric-form line-equation", "Change a vector line into gradient and intercept form", ({ rng }) => {
    const { a, d } = until(() => { const a = [rng.nonzero(-8, 8), rng.nonzero(-8, 8)], d = [rng.nonzero(-6, 6), rng.nonzero(-6, 6)]; return fmt.gcd(...d) === 1 && Math.abs(d[0]) !== 1 && { a, d }; }), cN = a[1] * d[0] - a[0] * d[1];
    return { params: { a, d }, stem: `A path on a map is along the line $${lineTex(a, d)}$. The same line has the equation $y = mx + c$.`, parts: [
      P("Find the value of $m$.", 1, ans.frac(d[1], d[0], { misconceptions: [{ value: d[0] / d[1], text: "The gradient is the vertical change divided by the horizontal change." }].filter((m) => Math.abs(m.value - d[1] / d[0]) > 0.05) }), `The gradient is the vertical component divided by the horizontal component: $${frac(d[1], d[0])}$`),
      P("Find the value of $c$.", 2, ans.frac(cN, d[0]), `The line passes through $${pt(...a)}$: $${num(a[1])} = ${d[1] * d[0] < 0 ? `\\left(${frac(d[1], d[0])}\\right)` : frac(d[1], d[0])} \\times ${paren(a[0])} + c$`, `$c = ${frac(cN, d[0])}$`),
      P(`Find the value of $${LM}$ where the line meets the $y$-axis.`, 1, ans.frac(-a[0], d[0]), `$${expr([[a[0], ""], [d[0], LM]])} = 0$, so $${LM} = ${frac(-a[0], d[0])}$.`),
    ] };
  });
  add("t3-vary-ai-constant-for-meeting", "constant-that-makes-lines-meet", "equation", 3, N, "3.11", "intersection-of-lines parametric-form", "Find a constant so that two lines meet", ({ rng }) => {
    const { p, d, e, s, t, a, b } = until(() => { const p = v3(rng, 6), d = v3(rng, 4), e = v3(rng, 4), s = rng.nonzero(-3, 4), t = rng.nonzero(-3, 4); return d[0] * e[1] !== d[1] * e[0] && { p, d, e, s, t, a: at(p, d, -s), b: at(p, e, -t) }; });
    return { params: { a, d, b: [b[0], b[1]], e }, stem: `The lines $${lineTex(a, d)}$ and $${lineTex([b[0], b[1], "k"], e, "\\mu")}$ meet at a point $\\mathrm{P}$.`, parts: [
      P(`Find the value of $${LM}$ at $\\mathrm{P}$.`, 3, ans.int(s), `Compare the first two components: $${expr([[a[0], ""], [d[0], LM]])} = ${expr([[b[0], ""], [e[0], "\\mu"]])}$ and $${expr([[a[1], ""], [d[1], LM]])} = ${expr([[b[1], ""], [e[1], "\\mu"]])}$.`, `Solve the two equations: $${LM} = ${num(s)}$ and $\\mu = ${num(t)}$.`),
      P("Find the value of $k$.", 2, ans.int(b[2]), `Third component on the first line: $${num(a[2])} + ${paren(s)} \\times ${paren(d[2])} = ${num(p[2])}$`, `$k + ${paren(t)} \\times ${paren(e[2])} = ${num(p[2])}$, so $k = ${num(b[2])}$.`),
      P("Find the $x$-coordinate of $\\mathrm{P}$.", 1, ans.int(p[0]), `$${num(a[0])} + ${paren(s)} \\times ${paren(d[0])} = ${num(p[0])}$`),
    ] };
  });
  add("t3-vary-ai-one-pipe-above-another", "gap-where-lines-cross-on-a-plan", "words", 3, N, "3.11", "intersection-of-lines parametric-form", "Find the vertical gap where two pipes cross on a plan", ({ rng }) => {
    const { a, d, b, e, s, t, z1, z2 } = until(() => { const x = [rng.int(2, 15), rng.int(2, 15)], d = [rng.nonzero(-4, 4), rng.nonzero(-4, 4), rng.int(0, 2)], e = [rng.nonzero(-4, 4), rng.nonzero(-4, 4), rng.int(0, 2)], s = rng.int(1, 4), t = rng.int(1, 4), z1 = rng.int(8, 20), z2 = rng.int(8, 20); return d[0] * e[1] !== d[1] * e[0] && z1 !== z2 && { a: at([...x, z1], d, -s), b: at([...x, z2], e, -t), d, e, s, t, z1, z2 }; });
    const top = z1 > z2 ? "first" : "second", low = z1 > z2 ? "second" : "first";
    return { params: { a, d, b, e }, stem: `Two straight pipes in a factory are along the lines $${lineTex(a, d, LM, "\\boldsymbol{r}_{1}")}$ and $${lineTex(b, e, "\\mu", "\\boldsymbol{r}_{2}")}$. The third component is the height in metres. On a plan drawn from above, the pipes cross at the point $\\mathrm{X}$.`, parts: [
      P(`Find the value of $${LM}$ for the point of the first pipe at $\\mathrm{X}$.`, 3, ans.int(s), "On the plan only the first two components matter.", `$${expr([[a[0], ""], [d[0], LM]])} = ${expr([[b[0], ""], [e[0], "\\mu"]])}$ and $${expr([[a[1], ""], [d[1], LM]])} = ${expr([[b[1], ""], [e[1], "\\mu"]])}$`, `$${LM} = ${s}$ and $\\mu = ${t}$`),
      P("Find the vertical distance in metres between the pipes at this point.", 2, ans.int(Math.abs(z1 - z2)), `The heights are $${a[2]} + ${s} \\times ${d[2]} = ${z1}$ and $${b[2]} + ${t} \\times ${e[2]} = ${z2}$.`, `The distance is $${Math.abs(z1 - z2)}$.`),
      P("Which statement is true?", 1, ans.choice(rng, O(top, `The pipes do not meet. The ${top} pipe is higher at this point.`), [O(low, `The pipes do not meet. The ${low} pipe is higher at this point.`, "Compare the two heights again."), O("meet", "The pipes meet at this point.", "Lines meet only when all three components agree."), O("parallel", "The pipes are parallel.", "The direction vectors are not multiples of each other.")]), "The heights are different, so the two lines have no common point."),
    ] };
  });

  // ======== 3.12 vector motion ========
  add("t3-vary-ai-compass-direction", "direction-from-velocity-signs", "words", 1, N, "3.12", "speed-direction", "Find the compass direction of a velocity", ({ rng }) => {
    const D8 = [["north", 0, 1], ["north-east", 1, 1], ["east", 1, 0], ["south-east", 1, -1], ["south", 0, -1], ["south-west", -1, -1], ["west", -1, 0], ["north-west", -1, 1]], i = rng.int(0, 7), k = rng.int(2, 15), v = [D8[i][1] * k, D8[i][2] * k], n = rng.int(2, 6), s = rng.pick(["A drone", "A ferry", "A cyclist", "A fishing boat"]);
    const w = rng.sample([(i + 4) % 8, (i + 2) % 8, (i + 6) % 8, (i + 1) % 8], 3), o = (j, y) => O(j, `To the ${D8[j][0]}`, y);
    return { params: { v, n }, stem: `${s} has velocity $${col(...v)}\\text{ m s}^{-1}$. The first component is to the east and the second component is to the north.`, parts: [
      P("In which direction does it move?", 1, ans.choice(rng, o(i), w.map((j) => o(j, "Check the sign of each component. A negative first component is to the west and a negative second component is to the south."))), v[0] && v[1] ? `The two components have the same size. It moves ${v[0] > 0 ? "east" : "west"} and ${v[1] > 0 ? "north" : "south"} at the same rate.` : "Only one component is not zero."),
      P(`Find how far ${v[0] ? (v[0] > 0 ? "east" : "west") : v[1] > 0 ? "north" : "south"} it moves in $${n}$ seconds, in metres.`, 1, ans.int(k * n), `$${k} \\times ${n} = ${k * n}$`),
    ] };
  });
  add("t3-vary-ai-speed-in-the-air", "height-and-speed", "words", 1, N, "3.12", "position-at-time speed-direction", "Find a height and a speed from a position vector", ({ rng }) => {
    const { v, m } = until(() => { const q = rng.pick([[1, 2, 2], [2, 3, 6], [1, 4, 8], [4, 4, 7], [2, 6, 9], [6, 6, 7], [2, 4, 4], [3, 6, 6]]), v = rng.shuffle(q).map((x) => x * rng.sign()); return { v, m: Math.round(len(v)) }; }), t = rng.int(3, 9), a = [rng.int(-20, 20), rng.int(-20, 20), Math.max(0, -v[2] * t) + rng.int(5, 40)], s = rng.pick(["A drone", "A bird", "A small aircraft without an engine"]), L = v[2] > 0 && s.includes("without") ? "A kite" : s;
    return { params: { a, v, t }, stem: `${L} has position vector $${RL} = ${col(...a)} + t${col(...v)}$ after $t$ seconds. The units are metres, and the third component is the height above level ground.`, parts: [
      P(`Find its height after $${t}$ seconds, in metres.`, 1, ans.int(a[2] + t * v[2]), `$${num(a[2])} + ${t} \\times ${paren(v[2])} = ${num(a[2] + t * v[2])}$`),
      P("Find its speed in metres per second.", 1, ans.int(m), `The speed is the magnitude of the velocity: $\\sqrt{${v.map((x) => `${paren(x)}^{2}`).join(" + ")}} = ${m}$`),
    ] };
  });
  add("t3-vary-ai-velocity-from-two-fixes", "velocity-components-from-positions", "table", 1, N, "3.12", "speed-direction position-at-time", "Find a constant velocity from two positions", ({ rng }) => {
    const t1 = rng.int(0, 5), n = rng.int(2, 8), a = [rng.int(-20, 20), rng.int(-20, 20)], v = until(() => { const v = [rng.nonzero(-9, 9), rng.nonzero(-9, 9)]; return v[0] !== v[1] && v; }), b = a.map((x, i) => x + n * v[i]), s = rng.pick(["A robot", "A football player", "A small boat", "A game character"]);
    return { params: { t1, t2: t1 + n, a, b }, stem: `${s} moves with constant velocity. The table shows two positions in metres.`, table: { head: ["Time in seconds", "Position"], rows: [[M(t1), M(pt(...a))], [M(t1 + n), M(pt(...b))]] }, parts: [
      P("Find the first component of the velocity in metres per second.", 1, ans.int(v[0]), `$\\dfrac{${num(b[0])} - ${paren(a[0])}}{${t1 + n} - ${t1}} = ${num(v[0])}$`),
      P("Find the second component of the velocity in metres per second.", 1, ans.int(v[1]), `$\\dfrac{${num(b[1])} - ${paren(a[1])}}{${t1 + n} - ${t1}} = ${num(v[1])}$`),
    ] };
  });
  add("t3-vary-ai-due-north-of-a-light", "time-in-line-with-a-lighthouse", "words", 2, N, "3.12", "interpret-path position-at-time relative-position", "Find when a ship is in line with a lighthouse", ({ rng }) => {
    const a = [rng.int(-20, 20), rng.int(-20, 20)], v = [rng.nonzero(-12, 12), rng.nonzero(-12, 12)], t = rng.int(1, 6), i = rng.int(0, 1), p = at(a, v, t), gap = rng.nonzero(-15, 15), l = i ? [p[0] + gap, p[1]] : [p[0], p[1] + gap];
    const dir = i ? (gap > 0 ? "west" : "east") : gap > 0 ? "south" : "north", opt = { north: O("north", "To the north of the lighthouse", "Compare the second components."), south: O("south", "To the south of the lighthouse", "Compare the second components."), east: O("east", "To the east of the lighthouse", "Compare the first components."), west: O("west", "To the west of the lighthouse", "Compare the first components.") };
    return { params: { a, v, l, i }, stem: `The position of a ship $t$ hours after midday is $${RL} = ${col(...a)} + t${col(...v)}$. A lighthouse has position vector $${col(...l)}$. The units are kilometres. The first component is to the east and the second component is to the north.`, parts: [
      P(`Find the value of $t$ when the ship is on the ${i ? "east–west" : "north–south"} line through the lighthouse.`, 2, ans.int(t), `The ${i ? "second" : "first"} components are equal: $${expr([[a[i], ""], [v[i], "t"]])} = ${num(l[i])}$`, `$t = ${t}$`),
      P("Find the distance in kilometres between the ship and the lighthouse at this time.", 1, ans.int(Math.abs(gap)), `The ship is at $${pt(...p)}$, so the distance is $${Math.abs(gap)}$.`),
      P("Where is the ship at this time?", 1, pickOne(rng, opt, dir), `The ${i ? "first" : "second"} component of the ship is $${num(p[1 - i])}$, and that of the lighthouse is $${num(l[1 - i])}$.`),
    ] };
  });
  add("t3-vary-ai-velocity-for-a-meeting", "unknown-velocity-for-a-collision", "words", 3, N, "3.12", "meet-or-collide speed-direction", "Find a velocity so that two boats meet", ({ rng }) => {
    const { a, u, b, w, t, L } = until(() => { const [x, y, L] = rng.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [4, 3, 5], [8, 6, 10], [12, 5, 13], [9, 12, 15]]), w = [x * rng.pick([1, -1]), y * rng.pick([1, -1])], u = [rng.nonzero(-9, 9), rng.nonzero(-9, 9)], t = rng.int(2, 6), a = [rng.int(-12, 12), rng.int(-12, 12)], b = a.map((z, i) => z + t * (u[i] - w[i])); return u[0] !== w[0] && u[1] !== w[1] && { a, u, b, w, t, L }; }), p = at(a, u, t);
    return { params: { a, u, b, wx: w[0] }, stem: `Boat $\\mathrm{A}$ has position vector $${col(...a)} + t${col(...u)}$ and boat $\\mathrm{B}$ has position vector $${col(...b)} + t${col(w[0], "k")}$. The units are kilometres and hours. The boats meet.`, parts: [
      P("Find the value of $t$ when they meet.", 2, ans.int(t), `First components: $${expr([[a[0], ""], [u[0], "t"]])} = ${expr([[b[0], ""], [w[0], "t"]])}$`, `$t = ${t}$`),
      P("Find the value of $k$.", 2, ans.int(w[1]), `Second components: $${num(a[1])} + ${t} \\times ${paren(u[1])} = ${num(b[1])} + ${t}k$`, `$${t}k = ${num(p[1] - b[1])}$, so $k = ${num(w[1])}$.`),
      P("Find the speed of boat $\\mathrm{B}$ in kilometres per hour.", 1, ans.int(L), `$\\sqrt{${paren(w[0])}^{2} + ${paren(w[1])}^{2}} = ${L}$`),
    ] };
  });
  add("t3-vary-ai-turning-of-a-path", "direction-of-a-variable-velocity", "words", 3, N, "3.12", "variable-velocity speed-direction", "Use derivatives to study motion on a curved path", ({ rng }) => {
    const { T, c, a, b, d, x, t2, yT } = until(() => { const T = rng.int(2, 6), c = rng.int(1, 3), a = rng.nonzero(-12, 12), b = 2 * c * T, d = rng.nonzero(-9, 9), x = rng.nonzero(-9, 9), t2 = rng.int(1, 9), yT = d - c * T * T; return t2 !== T && yT && { T, c, a, b, d, x, t2, yT }; }), vy = 2 * c * t2 - b;
    return { params: { a, b, c, d, x, t2 }, stem: `A toy car moves on a flat floor. Its position after $t$ seconds is $${RL} = ${col(expr([[a, "t"], [x, ""]]), expr([[c, "t^{2}"], [-b, "t"], [d, ""]]))}$, in centimetres.`, parts: [
      P(`Find the second component of the velocity when $t = ${t2}$.`, 2, ans.int(vy), `The velocity is the derivative of the position: $${col(a, expr([[2 * c, "t"], [-b, ""]]))}$`, `$${2 * c} \\times ${t2} - ${b} = ${num(vy)}$`),
      P("Find the time in seconds when the car moves parallel to the $x$-axis.", 2, ans.int(T), "The second component of the velocity is zero.", `$${expr([[2 * c, "t"], [-b, ""]])} = 0$, so $t = ${T}$.`),
      P("Find the distance of the car from the $x$-axis at this time, in centimetres.", 2, ans.int(Math.abs(yT)), `$y = ${c === 1 ? "" : `${c} \\times `}${T}^{2} - ${b} \\times ${T} ${signed(d)} = ${num(yT)}$`, `The distance is $${Math.abs(yT)}$.`),
    ] };
  });

  // ======== 3.13 scalar and vector products ========
  add("t3-vary-ai-which-is-perpendicular", "choose-the-perpendicular-vector", "equation", 1, N, "3.13", "perpendicular-test scalar-product", "Which vector is perpendicular to the given vector?", ({ rng }) => {
    const { v, g, w } = until(() => { const v = v3(rng, 5), g = v3(rng, 5), W = [0, 0, 0].map(() => v3(rng, 5)); return dot(v, g) === 0 && W.every((u) => dot(v, u) && Math.abs(dot(v, u)) < 14) && new Set([g, ...W].map(String)).size === 4 && { v, g, w: W }; });
    return { params: { v }, stem: `Let $\\boldsymbol{v} = ${col(...v)}$.`, parts: [P("Which vector is perpendicular to $\\boldsymbol{v}$?", 2, ans.choice(rng, O(g, M(col(...g))), w.map((u) => O(u, M(col(...u)), "The scalar product is not zero, so the vectors are not perpendicular."))), "Two vectors are perpendicular when their scalar product is zero.", `$${sumTex(v, g)} = 0$`)] };
  });
  add("t3-vary-ai-sign-of-the-product", "type-of-angle-from-the-sign", "equation", 1, N, "3.13", "scalar-product angle-between-vectors", "Find the type of angle from the sign of a scalar product", ({ rng }) => {
    const want = rng.pick([-1, 0, 1]), { a, b } = until(() => { const a = v3(rng, 6), b = v3(rng, 6); return Math.sign(dot(a, b)) === want && cross(a, b).some(Boolean) && { a, b }; }), v = dot(a, b), o = { "-1": O(-1, "It is greater than $90^\\circ$.", "A negative scalar product gives an obtuse angle."), 0: O(0, "It is equal to $90^\\circ$.", "The scalar product must be zero for this."), 1: O(1, "It is less than $90^\\circ$ but not zero.", "A positive scalar product gives an acute angle."), 9: O(9, "It is equal to $0^\\circ$.", "The vectors are not parallel.") };
    return { params: { a, b }, stem: `Let $\\boldsymbol{a} = ${col(...a)}$ and $\\boldsymbol{b} = ${col(...b)}$.`, parts: [
      P("Find $\\boldsymbol{a} \\cdot \\boldsymbol{b}$.", 1, ans.int(v), `$${sumTex(a, b)} = ${num(v)}$`),
      P("Which statement about the angle between $\\boldsymbol{a}$ and $\\boldsymbol{b}$ is true?", 1, pickOne(rng, o, String(want)), `The scalar product is ${want > 0 ? "positive, so the cosine of the angle is positive" : want < 0 ? "negative, so the cosine of the angle is negative" : "zero, so the cosine of the angle is zero"}.`),
    ] };
  });
  add("t3-vary-ai-area-from-given-product", "areas-from-a-vector-product", "equation", 1, N, "3.13", "area-from-vector-product", "Find areas from a given vector product", ({ rng }) => {
    const { d, L } = wholeLen(rng), k = 2 * rng.int(1, 5), w = d.map((x) => k * x);
    return { params: { w }, stem: `The vectors $\\boldsymbol{a}$ and $\\boldsymbol{b}$ are along two sides of a triangle, from the same corner. It is given that $\\boldsymbol{a} \\times \\boldsymbol{b} = ${col(...w)}$. Lengths are in centimetres.`, parts: [
      P("Find $|\\boldsymbol{a} \\times \\boldsymbol{b}|$.", 1, ans.int(k * L), `$\\sqrt{${w.map((x) => `${paren(x)}^{2}`).join(" + ")}} = ${k * L}$`),
      P("Find the area of the triangle in square centimetres.", 1, ans.int((k * L) / 2, { misconceptions: [{ value: k * L, text: "This is the area of the parallelogram. The triangle is half of it." }] }), `$\\dfrac{1}{2} \\times ${k * L} = ${(k * L) / 2}$`),
    ] };
  });
  add("t3-vary-ai-part-along-a-direction", "component-in-a-direction", "words", 2, C, "3.13", "scalar-product angle-between-vectors", "Find the component of a vector in a direction", ({ rng }) => {
    const { a, b, c, h, s } = until(() => { const s = rng.pick([["The wind has velocity", "metres", "An aircraft flies", 9, 1], ["The water in a river has velocity", "centimetres", "A diver moves", 60, 3], ["The air in a wide tunnel has velocity", "metres", "A drone flies", 6, 1]]), a = [rng.nonzero(-s[3], s[3]), rng.nonzero(-s[3], s[3]), rng.nonzero(-s[4], s[4])], b = [rng.nonzero(-6, 6), rng.nonzero(-6, 6), rng.nonzero(-3, 3)], c = dot(a, b) / len(b), h = Math.sqrt(dot(a, a) - c * c); return c > 0.5 && !Number.isInteger(len(b)) && h > 0.5 && !edge(c) && !edge(h) && { a, b, c, h, s }; });
    return { params: { a, b }, stem: `${s[0]} $\\boldsymbol{v} = ${col(...a)}$, in ${s[1]} per second. The third component is vertical. ${s[2]} in the direction of the vector $\\boldsymbol{d} = ${col(...b)}$.`, parts: [
      P("Find the component of $\\boldsymbol{v}$ in the direction of $\\boldsymbol{d}$.", 2, ans.sf(c), `$\\dfrac{\\boldsymbol{v} \\cdot \\boldsymbol{d}}{|\\boldsymbol{d}|} = \\dfrac{${dot(a, b)}}{\\sqrt{${dot(b, b)}}}$`, `$= ${sf(c)}$`),
      P("Find the size of the component of $\\boldsymbol{v}$ that is perpendicular to $\\boldsymbol{d}$.", 2, ans.sf(h), `$|\\boldsymbol{v}|^{2} = ${dot(a, a)}$, and the two components are at right angles.`, `$\\sqrt{${dot(a, a)} - ${sf(c, 5)}^{2}} = ${sf(h)}$`),
    ] };
  });
  add("t3-vary-ai-angle-at-a-corner", "angle-of-a-triangle-from-points", "equation", 2, C, "3.13", "angle-between-vectors scalar-product", "Find the angle at a corner from three points", ({ rng }) => {
    const { A, B, Cc, u, v, t } = until(() => { const A = v3(rng, 7), B = v3(rng, 7), Cc = v3(rng, 7), u = A.map((x, i) => x - B[i]), v = Cc.map((x, i) => x - B[i]), t = (Math.acos(dot(u, v) / (len(u) * len(v))) * 180) / PI; return cross(u, v).some(Boolean) && u.every(Boolean) && v.every(Boolean) && t > 15 && t < 165 && dot(u, v) && dot(u, u) !== dot(v, v) && !edge(t) && [Cc.map((x, i) => x - A[i])].every((w) => dot(w, w) !== dot(u, u) && dot(w, w) !== dot(v, v)) && { A, B, Cc, u, v, t }; });
    return { params: { A, B, C: Cc }, stem: `The points $\\mathrm{A}${pt(...A)}$, $\\mathrm{B}${pt(...B)}$ and $\\mathrm{C}${pt(...Cc)}$ are the corners of a triangular sail.`, parts: [
      P("Which two vectors give the angle $\\mathrm{ABC}$ when they are used in the scalar product formula?", 1, ans.choice(rng, O("BA,BC", "$\\overrightarrow{\\mathrm{BA}}$ and $\\overrightarrow{\\mathrm{BC}}$"), [O("AB,BC", "$\\overrightarrow{\\mathrm{AB}}$ and $\\overrightarrow{\\mathrm{BC}}$", "One vector goes into the corner and one goes out. They give the angle outside the triangle."), O("AB,AC", "$\\overrightarrow{\\mathrm{AB}}$ and $\\overrightarrow{\\mathrm{AC}}$", "These vectors give the angle at another corner."), O("CA,CB", "$\\overrightarrow{\\mathrm{CA}}$ and $\\overrightarrow{\\mathrm{CB}}$", "These vectors give the angle at another corner.")]), "Both vectors must start at the corner $\\mathrm{B}$."),
      P("Find the angle $\\mathrm{ABC}$ in degrees.", 3, ans.sf(t), `$\\overrightarrow{\\mathrm{BA}} = ${col(...u)}$ and $\\overrightarrow{\\mathrm{BC}} = ${col(...v)}$`, `$\\cos \\theta = \\dfrac{${num(dot(u, v))}}{\\sqrt{${dot(u, u)}}\\sqrt{${dot(v, v)}}}$`, `$\\theta = ${sf(t)}^\\circ$`),
    ] };
  });
  add("t3-vary-ai-lost-component", "missing-component-of-a-vector-product", "equation", 2, N, "3.13", "vector-product perpendicular-test", "Find a missing component of a vector product", ({ rng }) => {
    const { a, w } = until(() => { const a = v3(rng, 5), w = cross(a, v3(rng, 5)); return w.every(Boolean) && { a, w }; }), i = rng.int(0, 2), sh = w.map((x, j) => (j === i ? "k" : x)), m = rng.int(2, 4);
    return { params: { a, i, w: sh.map((x) => (x === "k" ? 0 : x)), m }, stem: `Let $\\boldsymbol{a} = ${col(...a)}$. For a second vector $\\boldsymbol{b}$, the vector product is $\\boldsymbol{a} \\times \\boldsymbol{b} = ${col(...sh)}$.`, parts: [
      P("Write down the value of $\\boldsymbol{a} \\cdot (\\boldsymbol{a} \\times \\boldsymbol{b})$.", 1, ans.int(0), "The vector product is perpendicular to $\\boldsymbol{a}$, so this scalar product is zero."),
      P("Hence find the value of $k$.", 2, ans.int(w[i]), `$${a.map((x, j) => `${paren(x)} \\times ${j === i ? "k" : paren(w[j])}`).join(" + ")} = 0$`, `$k = ${num(w[i])}$`),
      P(`Find the ${["first", "second", "third"][i]} component of $\\boldsymbol{b} \\times ${m}\\boldsymbol{a}$.`, 1, ans.int(-m * w[i]), "Changing the order changes the sign of the vector product.", `$-${m} \\times ${paren(w[i])} = ${num(-m * w[i])}$`),
    ] };
  });
  add("t3-vary-ai-height-from-area", "height-of-a-triangle-from-a-vector-product", "equation", 3, N, "3.13", "vector-product area-from-vector-product", "Use a vector product to find the height of a triangle", ({ rng }) => {
    const { a, b, w, L, W } = until(() => { const { d, L } = wholeLen(rng), b = v3(rng, 5), w = cross(d, b), W = len(w); return Number.isInteger(W) && W > 0 && W % L === 0 && { a: d, b, w, L, W }; }), A = v3(rng, 6), B = at(A, a, 1), Cc = at(A, b, 1);
    return { params: { A, B, C: Cc }, stem: `The points $\\mathrm{A}${pt(...A)}$, $\\mathrm{B}${pt(...B)}$ and $\\mathrm{C}${pt(...Cc)}$ are the corners of a triangle.`, parts: [
      P("Find the first component of $\\overrightarrow{\\mathrm{AB}} \\times \\overrightarrow{\\mathrm{AC}}$.", 2, ans.int(w[0]), `$\\overrightarrow{\\mathrm{AB}} = ${col(...a)}$ and $\\overrightarrow{\\mathrm{AC}} = ${col(...b)}$`, `$${paren(a[1])} \\times ${paren(b[2])} - ${paren(a[2])} \\times ${paren(b[1])} = ${num(w[0])}$`),
      P("Find the area of the triangle.", 3, ans.frac(W, 2), `The vector product is $${col(...w)}$.`, `Its magnitude is $\\sqrt{${dot(w, w)}} = ${W}$.`, `The area is $\\dfrac{1}{2} \\times ${W} = ${frac(W, 2)}$.`),
      P("Find the shortest distance from $\\mathrm{C}$ to the line through $\\mathrm{A}$ and $\\mathrm{B}$.", 2, ans.int(W / L), `$|\\overrightarrow{\\mathrm{AB}}| = ${L}$, and the area is $\\dfrac{1}{2} \\times ${L} \\times h$.`, `$h = \\dfrac{${W}}{${L}} = ${W / L}$`),
    ] };
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
