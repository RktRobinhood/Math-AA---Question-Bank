/* More kinds of question for the AI SL statements 3.4 to 3.6: sectors in degrees, perpendicular bisectors, Voronoi diagrams.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-d-2.mjs, same ids. */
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
    E.registerAll({ home: "ai-sl", format: "value", calculator: () => calc }, [Object.assign({ type, unknown, representation, levels: [level], syllabus: [code], skills: skills.split(" ").map((s) => `AI-SL${code}.${s}`), title, build }, extra)]);
  const A = "\\mathrm{A}", B = "\\mathrm{B}", AB = "[\\mathrm{AB}]", pt = (x, y) => `\\left(${num(x)},\\, ${num(y)}\\right)`, pi = (k) => piFrac(k.n === undefined ? k : k.n, k.d || 1);

  // ======== 3.4 arcs and sectors in degrees ========
  add("t3-vary-ai-clock-hand", "angle-and-distance-of-the-tip", "words", 1, C, "3.4", "angle-of-turn arc-length", "How far does the tip of a clock hand move?", ({ rng }) => {
    const { m, r, v } = until(() => { const m = rng.int(4, 55), r = rng.int(6, 60), v = (Math.PI * r * m) / 30; return m % 30 && !edge(v) && { m, r, v }; });
    return { params: { m, r }, stem: `The minute hand of a clock is $${r}$ cm long. It turns once in $60$ minutes.`, parts: [
      P(`Find the angle, in degrees, that the hand turns through in $${m}$ minutes.`, 1, ans.int(6 * m), `$\\dfrac{${m}}{60} \\times 360^\\circ = ${6 * m}^\\circ$`),
      P(`Find the distance that the tip of the hand moves in these $${m}$ minutes, in centimetres.`, 1, ans.sf(v), `$\\dfrac{${6 * m}}{360} \\times 2\\pi \\times ${r} = ${sf(v)}$`),
    ] };
  });
  add("t3-vary-ai-turning-rate", "time-from-a-rate-of-turning", "words", 1, N, "3.4", "angle-of-turn", "Use a rate of turning in degrees", ({ rng }) => {
    const { w, t, a } = until(() => { const w = rng.pick([1.5, 2, 2.5, 3, 4, 5, 6, 8, 9, 10, 12]), t = rng.int(5, 60), a = w * t; return a >= 30 && a < 360 && Number.isInteger(a) && Number.isInteger(360 / w) && t !== 360 / w && { w, t, a }; });
    const s = rng.pick(["A security camera", "The lamp of a lighthouse", "A big wheel", "A display stand in a shop"]);
    return { params: { w, a }, stem: `${s} turns at a steady rate of $${num(w)}^\\circ$ each second.`, parts: [
      P("Find the time for one full turn, in seconds.", 1, ans.int(360 / w), `$360 \\div ${num(w)} = ${num(360 / w)}$`),
      P(`Find the time taken to turn through $${a}^\\circ$, in seconds.`, 1, ans.int(t), `$${a} \\div ${num(w)} = ${t}$`),
    ] };
  });
  add("t3-vary-ai-sector-expression", "choose-the-measure", "words", 1, N, "3.4", "arc-length sector-area", "Choose the right expression for a job on a sector", ({ rng }) => {
    const t = rng.pick([30, 36, 40, 45, 60, 72, 90, 120, 135, 150]), r = rng.int(4, 25), k = rng.pick(["arc", "per", "area"]), f = frac(t, 360), len = "This is a length, not an area.";
    const o = { arc: O("arc", M(`${f} \\times 2\\pi \\times ${r}`), k === "area" ? len : "This is the length of the curved edge only."), per: O("per", M(`${f} \\times 2\\pi \\times ${r} + 2 \\times ${r}`), k === "area" ? len : "This also counts the two straight sides."), area: O("area", M(`${f} \\times \\pi \\times ${r}^{2}`), "This is an area, not a length."), other: k === "area" ? O("other", M(`${f} \\times \\pi \\times (2 \\times ${r})^{2}`), "This uses the diameter in place of the radius.") : O("other", M(`${f} \\times 2\\pi \\times ${r} + ${r}`), "This counts one straight side.") };
    const s = { arc: "Gold tape is stuck along the curved edge only. Which expression gives the length of the tape, in centimetres?", per: "Gold tape is stuck along the whole edge of the card. Which expression gives the length of the tape, in centimetres?", area: "One side of the card is painted. Which expression gives the area painted, in square centimetres?" }[k];
    return { params: { t, r, k }, stem: `A piece of card is a sector of a circle with radius $${r}$ cm and angle $${t}^\\circ$.`, parts: [P(s, 1, pickOne(rng, o, k), `The sector is $${f}$ of a full circle.`, { arc: `The curved edge is $${f}$ of the circumference $2\\pi \\times ${r}$.`, per: `The curved edge is $${f}$ of the circumference. Add two radii for the straight sides.`, area: `The area is $${f}$ of the area of the circle, $\\pi \\times ${r}^{2}$.` }[k])] };
  });
  add("t3-vary-ai-compare-slices", "which-sector-is-larger", "words", 1, N, "3.4", "sector-area", "Which slice is larger?", ({ rng }) => {
    const want = rng.pick(["A", "B", "same"]), { r, t, s, u } = until(() => { const r = 2 * rng.int(4, 9), s = 2 * rng.int(r / 2 + 1, 16), t = 5 * rng.int(6, 24), u = want === "same" ? (t * r * r) / (s * s) : 5 * rng.int(3, 17), a = r * r * t, b = s * s * u; return Number.isInteger(u) && u < t && u >= 10 && (want === "same" ? a === b : want === "A" ? a > b : a < b) && { r, t, s, u }; });
    const set = { A: O("A", `Slice $${A}$ has the larger area`, "A wider angle does not always mean a larger area."), B: O("B", `Slice $${B}$ has the larger area`, "A longer radius does not always mean a larger area."), same: O("same", "They have the same area", "Compare the squares of the radii as well as the angles.") };
    return { params: { r, t, s, u }, stem: `Two pizza slices are sectors of circles. Slice $${A}$ has radius $${r}$ cm and angle $${t}^\\circ$. Slice $${B}$ has radius $${s}$ cm and angle $${num(u)}^\\circ$.`, parts: [
      P("Which statement is true?", 2, pickOne(rng, set, want), "The area is $\\dfrac{\\theta}{360} \\times \\pi r^{2}$, so it is enough to compare $\\theta r^{2}$.", `$${A}$: $${t} \\times ${r}^{2} = ${num(r * r * t)}$`, `$${B}$: $${num(u)} \\times ${s}^{2} = ${num(s * s * u)}$`),
    ] };
  });
  add("t3-vary-ai-what-is-left", "area-and-edge-after-a-cut", "words", 2, C, "3.4", "composite-region sector-area arc-length", "The part of a circle that is left after a slice is taken", ({ rng }) => {
    const { r, t, a, p } = until(() => { const r = rng.int(5, 30), t = rng.int(25, 140), f = (360 - t) / 360, a = f * Math.PI * r * r, p = f * 2 * Math.PI * r + 2 * r; return !edge(a) && !edge(p) && { r, t, a, p }; });
    const s = rng.pick(["cake", "cheese", "pie", "pizza"]);
    return { params: { r, t }, stem: `The top of a round ${s} is a circle of radius $${r}$ cm. Two straight cuts are made from the centre to the edge, with an angle of $${t}^\\circ$ between them. This slice is taken away.`, parts: [
      P(`Find the area of the top of the ${s} that is left, in square centimetres.`, 2, ans.sf(a), `The angle that is left is $360^\\circ - ${t}^\\circ = ${360 - t}^\\circ$.`, `$\\dfrac{${360 - t}}{360} \\times \\pi \\times ${r}^{2} = ${sf(a)}$`),
      P("Find the perimeter of the shape that is left, in centimetres.", 2, ans.sf(p), `The curved edge is $\\dfrac{${360 - t}}{360} \\times 2\\pi \\times ${r} = ${sf(p - 2 * r)}$.`, `Add the two straight edges: $${sf(p - 2 * r)} + 2 \\times ${r} = ${sf(p)}$`),
    ] };
  });
  add("t3-vary-ai-sector-for-cone", "angle-that-makes-a-cone", "words", 2, C, "3.4", "sector-cone arc-length", "Find the sector that folds into a given cone", ({ rng }) => {
    const { r, l, t, c } = until(() => { const r = rng.int(3, 14), l = rng.int(r + 2, 32), t = (360 * r) / l, c = 2 * Math.PI * r; return t < 330 && !edge(t) && !edge(c) && { r, l, t, c }; });
    return { params: { r, l }, stem: `${rng.pick(["A party hat", "A paper cup", "A lampshade", "A paper funnel"])} is a cone with an open base. The radius of the base is $${r}$ cm and the slant height is $${l}$ cm. It is made by folding a sector of a circle so that its two straight edges meet exactly.`, parts: [
      P("Find the length of the arc of the sector, in centimetres.", 1, ans.sf(c), `The arc becomes the edge of the base: $2\\pi \\times ${r} = ${sf(c)}$`),
      P("Find the angle of the sector, in degrees.", 3, ans.sf(t), `The radius of the sector is the slant height, $${l}$ cm.`, `$\\dfrac{\\theta}{360} \\times 2\\pi \\times ${l} = 2\\pi \\times ${r}$`, `$\\theta = \\dfrac{${r}}{${l}} \\times 360 = ${sf(t)}$`),
    ] };
  });
  add("t3-vary-ai-radius-from-area", "radius-then-fence", "words", 2, C, "3.4", "sector-area arc-length", "Find the radius from the area of a sector, then its perimeter", ({ rng }) => {
    const { S, t, r, p } = until(() => { const S = 5 * rng.int(8, 160), t = rng.int(35, 160), r = Math.sqrt((360 * S) / (Math.PI * t)), p = 2 * r + (2 * S) / r; return !edge(r) && !edge(p) && { S, t, r, p }; });
    const [a, b] = rng.pick([["A flower bed", "a low fence"], ["A paved patio", "a line of bricks"], ["A part of a stage", "a strip of lights"]]);
    return { params: { S, t }, stem: `${a} is a sector of a circle with angle $${t}^\\circ$. Its area is $${S}\\text{ m}^{2}$.`, parts: [
      P("Find the radius of the sector, in metres.", 2, ans.sf(r), `$\\dfrac{${t}}{360} \\times \\pi r^{2} = ${S}$`, `$r = \\sqrt{\\dfrac{360 \\times ${S}}{${t}\\pi}} = ${sf(r)}$`),
      P(`Find the length of ${b} that goes all the way around it, in metres.`, 2, ans.sf(p), `The arc is $\\dfrac{${t}}{360} \\times 2\\pi \\times ${sf(r, 5)} = ${sf(p - 2 * r, 4)}$.`, `Add two radii: $${sf(p - 2 * r, 4)} + 2 \\times ${sf(r, 5)} = ${sf(p)}$`),
    ] };
  });
  add("t3-vary-ai-ring-sector", "angle-and-edge-of-a-ring-piece", "words", 3, N, "3.4", "composite-region sector-area arc-length", "Find the angle of a curved path from its exact area", ({ rng }) => {
    const { r, R, t, a, l } = until(() => { const r = rng.int(3, 14), R = r + rng.int(1, 6), t = rng.pick([30, 40, 45, 60, 72, 80, 90, 100, 120, 135, 140, 150]), a = (t * (R * R - r * r)) / 360, l = (t * 2 * (R + r)) / 360; return Number.isInteger(a) && Number.isInteger(180 * l / 60) && a > 1 && { r, R, t, a, l }; });
    return { params: { r, R, a }, stem: `A path lies between two arcs with the same centre. The arcs have radii $${r}$ m and $${R}$ m, and they turn through the same angle, $\\theta^\\circ$. The ends of the path are straight lines along the radii. The area of the path is $${pi(a)}\\text{ m}^{2}$.`, parts: [
      P("Find the value of $\\theta$.", 3, ans.int(t), `$\\dfrac{\\theta}{360} \\times \\pi\\left(${R}^{2} - ${r}^{2}\\right) = ${pi(a)}$`, `$\\dfrac{\\theta}{360} \\times ${R * R - r * r} = ${a}$`, `$\\theta = \\dfrac{360 \\times ${a}}{${R * R - r * r}} = ${t}$`),
      P("Find the exact perimeter of the path, in metres.", 3, ans.exact(l * Math.PI + 2 * (R - r), `${piFrac(t * (R + r), 180)} + ${2 * (R - r)}`), `The two arcs have total length $\\dfrac{${t}}{360} \\times 2\\pi(${R} + ${r}) = ${piFrac(t * (R + r), 180)}$.`, `Each straight end has length $${R} - ${r} = ${R - r}$.`, `Perimeter: $${piFrac(t * (R + r), 180)} + ${2 * (R - r)}$`),
    ] };
  });
  add("t3-vary-ai-right-angle-segment", "exact-segment-and-share", "words", 3, N, "3.4", "composite-region sector-area", "Exact area of the piece cut off by a chord", ({ rng }) => {
    const [s, lo, hi, w] = rng.pick([["A circular table top", 15, 40, "centimetres"], ["A circular window", 10, 30, "centimetres"], ["A circular badge", 1, 5, "centimetres"], ["A circular pond", 1, 12, "metres"], ["A circular lawn", 3, 15, "metres"]]), r = 2 * rng.int(lo, hi), h = (r * r) / 2, u = ["", w];
    return { params: { r }, stem: `${s} has centre $\\mathrm{O}$ and radius $${r}$ ${u[1]}. The points $${A}$ and $${B}$ are on its edge, and the angle $\\mathrm{A\\hat{O}B}$ is $90^\\circ$. The straight line $${AB}$ divides the circle into two parts.`, parts: [
      P(`Find the exact area of the smaller part, in square ${u[1]}.`, 3, ans.exact((Math.PI * r * r) / 4 - h, `${pi(r * r / 4)} - ${num(h)}`), `The sector is a quarter of the circle: $\\dfrac{1}{4} \\times \\pi \\times ${r}^{2} = ${pi(r * r / 4)}$`, `The triangle has a right angle at $\\mathrm{O}$: $\\dfrac{1}{2} \\times ${r} \\times ${r} = ${h}$`, `Smaller part: $${pi(r * r / 4)} - ${num(h)}$`),
      P(`Find the exact area of the larger part, in square ${u[1]}.`, 2, ans.exact((3 * Math.PI * r * r) / 4 + h, `${pi((3 * r * r) / 4)} + ${num(h)}`), `The whole circle has area $${pi(r * r)}$.`, `$${pi(r * r)} - \\left(${pi(r * r / 4)} - ${num(h)}\\right) = ${pi((3 * r * r) / 4)} + ${num(h)}$`),
    ] };
  });
  add("t3-vary-ai-rolling-wheel", "turns-angle-and-height", "words", 3, N, "3.4", "angle-of-turn arc-length", "Follow a mark on a wheel that rolls along the ground", ({ rng }) => {
    const r = 6 * rng.int(4, 11), t = rng.pick([60, 90, 120, 180, 240, 270, 300]), n = rng.int(3, 12), k = 2 * r * n + (2 * r * t) / 360, c = { 60: 0.5, 90: 0, 120: -0.5, 180: -1, 240: -0.5, 270: 0, 300: 0.5 }[t], h = r - r * c;
    return { params: { r, k }, stem: `A wheel of radius $${r}$ cm rolls along flat ground without slipping. A mark on its edge starts at the point that touches the ground. The wheel rolls a distance of $${pi(k)}$ cm.`, parts: [
      P("Find the number of complete turns that the wheel makes.", 2, ans.int(n), `One turn moves the wheel $2\\pi \\times ${r} = ${pi(2 * r)}$ cm.`, `$${k} = ${n} \\times ${2 * r} + ${k - 2 * r * n}$, so there are $${n}$ complete turns.`),
      P("After these complete turns, the wheel turns through one more angle. Find this angle, in degrees.", 2, ans.int(t), `The distance left is $${pi(k - 2 * r * n)}$ cm.`, `$\\dfrac{${k - 2 * r * n}}{${2 * r}} \\times 360^\\circ = ${t}^\\circ$`),
      P("Find the height of the mark above the ground when the wheel stops, in centimetres.", 2, ans.int(h), `The centre is $${r}$ cm above the ground.`, t === 180 ? `After half a turn the mark is at the top: $2 \\times ${r} = ${h}$` : `The height is $${r} - ${r}\\cos ${t}^\\circ = ${r} - ${paren(r * c)} = ${h}$.`),
    ] };
  });

  // ======== 3.5 perpendicular bisectors ========
  // A(x, y) and B(X, W) with an integer midpoint and an integer gradient n for the perpendicular bisector
  const times = (n, x) => (n === 1 ? num(x) : n === -1 ? num(-x) : `${num(n)}${br(x)}`);
  const pair = (rng, big) => until(() => { const n = rng.nonzero(-3, 3), k = 2 * rng.nonzero(-3, 3), x = rng.int(-6, 6), y = rng.int(-6, 6), X = x - n * k, W = y + k; return Math.max(Math.abs(X), Math.abs(W)) <= (big || 9) && { x, y, X, W, n, mx: (x + X) / 2, my: (y + W) / 2 }; });
  const two = (p) => `$${A}${pt(p.x, p.y)}$ and $${B}${pt(p.X, p.W)}$`;
  add("t3-vary-ai-test-bisector", "why-is-it-not-the-bisector", "equation", 1, N, "3.5", "bisector-equation bisector-gradient", "Test whether a line is the perpendicular bisector", ({ rng }) => {
    const k = rng.pick(["yes", "mid", "perp", "none"]), { p, m, c } = until(() => { const p = pair(rng), m = k === "yes" || k === "perp" ? p.n : rng.pick([-p.n, p.n + 1, p.n - 1]), c = p.my - m * p.mx + (k === "yes" || k === "mid" ? 0 : rng.nonzero(-3, 3)); return m && { p, m, c }; }), W = "Check the gradient, and check whether the line passes through the midpoint.";
    const set = { yes: O("yes", "It is the perpendicular bisector", W), mid: O("mid", "It passes through the midpoint but is not perpendicular", W), perp: O("perp", "It is perpendicular but does not pass through the midpoint", W), none: O("none", "It is not perpendicular and does not pass through the midpoint", W) };
    return { params: { a: [p.x, p.y], b: [p.X, p.W], m, c }, stem: `The points are ${two(p)}. A student says that the line $y = ${lin(m, c)}$ is the perpendicular bisector of $${AB}$.`, parts: [
      P("Which statement about this line is true?", 2, pickOne(rng, set, k), `The gradient of $${AB}$ is $${frac(p.W - p.y, p.X - p.x)}$, so the perpendicular gradient is $${num(p.n)}$. The line has gradient $${num(m)}$.`, `The midpoint is $${pt(p.mx, p.my)}$. At $x = ${num(p.mx)}$ the line has $y = ${num(m * p.mx + c)}$.`),
    ] };
  });
  add("t3-vary-ai-point-on-bisector", "point-equidistant-from-two", "equation", 1, N, "3.5", "bisector-equation", "Which point is on the perpendicular bisector?", ({ rng }) => {
    const { p, o } = until(() => { const p = pair(rng, 8), s = rng.sign(), t = rng.int(1, 2) * s, g = [p.mx + t, p.my + p.n * t], o = [g, [p.x + s, p.y + p.n * s], [p.X + s, p.W + p.n * s], [g[0] + rng.sign(), g[1]]], d = ([x, y]) => (x - p.x) ** 2 + (y - p.y) ** 2 - (x - p.X) ** 2 - (y - p.W) ** 2; return o.slice(1).every((v) => d(v) !== 0) && new Set(o.map(String)).size === 4 && { p, o }; });
    const why = ["", `This is on a line perpendicular to $${AB}$, but the line passes through $${A}$.`, `This is on a line perpendicular to $${AB}$, but the line passes through $${B}$.`, "This point is not the same distance from both ends."], g = o[0], sq = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
    return { params: { a: [p.x, p.y], b: [p.X, p.W] }, stem: `The points are ${two(p)}.`, parts: [
      P(`Which point lies on the perpendicular bisector of $${AB}$?`, 2, ans.choice(rng, O(g, M(pt(...g))), o.slice(1).map((v, i) => O(v, M(pt(...v)), why[i + 1]))), `Every point on the perpendicular bisector is the same distance from $${A}$ and $${B}$.`, `For $${pt(...g)}$, the squared distance to $${A}$ is $${sq(g, [p.x, p.y])}$ and the squared distance to $${B}$ is $${sq(g, [p.X, p.W])}$.`),
    ] };
  });
  add("t3-vary-ai-mirror-site", "other-end-from-the-bisector", "equation", 1, N, "3.5", "by-inspection", "Find the other point from a vertical or horizontal bisector", ({ rng }) => {
    const v = rng.bool(), { x, y, k } = until(() => { const x = rng.nonzero(-9, 9), y = rng.nonzero(-9, 9), k = rng.nonzero(-6, 6); return k !== (v ? x : y) && { x, y, k }; }), X = v ? 2 * k - x : x, W = v ? y : 2 * k - y;
    return { params: { x, y, k, v }, stem: `The line $${v ? "x" : "y"} = ${num(k)}$ is the perpendicular bisector of $${AB}$. The point $${A}$ is $${pt(x, y)}$.`, parts: [
      P(`Write down the $x$-coordinate of $${B}$.`, 1, ans.int(X), v ? `The point $${A}$ is $${Math.abs(k - x)}$ from the line, so $${B}$ is $${Math.abs(k - x)}$ from it on the other side: $x = ${num(X)}$` : "The bisector is horizontal, so the two points have the same $x$-coordinate."),
      P(`Write down the $y$-coordinate of $${B}$.`, 1, ans.int(W), v ? "The bisector is vertical, so the two points have the same $y$-coordinate." : `The point $${A}$ is $${Math.abs(k - y)}$ from the line, so $${B}$ is $${Math.abs(k - y)}$ from it on the other side: $y = ${num(W)}$`),
    ] };
  });
  add("t3-vary-ai-other-end", "end-point-from-bisector", "equation", 2, N, "3.5", "bisector-equation", "Find the other end of a segment from its perpendicular bisector", ({ rng }) => {
    const p = pair(rng), c = p.my - p.n * p.mx;
    return { params: { a: [p.x, p.y], m: p.n, c, mx: p.mx }, stem: `The perpendicular bisector of $${AB}$ has equation $y = ${lin(p.n, c)}$. The point $${A}$ is $${pt(p.x, p.y)}$. The midpoint of $${AB}$ has $x$-coordinate $${num(p.mx)}$.`, parts: [
      P("Find the $y$-coordinate of the midpoint.", 1, ans.int(p.my), "The midpoint is on the perpendicular bisector.", `$y = ${times(p.n, p.mx)} ${signed(c)} = ${num(p.my)}$`),
      P(`Find the $x$-coordinate of $${B}$.`, 1, ans.int(p.X), `$\\dfrac{${num(p.x)} + x}{2} = ${num(p.mx)}$, so $x = ${num(p.X)}$.`),
      P(`Find the $y$-coordinate of $${B}$.`, 1, ans.int(p.W), `$\\dfrac{${num(p.y)} + y}{2} = ${num(p.my)}$, so $y = ${num(p.W)}$.`),
    ] };
  });
  add("t3-vary-ai-missing-coordinate", "coordinate-from-bisector-gradient", "equation", 2, N, "3.5", "bisector-gradient bisector-equation", "Use the gradient of a perpendicular bisector to find a coordinate", ({ rng }) => {
    const { p, u, v } = until(() => { const [u, v] = rng.pick([[1, 2], [-1, 2], [2, 1], [-2, 1], [3, 2], [-3, 2], [2, 3], [-2, 3], [1, 3], [-1, 3], [-1, 4], [1, 4]]), k = 2 * rng.nonzero(-2, 2), x = rng.int(-5, 5), y = rng.int(-6, 6), p = { x, y, X: x - u * k, W: y + v * k }; return Math.max(Math.abs(p.X), Math.abs(p.W)) < 13 && { p, u, v }; });
    return { params: { x: p.x, y: p.y, X: p.X, m: [u, v] }, stem: `The points are $${A}${pt(p.x, p.y)}$ and $${B}\\left(${num(p.X)},\\, k\\right)$. The perpendicular bisector of $${AB}$ has gradient $${frac(u, v)}$.`, parts: [
      P(`Find the gradient of $${AB}$.`, 1, ans.frac(-v, u), `The two gradients multiply to $-1$, so the gradient of $${AB}$ is $${frac(-v, u)}$.`),
      P("Find the value of $k$.", 2, ans.int(p.W), `The change in $x$ from $${A}$ to $${B}$ is $${num(p.X)} - ${paren(p.x)} = ${num(p.X - p.x)}$.`, `The change in $y$ is $${frac(-v, u)} \\times ${paren(p.X - p.x)} = ${num(p.W - p.y)}$, so $k = ${num(p.y)} ${signed(p.W - p.y)} = ${num(p.W)}$.`),
      P(`Find the $y$-coordinate of the point where the bisector crosses $${AB}$.`, 1, ans.int((p.y + p.W) / 2), `It crosses at the midpoint: $\\dfrac{${num(p.y)} + ${paren(p.W)}}{2} = ${num((p.y + p.W) / 2)}$`),
    ] };
  });
  add("t3-vary-ai-stop-on-road", "equal-distance-point-on-a-road", "words", 2, N, "3.5", "bisector-equation bisector-gradient", "Place a stop on a road the same distance from two villages", ({ rng }) => {
    const { p, x } = until(() => { const p = pair(rng, 12), x = p.mx - p.my / p.n; return p.y > 0 && p.W > 0 && p.x >= 0 && p.X >= 0 && p.mx && x >= 0 && x < 30 && Number.isInteger(2 * x) && { p, x }; });
    const [w, z] = rng.pick([["villages", "bus stop"], ["farms", "gate"], ["campsites", "water tap"], ["schools", "crossing"]]);
    return { params: { a: [p.x, p.y], b: [p.X, p.W] }, stem: `On a map, a straight road lies along the $x$-axis. Two ${w} are at ${two(p)}. A ${z} on the road must be the same distance from both ${w}.`, parts: [
      P(`Find the gradient of the perpendicular bisector of $${AB}$.`, 2, ans.int(p.n), `The gradient of $${AB}$ is $\\dfrac{${p.W} - ${p.y}}{${p.X} - ${p.x}} = ${frac(p.W - p.y, p.X - p.x)}$.`, `The perpendicular gradient is $${num(p.n)}$.`),
      P(`Find the $x$-coordinate of the ${z}.`, 2, ans.dec(x), `The bisector passes through the midpoint $${pt(p.mx, p.my)}$: $y - ${num(p.my)} = ${coef(p.n, `(x - ${num(p.mx)})`)}$`, `On the road $y = 0$, so $x = ${num(x)}$.`),
    ] };
  });
  add("t3-vary-ai-general-form", "constants-in-general-form", "equation", 2, N, "3.5", "bisector-equation", "Complete the equation of a perpendicular bisector", ({ rng }) => {
    const { x, y, X, W, a, b, g, d } = until(() => { const x = rng.int(-7, 7), y = rng.int(-7, 7), X = rng.int(-7, 9), W = rng.int(-7, 9), dx = X - x, dy = W - y; if (dx <= 0 || !dy || (dx + dy) % 2 && (dx % 2 || dy % 2)) return null; if ((x + X) % 2 || (y + W) % 2) return null; const g = fmt.gcd(dx, dy), a = dx / g, b = dy / g; return a > 1 && Math.abs(b) > 1 && { x, y, X, W, a, b, g, d: (a * (x + X)) / 2 + (b * (y + W)) / 2 }; });
    return { params: { a: [x, y], b: [X, W], p: a }, stem: `The points are $${A}${pt(x, y)}$ and $${B}${pt(X, W)}$. The perpendicular bisector of $${AB}$ has equation $${a}x + qy = r$.`, parts: [
      P("Find the value of $q$.", 2, ans.int(b), `The gradient of $${AB}$ is $${frac(W - y, X - x)}$, so the perpendicular gradient is $${frac(-(X - x), W - y)}$.`, `The line $${a}x + qy = r$ has gradient $-\\dfrac{${a}}{q}$, so $q = ${num(b)}$.`),
      P("Find the value of $r$.", 2, ans.int(d), `The midpoint is $${pt((x + X) / 2, (y + W) / 2)}$.`, `$r = ${a}${br((x + X) / 2)} ${b < 0 ? "-" : "+"} ${Math.abs(b)}${br((y + W) / 2)} = ${num(d)}$`),
    ] };
  });
  add("t3-vary-ai-square-from-diagonal", "other-corners-of-a-square", "equation", 3, N, "3.5", "bisector-equation bisector-gradient", "Use a perpendicular bisector to find the other corners of a square", ({ rng }) => {
    const { p, u, v, m } = until(() => { const u = rng.nonzero(-4, 4), v = rng.nonzero(-4, 4), mx = rng.int(-4, 5), my = rng.int(-4, 5); return Math.abs(u) !== Math.abs(v) && fmt.gcd(u, v) === 1 && { u, v, m: [mx, my], p: { x: mx - u, y: my - v, X: mx + u, W: my + v } }; });
    const c = [m[0] - v, m[1] + u], d = [m[0] + v, m[1] - u], hi = c[0] > d[0] ? c : d;
    return { params: { a: [p.x, p.y], c: [p.X, p.W] }, stem: `The points $${A}${pt(p.x, p.y)}$ and $\\mathrm{C}${pt(p.X, p.W)}$ are opposite corners of a square $\\mathrm{ABCD}$. The corners $${B}$ and $\\mathrm{D}$ lie on the perpendicular bisector of $[\\mathrm{AC}]$, and $${B}$ has the larger $x$-coordinate.`, parts: [
      P("Find the gradient of $[\\mathrm{BD}]$.", 2, ans.frac(-u, v), `The gradient of $[\\mathrm{AC}]$ is $${frac(v, u)}$.`, `The diagonals are perpendicular, so the gradient of $[\\mathrm{BD}]$ is $${frac(-u, v)}$.`),
      P(`Find the $x$-coordinate of $${B}$.`, 3, ans.int(hi[0]), `The midpoint of both diagonals is $${pt(...m)}$.`, `From the midpoint to $\\mathrm{C}$ is $${num(u)}$ in $x$ and $${num(v)}$ in $y$. The other diagonal has the same length and is perpendicular, so from the midpoint to $${B}$ is $${num(hi[0] - m[0])}$ in $x$ and $${num(hi[1] - m[1])}$ in $y$.`, `$x = ${num(m[0])} ${signed(hi[0] - m[0])} = ${num(hi[0])}$`),
      P(`Write down the $y$-coordinate of $${B}$.`, 1, ans.int(hi[1]), `$y = ${num(m[1])} ${signed(hi[1] - m[1])} = ${num(hi[1])}$`),
    ] };
  });
  add("t3-vary-ai-isosceles-apex", "apex-and-area-of-a-triangle", "equation", 3, N, "3.5", "bisector-equation bisector-gradient", "Find the third corner and the area of an isosceles triangle", ({ rng }) => {
    const { p, c } = until(() => { const p = pair(rng), c = p.my - p.n * p.mx; return p.mx && p.my && Math.abs(c) < 20 && { p, c }; }), S = Math.abs((p.X - p.x) * (c - p.y) - (0 - p.x) * (p.W - p.y)) / 2, l2 = (p.X - p.x) ** 2 + (p.W - p.y) ** 2, h2 = p.mx ** 2 + (p.my - c) ** 2;
    return { params: { a: [p.x, p.y], b: [p.X, p.W] }, stem: `The points are ${two(p)}. The point $\\mathrm{C}$ is on the $y$-axis and $\\mathrm{AC} = \\mathrm{BC}$.`, parts: [
      P(`Find the gradient of the perpendicular bisector of $${AB}$.`, 2, ans.int(p.n), `The gradient of $${AB}$ is $${frac(p.W - p.y, p.X - p.x)}$.`, `The perpendicular gradient is $${num(p.n)}$.`),
      P("Find the $y$-coordinate of $\\mathrm{C}$.", 2, ans.int(c), `$\\mathrm{C}$ is the same distance from $${A}$ and $${B}$, so it is on the bisector $y = ${coef(p.n, "x")} + c$.`, `At the midpoint $${pt(p.mx, p.my)}$: $${num(p.my)} = ${times(p.n, p.mx)} + c$, so $c = ${num(c)}$.`),
      P("Find the area of triangle $\\mathrm{ABC}$.", 3, ans.int(S), `The base is $\\mathrm{AB} = \\sqrt{${l2}}$.`, `The height is the distance from $\\mathrm{C}$ to the midpoint, $\\sqrt{${h2}}$.`, `$\\dfrac{1}{2} \\times \\sqrt{${l2}} \\times \\sqrt{${h2}} = ${num(S)}$`),
    ] };
  });

  // ======== 3.6 Voronoi diagrams ========
  const SITE = ["A", "B", "C", "D"], S = (i) => M(`\\mathrm{${SITE[i]}}`);
  add("t3-vary-ai-place-from-distances", "cell-edge-or-vertex", "table", 1, N, "3.6", "nearest-site interpret-model", "Decide from distances whether a point is in a cell, on an edge or at a vertex", ({ rng }) => {
    const n = rng.int(1, 3), lo = rng.int(12, 40) / 10, ord = rng.shuffle([0, 1, 2, 3]), hi = r9(lo + rng.int(6, 25) / 10), d = [0, 0, 0, 0];
    ord.forEach((s, i) => { d[s] = i < n ? lo : i < n + 2 ? hi : r9(hi + rng.int(4, 20) / 10); });
    const near = ord.slice(0, n).sort(), text = (g) => (g.length === 1 ? `Inside the cell of ${S(g[0])}` : g.length === 2 ? `On the edge between the cells of ${S(g[0])} and ${S(g[1])}` : `At the vertex where the cells of ${S(g[0])}, ${S(g[1])} and ${S(g[2])} meet`), key = (g) => g.map((i) => SITE[i]).join("");
    const decoys = (n === 1 ? [[ord[1], ord[2]], [ord[3]], [ord[0], ord[1], ord[2]]] : n === 2 ? [[ord[2], ord[3]], [ord[0]], [ord[0], ord[1], ord[2]]] : [[ord[3]], [ord[0], ord[1]], [ord[1], ord[2], ord[3]]]).map((g) => g.sort());
    return { params: { d }, stem: "A Voronoi diagram has four sites. The table shows the distance, in kilometres, from the point $\\mathrm{X}$ to each site.", table: { head: ["Site", ...SITE.map((_, i) => S(i))], rows: [["Distance", ...d.map((x) => M(dp(x, 1)))]] }, parts: [
      P("Where is $\\mathrm{X}$ on the diagram?", 1, ans.choice(rng, O(key(near), text(near)), decoys.map((g) => O(key(g), text(g), "Look for the smallest distance, and count how many sites are at that distance."))), `The smallest distance is $${dp(lo, 1)}$ km.`, ["", "Only one site is at this distance, so the point is inside the cell of that site.", "Two sites are at this distance, so the point is on the edge between their cells.", "Three sites are at this distance, so the point is at the vertex where their cells meet."][n]),
    ] };
  });
  add("t3-vary-ai-farthest-vertex", "vertex-farthest-from-towns", "table", 1, N, "3.6", "toxic-waste-dump vertex", "Choose the vertex that is farthest from every town", ({ rng }) => {
    const { d } = until(() => { const t = rng.shuffle([[0, 1, 3], [1, 2, 3], [0, 2, 3]]), r = t.map(() => rng.int(21, 79) / 10), d = t.map((g, i) => [0, 1, 2, 3].map((s) => (g.includes(s) ? r[i] : r9(r[i] + rng.int(8, 60) / 10)))), mx = d.map((x) => Math.max(...x)); return new Set(r).size === 3 && mx.indexOf(Math.max(...mx)) !== r.indexOf(Math.max(...r)) && { d }; });
    const m = d.map((x) => Math.min(...x)), b = m.indexOf(Math.max(...m)), V = (i) => M(`\\mathrm{V}_{${i + 1}}`), mx = d.map((x) => Math.max(...x)), far = mx.indexOf(Math.max(...mx));
    return { params: { d }, stem: `A Voronoi diagram is drawn for four towns. The table shows the distances, in kilometres, from its three vertices to the towns. ${rng.pick(["A waste site", "A noisy factory", "An incinerator"])} will be built at one of the vertices, as far as possible from the nearest town.`, table: { head: ["Vertex", ...SITE.map((_, i) => S(i))], rows: d.map((row, i) => [V(i), ...row.map((x) => M(dp(x, 1)))]) }, parts: [
      P("Which vertex should be chosen?", 1, ans.choice(rng, O(b, V(b)), [0, 1, 2].filter((i) => i !== b).map((i) => O(i, V(i), i === far ? "One town is far from this vertex, but its nearest towns are closer than they are for another vertex." : "The nearest towns are closer to this vertex than they are for another vertex."))), `The least distances for the three vertices are $${m.map((x) => dp(x, 1)).join("$, $")}$.`, `The greatest of these is at ${V(b)}.`),
      P("Write down the distance from this vertex to its nearest town, in kilometres.", 1, ans.dec(m[b]), `The smallest number in the row of ${V(b)} is $${dp(m[b], 1)}$.`),
    ] };
  });
  add("t3-vary-ai-new-site-switch", "does-the-nearest-site-change", "words", 1, N, "3.6", "nearest-site draw-or-update", "Does a new site take over this point?", ({ rng }) => {
    const [a, b, c] = rng.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17]]), x = rng.int(0, 9), y = rng.int(0, 9), k = rng.pick(["old", "new", "edge"]), d = k === "edge" ? c : k === "old" ? c - rng.int(1, 3) * 0.5 : c + rng.int(1, 3) * 0.5, X = x + a, W = y + b;
    const w = rng.pick(["phone mast", "weather station", "bus depot", "post office"]), why = "Compare the two distances.", set = { old: O("old", `In the cell of the old ${w}`, why), new: O("new", `In the cell of the new ${w}`, why), edge: O("edge", "On the edge between the two cells", why) };
    return { params: { x, y, X, W, d }, stem: `A house is at $${pt(x, y)}$ on a map with units in kilometres. The nearest ${w} is $${num(d)}$ km away. A new ${w} opens at $${pt(X, W)}$, and the Voronoi diagram is drawn again.`, parts: [
      P(`Find the distance from the house to the new ${w}, in kilometres.`, 1, ans.int(c), `$\\sqrt{${a}^{2} + ${b}^{2}} = ${c}$`),
      P("Where is the house on the new diagram?", 1, pickOne(rng, set, k), `Compare $${c}$ km with $${num(d)}$ km.`, k === "edge" ? "The distances are equal, so the house is on the edge." : `The ${k} ${w} is closer.`),
    ] };
  });
  add("t3-vary-ai-side-of-edge", "point-in-the-same-cell", "equation", 1, N, "3.6", "nearest-site", "Use the equation of an edge to decide which cell a point is in", ({ rng }) => {
    const { m, c, a, o } = until(() => { const m = rng.nonzero(-3, 3), c = rng.int(-6, 9), s = rng.sign(), at = (d) => { const x = rng.int(-6, 6); return [x, m * x + c + d]; }, a = at(s * rng.int(4, 9)), o = [at(s * rng.int(2, 6)), at(-s * rng.int(2, 6)), at(-s * rng.int(2, 6)), at(-s * rng.int(1, 5))]; return c && new Set([a, ...o].map((v) => v[0])).size === 5 && [a, ...o].every((v) => Math.abs(v[1]) < 25) && { m, c, a, o }; });
    const f = ([x, y]) => y - m * x - c, side = f(a) > 0 ? "above" : "below";
    return { params: { m, c, a }, stem: `A Voronoi diagram has two sites, $${A}$ and $${B}$. The edge between their cells has equation $y = ${lin(m, c)}$. The site $${A}$ is at $${pt(...a)}$.`, parts: [
      P(`Which of these points is closer to $${A}$ than to $${B}$?`, 2, ans.choice(rng, O(o[0], M(pt(...o[0]))), o.slice(1).map((v) => O(v, M(pt(...v)), `This point is on the other side of the edge from $${A}$.`))), `At $x = ${num(a[0])}$ the edge has $y = ${num(m * a[0] + c)}$, so $${A}$ is ${side} the edge.`, `At $x = ${num(o[0][0])}$ the edge has $y = ${num(m * o[0][0] + c)}$, so $${pt(...o[0])}$ is also ${side} the edge.`),
    ] };
  });
  add("t3-vary-ai-cell-share", "area-of-a-cell-and-its-share", "words", 2, N, "3.6", "cell-measure interpret-model", "Find the area of a cell and its share of the town", ({ rng }) => {
    const { W, H, w, p, q, a, pc } = until(() => { const W = rng.int(8, 20), H = rng.int(5, 12), w = rng.int(3, W - 3), p = rng.int(2, H - 1), q = rng.int(2, H - 1), a = (w * (p + q)) / 2, pc = r9((100 * a) / (W * H)); return p !== q && Number.isInteger(r9(pc * 2)) && pc > 8 && { W, H, w, p, q, a, pc }; });
    const [k, ks] = rng.pick([["fire station", "fire stations"], ["library", "libraries"], ["clinic", "clinics"], ["recycling centre", "recycling centres"]]);
    return { params: { W, H, v: [[0, 0], [w, 0], [w, q], [0, p]] }, stem: `A town is a rectangle, $${W}$ km by $${H}$ km. A Voronoi diagram divides it between its ${ks}. The cell of one ${k} has vertices $${pt(0, 0)}$, $${pt(w, 0)}$, $${pt(w, q)}$ and $${pt(0, p)}$, with units in kilometres.`, parts: [
      P("Find the area of this cell, in square kilometres.", 2, ans.dec(a), `The cell is a trapezium with parallel sides $${p}$ km and $${q}$ km, which are $${w}$ km apart.`, `$\\dfrac{1}{2}(${p} + ${q}) \\times ${w} = ${num(a)}$`),
      P(`Find the percentage of the area of the town that is closer to this ${k} than to any other.`, 2, ans.dec(pc), `The area of the town is $${W} \\times ${H} = ${W * H}$ square kilometres.`, `$\\dfrac{${num(a)}}{${W * H}} \\times 100\\% = ${num(pc)}\\%$`),
    ] };
  });
  add("t3-vary-ai-vertex-from-edges", "vertex-and-nearest-distance", "equation", 2, N, "3.6", "vertex", "Find a vertex from two edges, then its distance to a site", ({ rng }) => {
    const [u, v, h] = rng.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13]]), { x, y, m, c } = until(() => { const x = rng.int(1, 9), y = rng.int(2, 12), m = rng.pick([-3, -2, -1, 1, 2, 3]), c = y - m * x; return c && { x, y, m, c }; }), a = [x + rng.sign() * u, y + rng.sign() * v];
    return { params: { x, m, c, a }, stem: `Three sites of a Voronoi diagram are $${A}$, $${B}$ and $\\mathrm{C}$. The edge between the cells of $${A}$ and $${B}$ is on the line $x = ${x}$. The edge between the cells of $${B}$ and $\\mathrm{C}$ is on the line $y = ${lin(m, c)}$. The three cells meet at the vertex $\\mathrm{V}$, and $${A}$ is at $${pt(...a)}$. All units are kilometres.`, parts: [
      P("Find the $y$-coordinate of $\\mathrm{V}$.", 1, ans.int(y), `$\\mathrm{V}$ is on both lines, so $x = ${x}$.`, `$y = ${times(m, x)} ${signed(c)} = ${num(y)}$`),
      P("Find the distance from $\\mathrm{V}$ to the site $\\mathrm{C}$, in kilometres.", 3, ans.int(h), `A vertex is the same distance from all three sites, so $\\mathrm{VC} = \\mathrm{VA}$.`, `$\\mathrm{VA} = \\sqrt{(${num(a[0])} - ${x})^{2} + (${num(a[1])} - ${num(y)})^{2}}$`, `$= \\sqrt{${u * u} + ${v * v}} = ${h}$`),
    ] };
  });
  add("t3-vary-ai-mean-over-cells", "area-weighted-estimate", "table", 4, C, "3.6", "interpolation cell-measure interpret-model", "Estimate the mean rainfall of a region from its cells", ({ rng }) => {
    const { W, H, a, r, mean, e } = until(() => { const W = rng.int(20, 40), H = rng.int(12, 30), T = W * H, w = rng.int(6, 15), p = rng.int(5, H - 3), q = rng.int(5, H - 3), a1 = (w * (p + q)) / 2, a2 = rng.int(Math.ceil(T / 6), Math.floor(T / 3)), a3 = T - a1 - a2, r = [rng.int(18, 95), rng.int(18, 95), rng.int(18, 95)]; if (a3 < T / 7 || p === q || !Number.isInteger(a1)) return null; const mean = (a1 * r[0] + a2 * r[1] + a3 * r[2]) / T, s = (r[0] + r[1] + r[2]) / 3, e = (100 * Math.abs(s - mean)) / mean; return e > 3 && !edge(mean) && !edge(e) && { W, H, a: [w, p, q, a1, a2, a3], r, mean, e }; });
    const T = W * H, s = (r[0] + r[1] + r[2]) / 3;
    return { params: { W, H, w: a[0], p: a[1], q: a[2], a2: a[4], r }, stem: `A region is a rectangle, $${W}$ km by $${H}$ km. It has three rain gauges, $${A}$, $${B}$ and $\\mathrm{C}$, and is divided into three Voronoi cells. The cell of $${A}$ is a trapezium with parallel sides $${a[1]}$ km and $${a[2]}$ km, which are $${a[0]}$ km apart. The cell of $${B}$ has area $${a[4]}\\text{ km}^{2}$. Every point in a cell is given the rainfall measured at the gauge in that cell.`, table: { head: ["Gauge", S(0), S(1), S(2)], rows: [["Rainfall (mm)", ...r.map((x) => M(num(x)))]] }, parts: [
      P("Find the area of the cell of $\\mathrm{C}$, in square kilometres.", 2, ans.int(a[5]), `The cell of $${A}$ has area $\\dfrac{1}{2}(${a[1]} + ${a[2]}) \\times ${a[0]} = ${num(a[3])}$.`, `$${W} \\times ${H} - ${num(a[3])} - ${a[4]} = ${num(a[5])}$`),
      P("Use the areas of the cells to estimate the mean rainfall over the whole region, in millimetres.", 3, ans.sf(mean), "Multiply each rainfall by the area of its cell, and divide by the total area.", `$\\dfrac{${num(a[3])} \\times ${r[0]} + ${a[4]} \\times ${r[1]} + ${num(a[5])} \\times ${r[2]}}{${T}}$`, `$= ${sf(mean)}$`),
      P("A student takes the mean of the three rainfall values without using the areas. Find the percentage difference between this value and your estimate, as a percentage of your estimate.", 2, ans.sf(e), `The simple mean is $\\dfrac{${r[0]} + ${r[1]} + ${r[2]}}{3} = ${sf(s, 4)}$.`, `$\\dfrac{${sf(Math.abs(s - mean), 4)}}{${sf(mean, 5)}} \\times 100\\% = ${sf(e)}\\%$`),
    ] };
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
