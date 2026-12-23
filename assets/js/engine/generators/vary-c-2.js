/* More ways of practising AA HL subtopics, part 2: de Moivre, proof and systems of equations.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-c-2.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, frac, signed, br, paren, poly, lin, factor, surd, sf, expr, coef, piFrac, gcd } = fmt;
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (value, text, why) => ({ value, text, why });
  const I = "\\mathrm{i}", EX = "\\mathrm{e}", V = (s) => `\\boldsymbol{${s}}`, D = (y, x) => `\\dfrac{\\mathrm{d}${y}}{\\mathrm{d}${x}}`;
  const INT = (a, b, f, x = "x") => `\\displaystyle\\int${a === null ? "" : `_{${a}}^{${b}}`} ${f}\\,\\mathrm{d}${x}`;
  const NZ = (lo, hi) => { const a = []; for (let v = lo; v <= hi; v++) if (v) a.push(v); return a; };
  const col = (...v) => `\\begin{pmatrix} ${v.map((x) => (typeof x === "string" ? x : num(x))).join(" \\\\ ")} \\end{pmatrix}`;
  const pt = (...v) => `(${v.map((x) => (typeof x === "string" ? x : num(x))).join(",\\, ")})`;
  const cx = (a, b) => expr([[a, ""], [b, I]]);
  // a signed term to join on: sb(-1, "x") = "- x"; k(1) = "" for a factor that need not be written
  const sb = (c, body) => `${c < 0 ? "-" : "+"} ${Math.abs(c) === 1 ? "" : num(Math.abs(c))}${body}`, k1 = (c) => (c === 1 ? "" : c === -1 ? "-" : num(c));
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len2 = (a) => dot(a, a);
  // n sqrt(rad) / d in lowest terms, as LaTeX
  const rq = (n, rad, d) => { const p = fmt.sqrtParts(rad), t = n * p.out, g = gcd(t, d) || 1, a = t / g, b = d / g; if (t === 0 || p.in === 1) return frac(t, d); const top = coef(Math.abs(a), `\\sqrt{${p.in}}`); return (a < 0 ? "-" : "") + (b === 1 ? top : `\\dfrac{${top}}{${b}}`); };
  const rv = (n, rad, d) => (n * Math.sqrt(rad)) / d;
  // exact ratios of the angle n pi / d, as [numerator, number under the root, denominator]
  const COS = { "0/1": [1, 1, 1], "1/6": [1, 3, 2], "1/4": [1, 2, 2], "1/3": [1, 1, 2], "1/2": [0, 1, 1], "2/3": [-1, 1, 2], "3/4": [-1, 2, 2], "5/6": [-1, 3, 2], "1/1": [-1, 1, 1] };
  const cosAt = (n, d) => { const q = fmt.Q(n, d); let m = ((q.n % (2 * q.d)) + 2 * q.d) % (2 * q.d); if (m > q.d) m = 2 * q.d - m; const r = fmt.Q(m, q.d); return COS[`${r.n}/${r.d}`]; };
  const sinAt = (n, d) => cosAt(2 * n - d, 2 * d);
  const until = (make, ok = () => true) => { for (let i = 0; i < 3000; i++) { const r = make(); if (r && ok(r)) return r; } throw new Error("no parameters found"); };
  // a calculator answer that is not close to a rounding boundary
  const safe = (v) => { if (!isFinite(v) || Math.abs(v) < 1e-3) return false; const s = Math.abs(v) / 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2); return Math.abs(s - Math.floor(s) - 0.5) > 0.03; };
  const G = (type, unknown, level, code, skills, title, build, opt = {}) => E.registerAll({ home: "aa-hl", format: "value", calculator: () => (opt.calc === undefined ? level === 4 : opt.calc) }, [{ type, unknown, representation: opt.rep || "equation", levels: [level], syllabus: [].concat(code), skills: skills.split(" ").map((s) => (/^A?H?SL|^AHL/.test(s) ? s : `AHL${[].concat(code)[0]}.${s}`)), title, build, ...(opt.niceOk ? { niceOk: true } : {}) }]);

  // ======== 1.14 ========
  const mc = (r, n, d) => `${r === 1 ? "" : num(r)}\\left(\\cos ${piFrac(n, d)} + ${I}\\sin ${piFrac(n, d)}\\right)`;
  const eu = (r, n, d) => `${r === 1 ? "" : num(r)}${EX}^{${n < 0 ? "-" : ""}\\frac{${Math.abs(n) === 1 ? "" : Math.abs(n)}\\pi ${I}}{${d}}}`;
  G("t1-vary-undo-power", "base-from-power", 1, "1.14", "de-moivre-power nth-roots", "Work backwards from a power to the original number", ({ rng }) => {
    const { m, d, n } = until(() => { const n = rng.int(2, 4), d = rng.pick([5, 7, 8, 9, 10, 11, 12]), m = rng.int(1, 5); return 2 * m < d && gcd(m, d) === 1 && (n * m) % d && { m, d, n }; }), r = rng.int(2, n === 2 ? 9 : n === 3 ? 5 : 3);
    return { params: { n, R: r ** n, t: (n * m) / d }, stem: `It is given that $\\left(r(\\cos\\theta + ${I}\\sin\\theta)\\right)^{${n}} = ${mc(r ** n, n * m, d)}$, where $r > 0$ and $0 < \\theta < \\dfrac{\\pi}{2}$.`, parts: [
      P("Find the value of $r$.", 1, ans.int(r), `By De Moivre's theorem $r^{${n}} = ${r ** n}$, so $r = ${r}$.`),
      P("Find the exact value of $\\theta$, in radians.", 1, ans.exact((m / d) * Math.PI, piFrac(m, d)), `The angle is multiplied by $${n}$: $${n}\\theta = ${piFrac(n * m, d)}$`, `$\\theta = ${piFrac(m, d)}$, which is between $0$ and $\\dfrac{\\pi}{2}$.`),
    ] };
  });
  G("t1-vary-root-circle", "radius-and-spacing", 1, "1.14", "nth-roots roots-geometry", "Describe where the roots of a complex number lie", ({ rng }) => {
    const [r, n] = rng.pick([[2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [2, 8], [3, 3], [3, 4], [3, 5], [4, 3], [5, 3], [10, 3], [10, 4]]), a = rng.pick([null, [1, 3], [1, 4], [1, 5], [2, 3], [3, 4]]);
    return { params: { n, R: r ** n, t: a ? a[0] / a[1] : 0 }, stem: `The solutions of the equation $z^{${n}} = ${a ? eu(r ** n, ...a) : num(r ** n)}$ are plotted in an Argand diagram. They lie on a circle with centre at the origin.`, parts: [
      P("Write down the radius of the circle.", 1, ans.int(r), `Every solution has modulus $r$ with $r^{${n}} = ${num(r ** n)}$, so the radius is $${r}$.`),
      P("Lines are drawn from the origin to each solution. Find the exact angle, in radians, between two neighbouring lines.", 1, ans.exact((2 * Math.PI) / n, piFrac(2, n)), `The $${n}$ solutions are equally spaced round a full turn of $2\\pi$.`, `The angle is $2\\pi \\div ${n} = ${piFrac(2, n)}$.`),
    ] };
  });
  G("t1-vary-possible-root-list", "choose-root-list", 1, "1.14", "conjugate-root", "Decide which list of roots is possible", ({ rng }) => {
    const deg = rng.pick([3, 4]), a = rng.pick(NZ(-5, 5)), b = rng.int(1, 5), rs = rng.sample(NZ(-6, 6), 3), L = (v) => `$${v.map(([x, y]) => cx(x, y)).join(",\\ ")}$`;
    const real = rs.slice(0, deg - 2).map((x) => [x, 0]), good = [...real, [a, b], [a, -b]], one = [...rs.slice(0, deg - 1).map((x) => [x, 0]), [a, b]], neg = [...real, [a, b], [-a, b]], im = [...real, [a, b], [a, b + 1]];
    return { params: { deg }, stem: `A polynomial equation of degree $${deg}$ has real coefficients. Each list below shows $${deg}$ numbers.`, parts: [
      P("Which list could be the complete list of solutions?", 1, ans.choice(rng, O(good, L(good)), [O(one, L(one), "A solution that is not real must come with its conjugate."), O(neg, L(neg), "The conjugate changes the sign of the imaginary part, not of the real part."), O(im, L(im), "These two solutions are not conjugates of each other.")]), "When the coefficients are real, solutions that are not real come in conjugate pairs.", `$${cx(a, b)}$ and $${cx(a, -b)}$ are conjugates, so the possible list is ${L(good)}.`),
    ] };
  });
  G("t1-vary-equation-from-root-plot", "power-and-constant", 1, "1.14", "roots-of-unity nth-roots", "Read an equation from a plot of its roots", ({ rng }) => {
    const [n, r] = rng.pick([[3, 1], [3, 2], [3, 3], [3, 4], [4, 1], [4, 2], [4, 3], [5, 1], [5, 2], [6, 1], [6, 2], [7, 1], [8, 1], [8, 2], [3, 5], [4, 4], [5, 3]]), neg = n % 2 === 1 && rng.bool(), c = (neg ? -1 : 1) * r ** n, L = r + 1, pts = [...Array(n)].map((_, k) => { const t = (neg ? Math.PI : 0) + (2 * Math.PI * k) / n; return [r * Math.cos(t), r * Math.sin(t)].map((v) => Number(v.toFixed(6)) + 0); });
    return { params: { pts }, stem: `The dots on the Argand diagram show all the solutions of $z^{n} = c$, where $n$ is a positive integer and $c$ is a real number. One of the solutions is $${neg ? -r : r}$.`, graph: { x: [-L, L], y: [-L, L], xStep: 1, yStep: 1, functions: [], points: pts.map(([x, y]) => ({ x, y })), xLabel: "Re", yLabel: "Im", alt: "Equally spaced dots on a circle about the origin" }, parts: [
      P("Write down the value of $n$.", 1, ans.int(n), `There are $${n}$ dots, and $z^{n} = c$ has $n$ solutions, so $n = ${n}$.`),
      P("Find the value of $c$.", 1, ans.int(c), `The real solution is $${neg ? -r : r}$.`, `$c = ${paren(neg ? -r : r)}^{${n}} = ${num(c)}$`),
    ] };
  }, { rep: "graph" });
  G("t1-vary-power-plus-conjugate-power", "real-sum-of-powers", 2, "1.14", "de-moivre-power", "Add a power to the same power of the conjugate", ({ rng }) => {
    const { m, d, n, r, S } = until(() => { const d = rng.pick([12, 9, 8, 6, 15, 18]), m = rng.int(1, 5), n = rng.int(3, 6), S = fmt.Q(m * n, d); return gcd(m, d) === 1 && 2 * m < d && [3, 4, 6].includes(S.d) && S.n < 2 * S.d && { m, d, n, r: n > 4 ? 2 : rng.int(2, 3), S }; }), c = cosAt(S.n, S.d), R = r ** n, pr = S.n > S.d ? [S.n - 2 * S.d, S.d] : [S.n, S.d], A = rq(2 * R * c[0], c[1], c[2]);
    return { params: { t: m / d, n, r }, stem: `Let $z = ${mc(r, m, d)}$, and let $z^{\\ast}$ be the conjugate of $z$.`, parts: [
      P(`Find the exact argument of $z^{${n}}$, where $-\\pi < \\arg\\left(z^{${n}}\\right) \\le \\pi$.`, 2, ans.exact((pr[0] / pr[1]) * Math.PI, piFrac(...pr)), `Multiply the argument by $${n}$: $${n} \\times ${piFrac(m, d)} = ${piFrac(S.n, S.d)}$`, S.n > S.d ? `Subtract $2\\pi$ to bring it into the range: $${piFrac(...pr)}$` : "This is already in the required range."),
      P(`Hence find the exact value of $z^{${n}} + \\left(z^{\\ast}\\right)^{${n}}$.`, 2, ans.exact(2 * R * rv(...c), A), `The two powers are conjugates, so the sum is twice the real part of $z^{${n}}$.`, `$2 \\times ${r}^{${n}}\\cos\\left(${piFrac(...pr)}\\right) = ${A}$`),
    ] };
  });
  G("t1-vary-square-of-roots", "next-root-by-rotation", 2, "1.14", "roots-geometry nth-roots", "Find the other corners of a square of fourth roots", ({ rng }) => {
    const { a, b } = until(() => { const a = rng.pick(NZ(-8, 8)), b = rng.pick(NZ(-8, 8)); return Math.abs(a) !== Math.abs(b) && { a, b }; }), N = a * a + b * b;
    return { params: { a, b }, stem: `The four solutions of $z^{4} = w$, where $w$ is a complex number, are the corners of a square in an Argand diagram. One solution is $z_{1} = ${cx(a, b)}$. The solution $z_{2}$ is the next corner anticlockwise from $z_{1}$.`, parts: [
      P("Find the real part of $z_{2}$.", 1, ans.int(-b), `The centre of the square is the origin. A quarter turn anticlockwise is multiplication by $${I}$.`, `$z_{2} = ${I}(${cx(a, b)}) = ${cx(-b, a)}$, so the real part is $${num(-b)}$.`),
      P("Write down the imaginary part of $z_{2}$.", 1, ans.int(a), `From $z_{2} = ${cx(-b, a)}$, the imaginary part is $${num(a)}$.`),
      P("Find the area of the square.", 2, ans.int(2 * N), `Each corner is at distance $|z_{1}|$ from the centre, with $|z_{1}|^{2} = ${paren(a)}^{2} + ${paren(b)}^{2} = ${N}$.`, `The square is made of four right-angled triangles, each with area $\\dfrac{1}{2}|z_{1}|^{2}$.`, `The area is $2 \\times ${N} = ${2 * N}$.`),
    ] };
  }, { rep: "words" });
  G("t1-vary-cube-root-of-unity", "simplify-with-omega", 2, "1.14", "roots-of-unity", "Simplify expressions with a complex cube root of unity", ({ rng }) => {
    const { p, q, k, a } = until(() => { const p = rng.int(4, 30), q = rng.int(4, 30); return p % 3 === 1 && q % 3 === 2 && { p, q, k: rng.int(2, 9), a: rng.pick([2, 3, 4, 5, 6, 7, -2, -3, -4, -5]) }; });
    return { params: { p, q, k, a }, stem: "Let $\\omega$ be a solution of $z^{3} = 1$ that is not real. It is given that $1 + \\omega + \\omega^{2} = 0$.", parts: [
      P(`Find the value of $${k} + \\omega^{${p}} + \\omega^{${q}}$.`, 2, ans.int(k - 1), `$\\omega^{3} = 1$, so $\\omega^{${p}} = \\omega$ and $\\omega^{${q}} = \\omega^{2}$.`, `$\\omega + \\omega^{2} = -1$, so the value is $${k} - 1 = ${k - 1}$.`),
      P(`Find the value of $(${a} + \\omega)(${a} + \\omega^{2})$.`, 2, ans.int(a * a - a + 1), `Expand: $${a * a} ${sb(a, "(\\omega + \\omega^{2})")} + \\omega^{3}$`, `$= ${a * a} ${signed(-a)} + 1 = ${a * a - a + 1}$`),
    ] };
  });
  G("t1-vary-growing-powers", "least-power-and-argument", 4, "1.14", "de-moivre-power", "Follow the powers of a complex number as they grow", ({ rng }) => {
    const { a, b, M, n, th, m } = until(() => { const a = rng.int(5, 14) / 10, b = rng.int(3, 12) / 10, m = Math.hypot(a, b), M = rng.pick([50, 100, 200, 500, 1000]), n = Math.floor(Math.log(M) / Math.log(m)) + 1; if (b === 1 || !(m > 1.08 && n >= 5 && n <= 40)) return null; let th = (n * Math.atan2(b, a)) % (2 * Math.PI); if (th > Math.PI) th -= 2 * Math.PI; const e = Math.log(M) / Math.log(m); return safe(m) && safe(th) && Math.abs(th) > 0.1 && Math.abs(e - Math.round(e)) > 0.05 && { a, b, M, n, th, m }; });
    return { params: { a, b, M }, stem: `Let $z = ${num(a)} + ${num(b)}${I}$. The points that represent $z,\\ z^{2},\\ z^{3},\\ \\dots$ are plotted in an Argand diagram.`, parts: [
      P("Find $|z|$. Give your answer to three significant figures.", 1, ans.sf(m), `$|z| = \\sqrt{${num(a)}^{2} + ${num(b)}^{2}} = ${sf(m)}$`),
      P(`Find the least positive integer $n$ for which the distance of $z^{n}$ from the origin is greater than $${num(M)}$.`, 3, ans.int(n), `$|z^{n}| = |z|^{n}$, so $${sf(m, 5)}^{n} > ${num(M)}$.`, `$n > \\dfrac{\\ln ${num(M)}}{\\ln ${sf(m, 5)}} = ${sf(Math.log(M) / Math.log(m), 4)}$`, `$n = ${n}$`),
      P(`For this value of $n$, find the argument of $z^{n}$ in radians, where $-\\pi < \\arg\\left(z^{n}\\right) \\le \\pi$. Give your answer to three significant figures.`, 3, ans.sf(th), `$\\arg z = \\arctan\\left(${frac(Math.round(10 * b), Math.round(10 * a))}\\right) = ${sf(Math.atan2(b, a), 6)}$`, `$${n} \\times ${sf(Math.atan2(b, a), 6)} = ${sf(n * Math.atan2(b, a), 5)}$`, `${n * Math.atan2(b, a) > Math.PI ? `Subtract $${piFrac(2 * Math.round((n * Math.atan2(b, a) - th) / (2 * Math.PI)))}$` : "This is in the range"}: the argument is $${sf(th)}$.`),
    ] };
  });
  G("t1-vary-triangle-of-cube-roots", "root-and-area", 4, "1.14", "nth-roots roots-geometry", "Find cube roots with technology and the triangle they form", ({ rng }) => {
    const { p, q, r, t, x, y, A } = until(() => { const p = rng.pick(NZ(-30, 30)), q = rng.int(3, 30), r = Math.cbrt(Math.hypot(p, q)), t = Math.atan2(q, p) / 3, x = r * Math.cos(t), y = r * Math.sin(t), A = (3 * Math.sqrt(3) * r * r) / 4; return Math.abs(p) > 2 && [r, x, y, A].every(safe) && !Number.isInteger(Math.hypot(p, q)) && { p, q, r, t, x, y, A }; });
    return { params: { p, q }, stem: `The solutions of the equation $z^{3} = ${cx(p, q)}$ are plotted in an Argand diagram.`, parts: [
      P("Find the modulus of each solution. Give your answer to three significant figures.", 2, ans.sf(r), `$|z|^{3} = \\sqrt{${paren(p)}^{2} + ${q}^{2}} = ${sf(Math.hypot(p, q), 5)}$`, `$|z| = ${sf(r)}$`),
      P("One solution lies in the first quadrant. Find its real part. Give your answer to three significant figures.", 3, ans.sf(x), `$\\arg(${cx(p, q)}) = ${sf(Math.atan2(q, p), 5)}$`, `The solutions have arguments $\\dfrac{1}{3}(${sf(Math.atan2(q, p), 5)} + 2k\\pi)$. The one in the first quadrant has $k = 0$, with argument $${sf(t, 4)}$.`, `The real part is $${sf(r, 5)}\\cos(${sf(t, 5)}) = ${sf(x)}$.`),
      P("Find the area of the triangle whose corners are the three solutions. Give your answer to three significant figures.", 2, ans.sf(A), `The triangle is made of three triangles with two sides $|z|$ and an angle of $\\dfrac{2\\pi}{3}$ between them.`, `The area is $3 \\times \\dfrac{1}{2}|z|^{2}\\sin\\dfrac{2\\pi}{3} = ${sf(A)}$.`),
    ] };
  });

  // ======== 1.15 ========
  G("t1-vary-contradiction-opening", "choose-assumption", 1, "1.15", "contradiction", "Choose the assumption that starts a proof by contradiction", ({ rng }) => {
    const p = rng.pick([2, 3, 5, 7, 11, 13]), m = rng.int(2, 9), c = rng.int(3, 20), S = `$${2 * m}a + ${2 * p}b`, R = `${2 * c + 1}$`;
    const [st, right, wrongs] = rng.pick([
      [`$\\sqrt{${p}}$ is irrational.`, `$\\sqrt{${p}}$ is rational.`, [`$\\sqrt{${p}}$ is irrational.`, `$\\sqrt{${p}}$ is not a real number.`, `$${p}$ is irrational.`]],
      [`For every integer $n$, if $n^{2}$ is a multiple of $${p}$, then $n$ is a multiple of $${p}$.`, `For some integer $n$, $n^{2}$ is a multiple of $${p}$ but $n$ is not.`, [`For some integer $n$, $n$ is a multiple of $${p}$ but $n^{2}$ is not.`, `For some integer $n$, neither $n$ nor $n^{2}$ is a multiple of $${p}$.`, `For some integer $n$, both $n$ and $n^{2}$ are multiples of $${p}$.`]],
      [`There is no greatest multiple of $${m}$.`, `There is a greatest multiple of $${m}$.`, [`There is a least multiple of $${m}$.`, `There is no least multiple of $${m}$.`, `Every multiple of $${m}$ has a greater one.`]],
      [`If $x + y > ${2 * c}$, then at least one of the real numbers $x$ and $y$ is greater than $${c}$.`, `$x + y > ${2 * c}$, and $x \\le ${c}$ and $y \\le ${c}$.`, [`$x + y \\le ${2 * c}$, and $x \\le ${c}$ and $y \\le ${c}$.`, `$x + y > ${2 * c}$, and $x > ${c}$ and $y > ${c}$.`, `$x + y \\le ${2 * c}$, and $x > ${c}$ and $y > ${c}$.`]],
      [`There are no integers $a$ and $b$ for which ${S} = ${R}.`, `There are integers $a$ and $b$ for which ${S} = ${R}.`, [`There are integers $a$ and $b$ for which ${S} \\ne ${R}.`, `${S} = ${R} for all integers $a$ and $b$.`, `There are no integers $a$ and $b$ for which ${S} = ${R}.`]],
    ]);
    return { params: { st }, stem: `The following statement is to be proved by contradiction. ${st}`, parts: [
      P("Which assumption should the proof start with?", 1, ans.choice(rng, O("negation", right), wrongs.map((w, i) => O(`other ${i}`, w, "This is not the opposite of the statement."))), "A proof by contradiction starts by assuming that the statement is false.", "So the proof starts with the opposite of the statement:", right),
    ] };
  }, { rep: "words" });
  G("t1-vary-term-added-in-step", "choose-next-term", 1, "1.15", "induction-structure induction-series", "Find the term that is added in the inductive step", ({ rng }) => {
    const a = rng.int(2, 7), b = rng.pick(NZ(-5, 6)), f = rng.int(0, 2), bad = "This is the last term of the sum to $k$, which is already included.", W2 = "Replace every $r$ in the general term by $k + 1$, then simplify.";
    const [gen, opts] = [
      [lin(a, b, "r"), [[lin(a, a + b, "k"), (k) => a * k + a + b], [lin(a, b, "k"), (k) => a * k + b, bad], [lin(a, b + 1, "k"), (k) => a * k + b + 1, W2], [lin(a + 1, b, "k"), (k) => (a + 1) * k + b, W2]]],
      [`r(r + ${a})`, [[`(k + 1)(k + ${a + 1})`, (k) => (k + 1) * (k + a + 1)], [`k(k + ${a})`, (k) => k * (k + a), bad], [`(k + 1)(k + ${a})`, (k) => (k + 1) * (k + a), W2], [`k(k + ${a}) + 1`, (k) => k * (k + a) + 1, W2]]],
      [`r \\times ${a}^{r}`, [[`(k + 1) \\times ${a}^{k + 1}`, (k) => (k + 1) * a ** (k + 1)], [`k \\times ${a}^{k}`, (k) => k * a ** k, bad], [`(k + 1) \\times ${a}^{k}`, (k) => (k + 1) * a ** k, W2], [`k \\times ${a}^{k + 1}`, (k) => k * a ** (k + 1), W2]]],
    ][f];
    const o = opts.map(([t, g, w]) => O([g(6), g(9)], `$${t}$`, w));
    return { params: { f, a, b }, stem: `A formula for $S_{n} = \\displaystyle\\sum_{r=1}^{n} ${f ? gen : `(${gen})`}$ is to be proved by induction. In the inductive step, $S_{k+1}$ is written as $S_{k}$ plus one more term.`, parts: [
      P("Which term is added to $S_{k}$?", 1, ans.choice(rng, o[0], o.slice(1)), "The extra term is the general term with $r = k + 1$.", `The term is $${f === 0 ? `${a}(k + 1) ${signed(b)} = ` : ""}${opts[0][0]}$.`),
    ] };
  });
  G("t1-vary-first-failure", "least-counterexample", 1, "1.15", "counterexample", "Find the first value for which a claim fails", ({ rng }) => {
    const kind = rng.int(0, 2), { a, c, n } = until(() => { const a = rng.int(3, 12), c = rng.int(1, 12); let n = 1; const ok = (n) => (kind === 0 ? 2 ** n < a * n + c : kind === 1 ? n * n < a * n + c : [2, 3, 5, 7].every((p) => (a * n + c) % p || a * n + c === p) && a * n + c > 1); while (n < 40 && ok(n)) n++; return n > 2 && n < 13 && (kind !== 2 || (gcd(a, c) === 1 && a % 2 === 0)) && { a, c, n }; }), v = (n) => a * n + c;
    const L = kind === 0 ? "2^{n}" : "n^{2}", l = (n) => (kind === 0 ? 2 ** n : n * n);
    const fac = kind === 2 ? [2, 3, 5, 7].find((p) => v(n) % p === 0) : 0;
    return { params: { kind, a, c }, stem: kind === 2 ? `A student claims that $${lin(a, c, "n")}$ is a prime number for every positive integer $n$.` : `A student claims that $${L} < ${lin(a, c, "n")}$ for every positive integer $n$.`, parts: [
      P("Find the smallest positive integer $n$ for which the claim is false.", 2, ans.int(n), ...(kind === 2 ? [`Work out $${lin(a, c, "n")}$ for $n = 1, 2, 3, \\dots$. The values are $${[...Array(n)].map((_, i) => v(i + 1)).join(",\\ ")}$.`, `$${v(n)} = ${fac} \\times ${v(n) / fac}$ is the first value that is not prime, so $n = ${n}$ shows that the claim is false.`] : [`At $n = ${n - 1}$: $${l(n - 1)} < ${v(n - 1)}$, so the claim is still true there. It is also true for the smaller values.`, `At $n = ${n}$: $${l(n)}$ is not less than $${v(n)}$, so the claim is false.`])),
    ] };
  }, { rep: "words" });
  G("t1-vary-always-divides", "recursion-and-common-divisor", 2, "1.15", "induction-divisibility", "Link one case to the next in a divisibility proof", ({ rng }) => {
    const { a, b, g } = until(() => { const a = rng.int(3, 12), b = rng.pick(NZ(-9, 9)), g = gcd(a + b, b * (1 - a)); return g > 2 && a + b > 0 && b !== -1 && { a, b, g }; }), c = b * (1 - a);
    return { params: { a, b }, stem: `Let $f(n) = ${a}^{n} ${signed(b)}$, for $n \\in \\mathbb{Z}^{+}$.`, parts: [
      P(`It is given that $f(k + 1) = ${a}f(k) + c$ for every $k \\in \\mathbb{Z}^{+}$, where $c$ is a constant. Find the value of $c$.`, 2, ans.int(c), `$f(k + 1) = ${a} \\times ${a}^{k} ${signed(b)}$ and $${a}f(k) = ${a} \\times ${a}^{k} ${signed(a * b)}$`, `$c = ${num(b)} - ${paren(a * b)} = ${num(c)}$`),
      P("Hence find the greatest integer that divides $f(n)$ for every $n \\in \\mathbb{Z}^{+}$.", 2, ans.int(g), `It must divide $f(1) = ${a + b}$ and $f(2)$, so it must also divide $c = f(2) - ${a}f(1) = ${num(c)}$.`, `The highest common factor of $${a + b}$ and $${Math.abs(c)}$ is $${g}$. By induction it divides every $f(n)$, so the answer is $${g}$.`),
    ] };
  });
  G("t1-vary-which-step-fails", "test-base-and-step", 2, "1.15", "induction-structure induction-series", "Decide which part of an attempted induction fails", ({ rng }) => {
    const kind = rng.int(0, 3), { a, b, c } = until(() => { const a = rng.int(1, 4), b = rng.pick([-1, 1, 2, 3, 5]), c = rng.pick([1, 2, 3, 4]); return a + b && (kind !== 2 || a + b + c) && { a, b, c }; });
    // the true sum of (2ar + b) is an^2 + (a+b)n; the claim changes it by 0, c, c(n-1) or cn
    const L = a + b + (kind > 1 ? c : 0), K = kind === 1 ? c : kind === 2 ? -c : 0, F = (n) => a * n * n + L * n + K, u1 = 2 * a + b;
    const opts = [O("both", "Both the base case and the inductive step work, so the claim is true.", "Check each part again with the terms of the sum."), O("base", "The inductive step works, but the base case fails.", "Compare the two values you found for $n = 1$."), O("step", "The base case works, but the inductive step fails.", "Compare the change in the formula with the term that is added."), O("neither", "Both the base case and the inductive step fail.", "Check each part again with the terms of the sum.")];
    return { params: { a, b, L, K }, stem: `A student claims that $\\displaystyle\\sum_{r=1}^{n} (${lin(2 * a, b, "r")}) = ${poly([a, L, K], "n")}$ for all $n \\in \\mathbb{Z}^{+}$, and tries to prove the claim by induction.`, parts: [
      P("Find the value of the left-hand side when $n = 1$.", 1, ans.int(u1), `There is one term, with $r = 1$: $${2 * a} ${signed(b)} = ${u1}$`),
      P("Find the value of the right-hand side when $n = 1$.", 1, ans.int(F(1)), `$${a} ${signed(L)}${K ? ` ${signed(K)}` : ""} = ${num(F(1))}$`),
      P("Which statement about a proof of this claim by induction is true?", 2, ans.choice(rng, opts[kind], opts.filter((_, i) => i !== kind)), `The base case ${u1 === F(1) ? "works, because the two values are equal" : "fails, because the two values are different"}.`, `From $n = k$ to $n = k + 1$ the left-hand side grows by $${2 * a}(k + 1) ${signed(b)} = ${lin(2 * a, u1, "k")}$.`, `The right-hand side grows by $${k1(a)}(2k + 1) ${signed(L)} = ${lin(2 * a, a + L, "k")}$, so the inductive step ${a + L === u1 ? "works" : "fails"}.`),
    ] };
  });
  G("t1-vary-finish-the-step", "write-inductive-step", 2, "1.15", "induction-series induction-structure", "Finish the algebra of an inductive step", ({ rng }) => {
    const { a, b } = until(() => { const a = rng.int(2, 9), b = rng.pick(NZ(-6, 9)); return a + 2 * b && a + b && { a, b }; }), q = a + 2 * b, m = 2 * a + 2 * b;
    return { params: { a, b }, stem: `The result $\\displaystyle\\sum_{r=1}^{n} (${lin(a, b, "r")}) = \\dfrac{n(${lin(a, q, "n")})}{2}$ is to be proved by induction. The result is assumed to be true for $n = k$.`, parts: [
      P(`The term added to reach $n = k + 1$ is $${coef(a, "k")} + c$. Find the value of $c$.`, 1, ans.int(a + b), `Put $r = k + 1$: $${a}(k + 1) ${signed(b)} = ${lin(a, a + b, "k")}$, so $c = ${num(a + b)}$.`),
      P(`Hence show that the result is also true for $n = k + 1$.`, 3, ans.self(`$\\displaystyle\\sum_{r=1}^{k+1} (${lin(a, b, "r")}) = \\dfrac{(k + 1)(${a}(k + 1) ${signed(q)})}{2}$`), `Add the next term to the assumed sum: $\\dfrac{k(${lin(a, q, "k")})}{2} ${a + b ? "+" : ""} ${lin(a, a + b, "k")}$`, `Use the common denominator $2$ and expand: $\\dfrac{${poly([a, q + 2 * a, m], "k")}}{2}$`, `Factorise: $\\dfrac{(k + 1)(${lin(a, m, "k")})}{2}$`, `This is the result with $n = k + 1$, because $${a}(k + 1) ${signed(q)} = ${lin(a, m, "k")}$.`),
    ] };
  });

  // ======== 1.16 ========
  const eqn = (r) => `${expr([[r[0], "x"], [r[1], "y"], [r[2], "z"]])} = ${typeof r[3] === "string" ? r[3] : num(r[3])}`, sys = (rows) => `\\begin{cases} ${rows.map(eqn).join(" \\\\ ")} \\end{cases}`, det = (m) => dot(m[0], cross(m[1], m[2]));
  G("t1-vary-check-solution", "choose-solution", 1, "1.16", "solve-unique", "Check which values satisfy all three equations", ({ rng }) => {
    const { m, s, w } = until(() => { const m = [0, 1, 2].map(() => [0, 0, 0].map(() => rng.pick([-3, -2, -1, 1, 2, 3]))), s = [0, 0, 0].map(() => rng.int(-4, 4)); if (!det(m)) return null;
      const w = []; for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) for (let z = -4; z <= 4; z++) { const ok = m.map((r) => dot(r, [x, y, z]) === dot(r, s)); if (ok[0] && !(ok[1] && ok[2])) w.push([x, y, z]); } return w.length >= 6 && { m, s, w }; });
    const rows = m.map((r) => [...r, dot(r, s)]), T = (v) => `$x = ${num(v[0])},\\ y = ${num(v[1])},\\ z = ${num(v[2])}$`;
    return { params: { rows }, stem: `Consider the system of equations $${sys(rows)}$`, parts: [
      P("Which set of values is the solution of the system?", 2, ans.choice(rng, O(s, T(s)), rng.sample(w, 3).map((v) => O(v, T(v), "These values satisfy the first equation, but not all three."))), `All three equations must be satisfied, so substitute each option into every equation. Only ${T(s)} works in all three:`, ...rows.map((r) => `$${r.slice(0, 3).map((c, i) => `${i ? (c < 0 ? " - " : " + ") : c < 0 ? "-" : ""}${Math.abs(c) === 1 ? "" : Math.abs(c)}(${num(s[i])})`).join("")} = ${num(r[3])}$`)),
    ] };
  });
  G("t1-vary-row-operation", "new-second-equation", 1, "1.16", "row-reduction", "Carry out one elimination step", ({ rng }) => {
    const { a, b, c, m, d, e, f } = until(() => { const [a, b, d, e] = [0, 0, 0, 0].map(() => rng.pick(NZ(-5, 5))), m = rng.pick([2, 3, 4]), c = rng.pick(NZ(-6, 6)), f = rng.pick(NZ(-6, 9)); return e - m * b && f - m * c && Math.abs(d - m * a) > 1 && { a, b, c, m, d, e, f }; });
    return { params: { r1: [1, a, b, c], r2: [m, d, e, f] }, stem: `Two equations of a system are $${eqn([1, a, b, c])}$ and $${eqn([m, d, e, f])}$. Subtracting $${m}$ times the first equation from the second eliminates $x$ and gives $py + qz = s$.`, parts: [
      P("Find the value of $p$.", 1, ans.int(d - m * a), `Subtract $${m}$ times the coefficient of $y$: $p = ${num(d)} - ${m} \\times ${paren(a)} = ${num(d - m * a)}$`),
      P("Find the value of $s$.", 1, ans.int(f - m * c), `Do the same to the right-hand side: $s = ${num(f)} - ${m} \\times ${paren(c)} = ${num(f - m * c)}$`),
    ] };
  });
  G("t1-vary-work-back-up", "back-substitution", 1, "1.16", "solve-unique row-reduction", "Work back up a reduced system", ({ rng }) => {
    const { a, b, c, d, x, y, z } = until(() => { const a = rng.int(2, 4), b = rng.pick(NZ(-5, 5)), c = rng.pick(NZ(-4, 4)), d = rng.pick(NZ(-4, 4)), [x, y, z] = [0, 0, 0].map(() => rng.pick(NZ(-5, 5))); return a * y + b * z && x + c * y + d * z && { a, b, c, d, x, y, z }; }), k = rng.int(2, 5), r1 = [1, c, d, x + c * y + d * z], r2 = [0, a, b, a * y + b * z];
    return { params: { rows: [r1, r2, [0, 0, k, k * z]] }, stem: `A system of equations has been reduced to $${sys([r1, r2, [0, 0, k, k * z]])}$`, parts: [
      P("Find the value of $y$.", 1, ans.int(y), `The last equation gives $z = ${num(z)}$.`, `The second equation becomes $${coef(a, "y")} ${signed(b * z)} = ${num(r2[3])}$, so $y = ${num(y)}$.`),
      P("Find the value of $x$.", 1, ans.int(x), `The first equation becomes $x ${signed(c * y)} ${signed(d * z)} = ${num(r1[3])}$, so $x = ${num(x)}$.`),
    ] };
  });
  G("t1-vary-read-general-solution", "coefficients-of-parameter", 2, "1.16", "general-solution", "Write the solutions of a reduced system with a parameter", ({ rng }) => {
    const { a, b, c, d, e } = until(() => { const [a, b, c, d, e] = [0, 0, 0, 0, 0].map(() => rng.pick(NZ(-5, 5))); return a * d - b && c - a * e && Math.abs(a) > 1 && { a, b, c, d, e }; }), Y = expr([[e, ""], [-d, "t"]]);
    return { params: { a, b, c, d, e }, stem: `A system of three equations is reduced to $\\begin{cases} ${eqn([1, a, b, c])} \\\\ ${eqn([0, 1, d, e])} \\\\ 0 = 0 \\end{cases}$ Its solutions can be written as $x = p + qt$, $y = r + st$, $z = t$, where $t \\in \\mathbb{R}$.`, parts: [
      P("Write down the value of $s$.", 1, ans.int(-d), `With $z = t$ the second equation gives $y = ${Y}$, so $s = ${num(-d)}$.`),
      P("Find the value of $p$.", 2, ans.int(c - a * e), `From the first equation, $x = ${num(c)} ${sb(-a, "y")} ${sb(-b, "z")}$`, `Substitute: $x = ${num(c)} ${sb(-a, `(${Y})`)} ${sb(-b, "t")}$`, `The constant term is $p = ${num(c)} - ${paren(a)} \\times ${paren(e)} = ${num(c - a * e)}$.`),
      P("Find the value of $q$.", 1, ans.int(a * d - b), `Collect the terms in $t$: $q = ${num(a * d)} - ${paren(b)} = ${num(a * d - b)}$`),
    ] };
  });
  G("t1-vary-ticket-possibilities", "count-integer-solutions", 2, "1.16", "set-up-system general-solution", "Two equations, three unknowns: count the possible solutions", ({ rng }) => {
    const { c, m, N, x0, y0, K, n } = until(() => { const c = rng.int(3, 9), m = rng.int(2, 5), N = rng.int(14, 40), x0 = rng.int(1, 6), y0 = rng.int(1, 12), K = m * x0 + y0; let n = 0; for (let x = 1; x <= N; x++) { const y = K - m * x, z = N - x - y; if (y >= 1 && z >= 1) n++; } return n >= 2 && n <= 9 && { c, m, N, x0, y0, K, n }; }), pa = c + m, pb = c + 1, T = c * N + K;
    return { params: { c, m, N, T }, stem: `A cinema sells $x$ adult tickets at $${pa}$ euros, $y$ student tickets at $${pb}$ euros and $z$ child tickets at $${c}$ euros. It sells $${N}$ tickets for a total of $${T}$ euros, with at least one ticket of each type.`, parts: [
      P("The equations give $y = k - hx$, where $h$ and $k$ are constants. Find the value of $k$.", 2, ans.int(K), `$x + y + z = ${N}$ and $${pa}x + ${pb}y + ${c}z = ${T}$`, `Subtract $${c}$ times the first equation from the second: $${m}x + y = ${K}$, so $y = ${K} - ${m}x$ and $k = ${K}$.`),
      P("Find the number of possible values of $x$.", 2, ans.int(n), `$y \\ge 1$ requires $${m}x \\le ${K - 1}$. Also $z = ${N} - x - y = ${expr([[N - K, ""], [m - 1, "x"]])} \\ge 1$.`, `The whole numbers $x \\ge 1$ that satisfy both conditions are $${(() => { const l = []; for (let x = 1; x <= N; x++) { const y = K - m * x; if (y >= 1 && N - x - y >= 1) l.push(x); } return l.join(",\\ "); })()}$, so there are $${n}$.`),
    ] };
  }, { rep: "words" });
  G("t1-vary-curve-from-conditions", "cubic-coefficients", 3, ["1.16", "5.3"], "set-up-system solve-unique row-reduction SL5.3.unknown-coefficients", "Turn conditions on a curve into a system of equations", ({ rng }) => {
    const { a, b, c } = until(() => { const [a, b, c] = [0, 0, 0].map(() => rng.pick(NZ(-6, 6))); return a + c && a + b + c && b - a - c && { a, b, c }; }), g = 12 * a + 4 * b + c, p = a + b + c, q = b - a - c;
    return { params: { p, q, g }, stem: `The curve $y = ax^{3} + bx^{2} + cx$ passes through the points $${pt(1, p)}$ and $${pt(-1, q)}$. Its gradient at the point where $x = 2$ is $${num(g)}$.`, parts: [
      P("Find the value of $b$.", 3, ans.int(b), `At $x = 1$: $a + b + c = ${num(p)}$`, `At $x = -1$: $-a + b - c = ${num(q)}$`, `Add the equations: $2b = ${num(p + q)}$, so $b = ${num(b)}$.`),
      P("Find the value of $a$.", 3, ans.int(a), `$${D("y", "x")} = 3ax^{2} + 2bx + c$, so at $x = 2$: $12a + 4b + c = ${num(g)}$`, `Put $b = ${num(b)}$ into this equation and into the first one: $12a + c = ${num(g - 4 * b)}$ and $a + c = ${num(a + c)}$`, `Subtract: $11a = ${num(11 * a)}$, so $a = ${num(a)}$.`),
      P("Find the value of $c$.", 1, ans.int(c), `$c = ${num(a + c)} - ${paren(a)} = ${num(c)}$`),
    ] };
  });
  G("t1-vary-two-constants-many-solutions", "two-constants-then-classify", 3, "1.16", "consistency-condition row-reduction", "Choose two constants so that a system has infinitely many solutions", ({ rng }) => {
    const { r1, r2, r3, u, v } = until(() => { const v3 = () => [0, 0, 0].map(() => rng.pick(NZ(-4, 4))), r1 = [1, ...v3()], r2 = [rng.pick([2, 3]), ...v3()], u = rng.pick([1, 2, -1]), v = rng.pick([1, -1, 2]), r3 = r1.map((x, i) => u * x + v * r2[i]); return r3[0] && r3[1] && r3[2] && r3[3] && len2(cross(r1.slice(0, 3), r2.slice(0, 3))) && r2[1] - r2[0] * r1[1] && r3[1] - r3[0] * r1[1] && { r1, r2, r3, u, v }; });
    const [, , a, b] = r3, e2 = [1, 2, 3].map((i) => r2[i] - r2[0] * r1[i]), e3 = [1, 3].map((i) => r3[i] - r3[0] * r1[i]), f = fmt.Q(r3[1] - r3[0] * r1[1], e2[0]), w = rng.pick([1, 2, 3, -1, -2]), ch = rng.bool();
    const Z = (n) => `${expr([[1, "a"], [-n, ""]])}`, B = (n) => `${expr([[1, "b"], [-n, ""]])}`;
    return { params: { r1, r2, c: r3.slice(0, 2), w: (ch ? a : b) + w, ch }, stem: `Consider the system $\\begin{cases} ${eqn(r1)} \\\\ ${eqn(r2)} \\\\ ${expr([[r3[0], "x"], [r3[1], "y"]])} + az = b \\end{cases}$ where $a$ and $b$ are constants. The system has infinitely many solutions.`, parts: [
      P("Find the value of $a$.", 3, ans.int(a), `Eliminate $x$ with the first equation: $${expr([[e2[0], "y"], [e2[1], "z"]])} = ${num(e2[2])}$ and $${coef(e3[0], "y")} + (${Z(r3[0] * r1[2])})z = ${B(r3[0] * r1[3])}$`, `The second of these must be $${frac(f.n, f.d)}$ times the first.`, `$${Z(r3[0] * r1[2])} = ${frac(f.n * e2[1], f.d)}$, so $a = ${num(a)}$.`),
      P("Find the value of $b$.", 2, ans.int(b), `Compare the right-hand sides in the same way: $${B(r3[0] * r1[3])} = ${frac(f.n * e2[2], f.d)}$`, `$b = ${num(b)}$`),
      ch ? P(`The value of $b$ is kept, but $a$ is changed to $${num(a + w)}$. How many solutions does the system have now?`, 1, ans.choice(rng, O("one", "exactly one"), [O("none", "none", "The equations do not contradict each other."), O("many", "infinitely many", "The left-hand sides are no longer dependent.")]), `Elimination now gives $${coef(w, "z")} = 0$${w === 1 ? "" : ", so $z = 0$"}, and then $x$ and $y$ each have one value.`) : P(`The value of $a$ is kept, but $b$ is changed to $${num(b + w)}$. How many solutions does the system have now?`, 1, ans.choice(rng, O("none", "none"), [O("one", "exactly one", "The left-hand sides are still dependent, so the solution cannot be unique."), O("many", "infinitely many", "The right-hand sides no longer match.")]), `Elimination now gives $0 = ${num(w)}$, which is impossible, so there are no solutions.`),
    ] };
  });
  G("t1-vary-smallest-solution", "least-sum-of-squares", 4, ["1.16", "5.8"], "general-solution set-up-system SL5.8.optimise-given-function", "Pick the smallest of infinitely many solutions", ({ rng }) => {
    const { a, b, c, d, e, p, q, t, m } = until(() => { const [a, b, d] = [[2, 3, 4, -2, -3, -4, 1], NZ(-4, 4), NZ(-4, 4)].map((l) => rng.pick(l)), c = rng.pick(NZ(-9, 9)), e = rng.pick(NZ(-9, 9)), p = c - a * e, q = a * d - b, A = q * q + d * d + 1, t = -(p * q - d * e) / A, m = (p + q * t) ** 2 + (e - d * t) ** 2 + t * t; return p && q && safe(t) && safe(m) && !Number.isInteger(t * 4) && { a, b, c, d, e, p, q, t, m }; });
    const r2 = [1, a + 1, b + d, c + e];
    return { params: { r1: [1, a, b, c], r2 }, stem: `The system $\\begin{cases} ${eqn([1, a, b, c])} \\\\ ${eqn(r2)} \\end{cases}$ has infinitely many solutions. They can be written with $z = t$, where $t \\in \\mathbb{R}$.`, parts: [
      P("Find the coefficient of $t$ when $x$ is written in terms of $t$.", 3, ans.int(q), `Subtract the first equation from the second: $${eqn([0, 1, d, e])}$`, `$y = ${expr([[e, ""], [-d, "t"]])}$`, `$x = ${num(c)} ${sb(-a, `(${expr([[e, ""], [-d, "t"]])})`)} ${sb(-b, "t")} = ${expr([[p, ""], [q, "t"]])}$, so the coefficient is $${num(q)}$.`),
      P("Find the value of $t$ for which $x^{2} + y^{2} + z^{2}$ is as small as possible. Give your answer to three significant figures.", 2, ans.sf(t), `$x^{2} + y^{2} + z^{2} = (${expr([[p, ""], [q, "t"]])})^{2} + (${expr([[e, ""], [-d, "t"]])})^{2} + t^{2}$`, `The minimum on a GDC is at $t = ${sf(t)}$.`),
      P("Write down this smallest value of $x^{2} + y^{2} + z^{2}$. Give your answer to three significant figures.", 1, ans.sf(m), `The minimum value of the graph is $${sf(m)}$.`),
    ] };
  });
})(typeof window !== "undefined" ? window : globalThis);
