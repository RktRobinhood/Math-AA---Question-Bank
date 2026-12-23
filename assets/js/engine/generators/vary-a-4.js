/* More kinds of question for the AA SL subtopics 2.6 to 2.11, at every level.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-a-4.mjs, same ids. */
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
  const pt = (x, y) => `\\left(${num(x)},\\, ${num(y)}\\right)`;
  const curve = (fn, x, y, extra = {}) => ({ x, y, xStep: 1, yStep: 1, functions: [{ fn }], xLabel: "x", yLabel: "y", ...extra });
  const quad = (a, h, k) => ({ type: "poly", coeffs: [a * h * h + k, -2 * a * h, a] });
  const A1 = (a) => (a === 1 ? "" : a === -1 ? "-" : num(a));

  // ======== 2.6 Quadratic functions ========
  add("fn-vary-quadratic-shape", 1, "2.6", "y-intercept vertex", "intercept-and-type-of-turning-point", "equation", "Shape and y-intercept from the coefficients", ({ rng }) => {
    const a = rng.nonzero(-6, 6), b = rng.nonzero(-9, 9), c = until(() => { const v = rng.nonzero(-12, 12); return v !== a && v; }), k = rng.int(0, 2), t = [[[a, "x^{2}"], [b, "x"], [c, ""]], [[c, ""], [b, "x"], [a, "x^{2}"]], [[b, "x"], [c, ""], [a, "x^{2}"]]][k], up = a > 0;
    const o = { min: O("It has a minimum point.", "min", "The coefficient of $x^{2}$ is negative, so the graph opens downwards."), max: O("It has a maximum point.", "max", "The coefficient of $x^{2}$ is positive, so the graph opens upwards."), none: O("It has no turning point.", "none", "Every quadratic graph has one turning point.") };
    return { params: { a, b, c }, stem: `Let $f(x) = ${expr(t)}$.`, parts: [
      P("Write down the $y$-intercept of the graph of $f$.", 1, ans.int(c), `$f(0) = ${num(c)}$`),
      P("Which statement about the graph of $f$ is true?", 1, ans.choice(rng, up ? o.min : o.max, [up ? o.max : o.min, o.none]), `The coefficient of $x^{2}$ is $${num(a)}$, which is ${up ? "positive" : "negative"}.`, `The graph opens ${up ? "upwards, so it has a minimum" : "downwards, so it has a maximum"} point.`)] };
  });
  add("fn-vary-quadratic-zeros", 1, "2.6", "factorised-form", "x-intercepts-from-factors", "equation", "Read the x-intercepts from the factors", ({ rng }) => {
    const { a, p, q } = until(() => { const a = rng.pick([1, 2, 3, 4, -1, -2, -3, -5]), p = rng.int(-9, 6), q = rng.int(-6, 9); return p < q && p && q && p !== -q && { a, p, q }; }), flip = rng.bool(), [u, v] = flip ? [q, p] : [p, q];
    return { params: { a, p, q }, stem: `The graph of $f(x) = ${A1(a)}${factor(u)}${factor(v)}$ crosses the $x$-axis at two points.`, parts: [
      P("Write down the smaller $x$-intercept.", 1, ans.int(p, mis(p, [-p, "Set each bracket equal to zero and solve. The sign changes."], [-q, "Set each bracket equal to zero and solve. The sign changes."], [a, "The number in front of the brackets does not change where the graph crosses the $x$-axis."])), `$f(x) = 0$ when $${lin(1, -u)} = 0$ or $${lin(1, -v)} = 0$.`, `$x = ${num(u)}$ or $x = ${num(v)}$. The smaller is $${num(p)}$.`),
      P("Write down the larger $x$-intercept.", 1, ans.int(q), `The larger $x$-intercept is $${num(q)}$.`)] };
  });
  add("fn-vary-quadratic-square-form", 1, "2.6", "complete-square", "choose-vertex-form", "equation", "Which vertex form is the same function?", ({ rng }) => {
    const { h, k } = until(() => { const h = rng.nonzero(-7, 7), k = rng.nonzero(-12, 12); return h * h + k && k !== h * h && { h, k }; }), c = h * h + k, o = (u, v, why) => O(M(`${factor(u)}^{2} ${signed(v)}`), [u, v], why);
    return { params: { b: -2 * h, c }, stem: `Let $f(x) = ${poly([1, -2 * h, c])}$.`, parts: [
      P("Which expression is equal to $f(x)$ for every value of $x$?", 1, ans.choice(rng, o(h, k), [o(h, c, "The square also gives a constant term, so the last number must change."), o(-h, k, "Check the sign of the term in $x$ when you expand this."), o(2 * h, k, "Halve the coefficient of $x$ before you put it in the bracket.")]), `$${factor(h)}^{2} = ${poly([1, -2 * h, h * h])}$`, `The constant term must be $${num(c)}$, and $${num(c)} - ${h * h} = ${num(k)}$. So $f(x) = ${factor(h)}^{2} ${signed(k)}$.`)] };
  });
  add("fn-vary-quadratic-match-equation", 1, "2.6", "vertex find-equation", "equation-of-a-drawn-parabola", "graph", "Match a parabola to its equation", ({ rng }) => {
    const { a, h, k } = until(() => { const a = rng.sign(), h = rng.nonzero(-3, 3), k = rng.nonzero(-4, 4); return h !== k && { a, h, k }; }), o = (s, u, v, why) => O(M(`y = ${A1(s)}${factor(u)}^{2} ${signed(v)}`), [s, u, v], why);
    return { params: {}, graph: curve(quad(a, h, k), [-6, 6], [-7, 7], { points: [{ x: h, y: k }], alt: `A parabola that opens ${a > 0 ? "upwards" : "downwards"}, with its turning point marked` }), stem: "The diagram shows a parabola. The coordinates of the marked turning point are integers.", parts: [
      P("Which equation matches the parabola?", 1, ans.choice(rng, o(a, h, k), [o(a, -h, k, "Check the sign in the bracket. The bracket is zero at the turning point."), o(-a, h, k, "Check whether the parabola opens upwards or downwards."), o(a, h, -k, "Check the height of the turning point.")]), `The turning point is $${pt(h, k)}$, so the equation contains $${factor(h)}^{2}$ and $${signed(k)}$.`, `The parabola opens ${a > 0 ? "upwards, so the square has a positive" : "downwards, so the square has a negative"} sign.`)] };
  });

  // ======== 2.7 Quadratic equations and inequalities ========
  add("fn-vary-discriminant-picture", 1, "2.7", "discriminant", "signs-from-a-graph", "graph", "What does the graph say about the discriminant?", ({ rng }) => {
    const { a, h, k } = until(() => { const a = rng.sign(), h = rng.int(-3, 3), k = rng.pick([-3, -2, -1, 0, 0, 1, 2, 3]); return { a, h, k }; }), sd = -Math.sign(a * k) || 0, T = (s, d) => `$a ${s > 0 ? ">" : "<"} 0$ and $\\Delta ${d > 0 ? ">" : d < 0 ? "<" : "="} 0$`;
    const o = (s, d) => O(T(s, d), [s, d], s !== a ? "Look at the direction in which the parabola opens." : "Count the points where the graph meets the $x$-axis."), d2 = sd === 0 ? 1 : -sd;
    return { params: {}, graph: curve(quad(a, h, k), [-7, 7], [-6, 6], { alt: `A parabola that opens ${a > 0 ? "upwards" : "downwards"} and meets the horizontal axis ${sd > 0 ? "twice" : sd < 0 ? "nowhere" : "once"}` }), stem: "The diagram shows the graph of $y = ax^{2} + bx + c$. The discriminant is $\\Delta = b^{2} - 4ac$.", parts: [
      P("Which statement is true?", 1, ans.choice(rng, o(a, sd), [o(-a, sd), o(a, d2), o(-a, d2)]), `The parabola opens ${a > 0 ? "upwards, so $a > 0$" : "downwards, so $a < 0$"}.`, sd > 0 ? "It meets the $x$-axis twice, so there are two real roots and $\\Delta > 0$." : sd < 0 ? "It does not meet the $x$-axis, so there are no real roots and $\\Delta < 0$." : "It touches the $x$-axis once, so there is one repeated root and $\\Delta = 0$.")] };
  });
  add("fn-vary-inequality-from-factors", 1, "2.7", "inequality", "choose-solution-set", "equation", "Choose the solution of a quadratic inequality", ({ rng }) => {
    const { p, q } = until(() => { const p = rng.int(-8, 5), q = rng.int(-4, 9); return p < q && p && q && p !== -q && { p, q }; }), gt = rng.bool(), sq = rng.bool(), sg = gt ? ">" : "<";
    const inn = O(`$${num(p)} < x < ${num(q)}$`, "in", "Test a value between the two roots. The product has the wrong sign."), out = O(`$x < ${num(p)}$ or $x > ${num(q)}$`, "out", "Test a value between the two roots. The product has the right sign there."), flip = O(gt ? `$x < ${num(-q)}$ or $x > ${num(-p)}$` : `$${num(-q)} < x < ${num(-p)}$`, gt ? "flipout" : "flipin", "Set each bracket equal to zero. The signs of the roots are wrong."), one = O(gt ? `$x > ${num(p)}$ and $x > ${num(q)}$` : `$x < ${num(p)}$ and $x < ${num(q)}$`, gt ? "above" : "below", "The two brackets are treated as separate inequalities. Use the graph instead.");
    return { params: { p, q, gt }, stem: `Consider the inequality $${sq ? poly([1, -(p + q), p * q]) : `${factor(p)}${factor(q)}`} ${sg} 0$.`, parts: [
      P("Which of these gives all the solutions?", sq ? 2 : 1, ans.choice(rng, gt ? out : inn, [gt ? inn : out, flip, one]), ...(sq ? [`Factorise: $${factor(p)}${factor(q)} ${sg} 0$`] : []), `The roots are $x = ${num(p)}$ and $x = ${num(q)}$, and the graph opens upwards.`, gt ? "The graph is above the $x$-axis outside the roots." : "The graph is below the $x$-axis between the roots.")] };
  });
  add("fn-vary-square-root-both-signs", 1, "2.7", "solve-equation", "solve-by-square-root", "equation", "Solve a squared bracket", ({ rng }) => {
    const { h, r, a } = until(() => { const h = rng.nonzero(-9, 9), r = rng.int(2, 10), a = rng.pick([1, 1, 2, 3]); return Math.abs(h) !== r && { h, r, a }; }), l = `${A1(a)}${factor(h)}^{2} = ${a * r * r}`;
    return { params: { h, a, V: a * r * r }, stem: `The equation $${l}$ has two solutions.`, parts: [
      P("Find the larger solution.", 1, ans.int(h + r), `$${factor(h)}^{2} = ${r * r}$, so $${lin(1, -h)} = ${r}$ or $${lin(1, -h)} = -${r}$.`, `The larger solution is $x = ${num(h + r)}$.`),
      P("Find the smaller solution.", 1, ans.int(h - r, mis(h - r, [-(h + r), "The two solutions are not opposites here. Use the negative square root in the equation."])), `$${lin(1, -h)} = -${r}$ gives $x = ${num(h - r)}$.`)] };
  });
  add("fn-vary-equation-from-roots", 1, "2.7", "solve-equation", "choose-equation-with-given-roots", "equation", "Which equation has these solutions?", ({ rng }) => {
    const { p, q } = until(() => { const p = rng.int(-9, -1), q = rng.int(1, 9); return p !== -q && { p, q }; }), o = (u, v) => O(M(`${poly([1, -(u + v), u * v])} = 0`), [1, -(u + v), u * v], `This equation has the solutions $x = ${num(Math.min(u, v))}$ and $x = ${num(Math.max(u, v))}$.`);
    return { params: { p, q }, stem: `A quadratic equation has the solutions $x = ${p}$ and $x = ${q}$.`, parts: [
      P("Which of these could be the equation?", 2, ans.choice(rng, o(p, q), [o(-p, -q), o(-p, q), o(p, -q)]), `The factors are $${factor(p)}$ and $${factor(q)}$.`, `$${factor(p)}${factor(q)} = ${poly([1, -(p + q), p * q])}$`)] };
  });
  add("fn-vary-surd-roots", 2, "2.7", "solve-equation", "roots-in-surd-form", "equation", "Exact solutions with a square root", ({ rng }) => {
    const { p, n } = until(() => { const p = rng.nonzero(-7, 7), n = rng.int(2, 30); return !Number.isInteger(Math.sqrt(n)) && fmt.sqrtParts(n).out === 1 && p * p !== n && { p, n }; }), c = p * p - n;
    return { params: { b: -2 * p, c }, stem: `The solutions of $${poly([1, -2 * p, c])} = 0$ can be written in the form $x = p \\pm \\sqrt{q}$, where $p$ and $q$ are integers.`, parts: [
      P("Find the value of $p$.", 2, ans.int(p, mis(p, [-p, "The formula starts with $-b$. Check the sign."])), `$x = \\dfrac{${num(2 * p)} \\pm \\sqrt{${num(4 * p * p)} - 4${br(c)}}}{2} = \\dfrac{${num(2 * p)} \\pm \\sqrt{${4 * n}}}{2}$`, `$p = \\dfrac{${num(2 * p)}}{2} = ${p}$`),
      P("Find the value of $q$.", 2, ans.int(n, mis(n, [4 * n, "The denominator divides the square root too."], [2 * n, "Halving a square root divides the number under it by four."])), `$\\dfrac{\\sqrt{${4 * n}}}{2} = \\dfrac{2\\sqrt{${n}}}{2} = \\sqrt{${n}}$`, `$q = ${n}$`)] };
  });
  add("fn-vary-other-root", 2, "2.7", "solve-equation", "constant-and-second-root", "equation", "One root is given: find the other", ({ rng }) => {
    const { a, r, s } = until(() => { const a = rng.int(1, 4), r = rng.nonzero(-6, 6), s = rng.nonzero(-8, 8); return r !== s && r !== -s && { a, r, s }; }), b = -a * (r + s), c = a * r * s;
    return { params: { a, c, r }, stem: `One solution of the equation $${coef(a, "x^{2}")} + kx ${signed(c)} = 0$ is $x = ${r}$, where $k$ is a constant.`, parts: [
      P("Find the value of $k$.", 2, ans.int(b), `Substitute $x = ${r}$: $${num(a * r * r)} ${signed(r) === "+ 1" ? "+ " : signed(r) === "- 1" ? "- " : signed(r)}k ${signed(c)} = 0$.`, `$${coef(r, "k")} = ${num(-a * r * r - c)}$, so $k = ${num(b)}$.`),
      P("Find the other solution.", 2, ans.int(s), `$${poly([a, b, c])} = 0$`, `$${A1(a)}${factor(r)}${factor(s)} = 0$, so the other solution is $x = ${s}$.`)] };
  });

  // ======== 2.8 Reciprocal and rational functions ========
  add("fn-vary-near-asymptote", 1, "2.8", "asymptotes transformed-reciprocal", "behaviour-near-asymptote", "equation", "What happens close to the vertical asymptote?", ({ rng }) => {
    const { a, h, k } = until(() => { const a = rng.nonzero(-6, 6), h = rng.nonzero(-7, 7), k = rng.nonzero(-6, 6); return h !== k && { a, h, k }; }), right = rng.bool(), pos = a > 0 === right;
    const o = { pos: O("positive and very large", "pos", "Check the sign of the denominator just beside the asymptote."), neg: O("negative and very large in size", "neg", "Check the sign of the denominator just beside the asymptote."), k: O(`close to $${k}$`, "k", "That happens when $x$ is very large, not when $x$ is near the vertical asymptote.") }, r = pos ? "pos" : "neg";
    return { params: { a, h, k, right }, stem: `Let $f(x) = ${k} ${a < 0 ? "-" : "+"} \\dfrac{${Math.abs(a)}}{${lin(1, -h)}}$, for $x \\ne ${h}$.`, parts: [
      P(`What are the values of $f(x)$ like when $x$ is very close to $${h}$ and ${right ? "greater" : "less"} than $${h}$?`, 1, ans.choice(rng, o[r], Object.values(o).filter((x) => x.value !== r)), `When $x$ is a little ${right ? "greater" : "less"} than $${h}$, the denominator $${lin(1, -h)}$ is very small and ${right ? "positive" : "negative"}.`, `The fraction, with its sign, is ${pos ? "positive" : "negative"} and very large in size, so $f(x)$ is too.`)] };
  });
  add("fn-vary-rational-intercepts", 1, "2.8", "rational-intercepts", "both-intercepts", "equation", "Intercepts of a rational function", ({ rng }) => {
    const { a, r, c, d } = until(() => { const a = rng.int(1, 5), r = rng.nonzero(-6, 6), c = rng.int(1, 4), d = rng.nonzero(-9, 9); return c * r + d && gcd(c, d) === 1 && -a * r !== d && { a, r, c, d }; });
    return { params: { a, b: -a * r, c, d }, stem: `Let $f(x) = \\dfrac{${lin(a, -a * r)}}{${lin(c, d)}}$.`, parts: [
      P("Find the $x$-intercept of the graph of $f$.", 1, ans.int(r, mis(r, [-r, "Solve the equation carefully and check the sign."], [-d / c, "That makes the denominator zero, which gives the vertical asymptote."])), `A fraction is zero when its numerator is zero: $${lin(a, -a * r)} = 0$.`, `$x = ${num(r)}$`),
      P("Find the $y$-intercept of the graph of $f$.", 1, ans.frac(-a * r, d), "Substitute $x = 0$ in the numerator and in the denominator.", `$f(0) = ${num(-a * r)} \\div ${paren(d)} = ${frac(-a * r, d)}$`)] };
  });
  add("fn-vary-equation-from-asymptotes", 1, "2.8", "asymptotes find-constants", "choose-equation-with-given-asymptotes", "equation", "Which function has these asymptotes?", ({ rng }) => {
    const { h, k, c } = until(() => { const h = rng.nonzero(-8, 8), k = rng.nonzero(-8, 8), c = rng.int(1, 9); return Math.abs(h) !== Math.abs(k) && { h, k, c }; }), o = (u, v, why) => O(M(`f(x) = \\dfrac{${c}}{${lin(1, -u)}} ${signed(v)}`), [c, u, v], why);
    return { params: { h, k }, stem: `The graph of a function $f$ has asymptotes with equations $x = ${h}$ and $y = ${k}$.`, parts: [
      P("Which of these could be the function?", 1, ans.choice(rng, o(h, k), [o(-h, k, "Set the denominator equal to zero. The vertical asymptote is on the wrong side."), o(k, h, "The two asymptotes have changed places."), o(h, -k, "When $x$ is very large, the fraction is close to zero. Check what is left.")]), `The denominator is zero at $x = ${h}$, so it is $${lin(1, -h)}$.`, `When $x$ is very large the fraction is close to $0$, so the constant added is $${k}$.`)] };
  });
  add("fn-vary-rational-split", 2, "2.8", "transformed-reciprocal rational-equation", "rewrite-then-solve", "equation", "Rewrite a rational function as a shifted reciprocal", ({ rng }) => {
    const { a, h, k, m } = until(() => { const a = rng.nonzero(-5, 6), h = rng.nonzero(-6, 6), m = rng.pick([1, 2, 3, 4, -1, -2, -3]), k = m * rng.nonzero(-5, 5); return Math.abs(a) > 1 && k - a * h && Math.abs(k) > 1 && { a, h, k, m }; }), b = k - a * h;
    return { params: { a, b, h, V: a + m }, stem: `The function $f(x) = \\dfrac{${lin(a, b)}}{${lin(1, -h)}}$, where $x \\ne ${h}$, can be written in the form $f(x) = ${a} + \\dfrac{k}{${lin(1, -h)}}$.`, parts: [
      P("Find the value of $k$.", 2, ans.int(k), `$${a}${factor(h)} + k = ${lin(a, b)}$`, `Constant terms: $${num(-a * h)} + k = ${num(b)}$, so $k = ${num(k)}$.`),
      P(`Hence solve the equation $f(x) = ${num(a + m)}$.`, 2, ans.int(h + k / m), `$\\dfrac{${num(k)}}{${lin(1, -h)}} = ${num(a + m)} - ${paren(a)} = ${num(m)}$`, `$${lin(1, -h)} = ${num(k / m)}$, so $x = ${num(h + k / m)}$.`)] };
  });
  add("fn-vary-self-inverse-rational", 3, "2.8 2.5", "rational-inverse find-constants asymptotes", "constants-of-a-self-inverse-function", "equation", "A rational function that is its own inverse", ({ rng }) => {
    const { p, q, y0, t } = until(() => { const p = rng.nonzero(-6, 6), y0 = rng.nonzero(-6, 6), q = -p * y0, t = rng.nonzero(-7, 7), v = (p * t + q) / (t - p); return t !== p && t !== 0 && t !== y0 && Number.isInteger(v) && v !== t && p * p + q !== 0 && Math.abs(v) < 60 && v && { p, q, y0, t }; }), v = (p * t + q) / (t - p);
    return { params: { p, y0, v }, stem: `The function $f$ is given by $f(x) = \\dfrac{${coef(p, "x")} + q}{x - r}$, where $q$ and $r$ are constants. It is given that $f = f^{-1}$ and $f(0) = ${num(y0)}$.`, parts: [
      P("Write down the horizontal asymptote $y = k$ of the graph of $f$. Give the value of $k$.", 1, ans.int(p), `The ratio of the coefficients of $x$ is $${num(p)}$, so the asymptote is $y = ${num(p)}$.`),
      P("Find the value of $r$.", 2, ans.int(p, mis(p, [-p, "Compare the vertical asymptote of $f$ with the horizontal asymptote of $f^{-1}$."])), `The vertical asymptote of $f$ is $x = r$, so the horizontal asymptote of $f^{-1}$ is $y = r$.`, `Since $f = f^{-1}$, the two horizontal asymptotes are the same, so $r = ${num(p)}$.`),
      P("Find the value of $q$.", 2, ans.int(q), `$f(0) = \\dfrac{q}{-r} = ${num(y0)}$`, `$q = ${num(y0)} \\times ${paren(-p)} = ${num(q)}$`),
      P(`Find the value of $x$ for which $f(x) = ${num(v)}$.`, 2, ans.int(t), `$f = f^{-1}$, so $x = f^{-1}(${num(v)}) = f(${num(v)})$.`, `$x = \\dfrac{${num(p)}${br(v)} ${signed(q)}}{${num(v)} ${signed(-p)}} = ${num(t)}$`)] };
  });
  add("fn-vary-mixture-model", 4, "2.8", "rational-model asymptotes rational-equation", "percentage-in-a-mixture", "words", "A mixture modelled by a rational function", ({ rng }) => {
    const { V, j, T, t, P0, y, x } = until(() => { const V = rng.int(8, 40) * 5, j = rng.int(2, Math.floor(V / 3)), P0 = (100 * j) / V, T = rng.int(Math.ceil(P0) + 8, 85), x = ((T * V) / 100 - j) / (1 - T / 100), t = rng.int(5, 60), y = (100 * (j + t)) / (V + t); return ![P0, x, y].some(edge) && Math.abs(x - t) > 3 && x > 2 && { V, j, T, t, P0, y, x }; });
    const c = rng.pick([["A drink contains", "litres of fruit juice", "Pure fruit juice", "fruit juice"], ["A paint mixture contains", "litres of blue paint", "Pure blue paint", "blue paint"], ["A cleaning liquid contains", "litres of vinegar", "Pure vinegar", "vinegar"]]);
    return { params: { V, j, T, t }, stem: `${c[0]} $${j}$ ${c[1]} in a total of $${V}$ litres. ${c[2]} is added. When $x$ litres have been added, the percentage of ${c[3]} in the mixture is $Q(x) = \\dfrac{100(x + ${j})}{x + ${V}}$, for $x \\ge 0$.`, parts: [
      P(`Find the percentage of ${c[3]} before any is added.`, 1, Number.isInteger(tidy(P0)) ? ans.int(tidy(P0)) : ans.sf(P0), `$Q(0) = \\dfrac{100 \\times ${j}}{${V}} = ${Number.isInteger(tidy(P0)) ? tidy(P0) : sf(P0)}$`),
      P(`Find the percentage when $${t}$ litres have been added.`, 1, ans.sf(y), `$Q(${t}) = \\dfrac{100 \\times ${t + j}}{${t + V}} = ${sf(y)}$ (to three significant figures)`),
      P(`Find the number of litres that must be added so that $${T}\\%$ of the mixture is ${c[3]}.`, 3, ans.sf(x), `$100(x + ${j}) = ${T}(x + ${V})$`, `$${100 - T}x = ${num(T * V)} - ${num(100 * j)} = ${num(T * V - 100 * j)}$`, `$x = ${sf(x)}$ (to three significant figures)`),
      P("Write down the horizontal asymptote $y = k$ of the graph of $Q$. Give the value of $k$.", 1, ans.int(100), "The coefficients of $x$ are $100$ and $1$, so the graph approaches $y = 100$.")] };
  });

  // ======== 2.9 Exponential and logarithmic functions ========
  add("fn-vary-growth-or-decay", 1, "2.9", "exp-graph", "growth-or-decay", "equation", "Growth or decay?", ({ rng }) => {
    const a = rng.int(2, 9), b = rng.int(2, 5), [tex, B] = rng.pick([[`${b}^{x}`, b], [`${b}^{-x}`, 1 / b], [`\\left(${frac(1, b)}\\right)^{x}`, 1 / b], ["0.8^{x}", 0.8], ["1.3^{x}", 1.3]]), up = B > 1;
    const o = (u, y, why) => O(`The function is ${u ? "increasing" : "decreasing"} and the graph crosses the $y$-axis at $${y}$.`, [u ? 1 : -1, y], why);
    return { params: { a, B }, stem: `Let $f(x) = ${a} \\times ${tex}$, for $x \\in \\mathbb{R}$.`, parts: [
      P("Which statement is true?", 1, ans.choice(rng, o(up, a), [o(!up, a, "Compare $f(0)$ with $f(1)$. Does the value go up or down?"), o(up, 1, `Substitute $x = 0$. The power is $1$, and it is multiplied by $${a}$.`), o(!up, 1, `Compare $f(0)$ with $f(1)$, and remember to multiply by $${a}$.`)]), `$f(0) = ${a} \\times 1 = ${a}$`, `Each time $x$ goes up by one, the value is multiplied by ${up ? "a number greater than one, so the function is increasing" : "a number between zero and one, so the function is decreasing"}.`)] };
  });
  add("fn-vary-log-graph-points", 1, "2.9", "log-graph", "coordinates-on-a-log-graph", "equation", "Points on a logarithmic graph", ({ rng }) => {
    const { b, m, n } = until(() => { const b = rng.int(2, 10), m = rng.int(2, 5), n = rng.int(1, 3); return b ** m <= 1000 && b ** n <= 125 && { b, m, n }; });
    return { params: { b, x: b ** m, n }, stem: `The graph of $y = \\log_{${b}} x$ passes through the points $\\mathrm{A}\\left(${num(b ** m)},\\, p\\right)$ and $\\mathrm{B}\\left(q,\\, -${n}\\right)$.`, parts: [
      P("Find the value of $p$.", 1, ans.int(m, mis(m, [b ** m / b, "The logarithm is a power, not a quotient."])), `$p = \\log_{${b}} ${num(b ** m)} = ${m}$, because $${b}^{${m}} = ${num(b ** m)}$.`),
      P("Find the value of $q$.", 1, ans.frac(1, b ** n, mis(1 / b ** n, [-(b ** n), "A logarithm can only take a positive input."])), `$\\log_{${b}} q = -${n}$, so $q = ${b}^{-${n}} = ${frac(1, b ** n)}$.`)] };
  });
  add("fn-vary-exponential-meaning", 1, "2.9", "exp-model", "meaning-of-model-constants", "words", "Read the constants of an exponential model", ({ rng }) => {
    const p = rng.pick([3, 4, 5, 6, 8, 12, 15, 18, 20, 25, 30, 35, 40]), up = rng.bool(), B = tidy(1 + ((up ? 1 : -1) * p) / 100), A = rng.int(3, 95) * 10;
    const c = rng.pick([["number of bacteria in a dish", "hour", "hours"], ["number of visitors to a website each day", "week", "weeks"], ["mass of a chemical, in grams,", "minute", "minutes"], ["number of insects in a field", "month", "months"]]);
    return { params: { A, B }, stem: `The ${c[0]} after $t$ ${c[2]} is modelled by $N(t) = ${A} \\times ${num(B)}^{t}$.`, parts: [
      P("Write down the initial value.", 1, ans.int(A, mis(A, [tidy(A * B), `That is the value after one ${c[1]}.`])), `$N(0) = ${A} \\times 1 = ${A}$`),
      P(`Find the percentage by which the value ${up ? "increases" : "decreases"} each ${c[1]}.`, 1, ans.int(p, mis(p, [tidy(100 * B), `That is the percentage that remains or is reached. Compare it with $100\\%$.`])), `Each ${c[1]} the value is multiplied by $${num(B)} = 1 ${up ? "+" : "-"} ${num(p / 100)}$.`, `This is ${up ? "an increase" : "a decrease"} of $${p}\\%$.`)] };
  });
  add("fn-vary-log-first-input", 1, "2.9", "log-domain", "least-integer-input", "equation", "Where does a logarithm start to exist?", ({ rng }) => {
    const { m, c } = until(() => { const m = rng.int(2, 7), c = rng.nonzero(-30, 30); return { m, c }; }), h = c / m, L = Math.floor(h) + 1;
    return { params: { m, c }, stem: `Let $f(x) = \\ln(${lin(m, -c)})$, with the largest possible domain.`, parts: [
      P("The graph of $f$ has a vertical asymptote $x = h$. Find the value of $h$.", 1, ans.frac(c, m), `The asymptote is where $${lin(m, -c)} = 0$, so $h = ${frac(c, m)}$.`),
      P("Find the least integer in the domain of $f$.", 1, ans.int(L, mis(L, [L - 1, "At this value the input of the logarithm is not positive."])), `The input of the logarithm must be positive: $x > ${frac(c, m)}$.`, `The least integer that satisfies this is $${num(L)}$.`)] };
  });
  add("fn-vary-exact-growth", 3, "2.9 1.7", "exp-model find-parameters SL1.7.solve-with-logs", "exact-growth-constant", "words", "An exponential model with an exact constant", ({ rng }) => {
    const { A, m, T, j } = until(() => { const m = rng.int(2, 6), T = rng.int(2, 9), A = rng.int(2, 30) * 10, j = rng.int(3, 4); return A * m ** j <= 30000 && { A, m, T, j }; }), c = rng.pick([["number of fish in a lake", "years"], ["number of cells in a sample", "hours"], ["number of members of an online club", "months"]]);
    return { params: { A, m, T, e: j }, stem: `The ${c[0]} after $t$ ${c[1]} is modelled by $N(t) = ${A}\\mathrm{e}^{kt}$, where $k$ is a constant. It is given that $N(${T}) = ${A * m}$.`, parts: [
      P(`The value of $k$ can be written as $\\dfrac{1}{${T}}\\ln a$, where $a$ is an integer. Find the value of $a$.`, 2, ans.int(m), `$${A}\\mathrm{e}^{${T}k} = ${A * m}$, so $\\mathrm{e}^{${T}k} = ${m}$.`, `$${T}k = \\ln ${m}$, so $k = \\dfrac{1}{${T}}\\ln ${m}$ and $a = ${m}$.`),
      P(`Find $N(${2 * T})$.`, 2, ans.int(A * m * m, mis(A * m * m, [2 * A * m, `The value is multiplied by $${m}$ in every $${T}$ ${c[1]}. It does not double.`])), `$N(${2 * T}) = ${A}\\mathrm{e}^{${2 * T}k} = ${A}\\left(\\mathrm{e}^{${T}k}\\right)^{2}$`, `$= ${A} \\times ${m}^{2} = ${num(A * m * m)}$`),
      P(`Find the value of $t$ for which $N(t) = ${num(A * m ** j)}$.`, 3, ans.int(T * j), `$\\mathrm{e}^{kt} = \\dfrac{${num(A * m ** j)}}{${A}} = ${num(m ** j)} = ${m}^{${j}}$, so $kt = ${j}\\ln ${m}$.`, `$\\dfrac{t}{${T}}\\ln ${m} = ${j}\\ln ${m}$`, `$t = ${T * j}$`)] };
  });
  add("fn-vary-growth-meets-decay", 3, "2.9 2.10", "exp-graph SL2.10.solve-analytic", "growth-meets-decay", "equation", "Where a growth curve meets a decay curve", ({ rng }) => {
    const { b, A, s, t } = until(() => { const b = rng.int(2, 5), s = rng.int(1, 3), A = rng.int(1, 9), t = rng.int(1, 3); return b ** (2 * s) * A <= 800 && t !== s && gcd(A, b) === 1 && { b, A, s, t }; }), B = A * b ** (2 * s), y = A * b ** s, a = A === 1 ? "" : `${A} \\times `;
    return { params: { b, A, B, t }, stem: `Let $f(x) = ${a}${b}^{x}$ and $g(x) = ${B} \\times ${b}^{-x}$, for $x \\in \\mathbb{R}$.`, parts: [
      P("Find the distance between the $y$-intercepts of the two graphs.", 1, ans.int(B - A), `$g(0) - f(0) = ${B} - ${A} = ${B - A}$`),
      P("The graphs meet at one point. Find its $x$-coordinate.", 3, ans.int(s, mis(s, [2 * s, `Both sides contain $x$. Collect them as $${b}^{2x}$.`])), `$${a}${b}^{x} = ${B} \\times ${b}^{-x}$`, `Multiply by $${b}^{x}$${A > 1 ? ` and divide by $${A}$` : ""}: $${b}^{2x} = ${B / A} = ${b}^{${2 * s}}$.`, `$2x = ${2 * s}$, so $x = ${s}$.`),
      P("Find its $y$-coordinate.", 1, ans.int(y), `$f(${s}) = ${a}${b}^{${s}} = ${y}$`.replace("^{1}", "")),
      P(`Find the value of $f(x) \\times g(x)$ for $x = ${t}$.`, 1, ans.int(A * B), `The powers cancel: $${b}^{${t}} \\times ${b}^{-${t}} = 1$, so the product is $${A} \\times ${B} = ${num(A * B)}$.`.replace("^{1}", ""))] };
  });
  add("fn-vary-log-model-fit", 4, "2.9", "find-parameters exp-model log-graph", "constants-of-a-log-model", "words", "Fit a logarithmic model to two measurements", ({ rng }) => {
    const { t1, t2, y1, y2, b, a, T, x, u, yu } = until(() => { const t1 = rng.int(2, 6), t2 = t1 + rng.int(5, 14), a0 = rng.int(20, 120) / 10, b0 = rng.int(15, 70) / 10, y1 = Number((a0 + b0 * Math.log(t1)).toFixed(1)), y2 = Number((a0 + b0 * Math.log(t2)).toFixed(1)), b = (y2 - y1) / Math.log(t2 / t1), a = y1 - b * Math.log(t1), T = Math.round(y2 + rng.int(2, 5)), x = Math.exp((T - a) / b), u = t2 + rng.int(3, 9), yu = a + b * Math.log(u); return x < 200 && x > t2 + 2 && Math.abs(x - u) > 2 && ![a, b, x, yu].some(edge) && a > 1 && { t1, t2, y1, y2, b, a, T, x, u, yu }; });
    const c = rng.pick([["The height of a young tree, in metres,", "years", "height"], ["The mass of a fish, in kilograms,", "months", "mass"], ["The number of words a child knows, in hundreds,", "months", "number of words, in hundreds,"]]);
    return { params: { t1, t2, y1, y2, T, u }, stem: `${c[0]} after $t$ ${c[1]} is modelled by $H(t) = a + b\\ln t$, for $t \\ge 1$, where $a$ and $b$ are constants. It is given that $H(${t1}) = ${num(y1)}$ and $H(${t2}) = ${num(y2)}$.`, parts: [
      P("Find the value of $b$.", 2, ans.sf(b), `Subtract the two equations: $b\\ln ${t2} - b\\ln ${t1} = ${num(y2)} - ${num(y1)}$.`, `$b = \\dfrac{${num(tidy(y2 - y1))}}{\\ln ${t2} - \\ln ${t1}} = ${sf(b)}$ (to three significant figures)`),
      P("Find the value of $a$.", 1, ans.sf(a), `$a = ${num(y1)} - ${b.toFixed(5)} \\times \\ln ${t1} = ${sf(a)}$ (to three significant figures)`),
      P(`Find the ${c[2]} after $${u}$ ${c[1]}, according to the model.`, 1, ans.sf(yu), `$H(${u}) = ${a.toFixed(4)} + ${b.toFixed(4)}\\ln ${u} = ${sf(yu)}$ (to three significant figures)`),
      P(`Find the value of $t$ for which $H(t) = ${T}$.`, 2, ans.sf(x), `$\\ln t = \\dfrac{${T} - ${a.toFixed(4)}}{${b.toFixed(4)}} = ${((T - a) / b).toFixed(4)}$`, `$t = ${sf(x)}$ (to three significant figures)`)] };
  });

  // ======== 2.10 Solving equations ========
  add("fn-vary-count-solutions", 1, "2.10", "number-of-solutions", "count-crossings", "graph", "Count the solutions with a horizontal line", ({ rng }) => {
    const { c, k, H, s, u, v } = until(() => { const c = 2, H = rng.int(2, 3), k = rng.int(-2, 2), s = rng.sign(), u = rng.int(k - H - 1, k + H + 1), v = rng.int(k - H - 1, k + H + 1), n = (w) => (Math.abs(w - k) < H ? 3 : Math.abs(w - k) === H ? 2 : 1); return u !== v && n(u) !== n(v) && u && v && { c, k, H, s, u, v }; }), n = (w) => (Math.abs(w - k) < H ? 3 : Math.abs(w - k) === H ? 2 : 1);
    const fn = { type: "poly", coeffs: [k, (-3 * s * H) / 4, 0, (s * H) / 16] }, say = (w) => (n(w) === 2 ? "The line passes through a turning point, so it meets the graph twice." : `The line meets the graph ${n(w) === 3 ? "three times" : "once"}.`);
    return { params: { u, v }, graph: curve(fn, [-6, 6], [-7, 7], { points: [{ x: -c, y: k + s * H }, { x: c, y: k - s * H }], alt: "A cubic curve with its two turning points marked" }), stem: `The diagram shows the graph of a cubic function $f$. The turning points are $${pt(-c, k + s * H)}$ and $${pt(c, k - s * H)}$.`, parts: [
      P(`Write down the number of solutions of $f(x) = ${num(u)}$.`, 1, ans.int(n(u)), `Draw the line $y = ${num(u)}$.`, say(u)),
      P(`Write down the number of solutions of $f(x) = ${num(v)}$.`, 1, ans.int(n(v)), `Draw the line $y = ${num(v)}$.`, say(v))] };
  });
  add("fn-vary-check-candidates", 1, "2.10", "solve-analytic", "test-possible-solutions", "equation", "Which possible solution really works?", ({ rng }) => {
    const { up, a, b, x1, x2 } = until(() => { const up = rng.bool(), m = rng.int(2, 6), b = rng.int(-6, 9), a = up ? m * m - m - b : m * m + m - b, x1 = up ? b + m : b - m, x2 = up ? b + 1 - m : b + m + 1; return b && a && x1 && x2 && Math.abs(a) < 40 && { up, a, b, x1, x2 }; }), R = up ? lin(1, -b) : `${num(b)} - x`, lo = Math.min(x1, x2), hi = Math.max(x1, x2);
    const o = { lo: O(`Only $x = ${num(lo)}$`, "lo"), hi: O(`Only $x = ${num(hi)}$`, "hi"), both: O("Both values", "both", "Squaring can add a value that does not satisfy the original equation. Test each one."), none: O("Neither value", "none", "Test each value in the original equation. One of them works.") }, r = x1 < x2 ? "lo" : "hi"; o.lo.why = o.hi.why = "A square root is never negative. Test this value in the original equation.";
    const val = (x) => (up ? x - b : b - x), root = (x) => Math.sqrt(x + a);
    return { params: { a, b, up, lo, hi }, stem: `To solve $\\sqrt{${lin(1, a)}} = ${R}$, a student squares both sides and gets $x = ${num(lo)}$ or $x = ${num(hi)}$.`, parts: [
      P("Which of these values satisfy the original equation?", 2, ans.choice(rng, o[r], Object.values(o).filter((x) => x.value !== r)), `Test $x = ${num(x1)}$: the left side is $${root(x1)}$ and the right side is $${num(val(x1))}$. This value works.`, `Test $x = ${num(x2)}$: the left side is $${root(x2)}$ and the right side is $${num(val(x2))}$. This value does not work.`)] };
  });
  add("fn-vary-zeros-instead", 1, "2.10", "solve-gdc", "function-whose-zeros-solve-it", "equation", "Solve an equation by finding zeros", ({ rng }) => {
    const c = rng.pick([["x^{3}", "x**3"], ["2^{x}", "2**x"], ["x^{2}", "x*x"], ["\\ln x", "Math.log(x)"], ["\\sqrt{x}", "Math.sqrt(x)"]]), m = rng.nonzero(-5, 5), k = rng.nonzero(-9, 9), o = (a, b, why) => O(M(`h(x) = ${c[0]} ${coef(a, "x")[0] === "-" ? `- ${coef(-a, "x")}` : `+ ${coef(a, "x")}`} ${signed(b)}`), `${c[1]}+(${a})*x+(${b})`, why);
    return { params: { l: c[1], m, k }, stem: `The equation $${c[0]} = ${lin(m, k)}$ is to be solved by finding the zeros of one function $h$ on a calculator.`, parts: [
      P("Which function could be used?", 1, ans.choice(rng, o(-m, -k), [o(m, k, "Subtract the right side. Do not add it."), o(-m, k, "The constant must change sign too."), o(m, -k, "The term in $x$ must change sign too.")]), `Subtract the whole of the right side: $${c[0]} - (${lin(m, k)}) = 0$.`, `$h(x) = ${o(-m, -k).text.slice(8, -1)}$`)] };
  });
  add("fn-vary-sign-change", 1, "2.10", "solve-gdc", "integers-around-a-root", "table", "Use a sign change to locate a solution", ({ rng }) => {
    const { X, f, i } = until(() => { const s = rng.int(-4, 2), X = [0, 1, 2, 3, 4, 5].map((k) => s + k), a = rng.nonzero(-3, 3), b = rng.int(-6, 6), c = rng.int(-20, 20), f = X.map((x) => a * x * x + b * x + c), ch = [0, 1, 2, 3, 4].filter((j) => f[j] * f[j + 1] < 0); return ch.length === 1 && f.every(Boolean) && Math.max(...f.map(Math.abs)) < 60 && ch[0] > 0 && ch[0] < 4 && { X, f, i: ch[0] }; });
    return { params: { X, f }, table: { head: ["$x$", ...X.map((x) => M(num(x)))], rows: [["$f(x)$", ...f.map((v) => M(num(v)))]] }, stem: `The table gives some values of a function $f$, whose graph is one continuous curve. The equation $f(x) = 0$ has exactly one solution between $${num(X[0])}$ and $${num(X[5])}$.`, parts: [
      P("The solution lies between two consecutive integers. Write down the smaller of these integers.", 1, ans.int(X[i]), "Look for the place where the values change sign.", `$f(${num(X[i])}) = ${num(f[i])}$ and $f(${num(X[i + 1])}) = ${num(f[i + 1])}$ have different signs, so the solution lies between $${num(X[i])}$ and $${num(X[i + 1])}$.`)] };
  });
  add("fn-vary-one-solution-height", 2, "2.10", "number-of-solutions", "constant-for-one-solution", "equation", "When does the equation have exactly one solution?", ({ rng }) => {
    const { a, h, v } = until(() => { const a = rng.pick([1, 1, 2, -1, -2]), h = rng.nonzero(-6, 6), v = rng.int(-12, 12); return a * h * h + v && v && { a, h, v }; }), t = v + rng.pick([-5, -4, -3, 3, 4, 5]), n = (t - v) * a > 0 ? 2 : 0;
    return { params: { c: [a, -2 * a * h, a * h * h + v], t }, stem: `Let $f(x) = ${poly([a, -2 * a * h, a * h * h + v])}$, for $x \\in \\mathbb{R}$.`, parts: [
      P("Find the value of $k$ for which the equation $f(x) = k$ has exactly one solution.", 3, ans.int(v), `The line $y = k$ must pass through the turning point of the graph.`, `The axis of symmetry is $x = \\dfrac{-b}{2a} = \\dfrac{${2 * a * h}}{${2 * a}} = ${h}$.`, `$k = f(${h}) = ${a === 1 ? "" : a === -1 ? "-" : a}(${h})^{2} ${a * h > 0 ? "-" : "+"} ${Math.abs(2 * a * h)}(${h}) ${a * h * h + v < 0 ? "-" : "+"} ${Math.abs(a * h * h + v)} = ${num(v)}$`),
      P(`Write down the number of solutions of the equation $f(x) = ${num(t)}$.`, 1, ans.int(n), `The turning point is a ${a > 0 ? "minimum" : "maximum"} with height $${num(v)}$.`, `The line $y = ${num(t)}$ is ${t > v ? "above" : "below"} it, so it meets the graph ${n ? "twice. There are $2$ solutions" : "nowhere. There are $0$ solutions"}.`)] };
  });
  add("fn-vary-curve-below-line", 2, "2.10", "inequality-graphical solve-gdc", "interval-from-two-graphs", "equation", "Solve an inequality between a curve and a line", ({ rng }) => {
    const { b, m, c, p, q } = until(() => { const b = rng.pick([1.4, 1.5, 1.6, 1.8, 2, 2.5, 3]), m = rng.int(1, 5), c = rng.int(2, 9), f = (x) => b ** x - m * x - c, bis = (l, r) => { for (let i = 0; i < 90; i++) { const z = (l + r) / 2; if (f(l) * f(z) <= 0) r = z; else l = z; } return (l + r) / 2; }, p = bis(-c / m - 1, 0), q = bis(0, 40); return Math.abs(p) > 0.3 && ![p, q].some(edge) && { b, m, c, p, q }; });
    return { params: { b, m, c }, stem: `The solution of the inequality $${num(b)}^{x} < ${lin(m, c)}$ is $p < x < q$.`, parts: [
      P("Use technology to find the value of $p$.", 2, ans.sf(p), `Graph $y = ${num(b)}^{x}$ and $y = ${lin(m, c)}$ and find where they meet.`, `The first point has $x = ${sf(p)}$ (to three significant figures).`),
      P("Find the value of $q$.", 2, ans.sf(q), `The second point has $x = ${sf(q)}$ (to three significant figures).`, "Between the two points the curve is below the line.")] };
  }, true);
  add("fn-vary-border-problem", 2, "2.10 2.7", "context-apply solve-analytic SL2.7.solve-equation", "side-length-from-total-area", "words", "Find a length from an area with a border", ({ rng }) => {
    const { x, d, w } = until(() => ({ x: rng.int(5, 20), d: rng.int(2, 9), w: rng.int(1, 4) })), L = x + 2 * w, W = x + d + 2 * w, c = rng.pick([["photo", "frame", "cm", "centimetres"], ["garden", "path", "m", "metres"], ["swimming pool", "pavement", "m", "metres"]]), B = d + 4 * w, C0 = 2 * w * (d + 2 * w) - L * W;
    return { params: { d, w, A: L * W }, stem: `A rectangular ${c[0]} is $x\\text{ ${c[2]}}$ wide and $${d}\\text{ ${c[2]}}$ longer than it is wide. A ${c[1]} of width $${w}\\text{ ${c[2]}}$ goes all the way round the outside. The ${c[0]} and the ${c[1]} together have an area of $${num(L * W)}\\text{ ${c[2]}}^{2}$.`, parts: [
      P("Find the value of $x$.", 3, ans.int(x, mis(x, [L, `That is the total width with the ${c[1]}.`], [x + w, `The ${c[1]} is on both sides, so it adds twice its width.`])), `The outside lengths are $x + ${2 * w}$ and $x + ${d + 2 * w}$, so $(x + ${2 * w})(x + ${d + 2 * w}) = ${num(L * W)}$.`, `$${poly([1, B, C0])} = 0$`, `$${factor(x)}(x + ${x + B}) = 0$, and $x > 0$, so $x = ${x}$.`),
      P(`Hence find the area of the ${c[0]} alone, in square ${c[3]}.`, 1, ans.int(x * (x + d)), `$${x} \\times ${x + d} = ${num(x * (x + d))}$`)] };
  });
  add("fn-vary-line-meets-reciprocal", 3, "2.10 2.7", "solve-analytic number-of-solutions SL2.7.discriminant-parameter", "meeting-points-and-tangent-line", "equation", "A line and a reciprocal curve", ({ rng }) => {
    const { m, t, p, q } = until(() => { const m = rng.int(1, 4), t = rng.int(2, 6), n = m * t * t, d = [...Array(n)].map((_, i) => i + 1).filter((i) => n % i === 0 && i * i !== n), p = rng.pick(d); return n <= 64 && Math.abs(p - n / p) < 20 && { m, t, p, q: -n / p }; }), n = m * t * t, s = p + q;
    // curve y = n/x; the line y = x - s meets it at p and q; the line y = k - mx touches it at x = t when k = 2mt
    return { params: { n, s, m }, stem: `The curve $\\mathcal{C}$ has equation $y = \\dfrac{${n}}{x}$, for $x \\ne 0$.`, parts: [
      P(`The line $y = ${lin(1, -s)}$ meets $\\mathcal{C}$ at two points. Find the positive $x$-coordinate of a point where they meet.`, 3, ans.int(p), `$\\dfrac{${n}}{x} = ${lin(1, -s)}$, so $${poly([1, -s, -n])} = 0$.`, `$${factor(p)}${factor(q)} = 0$`, `The positive solution is $x = ${p}$.`),
      P(`The line $y = k - ${coef(m, "x")}$, where $k > 0$, meets $\\mathcal{C}$ at exactly one point. Find the value of $k$.`, 3, ans.int(2 * m * t), `$\\dfrac{${n}}{x} = k - ${coef(m, "x")}$, so $${coef(m, "x^{2}")} - kx + ${n} = 0$.`, `One solution means that the discriminant is zero: $k^{2} - ${4 * m * n} = 0$.`, `$k = ${2 * m * t}$, since $k > 0$.`),
      P("Find the $x$-coordinate of this point.", 1, ans.int(t), `$${coef(m, "x^{2}")} - ${2 * m * t}x + ${n} = ${m === 1 ? "" : m}(x - ${t})^{2} = 0$, so $x = ${t}$.`)] };
  });
  add("fn-vary-root-substitution", 3, "2.10 2.7", "solve-analytic number-of-solutions SL2.7.hidden-quadratic", "equation-in-the-square-root", "equation", "An equation in the square root of x", ({ rng }) => {
    const { m, n, j, l } = until(() => { const m = rng.int(1, 5), n = rng.int(2, 9), j = rng.int(1, 7), l = rng.int(1, 7); return m < n && j !== l && { m, n, j, l }; });
    // u^2 - (m+n)u + mn = 0;  u^2 + (l - j)u - jl = 0 has roots j, -l
    return { params: { a: [1, -(m + n), m * n], b: [1, l - j, -j * l] }, stem: "Use the substitution $u = \\sqrt{x}$, where $x \\ge 0$.", parts: [
      P(`Solve the equation $x - ${m + n}\\sqrt{x} + ${m * n} = 0$. Write down the smaller solution.`, 3, ans.int(m * m, mis(m * m, [m, "That is the value of $u$. The question asks for $x$."])), `$u^{2} - ${m + n}u + ${m * n} = 0$`, `$(u - ${m})(u - ${n}) = 0$, so $\\sqrt{x} = ${m}$ or $\\sqrt{x} = ${n}$.`, `The smaller solution is $x = ${m}^{2} = ${m * m}$.`),
      P("Write down the larger solution of this equation.", 1, ans.int(n * n), `$x = ${n}^{2} = ${n * n}$`),
      P(`Find the only solution of the equation $x ${coef(l - j, "\\sqrt{x}")[0] === "-" ? `- ${coef(j - l, "\\sqrt{x}")}` : `+ ${coef(l - j, "\\sqrt{x}")}`} - ${j * l} = 0$.`, 3, ans.int(j * j, mis(j * j, [l * l, `This needs $\\sqrt{x} = -${l}$, but a square root is never negative.`])), `$(u - ${j})(u + ${l}) = 0$, so $u = ${j}$ or $u = -${l}$.`, `$\\sqrt{x}$ cannot be negative, so $\\sqrt{x} = ${j}$.`, `$x = ${j * j}$`)] };
  });

  // ======== 2.11 Transformations ========
  add("fn-vary-rule-from-images", 1, "2.11", "reflect stretch image-point", "rule-from-image-points", "table", "Which transformation moved the points?", ({ rng }) => {
    const n = rng.int(2, 3), P1 = until(() => { const p = [[rng.nonzero(-4, 4) * n, rng.nonzero(-7, 7)], [rng.nonzero(-4, 4) * n, rng.nonzero(-7, 7)]]; return Math.abs(p[0][0]) !== Math.abs(p[1][0]) && p[0][1] !== p[1][1] && p; });
    const R = { mx: ["y = -f(x)", (x, y) => [x, -y], "This changes the sign of the $y$-coordinates.", "Each $y$-coordinate changes sign and each $x$-coordinate stays the same. This is a reflection in the $x$-axis."], my: ["y = f(-x)", (x, y) => [-x, y], "This changes the sign of the $x$-coordinates.", "Each $x$-coordinate changes sign and each $y$-coordinate stays the same. This is a reflection in the $y$-axis."], sv: [`y = ${n}f(x)`, (x, y) => [x, n * y], `This multiplies the $y$-coordinates by $${n}$.`, `Each $y$-coordinate is multiplied by $${n}$. This is a vertical stretch with scale factor $${n}$.`], sh: [`y = f(${n}x)`, (x, y) => [x / n, y], `This divides the $x$-coordinates by $${n}$.`, `Each $x$-coordinate is divided by $${n}$. This is a horizontal stretch with scale factor $${frac(1, n)}$.`] };
    const r = rng.pick(Object.keys(R)), im = P1.map((p) => R[r][1](...p)), o = (k) => O(M(R[k][0]), k, R[k][2]);
    return { params: { n, from: P1, to: im }, table: { head: ["Point on the graph of $f$", "Image"], rows: P1.map((p, i) => [M(pt(...p)), M(pt(...im[i]))]) }, stem: "One transformation is applied to the graph of $y = f(x)$. The table shows where two points move.", parts: [
      P("Which equation describes the new graph?", 1, ans.choice(rng, o(r), Object.keys(R).filter((k) => k !== r).map(o)), R[r][3])] };
  });
  add("fn-vary-extreme-after-transform", 1, "2.11", "translate reflect stretch", "new-greatest-value", "words", "What happens to the greatest value?", ({ rng }) => {
    const m = rng.int(2, 12), lo = rng.int(-9, 1), n = rng.int(2, 5), c = rng.nonzero(-8, 8), kind = rng.bool();
    return { params: { m, lo, n, c, kind }, stem: `A function $f$ has greatest value $${m}$ and least value $${num(lo)}$.`, parts: [
      kind ? P(`Write down the greatest value of $${n}f(x)$.`, 1, ans.int(n * m), `Every output is multiplied by $${n}$: $${n} \\times ${m} = ${n * m}$.`) : P(`Write down the greatest value of $f(x) ${signed(c)}$.`, 1, ans.int(m + c), `Every output changes by $${num(c)}$: $${m} ${signed(c)} = ${num(m + c)}$.`),
      P("Write down the greatest value of $-f(x)$.", 1, ans.int(-lo, mis(-lo, [-m, "That is the least value of the new function. The reflection turns the lowest point into the highest point."], [m, "The sign of every output changes."])), "Every output changes sign, so the lowest point becomes the highest point.", `The greatest value is $${num(-lo)}$.`)] };
  });
  add("fn-vary-zero-after-transform", 1, "2.11", "translate stretch image-point", "new-zero", "equation", "Where does a zero move to?", ({ rng }) => {
    const { z, n, c } = until(() => { const n = rng.int(2, 4), z = n * rng.nonzero(-5, 6), c = rng.nonzero(-6, 6); return z !== c && { z, n, c }; });
    return { params: { z, n, c }, stem: `The graph of $y = f(x)$ crosses the $x$-axis at only one point, where $x = ${num(z)}$.`, parts: [
      P(`Find the value of $x$ where the graph of $y = f(${lin(1, c)})$ crosses the $x$-axis.`, 1, ans.int(z - c, mis(z - c, [z + c, "The input must equal the old zero. Solve for $x$."])), `The input of $f$ must be $${num(z)}$: $${lin(1, c)} = ${num(z)}$, so $x = ${num(z - c)}$.`),
      P(`Find the value of $x$ where the graph of $y = f(${n}x)$ crosses the $x$-axis.`, 1, ans.int(z / n, mis(z / n, [z * n, "The input must equal the old zero. Solve for $x$."])), `The input of $f$ must be $${num(z)}$: $${n}x = ${num(z)}$, so $x = ${num(z / n)}$.`)] };
  });
  add("fn-vary-name-the-stretch", 1, "2.11", "stretch describe", "direction-and-factor", "equation", "Describe a stretch in words", ({ rng }) => {
    const n = rng.int(2, 9), k = rng.pick(["v", "vi", "h", "hi"]), F = rng.pick(["f", "g", "h"]), I = frac(1, n), d = k[0], big = k === "v" || k === "hi", eqn = { v: `${n}${F}(x)`, vi: `${I}${F}(x)`, h: `${F}(${n}x)`, hi: `${F}\\left(\\dfrac{x}{${n}}\\right)` }[k];
    const o = (e, b, why) => O(`A ${e === "v" ? "vertical" : "horizontal"} stretch with scale factor $${b ? n : I}$`, [e, b ? n : 1 / n], why), other = d === "h" ? "v" : "h", side = d === "h" ? "The change is made to the input, so the $x$-coordinates move." : "The change is made to the output, so the $y$-coordinates move.";
    return { params: { n, k }, stem: `The graph of $y = ${F}(x)$ is transformed to give the graph of $y = ${eqn}$.`, parts: [
      P("Which transformation is this?", 1, ans.choice(rng, o(d, big), [o(d, !big, d === "h" ? "A change inside the function acts in the opposite way on the $x$-coordinates." : "Check which number multiplies every output."), o(other, big, side), o(other, !big, side)]), d === "v" ? "The output is multiplied by a number, so the stretch is vertical." : "The input is multiplied by a number, so the stretch is horizontal.", d === "v" ? `Each $y$-coordinate is multiplied by $${big ? n : I}$.` : `Each $x$-coordinate is multiplied by $${big ? n : I}$.`)] };
  });
  add("fn-vary-log-two-ways", 3, "2.11 1.7", "translate stretch describe SL1.7.log-laws", "same-graph-two-transformations", "equation", "One log graph, two descriptions", ({ rng }) => {
    const { b, m, n, j, s, w } = until(() => { const b = rng.pick([2, 3, 4, 5, 10]), m = rng.int(1, 4), n = rng.int(2, 5), j = rng.int(1, 3), s = rng.int(2, 5), w = rng.int(1, 4); return s !== n && w !== m && b ** m <= 1000 && b ** w <= 1000 && b ** j <= 125 && { b, m, n, j, s, w }; }), l = `\\log_{${b}}`;
    return { params: { b, m, n, j, s, w }, stem: `Let $f(x) = ${l} x$, for $x > 0$.`, parts: [
      P(`The graph of $y = ${l}(${num(b ** m)}x)$ is a translation of the graph of $f$ by $c$ units upwards. Find the value of $c$.`, 2, ans.int(m, mis(m, [b ** m, "Use the product law of logarithms first."])), `$${l}(${num(b ** m)}x) = ${l} ${num(b ** m)} + ${l} x$`, `$${l} ${num(b ** m)} = ${m}$, so $c = ${m}$.`),
      P(`The graph of $y = ${l} x^{${n}}$, for $x > 0$, is a vertical stretch of the graph of $f$. Write down the scale factor.`, 1, ans.int(n), `$${l} x^{${n}} = ${n}${l} x$, so the scale factor is $${n}$.`),
      P(`The graph of $f$ is stretched vertically with scale factor $${s}$, and then translated $${w}$ unit${w > 1 ? "s" : ""} upwards. The point $\\left(${num(b ** j)},\\, ${j}\\right)$ on the graph of $f$ moves to the point $\\mathrm{B}$. Find the $y$-coordinate of $\\mathrm{B}$.`, 2, ans.int(s * j + w, mis(s * j + w, [s * (j + w), "The stretch comes before the translation."])), `The stretch gives $${s} \\times ${j} = ${s * j}$.`, `The translation gives $${s * j} + ${w} = ${s * j + w}$.`),
      P(`The equation of the new graph is $y = ${l}(kx^{${s}})$, for $x > 0$. Find the value of $k$.`, 2, ans.int(b ** w), `$y = ${s}${l} x + ${w} = ${l} x^{${s}} + ${l} ${num(b ** w)}$`, `$y = ${l}(${num(b ** w)}x^{${s}})$, so $k = ${num(b ** w)}$.`)] };
  });
})(typeof window !== "undefined" ? window : globalThis);
