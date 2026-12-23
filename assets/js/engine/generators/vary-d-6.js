/* More kinds of question for AI HL radians, the unit circle, matrix transformations and vectors (3.7 to 3.10).
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-d-6.mjs, same ids. */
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
  const pt = (...v) => `(${v.map(num).join(",\\, ")})`, S = Math.sin, K = Math.cos, PI = Math.PI;

  // ======== 3.7 radians ========
  add("t3-vary-ai-bent-wire", "angle-from-an-arc", "words", 1, N, "3.7", "arc-length", "Find an angle in radians from an arc", ({ rng }) => {
    const { r, t } = until(() => { const r = rng.pick([4, 5, 8, 10, 12, 15, 20, 25, 30, 40, 50]), t = rng.pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8, 1.2, 1.25, 1.4, 1.5, 1.6, 1.8, 2, 2.2, 2.4, 2.5, 3]); return Number.isInteger(r9(r * t)) && { r, t }; }), l = r9(r * t), s = rng.pick(["A wire", "A piece of string", "A strip of metal", "A ribbon"]);
    return { params: { r, l }, stem: `${s} with a length of $${l}$ cm is placed along the edge of a circular plate with a radius of $${r}$ cm.`, parts: [P(`Find the angle in radians at the centre of the plate between the two ends of the ${s.split(" ").pop() === "metal" ? "strip" : s.split(" ").pop()}.`, 2, ans.dec(t), "The angle in radians is the arc length divided by the radius.", `$\\theta = \\dfrac{${l}}{${r}} = ${num(t)}$`)] };
  });
  add("t3-vary-ai-greatest-angle", "compare-angles-in-two-units", "equation", 1, C, "3.7", "convert", "Which angle is the greatest?", ({ rng }) => {
    const { a, big } = until(() => {
      const p = rng.pick([[2, 3], [3, 4], [4, 5], [5, 6], [1, 2], [3, 5], [7, 6], [5, 4], [1, 3], [4, 3]]), b = (p[0] * 180) / p[1], d = Math.round(b + rng.nonzero(-12, 12)), r = Number((((b + rng.nonzero(-12, 12)) * PI) / 180).toFixed(1)), r2 = Number((r - rng.int(2, 5) / 10).toFixed(1)), a = [[b, piFrac(...p)], [d, `${d}^\\circ`], [(r * 180) / PI, num(r)], [(r2 * 180) / PI, num(r2)]], v = a.map((x) => x[0]).sort((x, y) => y - x);
      return r2 > 0.2 && v[0] - v[1] > 2 && { a, big: a.reduce((x, y) => (y[0] > x[0] ? y : x)) };
    });
    return { params: {}, stem: "One of these angles is in degrees. The others are in radians.", parts: [P("Which angle is the greatest?", 1, ans.choice(rng, O(r9(big[0]), M(big[1])), a.filter((x) => x !== big).map((x) => O(r9(x[0]), M(x[1]), "Change all the angles to the same unit before you compare them."))), "Multiply an angle in radians by $\\dfrac{180}{\\pi}$ to change it to degrees.", `In degrees the angles are ${list(a.map((x) => M(`${sf(x[0])}^\\circ`)))}.`)] };
  });
  add("t3-vary-ai-which-quadrant", "quadrant-of-a-radian-angle", "equation", 1, C, "3.7", "convert", "In which quadrant is an angle in radians?", ({ rng }) => {
    const { t, q } = until(() => { const t = rng.int(3, 62) / 10, q = Math.floor(t / (PI / 2)); return Math.min(...[0, 1, 2, 3, 4].map((k) => Math.abs(t - (k * PI) / 2))) > 0.1 && { t, q }; }), N1 = ["first", "second", "third", "fourth"], d = (t * 180) / PI;
    return { params: { t }, stem: `A pointer starts on the positive $x$-axis and turns anticlockwise about the origin through an angle of $${num(t)}$ radians.`, parts: [
      P("Find this angle in degrees.", 1, ans.sf(d), `$${num(t)} \\times \\dfrac{180}{\\pi} = ${sf(d)}$`),
      P("In which quadrant does the pointer stop?", 1, ans.choice(rng, O(q, `The ${N1[q]} quadrant`), [0, 1, 2, 3].filter((k) => k !== q).map((k) => O(k, `The ${N1[k]} quadrant`, "Compare the angle with a quarter turn, a half turn and three quarters of a turn."))), `$${sf(d)}^\\circ$ is between $${90 * q}^\\circ$ and $${90 * q + 90}^\\circ$.`),
    ] };
  });
  add("t3-vary-ai-fence-round-sector", "radius-from-a-perimeter", "words", 2, N, "3.7", "sector-area arc-length", "Find the radius of a sector from its whole edge", ({ rng }) => {
    const { r, t } = until(() => { const r = rng.int(3, 24), t = rng.pick([0.5, 0.8, 1, 1.2, 1.5, 1.6, 2, 2.5]); return Number.isInteger(r9(r * (2 + t) * 10)) && { r, t }; }), Pm = r9(r * (2 + t)), A = r9((r * r * t) / 2), s = rng.pick([["A flower bed", "metres"], ["A field for young animals", "metres"], ["A piece of cloth", "centimetres"], ["A small stage", "metres"]]);
    return { params: { t, Pm }, stem: `${s[0]} has the shape of a sector of a circle with an angle of $${num(t)}$ radians. The length of its whole edge is $${num(Pm)}$ ${s[1]}.`, parts: [
      P(`Find the radius in ${s[1]}.`, 2, ans.int(r), `The edge is two radii and an arc: $2r + ${t === 1 ? "" : num(t)}r = ${num(Pm)}$`, `$${num(2 + t)}r = ${num(Pm)}$, so $r = ${r}$.`),
      P(`Find the area in square ${s[1]}.`, 2, ans.dec(A), `$\\dfrac{1}{2}r^{2}\\theta = \\dfrac{1}{2} \\times ${r}^{2} \\times ${num(t)}$`, `$= ${num(A)}$`),
    ] };
  });
  add("t3-vary-ai-two-gears", "angle-of-the-other-gear", "words", 2, N, "3.7", "angular-rate arc-length", "Compare the angles of two gears that turn together", ({ rng }) => {
    const { r, R, t, u } = until(() => { const r = rng.int(2, 9), R = rng.int(r + 1, 24), t = rng.int(2, 30), u = (r * t) / R; return Number.isInteger(r9(u * 100)) && { r, R, t, u: r9(u) }; }), w = rng.int(2, 9);
    return { params: { r, R, t, w }, stem: `Two gears touch, so their edges move the same distance. The small gear has a radius of $${r}$ cm and the large gear has a radius of $${R}$ cm.`, parts: [
      P(`The small gear turns through $${t}$ radians. Find the distance in centimetres that a point on its edge moves.`, 1, ans.int(r * t), `$${r} \\times ${t} = ${r * t}$`),
      P("Find the angle in radians that the large gear turns through.", 1, ans.dec(u), `$\\dfrac{${r * t}}{${R}} = ${num(u)}$`),
      P(`The large gear turns at $${w}$ radians per second. Find the angle in radians that the small gear turns through in $${r}$ seconds.`, 2, ans.int(w * R), `The edges move at $${w} \\times ${R} = ${w * R}$ cm per second, so the small gear turns at $${frac(w * R, r)}$ radians per second.`, `In $${r}$ seconds the angle is $${w * R}$.`),
    ] };
  });
  add("t3-vary-ai-degree-in-radian-formula", "correct-a-unit-error", "words", 2, C, "3.7", "convert arc-length sector-area", "Correct a sector calculation with the wrong unit", ({ rng }) => {
    const { r, d, l, A } = until(() => { const r = rng.int(3, 25), d = rng.int(4, 31) * 5, l = (r * d * PI) / 180, A = (r * r * d * PI) / 360; return !edge(l) && !edge(A) && { r, d, l, A }; }), who = rng.pick(["A student", "A designer", "An engineer"]);
    return { params: { r, d }, stem: `A sector has a radius of $${r}$ cm and an angle of $${d}^\\circ$. ${who} uses the formula $l = r\\theta$ and writes that the arc has a length of $${num(r * d)}$ cm.`, parts: [
      P("What is the mistake?", 1, ans.choice(rng, O("unit", "The angle must be in radians in this formula."), [O("half", "The formula needs a factor of one half.", "That factor is in the formula for the area."), O("sq", "The radius must be squared.", "The radius is squared in the formula for the area."), O("none", "There is no mistake.", "Compare the result with the length of the whole circle.")]), `The whole circle has a length of $2\\pi \\times ${r} = ${sf(2 * PI * r)}$ cm, so the result is not possible.`),
      P("Find the correct length of the arc in centimetres.", 2, ans.sf(l), `$${d}^\\circ = ${sf((d * PI) / 180, 4)}$ radians`, `$${r} \\times ${sf((d * PI) / 180, 4)} = ${sf(l)}$`),
      P("Find the area of the sector in square centimetres.", 1, ans.sf(A), `$\\dfrac{1}{2} \\times ${r}^{2} \\times ${sf((d * PI) / 180, 4)} = ${sf(A)}$`),
    ] };
  });
  add("t3-vary-ai-split-sector", "outer-radius-from-equal-areas", "words", 3, N, "3.7", "sector-area arc-length composite-region", "Divide a sector into two parts with a given ratio of areas", ({ rng }) => {
    const { r, t, m } = until(() => { const r = rng.int(2, 9), t = rng.pick([0.5, 0.6, 0.8, 1, 1.2, 1.5, 2]), m = rng.int(2, 4); return { r, t, m }; }), a = r9((r * r * t) / 2), k = m * m - 1, R = m * r, p = r9(2 * (R - r) + t * (R + r));
    return { params: { r, a, k }, stem: `A garden has the shape of a sector $\\mathrm{OAB}$ with centre $\\mathrm{O}$. A path along an arc with centre $\\mathrm{O}$ and radius $${r}$ metres divides it into two parts. The part nearer to $\\mathrm{O}$ has an area of $${num(a)}$ square metres. The area of the outer part is $${k}$ times the area of the inner part. Ignore the width of the path.`, parts: [
      P("Find the angle of the sector in radians.", 2, ans.dec(t), `$\\dfrac{1}{2} \\times ${r}^{2} \\times \\theta = ${num(a)}$`, `$\\theta = ${num(t)}$`),
      P("Find the length $\\mathrm{OA}$ in metres.", 2, ans.int(R), `The whole area is $${m * m}$ times the inner area. The angle is the same, so $\\mathrm{OA}^{2} = ${m * m} \\times ${r}^{2}$.`, `$\\mathrm{OA} = ${m} \\times ${r} = ${R}$`),
      P("Find the length in metres of the whole edge of the outer part.", 2, ans.dec(p), `The arcs have lengths $${num(t)} \\times ${r} = ${num(r9(r * t))}$ and $${num(t)} \\times ${R} = ${num(r9(R * t))}$. The straight edges have length $${R} - ${r} = ${R - r}$.`, `$${num(r9(r * t))} + ${num(r9(R * t))} + 2 \\times ${R - r} = ${num(p)}$`),
    ] };
  });

  // ======== 3.8 unit circle, identity and equations ========
  add("t3-vary-ai-quadrant-from-signs", "quadrant-from-two-signs", "equation", 1, N, "3.8", "tan-quotient", "Find the quadrant from the signs of two ratios", ({ rng }) => {
    const F = { sin: [1, 1, -1, -1], cos: [1, -1, -1, 1], tan: [1, -1, 1, -1] }, [f, g] = rng.sample(["sin", "cos", "tan"], 2), q = rng.int(0, 3), N1 = ["first", "second", "third", "fourth"], v = rng.pick([["x", ""], ["\\theta", ""], ["\\alpha", ""], ["\\beta", ""]])[0], sg = (h) => (F[h][q] > 0 ? "> 0" : "< 0");
    return { params: { f, g, q }, stem: `An angle $${v}$ satisfies $\\${f} ${v} ${sg(f)}$ and $\\${g} ${v} ${sg(g)}$.`, parts: [P(`In which quadrant is the angle $${v}$?`, 1, ans.choice(rng, O(q, `The ${N1[q]} quadrant`), [0, 1, 2, 3].filter((k) => k !== q).map((k) => O(k, `The ${N1[k]} quadrant`, "Check both signs. The cosine is the horizontal coordinate and the sine is the vertical coordinate on the unit circle."))), `$\\${f} ${v} ${sg(f)}$ in the ${list([0, 1, 2, 3].filter((k) => F[f][k] === F[f][q]).map((k) => N1[k]))} quadrants. $\\${g} ${v} ${sg(g)}$ in the ${list([0, 1, 2, 3].filter((k) => F[g][k] === F[g][q]).map((k) => N1[k]))} quadrants.`, `Both are true only in the ${N1[q]} quadrant.`)] };
  });
  add("t3-vary-ai-partner-angle", "second-angle-by-symmetry", "equation", 1, N, "3.8", "solve-trig-equation", "Find the second angle with the same sine or cosine", ({ rng }) => {
    const { f, a, b } = until(() => { const f = rng.pick(["sin", "cos"]), a = rng.int(5, 175), b = f === "sin" ? 180 - a : 360 - a; return a % 90 && a !== b && { f, a, b }; });
    return { params: { f, a }, stem: `Consider the equation $\\${f} x = \\${f} ${a}^\\circ$, where $0^\\circ \\le x \\le 360^\\circ$. One solution is $x = ${a}^\\circ$.`, parts: [P("Find the other solution, in degrees.", 1, ans.int(b, { misconceptions: [{ value: f === "sin" ? 360 - a : 180 - a, text: f === "sin" ? "This angle has the same cosine. For the sine, reflect in the vertical axis." : "This angle has the same sine. For the cosine, reflect in the horizontal axis." }] }), f === "sin" ? "Points on the unit circle with the same height are reflections in the vertical axis." : "Points on the unit circle with the same horizontal coordinate are reflections in the horizontal axis.", f === "sin" ? `$180 - ${a} = ${b}$` : `$360 - ${a} = ${b}$`)] };
  });
  add("t3-vary-ai-coordinates-on-circle", "tangent-and-check-from-coordinates", "equation", 1, N, "3.8", "tan-quotient pythagorean-identity", "Use the coordinates of a point on the unit circle", ({ rng }) => {
    const [a, b, c] = rng.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]]), sw = rng.bool(), x = (sw ? b : a) * rng.pick([1, -1]), y = (sw ? a : b) * rng.pick([1, -1]), f = (n, d) => `${n < 0 ? "-" : ""}\\dfrac{${Math.abs(n)}}{${d}}`;
    return { params: { x, y, c }, stem: `The point $\\mathrm{P}\\left(${f(x, c)},\\, ${f(y, c)}\\right)$ is on the unit circle. The angle from the positive $x$-axis to $\\mathrm{OP}$, measured anticlockwise, is $\\theta$.`, parts: [
      P("Write down the value of $\\cos \\theta$.", 1, ans.frac(x, c), `The cosine is the $x$-coordinate: $${f(x, c)}$`),
      P("Find the value of $\\tan \\theta$.", 1, ans.frac(y, x), `$\\tan \\theta = \\dfrac{\\sin \\theta}{\\cos \\theta}$`, `$= ${frac(y, x)}$`),
    ] };
  });
  add("t3-vary-ai-how-many-solutions", "number-of-solutions-on-an-interval", "equation", 1, N, "3.8", "solve-trig-equation", "Count the solutions of a trigonometric equation", ({ rng }) => {
    const f = rng.pick(["sin", "cos"]), k = rng.nonzero(-9, 9) / 10, n = rng.int(1, 3), w = rng.int(1, 3), N1 = 2 * n * w;
    return { params: { f, k, n, w }, stem: `Consider the equation $\\${f} ${w === 1 ? "x" : `${w}x`} = ${num(k)}$ for $0 \\le x \\le ${2 * n}\\pi$, where $x$ is in radians.`, parts: [P("Find the number of solutions. A sketch can help.", 2, ans.int(N1), `$${num(k)}$ is between $-1$ and $1$, so there are two solutions in each full wave.`, w === 1 ? `The interval has ${n === 1 ? "one full wave" : `$${n}$ full waves`}, so there are $${N1}$ solutions.` : `The graph has $${w}$ full waves for every $2\\pi$, so the interval has $${n * w}$ full waves. There are $${N1}$ solutions.`)] };
  });
  add("t3-vary-ai-two-solutions-radians", "both-solutions-in-radians", "equation", 2, C, "3.8", "solve-trig-equation", "Solve an equation in radians and find both solutions", ({ rng }) => {
    const { f, a, b, x1, x2 } = until(() => { const f = rng.pick(["sin", "cos"]), a = rng.int(3, 12), b = rng.nonzero(-a + 1, a - 1), k = b / a, x1 = f === "cos" ? Math.acos(k) : k > 0 ? Math.asin(k) : PI - Math.asin(k), x2 = f === "cos" ? 2 * PI - x1 : k > 0 ? PI - x1 : 3 * PI - x1; return fmt.gcd(a, b) === 1 && a !== 2 * Math.abs(b) && !edge(x1) && !edge(x2) && { f, a, b, x1, x2 }; });
    return { params: { f, a, b }, stem: `Consider the equation $${a}\\${f} x = ${num(b)}$ for $0 \\le x \\le 2\\pi$.`, parts: [
      P("Find the smaller solution.", 2, ans.sf(x1), `$\\${f} x = ${frac(b, a)}$`, f === "sin" && b < 0 ? `The sine is negative, so the solutions are in the third and fourth quadrants: $\\pi + \\arcsin\\left(${frac(-b, a)}\\right) = ${sf(x1)}$` : `$x = \\arc${f}\\left(${frac(b, a)}\\right) = ${sf(x1)}$`),
      P("Find the greater solution.", 2, ans.sf(x2), f === "cos" ? `$2\\pi - ${sf(x1, 5)} = ${sf(x2)}$` : b > 0 ? `$\\pi - ${sf(x1, 5)} = ${sf(x2)}$` : `$2\\pi - \\arcsin\\left(${frac(-b, a)}\\right) = ${sf(x2)}$`),
    ] };
  });
  add("t3-vary-ai-number-of-triangles", "zero-one-or-two-triangles", "words", 2, C, "3.8", "ambiguous-case", "How many triangles fit the measurements?", ({ rng }) => {
    const want = rng.pick([0, 1, 2, 2]), { A, b, a, h } = until(() => { const A = rng.int(20, 70), b = rng.int(6, 20), h = b * S((A * PI) / 180), a = rng.int(3, 26), n = a < h ? 0 : a >= b ? 1 : 2; return n === want && a !== b && Math.abs(a - h) > 0.4 && !edge(h) && { A, b, a, h }; }), s = rng.pick([["triangular sail", "metres"], ["triangular frame", "metres"], ["triangular field", "metres"], ["triangular tile", "centimetres"]]);
    const o = { 0: O(0, "No triangle", "Compare the opposite side with the shortest distance to the base."), 1: O(1, "Exactly one triangle", "Compare the opposite side with the shortest distance and with the other side."), 2: O(2, "Exactly two different triangles", "Two triangles need a side that is longer than the shortest distance but shorter than the other side."), 9: O(9, "More than two different triangles", "The end of the opposite side can meet the base line at most twice.") };
    return { params: { A, a, b }, stem: `A designer describes a ${s[0]} $\\mathrm{ABC}$ in ${s[1]}. The angle at $\\mathrm{A}$ is $${A}^\\circ$, $\\mathrm{AC} = ${b}$ and $\\mathrm{BC} = ${a}$.`, parts: [
      P("Find the shortest distance from $\\mathrm{C}$ to the line $\\mathrm{AB}$.", 2, ans.sf(h), `$${b}\\sin ${A}^\\circ = ${sf(h)}$`),
      P("How many different triangles fit the description?", 2, pickOne(rng, o, String(want)), want === 0 ? `$\\mathrm{BC} = ${a}$ is less than $${sf(h)}$, so it does not reach the line $\\mathrm{AB}$.` : want === 1 ? `$\\mathrm{BC} = ${a}$ is longer than $\\mathrm{AC} = ${b}$, so there is only one position for $\\mathrm{B}$.` : `$${sf(h)} < ${a} < ${b}$, so there are two positions for $\\mathrm{B}$.`),
    ] };
  });
  add("t3-vary-ai-sine-equals-cosine", "equation-through-the-tangent", "equation", 2, C, "3.8", "tan-quotient solve-trig-equation", "Solve an equation with both sine and cosine", ({ rng }) => {
    const { a, b, t, x1, x2 } = until(() => { const a = rng.int(2, 12), b = rng.nonzero(-12, 12), t = b / a, x1 = b > 0 ? Math.atan(t) : PI + Math.atan(t); return fmt.gcd(a, b) === 1 && Math.abs(b) !== a && !edge(t) && !edge(x1) && !edge(x1 + PI) && { a, b, t, x1, x2: x1 + PI }; });
    return { params: { a, b }, stem: `Consider the equation $${a}\\sin x = ${coef(b, "\\cos x")}$ for $0 \\le x \\le 2\\pi$.`, parts: [
      P("The equation can be written as $\\tan x = k$. Find the value of $k$.", 1, ans.frac(b, a), `Divide by $${a}\\cos x$: $\\tan x = ${frac(b, a)}$`),
      P("Find the smaller solution.", 2, ans.sf(x1), b > 0 ? `$\\arctan\\left(${frac(b, a)}\\right) = ${sf(x1)}$` : `$\\arctan\\left(${frac(b, a)}\\right) = ${sf(Math.atan(t))}$ is not in the interval. Add $\\pi$: $${sf(x1)}$`),
      P("Find the greater solution.", 1, ans.sf(x2), `The tangent repeats every $\\pi$: $${sf(x1, 5)} + \\pi = ${sf(x2)}$`),
    ] };
  });
  add("t3-vary-ai-square-of-cosine", "identity-in-a-linear-equation", "equation", 2, N, "3.8", "pythagorean-identity tan-quotient", "Use the identity to find the squares of the ratios", ({ rng }) => {
    const { a, b, c, n, d } = until(() => { const a = rng.int(2, 12), b = rng.int(1, 9), c = rng.int(2, 11), n = c - b, d = a - b; return d && n / d > 0 && n / d < 1 && { a, b, c, n, d }; }), g = fmt.gcd(n, d), p = Math.abs(n / g), q = Math.abs(d / g);
    return { params: { a, b, c }, stem: `An acute angle $x$ satisfies $${a}\\cos^{2} x + ${b === 1 ? "" : b}\\sin^{2} x = ${c}$.`, parts: [
      P("Find the value of $\\cos^{2} x$.", 3, ans.frac(p, q), "$\\sin^{2} x = 1 - \\cos^{2} x$", `$${a}\\cos^{2} x + ${b === 1 ? "" : `${b}(`}1 - \\cos^{2} x${b === 1 ? "" : ")"} = ${c}$`, `$${coef(d, "\\cos^{2} x")} = ${num(n)}$, so $\\cos^{2} x = ${frac(p, q)}$.`),
      P("Find the value of $\\tan^{2} x$.", 1, ans.frac(q - p, p), `$\\sin^{2} x = ${frac(q - p, q)}$, and $\\tan^{2} x = \\dfrac{\\sin^{2} x}{\\cos^{2} x} = ${frac(q - p, p)}$.`),
    ] };
  });
  add("t3-vary-ai-identity-to-quadratic", "constants-then-count-solutions", "equation", 3, N, "3.8", "pythagorean-identity solve-trig-equation", "Change a trigonometric equation into a quadratic, then count its solutions", ({ rng }) => {
    // (m c - n)(c + e) = 0 with c = cos x: m c^2 + (m e - n) c - n e = 0, and c^2 = 1 - s^2
    const { m, n, e, B, Cc } = until(() => { const m = rng.int(2, 6), n = rng.nonzero(-5, 5), e = rng.int(2, 4) * rng.pick([1, -1]), B = m * e - n; return Math.abs(n) < m && fmt.gcd(m, n) === 1 && B && { m, n, e, B, Cc: -n * e }; }), R = Cc + m, f = rng.bool() ? ["cos", "sin"] : ["sin", "cos"];
    return { params: { m, B, R, f: f[0] }, stem: `Consider the equation $${coef(m, `\\${f[1]}^{2} x`)} = ${expr([[B, `\\${f[0]} x`], [R, ""]])}$ for $0 \\le x \\le 2\\pi$. Let $c = \\${f[0]} x$. The equation can be written as $${m}c^{2} + pc + q = 0$.`, parts: [
      P("Find the value of $p$.", 1, ans.int(B), `$\\${f[1]}^{2} x = 1 - c^{2}$, so $${m}(1 - c^{2}) = ${expr([[B, "c"], [R, ""]])}$.`, `$p = ${num(B)}$`),
      P("Find the value of $q$.", 1, ans.int(Cc), `$q = ${num(R)} - ${m} = ${num(Cc)}$`),
      P(`Find the only possible value of $\\${f[0]} x$.`, 2, ans.frac(n, m), `$(${lin(m, -n, "c")})(c ${signed(e)}) = 0$`, `$c = ${num(-e)}$ is not possible because $-1 \\le c \\le 1$, so $c = ${frac(n, m)}$.`),
      P("Find the number of solutions of the equation in the interval.", 1, ans.int(2), "The value is between $-1$ and $1$, so each full wave has two solutions."),
    ] };
  });
  add("t3-vary-ai-sum-of-ratios", "product-and-difference-from-a-sum", "equation", 3, N, "3.8", "pythagorean-identity", "Use the sum of the sine and the cosine to find other values", ({ rng }) => {
    const { p, q } = until(() => { const q = rng.int(3, 24), p = rng.int(q + 1, 2 * q); return p * p < 2 * q * q && fmt.gcd(p, q) === 1 && { p, q }; }), k = p * p - q * q;
    return { params: { p, q }, stem: `An angle $x$ satisfies $\\sin x + \\cos x = ${frac(p, q)}$.`, parts: [
      P("Find the value of $(\\sin x + \\cos x)^{2}$.", 1, ans.frac(p * p, q * q), `$\\left(${frac(p, q)}\\right)^{2} = ${frac(p * p, q * q)}$`),
      P("Hence find the value of $\\sin x \\cos x$.", 3, ans.frac(k, 2 * q * q), "$(\\sin x + \\cos x)^{2} = \\sin^{2} x + 2\\sin x \\cos x + \\cos^{2} x$", "$\\sin^{2} x + \\cos^{2} x = 1$", `$2\\sin x \\cos x = ${frac(p * p, q * q)} - 1 = ${frac(k, q * q)}$, so $\\sin x \\cos x = ${frac(k, 2 * q * q)}$.`),
      P("Find the value of $(\\sin x - \\cos x)^{2}$.", 2, ans.frac(q * q - k, q * q), "$(\\sin x - \\cos x)^{2} = 1 - 2\\sin x \\cos x$", `$= 1 - ${frac(k, q * q)} = ${frac(q * q - k, q * q)}$`),
    ] };
  });
  add("t3-vary-ai-time-above-a-height", "length-of-time-from-two-solutions", "words", 4, C, "3.8", "solve-trig-equation", "Find how long a height is above a given level", ({ rng }) => {
    const { m, A, T, k, t1, t2, share } = until(() => { const A = rng.int(8, 60), m = A + rng.int(1, 6), T = rng.int(4, 40), k = rng.int(m - A + 2, m + A - 2), t1 = (Math.acos((m - k) / A) * T) / (2 * PI), t2 = T - t1; return k !== m && !edge(t1) && !edge(t2 - t1) && !edge(100 * (t2 - t1) / T) && { m, A, T, k, t1, t2, share: (100 * (t2 - t1)) / T }; }), b = piFrac(2, T);
    return { params: { m, A, T, k }, stem: `A seat on a large wheel starts at its lowest point. Its height in metres after $t$ minutes is $h = ${m} - ${A}\\cos\\left(${b}t\\right)$, where the angle is in radians.`, parts: [
      P("Write down the time in minutes for one full turn.", 1, ans.int(T), `$\\dfrac{2\\pi}{b}$ with $b = ${b}$ gives $${T}$.`),
      P(`Find the first time when the seat is at a height of $${k}$ metres.`, 2, ans.sf(t1), `$\\cos\\left(${b}t\\right) = \\dfrac{${m} - ${k}}{${A}} = ${sf((m - k) / A, 4)}$`, `$${b}t = ${sf(Math.acos((m - k) / A), 4)}$, so $t = ${sf(t1)}$.`),
      P(`Find the length of time in each turn when the seat is higher than $${k}$ metres.`, 2, ans.sf(t2 - t1), `By symmetry the second time is $${T} - ${sf(t1, 5)} = ${sf(t2, 5)}$.`, `$${sf(t2, 5)} - ${sf(t1, 5)} = ${sf(t2 - t1)}$ minutes`),
      P(`Find the percentage of the time when the seat is higher than $${k}$ metres.`, 1, ans.sf(share), `$\\dfrac{${sf(t2 - t1, 5)}}{${T}} \\times 100\\% = ${sf(share)}\\%$`),
    ] };
  });

  // ======== 3.9 matrix transformations ========
  const ap = (A, p) => [A[0][0] * p[0] + A[0][1] * p[1], A[1][0] * p[0] + A[1][1] * p[1]], de = (A) => A[0][0] * A[1][1] - A[0][1] * A[1][0], rnd = (rng, a, b) => [[rng.nonzero(a, b), rng.nonzero(a, b)], [rng.nonzero(a, b), rng.nonzero(a, b)]];
  add("t3-vary-ai-affine-origin", "image-of-the-origin-then-a-point", "equation", 1, N, "3.9", "image-under-transformation", "Find images under a matrix and a translation", ({ rng }) => {
    const A = rnd(rng, -4, 5), b = [rng.nonzero(-9, 9), rng.nonzero(-9, 9)], k = rng.nonzero(-4, 5), onX = rng.bool(), p = onX ? [k, 0] : [0, k], im = ap(A, p).map((x, i) => x + b[i]);
    return { params: { A, b, p }, stem: `A transformation sends the point with position vector $\\boldsymbol{x}$ to the point with position vector $${mat(A)}\\boldsymbol{x} + ${col(...b)}$.`, parts: [
      P("Write down the $x$-coordinate of the image of the origin.", 1, ans.int(b[0]), "The matrix sends the origin to itself. The translation then moves it.", `$x = ${num(b[0])}$`),
      P(`Find the $y$-coordinate of the image of $${pt(...p)}$.`, 1, ans.int(im[1]), `$${paren(A[1][0])} \\times ${paren(p[0])} + ${paren(A[1][1])} \\times ${paren(p[1])} ${signed(b[1])} = ${num(im[1])}$`),
    ] };
  });
  add("t3-vary-ai-columns-are-images", "matrix-from-two-images", "equation", 1, N, "3.9", "write-matrix", "Find a matrix from the images of two points", ({ rng }) => {
    const A = until(() => { const A = rnd(rng, -6, 7); return A[0][1] !== A[1][0] && A[0][0] !== A[1][1] && A; }), [[a, b], [c, d]] = A, o = (m, w) => O(m, M(mat(m)), w);
    return { params: { A }, stem: `A matrix sends $(1,\\, 0)$ to $${pt(a, c)}$ and $(0,\\, 1)$ to $${pt(b, d)}$.`, parts: [
      P("Which matrix is it?", 1, ans.choice(rng, o(A), [o([[a, c], [b, d]], "The images are the columns of the matrix, not the rows."), o([[b, a], [d, c]], "The first column is the image of the first point."), o([[d, b], [c, a]], "Test the matrix with the first point.")]), "The first column is the image of $(1,\\, 0)$ and the second column is the image of $(0,\\, 1)$."),
      P("Find the $x$-coordinate of the image of $(1,\\, 1)$.", 1, ans.int(a + b), `The image of $(1,\\, 1)$ is the sum of the two images: $${num(a)} + ${paren(b)} = ${num(a + b)}$`),
    ] };
  });
  add("t3-vary-ai-which-product", "order-of-two-matrices", "words", 1, N, "3.9", "compose-transformations", "Choose the product for two transformations", ({ rng }) => {
    const k1 = rng.int(2, 6), k2 = rng.int(2, 6), cw = rng.bool(), T = [["R", `a rotation of $90^\\circ$ ${cw ? "clockwise" : "anticlockwise"} about the origin`, cw ? [[0, 1], [-1, 0]] : [[0, -1], [1, 0]]], ["S", `a stretch parallel to the $x$-axis with scale factor $${k1}$`, [[k1, 0], [0, 1]]], ["M", "a reflection in the $x$-axis", [[1, 0], [0, -1]]], ["N", "a reflection in the line $y = x$", [[0, 1], [1, 0]]], ["U", `a stretch parallel to the $y$-axis with scale factor $${k2}$`, [[1, 0], [0, k2]]]];
    const pr = (X, Y) => [0, 1].map((i) => [0, 1].map((j) => X[i][0] * Y[0][j] + X[i][1] * Y[1][j])), eqm = (X, Y) => X.flat().every((x, i) => x === Y.flat()[i]);
    // the right product must differ from AB and from the option with an inverse, so ABA must not equal B
    const { a, b } = until(() => { const [a, b] = rng.sample(T, 2), BA = pr(b[2], a[2]); return !eqm(BA, pr(a[2], b[2])) && !eqm(pr(a[2], BA), b[2]) && { a, b }; }), v = V;
    return { params: { a: a[2], b: b[2], names: [a[0], b[0]] }, stem: `The matrix $${v(a[0])}$ represents ${a[1]}. The matrix $${v(b[0])}$ represents ${b[1]}.`, parts: [P(`A shape has the transformation of $${v(a[0])}$ first, and then the transformation of $${v(b[0])}$. Which matrix represents the combined transformation?`, 1, ans.choice(rng, O("ba", M(v(b[0]) + v(a[0]))), [O("ab", M(v(a[0]) + v(b[0])), "The matrix of the first transformation is next to the vector, on the right."), O("sum", M(`${v(a[0])} + ${v(b[0])}`), "One transformation after another is a product, not a sum."), O("aba", M(`${v(a[0])}^{-1}${v(b[0])}`), "Neither transformation is reversed.")]), `The image of $\\boldsymbol{x}$ is $${v(b[0])}(${v(a[0])}\\boldsymbol{x}) = ${v(b[0])}${v(a[0])}\\boldsymbol{x}$.`)] };
  });
  add("t3-vary-ai-back-to-the-object", "object-point-and-object-area", "equation", 2, N, "3.9", "work-back-from-images area-scale-factor", "Find a point and an area before a transformation", ({ rng }) => {
    const { A, p, D, s } = until(() => { const A = rnd(rng, -4, 5), D = de(A), p = [rng.nonzero(-7, 7), rng.nonzero(-7, 7)]; return D && Math.abs(D) > 1 && Math.abs(D) < 15 && { A, p, D, s: rng.int(2, 15) }; }), im = ap(A, p), [[a, b], [c, d]] = A;
    return { params: { A, im, area: s * Math.abs(D) }, stem: `The matrix $${mat(A)}$ sends the point $\\mathrm{P}(x,\\, y)$ to the point $${pt(...im)}$.`, parts: [
      P("Find the value of $x$.", 2, ans.int(p[0]), `The determinant is $${num(D)}$, so the inverse is $${frac(1, D)}${mat([[d, -b], [-c, a]])}$.`, `$x = \\dfrac{${paren(d)} \\times ${paren(im[0])} + ${paren(-b)} \\times ${paren(im[1])}}{${num(D)}} = ${num(p[0])}$`),
      P("Find the value of $y$.", 1, ans.int(p[1]), `$y = \\dfrac{${paren(-c)} \\times ${paren(im[0])} + ${paren(a)} \\times ${paren(im[1])}}{${num(D)}} = ${num(p[1])}$`),
      P(`The image of a triangle has an area of $${s * Math.abs(D)}$. Find the area of the triangle before the transformation.`, 1, ans.int(s), `The area is multiplied by $${Math.abs(D)}$: $${s * Math.abs(D)} \\div ${Math.abs(D)} = ${s}$`),
    ] };
  });
  add("t3-vary-ai-repeat-a-rotation", "repeats-and-area-after-repeats", "words", 2, N, "3.9", "iterate-transformation area-scale-factor", "Repeat a rotation with an enlargement", ({ rng }) => {
    const [d, n] = rng.pick([[30, 12], [45, 8], [60, 6], [72, 5], [90, 4], [120, 3], [40, 9], [36, 10], [20, 18], [24, 15], [80, 9], [100, 18], [135, 8], [150, 12]]), k = rng.pick([2, 3]), m = rng.int(2, 4), a0 = rng.int(1, 9), A = a0 * k ** (2 * m), s = rng.pick(["A pattern for a tile", "A pattern for a poster", "A drawing for a computer game"]);
    return { params: { d, k, m, a0 }, stem: `${s} starts with a small triangle with an area of $${a0}$ square units. Each new triangle is made from the triangle before it: a rotation of $${d}^\\circ$ about the origin, then an enlargement with scale factor $${k}$ and centre at the origin.`, parts: [
      P("Find the number of steps until a triangle first has the same direction as the first triangle.", 2, ans.int(n), `The total angle must be a multiple of $360^\\circ$: $${d}n = ${d * n === 360 ? "360" : `${(d * n) / 360} \\times 360`}$`, `$n = ${n}$`),
      P(`Find the area of the triangle after $${m}$ steps.`, 2, ans.int(A), `Each step multiplies the area by $${k}^{2} = ${k * k}$. The rotation does not change the area.`, `$${a0} \\times ${k * k}^{${m}} = ${num(A)}$`),
    ] };
  });
  add("t3-vary-ai-spiral-to-the-centre", "steps-until-inside-a-circle", "words", 4, C, "3.9", "iterate-transformation compose-transformations", "Repeat a rotation and a reduction until a point is near the centre", ({ rng }) => {
    const { p, r, d, n, x, R0, m, e } = until(() => { const p = [rng.int(3, 20), rng.int(3, 20)], r = rng.int(70, 95) / 100, d = rng.int(2, 17) * 5, n = rng.int(3, 7), R0 = Math.hypot(...p), t = Math.atan2(p[1], p[0]) + (n * d * PI) / 180, x = R0 * r ** n * K(t), e = rng.int(1, 3), m = Math.log(e / R0) / Math.log(r); return Math.abs(m - Math.round(m)) > 0.05 && Math.abs(x) > 0.1 && !edge(x) && !edge(R0 * r ** n) && { p, r, d, n, x, R0, m: Math.ceil(m), e }; });
    return { params: { p, r, d, n, e }, stem: `A point starts at $${pt(...p)}$. In each step it is rotated by $${d}^\\circ$ anticlockwise about the origin, and then its distance from the origin is multiplied by $${num(r)}$.`, parts: [
      P(`Find the distance of the point from the origin after $${n}$ steps.`, 2, ans.sf(R0 * r ** n), `At the start the distance is $\\sqrt{${p[0]}^{2} + ${p[1]}^{2}} = ${sf(R0, 5)}$.`, `$${sf(R0, 5)} \\times ${num(r)}^{${n}} = ${sf(R0 * r ** n)}$`),
      P(`Find the $x$-coordinate of the point after $${n}$ steps.`, 3, ans.sf(x), `The matrix for all $${n}$ steps is $${num(r)}^{${n}}${mat([[`\\cos ${n * d}^\\circ`, `-\\sin ${n * d}^\\circ`], [`\\sin ${n * d}^\\circ`, `\\cos ${n * d}^\\circ`]])}$.`, `$x = ${num(r)}^{${n}}(${p[0]}\\cos ${n * d}^\\circ - ${p[1]}\\sin ${n * d}^\\circ)$`, `$= ${sf(x)}$`),
      P(`Find the smallest number of steps after which the distance is less than $${e}$.`, 2, ans.int(m), `$${sf(R0, 5)} \\times ${num(r)}^{n} < ${e}$`, `$n > ${sf(Math.log(e / R0) / Math.log(r), 4)}$, so $n = ${m}$.`),
    ] };
  });
  add("t3-vary-ai-reflect-in-a-steep-line", "image-in-a-line-through-the-origin", "equation", 4, C, "3.9", "write-matrix image-under-transformation", "Reflect a point in a line through the origin", ({ rng }) => {
    const { m, p, t, u, D } = until(() => { const m = rng.nonzero(-30, 30) / 10, t = Math.atan(m), p = [rng.nonzero(-9, 9), rng.nonzero(-9, 9)], c = K(2 * t), s = S(2 * t), u = [c * p[0] + s * p[1], s * p[0] - c * p[1]], D = Math.hypot(u[0] - p[0], u[1] - p[1]); return Math.abs(m) !== 1 && Math.abs(m) > 0.2 && [t, c, ...u, D].every((v) => Math.abs(v) > 0.05 && !edge(v)) && D > 1 && { m, p, t, u, D }; }), c = K(2 * t), s = S(2 * t);
    return { params: { m, p }, stem: `A mirror is along the line $y = ${coef(m, "x")}$. The line can be written as $y = (\\tan \\theta)x$, where $-90^\\circ < \\theta < 90^\\circ$. A small light at $\\mathrm{P}${pt(...p)}$ has its reflection at $\\mathrm{Q}$.`, parts: [
      P("Find the value of $\\theta$ in degrees.", 1, ans.sf((t * 180) / PI), `$\\theta = \\arctan ${m < 0 ? `(${num(m)})` : num(m)} = ${sf((t * 180) / PI)}$`),
      P("Find the $x$-coordinate of $\\mathrm{Q}$.", 2, ans.sf(u[0]), `The matrix of the reflection is $${mat([["\\cos 2\\theta", "\\sin 2\\theta"], ["\\sin 2\\theta", "-\\cos 2\\theta"]])} = ${mat([[sf(c, 4), sf(s, 4)], [sf(s, 4), sf(-c, 4)]])}$.`, `$x = ${sf(c, 4)} \\times ${paren(p[0])} + ${s < 0 ? `(${sf(s, 4)})` : sf(s, 4)} \\times ${paren(p[1])} = ${sf(u[0])}$`),
      P("Find the $y$-coordinate of $\\mathrm{Q}$.", 1, ans.sf(u[1]), `$y = ${sf(s, 4)} \\times ${paren(p[0])} + ${c > 0 ? `(${sf(-c, 4)})` : sf(-c, 4)} \\times ${paren(p[1])} = ${sf(u[1])}$`),
      P("Find the distance $\\mathrm{PQ}$.", 2, ans.sf(D), `$\\sqrt{(${sf(u[0], 4)} ${signed(-p[0])})^{2} + (${sf(u[1], 4)} ${signed(-p[1])})^{2}}$`, `$= ${sf(D)}$`),
    ] };
  });

  // ======== 3.10 vectors ========
  const v3 = (rng, k = 6) => [rng.nonzero(-k, k), rng.nonzero(-k, k), rng.nonzero(-k, k)], len2 = (v) => v.reduce((s, x) => s + x * x, 0);
  add("t3-vary-ai-which-is-parallel", "choose-the-parallel-vector", "equation", 1, N, "3.10", "parallel-vectors", "Which vector is parallel to the given vector?", ({ rng }) => {
    const v = until(() => { const v = v3(rng); return fmt.gcd(fmt.gcd(v[0], v[1]), v[2]) === 1 && Math.abs(v[0]) !== Math.abs(v[1]) && v; }), k = rng.pick([-3, -2, 2, 3, 4]), g = v.map((x) => k * x), f = [[g[0], g[1], -g[2]], v.map((x) => x + k), [g[1], g[0], g[2]]], o = (u, w) => O(u, M(col(...u)), w);
    return { params: { v }, stem: `Let $\\boldsymbol{v} = ${col(...v)}$.`, parts: [P("Which vector is parallel to $\\boldsymbol{v}$?", 1, ans.choice(rng, o(g), [o(f[0], "All three components must have the same multiplier, with the same sign."), o(f[1], "Adding the same number to each component changes the direction."), o(f[2], "The components must stay in the same order.")]), `Each component is multiplied by $${num(k)}$: $${col(...g)} = ${num(k)}${col(...v)}$`)] };
  });
  add("t3-vary-ai-combine-vectors", "component-of-a-combination", "equation", 1, N, "3.10", "vector-arithmetic", "Combine two vectors and find a component", ({ rng }) => {
    const a = v3(rng, 7), b = v3(rng, 7), m = rng.int(2, 4), n = rng.int(2, 4), s = rng.pick([1, -1]), r = a.map((x, i) => m * x + s * n * b[i]);
    return { params: { a, b, m, n: s * n }, stem: `Let $\\boldsymbol{a} = ${col(...a)}$ and $\\boldsymbol{b} = ${col(...b)}$. Let $\\boldsymbol{c} = ${m}\\boldsymbol{a} ${s > 0 ? "+" : "-"} ${n}\\boldsymbol{b}$.`, parts: [
      P("Find the first component of $\\boldsymbol{c}$.", 1, ans.int(r[0]), `$${m} \\times ${paren(a[0])} ${s > 0 ? "+" : "-"} ${n} \\times ${paren(b[0])} = ${num(r[0])}$`),
      P("Find the third component of $\\boldsymbol{c}$.", 1, ans.int(r[2]), `$${m} \\times ${paren(a[2])} ${s > 0 ? "+" : "-"} ${n} \\times ${paren(b[2])} = ${num(r[2])}$`),
    ] };
  });
  add("t3-vary-ai-fourth-corner", "corner-of-a-parallelogram", "equation", 2, N, "3.10", "displacement-vector vector-arithmetic", "Find the fourth corner and the centre of a parallelogram", ({ rng }) => {
    const { A, B, Cc } = until(() => { const A = v3(rng, 7), B = v3(rng, 7), Cc = A.map((x) => x + 2 * rng.nonzero(-4, 4)), u = B.map((x, i) => x - A[i]), w = Cc.map((x, i) => x - A[i]); return u.every(Boolean) && u[0] * w[1] !== u[1] * w[0] && { A, B, Cc }; }), Dd = A.map((x, i) => x + Cc[i] - B[i]), i = rng.int(0, 2), ax = ["x", "y", "z"][i], c = (A[i] + Cc[i]) / 2;
    return { params: { A, B, C: Cc, i }, stem: `The points $\\mathrm{A}${pt(...A)}$, $\\mathrm{B}${pt(...B)}$ and $\\mathrm{C}${pt(...Cc)}$ are three corners of a parallelogram $\\mathrm{ABCD}$.`, parts: [
      P("Find the $x$-coordinate of $\\mathrm{D}$.", 2, ans.int(Dd[0], { misconceptions: [{ value: A[0] + B[0] - Cc[0], text: "The corners are in order round the shape, so the vector from A to D is equal to the vector from B to C." }].filter((m) => m.value !== Dd[0]) }), `$\\overrightarrow{\\mathrm{AD}} = \\overrightarrow{\\mathrm{BC}} = ${col(...Cc.map((x, j) => x - B[j]))}$`, `$x = ${num(A[0])} + ${paren(Cc[0] - B[0])} = ${num(Dd[0])}$`),
      P("Find the $z$-coordinate of $\\mathrm{D}$.", 1, ans.int(Dd[2]), `$z = ${num(A[2])} + ${paren(Cc[2] - B[2])} = ${num(Dd[2])}$`),
      P(`The diagonals meet at $\\mathrm{M}$. Find the $${ax}$-coordinate of $\\mathrm{M}$.`, 1, ans.int(c), `$\\mathrm{M}$ is the midpoint of $[\\mathrm{AC}]$: $\\dfrac{${num(A[i])} + ${paren(Cc[i])}}{2} = ${num(c)}$`),
    ] };
  });
  add("t3-vary-ai-part-of-the-way", "point-that-divides-a-segment", "words", 2, N, "3.10", "displacement-vector vector-arithmetic", "Find a point part of the way along a straight path", ({ rng }) => {
    const m = rng.int(1, 4), n = until(() => { const n = rng.int(1, 4); return n + m > 2 && n + m < 7 && fmt.gcd(n, m) === 1 && n; }), A = [rng.int(-8, 8), rng.int(-8, 8), rng.int(1, 9)], u = [rng.nonzero(-3, 3), rng.nonzero(-3, 3), rng.int(1, 3)], B = A.map((x, i) => x + (m + n) * u[i]), Q = A.map((x, i) => x + m * u[i]), i = rng.int(0, 1);
    return { params: { A, B, m, n, i }, stem: `A cable goes in a straight line from $\\mathrm{A}${pt(...A)}$ to $\\mathrm{B}${pt(...B)}$, where the units are metres. A light at $\\mathrm{P}$ is on the cable, with $\\mathrm{AP} : \\mathrm{PB} = ${m} : ${n}$.`, parts: [
      P(`Find the $${["x", "y"][i]}$-coordinate of $\\mathrm{P}$.`, 3, ans.int(Q[i]), `$\\overrightarrow{\\mathrm{AB}} = ${col(...B.map((x, j) => x - A[j]))}$`, `$\\overrightarrow{\\mathrm{AP}} = ${frac(m, m + n)}\\overrightarrow{\\mathrm{AB}} = ${col(...u.map((x) => m * x))}$`, `$${num(A[i])} + ${paren(m * u[i])} = ${num(Q[i])}$`),
      P("Find the height of the light, which is the $z$-coordinate of $\\mathrm{P}$.", 1, ans.int(Q[2]), `$${A[2]} + ${m * u[2]} = ${Q[2]}$`),
    ] };
  });
  add("t3-vary-ai-three-points-on-a-line", "coordinates-for-points-on-one-line", "equation", 3, N, "3.10", "parallel-vectors displacement-vector", "Find unknown coordinates so that three points are on one line", ({ rng }) => {
    const { A, u, s, t } = until(() => { const A = v3(rng, 6), u = v3(rng, 4), s = rng.int(1, 4), t = rng.nonzero(-3, 6); return t !== s && t && fmt.gcd(s, t) === 1 && { A, u, s, t }; }), B = A.map((x, i) => x + s * u[i]), Cc = A.map((x, i) => x + t * u[i]);
    return { params: { A, B, c: Cc[0] }, stem: `The points $\\mathrm{A}${pt(...A)}$, $\\mathrm{B}${pt(...B)}$ and $\\mathrm{C}(${num(Cc[0])},\\, p,\\, q)$ are on one straight line.`, parts: [
      P("The vectors satisfy $\\overrightarrow{\\mathrm{AC}} = k\\overrightarrow{\\mathrm{AB}}$. Find the value of $k$.", 2, ans.frac(t, s), `$\\overrightarrow{\\mathrm{AB}} = ${col(...u.map((x) => s * x))}$, and the first component of $\\overrightarrow{\\mathrm{AC}}$ is $${num(Cc[0])} - ${paren(A[0])} = ${num(t * u[0])}$.`, `$k = ${frac(t, s)}$`),
      P("Find the value of $p$.", 2, ans.int(Cc[1]), `$p = ${num(A[1])} + ${t * s < 0 || fmt.gcd(t, s) !== s ? `\\left(${frac(t, s)}\\right)` : t / s} \\times ${paren(s * u[1])}$`, `$= ${num(Cc[1])}$`),
      P("Find the value of $q$.", 1, ans.int(Cc[2]), `$q = ${num(A[2])} + ${paren(t * u[2])} = ${num(Cc[2])}$`),
    ] };
  });
  add("t3-vary-ai-length-with-a-parameter", "parameter-values-from-a-length", "equation", 3, N, "3.10", "magnitude unit-vector", "Find the two parameter values that give a length", ({ rng }) => {
    const [x, y, z, L] = rng.shuffle([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 5, 14, 15], [2, 10, 11, 15]])[0], p = rng.shuffle([x, y, z]), s = rng.nonzero(-6, 6), a = p[1] * rng.pick([1, -1]), b = p[2] * rng.pick([1, -1]), k1 = p[0] - s, k2 = -p[0] - s, tc = `k ${signed(s)}`;
    return { params: { s, a, b, L }, stem: `The vector $\\boldsymbol{v} = ${col(tc, a, b)}$ has a magnitude of $${L}$.`, parts: [
      P("Find the greater value of $k$.", 3, ans.int(k1), `$(${tc})^{2} + ${paren(a)}^{2} + ${paren(b)}^{2} = ${L * L}$`, `$(${tc})^{2} = ${p[0] ** 2}$, so $${tc} = \\pm ${p[0]}$.`, `The greater value is $k = ${num(k1)}$.`),
      P("Find the smaller value of $k$.", 1, ans.int(k2), `$k = ${num(-p[0])} ${signed(-s)} = ${num(k2)}$`),
      P("The unit vector in the direction of $\\boldsymbol{v}$ is the same in its second component for both values. Find this component.", 1, ans.frac(a, L), `Divide by the magnitude: $${frac(a, L)}$`),
    ] };
  });
  add("t3-vary-ai-cross-the-current", "heading-and-time-across-a-river", "words", 4, C, "3.10", "vector-arithmetic magnitude", "Find the direction to steer across a current", ({ rng }) => {
    const { v, c, w, u, a, t, d } = until(() => { const v = rng.int(20, 60) / 10, c = rng.int(5, 18) / 10, w = 10 * rng.int(6, 40), u = Math.sqrt(v * v - c * c), a = (Math.asin(c / v) * 180) / PI, t = w / u, d = (c * w) / v; return c < 0.8 * v && ![u, a, t, d].some(edge) && { v, c, w, u, a, t, d }; });
    return { params: { v, c, w }, stem: `A river is $${w}$ metres wide and its two banks are parallel. The water moves at $${num(c)}\\text{ m s}^{-1}$ along the river. A small boat moves at $${num(v)}\\text{ m s}^{-1}$ in still water. The velocity of the boat is the sum of its velocity in still water and the velocity of the water.`, parts: [
      P("The boat must go straight across, at right angles to the banks. Find the angle in degrees between the direction it steers and the line straight across.", 2, ans.sf(a), `The component along the river must be zero: $${num(v)}\\sin \\theta = ${num(c)}$`, `$\\theta = ${sf(a)}^\\circ$`),
      P("Find the time in seconds for this crossing.", 3, ans.sf(t), `Speed straight across: $\\sqrt{${num(v)}^{2} - ${num(c)}^{2}} = ${sf(u, 4)}$`, `$t = \\dfrac{${w}}{${sf(u, 4)}} = ${sf(t)}$`),
      P("On the way back the boat steers straight across. Find the distance in metres that the water carries it along the river.", 2, ans.sf(d), `The crossing takes $\\dfrac{${w}}{${num(v)}} = ${sf(w / v, 4)}$ seconds.`, `$${num(c)} \\times ${sf(w / v, 4)} = ${sf(d)}$`),
    ] };
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
