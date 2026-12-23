/* More ways of asking exam-level questions, in the subtopics where a long Adapt session had the fewest.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/exam-variety.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, frac, signed, paren, poly, surd, sf, expr, coef, piFrac } = fmt;
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const I = "\\mathrm{i}", EX = "\\mathrm{e}", V = (s) => `\\boldsymbol{${s}}`, LIM = (to) => `\\displaystyle\\lim_{x \\to ${to}} `;
  const col = (...v) => `\\begin{pmatrix} ${v.map((x) => (typeof x === "string" ? x : num(x))).join(" \\\\ ")} \\end{pmatrix}`;
  const add = (home, level, calculator) => (id, unknown, syllabus, skills, title, build) =>
    E.registerAll({ home, format: "value", calculator: () => calculator }, [{ type: id, unknown, representation: "equation", levels: [level], syllabus, skills, title, build }]);
  const HL = add("aa-hl", 3, false), SL = add("aa-sl", 3, false), AIH = add("ai-hl", 3, false), AIH4 = add("ai-hl", 4, true), AIS = add("ai-sl", 3, false);
  const until = (make) => { for (let i = 0; i < 500; i++) { const r = make(); if (r) return r; } throw new Error("no parameters found"); };
  const TRIPLES = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25], [20, 21, 29], [21, 20, 29]];

  // ======== AA HL ========
  HL("t5-more-limit-product", "rewrite-as-quotient", ["5.13"], ["AHL5.13.lhopital", "AHL5.13.indeterminate-form-condition"], "Turn a product into a quotient before using l'Hôpital's rule", ({ rng }) => {
    const a = rng.int(2, 9), b = rng.int(2, 9), c = rng.int(1, 4), m = rng.int(2, 3);
    return { params: { a, b, c, m }, stem: `Let $g(x) = ${b}x\\ln\\left(1 + \\dfrac{${a}}{x}\\right)$ for $x > 0$.`, parts: [
      P(`By writing $x = \\dfrac{1}{u}$, use l'Hôpital's rule to find $${LIM("\\infty")}g(x)$.`, 4, ans.int(a * b), `As $x \\to \\infty$, $u \\to 0$ and $g(x) = \\dfrac{${b}\\ln\\left(1 + ${a}u\\right)}{u}$.`, `At $u = 0$ the numerator and the denominator are both zero, so the rule applies.`, `$\\displaystyle\\lim_{u \\to 0} \\dfrac{${b} \\times ${a}}{1 + ${a}u} = ${b} \\times ${a}$`, `$= ${a * b}$`),
      P(`Hence $${LIM("\\infty")}\\left(1 + \\dfrac{${a}}{x}\\right)^{${m * b}x + ${c}} = ${EX}^{k}$. Find the value of $k$.`, 2, ans.int(m * a * b), `The logarithm of the expression is $${m}g(x) + ${c === 1 ? "" : c}\\ln\\left(1 + \\dfrac{${a}}{x}\\right)$.`, `The second term tends to $0$, so $k = ${m} \\times ${a * b} = ${m * a * b}$.`),
    ] };
  });
  HL("t5-more-limit-away-from-zero", "limit-at-a-point", ["5.13"], ["AHL5.13.lhopital", "AHL5.13.indeterminate-form-condition"], "Use l'Hôpital's rule at a point other than zero", ({ rng }) => {
    const { a, n, m, d, k } = until(() => { const a = rng.int(2, 5), n = rng.int(2, 3), m = rng.int(1, 9), d = n * a ** (n - 1), k = d - m; return k && k !== 1 && { a, n, m, d, k }; });
    return { params: { a, n, m }, stem: `Let $h(x) = ${EX}^{x - ${a}} - 1$.`, parts: [
      P(`Find $${LIM(a)}\\dfrac{x^{${n}} - ${a ** n}}{h(x)}$.`, 3, ans.int(d), `At $x = ${a}$ the numerator and the denominator are both zero, so l'Hôpital's rule applies.`, `$${LIM(a)}\\dfrac{${n}x${n === 2 ? "" : "^{2}"}}{${EX}^{x - ${a}}} = ${d}$`),
      P(`Given that $${LIM(a)}\\dfrac{x^{${n}} - ${a ** n} - k\\left(x - ${a}\\right)}{h(x)} = ${m}$, find the value of $k$.`, 3, ans.int(k), `The numerator is still zero at $x = ${a}$. Its derivative there is $${d} - k$.`, `$${d} - k = ${m}$`, `$k = ${num(k)}$`),
    ] };
  });
  HL("t2-more-even-odd-parts", "separate-odd-and-even", ["2.14"], ["AHL2.14.use-symmetry", "AHL2.14.odd-even-test"], "Separate the odd and even parts of a function from two values", ({ rng }) => {
    const { f, g, a } = until(() => { const f = rng.int(-9, 9), g = rng.int(-9, 9); return f && g && f + g && f - g && { f, g, a: rng.int(1, 6) }; });
    return { params: { a, s: f + g, d: g - f }, stem: `The function $f$ is odd and the function $g$ is even. Let $h(x) = f(x) + g(x)$. It is given that $h(${a}) = ${num(f + g)}$ and $h(-${a}) = ${num(g - f)}$.`, parts: [
      P(`Find the value of $f(${a})$.`, 3, ans.int(f), `$f(-${a}) = -f(${a})$ and $g(-${a}) = g(${a})$`, `$h(${a}) - h(-${a}) = 2f(${a})$`, `$f(${a}) = \\dfrac{1}{2}\\left(${num(f + g)} - ${paren(g - f)}\\right) = ${num(f)}$`),
      P(`Find the value of $g(${a})$.`, 1, ans.int(g), `$g(${a}) = h(${a}) - f(${a}) = ${num(f + g)} - ${paren(f)} = ${num(g)}$`),
      P(`Find the value of the product $f(-${a})\\,g(-${a})$.`, 2, ans.int(-f * g), `$f(-${a}) = ${num(-f)}$ and $g(-${a}) = ${num(g)}$`, `The product is $${num(-f * g)}$.`),
    ] };
  });
  HL("t2-more-meets-own-inverse", "intersection-with-inverse", ["2.14"], ["AHL2.14.inverse-restricted", "AHL2.14.restrict-domain"], "Restrict a quadratic and find where it meets its inverse", ({ rng }) => {
    const h = rng.int(1, 7), s = rng.int(2, 6), k = h + s - s * s;
    return { params: { h, k }, stem: `Let $f(x) = ${poly([1, -2 * h, h * h + k])}$ for $x \\ge c$, where $c$ is the smallest number for which $f$ has an inverse.`, parts: [
      P(`Find the value of $c$.`, 2, ans.int(h), `$f(x) = (x - ${h})^{2}${signed(k)}$`, `The vertex is at $x = ${h}$, so $f$ is one-to-one for $x \\ge ${h}$ and $c = ${h}$.`),
      P(`The domain of $f^{-1}$ is $x \\ge d$. Find the value of $d$.`, 1, ans.int(k), `The domain of $f^{-1}$ is the range of $f$. The least value of $f$ is $${num(k)}$, so $d = ${num(k)}$.`),
      P(`Find the value of $x$ for which $f(x) = f^{-1}(x)$.`, 3, ans.int(h + s), `$f$ is increasing, so its graph meets the graph of $f^{-1}$ on the line $y = x$.`, `$${poly([1, -2 * h - 1, h * h + k])} = 0$`, `$x = ${h + s}$ or $x = ${num(h + 1 - s)}$`, `Only $x = ${h + s}$ is in the domain of $f$.`),
    ] };
  });
  HL("t5-more-inverse-tan-limit", "upper-limit-of-integral", ["5.15"], ["AHL5.15.standard-integrals", "AHL5.15.inverse-trig-derivatives"], "Find the limit of an integral that gives an inverse tangent", ({ rng }) => {
    const a = rng.int(2, 9), [d, v, tex] = rng.pick([[3, Math.sqrt(3), surd(3, a)], [4, 1, num(a)], [6, 1 / Math.sqrt(3), a % 3 ? `\\dfrac{${surd(3, a)}}{3}` : surd(3, a / 3)]]), m = rng.int(1, 5) ;
    return { params: { a, d, m }, stem: `It is given that $\\displaystyle\\int_{0}^{k} \\dfrac{${m * a}}{x^{2} + ${a * a}}\\,\\mathrm{d}x = ${piFrac(m, d)}$, where $0 < k < ${2 * a}$.`, parts: [
      P(`The value of the integral can be written as $m\\arctan\\left(\\dfrac{k}{n}\\right)$, where $n > 0$. Find the value of $n$.`, 2, ans.int(a), `$\\displaystyle\\int \\dfrac{1}{x^{2} + ${a * a}}\\,\\mathrm{d}x = \\dfrac{1}{${a}}\\arctan\\left(\\dfrac{x}{${a}}\\right) + C$`, `The integral is $${m === 1 ? "" : m}\\arctan\\left(\\dfrac{k}{${a}}\\right)$, so $n = ${a}$.`),
      P(`Write down the value of $m$.`, 1, ans.int(m), `From the same expression, $m = ${m}$.`),
      P(`Find the exact value of $k$.`, 3, ans.exact(a * v, tex), `$\\arctan\\left(\\dfrac{k}{${a}}\\right) = ${piFrac(1, d)}$`, `$k = ${a}\\tan ${piFrac(1, d)}$`, `$k = ${tex}$`),
    ] };
  });
  HL("t5-more-differentiate-to-integrate", "hence-integrate-arctan", ["5.15", "5.16"], ["AHL5.15.inverse-trig-derivatives", "AHL5.15.linear-composites"], "Differentiate a product with arctan, then use it to integrate", ({ rng }) => {
    const k = rng.int(2, 9), c = rng.int(1, 5), cx = c === 1 ? "" : c;
    const g = (() => { let x = c, y = 2 * k; while (y) [x, y] = [y, x % y]; return x; })(), lt = `\\dfrac{${c / g === 1 ? "" : c / g}\\ln 2}{${2 * k / g}}`;
    return { params: { k, c }, stem: `Let $f(x) = ${cx}x\\arctan(${k}x)$.`, parts: [
      P(`Find the exact value of $f'\\left(\\dfrac{1}{${k}}\\right)$.`, 3, ans.exact(c * (Math.PI / 4 + 0.5), `${piFrac(c, 4)} + ${frac(c, 2)}`), `$f'(x) = ${cx}\\arctan(${k}x) + \\dfrac{${c * k}x}{1 + ${k * k}x^{2}}$`, `At $x = \\dfrac{1}{${k}}$ this is $${piFrac(c, 4)} + ${frac(c, 2)}$.`),
      P(`Hence find the exact value of $\\displaystyle\\int_{0}^{\\frac{1}{${k}}} ${cx}\\arctan(${k}x)\\,\\mathrm{d}x$.`, 4, ans.exact(c * (Math.PI / 4 - Math.LN2 / 2) / k, `${piFrac(c, 4 * k)} - ${lt}`), `Integrating $f'(x)$: $\\displaystyle\\int ${cx}\\arctan(${k}x)\\,\\mathrm{d}x = f(x) - \\int \\dfrac{${c * k}x}{1 + ${k * k}x^{2}}\\,\\mathrm{d}x$`, `$= ${cx}x\\arctan(${k}x) - ${coef([c, 2 * k], `\\ln\\left(1 + ${k * k}x^{2}\\right)`)} + C$`, `From $0$ to $\\dfrac{1}{${k}}$ the value is $${piFrac(c, 4 * k)} - ${lt}$.`),
    ] };
  });
  HL("t2-more-oblique-reconstruct", "coefficients-from-asymptotes", ["2.13"], ["AHL2.13.oblique-asymptote", "AHL2.13.vertical-asymptotes"], "Rebuild a rational function from its asymptotes and a point", ({ rng }) => {
    const { m, n, h, s, r } = until(() => { const m = rng.int(1, 4), n = rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), h = rng.pick([-4, -3, -2, 2, 3, 4]), s = rng.int(-6, 6), r = (n - s) * h; return r && s && n - m * h && { m, n, h, s, r }; });
    return { params: { m, n, h, s }, stem: `Let $f(x) = \\dfrac{ax^{2} + bx + c}{x${signed(-h)}}$. The graph of $f$ has the line $y = ${poly([m, n])}$ as an asymptote and crosses the $y$-axis at $(0,\\, ${num(s)})$.`, parts: [
      P(`Find the value of $c$.`, 1, ans.int(-h * s), `$f(0) = \\dfrac{c}{${num(-h)}} = ${num(s)}$, so $c = ${num(-h * s)}$.`),
      P(`Find the value of $a$.`, 2, ans.int(m), `$f(x) = ${poly([m, n])} + \\dfrac{r}{x${signed(-h)}}$ for a constant $r$, so $ax^{2} + bx + c = (${poly([m, n])})(x${signed(-h)}) + r$.`, `Compare the coefficients of $x^{2}$: $a = ${m}$`),
      P(`Find the value of $b$.`, 2, ans.int(n - m * h), `Compare the coefficients of $x$: $b = ${num(n)} + ${m} \\times ${paren(-h)}$`, `$b = ${num(n - m * h)}$`),
    ] };
  });
  HL("t2-more-linear-over-quadratic", "coefficients-from-features", ["2.13"], ["AHL2.13.vertical-asymptotes", "AHL2.13.intercepts"], "Rebuild a linear over quadratic function from its graph's features", ({ rng }) => {
    const { u, v, a, p } = until(() => { const u = rng.int(-6, -1), v = rng.int(1, 6), a = rng.int(-5, 5), p = rng.pick([-3, -2, -1, 1, 2, 3]); return u + v && a && a !== u && a !== v && (p * a) % (u * v) === 0 && { u, v, a, p }; });
    const c = u * v, q = -p * a, y0 = q / c;
    return { params: { u, v, a, y0 }, stem: `Let $f(x) = \\dfrac{px + q}{x^{2} + bx + c}$. The graph of $f$ has vertical asymptotes $x = ${num(u)}$ and $x = ${num(v)}$, and it crosses the axes at $(${num(a)},\\, 0)$ and $(0,\\, ${num(y0)})$.`, parts: [
      P(`Find the value of $b$.`, 1, ans.int(-(u + v)), `The denominator is $(x${signed(-u)})(x${signed(-v)}) = ${poly([1, -(u + v), c])}$, so $b = ${num(-(u + v))}$.`),
      P(`Find the value of $c$.`, 1, ans.int(c), `From the same expansion, $c = ${num(c)}$.`),
      P(`Find the value of $q$.`, 2, ans.int(q), `$f(0) = \\dfrac{q}{c} = ${num(y0)}$`, `$q = ${num(y0)} \\times ${paren(c)} = ${num(q)}$`),
      P(`Find the value of $p$.`, 2, ans.int(p), `$f(${num(a)}) = 0$, so $${expr([[a, "p"], [q, ""]])} = 0$.`, `$p = ${num(p)}$`),
    ] };
  });
  HL("t3-more-perpendicular-two-values", "two-values-of-parameter", ["3.13"], ["AHL3.13.perpendicular-test", "AHL3.13.scalar-product"], "Find both values that make two vectors perpendicular", ({ rng }) => {
    const { r, s, w } = until(() => { const r = rng.int(-6, 4), s = rng.int(r + 1, 7), w = rng.pick([1, 2, 3, -1, -2]); return r && s && r + s && (r * s) % w === 0 && { r, s, w }; });
    const B = -(r + s), z = (r * s) / w, sq = s * s + B * B + z * z;
    return { params: { B, z, w }, stem: `Let $${V("a")} = ${col("t", B, z)}$ and $${V("b")} = ${col("t", "t", w)}$, where $t$ is a constant. The vectors $${V("a")}$ and $${V("b")}$ are perpendicular.`, parts: [
      P(`Find the smaller possible value of $t$.`, 3, ans.int(r), `$${V("a")} \\cdot ${V("b")} = ${expr([[1, "t^{2}"], [B, "t"], [r * s, ""]])}$`, `This is zero: $(t${signed(-r)})(t${signed(-s)}) = 0$`, `The smaller value is $t = ${num(r)}$.`),
      P(`Find the larger possible value of $t$.`, 1, ans.int(s), `From the other factor, $t = ${num(s)}$.`),
      P(`For the larger value of $t$, find $\\left|${V("a")}\\right|^{2}$.`, 1, ans.int(sq), `$${paren(s)}^{2} + ${paren(B)}^{2} + ${paren(z)}^{2} = ${sq}$`),
    ] };
  });
  HL("t3-more-obtuse-condition", "range-for-obtuse-angle", ["3.13"], ["AHL3.13.scalar-product", "AHL3.13.perpendicular-test"], "Use the sign of the scalar product to decide when an angle is obtuse", ({ rng }) => {
    const { p, q, r, c, d, k0 } = until(() => { const p = rng.int(2, 5), q = rng.int(-5, 5), r = rng.int(-5, 5), c = rng.int(1, 6), d = rng.int(-6, -1), n = -(q * c + r * d), k0 = n / p; return q && r && Number.isInteger(k0) && k0 && c * r !== d * q && { p, q, r, c, d, k0 }; });
    const n = q * c + r * d;
    return { params: { p, q, r, c, d }, stem: `Let $${V("u")} = ${col("k", c, d)}$ and $${V("v")} = ${col(p, q, r)}$. The angle between $${V("u")}$ and $${V("v")}$ is $\\theta$.`, parts: [
      P(`Find the value of $k$ for which $\\theta = 90^\\circ$.`, 3, ans.int(k0), `$${V("u")} \\cdot ${V("v")} = ${p}k + ${paren(c * q)} + ${paren(d * r)}$`, `$${p}k${signed(n)} = 0$`, `$k = ${num(k0)}$`),
      P(`Find the greatest integer value of $k$ for which $\\theta$ is obtuse.`, 2, ans.int(k0 - 1), `$\\cos\\theta$ has the same sign as $${V("u")} \\cdot ${V("v")}$, so $\\theta$ is obtuse when $${p}k${signed(n)} < 0$.`, `$k < ${num(k0)}$, so the greatest integer is $${num(k0 - 1)}$.`),
    ] };
  });
  HL("t1-more-partial-fraction-points", "numerators-from-two-points", ["1.11"], ["AHL1.11.distinct-linear-factors", "AHL1.11.cover-up-or-compare"], "Find partial fractions from two points on the graph", ({ rng }) => {
    const { A, B, p, q, r } = until(() => { const p = rng.int(1, 5), q = rng.int(p + 1, 7), A = rng.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]), B = rng.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]), r = -(A * q + B * p) / (A + B); return A + B && Number.isInteger(r) && r && r !== -p && r !== -q && Math.abs(r) < 13 && { A, B, p, q, r }; });
    const f0 = A * q + B * p;
    return { params: { p, q, r, f0 }, stem: `Let $f(x) = \\dfrac{A}{x + ${p}} + \\dfrac{B}{x + ${q}}$, where $A$ and $B$ are constants. The graph of $f$ passes through $\\left(0,\\, ${frac(f0, p * q)}\\right)$ and $(${num(r)},\\, 0)$.`, parts: [
      P(`Find the value of $A$.`, 4, ans.int(A), `As one fraction the numerator is $A(x + ${q}) + B(x + ${p})$.`, `At $x = 0$: $${q}A + ${p === 1 ? "" : p}B = ${num(f0)}$`, `At $x = ${num(r)}$: $${expr([[r + q, "A"], [r + p, "B"]])} = 0$`, `Eliminate $B$: multiply the first equation by $${num(r + p)}$ and subtract $${p}$ times the second, which gives $${coef(r * (q - p), "A")} = ${num(f0 * (r + p))}$.`, `$A = ${num(A)}$`),
      P(`Find the value of $B$.`, 1, ans.int(B), `Substitute into the first equation: $B = ${num(B)}$`),
      P(`The numerator of $f(x)$, written as a single fraction over $(x + ${p})(x + ${q})$, is $ax + b$. Find the value of $a$.`, 1, ans.int(A + B), `$a = A + B = ${num(A + B)}$`),
    ] };
  });
  HL("t1-more-telescoping-to-infinity", "sum-to-infinity", ["1.11"], ["AHL1.11.distinct-linear-factors", "AHL1.11.cover-up-or-compare"], "Use partial fractions to find what an infinite sum tends to", ({ rng }) => {
    const a = rng.int(0, 5), d = rng.int(2, 3), m = rng.int(1, 5), t = [...Array(d)].map((_, i) => a + 1 + i), D = t.reduce((x, y) => x * y, 1), N = m * t.reduce((x, y) => x + D / y, 0);
    const L1 = a ? `(r + ${a})` : "r", l1 = a ? `r + ${a}` : "r", l2 = `r + ${a + d}`;
    return { params: { a, d, m }, stem: `Let $u_{r} = \\dfrac{${m * d}}{${L1}(${l2})} = \\dfrac{A}{${l1}} + \\dfrac{B}{${l2}}$, where $A$ and $B$ are constants. Let $S_{n} = \\displaystyle\\sum_{r=1}^{n} u_{r}$.`, parts: [
      P(`Find the value of $A$.`, 2, ans.int(m), `$${m * d} = A(${l2}) + B${a ? L1 : "r"}$`, `Let $r = ${num(-a)}$: $${m * d} = ${d}A$, so $A = ${m}$.`),
      P(`Find the value of $B$.`, 1, ans.int(-m), `Let $r = ${num(-a - d)}$: $${m * d} = -${d}B$, so $B = ${-m}$.`),
      P(`Find the exact value that $S_{n}$ approaches as $n \\to \\infty$.`, 3, ans.frac(N, D), `Each negative fraction cancels with a positive fraction ${d === 2 ? "two" : "three"} terms later, so only the first ${d === 2 ? "two" : "three"} positive fractions and the last ${d === 2 ? "two" : "three"} negative ones are left.`, `The last ones tend to $0$ as $n \\to \\infty$.`, `$${t.map((x) => (x === 1 ? num(m) : `\\dfrac{${m}}{${x}}`)).join(" + ")} = ${frac(N, D)}$`),
    ] };
  });
  HL("t2-more-modulus-solution-count", "line-heights-by-solution-count", ["2.16"], ["AHL2.16.modulus-graph", "AHL2.16.f-of-modulus"], "Count the solutions when a horizontal line meets a modulus graph", ({ rng }) => {
    const p = rng.int(1, 6), m = rng.pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 13].filter((x) => x !== p * p));
    return { params: { p, m }, stem: `Let $f(x) = ${poly([1, -2 * p, p * p - m])}$ for $x \\in \\mathbb{R}$.`, parts: [
      P(`Find the value of $k$ for which the equation $\\left|f(x)\\right| = k$ has exactly three solutions.`, 3, ans.int(m), `$f(x) = (x - ${p})^{2} - ${m}$, so the vertex is $(${p},\\, ${-m})$.`, `On the graph of $y = \\left|f(x)\\right|$ the vertex is reflected to $(${p},\\, ${m})$.`, `The line $y = k$ touches that point and cuts the outer parts twice when $k = ${m}$.`),
      P(`Write down the greatest integer $k$ for which $\\left|f(x)\\right| = k$ has exactly four solutions.`, 1, ans.int(m - 1), `Four solutions need $0 < k < ${m}$, so the greatest integer is $${m - 1}$.`),
      P(`Find the value of $k$ for which the equation $f\\left(|x|\\right) = k$ has exactly three solutions.`, 2, ans.int(p * p - m), `The graph of $y = f\\left(|x|\\right)$ is symmetrical about the $y$-axis, so an odd number of solutions must include $x = 0$.`, `$k = f(0) = ${num(p * p - m)}$, and the other solutions are $x = \\pm ${2 * p}$.`),
    ] };
  });
  HL("t2-more-range-under-transforms", "ranges-from-a-range", ["2.16"], ["AHL2.16.squared-or-composite", "AHL2.16.reciprocal-graph", "AHL2.16.modulus-graph"], "Find ranges of a modulus, a square and a reciprocal from the range of f", ({ rng }) => {
    const { a, b } = until(() => { const a = rng.int(2, 9), b = rng.int(2, 9); return a !== b && { a, b }; }), c = rng.int(1, 5), M = Math.max(a, b);
    return { params: { a, b, c }, stem: `A continuous function $f$ has range $-${a} \\le f(x) \\le ${b}$.`, parts: [
      P(`Find the greatest value of $\\left|f(x)\\right|$.`, 1, ans.int(M), `The value of $f$ furthest from zero is $${a > b ? -a : b}$, so the greatest value is $${M}$.`),
      P(`Find the least value of $\\left[f(x)\\right]^{2}$.`, 2, ans.int(0), `$f$ is continuous and takes both negative and positive values, so it takes the value $0$.`, `A square is never negative, so the least value is $0$.`),
      P(`Find the greatest value of $\\dfrac{1}{f(x) + ${a + c}}$.`, 2, ans.frac(1, c), `The denominator lies between $${c}$ and $${a + b + c}$, so it is always positive.`, `The reciprocal is greatest when the denominator is least: $${frac(1, c)}$`),
    ] };
  });
  HL("t3-more-point-at-distance", "point-at-given-distance", ["3.14"], ["AHL3.14.point-on-line", "AHL3.14.line-equation"], "Find a point on a line at a given distance along it", ({ rng }) => {
    const [d0, len] = rng.pick([[[1, 2, 2], 3], [[2, 1, 2], 3], [[2, 3, 6], 7], [[3, 2, 6], 7], [[6, 2, 3], 7], [[1, 4, 8], 9], [[4, 4, 7], 9]]), d = [d0[0], d0[1] * rng.pick([1, -1]), d0[2] * rng.pick([1, -1])];
    const p = [rng.int(-4, 5), rng.int(-4, 5), rng.int(-4, 5)], t = rng.int(2, 5), b = p.map((x, i) => x + t * d[i]), c = p[1] - t * d[1];
    return { params: { p, d, D: t * len }, stem: `The line $L$ has equation $${V("r")} = ${col(...p)} + \\lambda ${col(...d)}$. The point $\\mathrm{A}$ on $L$ has $\\lambda = 0$. The points $\\mathrm{B}$ and $\\mathrm{C}$ on $L$ are each $${t * len}$ units from $\\mathrm{A}$, and $\\mathrm{B}$ has the larger $x$-coordinate.`, parts: [
      P(`Find the value of $\\lambda$ at $\\mathrm{B}$.`, 3, ans.int(t), `The direction vector has length $\\sqrt{${d.map((x) => x * x).join(" + ")}} = ${len}$.`, `So $${len}|\\lambda| = ${t * len}$ and $\\lambda = \\pm ${t}$.`, `The $x$-component of the direction is positive, so $\\lambda = ${t}$ at $\\mathrm{B}$.`),
      P(`Find the $z$-coordinate of $\\mathrm{B}$.`, 1, ans.int(b[2]), `$${num(p[2])} + ${t} \\times ${paren(d[2])} = ${num(b[2])}$`),
      P(`Find the $y$-coordinate of $\\mathrm{C}$.`, 2, ans.int(c), `At $\\mathrm{C}$, $\\lambda = -${t}$.`, `$${num(p[1])} - ${t} \\times ${paren(d[1])} = ${num(c)}$`),
    ] };
  });
  HL("t3-more-sec-tan-sum", "conjugate-of-sec-plus-tan", ["3.9"], ["AHL3.9.pythagorean-identities", "AHL3.9.reciprocal-ratios"], "Find exact ratios from the sum of secant and tangent", ({ rng }) => {
    const { p, q } = until(() => { const p = rng.int(2, 9), q = rng.int(1, p - 1); let x = p, y = q; while (y) [x, y] = [y, x % y]; return x === 1 && { p, q }; });
    return { params: { p, q }, stem: `It is given that $\\sec\\theta + \\tan\\theta = ${frac(p, q)}$, where $0 < \\theta < \\dfrac{\\pi}{2}$.`, parts: [
      P(`Find the value of $\\sec\\theta - \\tan\\theta$.`, 2, ans.frac(q, p), `$\\sec^{2}\\theta - \\tan^{2}\\theta = 1$, so $(\\sec\\theta + \\tan\\theta)(\\sec\\theta - \\tan\\theta) = 1$.`, `$\\sec\\theta - \\tan\\theta = ${frac(q, p)}$`),
      P(`Hence find the value of $\\cos\\theta$.`, 2, ans.frac(2 * p * q, p * p + q * q), `Add the two equations: $2\\sec\\theta = ${frac(p, q)} + ${frac(q, p)} = ${frac(p * p + q * q, p * q)}$`, `$\\cos\\theta = ${frac(2 * p * q, p * p + q * q)}$`),
      P(`Find the value of $\\sin\\theta$.`, 2, ans.frac(p * p - q * q, p * p + q * q), `Subtract the two equations: $\\tan\\theta = ${frac(p * p - q * q, 2 * p * q)}$`, `$\\sin\\theta = \\tan\\theta\\cos\\theta = ${frac(p * p - q * q, p * p + q * q)}$`),
    ] };
  });
  HL("t1-more-complex-plus-modulus", "equation-with-modulus", ["1.12"], ["AHL1.12.equate-parts", "AHL1.12.modulus-argument-values"], "Solve an equation that adds a complex number to its modulus", ({ rng }) => {
    const [x, y, h] = rng.pick(TRIPLES), k = h < 14 ? rng.int(1, 2) : 1, sx = rng.pick([1, -1]) * x * k, sy = rng.pick([1, -1]) * y * k, a = sx + h * k;
    return { params: { a, b: sy }, stem: `The complex number $z = x + ${I}y$, where $x, y \\in \\mathbb{R}$, satisfies $z + |z| = ${a} ${sy < 0 ? "-" : "+"} ${Math.abs(sy)}${I}$.`, parts: [
      P(`Write down the value of $y$.`, 1, ans.int(sy), `$|z|$ is real, so the imaginary parts give $y = ${num(sy)}$.`),
      P(`Find the value of $x$.`, 4, ans.int(sx), `The real parts give $x + \\sqrt{x^{2} + ${y * y * k * k}} = ${a}$.`, `$x^{2} + ${y * y * k * k} = (${a} - x)^{2} = ${a * a} - ${2 * a}x + x^{2}$`, `$${2 * a}x = ${num(a * a - y * y * k * k)}$`, `$x = ${num(sx)}$`),
      P(`Find the value of $|z|^{2}$.`, 1, ans.int(h * h * k * k), `$|z|^{2} = x^{2} + y^{2} = ${h * h * k * k}$`),
    ] };
  });
  HL("t1-more-complex-square-root", "square-root-by-parts", ["1.12"], ["AHL1.12.equate-parts", "AHL1.12.arithmetic"], "Find a square root of a complex number by comparing parts", ({ rng }) => {
    const { x, y } = until(() => { const x = rng.int(1, 7), y = rng.pick([-7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7]); return x * x !== y * y && { x, y }; }), a = x * x - y * y, b = 2 * x * y;
    return { params: { a, b }, stem: `Let $w = ${num(a)} ${b < 0 ? "-" : "+"} ${Math.abs(b)}${I}$. The complex number $z = x + ${I}y$ satisfies $z^{2} = w$, where $x, y \\in \\mathbb{R}$ and $x > 0$.`, parts: [
      P(`Find the value of $xy$.`, 2, ans.int(x * y), `$z^{2} = x^{2} - y^{2} + 2xy${I}$`, `Compare the imaginary parts: $2xy = ${num(b)}$, so $xy = ${num(x * y)}$.`),
      P(`Find the value of $x$.`, 3, ans.int(x), `Compare the real parts: $x^{2} - y^{2} = ${num(a)}$`, `Substitute $y = \\dfrac{${num(x * y)}}{x}$ and multiply by $x^{2}$: $${expr([[1, "x^{4}"], [-a, "x^{2}"], [-x * x * y * y, ""]])} = 0$`, `$(x^{2} - ${x * x})(x^{2} + ${y * y}) = 0$`, `$x^{2}$ cannot be negative, so $x^{2} = ${x * x}$ and $x = ${x}$.`),
      P(`Write down the value of $y$.`, 1, ans.int(y), `$y = ${num(x * y)} \\div ${x} = ${num(y)}$`),
    ] };
  });

  // ======== AA SL ========
  SL("t1-more-difference-of-squares-proof", "prove-then-solve", ["1.6"], ["SL1.6.identity-lhs-rhs", "SL1.6.integer-proof"], "Prove a perfect-square result, then use it", ({ rng }) => {
    const k = rng.int(2, 9), n = rng.int(5, 40), m = n + k;
    return { params: { k, N: m * m - k * k }, stem: `Let $n$ be a positive integer.`, parts: [
      P(`Prove that $n(n + ${2 * k}) + ${k * k}$ is always a perfect square.`, 2, ans.self(`$n(n + ${2 * k}) + ${k * k} = n^{2} + ${2 * k}n + ${k * k} = (n + ${k})^{2}$, and $n + ${k}$ is an integer.`), `Expand: $n^{2} + ${2 * k}n + ${k * k}$`, `Factorise: $(n + ${k})^{2}$. Since $n + ${k}$ is an integer, this is a perfect square.`),
      P(`Hence find the value of $n$ for which $n(n + ${2 * k}) = ${num(m * m - k * k)}$.`, 3, ans.int(n), `$(n + ${k})^{2} = ${num(m * m - k * k)} + ${k * k} = ${num(m * m)}$`, `$n + ${k} = ${m}$, since $n$ is positive`, `$n = ${n}$`),
    ] };
  });
  SL("t1-more-bound-from-square", "greatest-value-from-inequality", ["1.6"], ["SL1.6.deduce-inequality", "SL1.6.inequality-proof"], "Prove an inequality and deduce a greatest value", ({ rng }) => {
    const p = rng.int(1, 8), c = rng.int(2, 9), t = rng.int(2, 6), K = c * t;
    return { params: { p, c, K }, stem: `Let $q(x) = ${poly([1, -2 * p, p * p + c])}$, where $x \\in \\mathbb{R}$.`, parts: [
      P(`Prove that $q(x) \\ge ${c}$ for every real value of $x$.`, 2, ans.self(`$q(x) = (x - ${p})^{2} + ${c}$ and $(x - ${p})^{2} \\ge 0$, so $q(x) \\ge ${c}$.`), `$q(x) = (x - ${p})^{2} + ${c}$`, `A square is never negative, so $q(x) \\ge ${c}$.`),
      P(`Hence find the greatest value of $\\dfrac{${K}}{q(x)}$.`, 2, ans.int(t), `The denominator is positive and its least value is $${c}$.`, `The greatest value is $${frac(K, c)}$.`),
      P(`Write down the value of $x$ at which this greatest value occurs.`, 1, ans.int(p), `Equality needs $(x - ${p})^{2} = 0$, so $x = ${p}$.`),
    ] };
  });
  SL("t5-more-product-stationary", "turning-point-of-product", ["5.6"], ["SL5.6.product-rule", "SL5.6.chain-rule"], "Find the turning point of a linear times exponential function", ({ rng }) => {
    const k = rng.pick([2, 3, 4, 5, -2, -3, -4]), p = rng.int(1, 6), a = k * p;
    const kx = coef(k, "x");
    return { params: { k, p }, stem: `Let $f(x) = (x - ${p})${EX}^{${kx}}$ for $x \\in \\mathbb{R}$.`, parts: [
      P(`Find the value of $f'(0)$.`, 3, ans.int(1 - k * p), `Product rule: $f'(x) = ${EX}^{${kx}} ${signed(k).trim()}(x - ${p})${EX}^{${kx}}$`, `$f'(0) = 1 ${signed(k)} \\times (-${p}) = ${num(1 - k * p)}$`),
      P(`Find the $x$-coordinate of the turning point of the graph of $f$.`, 3, ans.frac(k * p - 1, k), `$f'(x) = ${EX}^{${kx}}(1 ${signed(k)}(x - ${p}))$, and $${EX}^{${kx}}$ is never zero.`, `$1 ${signed(k)}(x - ${p}) = 0$`, `$x = ${p} - ${k < 0 ? "\\left(" : ""}${frac(1, k)}${k < 0 ? "\\right)" : ""} = ${frac(k * p - 1, k)}$`),
    ] };
  });
  SL("t4-more-normal-symmetry-conditional", "conditional-from-symmetry", ["4.9"], ["SL4.9.symmetry-probability", "SL4.9.properties"], "Use the symmetry of a normal curve, with a condition", ({ rng }) => {
    const mu = rng.int(20, 80), d = rng.int(2, 12), p = rng.pick([5, 10, 12, 15, 16, 20, 25, 30, 35, 40]), P2 = p / 100, dn = (v) => num(Number(v.toFixed(4)));
    return { params: { mu, d, p }, stem: `The random variable $X$ is normally distributed with mean $${mu}$. It is given that $\\mathrm{P}(X < ${mu - d}) = ${dn(P2)}$.`, parts: [
      P(`Find $\\mathrm{P}(X < ${mu + d})$.`, 2, ans.dec(1 - P2), `$${mu - d}$ and $${mu + d}$ are the same distance from the mean, so $\\mathrm{P}(X > ${mu + d}) = ${dn(P2)}$.`, `$1 - ${dn(P2)} = ${dn(1 - P2)}$`),
      P(`Find $\\mathrm{P}(${mu - d} < X < ${mu + d})$.`, 1, ans.dec(1 - 2 * P2), `$1 - 2 \\times ${dn(P2)} = ${dn(1 - 2 * P2)}$`),
      P(`Find $\\mathrm{P}(X > ${mu} \\mid X > ${mu - d})$.`, 3, ans.frac(50, 100 - p), `$\\mathrm{P}(X > ${mu}) = 0.5$ and $\\mathrm{P}(X > ${mu - d}) = ${dn(1 - P2)}$`, `Every value above $${mu}$ is also above $${mu - d}$, so the probability is $0.5 \\div ${dn(1 - P2)}$.`, `$= ${frac(50, 100 - p)}$`),
    ] };
  });
  SL("t5-more-parallel-gradient-points", "two-points-with-one-gradient", ["5.3"], ["SL5.3.point-with-given-gradient", "SL5.3.gradient-at-point"], "Find both points where a cubic has a given gradient", ({ rng }) => {
    const { r, s, b, c, g } = until(() => { const r = rng.int(-5, 3), s = rng.int(r + 2, 6), g = rng.int(1, 9), c = 3 * r * s + g; return r + s && r * s && c && (r + s) % 2 === 0 && { r, s, b: -3 * (r + s) / 2, c, g }; }), k = rng.int(1, 6);
    return { params: { b, c, k, g }, stem: `The curve $C$ has equation $y = ${poly([1, b, c, k])}$. At the points $\\mathrm{A}$ and $\\mathrm{B}$ the gradient of $C$ is $${g}$. The point $\\mathrm{A}$ has the smaller $x$-coordinate.`, parts: [
      P(`Find the $x$-coordinate of $\\mathrm{A}$.`, 4, ans.int(r), `$\\dfrac{\\mathrm{d}y}{\\mathrm{d}x} = ${poly([3, 2 * b, c])}$`, `$${poly([3, 2 * b, c])} = ${g}$ gives $${poly([3, 2 * b, c - g])} = 0$`, `$3(x${signed(-r)})(x${signed(-s)}) = 0$`, `$\\mathrm{A}$ has $x = ${num(r)}$.`),
      P(`Write down the $x$-coordinate of $\\mathrm{B}$.`, 1, ans.int(s), `From the other factor, $x = ${num(s)}$.`),
    ] };
  });
  SL("t2-more-transform-backwards", "original-point-from-image", ["2.11"], ["SL2.11.composite-transform", "SL2.11.image-point"], "Work back from an image point through several transformations", ({ rng }) => {
    const a = rng.pick([2, 3, 4, -1, -2, -3]), h = rng.int(1, 6), k = rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), x = rng.int(-6, 6), y = rng.pick([-5, -4, -3, -2, 2, 3, 4, 5]), X = x + h, Y = a * y + k, z = rng.int(1, 4) * a + k;
    return { params: { a, h, k, X, Y, z }, stem: `Let $g(x) = ${coef(a, `f(x - ${h})`)}${signed(k)}$. The point $\\mathrm{A}$ on the graph of $y = f(x)$ is moved to the point $(${num(X)},\\, ${num(Y)})$ on the graph of $y = g(x)$.`, parts: [
      P(`Find the $x$-coordinate of $\\mathrm{A}$.`, 2, ans.int(x), `The graph moved $${h}$ to the right, so undo that.`, `$${num(X)} - ${h} = ${num(x)}$`),
      P(`Find the $y$-coordinate of $\\mathrm{A}$.`, 2, ans.int(y), `$${coef(a, "y")}${signed(k)} = ${num(Y)}$`, `$y = ${num(y)}$`),
      P(`The graph of $g$ has the horizontal asymptote $y = ${num(z)}$. Find $c$, where $y = c$ is the horizontal asymptote of the graph of $f$.`, 2, ans.int((z - k) / a), `Horizontal translations do not change a horizontal asymptote, so $${coef(a, "c")}${signed(k)} = ${num(z)}$.`, `$c = ${num((z - k) / a)}$`),
    ] };
  });

  // ======== AI ========
  AIH4("t3-more-ai-two-triangles", "side-lengths-giving-two-triangles", ["3.8"], ["AI-AHL3.8.ambiguous-case"], "Find which side lengths give two different triangles", ({ rng }) => {
    const { A, b, h } = until(() => { const A = rng.int(25, 65), b = rng.int(8, 20), h = b * Math.sin(A * Math.PI / 180), f = h - Math.floor(h); return f > 0.05 && f < 0.95 && b - Math.ceil(h) >= 2 && { A, b, h }; });
    return { params: { A, b }, stem: `A triangle $\\mathrm{ABC}$ is to be drawn with $\\mathrm{B\\hat{A}C} = ${A}^\\circ$, $\\mathrm{AC} = ${b}\\text{ cm}$ and $\\mathrm{BC} = a\\text{ cm}$.`, parts: [
      P(`Find the value of $a$ for which $\\mathrm{A\\hat{B}C} = 90^\\circ$.`, 2, ans.sf(h), `$a = ${b}\\sin ${A}^\\circ$`, `$a = ${sf(h, 3)}$`),
      P(`Find the smallest integer value of $a$ for which two different triangles can be drawn.`, 2, ans.int(Math.ceil(h)), `The side $\\mathrm{BC}$ must be longer than the perpendicular distance $${sf(h, 3)}\\text{ cm}$ and shorter than $${b}\\text{ cm}$.`, `The smallest integer is $${Math.ceil(h)}$.`),
      P(`Find the number of integer values of $a$ for which two different triangles can be drawn.`, 2, ans.int(b - Math.ceil(h)), `The integers run from $${Math.ceil(h)}$ to $${b - 1}$.`, `There are $${b - Math.ceil(h)}$ of them.`),
    ] };
  });
  AIH("t3-more-ai-unit-circle-symmetry", "ratios-of-related-angles", ["3.8"], ["AI-AHL3.8.pythagorean-identity", "AI-AHL3.8.tan-quotient"], "Use the unit circle for ratios of related angles", ({ rng }) => {
    const [x, y, h] = rng.pick(TRIPLES), k = rng.pick([180, 360]);
    return { params: { y, h, k }, stem: `The angle $\\theta$ satisfies $\\sin\\theta = ${frac(y, h)}$ and $90^\\circ < \\theta < 180^\\circ$.`, parts: [
      P(`Find the exact value of $\\cos\\theta$.`, 3, ans.frac(-x, h), `$\\cos^{2}\\theta = 1 - \\sin^{2}\\theta = ${frac(x * x, h * h)}$`, `$\\theta$ is in the second quadrant, where the cosine is negative.`, `$\\cos\\theta = ${frac(-x, h)}$`),
      P(`Find the exact value of $\\tan\\theta$.`, 1, ans.frac(-y, x), `$\\tan\\theta = \\dfrac{\\sin\\theta}{\\cos\\theta} = ${frac(-y, x)}$`),
      P(`Find the exact value of $\\cos\\left(${k}^\\circ - \\theta\\right)$.`, 2, ans.frac(k === 180 ? x : -x, h), k === 180 ? `The angles $\\theta$ and $180^\\circ - \\theta$ are reflections in the $y$-axis, so the cosine changes sign.` : `The angles $\\theta$ and $360^\\circ - \\theta$ are reflections in the $x$-axis, so the cosine is unchanged.`, `The value is $${frac(k === 180 ? x : -x, h)}$.`),
    ] };
  });
  AIH4("t3-more-ai-line-equal-coordinates", "point-with-equal-coordinates", ["3.11"], ["AI-AHL3.11.point-on-line", "AI-AHL3.11.parametric-form"], "Find where a line meets a condition on its coordinates", ({ rng }) => {
    const { a, d, t } = until(() => { const d = [rng.int(1, 5), rng.int(-5, 5), rng.int(-4, 4)], t = rng.int(2, 6), m = rng.int(-6, 9), a = [m - t * d[0], m - t * d[1], rng.int(-6, 6)]; return d[1] && d[2] && d[0] !== d[1] && a.every((x) => Math.abs(x) < 25) && a[0] && a[1] && { a, d, t }; });
    const z = a[2] + t * d[2], len = Math.hypot(...d) * t;
    return { params: { a, d }, stem: `A straight cable lies along the line $${V("r")} = ${col(...a)} + \\lambda ${col(...d)}$, where distances are in metres. A clip $\\mathrm{K}$ is fixed where the $x$-coordinate and the $y$-coordinate are equal.`, parts: [
      P(`Find the value of $\\lambda$ at $\\mathrm{K}$.`, 2, ans.int(t), `$${expr([[a[0], ""], [d[0], "\\lambda"]])} = ${expr([[a[1], ""], [d[1], "\\lambda"]])}$`, `$\\lambda = ${t}$`),
      P(`Find the $z$-coordinate of $\\mathrm{K}$.`, 1, ans.int(z), `$${num(a[2])} + ${t} \\times ${paren(d[2])} = ${num(z)}$`),
      P(`Find the length of cable, in metres, between the point where $\\lambda = 0$ and $\\mathrm{K}$.`, 2, ans.sf(len), `The length is $${t}\\sqrt{${d.map((x) => x * x).join(" + ")}}$.`, `$= ${sf(len, 3)}$`),
    ] };
  });
  AIH4("t3-more-ai-line-reaches-ground", "where-the-line-reaches-ground", ["3.11"], ["AI-AHL3.11.line-equation", "AI-AHL3.11.point-on-line"], "Find where a straight path through two points reaches the ground", ({ rng }) => {
    const t = rng.int(3, 8), dz = -rng.int(1, 2), z0 = -t * dz, dx = rng.int(3, 9), dy = rng.pick([-8, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7, 8]), x0 = rng.int(-9, 9), y0 = rng.int(-9, 9), p = [x0, y0, z0], q = [x0 + dx, y0 + dy, z0 + dz], X = x0 + t * dx, Y = y0 + t * dy, L = t * Math.hypot(dx, dy, dz);
    return { params: { p, q }, stem: `A straight zip wire passes through the points $\\mathrm{A}(${p.map(num).join(",\\, ")})$ and $\\mathrm{B}(${q.map(num).join(",\\, ")})$, where distances are in metres and the ground is the plane $z = 0$. The wire has equation $${V("r")} = \\overrightarrow{\\mathrm{OA}} + \\lambda\\overrightarrow{\\mathrm{AB}}$ and reaches the ground at $\\mathrm{G}$.`, parts: [
      P(`Find the value of $\\lambda$ at $\\mathrm{G}$.`, 3, ans.int(t), `$\\overrightarrow{\\mathrm{AB}} = ${col(dx, dy, dz)}$`, `The $z$-coordinate is zero: $${expr([[z0, ""], [dz, "\\lambda"]])} = 0$`, `$\\lambda = ${t}$`),
      P(`Find the $x$-coordinate of $\\mathrm{G}$.`, 1, ans.int(X), `$${num(x0)} + ${t} \\times ${dx} = ${num(X)}$`),
      P(`Find the length, in metres, of the wire from $\\mathrm{A}$ to $\\mathrm{G}$.`, 2, ans.sf(L), `$${t}\\sqrt{${[dx, dy, dz].map((x) => x * x).join(" + ")}}$`, `$= ${sf(L, 3)}$`),
    ] };
  });
  AIH("t4-more-ai-sum-or-multiple", "sum-against-multiple", ["4.14"], ["AI-AHL4.14.linear-combination", "AI-AHL4.14.linear-transformation"], "Tell the sum of several items from a multiple of one item", ({ rng }) => {
    const mu = rng.int(120, 200), s = rng.int(5, 15), n = rng.int(3, 9), c = rng.int(5, 30);
    return { params: { mu, s, n, c }, stem: `The mass of an apple has mean $${mu}\\text{ g}$ and standard deviation $${s}\\text{ g}$. The masses of different apples are independent of each other. A bag of mass $${c}\\text{ g}$ holds $${n}$ apples, and $T$ is the total mass in grams of the bag and its apples.`, parts: [
      P(`Find $\\mathrm{E}(T)$.`, 1, ans.int(n * mu + c), `$${n} \\times ${mu} + ${c} = ${num(n * mu + c)}$`),
      P(`Find $\\mathrm{Var}(T)$.`, 2, ans.int(n * s * s), `The variances of the $${n}$ independent masses add, and the constant $${c}$ adds nothing.`, `$${n} \\times ${s}^{2} = ${num(n * s * s)}$`),
      P(`Let $Y = ${n}X$, where $X$ is the mass in grams of one apple. Find $\\mathrm{Var}(Y)$.`, 2, ans.int(n * n * s * s), `Multiplying one variable by $${n}$ multiplies its variance by $${n}^{2}$.`, `$${n * n} \\times ${s * s} = ${num(n * n * s * s)}$`),
    ] };
  });
  AIH4("t4-more-ai-pooled-mean", "combine-two-samples", ["4.14"], ["AI-AHL4.14.unbiased-mean", "AI-AHL4.14.unbiased-variance"], "Combine two samples and estimate the population mean and variance", ({ rng }) => {
    const n = rng.int(5, 12), m = rng.int(5, 12), a = rng.int(20, 50), b = a + rng.pick([-4, -3, -2, 2, 3, 4]), v = rng.int(2, 9), w = rng.int(2, 9), N = n + m, sx = n * a + m * b, sq = n * (v + a * a) + m * (w + b * b), mean = sx / N, un = (sq - N * mean * mean) / (N - 1);
    return { params: { n, m, a, b, v, w }, stem: `Two samples are taken from the same population. The first has size $${n}$, mean $${a}$ and variance $${v}$. The second has size $${m}$, mean $${b}$ and variance $${w}$. Each variance was found by dividing by the sample size. The two samples are put together.`, parts: [
      P(`Find an unbiased estimate of the population mean from the combined sample.`, 2, ans.sf(mean), `$\\dfrac{${n} \\times ${a} + ${m} \\times ${b}}{${N}} = \\dfrac{${sx}}{${N}}$`, `$= ${sf(mean, 3)}$`),
      P(`Find the sum of the squares of all the values in the combined sample.`, 2, ans.int(sq), `For each sample of size $n$, $\\sum x^{2} = n\\left(\\sigma^{2} + \\bar{x}^{2}\\right)$.`, `$${n}(${v} + ${a}^{2}) + ${m}(${w} + ${b}^{2}) = ${num(sq)}$`),
      P(`Find an unbiased estimate of the population variance from the combined sample.`, 2, ans.sf(un), `$s_{n-1}^{2} = \\dfrac{1}{${N - 1}}\\left(${num(sq)} - \\dfrac{${sx}^{2}}{${N}}\\right)$`, `$= ${sf(un, 3)}$`),
    ] };
  });
  AIS("t5-more-ai-profit-from-derivative", "greatest-value-from-derivative", ["5.6", "5.5"], ["AI-SL5.6.solve-gradient-zero", "AI-SL5.6.classify-from-derivative"], "Go from a rate of change to the greatest value of a model", ({ rng }) => {
    const [p, q] = rng.pick([[1, 5], [1, 7], [1, 9], [1, 11], [2, 8], [2, 10], [2, 12], [3, 11], [3, 13]]), c = -rng.int(2, 24), b = 3 * (p + q) / 2, F = (x) => -(x ** 3) + b * x * x - 3 * p * q * x + c;
    return { params: { p, q, c }, stem: `The profit $P$, in thousands of euros, from selling $x$ thousand items satisfies $\\dfrac{\\mathrm{d}P}{\\mathrm{d}x} = ${poly([-3, 3 * (p + q), -3 * p * q])}$ for $x \\ge 0$. When $x = 0$, $P = ${num(c)}$ because of fixed costs.`, parts: [
      P(`Find the value of $x$ at which $P$ has a local maximum.`, 3, ans.int(q), `$${poly([-3, 3 * (p + q), -3 * p * q])} = 0$ gives $x = ${p}$ or $x = ${q}$.`, `The derivative is positive between $${p}$ and $${q}$ and negative after $${q}$.`, `The local maximum is at $x = ${q}$.`),
      P(`Find the value of $P$ at this local maximum.`, 3, ans.int(F(q)), `Integrate: $P = ${poly([-1, b, -3 * p * q, c])}$`, `The constant is $${num(c)}$ because $P = ${num(c)}$ when $x = 0$.`, `At $x = ${q}$, $P = ${num(F(q))}$.`),
    ] };
  });
  AIS("t5-more-ai-fit-minimum", "coefficients-from-minimum", ["5.6"], ["AI-SL5.6.conditions-for-unknowns", "AI-SL5.6.turning-point"], "Fit a cost model to a known minimum point", ({ rng }) => {
    const a = rng.int(1, 9), m = rng.int(2, 9), b = a * m * m, x = until(() => { const x = rng.int(1, 12); return x !== m && b % x === 0 && x; });
    return { params: { m, v: 2 * a * m, x }, stem: `The daily cost $C$, in hundreds of euros, of running a machine at a speed of $x$ metres per second is modelled by $C = ax + \\dfrac{b}{x}$ for $x > 0$, where $a$ and $b$ are constants. The graph of $C$ has its minimum point at $(${m},\\, ${2 * a * m})$.`, parts: [
      P(`Find the value of $a$.`, 4, ans.int(a), `$\\dfrac{\\mathrm{d}C}{\\mathrm{d}x} = a - \\dfrac{b}{x^{2}}$ is zero at $x = ${m}$, so $b = ${m * m}a$.`, `The point is on the graph: $${m}a + \\dfrac{b}{${m}} = ${2 * a * m}$`, `$${m}a + ${m}a = ${2 * a * m}$`, `$a = ${a}$`),
      P(`Find the value of $b$.`, 1, ans.int(b), `$b = ${m * m} \\times ${a} = ${b}$`),
      P(`Find the value of $C$ when $x = ${x}$.`, 1, ans.int(a * x + b / x), `$${a} \\times ${x} + ${b} \\div ${x} = ${a * x + b / x}$`),
    ] };
  });
  AIH4("t1-more-ai-decibel-machines", "add-equal-sources", ["1.9"], ["AI-AHL1.9.combine", "AI-AHL1.9.ratio-quotient-law"], "Use the laws of logarithms to add equal sound sources", ({ rng }) => {
    const L = rng.int(55, 80), n = rng.int(2, 9), up = until(() => { const u = rng.int(6, 14), x = 10 ** (u / 10), f = x - Math.floor(x); return f > 0.03 && f < 0.97 && u; });
    const v = L + 10 * Math.log10(n), N = Math.floor(10 ** (up / 10));
    return { params: { L, n, up }, stem: `The sound level of a source of intensity $J$ is $S = 10\\log_{10}\\left(\\dfrac{J}{J_{0}}\\right)$ decibels, where $J_{0}$ is a constant. One machine has a sound level of $${L}$ decibels. The intensities of several machines add.`, parts: [
      P(`Find the sound level, in decibels, of $${n}$ of these machines together.`, 3, ans.sf(v), `$10\\log_{10}\\left(\\dfrac{${n}J}{J_{0}}\\right) = 10\\log_{10} ${n} + 10\\log_{10}\\left(\\dfrac{J}{J_{0}}\\right)$`, `$= 10\\log_{10} ${n} + ${L}$`, `$= ${sf(v, 3)}$`),
      P(`The total sound level must not be more than $${L + up}$ decibels. Find the greatest number of these machines that can run together.`, 3, ans.int(N), `For $m$ machines, $10\\log_{10} m + ${L} \\le ${L + up}$.`, `$\\log_{10} m \\le ${num(up / 10)}$, so $m \\le ${sf(10 ** (up / 10), 3)}$`, `The greatest number is $${N}$.`),
    ] };
  });
  AIH4("t3-more-ai-equidistant-mast", "point-equidistant-from-three", ["3.5"], ["AI-SL3.5.bisector-equation", "AI-SL3.5.by-inspection"], "Find the point the same distance from three towns", ({ rng }) => {
    const { b, p, q, y } = until(() => { const b = rng.int(2, 7), p = rng.int(1, 2 * b + 3), q = rng.int(2, 12), y = (p * p + q * q - 2 * b * p) / (2 * q); return Number.isInteger(2 * y) && y && Math.abs(y) < 12 && { b, p, q, y }; }), R = Math.hypot(b, y);
    return { params: { b, p, q }, stem: `Three towns are at $\\mathrm{A}(0,\\, 0)$, $\\mathrm{B}(${2 * b},\\, 0)$ and $\\mathrm{C}(${p},\\, ${q})$, where distances are in kilometres. A mast $\\mathrm{M}$ is to be the same distance from all three towns.`, parts: [
      P(`Write down the $x$-coordinate of $\\mathrm{M}$.`, 1, ans.int(b), `$\\mathrm{M}$ is on the perpendicular bisector of $[\\mathrm{AB}]$, which is $x = ${b}$.`),
      P(`Find the $y$-coordinate of $\\mathrm{M}$.`, 3, ans.dec(y), `$\\mathrm{MA} = \\mathrm{MC}$: $${b}^{2} + y^{2} = ${paren(b - p)}^{2} + (y - ${q})^{2}$`, `$${2 * q}y = ${paren(b - p)}^{2} + ${q}^{2} - ${b}^{2} = ${num((b - p) ** 2 + q * q - b * b)}$`, `$y = ${num(y)}$`),
      P(`Find the distance, in kilometres, from $\\mathrm{M}$ to each town.`, 2, ans.sf(R), `$\\mathrm{MA} = \\sqrt{${b}^{2} + ${paren(y)}^{2}}$`, `$= ${sf(R, 3)}$`),
    ] };
  });
})(typeof window !== "undefined" ? window : globalThis);
