/* More kinds of question for the AA SL subtopics 3.5 to 3.8, at every level.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-a-6.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, frac, signed, paren, br, poly, lin, expr, coef, surd, piFrac, factor, sf, dp, deg, gcd } = fmt;
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (text, value, why) => ({ text, value, why });
  const M = (s) => `$${s}$`;
  // wrong answers worth a comment; any that equal the right answer are dropped
  const mis = (v, ...list) => ({ misconceptions: list.filter(([w]) => Math.abs(w - v) > 1e-9).map(([value, text]) => ({ value, text })) });
  const until = (make) => { for (let i = 0; i < 3000; i++) { const r = make(); if (r) return r; } throw new Error("no parameters found"); };
  // these go beyond the AI treatment of a statement the courses share
  const AA_ONLY = new Set("t1-vary-log-between t1-vary-log-argument t1-vary-log-unknown-base t1-vary-log-counting".split(" "));
  const add = (type, level, code, skills, unknown, representation, title, build, calculator = level === 4) =>
    E.registerAll({ home: "aa-sl", format: "value", calculator: () => calculator, ...(AA_ONLY.has(type) ? { notFor: ["ai-sl", "ai-hl"] } : {}) }, [{ type, unknown, representation, levels: [level], syllabus: code.split(" "), skills: skills.split(" ").map((s) => (/^SL/.test(s) ? s : `SL${code.split(" ")[0]}.${s}`)), title, build }]);
  const tidy = (x) => Number(x.toPrecision(12));
  // too close to a rounding boundary at three significant figures
  const edge = (v) => { const s = Math.abs(v) / 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2); return Math.abs(s - Math.floor(s) - 0.5) < 0.03; };
  const NAMES = ["Aisha", "Ben", "Chloe", "Diego", "Emma", "Farid", "Grace", "Hugo", "Ines", "Jonas"];
  const RAD = Math.PI / 180;
  const SF3 = "(to three significant figures)";
  const TRIP = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]];
  const trip = (rng) => { const [a, b, c] = rng.pick(TRIP); return rng.bool() ? [a, b, c] : [b, a, c]; };
  const pi = (n, d, extra) => ans.exact((n * Math.PI) / d, piFrac(n, d), extra);
  // a fraction in brackets when it is negative
  const bf = (n, d) => (n * d < 0 ? `\\left(${frac(n, d)}\\right)` : frac(n, d));
  // a number of degrees as a multiple of pi
  const radTex = (d) => (d === 0 ? "0" : piFrac(d / gcd(d, 180), 180 / gcd(d, 180)));
  const radAns = (d) => pi(d / gcd(d, 180), 180 / gcd(d, 180));

  // ======== 3.5 Unit circle, exact values, ambiguous case ========
  add("t3-vary-point-to-ratios", 1, "3.5", "unit-circle", "ratios-from-coordinates", "equation", "Read ratios from a point on the unit circle", ({ rng }) => {
    const [a, b, c] = trip(rng), sx = rng.sign(), sy = rng.sign(), two = rng.bool();
    return { params: { a: sx * a, b: sy * b, two }, stem: `The point $\\mathrm{P}\\left(${frac(sx * a, c)},\\, ${frac(sy * b, c)}\\right)$ lies on the unit circle with centre $\\mathrm{O}$. The angle $\\theta$ is measured anticlockwise from the positive $x$-axis to $[\\mathrm{OP}]$.`, parts: [
      two ? P("Write down the value of $\\cos\\theta$.", 1, ans.frac(sx * a, c, mis((sx * a) / c, [(sy * b) / c, "The cosine is the $x$-coordinate."])), "The cosine is the $x$-coordinate of $\\mathrm{P}$.", `$\\cos\\theta = ${frac(sx * a, c)}$`) : P("Write down the value of $\\sin\\theta$.", 1, ans.frac(sy * b, c, mis((sy * b) / c, [(sx * a) / c, "The sine is the $y$-coordinate."])), "The sine is the $y$-coordinate of $\\mathrm{P}$.", `$\\sin\\theta = ${frac(sy * b, c)}$`),
      P("Find the value of $\\tan\\theta$.", 1, ans.frac(sx * sy * b, a, mis((sx * sy * b) / a, [(sx * sy * a) / b, "Divide the $y$-coordinate by the $x$-coordinate."])), `$\\tan\\theta = \\dfrac{\\sin\\theta}{\\cos\\theta} = ${frac(sx * sy * b, a)}$`)] };
  });
  add("t3-vary-equal-ratio", 1, "3.5", "related-angles", "choose-equal-ratio", "equation", "Which ratio has the same value?", ({ rng }) => {
    const t = until(() => { const v = rng.int(8, 82); return v % 15 && Math.abs(v - 45) > 3 && v; }), f = rng.pick(["sin", "cos", "tan"]), good = { sin: 180 - t, cos: 360 - t, tan: 180 + t }[f], bad = [180 - t, 180 + t, 360 - t].filter((a) => a !== good), o = (a, why) => O(M(`\\${f} ${a}^\\circ`), a, why);
    const why = { sin: "The sine is the $y$-coordinate on the unit circle. This angle has a negative $y$-coordinate.", cos: "The cosine is the $x$-coordinate on the unit circle. This angle has a negative $x$-coordinate.", tan: "Here the sine and the cosine have opposite signs, so the tangent is negative." }[f];
    return { params: { f, t }, stem: `Consider the value of $\\${f} ${t}^\\circ$.`, parts: [
      P(`Which of these is equal to $\\${f} ${t}^\\circ$?`, 1, ans.choice(rng, o(good), bad.map((a) => o(a, why))), { sin: `The points for $${t}^\\circ$ and $180^\\circ - ${t}^\\circ = ${good}^\\circ$ have the same height on the unit circle.`, cos: `The points for $${t}^\\circ$ and $360^\\circ - ${t}^\\circ = ${good}^\\circ$ have the same $x$-coordinate on the unit circle.`, tan: `The points for $${t}^\\circ$ and $180^\\circ + ${t}^\\circ = ${good}^\\circ$ are on the same line through the centre, so the tangents are equal.` }[f])] };
  });
  add("t3-vary-possible-value", 1, "3.5", "unit-circle", "impossible-value", "equation", "Which value is impossible?", ({ rng }) => {
    const f = rng.pick(["sin", "cos"]), bad = until(() => { const p = rng.int(3, 12), q = rng.int(2, 9); return p > q && gcd(p, q) === 1 && [p * rng.sign(), q]; }), good = until(() => { const s = [0, 1, 2].map(() => { const q = rng.int(2, 12); return [rng.int(1, q - 1) * rng.sign(), q]; }); return s.every(([p, q]) => gcd(p, q) === 1) && new Set(s.map(([p, q]) => p / q)).size === 3 && s; });
    return { params: { f }, stem: "The angle $\\theta$ can be any real number.", parts: [
      P(`Which of these cannot be the value of $\\${f}\\theta$?`, 1, ans.choice(rng, O(M(frac(...bad)), bad), good.map((g) => O(M(frac(...g)), g, "This value is between $-1$ and $1$, so it is possible."))), `$\\${f}\\theta$ is a coordinate of a point on the unit circle, so $-1 \\le \\${f}\\theta \\le 1$.`, `$${frac(...bad)}$ is ${bad[0] > 0 ? "greater than $1$" : "less than $-1$"}.`)] };
  });
  add("t3-vary-second-angle", 1, "3.5", "related-angles unit-circle", "other-angle-with-same-ratio", "equation", "Another angle with the same sine or cosine", ({ rng }) => {
    const t = until(() => { const v = rng.int(5, 175); return v !== 90 && v; }), sin = rng.bool(), f = sin ? "sin" : "cos", v = sin ? 180 - t : 360 - t;
    return { params: { t, sin }, stem: `The angle $\\theta$ satisfies $\\${f}\\theta = \\${f} ${t}^\\circ$, where $0^\\circ \\le \\theta \\le 360^\\circ$ and $\\theta \\ne ${t}^\\circ$.`, parts: [
      P("Find the value of $\\theta$, in degrees.", 1, ans.int(v, mis(v, [sin ? 360 - t : 180 - t, `This angle has the opposite ${sin ? "sine" : "cosine"}.`], [180 + t, "Use the symmetry of the unit circle. This point is on the opposite side."])), sin ? "Two points on the unit circle with the same height are reflections of each other in the $y$-axis." : "Two points on the unit circle with the same $x$-coordinate are reflections of each other in the $x$-axis.", `$\\theta = ${sin ? 180 : 360}^\\circ - ${t}^\\circ = ${v}^\\circ$`)] };
  });
  add("t3-vary-special-triangle", 2, "3.5 3.2", "exact-triangle exact-special SL3.2.right-side", "exact-sides", "words", "Exact sides from a special angle", ({ rng }) => {
    const n = rng.int(2, 15), k = rng.pick([30, 60]), u = rng.pick([["cm", "centimetres"], ["m", "metres"]]), root3 = `${n}\\sqrt{3}`, near2 = k === 30 ? root3 : `${n}`, opp = k === 30 ? `${n}` : root3;
    return { params: { k, near: k === 30 ? n * Math.sqrt(3) : n }, stem: `In triangle $\\mathrm{ABC}$ there is a right angle at $\\mathrm{B}$, $\\mathrm{AB} = ${near2}\\text{ ${u[0]}}$ and $\\mathrm{B\\hat{A}C} = ${k}^\\circ$.`, parts: [
      P(`Find the exact length of $[\\mathrm{BC}]$, in ${u[1]}.`, 2, k === 30 ? ans.int(n) : ans.exact(n * Math.sqrt(3), root3), `$\\tan ${k}^\\circ = \\dfrac{\\mathrm{BC}}{${near2}}$ and $\\tan ${k}^\\circ = ${k === 30 ? "\\dfrac{1}{\\sqrt{3}}" : "\\sqrt{3}"}$`, `$\\mathrm{BC} = ${opp}$`),
      P(`Find the length of $[\\mathrm{AC}]$, in ${u[1]}.`, 2, ans.int(2 * n), `$\\cos ${k}^\\circ = \\dfrac{${near2}}{\\mathrm{AC}}$ and $\\cos ${k}^\\circ = ${k === 30 ? "\\dfrac{\\sqrt{3}}{2}" : "\\dfrac{1}{2}"}$`, `$\\mathrm{AC} = ${2 * n}$`)] };
  });
  add("t3-vary-count-triangles", 2, "3.5 3.2", "ambiguous-case SL3.2.sine-rule", "number-of-triangles", "words", "How many triangles are possible?", ({ rng }) => {
    const b = 2 * rng.int(3, 15), h = b / 2, k = rng.int(0, 3), a = [rng.int(2, h - 1), h, rng.int(h + 1, b - 1), rng.int(b, b + 9)][k], n = [0, 1, 2, 1][k], S = frac(h, a);
    return { params: { a, b }, stem: `A student tries to draw triangle $\\mathrm{ABC}$ with $\\mathrm{B\\hat{A}C} = 30^\\circ$, $\\mathrm{AC} = ${b}\\text{ cm}$ and $\\mathrm{BC} = ${a}\\text{ cm}$.`, parts: [
      P("Use the sine rule to find the value that $\\sin\\mathrm{A\\hat{B}C}$ would need to have.", 2, ans.frac(h, a), `$\\dfrac{\\sin\\mathrm{A\\hat{B}C}}{${b}} = \\dfrac{\\sin 30^\\circ}{${a}}$`, `$\\sin\\mathrm{A\\hat{B}C} = ${b} \\times ${frac(1, 2)} \\div ${a} = ${S}$`),
      P("Hence find the number of different triangles that fit this information.", 1, ans.int(n), [`The value $${S}$ is greater than $1$, so no triangle is possible. The answer is $0$.`, "The sine is $1$, so the angle is $90^\\circ$. There is only $1$ triangle.", "The sine is less than $1$, so the angle can be acute or obtuse. $[\\mathrm{BC}]$ is shorter than $[\\mathrm{AC}]$, so both angles fit and there are $2$ triangles.", "$[\\mathrm{BC}]$ is not shorter than $[\\mathrm{AC}]$, so the angle at $\\mathrm{B}$ is not larger than $30^\\circ$. Only the acute angle fits, so there is $1$ triangle."][k])] };
  });
  add("t3-vary-line-gradient-angle", 2, "3.5 2.1", "exact-special unit-circle SL2.1.gradient", "angle-of-a-line", "equation", "The angle between a line and the x-axis", ({ rng }) => {
    const t = rng.pick([30, 45, 60, 120, 135, 150]), c = rng.nonzero(-9, 9), G = { 30: "\\dfrac{1}{\\sqrt{3}}", 45: "", 60: "\\sqrt{3}", 120: "-\\sqrt{3}", 135: "-", 150: "-\\dfrac{1}{\\sqrt{3}}" }[t], down = t > 90, base = down ? 180 - t : t;
    return { params: { t, c }, stem: `The line $L$ has equation $y = ${G}x ${signed(c)}$. The angle $\\theta$ is measured anticlockwise from the positive $x$-axis to $L$, where $0^\\circ < \\theta < 180^\\circ$.`, parts: [
      P("Write down the exact value of $\\tan\\theta$.", 1, t % 90 === 45 ? ans.int(down ? -1 : 1) : ans.exact(Math.tan(t * RAD), G), "$\\tan\\theta$ is the gradient of the line."),
      P("Hence find the value of $\\theta$, in degrees.", 2, ans.int(t, mis(t, [base, "The gradient is negative, so the angle is obtuse."])), `The acute angle with ${down ? "the opposite" : "this"} tangent is $${base}^\\circ$.`, down ? `The tangent is negative, so $\\theta = 180^\\circ - ${base}^\\circ = ${t}^\\circ$.` : `The gradient is positive, so $\\theta = ${t}^\\circ$.`)] };
  });
  add("t3-vary-function-of-special", 2, "3.5 2.2", "exact-special related-angles SL2.2.evaluate-notation", "function-of-special-angles", "equation", "A function that uses exact values", ({ rng }) => {
    const f = rng.pick(["sin", "cos"]), a = 2 * rng.nonzero(-5, 6), c = rng.nonzero(-7, 7), s = rng.pick(f === "sin" ? [30, 150, 210, 330] : [60, 120, 240, 300]), t = rng.pick([90, 180, 270, 360]), F = (d) => Math.round(2 * Math[f](d * RAD)), v1 = (a * F(s)) / 2 + c, v2 = (a * F(t)) / 2 + c;
    return { params: { a, c, f, s, t }, stem: `Let $f(x) = ${a}\\${f} x ${signed(c)}$, where $x$ is in radians.`, parts: [
      P(`Find the value of $f\\left(${radTex(s)}\\right)$.`, 2, ans.int(v1), `$\\${f} ${radTex(s)} = ${frac(F(s), 2)}$`, `$${a} \\times ${bf(F(s), 2)} ${signed(c)} = ${num(v1)}$`),
      P(`Find the value of $f\\left(${radTex(t)}\\right)$.`, 2, ans.int(v2), `$\\${f} ${radTex(t)} = ${num(F(t) / 2)}$`, `$${a} \\times ${paren(F(t) / 2)} ${signed(c)} = ${num(v2)}$`)] };
  });
  add("t3-vary-two-triangles-exact", 3, "3.5 3.2 2.7", "ambiguous-case exact-triangle SL3.2.cosine-rule-side SL2.7.solve-equation", "both-side-lengths", "words", "Two triangles from the same information", ({ rng }) => {
    // the two lengths m and k are the roots of x^2 - cx + (c^2 - r^2) = 0
    const { m, k, r } = until(() => { const m = rng.int(1, 48), k = rng.int(m + 1, 80), r = Math.sqrt(m * m + m * k + k * k); return Number.isInteger(r) && m + k <= 85 && { m, k, r }; }), c = m + k, C0 = c * c - r * r, T = (k - m) * c, tex = (T % 4 === 0 ? (T === 4 ? "" : num(T / 4)) : frac(T, 4)) + "\\sqrt{3}";
    return { params: { c, r }, stem: `In triangle $\\mathrm{ABC}$, $\\mathrm{B\\hat{A}C} = 60^\\circ$, $\\mathrm{AB} = ${c}\\text{ cm}$ and $\\mathrm{BC} = ${r}\\text{ cm}$. Two different triangles fit this information. Let $\\mathrm{AC} = x\\text{ cm}$.`, parts: [
      P(`Show that $x^{2} - ${c}x + ${C0} = 0$.`, 2, ans.self(`$${num(r * r)} = x^{2} + ${num(c * c)} - ${c}x$`), `$${r}^{2} = x^{2} + ${c}^{2} - 2 \\times ${c} \\times x \\times \\cos 60^\\circ$ and $\\cos 60^\\circ = ${frac(1, 2)}$`, `$${num(r * r)} = x^{2} + ${num(c * c)} - ${c}x$, so $x^{2} - ${c}x + ${C0} = 0$.`),
      P("Find the smaller possible length of $[\\mathrm{AC}]$, in centimetres.", 2, ans.int(m), `$(x - ${m})(x - ${k}) = 0$`, `The smaller value is $x = ${m}$.`),
      P("Find the exact difference between the areas of the two triangles, in square centimetres.", 3, ans.exact((T * Math.sqrt(3)) / 4, tex), `The two values of $x$ are $${m}$ and $${k}$.`, `Each area is $\\dfrac{1}{2} \\times ${c} \\times x \\times \\sin 60^\\circ$, and $\\sin 60^\\circ = \\dfrac{\\sqrt{3}}{2}$.`, `The difference is $\\dfrac{1}{2} \\times ${c} \\times ${k - m} \\times \\dfrac{\\sqrt{3}}{2} = ${tex}$.`)] };
  });
  add("t3-vary-swinging-rod", 4, "3.5 3.2", "ambiguous-case SL3.2.sine-rule SL3.2.right-side", "two-positions-of-a-rod", "words", "Two positions for the end of a rod", ({ rng }) => {
    const { A, b, h, a, k, ob } = until(() => { const A = rng.int(25, 55), b = rng.int(30, 95), h = b * Math.sin(A * RAD), a = rng.int(Math.ceil(h) + 3, b), k = Math.sqrt(a * a - h * h), ob = 180 - Math.asin(h / a) / RAD; return a < b - 2 && b * Math.cos(A * RAD) - k > 5 && ![h, ob, 2 * k].some(edge) && { A, b, h, a, k, ob }; });
    return { params: { A, b, a }, stem: `A rod $[\\mathrm{PQ}]$ of length $${b}\\text{ cm}$ is fixed at $\\mathrm{P}$ to a straight horizontal rail. The angle between the rod and the rail is $${A}^\\circ$. A second rod $[\\mathrm{QR}]$ of length $${a}\\text{ cm}$ is joined to $\\mathrm{Q}$. Its other end $\\mathrm{R}$ can rest at two different points of the rail, both on the same side of $\\mathrm{P}$.`, parts: [
      P("Find the height of $\\mathrm{Q}$ above the rail, in centimetres.", 1, ans.sf(h), `$${b}\\sin ${A}^\\circ = ${sf(h)}$ ${SF3}`),
      P("Find the size of $\\mathrm{P\\hat{R}Q}$ when $\\mathrm{R}$ is at the point closer to $\\mathrm{P}$, in degrees.", 3, ans.sf(ob, 3, mis(ob, [180 - ob, "At the point closer to $\\mathrm{P}$ this angle is obtuse."])), `$\\dfrac{\\sin\\mathrm{P\\hat{R}Q}}{${b}} = \\dfrac{\\sin ${A}^\\circ}{${a}}$`, `The acute angle with this sine is $${sf(180 - ob, 5)}^\\circ$.`, `At the closer point the angle is obtuse: $180^\\circ - ${sf(180 - ob, 5)}^\\circ = ${sf(ob)}^\\circ$ ${SF3}.`),
      P("Find the distance between the two possible positions of $\\mathrm{R}$, in centimetres.", 3, ans.sf(2 * k), `The two positions and $\\mathrm{Q}$ form an isosceles triangle with two sides of length $${a}\\text{ cm}$.`, `Half of its base is $\\sqrt{${a}^{2} - ${sf(h, 5)}^{2}} = ${sf(k, 5)}$.`, `The distance is $2 \\times ${sf(k, 5)} = ${sf(2 * k)}$ ${SF3}.`)] };
  });

  // ======== 3.6 Identities and double angles ========
  add("t3-vary-pythagorean-direct", 1, "3.6", "ratio-from-ratio", "second-ratio-acute", "equation", "From one ratio to the other for an acute angle", ({ rng }) => {
    const [a0, b0, c0] = trip(rng), w = rng.pick(["\\theta", "x", "\\alpha"]), sin = rng.bool(), f = sin ? "sin" : "cos", g = sin ? "cos" : "sin", W = w === "x" ? " x" : w;
    return { params: { a: a0, c: c0, sin }, stem: `The angle $${w}$ is acute and $\\${f}${W} = ${frac(a0, c0)}$.`, parts: [
      P(`Find the value of $\\${g}${W}$.`, 2, ans.frac(b0, c0, mis(b0 / c0, [(c0 - a0) / c0, "Square the ratios first: the sum of the squares is $1$."])), `$\\${g}^{2}${W} = 1 - \\left(${frac(a0, c0)}\\right)^{2} = ${frac(b0 * b0, c0 * c0)}$`, `The angle is acute, so $\\${g}${W} = ${frac(b0, c0)}$.`)] };
  });
  add("t3-vary-constant-expression", 1, "3.6", "simplify", "value-of-an-identity", "equation", "An expression that never changes", ({ rng }) => {
    const k = rng.int(2, 12), c = until(() => { const v = rng.nonzero(-9, 9); return v !== -k && v; }), n = rng.int(2, 9), x = rng.int(11, 79);
    return { params: { k, c, n, x }, stem: `Let $f(\\theta) = ${k}\\sin^{2}\\theta + ${k}\\cos^{2}\\theta ${signed(c)}$ and $g(\\theta) = ${n + k} - ${k}\\sin^{2}\\theta - ${k}\\cos^{2}\\theta$.`, parts: [
      P(`Find the value of $f(${x}^\\circ)$.`, 1, ans.int(k + c), `$${k}\\left(\\sin^{2} ${x}^\\circ + \\cos^{2} ${x}^\\circ\\right) ${signed(c)} = ${k} ${signed(c)} = ${num(k + c)}$`),
      P(`Find the value of $g(${x}^\\circ)$.`, 1, ans.int(n, mis(n, [n + 2 * k, "Both squared terms are subtracted."])), `$${n + k} - ${k}\\left(\\sin^{2} ${x}^\\circ + \\cos^{2} ${x}^\\circ\\right) = ${n + k} - ${k} = ${n}$`)] };
  });
  add("t3-vary-double-from-both", 1, "3.6", "double-angle-values", "double-from-both-ratios", "equation", "Use a double-angle formula once", ({ rng }) => {
    const [a, b, c] = trip(rng), s = rng.sign(), k = rng.bool(), v = k ? (2 * a * b * s) / c / c : (b * b - a * a) / c / c;
    return { params: { a, b: s * b, k }, stem: `An angle $\\theta$ has $\\sin\\theta = ${frac(a, c)}$ and $\\cos\\theta = ${frac(s * b, c)}$.`, parts: [
      k ? P("Find the value of $\\sin 2\\theta$.", 2, ans.frac(2 * a * b * s, c * c, mis(v, [(2 * a) / c, "Doubling the angle does not double the sine."], [v / 2, "Do not forget the factor of two."])), "$\\sin 2\\theta = 2\\sin\\theta\\cos\\theta$", `$= 2 \\times ${frac(a, c)} \\times ${bf(s * b, c)} = ${frac(2 * a * b * s, c * c)}$`) : P("Find the value of $\\cos 2\\theta$.", 2, ans.frac(b * b - a * a, c * c, mis(v, [(2 * s * b) / c, "Doubling the angle does not double the cosine."], [-v, "The formula is $\\cos^{2}\\theta - \\sin^{2}\\theta$, in this order."])), "$\\cos 2\\theta = \\cos^{2}\\theta - \\sin^{2}\\theta$", `$= ${frac(b * b, c * c)} - ${frac(a * a, c * c)} = ${frac(b * b - a * a, c * c)}$`)] };
  });
  add("t3-vary-tangent-as-quotient", 1, "3.6", "ratio-from-ratio", "tangent-from-an-equation", "equation", "Find the tangent from sine and cosine", ({ rng }) => {
    const { p, q } = until(() => { const p = rng.nonzero(-9, 9), q = rng.int(2, 9); return Math.abs(p) !== q && gcd(Math.abs(p), q) === 1 && { p, q }; });
    return { params: { p, q }, stem: `An angle $\\theta$ satisfies $${q}\\sin\\theta = ${coef(p, "\\cos\\theta")}$.`, parts: [
      P("Find the value of $\\tan\\theta$.", 1, ans.frac(p, q, mis(p / q, [q / p, "Divide both sides by $\\cos\\theta$ and by the number in front of $\\sin\\theta$."])), `Divide both sides by $\\cos\\theta$: $${q}\\tan\\theta = ${num(p)}$.`, `$\\tan\\theta = ${frac(p, q)}$`)] };
  });
  add("t3-vary-greatest-by-double-angle", 2, "3.6 2.2", "simplify double-angle-values SL2.2.range", "greatest-value-of-a-product", "equation", "Greatest value after a double angle", ({ rng }) => {
    const a = rng.int(2, 9), k = 2 * a, c = rng.nonzero(-9, 9), n = rng.int(1, 4), X = n === 1 ? " x" : ` ${n}x`;
    return { params: { k, c, n }, stem: `Let $f(x) = ${k}\\sin${X}\\cos${X} ${signed(c)}$, for $x \\in \\mathbb{R}$, where $x$ is in radians.`, parts: [
      P(`The function can be written as $f(x) = a\\sin ${2 * n}x ${signed(c)}$. Find the value of $a$.`, 1, ans.int(a, mis(a, [k, "The formula is $\\sin 2\\theta = 2\\sin\\theta\\cos\\theta$, so one factor of two is used."])), `$2\\sin${X}\\cos${X} = \\sin ${2 * n}x$, so $${k}\\sin${X}\\cos${X} = ${a}\\sin ${2 * n}x$.`),
      P("Find the greatest value of $f(x)$.", 1, ans.int(a + c, mis(a + c, [k + c, "The sine and the cosine cannot both be equal to one at the same time."])), `The greatest value of $\\sin ${2 * n}x$ is $1$, so the greatest value of $f(x)$ is $${a} ${signed(c)} = ${num(a + c)}$.`),
      P("Find the smallest positive value of $x$ at which $f(x)$ has its greatest value.", 2, pi(1, 4 * n), `$\\sin ${2 * n}x = 1$ first when $${2 * n}x = \\dfrac{\\pi}{2}$.`, `$x = ${piFrac(1, 4 * n)}$`)] };
  });
  add("t3-vary-identity-error", 2, "3.6 1.6", "simplify", "find-the-mistake", "table", "Find the mistake in a trigonometric simplification", ({ rng }) => {
    // correct: m(2c^2 - 1) + n c^2 = (2m + n)c^2 - m = (m + n) - (2m + n)s^2
    const m = rng.int(2, 9), n = rng.int(2, 9), e = rng.int(1, 3), who = rng.pick(NAMES), A2 = e === 1 ? m + n : 2 * m + n, B2 = e === 2 ? -1 : -m, K3 = e === 3 ? 1 : A2, tN = m + n;
    const lines = [`${m}\\left(${e === 1 ? "" : "2"}\\cos^{2} x - 1\\right) + ${n}\\cos^{2} x`, `${A2}\\cos^{2} x ${signed(B2)}`, `${A2 + B2} - ${coef(K3, "\\sin^{2} x")}`], codes = [`${m}*(${e === 1 ? 1 : 2}*c*c-1)+${n}*c*c`, `${A2}*c*c+(${B2})`, `${A2 + B2}-${K3}*s*s`];
    const why = ["The identity is $\\cos 2x = 2\\cos^{2} x - 1$. The factor of $2$ is missing.", `The whole bracket is multiplied by $${m}$, so the constant term is $-${m}$, not $-1$.`, `$\\cos^{2} x = 1 - \\sin^{2} x$, and all of this is multiplied by $${A2}$.`][e - 1];
    return { params: { m, n, codes }, stem: `${who} tries to write $${m}\\cos 2x + ${n}\\cos^{2} x$ in terms of $\\sin^{2} x$ only. The working has one mistake.`, table: { head: ["Line", "Working"], rows: lines.map((l, i) => [M(i + 1), M(l)]) }, parts: [
      P("In which line does the mistake happen?", 1, ans.choice(rng, O(`Line $${e}$`, e), [1, 2, 3].filter((i) => i !== e).map((i) => O(`Line $${i}$`, i, i < e ? "This line is correct." : "The mistake is in an earlier line."))), why),
      P(`The correct answer has the form $${tN} - k\\sin^{2} x$. Find the value of $k$.`, 2, ans.int(2 * m + n), `$${m}\\left(1 - 2\\sin^{2} x\\right) + ${n}\\left(1 - \\sin^{2} x\\right)$`, `$= ${tN} - ${2 * m + n}\\sin^{2} x$, so $k = ${2 * m + n}$.`)] };
  });
  add("t3-vary-double-angle-twice", 3, "3.6", "double-angle-values ratio-from-ratio", "four-times-the-angle", "equation", "Use a double-angle formula twice", ({ rng }) => {
    const { n, d } = until(() => { const d = rng.int(2, 6), n = rng.int(1, d * d - 1); return gcd(n, d) === 1 && !Number.isInteger(Math.sqrt(n)) && 2 * n !== d * d && { n, d }; }), D = d * d, c2 = D - 2 * n, D2 = D * D, s2 = D2 - c2 * c2, c4 = 2 * c2 * c2 - D2, up = c2 > 0, o = { acute: O("acute", "acute", "Look at the sign of $\\cos 2\\theta$."), obtuse: O("obtuse", "obtuse", "Look at the sign of $\\cos 2\\theta$."), right: O("a right angle", "right", "The cosine of a right angle is zero.") }, r = up ? "acute" : "obtuse";
    return { params: { n, d }, stem: `The angle $\\theta$ is acute and $\\sin\\theta = \\dfrac{${fmt.surd(n)}}{${d}}$.`, parts: [
      P("Find the value of $\\cos 2\\theta$.", 2, ans.frac(c2, D), "$\\cos 2\\theta = 1 - 2\\sin^{2}\\theta$", `$= 1 - 2 \\times ${frac(n, D)} = ${frac(c2, D)}$`),
      P("What type of angle is $2\\theta$?", 1, ans.choice(rng, o[r], Object.values(o).filter((x) => x.value !== r)), "$\\theta$ is acute, so $2\\theta$ is between $0^\\circ$ and $180^\\circ$.", `$\\cos 2\\theta$ is ${up ? "positive, so $2\\theta$ is acute" : "negative, so $2\\theta$ is obtuse"}.`),
      P("Find the value of $\\cos 4\\theta$.", 2, ans.frac(c4, D2), "$\\cos 4\\theta = 2\\cos^{2} 2\\theta - 1$", `$= 2 \\times ${frac(c2 * c2, D2)} - 1 = ${frac(c4, D2)}$`),
      P("Find the value of $\\sin^{2} 2\\theta$.", 1, ans.frac(s2, D2), `$1 - \\cos^{2} 2\\theta = 1 - ${frac(c2 * c2, D2)} = ${frac(s2, D2)}$`)] };
  });
  add("t3-vary-half-of-an-angle", 3, "3.6 3.2", "double-angle-values SL3.2.cosine-rule-angle", "half-of-a-triangle-angle", "words", "Half of an angle in a triangle", ({ rng }) => {
    // cos 2θ from the three sides, then cos²θ = n/d²
    const { a, b, c, n, d } = until(() => { const a = rng.int(3, 14), b = rng.int(3, 14), c = rng.int(3, 20), t = (a + b) ** 2 - c * c, u = 4 * a * b, g = gcd(Math.abs(t), u); return a < b && c < a + b && c > b - a && c * c !== a * a + b * b && Number.isInteger(Math.sqrt(u / g)) && !Number.isInteger(Math.sqrt(t / g)) && { a, b, c, n: t / g, d: Math.sqrt(u / g) }; }), N = a * a + b * b - c * c, D2 = 2 * a * b, tex = `\\dfrac{${fmt.surd(n)}}{${d}}`;
    return { params: { a, b, c }, stem: `In triangle $\\mathrm{ABC}$, $\\mathrm{AB} = ${a}\\text{ cm}$, $\\mathrm{AC} = ${b}\\text{ cm}$, $\\mathrm{BC} = ${c}\\text{ cm}$ and $\\mathrm{B\\hat{A}C} = 2\\theta$.`, parts: [
      P("Find the exact value of $\\cos 2\\theta$.", 2, ans.frac(N, D2), `$\\cos 2\\theta = \\left(${a}^{2} + ${b}^{2} - ${c}^{2}\\right) \\div (2 \\times ${a} \\times ${b})$`, `$= ${frac(N, D2)}$`),
      P("Hence find the exact value of $\\cos\\theta$.", 3, ans.exact(Math.sqrt(n) / d, tex), `$2\\cos^{2}\\theta - 1 = ${frac(N, D2)}$`, `$\\cos^{2}\\theta = ${frac(n, d * d)}$`, `$2\\theta$ is less than $180^\\circ$, so $\\theta$ is acute and $\\cos\\theta = ${tex}$.`),
      P("Find the exact value of $\\sin^{2}\\theta$.", 1, ans.frac(d * d - n, d * d), `$1 - \\cos^{2}\\theta = 1 - ${frac(n, d * d)} = ${frac(d * d - n, d * d)}$`)] };
  });
  add("t3-vary-two-launch-angles", 4, "3.6 3.8", "double-angle-values simplify SL3.8.solve-basic", "launch-angles-for-a-distance", "words", "Two angles that give the same distance", ({ rng }) => {
    const { k, R, t1, a, v } = until(() => { const k = rng.int(20, 90), R = rng.int(Math.ceil(k * 0.45), Math.floor(k * 0.93)), t1 = Math.asin(R / k) / 2 / RAD, a = rng.int(12, 78), v = k * Math.sin(2 * a * RAD); return ![t1, 90 - t1, v].some(edge) && Math.abs(a - 45) > 5 && { k, R, t1, a, v }; }), c = rng.pick([["ball", "kicked"], ["ball", "thrown"], ["stone", "thrown"]]);
    return { params: { k, R, a }, stem: `A ${c[0]} is ${c[1]} from horizontal ground at an angle $\\theta$ to the ground. The horizontal distance that it travels, in metres, is modelled by $d(\\theta) = ${2 * k}\\sin\\theta\\cos\\theta$, for $0^\\circ < \\theta < 90^\\circ$.`, parts: [
      P(`Find $d(${a}^\\circ)$.`, 1, ans.sf(v), `$${2 * k} \\times \\sin ${a}^\\circ \\times \\cos ${a}^\\circ = ${sf(v)}$ ${SF3}`),
      P("Find the greatest possible distance, in metres.", 1, ans.int(k, mis(k, [2 * k, "Write the model with $\\sin 2\\theta$ first."])), `$d(\\theta) = ${k}\\sin 2\\theta$, and the greatest value of $\\sin 2\\theta$ is $1$.`),
      P(`Find the smaller angle, in degrees, for which the distance is $${R}\\text{ m}$.`, 2, ans.sf(t1), `$${k}\\sin 2\\theta = ${R}$, so $2\\theta = ${sf(2 * t1, 5)}^\\circ$.`, `$\\theta = ${sf(t1)}^\\circ$ ${SF3}`),
      P(`Find the larger angle, in degrees, for which the distance is $${R}\\text{ m}$.`, 2, ans.sf(90 - t1), `The other solution is $2\\theta = 180^\\circ - ${sf(2 * t1, 5)}^\\circ = ${sf(180 - 2 * t1, 5)}^\\circ$.`, `$\\theta = ${sf(90 - t1)}^\\circ$ ${SF3}`)] };
  });

  // ======== 3.7 Graphs and models ========
  add("t3-vary-period-direct", 1, "3.7", "read-features", "period-from-the-coefficient", "equation", "The period from the coefficient of x", ({ rng }) => {
    const kind = rng.pick(["deg", "rad", "half"]), f = rng.pick(["sin", "cos"]), b = kind === "deg" ? rng.pick([2, 3, 4, 5, 6, 8, 9, 10, 12]) : rng.int(2, 12), a = rng.int(2, 9), c = rng.nonzero(-6, 6), arg = kind === "half" ? `\\left(\\dfrac{x}{${b}}\\right)` : `(${b}x)`, [n, d] = kind === "half" ? [2 * b, 1] : [2, b], v = (n * Math.PI) / d;
    return { params: { b, kind }, stem: `Let $f(x) = ${a}\\${f}${arg} ${signed(c)}$, where $x$ is in ${kind === "deg" ? "degrees" : "radians"}.`, parts: [
      kind === "deg" ? P("Find the period of $f$, in degrees.", 1, ans.int(360 / b, mis(360 / b, [360 * b, "Divide by the coefficient of $x$."], [180 / b, "One full cycle of sine or cosine is $360^\\circ$."])), `$360^\\circ \\div ${b} = ${360 / b}^\\circ$`) : P("Find the exact period of $f$.", 1, pi(n, d, mis(v, [kind === "half" ? (2 * Math.PI) / b : 2 * Math.PI * b, "Divide $2\\pi$ by the coefficient of $x$."])), `The coefficient of $x$ is $${kind === "half" ? frac(1, b) : b}$, so the period is $2\\pi \\div ${kind === "half" ? frac(1, b) : b} = ${piFrac(n, d)}$.`)] };
  });
  add("t3-vary-amplitude-from-extremes", 1, "3.7", "read-features equation-from-graph", "amplitude-and-axis-from-extremes", "words", "Amplitude and axis from greatest and least values", ({ rng }) => {
    const c = rng.pick([["The depth of water in a harbour goes up and down like a sine wave", 1], ["The height of a seat on a wheel goes up and down like a cosine wave", 1], ["A function $f$ has the form $f(x) = a\\sin x + d$, where $a > 0$", 0]]), { a, d } = until(() => { const a = rng.int(1, 20), d = c[1] ? a + rng.int(1, 20) : rng.nonzero(-12, 12); return a !== d && { a, d }; }), hi = d + a, lo = d - a, m = c[1] ? " metres" : "", In = c[1] ? ", in metres" : "";
    return { params: { hi, lo }, stem: `${c[0]}. Its greatest value is $${num(hi)}$${m} and its least value is $${num(lo)}$${m}.`, parts: [
      P(`Find the amplitude${In}.`, 1, ans.int(a, mis(a, [hi - lo, "The amplitude is half of the difference."])), `Half of the difference is $\\left(${num(hi)} - ${paren(lo)}\\right) \\div 2 = ${a}$.`),
      P(c[1] ? "The principal axis is at a height of $d$ metres. Find the value of $d$." : "The principal axis is $y = d$. Find the value of $d$.", 1, ans.int(d), `The axis is halfway between the two values: $\\left(${num(hi)} + ${paren(lo)}\\right) \\div 2 = ${num(d)}$.`)] };
  });
  add("t3-vary-which-circular-function", 1, "3.7", "read-features sketch", "function-from-its-description", "words", "Which function fits the description?", ({ rng }) => {
    const k = rng.int(2, 9), F = { sin: `${k}\\sin x`, cos: `${k}\\cos x`, tan: `${k}\\tan x`, msin: `-${k}\\sin x`, mcos: `-${k}\\cos x` };
    const q = rng.pick([["cos", `Its graph has a maximum point at $\\left(0,\\, ${k}\\right)$ and its period is $2\\pi$.`, "sin tan mcos", "max0"], ["sin", `Its graph passes through the origin and first goes up as $x$ increases from $0$. It has a greatest value of $${k}$.`, "cos tan msin", "up"], ["tan", "Its graph passes through the origin and has a vertical asymptote at $x = \\dfrac{\\pi}{2}$.", "cos sin msin", "asym"], ["msin", `Its graph passes through the origin and first goes down as $x$ increases from $0$. It has a least value of $-${k}$.`, "sin mcos tan", "down"], ["mcos", `Its graph has a minimum point at $\\left(0,\\, -${k}\\right)$ and its period is $2\\pi$.`, "cos msin tan", "min0"], ["tan", "Its period is $\\pi$ and it has no greatest value.", "sin cos mcos", "asym"]]);
    const why = { sin: "This function is $0$ at $x = 0$ and then goes up to its greatest value.", cos: "This function has its greatest value at $x = 0$.", tan: "This function has no greatest value and no least value.", msin: "This function is $0$ at $x = 0$ and then goes down to its least value.", mcos: "This function has its least value at $x = 0$." }, o = (c) => O(M(`f(x) = ${F[c]}`), c, why[c]);
    return { params: { k, clue: q[3] }, stem: `A function $f$ is described here, where $x$ is in radians. ${q[1]}`, parts: [P("Which function is it?", 1, ans.choice(rng, o(q[0]), q[2].split(" ").map(o)), why[q[0]], `Only $f(x) = ${F[q[0]]}$ fits the whole description.`)] };
  });
  add("t3-vary-match-wave", 1, "3.7", "equation-from-graph read-features", "equation-of-a-drawn-wave", "graph", "Match a wave to its equation", ({ rng }) => {
    const { f, a, d } = until(() => { const a = rng.int(1, 4), d = rng.nonzero(-3, 3); return a !== Math.abs(d) && { f: rng.pick(["sin", "cos"]), a, d }; }), s = rng.sign(), g = f === "sin" ? "cos" : "sin", o = (n, u, v, why) => O(M(`y = ${coef(u, `\\${n} x`)} ${signed(v)}`), [n, u, v], why);
    return { params: {}, graph: { x: [-7, 7], y: [-8, 8], xStep: 1, yStep: 1, functions: [{ fn: { type: "trig", name: f, a: s * a, b: 1, c: 0, d } }], xLabel: "x", yLabel: "y", alt: "A wave drawn on a grid" }, stem: "The diagram shows a wave, where $x$ is in radians. The greatest value and the least value of $y$ are integers.", parts: [
      P("Which equation matches the wave?", 1, ans.choice(rng, o(f, s * a, d), [o(g, s * a, d, "Look at the height of the graph at $x = 0$."), o(f, -s * a, d, f === "sin" ? "Look at whether the graph goes up or down just after $x = 0$." : "Look at whether $x = 0$ gives a maximum or a minimum."), o(f, s * Math.abs(d), Math.sign(d) * a, "The amplitude and the height of the principal axis have changed places.")]), `The greatest value is $${num(d + a)}$ and the least value is $${num(d - a)}$, so the principal axis is $y = ${num(d)}$ and the amplitude is $${a}$.`, f === "sin" ? `At $x = 0$ the graph is on its principal axis and goes ${s > 0 ? "up, so it is a sine curve" : "down, so it is a reflected sine curve"}.` : `At $x = 0$ the graph has a ${s > 0 ? "maximum, so it is a cosine curve" : "minimum, so it is a reflected cosine curve"}.`)] };
  });
  add("t3-vary-water-level-exact", 2, "3.7 3.5", "model-context SL3.5.exact-special", "value-and-time-in-a-model", "words", "Exact values in a water-level model", ({ rng }) => {
    const a = 2 * rng.int(1, 4), d = a + rng.int(2, 9), p = rng.pick([6, 12, 24]), k = rng.pick([1, 2, 4, 5]), t = (k * p) / 6, c = [0, 1, -1, 0, -1, 1][k], w = piFrac(k, 3), B = piFrac(2, p), q = rng.pick([["The depth of water in a harbour, in metres,", "midnight", "depth"], ["The height of water in a lock, in metres,", "noon", "height"]]);
    return { params: { a, d, p, t }, stem: `${q[0]} is modelled by $h(t) = ${a}\\cos\\left(${B === "\\pi" ? "\\pi " : B}t\\right) + ${d}$, where $t$ is the time in hours after ${q[1]}.`, parts: [
      P(`Find $h(${t})$.`, 2, ans.int((a * c) / 2 + d), `$${B} \\times ${t} = ${w}$ and $\\cos ${w} = ${frac(c, 2)}$`, `$h(${t}) = ${a} \\times ${bf(c, 2)} + ${d} = ${(a * c) / 2 + d}$`),
      P(`The first time after ${q[1]} at which the ${q[2]} is least is $t = T$. Find the value of $T$.`, 2, ans.int(p / 2, mis(p / 2, [p, "That is the time of the next greatest value."])), "The value is least when the cosine is $-1$.", `$${B}T = \\pi$, so $T = ${p / 2}$.`)] };
  });
  add("t3-vary-shift-and-stretch", 2, "3.7", "transformations read-features", "maximum-after-transformations", "equation", "Where does a shifted wave have its maximum?", ({ rng }) => {
    const [n, d] = rng.pick([[1, 6], [1, 4], [1, 3], [1, 5], [2, 5], [1, 8], [3, 8], [1, 12], [5, 12]]), a = rng.int(2, 9), k = rng.sign(), c = until(() => { const v = rng.nonzero(-9, 9); return v !== -a && v; }), S = piFrac(n, d);
    return { params: { a, s: (k * n * Math.PI) / d, c }, stem: `The graph of $y = \\sin x$, where $x$ is in radians, is stretched vertically with scale factor $${a}$. It is then translated by $${S}$ to the ${k > 0 ? "right" : "left"} and by $${Math.abs(c)}$ ${c > 0 ? "upwards" : "downwards"}. The new graph is $y = g(x)$.`, parts: [
      P("Write down the greatest value of $g(x)$.", 1, ans.int(a + c), `The amplitude is $${a}$ and the principal axis is $y = ${num(c)}$, so the greatest value is $${a} ${signed(c)} = ${num(a + c)}$.`),
      P("Find the smallest positive value of $x$ at which $g(x)$ has its greatest value.", 2, pi(d + 2 * k * n, 2 * d), "The graph of $y = \\sin x$ has a maximum at $x = \\dfrac{\\pi}{2}$, and the vertical stretch does not change this value of $x$.", `The translation gives $x = \\dfrac{\\pi}{2} ${k > 0 ? "+" : "-"} ${S} = ${piFrac(d + 2 * k * n, 2 * d)}$.`)] };
  });
  add("t3-vary-yearly-model", 4, "3.7 3.8", "model-context equation-from-graph SL3.8.graphical", "model-from-two-extremes", "words", "Build a yearly model from its extremes, then use it", ({ rng }) => {
    const { mx, mn, t0, p, u, L, w, f, c, a, d } = until(() => {
      const c = rng.pick([["The number of hours of daylight in a town", "days", 365, () => [rng.int(140, 180) / 10, rng.int(60, 100) / 10], () => rng.int(165, 178)], ["The mean temperature in a town, in degrees Celsius,", "months", 12, () => [rng.int(18, 32), rng.int(-6, 8)], () => rng.int(5, 8)], ["The number of customers in a shop, in hundreds,", "weeks", 52, () => [rng.int(40, 80), rng.int(8, 30)], () => rng.int(24, 34)]]);
      const [mx, mn] = c[3](), t0 = c[4](), p = c[2], u = rng.int(1, p - 1), a = tidy((mx - mn) / 2), d = tidy((mx + mn) / 2), f = (t) => a * Math.cos((2 * Math.PI * (t - t0)) / p) + d, L = Math.round(mn + (mx - mn) * rng.pick([0.6, 0.7, 0.75, 0.8])), w = (p / Math.PI) * Math.acos((L - d) / a);
      return Math.abs(f(u)) > 1 && Math.abs(u - t0) > p / 12 && !edge(f(u)) && L < mx && L > d && t0 - w / 2 > 0 && t0 + w / 2 < p && !edge(w) && { mx, mn, t0, p, u, L, w, f, c, a, d };
    });
    return { params: { mx, mn, t0, p, u, L }, stem: `${c[0]} is modelled by $f(t) = a\\cos\\left(b(t - ${t0})\\right) + d$. Here $t$ is the time in ${c[1]} from the start of a year of $${p}$ ${c[1]}, and $a > 0$, $b > 0$. The period is one year, the greatest value is $${num(mx)}$ and the least value is $${num(mn)}$.`, parts: [
      P("Write down the value of $a$.", 1, ans.dec(a), `$\\left(${num(mx)} - ${paren(mn)}\\right) \\div 2 = ${num(a)}$`),
      P("Write down the value of $d$.", 1, ans.dec(d), `$\\left(${num(mx)} + ${paren(mn)}\\right) \\div 2 = ${num(d)}$`),
      P("Find the exact value of $b$.", 1, pi(2, p), `$b = 2\\pi \\div ${p} = ${piFrac(2, p)}$`),
      P(`Find $f(${u})$.`, 1, ans.sf(f(u)), `With the calculator in radians, $f(${u}) = ${sf(f(u))}$ ${SF3}.`),
      P(`For part of the year, $f(t) > ${L}$. Find the length of this time, in ${c[1]}.`, 3, ans.sf(w), `Graph $y = f(t)$ and $y = ${L}$ for $0 \\le t \\le ${p}$.`, `They meet at $t = ${sf(t0 - w / 2, 5)}$ and $t = ${sf(t0 + w / 2, 5)}$.`, `$${sf(t0 + w / 2, 5)} - ${sf(t0 - w / 2, 5)} = ${sf(w)}$ ${SF3}`)] };
  });

  // ======== 3.8 Trigonometric equations ========
  add("t3-vary-other-solution", 1, "3.8", "solve-basic", "second-solution-from-the-first", "equation", "Find the second solution from the first", ({ rng }) => {
    const f = rng.pick(["sin", "cos", "tan"]), x1 = tidy(until(() => { const v = rng.int(10, 80); return v !== 45 && v; }) + rng.int(1, 9) / 10), R = { sin: tidy(180 - x1), cos: -x1, tan: tidy(x1 - 180) }, v = R[f];
    return { params: { f, x1 }, stem: `The equation $\\${f} x = k$, where $k$ is a positive constant, has exactly two solutions for $-180^\\circ \\le x \\le 180^\\circ$. One solution is $x = ${num(x1)}^\\circ$.`, parts: [
      P("Find the other solution, in degrees.", 1, ans.dec(v, mis(v, [R.sin, "This is the rule for the sine."], [R.cos, "This is the rule for the cosine."], [R.tan, "This is the rule for the tangent."])), { sin: `The sine curve is symmetrical about $x = 90^\\circ$, so the other solution is $180^\\circ - ${num(x1)}^\\circ = ${num(v)}^\\circ$.`, cos: `The cosine curve is symmetrical about the $y$-axis, so the other solution is $${num(v)}^\\circ$.`, tan: `The tangent repeats every $180^\\circ$, so the other solution is $${num(x1)}^\\circ - 180^\\circ = ${num(v)}^\\circ$.` }[f])] };
  });
  add("t3-vary-how-many-solutions", 1, "3.8", "graphical solve-basic", "number-of-solutions", "equation", "How many solutions does it have?", ({ rng }) => {
    const { n, d } = until(() => { const d = rng.int(2, 9), n = rng.int(1, d + 3); return gcd(n, d) === 1 && n !== d && { n, d }; }), f = rng.pick(["sin", "cos"]), k = rng.int(1, 3), s = rng.sign(), big = n > d;
    return { params: { f, v: (s * n) / d, k }, stem: `Consider the equation $${d}\\${f} x = ${num(s * n)}$, for $0 < x < ${2 * k}\\pi$, where $x$ is in radians.`, parts: [
      P("Write down the number of solutions.", 1, ans.int(big ? 0 : 2 * k), `$\\${f} x = ${frac(s * n, d)}$`, big ? `This is ${s > 0 ? "greater than $1$" : "less than $-1$"}, so there are $0$ solutions.` : `This is between $-1$ and $1$, so there are $2$ solutions in each full period. The interval has $${k}$ full period${k > 1 ? "s" : ""}, so there are $${2 * k}$ solutions.`)] };
  });
  add("t3-vary-missed-solution", 1, "3.8", "solve-basic compound-angle", "solution-that-is-missing", "words", "Solutions have been missed", ({ rng }) => {
    const { b, t } = until(() => { const b = rng.pick([2, 3]), t = rng.int(3, 28) * b; return t < 85 && t !== 45 && { b, t }; }), who = rng.pick(NAMES), x1 = t / b, last = (t + 180 * (b - 1)) / b;
    return { params: { b, t }, stem: `${who} solves $\\tan ${b}x = \\tan ${t}^\\circ$ for $0^\\circ \\le x \\le 180^\\circ$, and writes only one solution, $x = ${x1}^\\circ$.`, parts: [
      P(b === 2 ? "Find the solution that is missing, in degrees." : "Find the largest solution in this interval, in degrees.", 2, ans.int(last, mis(last, [x1 + 180, `Add the period to $${b}x$ before you divide.`])), b === 2 ? `$2x = ${t}^\\circ$ or $2x = ${t}^\\circ + 180^\\circ = ${t + 180}^\\circ$` : `$3x$ can be $${t}^\\circ$, $${t + 180}^\\circ$ or $${t + 360}^\\circ$.`, `$x = ${t + 180 * (b - 1)}^\\circ \\div ${b} = ${last}^\\circ$`)] };
  });
  add("t3-vary-isolate-first", 1, "3.8", "solve-basic", "acute-solution-after-rearranging", "equation", "Rearrange, then solve for an acute angle", ({ rng }) => {
    const [f, t, h] = rng.pick([["sin", 30, 2], ["cos", 60, 2], ["tan", 45, 1]]), { a, c } = until(() => { const a = h * rng.int(2, 7), c = rng.nonzero(-9, 9); return a / h + c && { a, c }; }), v = a / h + c;
    return { params: { f, a, c, v }, stem: `The angle $x$ is acute and $${a}\\${f} x ${signed(c)} = ${num(v)}$.`, parts: [
      P("Find the value of $x$, in degrees.", 2, ans.int(t), `$${a}\\${f} x = ${num(v - c)}$, so $\\${f} x = ${frac(1, h)}$.`, `$x = ${t}^\\circ$`)] };
  });
  add("t3-vary-sine-equals-cosine", 2, "3.8 3.6", "solve-basic SL3.6.ratio-from-ratio", "solve-by-dividing", "equation", "Turn sine and cosine into a tangent", ({ rng }) => {
    // [acute angle, coefficient of sine, coefficient of cosine]; "r" stands for the root of 3
    const [t, l, r] = rng.pick([[30, "r", 1], [60, 1, "r"], [45, 1, 1], [30, 3, "r"], [60, "r", 3]]), s = rng.sign(), k = rng.int(1, 7), C = (x) => (x === "r" ? `${k === 1 ? "" : k}\\sqrt{3}` : k * x === 1 ? "" : `${k * x}`), V = (x) => (x === "r" ? Math.sqrt(3) : x) * k, tanT = { 30: "\\dfrac{1}{\\sqrt{3}}", 45: "1", 60: "\\sqrt{3}" }[t], x1 = s > 0 ? t : 180 - t;
    return { params: { l: V(l), r: s * V(r) }, stem: `Consider the equation $${C(l)}\\sin x = ${s < 0 ? "-" : ""}${C(r)}\\cos x$, for $0 \\le x \\le 2\\pi$.`, parts: [
      P("Find the exact value of the smaller solution, in radians.", 3, radAns(x1), "$\\cos x = 0$ gives no solutions here, so divide both sides by $\\cos x$.", `$\\tan x = ${s < 0 ? "-" : ""}${tanT}$`, s > 0 ? `$x = ${radTex(x1)}$` : `The acute angle with the opposite tangent is $${radTex(t)}$, so $x = \\pi - ${radTex(t)} = ${radTex(x1)}$.`),
      P("Find the exact value of the larger solution, in radians.", 1, radAns(x1 + 180), `The tangent has period $\\pi$: $x = ${radTex(x1)} + \\pi = ${radTex(x1 + 180)}$.`)] };
  });
  add("t3-vary-times-from-a-model", 2, "3.8 3.7", "graphical solve-basic SL3.7.model-context", "two-times-for-a-level", "words", "Find two times from a model", ({ rng }) => {
    const { a, d, p, L, t1, t2 } = until(() => { const a = rng.int(3, 12), d = a + rng.int(1, 12), p = rng.pick([6, 8, 10, 12, 16, 20, 24]), L = d + rng.int(1, a - 1), s = (L - d) / a, t1 = (Math.asin(s) * p) / 2 / Math.PI, t2 = p / 2 - t1; return s < 0.95 && s !== 0.5 && ![t1, t2].some(edge) && { a, d, p, L, t1, t2 }; }), c = rng.pick([["The height of a toy boat above the bottom of a pool, in centimetres,", "seconds", "height"], ["The volume of air in a pump, in litres,", "seconds", "volume"], ["The power from a wind turbine, in kilowatts,", "hours", "power"]]), B = piFrac(2, p);
    return { params: { a, d, p, L }, stem: `${c[0]} is modelled by $f(t) = ${a}\\sin\\left(${B}t\\right) + ${d}$, where $t$ is the time in ${c[1]} and $0 \\le t \\le ${p}$. The equation $f(t) = ${L}$ has two solutions.`, parts: [
      P(`Find the first time at which the ${c[2]} is $${L}$, in ${c[1]}.`, 2, ans.sf(t1), `Solve $${a}\\sin\\left(${B}t\\right) + ${d} = ${L}$ with the calculator in radians.`, `$t = ${sf(t1)}$ ${SF3}`),
      P(`Find the second time at which the ${c[2]} is $${L}$, in ${c[1]}.`, 2, ans.sf(t2), `The two solutions are symmetrical about the maximum, at $t = ${num(p / 4)}$.`, `$t = ${num(p / 2)} - ${sf(t1, 5)} = ${sf(t2)}$ ${SF3}`)] };
  }, true);
  add("t3-vary-double-to-quadratic", 3, "3.8 3.6 2.7", "quadratic-in-trig SL3.6.simplify SL2.7.hidden-quadratic", "show-a-quadratic-then-solve", "equation", "Show a quadratic in sine, then solve it", ({ rng }) => {
    // m cos 2x + p sin x = q becomes 2m s^2 - p s + (q - m) = 0, with roots r1 (special) and r2
    const { m, p, q, r1, r2 } = until(() => { const m = rng.int(1, 5), r1 = rng.pick([0.5, -0.5]), r2 = rng.pick([1, -1, 1.5, 2, -2, 3, -3, -1.5, 4, -4]), p = 2 * m * (r1 + r2), q = m + 2 * m * r1 * r2; return p && Number.isInteger(p) && Number.isInteger(q) && { m, p, q, r1, r2 }; }), one = Math.abs(r2) === 1, C = q - m, S = expr([[2 * m, "\\sin^{2} x"], [-p, "\\sin x"], [C, ""]]), left = expr([[m, "\\cos 2x"], [p, "\\sin x"]]);
    const sols = [...(r1 > 0 ? [[1, 6], [5, 6]] : [[7, 6], [11, 6]]), ...(one ? [r2 > 0 ? [1, 2] : [3, 2]] : [])].sort((u, v) => u[0] / u[1] - v[0] / v[1]), last = sols[sols.length - 1], R = (r) => frac(2 * r, 2);
    return { params: { m, p, q }, stem: `Consider the equation $${left} = ${num(q)}$, for $0 \\le x \\le 2\\pi$.`, parts: [
      P(`Show that the equation can be written as $${S} = 0$.`, 2, ans.self("$\\cos 2x = 1 - 2\\sin^{2} x$"), `$\\cos 2x = 1 - 2\\sin^{2} x$, so $${m === 1 ? "" : m}\\left(1 - 2\\sin^{2} x\\right) ${p < 0 ? "-" : "+"} ${coef(Math.abs(p), "\\sin x")} = ${num(q)}$.`, `Collect all the terms on one side: $${S} = 0$.`),
      P("Find the number of solutions of the equation.", 3, ans.int(sols.length), `Factorise: $${m === 1 ? "" : m}(2\\sin x ${r1 < 0 ? "+" : "-"} 1)${Number.isInteger(r2) ? `(\\sin x ${r2 < 0 ? "+" : "-"} ${Math.abs(r2)})` : `\\left(\\sin x ${r2 < 0 ? "+" : "-"} ${frac(Math.abs(2 * r2), 2)}\\right)`} = 0$`, `So $\\sin x = ${R(r1)}$ or $\\sin x = ${R(r2)}$.`, `$\\sin x = ${R(r1)}$ has two solutions.`, one ? `$\\sin x = ${num(r2)}$ has one solution, so there are $3$ solutions.` : `$\\sin x = ${R(r2)}$ has no solutions, because a sine is between $-1$ and $1$. There are $2$ solutions.`),
      P("Find the exact value of the largest solution, in radians.", 2, pi(...last), `The solutions are ${sols.map((z) => `$x = ${piFrac(...z)}$`).join(" and ")}.`, `The largest is $x = ${piFrac(...last)}$.`)] };
  });
})(typeof window !== "undefined" ? window : globalThis);
