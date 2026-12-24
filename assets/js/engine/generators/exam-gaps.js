/* Exam-level questions for three skills that had exercises at levels 1 and 2 only: proving a
   trigonometric identity and using it (AA 3.6), the graph of f(|x|) (AA HL 2.16) and equilibrium
   points of a coupled system (AI HL 5.17).
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/exam-gaps.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, signed, factor, poly, piFrac, sf, expr, coef } = fmt;
  const lin = ([p, q]) => expr([[p, "x"], [q, "y"]]);
  const root3 = (m) => coef(m, "\\sqrt{3}");
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (text, value, why) => ({ text, value, why });
  const until = (make) => { for (let i = 0; i < 5000; i++) { const r = make(); if (r) return r; } throw new Error("no parameters found"); };
  const tidy = (x) => Number(x.toPrecision(12));
  // too close to a rounding boundary at three significant figures
  const edge = (v) => { const s = Math.abs(v) / 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2); return Math.abs(s - Math.floor(s) - 0.5) < 0.03; };
  const add = (home, level, type, unknown, representation, syllabus, skills, title, build) =>
    E.registerAll({ home, format: "value", calculator: level === 4 }, [{ type, unknown, representation, levels: [level], syllabus, skills, title, build }]);

  // tan(theta) = value: [angle as a fraction of pi, value over the multiplier m, its LaTeX]
  const TAN = [[1, 6, 1 / Math.sqrt(3), (m) => (m % 3 ? `\\frac{${root3(m)}}{3}` : root3(m / 3))], [1, 4, 1, (m) => `${m}`], [1, 3, Math.sqrt(3), (m) => root3(m)],
    [2, 3, -Math.sqrt(3), (m) => `-${root3(m)}`], [3, 4, -1, (m) => `-${m}`], [5, 6, -1 / Math.sqrt(3), (m) => (m % 3 ? `-\\frac{${root3(m)}}{3}` : `-${root3(m / 3)}`)]];
  // tan of half of a special angle: [n, d, sin and cos of the double angle, a, b, c] with value a + b root c
  const HALF = [[1, 8, "\\frac{\\sqrt{2}}{2}", "\\frac{\\sqrt{2}}{2}", -1, 1, 2], [3, 8, "\\frac{\\sqrt{2}}{2}", "-\\frac{\\sqrt{2}}{2}", 1, 1, 2],
    [1, 12, "\\frac{1}{2}", "\\frac{\\sqrt{3}}{2}", 2, -1, 3], [5, 12, "\\frac{1}{2}", "-\\frac{\\sqrt{3}}{2}", 2, 1, 3]];
  add("aa-sl", 3, "t3-exam-prove-then-use", "tangent-identity", "equation", ["3.6", "3.8"], ["SL3.6.prove-identity", "SL3.6.simplify", "SL3.8.solve-basic"], "Prove an identity, then use it", ({ rng }) => {
    const form = rng.int(0, 1), m = rng.int(1, 6), i = rng.int(0, 5), j = rng.int(0, 3), [n, d, , tex] = TAN[i], [hn, hd, s2, c2, a, b, c] = HALF[j];
    const M = (body) => (m === 1 ? body : `${m}${body}`), two = piFrac(hn, hd / 2);
    const left = form ? "\\frac{\\sin 2\\theta}{1 + \\cos 2\\theta}" : "\\frac{1 - \\cos 2\\theta}{\\sin 2\\theta}";
    const equation = form ? `\\frac{${M("\\sin 2\\theta")}}{1 + \\cos 2\\theta}` : `\\frac{${m} - ${M("\\cos 2\\theta")}}{\\sin 2\\theta}`;
    const value = b < 0 ? `${a} - \\sqrt{${c}}` : a < 0 ? `\\sqrt{${c}} - ${-a}` : `${a} + \\sqrt{${c}}`;
    return { params: { form, m, i, j }, stem: `In this question, $0 < \\theta < \\pi$ and $\\theta \\ne \\frac{\\pi}{2}$.`, parts: [
      P(`Show that $${left} = \\tan\\theta$.`, 3, ans.self(form ? "$\\frac{2\\sin\\theta\\cos\\theta}{2\\cos^{2}\\theta} = \\tan\\theta$" : "$\\frac{2\\sin^{2}\\theta}{2\\sin\\theta\\cos\\theta} = \\tan\\theta$"),
        ...(form ? ["Choose the form of $\\cos 2\\theta$ that removes the $1$: $1 + \\cos 2\\theta = 1 + 2\\cos^{2}\\theta - 1 = 2\\cos^{2}\\theta$.", "The numerator is $\\sin 2\\theta = 2\\sin\\theta\\cos\\theta$.", "$\\frac{2\\sin\\theta\\cos\\theta}{2\\cos^{2}\\theta} = \\frac{\\sin\\theta}{\\cos\\theta} = \\tan\\theta$"]
          : ["Choose the form of $\\cos 2\\theta$ that removes the $1$: $1 - \\cos 2\\theta = 1 - (1 - 2\\sin^{2}\\theta) = 2\\sin^{2}\\theta$.", "The denominator is $\\sin 2\\theta = 2\\sin\\theta\\cos\\theta$.", "$\\frac{2\\sin^{2}\\theta}{2\\sin\\theta\\cos\\theta} = \\frac{\\sin\\theta}{\\cos\\theta} = \\tan\\theta$"])),
      P(`Hence solve $${equation} = ${tex(m)}$. Give your answer in terms of $\\pi$.`, 2, ans.exact((n * Math.PI) / d, piFrac(n, d)),
        m === 1 ? `By part (a), the equation is $\\tan\\theta = ${tex(1)}$.` : `By part (a), the equation is $${m}\\tan\\theta = ${tex(m)}$, so $\\tan\\theta = ${tex(1)}$.`, `Between $0$ and $\\pi$ there is one solution, $\\theta = ${piFrac(n, d)}$.`),
      P(`Use part (a) to find the exact value of $\\tan ${piFrac(hn, hd)}$ in the form $a + b\\sqrt{${c}}$, where $a$ and $b$ are integers.`, 2, ans.exact(a + b * Math.sqrt(c), value),
        `Put $\\theta = ${piFrac(hn, hd)}$, so $2\\theta = ${two}$, with $\\sin ${two} = ${s2}$ and $\\cos ${two} = ${c2}$.`, `$\\tan ${piFrac(hn, hd)} = ${form ? `${s2} \\div \\left(1 ${c2[0] === "-" ? c2.replace("-", "- ") : `+ ${c2}`}\\right)` : `\\left(1 ${c2[0] === "-" ? `+ ${c2.slice(1)}` : `- ${c2}`}\\right) \\div ${s2}`}$`, `Rationalise the denominator: $\\tan ${piFrac(hn, hd)} = ${value}$.`),
    ] };
  });

  add("aa-sl", 4, "t3-exam-squared-sine-model", "rewrite-then-find-a-time", "words", ["3.6", "3.7", "3.8"], ["SL3.6.prove-identity", "SL3.6.double-angle-values", "SL3.7.model-context", "SL3.8.graphical"], "Rewrite a squared sine model and use it", ({ rng }) => {
    const [who, what, unit] = rng.pick([["A buoy moves up and down in a harbour.", "Its height above the sea bed", "metres"], ["A platform in a theatre rises and falls.", "Its height above the stage", "metres"], ["A toy hangs from a spring.", "Its height above the floor", "decimetres"], ["The water in a wave tank rises and falls.", "Its depth at one wall", "decimetres"]]);
    const { A, B, k, H, t } = until(() => { const A = 2 * rng.int(1, 6), B = rng.int(2, 15), k = rng.int(3, 19) / 10, H = tidy(B + (A * rng.int(2, 18)) / 20), t = Math.asin(Math.sqrt((H - B) / A)) / k; return k !== 1 && k !== 0.5 && H !== B + A / 2 && !edge(t) && !edge((Math.PI / k) - t) && { A, B, k, H, t }; });
    const mid = B + A / 2, half = A / 2, w = tidy(2 * k), T2 = Math.PI / k - t, c = half === 1 ? "" : half;
    return { params: { A, B, k, H }, stem: `${who} ${what}, $h$ ${unit}, after $t$ seconds is modelled by $h = ${A}\\sin^{2}(${num(k)}t) + ${B}$, for $t \\ge 0$. Angles are in radians.`, parts: [
      P(`Show that $h = ${mid} - ${c}\\cos(${num(w)}t)$.`, 2, ans.self(`$\\sin^{2}(${num(k)}t) = \\frac{1 - \\cos(${num(w)}t)}{2}$`), `$\\cos(${num(w)}t) = 1 - 2\\sin^{2}(${num(k)}t)$, so $\\sin^{2}(${num(k)}t) = \\frac{1 - \\cos(${num(w)}t)}{2}$.`, `$h = ${A} \\times \\frac{1 - \\cos(${num(w)}t)}{2} + ${B} = ${half} - ${c}\\cos(${num(w)}t) + ${B} = ${mid} - ${c}\\cos(${num(w)}t)$`),
      P("Write down the greatest value of $h$.", 1, ans.int(A + B), `The least value of the cosine is $-1$, so the greatest value of $h$ is $${mid} + ${half} = ${A + B}$.`),
      P(`Find the first time at which $h = ${num(H)}$.`, 2, ans.sf(t), `Draw $y = ${mid} - ${c}\\cos(${num(w)}t)$ and $y = ${num(H)}$ on the GDC.`, `The first intersection is at $t = ${sf(t)}$ seconds.`),
      P(`Find the second time at which $h = ${num(H)}$.`, 1, ans.sf(T2), `The next intersection of the two graphs is at $t = ${sf(T2)}$ seconds.`),
    ] };
  });

  add("aa-hl", 3, "fn-ahl-exam-even-reflection", "features-of-f-of-modulus", "equation", ["2.16", "2.6"], ["AHL2.16.f-of-modulus", "SL2.6.vertex"], "Use the graph of f to describe y = f(|x|)", ({ rng }) => {
    const { p, q } = until(() => { const p = rng.int(-6, 5), q = p + 2 * rng.int(1, 6); return p + q > 0 && { p, q }; });
    const S = p + q, C = p * q, h = S / 2, least = h * h - S * h + C, zeros = p > 0 ? 4 : p === 0 ? 3 : 2, f = poly([1, -S, C]);
    return { params: { S, C }, stem: `The function $f$ is given by $f(x) = ${f}$, for $x \\in \\mathbb{R}$. Consider the graph of $y = f(|x|)$.`, parts: [
      P("Find the number of points where the graph of $y = f(|x|)$ meets the $x$-axis.", 2, ans.int(zeros), `$f(x) = ${p === 0 ? "x" : factor(p)}${factor(q)}$, so $f(|x|) = 0$ when $|x| = ${p}$ or $|x| = ${q}$.`,
        p > 0 ? `Each value is positive, so each gives two values of $x$: there are $4$ points.` : p === 0 ? `$|x| = 0$ gives one value of $x$ and $|x| = ${q}$ gives two: there are $3$ points.` : `$|x| = ${p}$ is impossible and $|x| = ${q}$ gives two values of $x$: there are $2$ points.`),
      P("Find the least value of $f(|x|)$.", 2, ans.int(least), `For $x \\ge 0$ the graph is the graph of $f$, and for $x < 0$ it is the reflection of that part in the $y$-axis.`, `The vertex of $f$ is at $x = ${h}$, which is positive, so it is on the graph.`, `The least value is $f(${h}) = ${least}$.`),
      P("Find the value of $k$ for which $f(|x|) = k$ has exactly three solutions.", 2, ans.int(C), "The graph is symmetrical in the $y$-axis, so solutions come in pairs, $x$ and $-x$. An odd number of solutions needs $x = 0$ to be one of them.", `$k = f(0) = ${C}$. This is above the least value, so the line $y = ${C}$ meets the graph at two more points.`),
    ] };
  });

  const D = (v) => `\\frac{\\mathrm{d}${v}}{\\mathrm{d}t}`;
  const KIND = { source: "Unstable: every trajectory moves away from it.", sink: "Stable: every trajectory moves towards it.", saddle: "A saddle point: trajectories approach along one direction and leave along another.", spiralIn: "Stable: trajectories spiral in towards it.", spiralOut: "Unstable: trajectories spiral out from it." };
  const WHY = { source: "This needs two positive real eigenvalues.", sink: "This needs two negative real eigenvalues.", saddle: "This needs real eigenvalues with opposite signs.", spiralIn: "This needs complex eigenvalues with a negative real part.", spiralOut: "This needs complex eigenvalues with a positive real part." };
  add("ai-hl", 4, "t5-ai-exam-moved-equilibrium", "locate-then-classify", "equation", ["5.17"], ["AI-AHL5.17.equilibrium-points", "AI-AHL5.17.classify-equilibrium"], "Find and classify an equilibrium point away from the origin", ({ rng }) => {
    const want = rng.pick(Object.keys(KIND));
    const r = until(() => {
      const [a, b, c, d] = [0, 0, 0, 0].map(() => rng.nonzero(-5, 5)), X = rng.nonzero(-6, 6), Y = rng.nonzero(-6, 6), e = -(a * X + b * Y), f = -(c * X + d * Y), tr = a + d, det = a * d - b * c, disc = tr * tr - 4 * det;
      if (!e || !f || !det || !tr || !disc) return 0;
      const kind = disc < 0 ? (tr < 0 ? "spiralIn" : "spiralOut") : det < 0 ? "saddle" : tr < 0 ? "sink" : "source", big = (tr + Math.sqrt(Math.max(disc, 0))) / 2;
      return kind === want && (disc < 0 ? disc % 4 && !edge(Math.sqrt(-disc) / 2) && !Number.isInteger(Math.sqrt(-disc)) : (!Number.isInteger(big) && !edge(big) && Math.abs(big) > 0.1)) && { a, b, c, d, e, f, X, Y, tr, det, disc, kind, big };
    });
    const { a, b, c, d, e, f, X, Y, tr, det, disc, kind, big } = r, real = disc > 0, im = Math.sqrt(-disc) / 2;
    const quad = `\\lambda^{2} ${tr < 0 ? "+" : "-"} ${Math.abs(tr) === 1 ? "" : Math.abs(tr)}\\lambda ${signed(det)} = 0`;
    return { params: { a, b, c, d, e, f, real: +real }, stem: `A system of differential equations is given by $${D("x")} = ${lin([a, b])} ${signed(e)}$ and $${D("y")} = ${lin([c, d])} ${signed(f)}$. It has one equilibrium point.`, parts: [
      P("Find the $x$-coordinate of the equilibrium point.", 2, ans.int(X), `At an equilibrium point both rates are zero: $${lin([a, b])} = ${num(-e)}$ and $${lin([c, d])} = ${num(-f)}$.`, `Solve the two equations together on the GDC: $x = ${X}$`),
      P("Find the $y$-coordinate of the equilibrium point.", 1, ans.int(Y), `The same solution gives $y = ${Y}$.`),
      real ? P("The constants move the equilibrium point but do not change the eigenvalues of the matrix of coefficients. Find the greater eigenvalue.", 2, ans.sf(big), `The eigenvalues satisfy $${quad}$.`, `They are $${sf(big)}$ and $${sf(tr - big)}$, so the greater one is $${sf(big)}$.`)
        : P("The constants move the equilibrium point but do not change the eigenvalues of the matrix of coefficients. The eigenvalues are complex, $p \\pm q\\mathrm{i}$ with $q > 0$. Find the value of $q$.", 2, ans.sf(im), `The eigenvalues satisfy $${quad}$.`, `They are $${num(tr / 2)} \\pm ${sf(im)}\\mathrm{i}$, so $q = ${sf(im)}$.`),
      P("Which statement describes the equilibrium point?", 1, ans.pick(O(KIND[kind], kind), Object.keys(KIND).filter((x) => x !== kind).map((x) => O(KIND[x], x, WHY[x]))),
        real ? (kind === "saddle" ? "The eigenvalues are real with opposite signs, so it is a saddle point." : `Both eigenvalues are real and ${kind === "sink" ? "negative, so trajectories move towards the point." : "positive, so trajectories move away from the point."}`) : `The eigenvalues are complex, so trajectories spiral. The real part is ${tr < 0 ? "negative, so they move in." : "positive, so they move out."}`),
    ] };
  });

  add("ai-hl", 4, "t5-ai-exam-competing-species", "coexistence-and-direction", "words", ["5.17"], ["AI-AHL5.17.equilibrium-points", "AI-AHL5.17.gradient-direction"], "Find where two competing species can both live", ({ rng }) => {
    const [place, u, v] = rng.pick([["In a lake", "perch", "roach"], ["In a forest", "red deer", "roe deer"], ["On an island", "brown rats", "black rats"], ["In a meadow", "hares", "rabbits"], ["On a reef", "blue crabs", "green crabs"]]);
    const r = until(() => {
      const [b, c, e, f] = [0, 0, 0, 0].map(() => rng.int(1, 9) / 100), X = rng.int(2, 15), Y = rng.int(2, 15), a = tidy(b * X + c * Y), d = tidy(e * X + f * Y), x1 = tidy(X + rng.nonzero(-45, 45) / 10), y1 = tidy(Y + rng.nonzero(-45, 45) / 10);
      if (Math.abs(b * f - c * e) < 1e-9 || Number.isInteger(x1) || Number.isInteger(y1) || a === 1 || d === 1 || x1 < 1 || y1 < 1) return 0;
      const dx = tidy(x1 * (a - b * x1 - c * y1)), dy = tidy(y1 * (d - e * x1 - f * y1));
      return Math.abs(dx) > 0.02 && Math.abs(dy) > 0.02 && !edge(dx) && { a, b, c, d, e, f, X, Y, x1, y1, dx, dy };
    });
    const { a, b, c, d, e, f, X, Y, x1, y1, dx, dy } = r, T = (p, q) => `The number of ${u} ${p ? "increases" : "decreases"} and the number of ${v} ${q ? "increases" : "decreases"}.`;
    return { params: { a, b, c, d, e, f, x1, y1 }, stem: `${place}, $x$ hundred ${u} and $y$ hundred ${v} compete for food. After $t$ years a model is $${D("x")} = x(${num(a)} - ${num(b)}x - ${num(c)}y)$ and $${D("y")} = y(${num(d)} - ${num(e)}x - ${num(f)}y)$. There is one equilibrium point at which both species are present.`, parts: [
      P("Find the value of $x$ at this equilibrium point.", 2, ans.int(X), `Neither $x$ nor $y$ is zero, so both brackets are zero: $${num(b)}x + ${num(c)}y = ${num(a)}$ and $${num(e)}x + ${num(f)}y = ${num(d)}$.`, `Solve the two equations together on the GDC: $x = ${X}$`),
      P("Find the value of $y$ at this equilibrium point.", 1, ans.int(Y), `The same solution gives $y = ${Y}$.`),
      P(`Find $${D("x")}$ when $x = ${num(x1)}$ and $y = ${num(y1)}$.`, 1, ans.sf(dx), `$${num(x1)}(${num(a)} - ${num(b)} \\times ${num(x1)} - ${num(c)} \\times ${num(y1)}) = ${sf(dx)}$`),
      P("What happens to the two populations at that moment?", 2, ans.pick(O(T(dx > 0, dy > 0), `${+(dx > 0)}${+(dy > 0)}`), [[1, 1], [1, 0], [0, 1], [0, 0]].filter(([p, q]) => p !== +(dx > 0) || q !== +(dy > 0)).map(([p, q]) => O(T(p, q), `${p}${q}`, "Find the sign of each rate of change at this point."))), `$${D("x")} = ${sf(dx)}$ is ${dx > 0 ? "positive" : "negative"}.`, `$${D("y")} = ${num(y1)}(${num(d)} - ${num(e)} \\times ${num(x1)} - ${num(f)} \\times ${num(y1)}) = ${sf(dy)}$ is ${dy > 0 ? "positive" : "negative"}.`),
    ] };
  });
})(typeof window !== "undefined" ? window : globalThis);
