/* More ways of practising AA HL subtopics, part 5: vectors, scalar products and lines in space.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-c-5.mjs, same ids. */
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

  const vadd = (a, b, k = 1) => a.map((x, i) => x + k * b[i]), scale = (k, a) => a.map((x) => k * x), rv3 = (rng, lo, hi, n = 3) => [...Array(n)].map(() => rng.int(lo, hi)), nzv = (rng, m, n = 3) => [...Array(n)].map(() => rng.pick(NZ(-m, m)));
  const prim = (v) => { const g = v.reduce((a, b) => gcd(a, Math.abs(b)), 0) || 1; return v.map((x) => x / g); }, isSq = (n) => Number.isInteger(Math.sqrt(n)), par = (a, b) => cross(a, b).every((x) => x === 0);
  const LN = (A, d, t = "t") => `${V("r")} = ${col(...A)} + ${t}${col(...d)}`, AB = (s) => `\\overrightarrow{\\mathrm{${s}}}`, md = (s) => `\\left|${s}\\right|`, rt = (n) => rq(1, n, 1);
  const QUAD = [[1, 2, 2], [2, 3, 6], [1, 4, 8], [4, 4, 7], [2, 6, 9], [2, 4, 4], [2, 5, 14], [6, 6, 7]], tidy = (s) => s.replace(/ {2,}/g, " ");
  const rb = (n) => (/^\d/.test(rt(n)) && /sqrt/.test(rt(n)) ? `\\left(${rt(n)}\\right)` : rt(n)), sq = (v) => v.map((x) => `${paren(x)}^{2}`).join(" + "), dots = (a, b) => a.map((x, i) => `${br(x)}${br(b[i])}`).join(" + ");

  // ======== 3.12 ========
  G("t3-vary-vector-of-given-length", "component-of-scaled-vector", 1, "3.12", "magnitude-unit", "Find a vector with a given direction and length", ({ rng }) => {
    const a = rng.shuffle(rng.pick(QUAD)).map((x) => x * rng.sign()), n = Math.sqrt(len2(a)), k = rng.pick([2, 3, 4, 5]), s = rng.sign(), i = rng.int(0, 2), X = ["first", "second", "third"][i];
    return { params: { a, L: k * n, s, i }, stem: `Let $${V("a")} = ${col(...a)}$. The vector $${V("b")}$ has length $${k * n}$ and ${s > 0 ? "the same direction as" : "the opposite direction to"} $${V("a")}$.`, parts: [
      P(`Find the ${X} component of $${V("b")}$.`, 2, ans.int(s * k * a[i]), `$${md(V("a"))} = \\sqrt{${sq(a)}} = ${n}$`, `$${k * n} \\div ${n} = ${k}$, so $${V("b")} = ${coef(s * k, V("a"))}$.`, `The ${X} component is $${num(s * k)} \\times ${paren(a[i])} = ${num(s * k * a[i])}$.`),
    ] };
  });
  G("t3-vary-position-vector-of-divider", "choose-position-vector", 1, "3.12", "vector-algebra position-displacement", "Choose the position vector of a point that divides a line", ({ rng }) => {
    const { m, n } = until(() => { const m = rng.int(1, 7), n = rng.int(1, 7); return gcd(m, n) === 1 && m !== n && { m, n }; }), N = m + n, a = V("a"), b = V("b"), T = ([x, y]) => `$${coef(1, `\\dfrac{${Math.abs(x)}}{${N}}${a}`)} ${y < 0 ? "-" : "+"} \\dfrac{${Math.abs(y)}}{${N}}${b}$`.replace("$\\", x < 0 ? "$-\\" : "$\\");
    return { params: { m, n }, stem: `The points $\\mathrm{A}$ and $\\mathrm{B}$ have position vectors $${a}$ and $${b}$. The point $\\mathrm{M}$ lies on the line segment $[\\mathrm{AB}]$ with $\\mathrm{AM} : \\mathrm{MB} = ${m} : ${n}$.`, parts: [
      P("Which is the position vector of $\\mathrm{M}$?", 2, ans.choice(rng, O([n, m], T([n, m])), [O([m, n], T([m, n]), "The fractions are the wrong way round: $\\mathrm{M}$ is closer to the point with the larger fraction."), O([-m, m], T([-m, m]), `This is $${AB("AM")}$. Add the position vector of $\\mathrm{A}$.`), O([N + m, -m], T([N + m, -m]), `The vector from $\\mathrm{A}$ to $\\mathrm{B}$ is $${b} - ${a}$, not $${a} - ${b}$.`)]), `$${AB("AM")} = \\dfrac{${m}}{${N}}(${b} - ${a})$`, `$${AB("OM")} = ${a} + \\dfrac{${m}}{${N}}(${b} - ${a}) = ${T([n, m]).slice(1, -1)}$`),
    ] };
  });
  G("t3-vary-range-of-a-sum", "least-and-greatest-length", 1, "3.12", "magnitude-unit vector-algebra", "Find the possible lengths of the sum of two vectors", ({ rng }) => {
    const p = rng.int(2, 15), q = until(() => { const v = rng.int(2, 15); return v !== p && v; }), m = rng.bool(), op = m ? "-" : "+";
    return { params: { p, q, m }, stem: `The vectors $${V("a")}$ and $${V("b")}$ have lengths $${p}$ and $${q}$. Their directions are not known.`, parts: [
      P(`Find the greatest possible value of $${md(`${V("a")} ${op} ${V("b")}`)}$.`, 1, ans.int(p + q), `The length is greatest when the vectors have ${m ? "opposite directions" : "the same direction"}: $${p} + ${q} = ${p + q}$`),
      P(`Find the smallest possible value of $${md(`${V("a")} ${op} ${V("b")}`)}$.`, 1, ans.int(Math.abs(p - q)), `The length is smallest when the vectors have ${m ? "the same direction" : "opposite directions"}: $${Math.max(p, q)} - ${Math.min(p, q)} = ${Math.abs(p - q)}$`),
    ] };
  }, { rep: "words" });
  G("t3-vary-fourth-corner", "vertex-and-diagonal", 2, "3.12", "position-displacement distance-between-points", "Find the fourth corner of a parallelogram and a diagonal", ({ rng }) => {
    const { A, B, C, D, i, L } = until(() => { const A = rv3(rng, -5, 6), B = rv3(rng, -5, 6), C = rv3(rng, -5, 6), D = vadd(vadd(A, C), B, -1), L = len2(vadd(D, B, -1)); return !par(vadd(B, A, -1), vadd(C, A, -1)) && L < 260 && D.every((x) => Math.abs(x) < 13) && { A, B, C, D, i: rng.int(0, 2), L }; }), X = "xyz"[i], BD = vadd(D, B, -1);
    return { params: { A, B, C, i }, stem: `The points $\\mathrm{A}${pt(...A)}$, $\\mathrm{B}${pt(...B)}$ and $\\mathrm{C}${pt(...C)}$ are three corners of the parallelogram $\\mathrm{ABCD}$.`, parts: [
      P(`Find the $${X}$-coordinate of $\\mathrm{D}$.`, 2, ans.int(D[i]), `In the parallelogram $${AB("AD")} = ${AB("BC")} = ${col(...vadd(C, B, -1))}$.`, `The $${X}$-coordinate of $\\mathrm{D}$ is $${num(A[i])} ${signed(C[i] - B[i])} = ${num(D[i])}$.`),
      P("Find the exact length of the diagonal $[\\mathrm{BD}]$.", 2, ans.exact(Math.sqrt(L), rt(L)), `$\\mathrm{D}$ is the point $${pt(...D)}$, so $${AB("BD")} = ${col(...BD)}$.`, `$\\mathrm{BD} = \\sqrt{${sq(BD)}} = ${rt(L)}$`),
    ] };
  });
  G("t3-vary-combination-of-two-vectors", "scalars-and-component", 2, "3.12", "vector-algebra", "Write one vector as a combination of two others", ({ rng }) => {
    const { a, b, p, q, c } = until(() => { const a = nzv(rng, 4), b = nzv(rng, 4), p = rng.pick(NZ(-4, 5)), q = rng.pick(NZ(-4, 5)), c = vadd(scale(p, a), b, q); return a[0] * b[1] - a[1] * b[0] && c[2] && { a, b, p, q, c }; }), d = a[0] * b[1] - a[1] * b[0];
    return { params: { a, b, c: c.slice(0, 2) }, stem: `The constants $p$, $q$ and $k$ satisfy $p${col(...a)} + q${col(...b)} = ${col(c[0], c[1], "k")}$.`, parts: [
      P("Find the value of $p$.", 2, ans.int(p), `$${expr([[a[0], "p"], [b[0], "q"]])} = ${num(c[0])}$ and $${expr([[a[1], "p"], [b[1], "q"]])} = ${num(c[1])}$`, `Eliminate $q$: $${coef(d, "p")} = ${num(c[0] * b[1] - c[1] * b[0])}$, so $p = ${num(p)}$.`),
      P("Find the value of $q$.", 1, ans.int(q), `Put $p = ${num(p)}$ into the first equation: $${coef(b[0], "q")} = ${num(c[0] - a[0] * p)}$, so $q = ${num(q)}$.`),
      P("Find the value of $k$.", 1, ans.int(c[2]), `$k = ${num(p)} \\times ${paren(a[2])} ${signed(q)} \\times ${paren(b[2])} = ${num(c[2])}$`),
    ] };
  });
  G("t3-vary-parameters-for-given-length", "parameters-for-given-length", 2, "3.12", "magnitude-unit vector-algebra", "Find when a vector with a parameter has a given length", ({ rng }) => {
    const { a, b, u, v, B, L } = until(() => { const a = rv3(rng, -6, 7), b = nzv(rng, 3), B = len2(b), s = -2 * dot(a, b), u = rng.int(-5, 4), v = s / B - u, L = len2(vadd(a, b, u)); return Number.isInteger(v) && u && v && v > u && a.every(Boolean) && L !== len2(a) && { a, b, u, v, B, L }; });
    return { params: { a, b, L }, stem: `Let $${V("u")} = ${col(...a.map((x, i) => lin(b[i], x, "t")))}$, where $t \\in \\mathbb{R}$. There are two values of $t$ for which $${md(V("u"))} = ${rt(L)}$.`, parts: [
      P("Find the smaller of these two values of $t$.", 3, ans.int(u), `$${a.map((x, i) => `(${lin(b[i], x, "t")})^{2}`).join(" + ")} = ${L}$`, `Expand and collect terms: $${poly([B, 2 * dot(a, b), len2(a) - L], "t")} = 0$`, `$${k1(B)}${factor(u, "t")}${factor(v, "t")} = 0$, so the smaller value is $t = ${num(u)}$.`),
      P(`Find $${V("u")}$ for the larger value of $t$. Write down its first component.`, 1, ans.int(a[0] + v * b[0]), `The larger value is $t = ${num(v)}$, so $${V("u")} = ${col(...vadd(a, b, v))}$ and the first component is $${num(a[0] + v * b[0])}$.`),
    ] };
  });
  G("t3-vary-lines-inside-a-triangle", "crossing-point-of-two-lines", 3, "3.12", "geometric-proof vector-algebra parallel-vectors", "Find where two lines inside a triangle cross, using vectors", ({ rng }) => {
    const { m, n, u, v, s, be } = until(() => { const m = rng.int(1, 4), n = rng.int(1, 4), u = rng.int(1, 4), v = rng.int(1, 4), p = fmt.Q(m, m + n), q = fmt.Q(u, u + v), S = fmt.Q((p.d - p.n) * q.d, p.d * q.d - p.n * q.n), be = fmt.Q(S.n * q.n, S.d * q.d); return gcd(m, n) === 1 && gcd(u, v) === 1 && S.d < 20 && { m, n, u, v, s: S, be }; }), a = V("a"), b = V("b"), q = [u, u + v], p = [m, m + n];
    return { params: { p: m / (m + n), q: u / (u + v) }, stem: `In triangle $\\mathrm{OAB}$, $${AB("OA")} = ${a}$ and $${AB("OB")} = ${b}$. The point $\\mathrm{F}$ is on $[\\mathrm{OA}]$ with $\\mathrm{OF} : \\mathrm{FA} = ${m} : ${n}$, and the point $\\mathrm{G}$ is on $[\\mathrm{OB}]$ with $\\mathrm{OG} : \\mathrm{GB} = ${u} : ${v}$. The lines $(\\mathrm{AG})$ and $(\\mathrm{BF})$ meet at $\\mathrm{X}$, and $${AB("AX")} = s${AB("AG")}$.`, parts: [
      P(`Find the value of $h$ for which $${AB("AG")} = h${b} - ${a}$.`, 1, ans.frac(...q), `$${AB("AG")} = ${AB("OG")} - ${AB("OA")} = ${frac(...q)}${b} - ${a}$, so $h = ${frac(...q)}$.`),
      P("Find the value of $s$.", 4, ans.frac(s.n, s.d), `$${AB("OX")} = ${a} + s\\left(${frac(...q)}${b} - ${a}\\right) = (1 - s)${a} + ${frac(...q)}s${b}$`, `On $(\\mathrm{BF})$: $${AB("OX")} = ${b} + r\\left(${frac(...p)}${a} - ${b}\\right) = ${frac(...p)}r${a} + (1 - r)${b}$`, `Compare the coefficients: $1 - s = ${frac(...p)}r$ and $${frac(...q)}s = 1 - r$`, `Put $r = 1 - ${frac(...q)}s$ into the first equation: $1 - s = ${frac(...p)}\\left(1 - ${frac(...q)}s\\right)$, so $s = ${frac(s.n, s.d)}$.`),
      P(`Hence find the coefficient of $${b}$ when $${AB("OX")}$ is written in terms of $${a}$ and $${b}$.`, 1, ans.frac(be.n, be.d), `It is $${frac(...q)}s = ${frac(...q)} \\times ${frac(s.n, s.d)} = ${frac(be.n, be.d)}$.`),
    ] };
  });

  // ======== 3.13 ========
  const TYPE = { 1: "acute", 0: "a right angle", "-1": "obtuse" };
  G("t3-vary-sign-of-scalar-product", "angle-type", 1, "3.13", "scalar-product perpendicular-test", "Use the sign of a scalar product to describe an angle", ({ rng }) => {
    const want = rng.pick([1, 0, -1]), { a, b } = until(() => { const a = rv3(rng, -5, 6), b = rv3(rng, -5, 6); return Math.sign(dot(a, b)) === want && !par(a, b) && { a, b }; });
    return { params: { a, b }, stem: `The angle between the vectors $${V("a")} = ${col(...a)}$ and $${V("b")} = ${col(...b)}$ is $\\theta$, where $0 < \\theta < \\pi$.`, parts: [
      P(`Find $${V("a")} \\cdot ${V("b")}$.`, 1, ans.int(dot(a, b)), `$${dots(a, b)} = ${num(dot(a, b))}$`),
      P("What type of angle is $\\theta$?", 1, ans.choice(rng, O(want, TYPE[want]), [1, 0, -1].filter((x) => x !== want).map((x) => O(x, TYPE[x], `The sign of $${V("a")} \\cdot ${V("b")}$ is the sign of $\\cos\\theta$.`))), `$${V("a")} \\cdot ${V("b")} = ${md(V("a"))}${md(V("b"))}\\cos\\theta$, so $\\cos\\theta$ is ${want > 0 ? "positive" : want < 0 ? "negative" : "zero"} and $\\theta$ is ${TYPE[want]}.`),
    ] };
  });
  G("t3-vary-scalar-product-from-lengths", "product-or-length", 1, "3.13", "scalar-product scalar-product-algebra", "Link a scalar product with lengths and an angle", ({ rng }) => {
    const [n, d] = rng.pick([[1, 6], [1, 4], [1, 3], [2, 3], [3, 4], [5, 6]]), p = rng.int(2, 9), q = 2 * rng.int(1, 6), c = cosAt(n, d), v = [p * q * c[0], c[1], c[2]], rev = rng.bool();
    return { params: { p, q, t: n / d, rev }, stem: rev ? `The angle between the vectors $${V("a")}$ and $${V("b")}$ is $${piFrac(n, d)}$ radians. It is given that $${V("a")} \\cdot ${V("b")} = ${rq(...v)}$ and $${md(V("a"))} = ${p}$.` : `The vectors $${V("a")}$ and $${V("b")}$ have lengths $${p}$ and $${q}$. The angle between them is $${piFrac(n, d)}$ radians.`, parts: [
      rev ? P(`Find $${md(V("b"))}$.`, 2, ans.int(q), `$${rq(...v)} = ${p}${md(V("b"))}\\cos ${piFrac(n, d)}$`, `$\\cos ${piFrac(n, d)} = ${rq(...c)}$, so $${md(V("b"))} = ${q}$.`) : P(`Find the exact value of $${V("a")} \\cdot ${V("b")}$.`, 2, ans.exact(rv(...v), rq(...v)), `$${V("a")} \\cdot ${V("b")} = ${p} \\times ${q} \\times \\cos ${piFrac(n, d)}$`, `$\\cos ${piFrac(n, d)} = ${rq(...c)}$, so the value is $${rq(...v)}$.`),
    ] };
  });
  G("t3-vary-pick-the-perpendicular", "choose-perpendicular-vector", 1, "3.13", "perpendicular-test", "Choose the vector that is perpendicular to a given vector", ({ rng }) => {
    const { a, g, w } = until(() => { const a = nzv(rng, 6); if (a[0] === a[1] || a[0] === a[2]) return null; const g = prim(rv3(rng, -5, 5)), sw = [[a[1], a[0], a[2]], a.map((x) => -x), [-a[0], a[1], -a[2]], [a[2], a[1], a[0]], rv3(rng, -5, 5)], w = rng.shuffle(sw).filter((v) => dot(v, a)).slice(0, 3); return g.some(Boolean) && dot(a, g) === 0 && g.filter(Boolean).length > 1 && w.length === 3 && new Set([g, ...w].map(String)).size === 4 && { a, g, w }; });
    return { params: { a }, stem: `Let $${V("a")} = ${col(...a)}$.`, parts: [
      P(`Which vector is perpendicular to $${V("a")}$?`, 1, ans.choice(rng, O(g, `$${col(...g)}$`), w.map((v) => O(v, `$${col(...v)}$`, `The scalar product with $${V("a")}$ is $${num(dot(v, a))}$, not $0$.`))), "Two vectors that are not zero are perpendicular when their scalar product is $0$.", `$${dots(a, g)} = 0$`),
    ] };
  });
  G("t3-vary-angle-with-an-axis", "cosine-with-axis", 1, "3.13", "angle-between-vectors", "Find the cosine of the angle between a vector and an axis", ({ rng }) => {
    const nice = rng.bool(), a = nice ? rng.shuffle(rng.pick(QUAD)).map((x) => x * rng.sign()) : nzv(rng, 5), i = rng.int(0, 2), n = len2(a), g = a[i] / 1, u = [0, 0, 0]; u[i] = 1;
    return { params: { a, i }, stem: `Let $${V("a")} = ${col(...a)}$. The angle between $${V("a")}$ and the positive $${"xyz"[i]}$-axis is $\\theta$.`, parts: [
      P("Find the exact value of $\\cos\\theta$.", 2, ans.exact(g / Math.sqrt(n), rq(g, n, n)), `The axis has the direction $${col(...u)}$, so the scalar product is $${num(g)}$.`, `$${md(V("a"))} = ${rt(n)}$`, `$\\cos\\theta = ${num(g)} \\div ${rb(n)} = ${rq(g, n, n)}$`),
    ] };
  });
  G("t3-vary-make-it-perpendicular", "scalar-for-perpendicular-sum", 2, "3.13", "scalar-product-algebra perpendicular-test", "Find the multiple that makes a combination of vectors perpendicular", ({ rng }) => {
    const { a, b, B, d, k } = until(() => { const a = rv3(rng, -5, 6), b = nzv(rng, 3), B = len2(b), d = dot(a, b); return d && !par(a, b) && { a, b, B, d, k: fmt.Q(-d, B) }; }), h = rng.bool();
    return { params: { a, b, h }, stem: `Let $${V("a")} = ${col(...a)}$ and $${V("b")} = ${col(...b)}$. The vector $${V("a")} + k${V("b")}$ is perpendicular to $${V("b")}$, where $k$ is a constant.`, parts: [
      P(`Find $${V("a")} \\cdot ${V("b")}$.`, 1, ans.int(d), `$${dots(a, b)} = ${num(d)}$`),
      P("Find the exact value of $k$.", 2, ans.frac(k.n, k.d), `$(${V("a")} + k${V("b")}) \\cdot ${V("b")} = ${V("a")} \\cdot ${V("b")} + k${md(V("b"))}^{2} = 0$`, `$${num(d)} + ${B}k = 0$, so $k = ${frac(k.n, k.d)}$.`),
    ] };
  });
  G("t3-vary-right-angle-in-triangle", "vertex-and-area", 2, "3.13", "perpendicular-test scalar-product", "Find the right angle of a triangle in space and its area", ({ rng }) => {
    const { p, W, u, v } = until(() => { const W = rv3(rng, -4, 5), u = nzv(rng, 4), v = rv3(rng, -5, 5); return dot(u, v) === 0 && v.some(Boolean) && len2(u) !== len2(v) && { p: rng.int(0, 2), W, u, v }; }), pts = []; pts[p] = W; const o = [0, 1, 2].filter((x) => x !== p); pts[o[0]] = vadd(W, u); pts[o[1]] = vadd(W, v); const N = "ABC", n = len2(u) * len2(v), r = `\\mathrm{${N[p]}}`;
    return { params: { pts }, stem: `The points $\\mathrm{A}${pt(...pts[0])}$, $\\mathrm{B}${pt(...pts[1])}$ and $\\mathrm{C}${pt(...pts[2])}$ are the corners of a right-angled triangle.`, parts: [
      P("At which corner is the right angle?", 2, ans.choice(rng, O(p, `$${r}$`), o.map((x) => O(x, `$\\mathrm{${N[x]}}$`, "The scalar product of the two sides at this corner is not $0$."))), `Find the scalar product of the two sides at each corner. At $${r}$ the sides are $${AB(N[p] + N[o[0]])} = ${col(...u)}$ and $${AB(N[p] + N[o[1]])} = ${col(...v)}$.`, `$${dots(u, v)} = 0$, so the right angle is at $${r}$.`),
      P("Find the exact area of the triangle.", 2, ans.exact(Math.sqrt(n) / 2, rq(1, n, 2)), `The two shorter sides have lengths $${rt(len2(u))}$ and $${rt(len2(v))}$.`, `The area is $\\dfrac{1}{2} \\times ${rt(len2(u))} \\times ${rt(len2(v))} = ${rq(1, n, 2)}$.`),
    ] };
  });
  G("t3-vary-angle-direction-mistake", "find-error-then-correct", 2, "3.13", "angle-between-vectors", "Find a mistake in the calculation of an angle in a triangle", ({ rng }) => {
    const { A, B, C, u, v, d } = until(() => { const A = rv3(rng, -4, 5), B = rv3(rng, -4, 5), C = rv3(rng, -4, 5), u = vadd(A, B, -1), v = vadd(C, B, -1), d = dot(u, v); return d && !par(u, v) && len2(u) < 60 && len2(v) < 60 && { A, B, C, u, v, d }; }), who = rng.pick(["Ana", "Bilal", "Carla", "Deniz", "Emil", "Freya"]), n = len2(u) * len2(v), atA = rng.bool(), [X, Y] = atA ? ["AB", "AC"] : ["AB", "BC"], OP = { turn: ["The vectors do not start at the same point.", "Both vectors start at $\\mathrm{A}$."], start: ["The vectors both start at $\\mathrm{A}$, not at $\\mathrm{B}$.", "The second vector starts at $\\mathrm{B}$."], prod: ["A vector product is needed to find this angle.", "The scalar product is the correct tool for the cosine of an angle."], len: ["The lengths should be added, not multiplied.", "The formula has the product of the lengths."] }, ok = atA ? "start" : "turn";
    return { params: { A, B, C, atA }, stem: `The points are $\\mathrm{A}${pt(...A)}$, $\\mathrm{B}${pt(...B)}$ and $\\mathrm{C}${pt(...C)}$. ${who} wants the angle at $\\mathrm{B}$ in triangle $\\mathrm{ABC}$. ${who} finds the angle $\\theta$ from $\\cos\\theta = \\dfrac{${AB(X)} \\cdot ${AB(Y)}}{${md(AB(X))}${md(AB(Y))}}$.`, parts: [
      P("What is wrong with this method?", 1, ans.choice(rng, O(ok, OP[ok][0]), Object.keys(OP).filter((o) => o !== ok).map((o) => O(o, OP[o][0], OP[o][1]))), `The angle at $\\mathrm{B}$ is between $${AB("BA")}$ and $${AB("BC")}$, which both start at $\\mathrm{B}$.`, atA ? "The method above gives the angle at $\\mathrm{A}$." : "The method above gives $\\pi$ minus the correct angle."),
      P("Find the exact value of the cosine of the angle at $\\mathrm{B}$.", 3, ans.exact(d / Math.sqrt(n), rq(d, n, n)), `$${AB("BA")} = ${col(...u)}$ and $${AB("BC")} = ${col(...v)}$`, `$${AB("BA")} \\cdot ${AB("BC")} = ${num(d)}$, and the lengths are $${rt(len2(u))}$ and $${rt(len2(v))}$.`, `The cosine is $${num(d)} \\div ${rb(n)} = ${rq(d, n, n)}$.`),
    ] };
  });
  const angleCases = [];
  G("t3-vary-component-from-angle", "component-for-given-angle", 2, "3.13", "angle-between-vectors", "Find a component when the angle between two vectors is known", ({ rng }) => {
    if (!angleCases.length) for (const u0 of NZ(-3, 3)) for (let u1 = -3; u1 <= 3; u1++) for (let u2 = -3; u2 <= 3; u2++) for (let d = -4; d <= 4; d++) for (let e = -4; e <= 4; e++) for (let t = -6; t <= 6; t++) {
      const n = u0 * u0 + u1 * u1 + u2 * u2, S = u1 * d + u2 * e, s = u0 * t + S, k = t * t + d * d + e * e; if (s <= 0 || (!d && !e) || n < 2) continue;
      const m = (4 * s * s) / (n * k); if (m !== 1 && m !== 2 && m !== 3) continue;
      const q = [4 * u0 * u0 - m * n, 8 * u0 * S, 4 * S * S - m * n * (d * d + e * e)]; if (!q[0] || !q[1]) continue;
      const w = -q[1] / q[0] - t; if (t && Math.abs(w) > 1e-9 && Math.abs(w - t) > 1e-9 && u0 * w + S < -1e-9) angleCases.push({ u: [u0, u1, u2], d, e, m, t, S, q: prim(q[0] < 0 ? q.map((x) => -x) : q) });
    }
    const { u, d, e, m, t, S, q } = rng.pick(angleCases), th = { 1: "\\dfrac{\\pi}{3}", 2: "\\dfrac{\\pi}{4}", 3: "\\dfrac{\\pi}{6}" }[m], c = { 1: "\\dfrac{1}{2}", 2: "\\dfrac{\\sqrt{2}}{2}", 3: "\\dfrac{\\sqrt{3}}{2}" }[m], W = fmt.Q(-q[1] - q[0] * t, q[0]), n = len2(u);
    return { params: { u, d, e, m }, stem: `The angle between $${V("a")} = ${col(...u)}$ and $${V("b")} = ${col("t", d, e)}$ is $${th}$ radians.`, parts: [
      P("Find the value of $t$.", 4, ans.int(t), `$${lin(u[0], S, "t")} = ${rt(n)} \\times \\sqrt{t^{2} + ${d * d + e * e}} \\times ${c}$`, `Square both sides and simplify: $${poly(q, "t")} = 0$`, `$t = ${num(t)}$ or $t = ${frac(W.n, W.d)}$`, `The scalar product $${lin(u[0], S, "t")}$ must be positive, because the angle is acute. Only $t = ${num(t)}$ works.`),
    ] };
  });
  G("t3-vary-diagonals-of-a-box", "angle-then-height-for-right-angle", 3, "3.13", "angle-between-vectors perpendicular-test", "Find the angle between the diagonals of a box", ({ rng }) => {
    const { a, b, c, N, D, h2 } = until(() => { const a = rng.int(4, 12), b = rng.int(2, a - 1), c = rng.int(2, 12), N = b * b + c * c - a * a, D = a * a + b * b + c * c, h2 = a * a - b * b; return N && h2 !== c * c && { a, b, c, N: Math.abs(N), D, h2 }; });
    return { params: { a, b, c }, stem: `A box has edges of length $${a}$, $${b}$ and $${c}$ centimetres along the $x$-, $y$- and $z$-axes, with one corner at the origin $\\mathrm{O}$. The points $\\mathrm{A}${pt(a, 0, 0)}$, $\\mathrm{F}${pt(0, b, c)}$ and $\\mathrm{G}${pt(a, b, c)}$ are also corners. The diagonals $[\\mathrm{OG}]$ and $[\\mathrm{AF}]$ cross inside the box.`, parts: [
      P(`Find $${AB("OG")} \\cdot ${AB("AF")}$.`, 2, ans.int(b * b + c * c - a * a), `$${AB("OG")} = ${col(a, b, c)}$ and $${AB("AF")} = ${col(-a, b, c)}$`, `The scalar product is $-${a * a} + ${b * b} + ${c * c} = ${num(b * b + c * c - a * a)}$.`),
      P("Find the exact value of the cosine of the acute angle between the diagonals.", 2, ans.frac(N, D), `Both diagonals have length $\\sqrt{${a * a} + ${b * b} + ${c * c}} = ${rt(D)}$.`, `The cosine of the acute angle is $\\dfrac{${N}}{${D}}${gcd(N, D) > 1 ? ` = ${frac(N, D)}` : ""}$.`),
      P(`The edge along the $z$-axis is changed to length $h$, so that these diagonals are perpendicular. Find the exact value of $h$.`, 2, ans.exact(Math.sqrt(h2), rt(h2)), `$-${a * a} + ${b * b} + h^{2} = 0$, so $h^{2} = ${h2}$.`, `$h = ${rt(h2)}$`),
    ] };
  }, { rep: "words" });
  G("t3-vary-view-of-two-markers", "angle-at-moving-point", 4, "3.13", "angle-between-vectors perpendicular-test", "Find the angle between two lines of sight from a moving point", ({ rng }) => {
    const F = (A, B, k) => (t) => { const u = vadd(A, [t, 0, k], -1), v = vadd(B, [t, 0, k], -1); return Math.acos(dot(u, v) / Math.sqrt(len2(u) * len2(v))); };
    const { A, B, k, t0, a, r, g } = until(() => { const A = [rng.int(5, 14), rng.int(2, 9), 0], B = [A[0] + rng.int(9, 20), -rng.int(2, 9), 0], k = rng.int(1, 3), t0 = rng.int(1, 4), s = A[0] + B[0], p = A[0] * B[0] + A[1] * B[1] + k * k, disc = s * s - 4 * p; if (disc <= 0) return null; const r = (s - Math.sqrt(disc)) / 2, f = F(A, B, k), a = f(t0), g = Math.sqrt(disc); return r > t0 + 1 && [a, r, g].every(safe) && !isSq(disc) && { A, B, k, t0, a, r, g }; }), s = A[0] + B[0], p = A[0] * B[0] + A[1] * B[1] + k * k;
    return { params: { A, B, k, t0 }, stem: `Lengths are in metres. A camera moves along a straight rail. Its position is $\\mathrm{C}(t,\\, 0,\\, ${k})$, where $t \\ge 0$. It points at two markers on the ground, $\\mathrm{A}${pt(...A)}$ and $\\mathrm{B}${pt(...B)}$.`, parts: [
      P(`Find the angle $\\mathrm{ACB}$ when $t = ${t0}$. Give your answer in radians to three significant figures.`, 3, ans.sf(a), `$${AB("CA")} = ${col(...vadd(A, [t0, 0, k], -1))}$ and $${AB("CB")} = ${col(...vadd(B, [t0, 0, k], -1))}$`, `The scalar product is $${num(dot(vadd(A, [t0, 0, k], -1), vadd(B, [t0, 0, k], -1)))}$, and the squares of the lengths are $${len2(vadd(A, [t0, 0, k], -1))}$ and $${len2(vadd(B, [t0, 0, k], -1))}$.`, `$\\cos\\theta = \\dfrac{${num(dot(vadd(A, [t0, 0, k], -1), vadd(B, [t0, 0, k], -1)))}}{\\sqrt{${len2(vadd(A, [t0, 0, k], -1))}} \\times \\sqrt{${len2(vadd(B, [t0, 0, k], -1))}}}$, so the angle is $${sf(a)}$ radians.`),
      P("Find the first value of $t$ for which the angle $\\mathrm{ACB}$ is a right angle. Give your answer to three significant figures.", 3, ans.sf(r), `$${AB("CA")} \\cdot ${AB("CB")} = (${A[0]} - t)(${B[0]} - t) ${signed(A[1] * B[1])} + ${k * k} = 0$`, `$${poly([1, -s, p], "t")} = 0$`, `The smaller solution on a GDC is $t = ${sf(r)}$.`),
      P("Find the distance the camera moves between the two positions with a right angle. Give your answer to three significant figures.", 1, ans.sf(g), `The larger solution is $t = ${sf(r + g, 5)}$. The distance is $${sf(r + g, 5)} - ${sf(r, 5)} = ${sf(g)}$ metres.`),
    ] };
  }, { rep: "words" });

  // ======== 3.14 ========
  const TRI2 = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25]];
  const lineOf = (rng, m = 5) => until(() => { const A = rv3(rng, -m, m + 1), d = prim(nzv(rng, 4)); return { A, d }; });
  G("t3-vary-another-equation-of-line", "choose-equivalent-line", 1, "3.14", "line-equation", "Choose another equation of the same line", ({ rng }) => {
    const { A, d } = until(() => lineOf(rng), (l) => !par(l.A, l.d)), k = rng.pick([-3, -2, -1, 1, 2, 3]), m = rng.pick([-2, -1, 2]), B = vadd(A, d, k), g = [B, scale(m, d)], bad = until(() => { const i = rng.int(0, 2), B2 = B.slice(); B2[i] += rng.pick([-1, 1]); const e = scale(m, d); e[rng.int(0, 2)] *= -1; return B2.some((x) => x) && [[d, A], [B2, scale(m, d)], [A, e]]; }), T = ([p, q]) => `$${LN(p, q, "s")}$`;
    return { params: { A, d }, stem: `A line has the equation $${LN(A, d)}$.`, parts: [
      P("Which equation represents the same line?", 1, ans.choice(rng, O(g, T(g)), [O(bad[0], T(bad[0]), "The point and the direction have been swapped."), O(bad[1], T(bad[1]), "The direction is correct, but this point is not on the line."), O(bad[2], T(bad[2]), "This direction is not parallel to the line.")]), `The direction must be a multiple of $${col(...d)}$ and the point must be on the line.`, `$${col(...g[1])} = ${coef(m, col(...d))}$, and the point $${pt(...B)}$ is given by $t = ${num(k)}$.`),
    ] };
  });
  G("t3-vary-read-a-moving-point", "speed-and-coordinate", 1, "3.14", "vector-kinematics", "Read a speed and a position from an equation of motion", ({ rng }) => {
    const [p, q, h] = rng.pick(TRI2), v = rng.shuffle([p, q]).map((x) => x * rng.sign()), A = nzv(rng, 12, 2), t = rng.int(2, 6), i = rng.int(0, 1);
    return { params: { A, v, t, i }, stem: `The position of a small boat after $t$ seconds is $${V("r")} = ${col(...A)} + t${col(...v)}$. Distances are in metres.`, parts: [
      P("Find the speed of the boat, in metres per second.", 1, ans.int(h), `The speed is the length of the velocity vector: $\\sqrt{${sq(v)}} = ${h}$`),
      P(`Find the $${"xy"[i]}$-coordinate of the boat after $${t}$ seconds.`, 1, ans.int(A[i] + t * v[i]), `$${num(A[i])} + ${t} \\times ${paren(v[i])} = ${num(A[i] + t * v[i])}$`),
    ] };
  }, { rep: "words" });
  G("t3-vary-match-cartesian-line", "choose-cartesian-equations", 1, "3.14", "convert-forms", "Match a vector equation of a line with its Cartesian equations", ({ rng }) => {
    const { A, d } = until(() => { const A = nzv(rng, 7), d = nzv(rng, 6); return d.every((x) => Math.abs(x) > 1) && new Set(d).size === 3 && new Set(A).size === 3 && !d.some((x, i) => x === A[i] || x === -A[i]) && { A, d }; }), T = ([p, q]) => `$${["x", "y", "z"].map((x, i) => `\\dfrac{${x} ${signed(-p[i])}}{${num(q[i])}}`).join(" = ")}$`, n = A.map((x) => -x);
    return { params: { A, d }, stem: `A line has the equation $${LN(A, d)}$.`, parts: [
      P("Which are the Cartesian equations of the line?", 1, ans.choice(rng, O([A, d], T([A, d])), [O([n, d], T([n, d]), "The signs of the coordinates of the point are wrong."), O([d, A], T([d, A]), "The point and the direction have been swapped."), O([scale(-1, d), A], T([scale(-1, d), A]), "The point and the direction have been swapped, and the signs are wrong.")]), "Each coordinate gives an expression for $t$:", ...["x", "y", "z"].map((x, i) => `$t = \\dfrac{${x} ${signed(-A[i])}}{${num(d[i])}}$`)),
    ] };
  });
  G("t3-vary-missing-coordinates-on-line", "two-unknown-coordinates", 1, "3.14", "point-on-line", "Complete the coordinates of a point on a line", ({ rng }) => {
    const { A, d } = lineOf(rng), k = rng.pick(NZ(-4, 5)), Q = vadd(A, d, k), i = rng.int(0, 2), o = [0, 1, 2].filter((x) => x !== i), S = Q.map((x, j) => (j === i ? num(x) : j === o[0] ? "p" : "q"));
    return { params: { A, d, i, v: Q[i] }, stem: `The point $(${S.join(",\\, ")})$ lies on the line $${LN(A, d)}$.`, parts: [
      P("Find the value of $p$.", 1, ans.int(Q[o[0]]), `From the known coordinate: $${lin(d[i], A[i], "t")} = ${num(Q[i])}$, so $t = ${num(k)}$.`, `$p = ${num(A[o[0]])} ${signed(d[o[0]])} \\times ${paren(k)} = ${num(Q[o[0]])}$`),
      P("Find the value of $q$.", 1, ans.int(Q[o[1]]), `$q = ${num(A[o[1]])} ${signed(d[o[1]])} \\times ${paren(k)} = ${num(Q[o[1]])}$`),
    ] };
  });
  G("t3-vary-line-closest-to-origin", "parameter-and-distance", 2, "3.14", "foot-of-perpendicular", "Find how close a line comes to the origin", ({ rng }) => {
    const { A, d, t, F } = until(() => { const { A, d } = lineOf(rng, 7), t = -dot(A, d) / len2(d), F = vadd(A, d, t); return Number.isInteger(t) && t && F.some(Boolean) && { A, d, t, F }; });
    return { params: { A, d }, stem: `The line $l$ has the equation $${LN(A, d)}$. The point $\\mathrm{F}$ on $l$ is the closest point to the origin $\\mathrm{O}$.`, parts: [
      P("Find the value of $t$ at $\\mathrm{F}$.", 3, ans.int(t), `$${AB("OF")}$ is perpendicular to the direction of the line.`, `$${d.map((x, i) => `${br(x)}(${lin(d[i], A[i], "t")})`).join(" + ")} = 0$`, `$${lin(len2(d), dot(A, d), "t")} = 0$, so $t = ${num(t)}$.`),
      P("Find the exact shortest distance from $\\mathrm{O}$ to $l$.", 1, ans.exact(Math.sqrt(len2(F)), rt(len2(F))), `$\\mathrm{F}$ is the point $${pt(...F)}$, and $\\mathrm{OF} = ${rt(len2(F))}$.`),
    ] };
  });
  G("t3-vary-line-through-a-floor", "coordinates-at-zero-height", 2, "3.14", "line-equation point-on-line", "Find where a line through two points crosses a coordinate plane", ({ rng }) => {
    const { A, B, d, t, X, k } = until(() => { const k = rng.int(0, 2), A = rv3(rng, -6, 7), d = nzv(rng, 5), B = vadd(A, d), t = fmt.Q(-A[k], d[k]); return A[k] && B[k] && t.d < 5 && { A, B, d, t, k, X: A.map((x, i) => fmt.Q(x * t.d + d[i] * t.n, t.d)) }; }), o = [0, 1, 2].filter((x) => x !== k), N = "xyz";
    return { params: { A, B, k }, stem: `A line passes through the points $\\mathrm{A}${pt(...A)}$ and $\\mathrm{B}${pt(...B)}$. It meets the plane $${N[k]} = 0$ at the point $\\mathrm{X}$.`, parts: [
      P(`Find the $${N[o[0]]}$-coordinate of $\\mathrm{X}$.`, 3, ans.frac(X[o[0]].n, X[o[0]].d), `$${AB("AB")} = ${col(...d)}$, so the line is $${LN(A, d)}$.`, `$${lin(d[k], A[k], "t")} = 0$, so $t = ${frac(t.n, t.d)}$.`, `$${N[o[0]]} = ${lin(d[o[0]], A[o[0]], "t")} = ${frac(X[o[0]].n, X[o[0]].d)}$`),
      P(`Find the $${N[o[1]]}$-coordinate of $\\mathrm{X}$.`, 1, ans.frac(X[o[1]].n, X[o[1]].d), `$${N[o[1]]} = ${lin(d[o[1]], A[o[1]], "t")} = ${frac(X[o[1]].n, X[o[1]].d)}$`),
    ] };
  });
  G("t3-vary-two-robots-meet", "meeting-time-and-unknown-speed", 2, "3.14", "vector-kinematics", "Find when two moving objects meet", ({ rng }) => {
    const { A, B, u, v, t, i } = until(() => { const t = rng.int(2, 7), u = nzv(rng, 5, 2), v = nzv(rng, 5, 2), A = nzv(rng, 12, 2), M = vadd(A, u, t), B = vadd(M, v, -t); return u[0] !== v[0] && u[1] !== v[1] && B.every((x) => Math.abs(x) < 25) && { A, B, u, v, t, i: rng.int(0, 1) }; }), j = 1 - i, W = v.map((x, k) => (k === j ? "k" : x)), wd = ["first", "second"];
    return { params: { A, B, u, w: v[i], i }, stem: `Two robots move on a flat floor. After $t$ seconds their positions, in metres, are $${V("r")}_{1} = ${col(...A)} + t${col(...u)}$ and $${V("r")}_{2} = ${col(...B)} + t${col(...W)}$, where $k$ is a constant. The robots meet.`, parts: [
      P("Find the value of $t$ when they meet.", 2, ans.int(t), `The ${wd[i]} coordinates are equal: $${lin(u[i], A[i], "t")} = ${lin(v[i], B[i], "t")}$`, `$t = ${t}$`),
      P("Find the value of $k$.", 2, ans.int(v[j]), `The ${wd[j]} coordinates are equal when $t = ${t}$: $${num(A[j] + t * u[j])} = ${num(B[j])} + ${t}k$`, `$k = ${num(v[j])}$`),
    ] };
  }, { rep: "words" });
  G("t3-vary-equal-distance-point", "parameter-for-equal-distances", 2, "3.14", "point-on-line AHL3.12.distance-between-points", "Find the point on a line that is equally far from two points", ({ rng }) => {
    const { A, d, C, B, t, F } = until(() => { const { A, d } = lineOf(rng, 4), C = rv3(rng, -5, 6), B = rv3(rng, -5, 6), w = vadd(B, C, -1), k = 2 * dot(d, w), n = len2(B) - len2(C) - 2 * dot(A, w), t = n / k; return k && Number.isInteger(t) && t && Math.abs(t) < 6 && len2(vadd(vadd(A, d, t), C, -1)) && { A, d, C, B, t, F: vadd(A, d, t) }; }), q = (X) => [len2(d), 2 * dot(d, vadd(A, X, -1)), len2(vadd(A, X, -1))], D = len2(vadd(F, C, -1)), TM = (X) => A.map((x, i) => lin(d[i], x - X[i], "t")), CT = (X) => col(...TM(X)), SQ = (X) => TM(X).map((x) => (/^-?[\d]+$/.test(x) ? (x === "0" ? "" : `${/^-/.test(x) ? `(${x})` : x}^{2}`) : `(${x})^{2}`)).filter(Boolean).join(" + ");
    return { params: { A, d, B, C }, stem: `The point $\\mathrm{M}$ lies on the line $${LN(A, d)}$. It is the same distance from $\\mathrm{B}${pt(...B)}$ and $\\mathrm{C}${pt(...C)}$.`, parts: [
      P("Find the value of $t$ at $\\mathrm{M}$.", 3, ans.int(t), `$${AB("BM")} = ${CT(B)}$, so $\\mathrm{MB}^{2} = ${SQ(B)} = ${poly(q(B), "t")}$`, `$${AB("CM")} = ${CT(C)}$, so $\\mathrm{MC}^{2} = ${SQ(C)} = ${poly(q(C), "t")}$`, `The two are equal: $${lin(q(B)[1], q(B)[2], "t")} = ${lin(q(C)[1], q(C)[2], "t")}$, so $t = ${num(t)}$.`),
      P("Find the exact distance $\\mathrm{MB}$.", 1, ans.exact(Math.sqrt(D), rt(D)), `$\\mathrm{M}$ is the point $${pt(...F)}$, so $\\mathrm{MB} = ${rt(D)}$.`),
    ] };
  });
  G("t3-vary-reflect-point-in-line", "foot-image-and-area", 3, "3.14", "foot-of-perpendicular line-equation", "Reflect a point in a line in space", ({ rng }) => {
    const { A, d, Q, t, F, R, i, D } = until(() => { const { A, d } = lineOf(rng, 4), Q = rv3(rng, -6, 7), t = dot(vadd(Q, A, -1), d) / len2(d), F = vadd(A, d, t), D = len2(vadd(Q, F, -1)); return Number.isInteger(t) && t && D && len2(d) < 30 && { A, d, Q, t, F, R: vadd(scale(2, F), Q, -1), i: rng.int(0, 2), D }; }), S = D * len2(d) * t * t;
    return { params: { A, d, Q, i }, stem: `The line $l$ has the equation $${LN(A, d)}$ and passes through $\\mathrm{A}${pt(...A)}$. The point $\\mathrm{B}$ has coordinates $${pt(...Q)}$. The point $\\mathrm{C}$ is the reflection of $\\mathrm{B}$ in $l$.`, parts: [
      P("Find the value of $t$ at the point on $l$ that is closest to $\\mathrm{B}$.", 3, ans.int(t), `Let $\\mathrm{F}$ be this point. Then $${AB("BF")} = ${col(...A.map((x, j) => lin(d[j], x - Q[j], "t")))}$, and it is perpendicular to the line.`, `$${lin(len2(d), dot(vadd(A, Q, -1), d), "t")} = 0$`, `$t = ${num(t)}$`),
      P(`Find the $${"xyz"[i]}$-coordinate of $\\mathrm{C}$.`, 2, ans.int(R[i]), `$\\mathrm{F}$ is the point $${pt(...F)}$, and it is the midpoint of $[\\mathrm{BC}]$.`, `The coordinate is $2 \\times ${paren(F[i])} - ${paren(Q[i])} = ${num(R[i])}$.`),
      P("Find the exact area of triangle $\\mathrm{ABC}$.", 2, ans.exact(Math.sqrt(S), rt(S)), `$[\\mathrm{AF}]$ is perpendicular to $[\\mathrm{BC}]$, with $\\mathrm{AF} = ${rt(len2(d) * t * t)}$ and $\\mathrm{BF} = ${rt(D)}$.`, `The area is $\\dfrac{1}{2} \\times 2\\mathrm{BF} \\times \\mathrm{AF} = ${rt(S)}$.`),
    ] };
  });
  G("t3-vary-time-inside-range", "distance-and-time-in-range", 4, "3.14", "vector-kinematics foot-of-perpendicular", "Find how long a moving object stays within range", ({ rng }) => {
    const { A, v, t0, R, d0, m, w, q } = until(() => { const A = [-rng.int(20, 60), -rng.int(5, 30), rng.int(2, 9)], v = [rng.int(3, 9), rng.int(1, 8), 0], q = [len2(v), 2 * dot(A, v), len2(A)], tm = -q[1] / (2 * q[0]), m = Math.sqrt(q[2] - q[0] * tm * tm), R = Math.ceil(m) + rng.int(2, 9), w = (2 * Math.sqrt(R * R - m * m)) / Math.sqrt(q[0]), t0 = rng.int(1, 3), d0 = Math.sqrt(q[0] * t0 * t0 + q[1] * t0 + q[2]); return R * R < q[2] && tm - w / 2 > t0 && [d0, m, w].every(safe) && { A, v, t0, R, d0, m, w, q }; });
    return { params: { A, v, t0, R }, stem: `A radio station is at the origin. The position of an aircraft after $t$ minutes is $${LN(A, v)}$, with distances in kilometres. The station can contact the aircraft when it is at most $${R}$ kilometres away.`, parts: [
      P(`Find the distance of the aircraft from the station when $t = ${t0}$. Give your answer in kilometres to three significant figures.`, 2, ans.sf(d0), `The aircraft is at $${pt(...vadd(A, v, t0))}$.`, `The distance is $\\sqrt{${sq(vadd(A, v, t0))}} = ${sf(d0)}$ kilometres.`),
      P("Find the shortest distance between the aircraft and the station. Give your answer in kilometres to three significant figures.", 2, ans.sf(m), `The square of the distance is $${poly(q, "t")}$.`, `The minimum of the distance on a GDC is $${sf(m)}$ kilometres.`),
      P("Find the length of time for which the station can contact the aircraft. Give your answer in minutes to three significant figures.", 3, ans.sf(w), `Solve $${poly(q, "t")} = ${R * R}$ on a GDC.`, `$t = ${sf(-q[1] / (2 * q[0]) - w / 2, 5)}$ and $t = ${sf(-q[1] / (2 * q[0]) + w / 2, 5)}$`, `The length of time is $${sf(w)}$ minutes.`),
    ] };
  }, { rep: "words" });

  // ======== 3.15 ========
  G("t3-vary-edges-of-a-cube", "choose-relationship-in-figure", 1, "3.15", "classify-lines", "Describe two lines in a cube as parallel, intersecting or skew", ({ rng }) => {
    const Z = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1] }, K = Object.keys(Z), kind = rng.pick(["parallel", "meet", "skew", "skew"]), cl = ([p, q], [r, s]) => { const u = vadd(Z[q], Z[p], -1), v = vadd(Z[s], Z[r], -1), w = vadd(Z[r], Z[p], -1); return par(u, v) ? (par(u, w) ? "same" : "parallel") : dot(cross(u, v), w) ? "skew" : "meet"; };
    const { l, m } = until(() => { const [a, b, c, d] = rng.sample(K, 4), l = [a, b], m = [c, d]; return cl(l, m) === kind && { l, m }; }), pr = ([x, y, z]) => [4 * x + 1.7 * y, 1.4 * y + 4 * z], N = (x) => `(\\mathrm{${x.join("")}})`, T = { parallel: "They are parallel.", meet: "They intersect at one point.", skew: "They are skew." }, W = { parallel: "The two directions are the same, so the lines are parallel.", meet: "The lines lie in one plane and are not parallel, so they intersect.", skew: "The lines are not parallel and do not lie in one plane, so they never meet." }, ed = [];
    K.forEach((a, i) => K.forEach((b, j) => { if (j > i && len2(vadd(Z[a], Z[b], -1)) === 1) ed.push({ type: "line", from: pr(Z[a]), to: pr(Z[b]), dashed: a === "D" || b === "D" }); }));
    return { params: { l: l.map((x) => Z[x]), m: m.map((x) => Z[x]) }, stem: `The diagram shows a cube $\\mathrm{ABCDEFGH}$. Consider the line $${N(l)}$ and the line $${N(m)}$, each extended without end.`, graph: { alt: "A cube with base ABCD and top EFGH, where E is above A", shapes: [...ed, ...K.map((k) => ({ type: "point", at: pr(Z[k]), label: k, dot: false }))] }, parts: [
      P("How are the two lines related?", 1, ans.choice(rng, O(kind, T[kind]), Object.keys(T).filter((k) => k !== kind).map((k) => O(k, T[k], "Compare the directions first. Then ask whether one flat surface can contain both lines."))), W[kind]),
    ] };
  }, { rep: "graph" });
  G("t3-vary-third-equation-decides", "third-coordinate-and-relationship", 1, "3.15", "classify-lines", "Use the third coordinate to decide whether two lines meet", ({ rng }) => {
    const { A, B, u, v, s, t, z1, z2 } = until(() => { const A = rv3(rng, -5, 6), u = nzv(rng, 4), v = nzv(rng, 4), s = rng.pick(NZ(-3, 4)), t = rng.pick(NZ(-3, 4)), M = vadd(A, u, s), B = vadd(M, v, -t), off = rng.bool() ? 0 : rng.pick(NZ(-3, 3)); B[2] += off; return u[0] * v[1] - u[1] * v[0] && B.every((x) => Math.abs(x) < 15) && { A, B, u, v, s, t, z1: A[2] + s * u[2], z2: B[2] + t * v[2] }; }), k = z1 === z2 ? "meet" : "skew", T = { meet: "They intersect at one point.", skew: "They are skew.", parallel: "They are parallel and different.", same: "They are the same line." };
    return { params: { A, B, u, v }, stem: `Two lines have equations $${LN(A, u, "s")}$ and $${LN(B, v)}$. The $x$- and $y$-coordinates of the lines are equal only when $s = ${num(s)}$ and $t = ${num(t)}$.`, parts: [
      P(`Find the $z$-coordinate of the point on the first line with $s = ${num(s)}$.`, 1, ans.int(z1), `$${num(A[2])} ${signed(s)} \\times ${paren(u[2])} = ${num(z1)}$`),
      P("How are the two lines related?", 1, ans.choice(rng, O(k, T[k]), Object.keys(T).filter((x) => x !== k).map((x) => O(x, T[x], x === "meet" || x === "skew" ? "Compare the $z$-coordinates for these values of $s$ and $t$." : "The directions are not multiples of each other."))), `On the second line with $t = ${num(t)}$, $z = ${num(z2)}$.`, k === "meet" ? "The $z$-coordinates are equal too, so the lines intersect." : "The $z$-coordinates are different and the lines are not parallel, so they are skew."),
    ] };
  });
  G("t3-vary-set-up-the-crossing", "choose-equations", 1, "3.15", "intersection-point", "Choose the equations that find where two lines meet", ({ rng }) => {
    const { A, B, u, v } = until(() => { const A = nzv(rng, 7), B = nzv(rng, 7), u = nzv(rng, 5), v = nzv(rng, 5); return !par(u, v) && A.every((x, i) => x !== B[i] && u[i] !== v[i] && u[i] !== A[i] && v[i] !== B[i]) && { A, B, u, v }; }), E1 = (p, q, r, w, x, y) => `$${[0, 1, 2].map((i) => `${lin(q[i], p[i], x)} = ${lin(w[i], r[i], y)}`).slice(0, 2).join("$ and $")}$`;
    return { params: { A, B, u, v }, stem: `Two lines have equations $${LN(A, u, "s")}$ and $${LN(B, v)}$.`, parts: [
      P("Which pair of equations must be true at a point where the lines meet?", 1, ans.choice(rng, O("ok", E1(A, u, B, v, "s", "t")), [O("one", E1(A, u, B, v, "t", "t"), "The same point can have different values of the parameter on the two lines, so two letters are needed."), O("swap", E1(u, A, v, B, "s", "t"), "The point and the direction have been swapped."), O("dir", `$${coef(u[0], "s")} = ${coef(v[0], "t")}$ and $${coef(u[1], "s")} = ${coef(v[1], "t")}$`, "This compares only the directions and leaves out the starting points.")]), "At a common point the $x$-coordinates are equal and the $y$-coordinates are equal.", `This gives ${E1(A, u, B, v, "s", "t")}.`),
    ] };
  }, { rep: "words" });
  G("t3-vary-height-for-crossing", "constant-for-intersection", 2, "3.15", "intersection-point classify-lines", "Find the constant for which two lines meet", ({ rng }) => {
    const { A, B, u, v, s, t, K } = until(() => { const A = rv3(rng, -5, 6), u = nzv(rng, 4), v = nzv(rng, 4), s = rng.pick(NZ(-3, 4)), t = rng.pick(NZ(-3, 4)), B = vadd(vadd(A, u, s), v, -t); return Math.abs(u[0] * v[1] - u[1] * v[0]) > 1 && B.every((x) => Math.abs(x) < 15) && { A, B, u, v, s, t, K: B[2] }; }), D = u[0] * v[1] - u[1] * v[0];
    return { params: { A, B: B.slice(0, 2), u, v }, stem: `The lines $${LN(A, u, "s")}$ and $${V("r")} = ${col(B[0], B[1], "k")} + t${col(...v)}$ intersect at one point, where $k$ is a constant.`, parts: [
      P("Find the value of $s$ at the point where the lines meet.", 2, ans.int(s), `$${lin(u[0], A[0], "s")} = ${lin(v[0], B[0], "t")}$ and $${lin(u[1], A[1], "s")} = ${lin(v[1], B[1], "t")}$`, `Eliminate $t$: $${coef(D, "s")} = ${num(D * s)}$, so $s = ${num(s)}$.`),
      P("Find the value of $k$.", 2, ans.int(K), `Then $t = ${num(t)}$.`, `The $z$-coordinates are equal: $${num(A[2] + s * u[2])} = k ${signed(t * v[2])}$, so $k = ${num(K)}$.`),
    ] };
  });
  G("t3-vary-perpendicular-and-meeting", "two-constants", 2, ["3.15", "3.13"], "intersection-point AHL3.13.perpendicular-test", "Find two constants from perpendicular lines that intersect", ({ rng }) => {
    const { A, B, u, v, s, t } = until(() => { const A = rv3(rng, -5, 6), u = nzv(rng, 4), v = nzv(rng, 5), s = rng.pick(NZ(-3, 4)), t = rng.pick(NZ(-3, 4)), B = vadd(vadd(A, u, s), v, -t); return dot(u, v) === 0 && u[0] * v[1] - u[1] * v[0] && B.every((x) => Math.abs(x) < 15) && { A, B, u, v, s, t }; });
    return { params: { A, B: B.slice(0, 2), u, v: v.slice(0, 2) }, stem: `The lines $${LN(A, u, "s")}$ and $${V("r")} = ${col(B[0], B[1], "q")} + t${col(v[0], v[1], "p")}$ are perpendicular and they intersect. Here $p$ and $q$ are constants.`, parts: [
      P("Find the value of $p$.", 1, ans.int(v[2]), `The scalar product of the directions is $0$: $${num(u[0] * v[0] + u[1] * v[1])} ${sb(u[2], "p")} = 0$, so $p = ${num(v[2])}$.`),
      P("Find the value of $q$.", 3, ans.int(B[2]), `$${lin(u[0], A[0], "s")} = ${lin(v[0], B[0], "t")}$ and $${lin(u[1], A[1], "s")} = ${lin(v[1], B[1], "t")}$`, `These give $s = ${num(s)}$ and $t = ${num(t)}$.`, `The $z$-coordinates are equal: $${num(A[2] + s * u[2])} = q ${signed(t * v[2])}$, so $q = ${num(B[2])}$.`),
    ] };
  });
  G("t3-vary-paths-cross-but-when", "times-at-crossing-point", 2, ["3.15", "3.14"], "intersection-point AHL3.14.vector-kinematics", "Decide whether two drones collide where their paths cross", ({ rng }) => {
    const same = rng.bool(), { A, B, u, v, s, t } = until(() => { const A = [rng.int(-9, 9), rng.int(-9, 9), rng.int(1, 9)], u = nzv(rng, 4), v = nzv(rng, 4), s = rng.int(2, 7), t = same ? s : rng.int(2, 7), B = vadd(vadd(A, u, s), v, -t), z = A[2] + s * u[2]; return (same || s !== t) && u[0] * v[1] - u[1] * v[0] && !par(u, v) && B[2] > 0 && z > 0 && B.every((x) => Math.abs(x) < 20) && { A, B, u, v, s, t }; });
    return { params: { A, B, u, v }, stem: `Two drones start to move at the same moment. After $t$ seconds the first is at $${LN(A, u)}$ and the second is at $${LN(B, v)}$. Distances are in metres. Their paths cross at the point $\\mathrm{X}$.`, parts: [
      P("Find the time, in seconds, at which the first drone is at $\\mathrm{X}$.", 3, ans.int(s), `Use different letters for the two times: $${lin(u[0], A[0], "s")} = ${lin(v[0], B[0], "t")}$ and $${lin(u[1], A[1], "s")} = ${lin(v[1], B[1], "t")}$`, `$s = ${s}$ and $t = ${t}$`, `Both lines then have $z = ${A[2] + s * u[2]}$, so the paths cross, and the first drone is there after $${s}$ seconds.`),
      P("Do the drones collide at $\\mathrm{X}$?", 1, ans.choice(rng, same ? O("yes", "yes, because they are there at the same time") : O("no", "no, because they are there at different times"), [same ? O("no", "no, because they are there at different times", "Compare the two times that you found.") : O("yes", "yes, because they are there at the same time", "Compare the two times that you found."), O("par", "no, because their directions are not the same", "The drones can still be at the same point at the same time."), O("cross", "yes, because paths that cross give a collision", "The drones must also be at that point at the same time.")]), same ? `The second drone is also at $\\mathrm{X}$ after $${t}$ seconds, so they collide.` : `The second drone is at $\\mathrm{X}$ after $${t}$ seconds, not $${s}$ seconds, so they do not collide.`),
    ] };
  }, { rep: "words" });
  G("t3-vary-gap-between-parallel-lines", "constant-foot-and-distance", 3, "3.15", "classify-lines skew-distance", "Find the distance between two parallel lines", ({ rng }) => {
    const { A, B, d, m, t, F, D, w } = until(() => { const { A, d } = lineOf(rng, 4), B = rv3(rng, -5, 6), w = vadd(B, A, -1), t = dot(w, d) / len2(d), F = vadd(A, d, t), D = len2(vadd(B, F, -1)); return Number.isInteger(t) && t && D && Math.abs(d[0]) < 4 && len2(d) < 30 && { A, B, d, m: rng.pick([-2, 2, 3, -3]), t, F, D, w }; });
    return { params: { A, B, d, m }, stem: `The lines $l_{1}$: $${LN(A, d, "s")}$ and $l_{2}$: $${V("r")} = ${col(...B)} + t${col(m * d[0], m * d[1], "k")}$ are parallel, where $k$ is a constant. The point $\\mathrm{B}${pt(...B)}$ is on $l_{2}$.`, parts: [
      P("Find the value of $k$.", 1, ans.int(m * d[2]), `The second direction is $${num(m)}$ times the first, so $k = ${num(m)} \\times ${paren(d[2])} = ${num(m * d[2])}$.`),
      P("Find the value of $s$ at the point on $l_{1}$ that is closest to $\\mathrm{B}$.", 3, ans.int(t), `Let $\\mathrm{F}$ be this point. $${AB("BF")} = ${col(...A.map((x, i) => lin(d[i], x - B[i], "s")))}$ is perpendicular to $${col(...d)}$.`, `$${lin(len2(d), -dot(w, d), "s")} = 0$`, `$s = ${num(t)}$`),
      P("Hence find the exact distance between the lines.", 2, ans.exact(Math.sqrt(D), rt(D)), `$\\mathrm{F}$ is the point $${pt(...F)}$, so $${AB("BF")} = ${col(...vadd(F, B, -1))}$.`, `The distance is $${rt(D)}$.`),
    ] };
  });
  G("t3-vary-two-cables-from-a-joint", "joint-angle-and-gap", 4, ["3.15", "3.14"], "intersection-point AHL3.14.angle-between-lines", "Find the joint of two cables, their angle and a distance", ({ rng }) => {
    const { A, B, u, v, s, t, M, th, p, q, g, i } = until(() => { const A = rv3(rng, -6, 7), u = nzv(rng, 4), v = nzv(rng, 4), s = rng.pick(NZ(-3, 4)), t = rng.pick(NZ(-3, 4)), M = vadd(A, u, s), B = vadd(M, v, -t), c = Math.abs(dot(u, v)) / Math.sqrt(len2(u) * len2(v)), th = Math.acos(c), p = rng.int(3, 9), q = rng.int(3, 9), g = Math.sqrt(p * p + q * q - 2 * p * q * c); return u[0] * v[1] - u[1] * v[0] && c > 0.05 && c < 0.95 && B.every((x) => Math.abs(x) < 15) && [th, g].every(safe) && { A, B, u, v, s, t, M, th, p, q, g, i: rng.int(0, 2) }; });
    return { params: { A, B, u, v, p, q, i }, stem: `Two straight cables lie along the lines $${LN(A, u, "s")}$ and $${LN(B, v)}$. They are joined at the point $\\mathrm{J}$ where the lines meet. Lengths are in metres.`, parts: [
      P(`Find the $${"xyz"[i]}$-coordinate of $\\mathrm{J}$.`, 3, ans.int(M[i]), `$${lin(u[0], A[0], "s")} = ${lin(v[0], B[0], "t")}$ and $${lin(u[1], A[1], "s")} = ${lin(v[1], B[1], "t")}$`, `$s = ${num(s)}$ and $t = ${num(t)}$, and both lines then have $z = ${num(M[2])}$.`, `$\\mathrm{J}$ is $${pt(...M)}$.`),
      P("Find the acute angle between the cables. Give your answer in radians to three significant figures.", 2, ans.sf(th), `The scalar product of the directions is $${num(dot(u, v))}$, so $\\cos\\theta = \\dfrac{${Math.abs(dot(u, v))}}{\\sqrt{${len2(u)}} \\times \\sqrt{${len2(v)}}}$.`, `$\\theta = ${sf(th)}$`),
      P(`A clip is on each cable, $${p}$ metres and $${q}$ metres from $\\mathrm{J}$. The two cable pieces from $\\mathrm{J}$ to the clips form this acute angle. Find the distance between the clips. Give your answer to three significant figures.`, 2, ans.sf(g), `Use the cosine rule: $\\sqrt{${p}^{2} + ${q}^{2} - 2 \\times ${p} \\times ${q}\\cos\\theta}$`, `The distance is $${sf(g)}$ metres.`),
    ] };
  }, { rep: "words" });
})(typeof window !== "undefined" ? window : globalThis);
