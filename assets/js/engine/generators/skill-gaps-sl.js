/* Syllabus skills that had no generated practice in the SL statements (skill coverage audit, December 2026).
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/skill-gaps-sl.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, frac, signed, br, paren, poly, lin, factor, point, sf, dp, surd, expr, coef, unit, deg, list } = fmt;
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (value, text, why) => ({ value, text, why });
  const reg = (def) => E.registerAll({ home: "aa-sl", format: "value", calculator: (level) => level === 4 }, [def])[0];
  const M = (s) => `$${s}$`;
  const pt = (x, y) => `\\left(${num(x)},\\, ${num(y)}\\right)`;
  const DY = "\\dfrac{\\mathrm{d}y}{\\mathrm{d}x}";
  // keeps an answer away from a rounding boundary at 3 s.f.
  const edge = (v) => { const s = Math.abs(v) / Math.pow(10, Math.floor(Math.log10(Math.abs(v))) - 2); return Math.abs(s - Math.floor(s) - 0.5) < 0.03; };

  // ---- 2.1 midpoint ----
  reg({ type: "fn-gap-midpoint", unknown: "midpoint-and-parallel", representation: "equation", levels: [2], syllabus: ["2.1"],
    skills: ["SL2.1.midpoint", "SL2.1.parallel-perpendicular"], title: "Midpoint of a segment, then a parallel line",
    build({ rng }) {
      let x1, y1, x2, y2;
      do { x1 = rng.int(-8, 8); y1 = rng.int(-8, 8); x2 = rng.int(-8, 8); y2 = rng.int(-8, 8); } while (x1 === x2 || y1 === y2 || (x1 + x2) % 2 || (y1 + y2) % 2 || x1 + x2 === 0);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; let g; do { g = rng.nonzero(-4, 4); } while (my - g * mx === 1); // M is not on the given line
      return { params: { x1, y1, x2, y2, g },
        stem: `The points $\\mathrm{A}${pt(x1, y1)}$ and $\\mathrm{B}${pt(x2, y2)}$ are the ends of a line segment. $\\mathrm{M}$ is the midpoint of $[\\mathrm{AB}]$.`,
        parts: [
          P("Find the $x$-coordinate of $\\mathrm{M}$.", 1, ans.int(mx, { misconceptions: (x2 - x1) / 2 !== mx ? [{ value: (x2 - x1) / 2, text: "That is half the difference of the coordinates. A midpoint uses half their sum." }] : [] }), `$\\dfrac{${num(x1)} + ${paren(x2)}}{2} = ${num(mx)}$`),
          P("Find the $y$-coordinate of $\\mathrm{M}$.", 1, ans.int(my), `$\\dfrac{${num(y1)} + ${paren(y2)}}{2} = ${num(my)}$`),
          P(`A line through $\\mathrm{M}$ is parallel to $y = ${lin(g, 1)}$. Find its $y$-intercept.`, 2, ans.int(my - g * mx), `Parallel lines have equal gradients, so the line is $y = ${coef(g, "x")} + c$.`, `Substitute $\\mathrm{M}$: $${num(my)} = ${num(g)}${br(mx)} + c$, so $c = ${num(my - g * mx)}$.`),
        ] };
    } });
  reg({ type: "fn-gap-midpoint", unknown: "other-end-from-midpoint", representation: "words", levels: [3], syllabus: ["2.1"],
    skills: ["SL2.1.midpoint", "SL2.1.parallel-perpendicular", "SL2.1.intercepts"], title: "Work back from a midpoint to a perpendicular line",
    build({ rng }) {
      let ax, ay, mx, my;
      do { ax = rng.int(-6, 6); ay = rng.int(-6, 6); mx = rng.int(-6, 6); my = rng.int(-6, 6); } while (mx === ax || my === ay || Math.abs(mx - ax) === Math.abs(my - ay));
      const bx = 2 * mx - ax, by = 2 * my - ay, dx = mx - ax, dy = my - ay;
      const cN = my * dy + mx * dx; // perpendicular: y = -(dx/dy)x + cN/dy
      return { params: { ax, ay, mx, my },
        stem: `The midpoint of $[\\mathrm{AB}]$ is $\\mathrm{M}${pt(mx, my)}$, and $\\mathrm{A}$ is the point $${pt(ax, ay)}$. The line $L$ passes through $\\mathrm{M}$ and is perpendicular to $[\\mathrm{AB}]$.`,
        parts: [
          P("Find the $x$-coordinate of $\\mathrm{B}$.", 1, ans.int(bx), `$\\dfrac{${num(ax)} + x}{2} = ${num(mx)}$ gives $x = 2${br(mx)} - ${paren(ax)} = ${num(bx)}$.`),
          P("Find the $y$-coordinate of $\\mathrm{B}$.", 1, ans.int(by), `$y = 2${br(my)} - ${paren(ay)} = ${num(by)}$`),
          P("Find the gradient of $L$.", 2, ans.frac(-dx, dy), `The gradient of $[\\mathrm{AB}]$ is $\\dfrac{${num(my)} - ${paren(ay)}}{${num(mx)} - ${paren(ax)}} = ${frac(dy, dx)}$.`, `Perpendicular gradients multiply to $-1$, so the gradient of $L$ is $${frac(-dx, dy)}$.`),
          P("Find the $y$-intercept of $L$.", 2, ans.frac(cN, dy), `$L$ has equation $y = mx + c$ with $m = ${frac(-dx, dy)}$ and passes through $\\mathrm{M}$.`, `$c = ${num(my)} - \\left(${frac(-dx, dy)}\\right)${br(mx)} = ${frac(cN, dy)}$`),
        ] };
    } });

  // ---- 2.5 identity function ----
  reg({ type: "fn-gap-identity", unknown: "undo-with-inverse", representation: "equation", levels: [3], syllabus: ["2.5"],
    skills: ["SL2.5.identity", "SL2.5.find-inverse", "SL2.5.composite-value"], title: "Use the identity function to recover an inverse",
    build({ rng }) {
      const a = rng.pick([2, 3, 4, 5, -2, -3]), b = rng.nonzero(-9, 9), n = rng.int(11, 59); let c; do { c = rng.int(-5, 6); } while (a * c + b === c); const k = a * c + b, t = rng.nonzero(-7, 7);
      return { params: { a, b, n, k, t },
        stem: `The function $f$ is defined by $f(x) = ${lin(a, b)}$, for $x \\in \\mathbb{R}$. The function $g$ satisfies $(f \\circ g)(x) = x$ for all $x \\in \\mathbb{R}$.`,
        parts: [
          P(`Write down the value of $(f^{-1} \\circ f)(${n})$.`, 1, ans.int(n, { misconceptions: [{ value: a * n + b, text: "That is the output of $f$ alone. The inverse then takes it back to the start." }] }), `$f^{-1} \\circ f$ is the identity function, so it returns its input: $${n}$.`),
          P(`Find $g(${num(k)})$.`, 2, ans.int(c), `Since $f(g(x)) = x$, the value $g(${num(k)})$ is the input that $f$ sends to $${num(k)}$.`, `$${lin(a, b)} = ${num(k)}$ gives $x = ${num(c)}$.`),
          P(`Solve $(g \\circ g)(x) = ${num(t)}$.`, 3, ans.int(a * (a * t + b) + b), `Apply $f$ to both sides: $g(x) = f(${num(t)}) = ${num(a * t + b)}$.`, `Apply $f$ again: $x = f(${num(a * t + b)})$.`, `$x = ${num(a)}${br(a * t + b)} ${signed(b)} = ${num(a * (a * t + b) + b)}$`),
        ] };
    } });

  // ---- 2.6 y-intercept ----
  reg({ type: "fn-gap-quadratic-y-intercept", unknown: "intercept-and-mirror-point", representation: "equation", levels: [2], syllabus: ["2.6"],
    skills: ["SL2.6.y-intercept", "SL2.6.axis-symmetry"], title: "Find a parabola's y-intercept and its mirror point",
    build({ rng }) {
      const a = rng.pick([1, 2, 3, -1, -2, -3]), h = rng.nonzero(-6, 6), k = rng.nonzero(-9, 9), y0 = a * h * h + k;
      return { params: { a, h, k },
        stem: `The graph of $f(x) = ${a === 1 ? "" : a === -1 ? "-" : a}${factor(h)}^{2} ${signed(k)}$ crosses the $y$-axis at $\\mathrm{A}$. The point $\\mathrm{B}$ is a different point on the graph with the same $y$-coordinate as $\\mathrm{A}$.`,
        parts: [
          P("Find the $y$-coordinate of $\\mathrm{A}$.", 2, ans.int(y0, { misconceptions: [{ value: k, text: "That is the $y$-coordinate of the vertex. Substitute $x = 0$ into the whole expression." }] }), "The graph crosses the $y$-axis where $x = 0$.", `$f(0) = ${num(a)}${br(-h)}^{2} ${signed(k)} = ${num(y0)}$`),
          P("Find the $x$-coordinate of $\\mathrm{B}$.", 2, ans.int(2 * h), `The axis of symmetry is $x = ${num(h)}$.`, `$\\mathrm{A}$ is at $x = 0$, so its mirror image is at $x = 2${br(h)} = ${num(2 * h)}$.`),
        ] };
    } });

  // ---- 2.8 reciprocal, intercepts, constants ----
  reg({ type: "fn-gap-reciprocal", unknown: "constant-and-self-inverse", representation: "equation", levels: [2], syllabus: ["2.8"],
    skills: ["SL2.8.reciprocal"], title: "Properties of a reciprocal graph",
    build({ rng }) {
      const p = rng.nonzero(-9, 9), q = rng.pick([2, 3, 4, 5, 6, 7, 8, 9]), k = p * q; let n; do { n = rng.int(11, 40); } while (n === Math.abs(k));
      const quad = k > 0 ? "same" : "opp";
      const opts = { same: O("same", "The first and third quadrants"), opp: O("opp", "The second and fourth quadrants"), up: O("up", "The first and second quadrants", "That needs $y$ positive for every $x$, but $y$ changes sign with $x$."), right: O("right", "The first and fourth quadrants", "The graph has a branch on each side of the $y$-axis.") };
      return { params: { p, q, n },
        stem: `The graph of $f(x) = \\dfrac{k}{x}$, where $x \\ne 0$, passes through the point $${pt(p, q)}$.`,
        parts: [
          P("Find the value of $k$.", 1, ans.int(k), `$k = xy = ${paren(p)} \\times ${num(q)} = ${num(k)}$`),
          P("In which quadrants does the graph lie?", 1, ans.choice(rng, opts[quad], Object.values(opts).filter((o) => o.value !== quad)), k > 0 ? "$xy$ is positive, so $x$ and $y$ always have the same sign." : "$xy$ is negative, so $x$ and $y$ always have opposite signs."),
          P(`Find $f(f(${n}))$.`, 2, ans.int(n), `$f(${n}) = \\dfrac{${num(k)}}{${n}}$, and dividing $${num(k)}$ by this fraction gives $${n}$.`, "The function $f$ is its own inverse, so applying it twice returns the input."),
        ] };
    } });
  reg({ type: "fn-gap-rational-features", unknown: "constants-from-features", representation: "words", levels: [3], syllabus: ["2.8"],
    skills: ["SL2.8.find-constants", "SL2.8.rational-intercepts", "SL2.8.asymptotes"], title: "Recover a rational function from its features",
    build({ rng }) {
      let a, d, y0; do { a = rng.nonzero(-5, 5); d = rng.nonzero(-6, 6); y0 = rng.nonzero(-6, 6); } while (y0 === a);
      const b = y0 * d;
      return { params: { a, d, y0 },
        stem: `The function $f(x) = \\dfrac{ax + b}{x + d}$, where $a$, $b$ and $d$ are constants, has a graph with asymptotes $x = ${num(-d)}$ and $y = ${num(a)}$. The graph crosses the $y$-axis at $${pt(0, y0)}$.`,
        parts: [
          P("Write down the value of $d$.", 1, ans.int(d, { misconceptions: [{ value: -d, text: "The denominator must be zero at the vertical asymptote, so the sign changes." }] }), `The denominator is zero when $x = ${num(-d)}$, so $d = ${num(d)}$.`),
          P("Find the value of $b$.", 2, ans.int(b), `At $x = 0$, $f(0) = \\dfrac{b}{d}$, so $\\dfrac{b}{${num(d)}} = ${num(y0)}$.`, `$b = ${num(b)}$`),
          P("Find the $x$-intercept of the graph.", 2, ans.frac(-b, a), `The horizontal asymptote gives $a = ${num(a)}$.`, `The graph meets the $x$-axis where the numerator is zero: $${lin(a, b)} = 0$, so $x = ${frac(-b, a)}$.`),
        ] };
    } });

  // ---- 2.9 log domain ----
  reg({ type: "fn-gap-log-domain", unknown: "boundary-and-zero", representation: "equation", levels: [2], syllabus: ["2.9"],
    skills: ["SL2.9.log-domain", "SL2.9.log-graph"], title: "Domain, asymptote and zero of a logarithmic function",
    build({ rng }) {
      const a = rng.pick([2, 3, 4, 5]), b = rng.nonzero(-11, 11);
      return { params: { a, b }, stem: `Consider the function $f(x) = \\ln\\left(${lin(a, b)}\\right)$, with the largest possible domain.`,
        parts: [
          P("The domain of $f$ is $x > k$. Find the value of $k$.", 2, ans.frac(-b, a), `The argument of a logarithm must be positive: $${lin(a, b)} > 0$.`, `$x > ${frac(-b, a)}$, so $k = ${frac(-b, a)}$. The line $x = ${frac(-b, a)}$ is the vertical asymptote.`),
          P("Find the $x$-intercept of the graph of $f$.", 2, ans.frac(1 - b, a, { misconceptions: b !== 0 ? [{ value: -b / a, text: "That is where the argument is zero. The logarithm is zero when its argument is one." }] : [] }), `$\\ln\\left(${lin(a, b)}\\right) = 0$ when $${lin(a, b)} = 1$.`, `$x = ${frac(1 - b, a)}$`),
        ] };
    } });

  // ---- 2.10 inequality with technology ----
  reg({ type: "fn-gap-inequality-gdc", unknown: "interval-endpoints", representation: "equation", levels: [4], syllabus: ["2.10"],
    skills: ["SL2.10.inequality-graphical", "SL2.10.solve-gdc"], title: "Solve an inequality from two graphs",
    build({ rng }) {
      let a, c, d, f, lo, hi;
      const bis = (F, l, h) => { for (let i = 0; i < 100; i++) { const x = (l + h) / 2; if ((F(l) < 0) === (F(x) < 0)) l = x; else h = x; } return (l + h) / 2; };
      do { a = rng.int(5, 14); c = rng.int(2, 9) / 10; d = rng.int(2, 9); f = (x) => a - x * x - d * Math.exp(-c * x); const top = 0.5; lo = f(top) > 0.4 && f(-6) < 0 ? bis(f, -6, top) : NaN; hi = bis(f, top, 8); } while (!(lo > -5.9) || edge(lo) || edge(hi) || Math.abs(lo) < 0.05 || edge(hi - lo) || Math.min(Math.abs(lo - Math.round(lo)), Math.abs(hi - Math.round(hi))) < 0.02);
      return { params: { a, c, d }, stem: `Consider $f(x) = ${a} - x^{2}$ and $g(x) = ${d}\\mathrm{e}^{-${num(c)}x}$, for $x \\in \\mathbb{R}$. The solution of $f(x) > g(x)$ is $p < x < q$.`,
        parts: [
          P("Find the value of $p$.", 2, ans.sf(lo), "Graph $y = f(x)$ and $y = g(x)$ and find where they meet.", `The left intersection is at $x = ${sf(lo)}$.`),
          P("Find the value of $q$.", 1, ans.sf(hi), `The right intersection is at $x = ${sf(hi)}$.`),
          P("How many integers satisfy $f(x) > g(x)$?", 2, ans.int(Math.floor(hi) - Math.ceil(lo) + 1), "The graph of $f$ is above the graph of $g$ only between the intersections.", `The integers run from $${num(Math.ceil(lo))}$ to $${num(Math.floor(hi))}$, so there are $${Math.floor(hi) - Math.ceil(lo) + 1}$.`),
        ] };
    } });

  // ---- 3.1 angle between two lines in a solid ----
  reg({ type: "t3-gap-angle-two-lines", unknown: "pyramid-edges", representation: "words", levels: [4], syllabus: ["3.1", "3.2"],
    skills: ["SL3.1.angle-two-lines", "SL3.1.distance-3d", "SL3.2.cosine-rule-angle"], title: "Angle between two edges of a pyramid",
    build({ rng }) {
      let s, h, e2, adj, opp;
      do { s = rng.int(5, 16); h = rng.int(5, 18); e2 = h * h + s * s / 2; adj = Math.acos((2 * e2 - s * s) / (2 * e2)) * 180 / Math.PI; opp = Math.acos((2 * e2 - 2 * s * s) / (2 * e2)) * 180 / Math.PI; } while (edge(adj) || edge(opp) || edge(Math.sqrt(e2)) || opp > 150);
      return { params: { s, h },
        stem: `A right pyramid has a square base $\\mathrm{ABCD}$ of side $${unit(s, "cm")}$ and vertex $\\mathrm{V}$. The vertex is $${unit(h, "cm")}$ vertically above the centre of the base.`,
        parts: [
          P("Find the length of the edge $[\\mathrm{VA}]$, in centimetres.", 2, ans.sf(Math.sqrt(e2)), `Half the diagonal of the base has length $\\dfrac{${s}\\sqrt{2}}{2} = ${sf(s / Math.SQRT2)}$.`, `$\\mathrm{VA} = \\sqrt{${h}^{2} + ${num(s * s / 2)}} = ${sf(Math.sqrt(e2))}$`),
          P("Find the angle between the edges $[\\mathrm{VA}]$ and $[\\mathrm{VB}]$, in degrees.", 2, ans.sf(adj), `Triangle $\\mathrm{VAB}$ has sides $\\sqrt{${num(e2)}}$, $\\sqrt{${num(e2)}}$ and $${s}$.`, `$\\cos \\mathrm{A\\hat{V}B} = \\dfrac{2(${num(e2)}) - ${s}^{2}}{2(${num(e2)})}$, so the angle is $${sf(adj)}^\\circ$.`),
          P("Find the angle between the edges $[\\mathrm{VA}]$ and $[\\mathrm{VC}]$, in degrees.", 2, ans.sf(opp), `$\\mathrm{AC}$ is a diagonal of the base, so $\\mathrm{AC}^{2} = 2(${s}^{2}) = ${2 * s * s}$.`, `$\\cos \\mathrm{A\\hat{V}C} = \\dfrac{2(${num(e2)}) - ${2 * s * s}}{2(${num(e2)})}$, so the angle is $${sf(opp)}^\\circ$.`),
        ] };
    } });
  // ---- 3.2 an angle from three sides, at exam level ----
  reg({ type: "t3-gap-three-sides", unknown: "largest-angle-area-height", representation: "words", levels: [4], syllabus: ["3.2"],
    skills: ["SL3.2.cosine-rule-angle", "SL3.2.area-sine"], title: "A triangular plot from its three sides",
    build({ rng }) {
      let a, b, c, C, area, h;
      do { a = rng.int(45, 120); b = rng.int(45, 120); c = Math.max(a, b) + rng.int(5, 45); C = Math.acos((a * a + b * b - c * c) / (2 * a * b)); area = 0.5 * a * b * Math.sin(C); h = 2 * area / c; } while (a === b || a + b < c + 12 || edge(C * 180 / Math.PI) || edge(area) || edge(h));
      const A = C * 180 / Math.PI;
      return { params: { a, b, c },
        stem: `A triangular field has sides of length $${unit(a, "m")}$, $${unit(b, "m")}$ and $${unit(c, "m")}$. A straight path is to run from the corner with the largest angle to the longest side, meeting that side at a right angle.`,
        parts: [
          P("Find the largest angle of the field, in degrees.", 3, ans.sf(A), `The largest angle is opposite the longest side, $${unit(c, "m")}$.`, `$\\cos \\theta = \\dfrac{${a}^{2} + ${b}^{2} - ${c}^{2}}{2(${a})(${b})}$`, `$\\theta = ${sf(A)}^\\circ$`),
          P("Find the area of the field, in square metres.", 2, ans.sf(area), `$\\dfrac{1}{2}(${a})(${b})\\sin ${sf(A)}^\\circ = ${sf(area)}$, using the unrounded angle.`),
          P("Find the length of the path, in metres.", 2, ans.sf(h), `The path is the height when the longest side is the base: $\\dfrac{1}{2}(${c})h = ${sf(area)}$.`, `$h = ${sf(h)}$`),
        ] };
    } });

  // ---- 4.1 data type ----
  const DATA = [["the number of goals a team scores in a match", "discrete"], ["the time a runner takes to finish a race", "continuous"], ["the mass of an apple", "continuous"], ["the number of pets in a household", "discrete"], ["the height of a sunflower", "continuous"], ["the number of buses that arrive in an hour", "discrete"], ["the temperature of a room", "continuous"], ["the number of messages a student sends in a day", "discrete"], ["the volume of water in a bottle", "continuous"], ["the number of correct answers in a quiz", "discrete"]];
  reg({ type: "t4-gap-data-type", unknown: "classify", representation: "words", levels: [1], syllabus: ["4.1"],
    skills: ["SL4.1.data-type"], title: "Discrete or continuous data", 
    build({ rng }) {
      const want = rng.pick(["discrete", "continuous"]), right = rng.pick(DATA.filter((d) => d[1] === want)), wrong = rng.sample(DATA.filter((d) => d[1] !== want), 3);
      const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
      const why = want === "discrete" ? "This is measured, so it can take any value in an interval: it is continuous." : "This is counted, so it can take only separate values: it is discrete.";
      return { params: { want }, stem: "A student plans to collect four sets of data.",
        parts: [P(`Which of these is ${want} data?`, 1, ans.choice(rng, { text: cap(right[0]), value: right[0] }, wrong.map((w) => ({ text: cap(w[0]), value: w[0], why }))), `${want === "discrete" ? "Discrete data are counted and take separate values" : "Continuous data are measured and can take any value in an interval"}. This is true of ${right[0]}.`)] };
    } });

  // ---- 4.2 / 4.3 cumulative frequency table and grouped mean ----
  const cum = (rng) => {
    const w = rng.pick([5, 10, 20]), n = 5, fs = []; for (let i = 0; i < n; i++) fs.push(rng.int(3, 24));
    const cf = fs.map((_, i) => fs.slice(0, i + 1).reduce((s, x) => s + x, 0)); return { w, fs, cf, total: cf[n - 1] };
  };
  const CTX = [["times, $x$ minutes, taken by visitors to cross a park", "visitors"], ["distances, $x$ kilometres, cycled by members of a club", "members"], ["masses, $x$ grams, of a sample of tomatoes", "tomatoes"]];
  const cumTable = (s) => ({ head: ["Upper boundary $u$", "Number of values with $x \\le u$"], rows: s.cf.map((c, i) => [M(num(s.w * (i + 1))), M(num(c))]) });
  reg({ type: "t4-gap-cumulative-table", unknown: "recover-frequencies", representation: "table", levels: [2], syllabus: ["4.2"], calculator: false,
    skills: ["SL4.2.cumfreq-build", "SL4.2.cumfreq-count"], title: "Recover class frequencies from a cumulative table",
    build({ rng }) {
      let s; const i = rng.int(1, 3); do { s = cum(rng); } while (new Set(s.fs).size < 5);
      const c = rng.pick(s.w === 20 ? CTX : CTX.slice(0, 2)), top = s.fs.indexOf(Math.max(...s.fs)), iv = (k) => `$${num(s.w * k)} < x \\le ${num(s.w * (k + 1))}$`;
      return { params: { w: s.w, cf: s.cf, i }, table: cumTable(s), stem: `The cumulative frequency table shows the ${c[0]}. All values are positive.`,
        parts: [
          P(`Find the number of ${c[1]} with ${iv(i)}.`, 1, ans.int(s.fs[i], { misconceptions: [{ value: s.cf[i], text: "That is the running total. Subtract the total for the class before." }] }), `$${s.cf[i]} - ${s.cf[i - 1]} = ${s.fs[i]}$`),
          P(`Find the number of ${c[1]} with $x > ${num(s.w * (i + 1))}$.`, 1, ans.int(s.total - s.cf[i]), `$${s.total} - ${s.cf[i]} = ${s.total - s.cf[i]}$`),
          P("Which is the modal class?", 2, ans.choice(rng, { text: iv(top), value: top }, [0, 1, 2, 3, 4].filter((k) => k !== top).map((k) => ({ text: iv(k), value: k, why: k === 4 ? "The running total is always greatest at the end. Compare the class frequencies instead." : "Another class has a greater frequency." })), 5), `The class frequencies are ${list(s.fs.map((f) => M(f)))}.`, `The greatest is $${s.fs[top]}$, for ${iv(top)}.`),
        ] };
    } });
  reg({ type: "t4-gap-cumulative-table", unknown: "mean-from-cumulative", representation: "table", levels: [4], syllabus: ["4.3", "4.2"],
    skills: ["SL4.3.grouped-mean", "SL4.2.cumfreq-build", "SL4.3.sd-variance"], title: "Estimate a mean from a cumulative table",
    build({ rng }) {
      let s, mu, sd, i;
      do { s = cum(rng); const xs = s.fs.map((_, k) => s.w * (k + 0.5)); mu = s.fs.reduce((t, f, k) => t + f * xs[k], 0) / s.total; sd = Math.sqrt(s.fs.reduce((t, f, k) => t + f * (xs[k] - mu) ** 2, 0) / s.total); i = rng.int(1, 3); } while (new Set(s.fs).size < 4 || edge(mu) || edge(sd));
      const c = rng.pick(s.w === 20 ? CTX : CTX.slice(0, 2));
      return { params: { w: s.w, cf: s.cf, i }, table: cumTable(s), stem: `The cumulative frequency table shows the ${c[0]}. All values are positive.`,
        parts: [
          P(`Find the number of ${c[1]} with $${num(s.w * i)} < x \\le ${num(s.w * (i + 1))}$.`, 1, ans.int(s.fs[i]), `$${s.cf[i]} - ${s.cf[i - 1]} = ${s.fs[i]}$`),
          P("Estimate the mean.", 3, ans.sf(mu), `The class frequencies are ${list(s.fs.map((f) => M(f)))}.`, `Use the class midpoints ${list(s.fs.map((_, k) => M(num(s.w * (k + 0.5)))))}.`, `The mean is approximately $${sf(mu)}$.`),
          P("Estimate the standard deviation.", 1, ans.sf(sd), `With the midpoints and frequencies in one-variable statistics, $\\sigma = ${sf(sd)}$.`),
          P("Why are these values only estimates?", 1, ans.choice(rng, O("mid", "Each value is replaced by the midpoint of its class."), [O("small", "The sample is too small.", "A larger sample would still be grouped."), O("cum", "The table is cumulative.", "The class frequencies can be recovered exactly."), O("round", "The answers are rounded to three significant figures.", "The estimate would remain even without rounding.")]), "The exact values inside each class are not known, so the midpoint stands in for them."),
        ] };
    } });
  reg({ type: "t4-gap-quartiles-from-iqr", unknown: "quartiles-and-fence", representation: "words", levels: [2], syllabus: ["4.3", "4.2"], calculator: false,
    skills: ["SL4.3.quartiles-from-iqr", "SL4.2.outlier-test"], title: "Quartiles from the median and interquartile range",
    build({ rng }) {
      const h = 2 * rng.int(2, 9), med = rng.int(40, 90), q1 = med - h, q3 = med + h;
      return { params: { iqr: 2 * h, med }, stem: `A data set has median $${med}$ and interquartile range $${2 * h}$. The median is exactly halfway between the lower quartile and the upper quartile.`,
        parts: [
          P("Find the lower quartile.", 1, ans.int(q1, { misconceptions: [{ value: med - 2 * h, text: "The interquartile range is the distance between the quartiles, so only half of it lies below the median here." }] }), `Half of the interquartile range is $${h}$, so the lower quartile is $${med} - ${h} = ${q1}$.`),
          P("Find the upper quartile.", 1, ans.int(q3), `$${med} + ${h} = ${q3}$`),
          P("A value is an outlier if it is more than $1.5$ interquartile ranges above the upper quartile. Find the greatest value that is not an outlier on this side.", 2, ans.int(q3 + 3 * h), `$1.5 \\times ${2 * h} = ${3 * h}$`, `$${q3} + ${3 * h} = ${q3 + 3 * h}$`),
        ] };
    } });

  // ---- 4.6 mutually exclusive ----
  reg({ type: "t4-gap-mutually-exclusive", unknown: "test-from-union", representation: "words", levels: [2], syllabus: ["4.6"], calculator: false,
    skills: ["SL4.6.mutually-exclusive", "SL4.6.union"], title: "Decide whether two events are mutually exclusive",
    build({ rng }) {
      const a = 5 * rng.int(3, 9), b = 5 * rng.int(3, 9), both = rng.bool() ? 0 : 5 * rng.int(1, Math.min(a, b) / 5 - 1), u = a + b - both, ex = both === 0;
      const yes = O("yes", "Yes, because $\\mathrm{P}(A \\cap B) = 0$."), no = O("no", "No, because $\\mathrm{P}(A \\cap B) > 0$.");
      return { params: { a, b, u }, stem: `Two events $A$ and $B$ have $\\mathrm{P}(A) = ${num(a / 100)}$, $\\mathrm{P}(B) = ${num(b / 100)}$ and $\\mathrm{P}(A \\cup B) = ${num(u / 100)}$.`,
        parts: [
          P("Find $\\mathrm{P}(A \\cap B)$.", 2, ans.dec(both / 100), "$\\mathrm{P}(A \\cap B) = \\mathrm{P}(A) + \\mathrm{P}(B) - \\mathrm{P}(A \\cup B)$", `$= ${num(a / 100)} + ${num(b / 100)} - ${num(u / 100)} = ${num(both / 100)}$`),
          P("Are $A$ and $B$ mutually exclusive?", 1, ans.choice(rng, ex ? yes : no, [ex ? no : yes, O("sum", "Yes, because $\\mathrm{P}(A \\cup B) < 1$.", "The union can be less than one whether or not the events overlap."), O("diff", "No, because $\\mathrm{P}(A \\cup B) < 1$.", "The union can be less than one whether or not the events overlap.")]), `Mutually exclusive events cannot happen together. Here $\\mathrm{P}(A \\cap B) = ${num(both / 100)}$, so they are ${ex ? "" : "not "}mutually exclusive.`),
        ] };
    } });
  reg({ type: "t4-gap-mutually-exclusive", unknown: "unknown-probability", representation: "words", levels: [3], syllabus: ["4.6"],
    skills: ["SL4.6.mutually-exclusive", "SL4.6.independent", "SL4.6.union"], title: "Compare mutually exclusive with independent events",
    build({ rng }) {
      const d = rng.pick([10, 12, 15, 20]), a = rng.int(2, d - 4), u = rng.int(a + 1, d - 1);
      const x = u - a; // over d: exclusive P(B); independent: (u-a)/(d-a)
      return { params: { a, u, d }, stem: `Two events $A$ and $B$ have $\\mathrm{P}(A) = ${frac(a, d)}$ and $\\mathrm{P}(A \\cup B) = ${frac(u, d)}$. The value of $\\mathrm{P}(B)$ is not known.`,
        parts: [
          P("Find $\\mathrm{P}(B)$ if $A$ and $B$ are mutually exclusive.", 2, ans.frac(x, d), "For mutually exclusive events, $\\mathrm{P}(A \\cup B) = \\mathrm{P}(A) + \\mathrm{P}(B)$.", `$\\mathrm{P}(B) = ${frac(u, d)} - ${frac(a, d)} = ${frac(x, d)}$`),
          P("Find $\\mathrm{P}(B)$ if $A$ and $B$ are independent.", 3, ans.frac(x, d - a), "For independent events, $\\mathrm{P}(A \\cap B) = \\mathrm{P}(A)\\,\\mathrm{P}(B)$. Let $\\mathrm{P}(B) = p$.", `$${frac(u, d)} = ${frac(a, d)} + p - ${frac(a, d)}p$, so $${frac(d - a, d)}p = ${frac(x, d)}$.`, `$p = ${frac(x, d - a)}$`),
          P("Which statement is true of two events that both have non-zero probability?", 1, ans.choice(rng, O("not", "If they are mutually exclusive, they cannot be independent."), [O("same", "Mutually exclusive and independent mean the same thing.", "One says that the events never happen together; the other says that one does not affect the chance of the other."), O("always", "If they are mutually exclusive, they must be independent.", "If one happens the other cannot, so it does affect the other's probability."), O("ind", "If they are independent, they must be mutually exclusive.", "Independent events with non-zero probabilities can happen together.")]), "If the events are mutually exclusive then $\\mathrm{P}(A \\cap B) = 0$, but $\\mathrm{P}(A)\\,\\mathrm{P}(B)$ is not zero, so they are not independent."),
        ] };
    } });

  // ---- 5.2 increasing for every x ----
  reg({ type: "t5-gap-always-increasing", unknown: "least-gradient", representation: "equation", levels: [2], syllabus: ["5.2", "5.3"], calculator: false,
    skills: ["SL5.2.show-always-increasing", "SL5.3.power-rule"], title: "Explain why a function is always increasing",
    build({ rng }) {
      const a = rng.int(1, 5), b = rng.int(1, 12), c = rng.nonzero(-9, 9), s = rng.sign(), x = rng.nonzero(-3, 3);
      const word = s > 0 ? "increasing" : "decreasing";
      return { params: { a, b, c, s, x }, stem: `Consider the function $f(x) = ${poly([s * a, 0, s * b, c])}$, for $x \\in \\mathbb{R}$.`,
        parts: [
          P(`Find $f'(${num(x)})$.`, 2, ans.int(s * (3 * a * x * x + b)), `$f'(x) = ${poly([3 * a * s, 0, s * b])}$`, `$f'(${num(x)}) = ${num(3 * a * s)}${br(x)}^{2} ${signed(s * b)} = ${num(s * (3 * a * x * x + b))}$`),
          P(`Which reason shows that $f$ is ${word} for all $x$?`, 2, ans.choice(rng, O("sq", `$x^{2} \\ge 0$, so $f'(x) ${s > 0 ? "\\ge" : "\\le"} ${num(s * b)}$ for all $x$.`), [O("one", `$f'(${num(x)}) ${s > 0 ? "> 0" : "< 0"}$.`, "One value of the derivative says nothing about the other values of $x$."), O("cubic", "$f$ is a cubic function.", "Many cubic functions have a maximum and a minimum."), O("two", `$f(1) ${s > 0 ? ">" : "<"} f(0)$.`, "Comparing two points does not show what happens everywhere.")]), `A square is never negative, so $f'(x)$ is always ${s > 0 ? "at least" : "at most"} $${num(s * b)}$.`, `The derivative is ${s > 0 ? "positive" : "negative"} for all $x$, so $f$ is ${word}.`),
        ] };
    } });
  reg({ type: "t5-gap-always-increasing", unknown: "parameter-range", representation: "equation", levels: [3], syllabus: ["5.2", "2.6", "2.7"],
    skills: ["SL5.2.show-always-increasing", "SL5.2.parameter-for-monotonic", "SL2.6.complete-square"], title: "Show that a cubic is always increasing",
    build({ rng }) {
      const h = rng.nonzero(-4, 4), k = rng.int(1, 9), c = rng.nonzero(-8, 8);
      // f' = 3(x - h)^2 + k
      const q = 3 * h * h + k;
      return { params: { h, k, c }, stem: `Let $f(x) = ${poly([1, -3 * h, q, c])}$, for $x \\in \\mathbb{R}$.`,
        parts: [
          P("The derivative can be written as $f'(x) = 3(x - h)^{2} + k$. Find the value of $h$.", 2, ans.int(h), `$f'(x) = ${poly([3, -6 * h, q])}$`, `$= 3\\left(${poly([1, -2 * h, 0])}\\right) + ${q} = 3${factor(h)}^{2} + ${k}$, so $h = ${num(h)}$.`),
          P("Find the value of $k$.", 1, ans.int(k), `$k = ${q} - 3${br(h)}^{2} = ${k}$`),
          P("Hence show that $f$ is increasing for all $x$.", 2, ans.self(`$3${factor(h)}^{2} \\ge 0$, so $f'(x) \\ge ${k} > 0$ for all $x$. A function with a positive derivative everywhere is increasing.`), `A square is never negative, so $f'(x) \\ge ${k}$.`, "$f'(x) > 0$ for all $x \\in \\mathbb{R}$, so $f$ is increasing."),
          P(`Let $g(x) = x^{3} ${signed(-3 * h)}x^{2} + px$. The derivative $g'(x)$ is positive for all $x$ exactly when $p > m$. Find the value of $m$.`, 2, ans.int(3 * h * h), `$g'(x) = 3x^{2} ${signed(-6 * h)}x + p = 3${factor(h)}^{2} + p - ${3 * h * h}$`, `This is positive for all $x$ when $p > ${3 * h * h}$.`),
        ] };
    } });

  // ---- 5.4 parallel / horizontal tangents ----
  reg({ type: "t5-gap-tangent-direction", unknown: "parallel-to-a-line", representation: "equation", levels: [3], syllabus: ["5.4", "5.3"],
    skills: ["SL5.4.parallel-or-perpendicular", "SL5.4.tangent-equation", "SL5.3.point-with-given-gradient"], title: "Tangents parallel to a given line",
    build({ rng }) {
      // y = x^3 + bx + c, tangent gradient m at x = +-t
      let t, b; do { t = rng.int(1, 4); b = rng.nonzero(-9, 9); } while (3 * t * t + b === 0);
      const c = rng.nonzero(-9, 9), m = 3 * t * t + b; let e; do { e = rng.nonzero(-9, 9); } while (Math.abs(e - c) === 2 * t ** 3); // L is not itself a tangent
      const y = t ** 3 + b * t + c, y2 = -(t ** 3) - b * t + c;
      return { params: { t, b, c, m }, stem: `The curve $C$ has equation $y = ${poly([1, 0, b, c])}$. The line $L$ has equation $y = ${lin(m, e)}$. Two tangents to $C$ are parallel to $L$.`,
        parts: [
          P("Find the positive $x$-coordinate of a point where the tangent to $C$ is parallel to $L$.", 3, ans.int(t), `$${DY} = ${poly([3, 0, b])}$, and the tangent must have gradient $${num(m)}$.`, `$${poly([3, 0, b])} = ${num(m)}$ gives $x^{2} = ${t * t}$, so $x = \\pm ${t}$.`, `The positive value is $x = ${t}$.`),
          P("Find the $y$-intercept of the tangent at this point.", 2, ans.int(y - m * t), `At $x = ${t}$, $y = ${num(y)}$.`, `The tangent is $y = ${coef(m, "x")} + k$ with $${num(y)} = ${num(m)}${br(t)} + k$, so $k = ${num(y - m * t)}$.`),
          P("Find the $y$-intercept of the other tangent that is parallel to $L$.", 2, ans.int(y2 + m * t), `At $x = ${-t}$, $y = ${num(y2)}$.`, `$${num(y2)} = ${num(m)}${br(-t)} + k$, so $k = ${num(y2 + m * t)}$.`),
        ] };
    } });
  reg({ type: "t5-gap-tangent-direction", unknown: "horizontal-tangents", representation: "equation", levels: [3], syllabus: ["5.4", "5.3"],
    skills: ["SL5.4.vertical-horizontal-tangent", "SL5.4.normal-equation", "SL5.3.point-with-given-gradient"], title: "Horizontal tangents and a normal",
    build({ rng }) {
      // y' = 6(x-p)(x-q): y = 2x^3 - 3(p+q)x^2 + 6pq x + c
      let p, q; do { p = rng.int(-4, 3); q = p + rng.int(1, 5); } while (p * q === 0);
      const c = rng.int(-9, 9), f = (x) => 2 * x ** 3 - 3 * (p + q) * x * x + 6 * p * q * x + c, m = 6 * p * q;
      return { params: { p, q, c }, stem: `The curve $C$ has equation $y = ${poly([2, -3 * (p + q), 6 * p * q, c])}$.`,
        parts: [
          P("The tangent to $C$ is horizontal at two points. Find the smaller $x$-coordinate.", 3, ans.int(p), `$${DY} = ${poly([6, -6 * (p + q), 6 * p * q])}$`, `A horizontal tangent has gradient zero: $6${factor(p)}${factor(q)} = 0$.`, `$x = ${num(p)}$ or $x = ${num(q)}$, and the smaller is $${num(p)}$.`),
          P("Find the vertical distance between the two horizontal tangents.", 2, ans.int(Math.abs(f(p) - f(q))), `The tangents are $y = ${num(f(p))}$ and $y = ${num(f(q))}$.`, `The distance is $${num(Math.abs(f(p) - f(q)))}$.`),
          P("Find the gradient of the normal to $C$ at the point where $x = 0$.", 2, ans.frac(-1, m), `At $x = 0$, $${DY} = ${num(m)}$.`, `The normal has gradient $${frac(-1, m)}$.`),
        ] };
    } });

  // ---- 5.9 (AI HL 5.13) speed and a given velocity model ----
  reg({ type: "t5-gap-velocity-model", unknown: "value-and-times", representation: "words", levels: [2], syllabus: ["5.9"], calculator: false,
    skills: ["SL5.9.use-velocity-model", "SL5.9.velocity-acceleration"], title: "Use a given velocity model",
    build({ rng }) {
      // v = t^2 - st + r, v = k at t1 < t2
      const t1 = rng.int(1, 4), t2 = t1 + rng.int(2, 5), k = rng.int(-8, 8), s = t1 + t2, r = t1 * t2 + k; let u; do { u = rng.int(0, 9); } while (u === t1 || u === t2);
      const v = (t) => t * t - s * t + r;
      return { params: { s, r, k, u }, stem: `A particle moves in a straight line. Its velocity, $v \\text{ m s}^{-1}$, after $t$ seconds is $v(t) = ${poly([1, -s, r], "t")}$, for $0 \\le t \\le ${t2 + 4}$.`,
        parts: [
          P(`Find the velocity when $t = ${u}$, in metres per second.`, 1, ans.int(v(u)), `$v(${u}) = ${u}^{2} - ${s}(${u}) ${r === 0 ? "" : signed(r)} = ${num(v(u))}$`),
          P(`Find the first time when the velocity is $${num(k)} \\text{ m s}^{-1}$, in seconds.`, 2, ans.int(t1), `$${poly([1, -s, r], "t")} = ${num(k)}$ gives $${poly([1, -s, r - k], "t")} = 0$.`, `$${factor(t1, "t")}${factor(t2, "t")} = 0$, so $t = ${t1}$ or $t = ${t2}$. The first time is $${t1}$.`),
          P(`Find the acceleration at this time, in $\\text{m s}^{-2}$.`, 1, ans.int(2 * t1 - s), `$a = v'(t) = ${lin(2, -s, "t")}$, so $a = ${num(2 * t1 - s)}$.`),
        ] };
    } });
  const SPEED = (rng) => {
    // v = -a(t - h)^2 + k on [0, T]; greatest speed is at the end, where v is negative
    let a, h, k, T; do { a = rng.int(1, 3); h = rng.int(1, 4); k = rng.int(3, 20); T = h + rng.int(3, 6); } while (k - a * h * h === 0 || a * (T - h) ** 2 - k < 2 || a * (T - h) ** 2 - k === k);
    return { a, h, k, T, end: k - a * (T - h) ** 2 };
  };
  reg({ type: "t5-gap-greatest-speed", unknown: "velocity-versus-speed", representation: "equation", levels: [3], syllabus: ["5.9"],
    skills: ["SL5.9.max-speed", "SL5.9.velocity-acceleration"], title: "Greatest velocity and greatest speed",
    build({ rng }) {
      const { a, h, k, T, end } = SPEED(rng), cs = [-a, 2 * a * h, k - a * h * h], big = Math.max(k, -end, -cs[2]);
      return { params: { cs, T }, stem: `A particle moves in a straight line with velocity $v(t) = ${poly(cs, "t")}$ metres per second, for $0 \\le t \\le ${T}$, where $t$ is in seconds.`,
        parts: [
          P("Find the time when the acceleration is zero, in seconds.", 2, ans.int(h), `$a = v'(t) = ${lin(-2 * a, 2 * a * h, "t")}$`, `$a = 0$ when $t = ${h}$.`),
          P("Find the greatest velocity, in metres per second.", 2, ans.int(k), `$v'(t)$ changes from positive to negative at $t = ${h}$, so the velocity is greatest there.`, `$v(${h}) = ${k}$`),
          P("Find the greatest speed, in metres per second.", 3, ans.int(big, { misconceptions: big !== k ? [{ value: k, text: "That is the greatest velocity. Speed is the size of the velocity, so check the ends of the interval too." }] : [] }), "Speed is $\\lvert v \\rvert$, so negative velocities count. Compare the turning point with both ends of the interval.", `$v(0) = ${num(cs[2])}$, $v(${h}) = ${k}$ and $v(${T}) = ${num(end)}$.`, `The greatest speed is $${big}$.`),
        ] };
    } });
  reg({ type: "t5-gap-greatest-speed", unknown: "speed-from-technology", representation: "words", levels: [4], syllabus: ["5.9"],
    skills: ["SL5.9.max-speed", "SL5.9.rest-and-direction"], title: "Greatest speed with technology",
    build({ rng }) {
      let A, w, d, T, v, lo, hi, z;
      const search = (F, a, b) => { let bx = a; for (let i = 0; i <= 4000; i++) { const x = a + (b - a) * i / 4000; if (F(x) > F(bx)) bx = x; } let l = Math.max(a, bx - (b - a) / 4000), r = Math.min(b, bx + (b - a) / 4000); for (let i = 0; i < 80; i++) { const m1 = l + (r - l) / 3, m2 = r - (r - l) / 3; if (F(m1) < F(m2)) l = m1; else r = m2; } return (l + r) / 2; };
      do { A = rng.int(4, 12); w = rng.int(3, 8) / 10; d = rng.int(2, 9); T = rng.int(5, 8); v = (t) => A * t * Math.exp(-w * t) - d; hi = search(v, 0, T); lo = d; z = NaN; if (v(hi) > 0.5) { let l = 0, r = hi; for (let i = 0; i < 90; i++) { const m = (l + r) / 2; if (v(m) < 0) l = m; else r = m; } z = (l + r) / 2; } } while (!(z > 0.05) || hi > T - 0.5 || edge(v(hi)) || edge(z) || edge(hi) || Math.abs(d - v(hi)) < 0.3);
      const big = Math.max(d, v(hi));
      return { params: { A, w, d, T }, stem: `A toy car moves along a straight track. Its velocity after $t$ seconds is $v(t) = ${A}t\\mathrm{e}^{-${num(w)}t} - ${d}$ metres per second, for $0 \\le t \\le ${T}$.`,
        parts: [
          P("Find the first time when the car is at rest, in seconds.", 2, ans.sf(z), "Graph $v$ and find where it first crosses the $t$-axis.", `$t = ${sf(z)}$`),
          P("Find the greatest velocity of the car, in metres per second.", 2, ans.sf(v(hi)), `The graph of $v$ has a maximum at $t = ${sf(hi)}$.`, `The greatest velocity is $${sf(v(hi))}$.`),
          P("Find the greatest speed of the car, in metres per second.", 2, big === d ? ans.int(d) : ans.sf(big), `At the start $v(0) = -${d}$, a speed of $${d}$, and at the end $v(${T}) = ${sf(v(T))}$.`, `The greatest value of $\\lvert v \\rvert$ is $${big === d ? d : sf(big)}$.`),
        ] };
    } });

  // ---- 5.10 / 5.11 rewrite, then integrate; set up an integral ----
  reg({ type: "t5-gap-rewrite-integrand", unknown: "split-the-fraction", representation: "equation", levels: [3], syllabus: ["5.10", "5.11"],
    skills: ["SL5.10.rewrite-before-integrating", "SL5.11.evaluate-definite"], title: "Rewrite an integrand before integrating",
    build({ rng }) {
      const a = 2 * rng.int(1, 4), b = rng.nonzero(-7, 7), c = rng.int(2, 9), k = rng.pick([2, 3, 4, 5]);
      // (a x^2 + b x + c)/x = ax + b + c/x ; from 1 to k
      const whole = (a / 2) * (k * k - 1) + b * (k - 1);
      return { params: { a, b, c, k }, stem: `Let $f(x) = \\dfrac{${poly([a, b, c])}}{x}$, for $x > 0$.`,
        parts: [
          P("Which expression is equal to $f(x)$?", 1, ans.choice(rng, O("ok", M(`${lin(a, b)} + \\dfrac{${c}}{x}`)), [O("last", M(`${lin(a, b)} + ${c}`), "The last term must be divided by $x$ as well."), O("first", M(expr([[a, "x"], [b, ""], [c, "x"]])), "Dividing by $x$ lowers a power; it does not raise it."), O("sq", M(`${poly([a, b, 0])} + \\dfrac{${c}}{x}`), "Every term of the numerator must be divided by $x$.")]), "Divide each term of the numerator by $x$."),
          P(`$\\displaystyle\\int_{1}^{${k}} f(x)\\,\\mathrm{d}x = p + q\\ln ${k}$, where $p$ and $q$ are integers. Find the value of $q$.`, 2, ans.int(c), `$\\displaystyle\\int \\left(${lin(a, b)} + \\dfrac{${c}}{x}\\right)\\mathrm{d}x = ${poly([a / 2, b, 0])} + ${coef(c, "\\ln x")} + C$`, `$${coef(c, `\\ln ${k}`)} - ${coef(c, "\\ln 1")} = ${coef(c, `\\ln ${k}`)}$, so $q = ${c}$.`),
          P("Find the value of $p$.", 2, ans.int(whole), `$\\left(${num(a / 2)}(${k})^{2} ${signed(b * k)}\\right) - \\left(${num(a / 2)} ${signed(b)}\\right) = ${num(whole)}$`),
        ] };
    } });
  reg({ type: "t5-gap-form-integral", unknown: "choose-limits-and-order", representation: "equation", levels: [3], syllabus: ["5.11", "2.7"],
    skills: ["SL5.11.form-integral", "SL5.11.area-between-curves"], title: "Set up the integral for an enclosed area",
    build({ rng }) {
      // line above parabola between p and q
      let p, q; do { p = rng.int(-4, 2); q = p + rng.int(2, 6); } while (p + q === 0 || p * q === 0);
      const g = rng.nonzero(-4, 4), e = rng.nonzero(-6, 6); const B = g - (p + q), C = e + p * q; const n = q - p;
      const I = (a, b, first, second) => `\\displaystyle\\int_{${a}}^{${b}} \\left(\\left(${first}\\right) - \\left(${second}\\right)\\right)\\mathrm{d}x`;
      const par = poly([1, B, C]), line = lin(g, e), s = p + q;
      const square = s % 2 === 0 ? coef(Math.abs(s) / 2, "x^{2}") : `\\dfrac{${coef(Math.abs(s), "x^{2}")}}{2}`;
      return { params: { p, q, g, e }, stem: `The curve $y = ${par}$ and the line $y = ${line}$ enclose a region $R$.`,
        parts: [
          P("Find the smaller $x$-coordinate where the curve and the line meet.", 2, ans.int(p), `$${par} = ${line}$ gives $${poly([1, -(p + q), p * q])} = 0$.`, `$${factor(p)}${factor(q)} = 0$, so $x = ${num(p)}$ or $x = ${num(q)}$.`),
          P("Which integral gives the area of $R$?", 1, ans.choice(rng, O("ok", M(I(p, q, line, par))), [O("order", M(I(p, q, par, line)), "The line is above the curve between the two points, so this gives a negative value."), O("limits", M(I(0, q, line, par)), "The region starts where the graphs meet, not at the $y$-axis."), O("single", M(`\\displaystyle\\int_{${p}}^{${q}} \\left(${par}\\right)\\mathrm{d}x`), "This ignores the line.")]), "Between the intersections the line is above the curve, so integrate line minus curve between the two $x$-values."),
          P("Find the exact area of $R$.", 3, ans.frac(n ** 3, 6), `The integrand simplifies to $${poly([-1, p + q, -p * q])}$.`, `An antiderivative is $-\\dfrac{x^{3}}{3} ${s > 0 ? "+" : "-"} ${square}${p * q ? ` ${p * q < 0 ? "+" : "-"} ${coef(Math.abs(p * q), "x")}` : ""}$.`, `Between $x = ${num(p)}$ and $x = ${num(q)}$ this changes by $${frac(n ** 3, 6)}$.`),
        ] };
    } });
})(typeof window !== "undefined" ? window : globalThis);
