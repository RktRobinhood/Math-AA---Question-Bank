/* More kinds of question for AI HL composite and inverse functions, further models, and logarithmic scales (2.7, 2.9, 2.10).
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-d-5.mjs, same ids. */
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
  const LG = "\\log_{10} ";

  // ======== 2.7 composite and inverse functions ========
  add("fn-vary-ai-meaning-of-composite", "meaning-and-value", "words", 1, N, "2.7", "composite-context composite-value", "Say what a composite function means", ({ rng }) => {
    const s = rng.pick([
      { f: "V", F: "volume of paint in litres", g: "C", G: "cost in euros", x: "area of wall in square metres", a: [1, 2, 3, 4], ax: 10, c: [4, 12], d: [5, 30], xs: [20, 60], X: "a wall of", u: "square metres", R: "The cost in euros of the paint for", W1: "The volume in litres of paint for", W2: "The area in square metres of wall that can be painted for", W3: "The cost in euros of", U3: "litres of paint" },
      { f: "V", F: "volume of fuel in litres", g: "C", G: "cost in euros", x: "distance in kilometres", a: [6, 7, 8, 9], ax: 100, c: [2, 4], d: [1, 9], xs: [100, 600], X: "a journey of", u: "kilometres", R: "The cost in euros of the fuel for", W1: "The volume in litres of fuel for", W2: "The distance in kilometres that can be driven for", W3: "The cost in euros of", U3: "litres of fuel" },
    ]), a = rng.pick(s.a), c = rng.int(...s.c), d = rng.int(...s.d), step = s.ax, x = step * rng.int(s.xs[0] / step, s.xs[1] / step), v = (a * x) / s.ax;
    return { params: { a: a / s.ax, c, d, x }, stem: `The function $${s.f}(x) = ${num(a / s.ax)}x$ gives the ${s.F} for ${s.X} $x$ ${s.u}. The function $${s.g}(v) = ${c}v + ${d}$ gives the ${s.G} of buying $v$ litres.`, parts: [
      P(`What does $${s.g}(${s.f}(${x}))$ mean?`, 1, ans.choice(rng, O("cost", `${s.R} ${s.X} $${x}$ ${s.u}`), [O("inner", `${s.W1} ${s.X} $${x}$ ${s.u}`, "This is only the value of the inner function."), O("swap", `${s.W2} $${x}$ euros`, "The input of the inner function is not an amount of money."), O("skip", `${s.W3} $${x}$ ${s.U3}`, "This uses the outer function alone.")]), "Work from the inside. The inner function changes the input to a volume. The outer function changes the volume to a cost."),
      P(`Find $${s.g}(${s.f}(${x}))$.`, 1, ans.int(c * v + d), `$${s.f}(${x}) = ${v}$, and $${s.g}(${v}) = ${c} \\times ${v} + ${d} = ${c * v + d}$.`),
    ] };
  });
  add("fn-vary-ai-inverse-table", "inverse-values-from-a-table", "table", 1, N, "2.7", "find-inverse composite-value", "Find values of an inverse function from a table", ({ rng }) => {
    const { perm, inv, u, w } = until(() => { const perm = rng.shuffle([1, 2, 3, 4, 5, 6]), inv = (y) => perm.indexOf(y) + 1, u = rng.int(1, 6), w = rng.int(1, 6); return u !== w && inv(u) !== perm[u - 1] && inv(w) !== w && inv(inv(w)) !== w && { perm, inv, u, w }; });
    return { params: { perm, u, w }, stem: "The table gives all the values of a one-to-one function $f$.", table: { head: ["$x$", ...perm.map((_, i) => M(i + 1))], rows: [["$f(x)$", ...perm.map(M)]] }, parts: [
      P(`Find $f^{-1}(${u})$.`, 1, ans.int(inv(u), { misconceptions: [{ value: perm[u - 1], text: "Look for the number in the row of outputs. The inverse goes from an output back to an input." }] }), `$f(${inv(u)}) = ${u}$, so $f^{-1}(${u}) = ${inv(u)}$.`),
      P(`Find $f^{-1}\\left(f^{-1}(${w})\\right)$.`, 1, ans.int(inv(inv(w))), `$f^{-1}(${w}) = ${inv(w)}$ and $f^{-1}(${inv(w)}) = ${inv(inv(w))}$.`),
    ] };
  });
  add("fn-vary-ai-domain-of-inverse", "ends-of-the-domain", "words", 1, N, "2.7", "inverse-domain-range", "Find the domain of an inverse function", ({ rng }) => {
    const s = rng.pick([["The height of a candle in centimetres after $t$ hours", "h", -1], ["The volume of water in a tank in litres after $t$ minutes", "V", -1], ["The depth of water in a pool in centimetres after $t$ hours", "d", 1], ["The mass of a bag in kilograms after $t$ minutes of filling", "m", 1]]), k = rng.int(2, 9), T = rng.int(3, 9), c = s[2] > 0 ? rng.int(1, 20) : k * T + rng.int(1, 25), e = c + s[2] * k * T, lo = Math.min(c, e), hi = Math.max(c, e);
    return { params: { c, k: s[2] * k, T }, stem: `${s[0]} is $${s[1]}(t) = ${s[2] > 0 ? `${c} + ${k}t` : `${c} - ${k}t`}$ for $0 \\le t \\le ${T}$. The domain of the inverse function $${s[1]}^{-1}$ is $a \\le x \\le b$.`, parts: [
      P("Find the value of $a$.", 1, ans.int(lo, { misconceptions: [{ value: 0, text: "This is the domain of the first function. The domain of the inverse is the range of the first function." }] }), `The domain of the inverse is the range of $${s[1]}$. At the two ends, $${s[1]}(0) = ${c}$ and $${s[1]}(${T}) = ${e}$.`, `The smaller value is $${lo}$.`),
      P("Find the value of $b$.", 1, ans.int(hi), `The greater value is $${hi}$.`),
    ] };
  });
  add("fn-vary-ai-undo-steps", "choose-the-inverse-formula", "equation", 1, N, "2.7", "find-inverse", "Choose the formula of an inverse function", ({ rng }) => {
    const { a, b, t } = until(() => { const a = rng.int(2, 9), b = rng.nonzero(-9, 9), t = rng.int(0, 1); return Math.abs(b) !== a && Math.abs(b) > 1 && { a, b, t }; }), B = Math.abs(b), p = b > 0 ? "+" : "-", m = b > 0 ? "-" : "+", q = (n, d) => `\\dfrac{${n}}{${d}}`;
    const F = t ? { ok: `${a}(x ${m} ${B})`, one: `${a}x ${m} ${B}`, sign: `${a}(x ${p} ${B})`, rec: q(a, `x ${p} ${B}`) } : { ok: q(`x ${m} ${B}`, a), one: `${q("x", a)} ${m} ${B}`, sign: q(`x ${p} ${B}`, a), rec: q(1, `${a}x ${p} ${B}`) };
    return { params: { a, b, t }, stem: `Let $f(x) = ${t ? `${q("x", a)} ${p} ${B}` : `${a}x ${p} ${B}`}$.`, parts: [P("Which expression is $f^{-1}(x)$?", 1, ans.choice(rng, O("ok", M(F.ok)), [O("one", M(F.one), "Undo the last step first."), O("sign", M(F.sign), "Undo an addition with a subtraction, and a subtraction with an addition."), O("rec", M(F.rec), "The inverse function is not the reciprocal.")]), `The function ${t ? "divides" : "multiplies"} by $${a}$, then ${b > 0 ? "adds" : "subtracts"} $${B}$.`, `The inverse ${b > 0 ? "subtracts" : "adds"} $${B}$ first, then ${t ? "multiplies" : "divides"} by $${a}$.`)] };
  });
  add("fn-vary-ai-composite-formula", "constants-of-a-composite", "equation", 2, N, "2.7", "composite-equation composite-value", "Find the formula of a composite function, then use it", ({ rng }) => {
    const { a, b, c, d, x } = until(() => { const a = rng.nonzero(-6, 6), b = rng.nonzero(-9, 9), c = rng.nonzero(-6, 6), d = rng.nonzero(-9, 9), x = rng.nonzero(-6, 8); return Math.abs(a) > 1 && Math.abs(c) > 1 && a !== c && c * b + d && { a, b, c, d, x }; }), k = c * b + d;
    return { params: { a, b, c, d, K: a * c * x + k }, stem: `Let $f(x) = ${lin(a, b)}$ and $g(x) = ${lin(c, d)}$. The composite function can be written as $(g \\circ f)(x) = mx + k$.`, parts: [
      P("Find the value of $m$.", 1, ans.int(a * c), `$g(f(x)) = ${num(c)}(${lin(a, b)}) ${signed(d)}$`, `$m = ${paren(c)} \\times ${paren(a)} = ${num(a * c)}$`),
      P("Find the value of $k$.", 1, ans.int(k, { misconceptions: [{ value: a * d + b, text: "This is the constant of the composite in the other order. The function f acts first." }].filter((z) => z.value !== k) }), `$k = ${paren(c)} \\times ${paren(b)} ${signed(d)} = ${num(k)}$`),
      P(`Solve $(g \\circ f)(x) = ${num(a * c * x + k)}$.`, 2, ans.int(x), `$${lin(a * c, k)} = ${num(a * c * x + k)}$`, `$x = ${num(x)}$`),
    ] };
  });
  add("fn-vary-ai-inverse-of-root", "value-of-an-inverse-root-model", "equation", 2, N, "2.7", "find-inverse inverse-domain-range", "Use the inverse of a square root function", ({ rng }) => {
    const { a, h, c, s, x } = until(() => { const a = rng.int(1, 4), h = rng.int(1, 6), c = rng.int(1, 9), s = rng.int(2, 7), x = (s * s) / a + h; return Number.isInteger(x) && { a, h, c, s, x }; });
    return { params: { a, h, c, y: c + s }, stem: `Let $f(x) = ${c} + \\sqrt{${lin(a, -a * h)}}$ for $x \\ge ${h}$.`, parts: [
      P(`Find $f^{-1}(${c + s})$.`, 3, ans.int(x), `$${c} + \\sqrt{${lin(a, -a * h)}} = ${c + s}$, so $\\sqrt{${lin(a, -a * h)}} = ${s}$.`, `$${lin(a, -a * h)} = ${s * s}$`, `$x = ${x}$`),
      P("The domain of $f^{-1}$ is $x \\ge k$. Find the value of $k$.", 1, ans.int(c), `The domain of $f^{-1}$ is the range of $f$. The square root is never negative, so the least value of $f$ is $${c}$.`),
    ] };
  });
  add("fn-vary-ai-read-from-graph", "composite-and-inverse-from-a-graph", "graph", 2, N, "2.7", "composite-value find-inverse", "Read composite and inverse values from a graph", ({ rng }) => {
    const { pts, f, inv, a, v, w } = until(() => { // an increasing or a decreasing chain of straight pieces through whole-number points
      const up = rng.bool(), xs = [-4, -2, 0, 2, 4], ys = rng.sample([-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6], 5).sort((x, y) => (up ? x - y : y - x)), f = (x) => { const i = Math.min(3, Math.floor((x + 4) / 2)); return ys[i] + ((x - xs[i]) / 2) * (ys[i + 1] - ys[i]); };
      const W = [-4, -3, -2, -1, 0, 1, 2, 3, 4], inv = (y) => W.find((x) => f(x) === y), ok = W.filter((x) => Number.isInteger(f(x)) && Math.abs(f(x)) <= 4 && Number.isInteger(f(f(x))) && f(x) !== x); if (ok.length < 2) return 0;
      const a = rng.pick(ok), vs = W.filter((x) => Number.isInteger(f(x)) && f(x) !== x && x !== a).map(f); if (!vs.length) return 0; const v = rng.pick(vs);
      const ws = W.filter((x) => inv(x) !== undefined && inv(inv(x)) !== undefined && x !== v && inv(x) !== x); if (!ws.length) return 0; return { pts: xs.map((x, i) => [x, ys[i]]), f, inv, a, v, w: rng.pick(ws) };
    });
    return { params: { a, v, w }, graph: { x: [-5, 5], y: [-7, 7], xStep: 1, yStep: 1, functions: [{ fn: { type: "pwl", points: pts }, label: "f" }], points: pts.map(([x, y]) => ({ x, y })), alt: "A graph made of four straight pieces that join at marked points" }, stem: "The graph of $f$ is made of straight pieces between the points shown. The domain of $f$ is $-4 \\le x \\le 4$.", parts: [
      P(`Find $(f \\circ f)(${num(a)})$.`, 2, ans.int(f(f(a))), `$f(${num(a)}) = ${num(f(a))}$`, `$f(${num(f(a))}) = ${num(f(f(a)))}$`),
      P(`Find $f^{-1}(${num(v)})$.`, 1, ans.int(inv(v)), `The graph has height $${num(v)}$ when $x = ${num(inv(v))}$.`),
      P(`Find $f^{-1}\\left(f^{-1}(${num(w)})\\right)$.`, 1, ans.int(inv(inv(w))), `$f^{-1}(${num(w)}) = ${num(inv(w))}$ and $f^{-1}(${num(inv(w))}) = ${num(inv(inv(w)))}$.`),
    ] };
  });
  add("fn-vary-ai-twice-the-same-step", "rule-from-two-applications", "words", 3, N, "2.7", "composite-equation find-inverse", "Find a linear rule from the result of using it twice", ({ rng }) => {
    const { a, b, K } = until(() => { const a = rng.int(2, 6), b = rng.nonzero(-9, 9); return { a, b, K: b * (a + 1) }; }), n = rng.int(1, 9), y = a * n + b;
    return { params: { A: a * a, K, y }, stem: `A code changes a number $x$ to the number $f(x) = ax + b$, where $a > 0$. When the code is used twice, the result is $(f \\circ f)(x) = ${lin(a * a, K)}$.`, parts: [
      P("Find the value of $a$.", 2, ans.int(a), "$f(f(x)) = a(ax + b) + b = a^{2}x + ab + b$", `$a^{2} = ${a * a}$ and $a > 0$, so $a = ${a}$.`),
      P("Find the value of $b$.", 2, ans.int(b), `$${a}b + b = ${num(K)}$, so $${a + 1}b = ${num(K)}$.`, `$b = ${num(b)}$`),
      P(`Find $f^{-1}(${num(y)})$.`, 2, ans.int(n), `$${lin(a, b)} = ${num(y)}$`, `$x = ${n}$`),
    ] };
  });
  add("fn-vary-ai-order-of-undoing", "inverse-of-a-composite-order-error", "equation", 3, N, "2.7", "find-inverse composite-equation", "Undo two functions in the correct order", ({ rng }) => {
    const { a, b, u, w } = until(() => { const a = rng.int(2, 5), b = rng.nonzero(-9, 9), u = rng.int(2, 5), y = a * u ** 3 + b, w = Math.cbrt(y); return Math.abs(b) > 1 && { a, b, u, w }; }), y = a * u ** 3 + b, r = rng.int(2, 4), y2 = r ** 3, bad = (r - b) / a;
    return { params: { a, b, y, y2 }, stem: `Let $f(x) = ${lin(a, b)}$ and $g(x) = x^{3}$, and let $h(x) = f(g(x))$. A student writes $h^{-1}(x) = f^{-1}\\left(g^{-1}(x)\\right)$.`, parts: [
      P("What is the correct expression for $h^{-1}(x)$?", 1, ans.choice(rng, O("gf", "$g^{-1}\\left(f^{-1}(x)\\right)$"), [O("fg", "$f^{-1}\\left(g^{-1}(x)\\right)$", "Test this expression with one value of the function."), O("go", "$g\\left(f^{-1}(x)\\right)$", "Both functions must be undone."), O("rec", "$\\dfrac{1}{f(g(x))}$", "The inverse function is not the reciprocal.")]), "The function $f$ acts last, so it is undone first."),
      P(`Find $h^{-1}(${num(y)})$.`, 3, ans.int(u), `$f^{-1}(${num(y)}) = \\dfrac{${num(y)} ${signed(-b)}}{${a}} = ${u ** 3}$`, `$g^{-1}(${u ** 3}) = ${u}$`),
      P(`Find the value that the student's expression gives when $x = ${y2}$.`, 2, ans.frac(r - b, a), `$g^{-1}(${y2}) = ${r}$`, `$f^{-1}(${r}) = \\dfrac{${r} ${signed(-b)}}{${a}} = ${frac(r - b, a)}$`),
    ] };
  });
  add("fn-vary-ai-chirps-through-the-day", "composite-of-a-wave-and-a-line", "words", 4, C, "2.7", "composite-context composite-equation", "Join a daily temperature model to a second model", ({ rng }) => {
    const s = rng.pick([["The number of times a cricket makes a sound each minute", "sounds", [5, 8], [-60, -20]], ["The number of ice creams that a shop sells each hour", "ice creams", [2, 6], [-30, -5]], ["The power in kilowatts that a cooling system uses", "kilowatts", [1, 4], [-12, 5]]]);
    const { m, A, k, c, h, v, t, y } = until(() => { const m = rng.int(17, 25), A = rng.int(3, 8), k = rng.int(...s[2]), c = rng.int(...s[3]), h = rng.int(1, 11), N1 = (t) => k * (m + A * Math.sin((Math.PI * t) / 12)) + c, v = N1(h), y = Math.round(k * (m + A * rng.pick([0.3, 0.4, 0.55, 0.7, 0.8])) + c), z = (y - c - k * m) / (k * A), t = (12 / Math.PI) * Math.asin(z); return h !== 6 && k * (m - A) + c > 5 && !edge(v) && z > 0.1 && z < 0.95 && !edge(t) && { m, A, k, c, h, v, t, y }; });
    return { params: { m, A, k, c, h, y }, stem: `The temperature outside, $t$ hours after sunrise, is $T(t) = ${m} + ${A}\\sin\\left(\\dfrac{\\pi t}{12}\\right)$ in degrees Celsius, for $0 \\le t \\le 12$. ${s[0]} is $N(T) = ${lin(k, c, "T")}$, where $T$ is the temperature.`, parts: [
      P(`Find $N(T(${h}))$.`, 2, ans.sf(v), `$T(${h}) = ${m} + ${A}\\sin\\left(\\dfrac{${h === 1 ? "" : h}\\pi}{12}\\right) = ${sf(m + A * Math.sin((Math.PI * h) / 12), 5)}$, with the calculator in radians.`, `$N = ${sf(v)}$`),
      P("Find the greatest value of $N(T(t))$.", 2, ans.int(k * (m + A) + c), `$k > 0$, so $N$ is greatest when $T$ is greatest: $T = ${m} + ${A} = ${m + A}$`.replace("$k > 0$, so", "$N$ increases with $T$, so"), `$N = ${k} \\times ${m + A} ${signed(c)} = ${k * (m + A) + c}$`.replace(/= 1 \\times (\d+)/, "= $1")),
      P(`Find the first time when $N(T(t)) = ${y}$.`, 3, ans.sf(t), `$${lin(k, c, "T")} = ${y}$, so $T = ${sf((y - c) / k, 5)}$.`, `$\\sin\\left(\\dfrac{\\pi t}{12}\\right) = ${sf((y - c - k * m) / (k * A), 4)}$`, `$t = ${sf(t)}$`),
    ] };
  });

  // ======== 2.9 further models ========
  add("fn-vary-ai-whole-half-lives", "mass-and-number-of-half-lives", "words", 1, N, "2.9", "half-life", "Count half-lives", ({ rng }) => {
    const h = rng.pick([3, 4, 5, 6, 8, 12, 15, 20]), n = rng.int(2, 4), m = rng.int(1, 9), M0 = m * 2 ** 5, k = until(() => { const k = rng.int(1, 5); return k !== n && k; }), s = rng.pick([["A radioactive sample has a mass of", "milligrams", "days", "mass"], ["The amount of a medicine in the blood is", "milligrams", "hours", "amount"], ["The amount of a chemical in a lake is", "kilograms", "years", "amount"]]);
    return { params: { h, n, M0, e: M0 / 2 ** k }, stem: `${s[0]} $${M0}$ ${s[1]} at the start. It decreases with a half-life of $${h}$ ${s[2]}.`, parts: [
      P(`Find the ${s[3]} after $${h * n}$ ${s[2]}.`, 1, ans.int(M0 / 2 ** n), `$${h * n} \\div ${h} = ${n}$ half-lives, so divide by $2^{${n}} = ${2 ** n}$: $${M0 / 2 ** n}$`),
      P(`Find the time in ${s[2]} until the ${s[3]} is $${M0 / 2 ** k}$ ${s[1]}.`, 1, ans.int(h * k), `$${M0} \\div ${M0 / 2 ** k} = ${2 ** k}${k === 1 ? "" : ` = 2^{${k}}`}$, so the time is $${k}$ ${k === 1 ? "half-life" : "half-lives"}: $${h * k}$`),
    ] };
  });
  add("fn-vary-ai-build-logistic", "constants-of-a-logistic-model", "words", 1, N, "2.9", "logistic-model carrying-capacity", "Find the constants of a logistic model from its start and its limit", ({ rng }) => {
    const C0 = rng.int(3, 49), p0 = rng.int(2, 40), L = p0 * (1 + C0), s = rng.pick([["The number of fish in a lake", "months"], ["The number of students who know a story", "hours"], ["The number of people with a new phone in a town", "weeks"], ["The number of rabbits on an island", "years"]]);
    return { params: { L, p0 }, stem: `${s[0]} is $${p0}$ at the start. In the long term, it approaches $${num(L)}$. After $t$ ${s[1]} it is modelled by $N(t) = \\dfrac{L}{1 + C${EX}^{-kt}}$, where $L$, $C$ and $k$ are positive constants.`, parts: [
      P("Write down the value of $L$.", 1, ans.int(L), "The exponential term approaches zero, so $N$ approaches $L$."),
      P("Find the value of $C$.", 1, ans.int(C0, { misconceptions: [{ value: C0 + 1, text: "At the start the denominator is one more than $C$." }] }), `At $t = 0$, $${EX}^{0} = 1$, so $\\dfrac{${num(L)}}{1 + C} = ${p0}$.`, `$1 + C = ${C0 + 1}$, so $C = ${C0}$.`),
    ] };
  });
  add("fn-vary-ai-which-piece", "choose-the-rule-then-use-it", "equation", 1, N, "2.9", "piecewise-model", "Choose the correct part of a piecewise model", ({ rng }) => {
    const a = rng.int(5, 15), r1 = rng.int(4, 9), r2 = rng.int(2, r1 - 1), x = rng.pick([a + rng.int(2, 12), rng.int(2, a - 1)]), base = a * r1, one = x <= a, v = one ? r1 * x : base + r2 * (x - a), s = rng.pick([["The cost in euros to hire a boat for $x$ hours", ""], ["The price in euros of $x$ metres of cloth", ""], ["The cost in euros to send a parcel of $x$ kilograms", ""]]), t1 = `${r1}x`, t2 = `${base} + ${r2 === 1 ? "" : r2}(x - ${a})`;
    return { params: { a, r1, r2, x }, stem: `${s[0]} is $C(x) = \\begin{cases} ${t1}, & 0 < x \\le ${a} \\\\ ${t2}, & x > ${a} \\end{cases}$.`, parts: [
      P(`Which expression gives $C(${x})$?`, 1, ans.choice(rng, O(one ? "one" : "two", M(one ? `${r1} \\times ${x}` : `${base} + ${r2 === 1 ? "" : r2}(${x} - ${a})`)), [O(one ? "two" : "one", M(one ? `${base} + ${r2 === 1 ? "" : r2}(${x} - ${a})` : `${r1} \\times ${x}`), "Look at the condition beside each rule."), O("both", M(`${r1} \\times ${x} + ${base} + ${r2 === 1 ? "" : r2}(${x} - ${a})`), "Use one rule only. The rules are not added."), O("no", M(`${base} + ${r2} \\times ${x}`), "Only the part above the boundary uses the lower rate.")]), `$${x} ${one ? "\\le" : ">"} ${a}$, so use the ${one ? "first" : "second"} rule.`),
      P(`Find $C(${x})$.`, 1, ans.int(v), one ? `$${r1} \\times ${x} = ${v}$` : `$${base} + ${r2} \\times ${x - a} = ${v}$`),
    ] };
  });
  add("fn-vary-ai-shifted-wave", "greatest-value-and-first-time", "words", 1, N, "2.9", "sinusoidal-phase", "Read the greatest value of a shifted wave", ({ rng }) => {
    const [s, Q, A, d] = rng.pick([() => { const A = rng.int(1, 4); return [["The depth of water at a harbour in metres", "hours"], 3, A, A + rng.int(2, 8)]; }, () => { const A = rng.int(2, 9); return [["The height of a toy on a spring in centimetres", "seconds"], rng.pick([1, 2]), A, A + rng.int(5, 30)]; }, () => { const A = rng.int(2, 9); return [["The brightness of a lamp in a display, in units,", "seconds"], rng.pick([1, 2, 3, 6]), A, A + rng.int(2, 20)]; }])(), c = rng.int(1, 5), b = piFrac(1, 2 * Q);
    return { params: { A, Q, c, d }, stem: `${s[0]} after $t$ ${s[1]} is $y = ${A === 1 ? "" : A}\\sin\\left(${b}(t - ${c})\\right) + ${d}$ for $t \\ge ${c}$.`, parts: [
      P("Write down the greatest value of $y$.", 1, ans.int(A + d), `The sine is at most $1$: $${A} + ${d} = ${A + d}$`),
      P(`Find the first time after $t = ${c}$ when $y$ has its greatest value.`, 1, ans.int(c + Q), `The sine is $1$ when $${b}(t - ${c}) = \\dfrac{\\pi}{2}$, so $t - ${c} = ${Q}$ and $t = ${c + Q}$.`),
    ] };
  });
  add("fn-vary-ai-fit-log-model", "constants-of-a-log-model", "table", 2, C, "2.9", "log-model", "Find the constants of a natural logarithmic model", ({ rng }) => {
    const { s, a, b, x2, y2, x3, v } = until(() => { const [s, a, b0, x2] = rng.pick([() => [["The height of a tree in metres", "years after it was planted"], rng.int(5, 20) / 10, rng.int(8, 25) / 10, rng.int(4, 9)], () => [["The time that a person needs to choose the correct button, in hundredths of a second,", "buttons on a panel"], rng.int(18, 30), rng.int(80, 160) / 10, rng.int(3, 6)], () => [["The number of thousands of visitors to a website each day", "weeks after it opened"], rng.int(20, 95) / 10, rng.int(8, 40) / 10, rng.int(4, 12)]])(), y2 = Number((a + b0 * Math.log(x2)).toFixed(1)), b = (y2 - a) / Math.log(x2), x3 = x2 + rng.int(2, x2), v = a + b * Math.log(x3); return !edge(b) && !edge(v) && { s, a, b, x2, y2, x3, v }; });
    return { params: { a, x2, y2, x3 }, stem: `${s[0]} is modelled by $y = a + b\\ln x$, where $x$ is the number of ${s[1]}. Two values are shown in the table.`, table: { head: ["$x$", "$y$"], rows: [["$1$", M(num(a))], [M(x2), M(num(y2))]] }, parts: [
      P("Write down the value of $a$.", 1, ans.dec(a), `$\\ln 1 = 0$, so $a = ${num(a)}$.`),
      P("Find the value of $b$.", 2, ans.sf(b), `$${num(a)} + b\\ln ${x2} = ${num(y2)}$`, `$b = \\dfrac{${num(y2)} - ${num(a)}}{\\ln ${x2}} = ${sf(b)}$`),
      P(`Use the model to find $y$ when $x = ${x3}$.`, 1, ans.sf(v), `$${num(a)} + ${sf(b, 5)}\\ln ${x3} = ${sf(v)}$`),
    ] };
  });
  add("fn-vary-ai-other-multiple", "time-for-another-multiple", "words", 2, C, "2.9", "half-life", "Use a doubling time to find the time for another multiple", ({ rng }) => {
    const { D, m, k, t } = until(() => { const D = rng.int(3, 40), m = rng.pick([3, 5, 6, 7, 10, 12, 20, 25]), k = Math.log(2) / D, t = Math.log(m) / k; return !edge(k) && !edge(t) && { D, m, k, t }; }), s = rng.pick([["The number of bacteria in a dish", "hours"], ["The number of users of an application", "weeks"], ["The value of a rare coin", "years"], ["The area of water that a plant covers", "days"]]);
    return { params: { D, m }, stem: `${s[0]} is modelled by $y = A${EX}^{kt}$, where $t$ is in ${s[1]}. It doubles every $${D}$ ${s[1]}.`, parts: [
      P("Find the value of $k$.", 2, ans.sf(k), `$${EX}^{${D}k} = 2$`, `$k = \\dfrac{\\ln 2}{${D}} = ${sf(k)}$`),
      P(`Find the time in ${s[1]} for it to become $${m}$ times as large.`, 2, ans.sf(t), `$${EX}^{kt} = ${m}$, so $t = \\dfrac{\\ln ${m}}{k}$.`, `$t = \\dfrac{\\ln ${m}}{${sf(k, 5)}} = ${sf(t)}$`),
    ] };
  });
  add("fn-vary-ai-wave-from-graph", "constants-of-a-wave-from-its-graph", "graph", 2, N, "2.9", "sinusoidal-phase", "Find the constants of a sinusoidal model from its graph", ({ rng }) => {
    const T = rng.pick([4, 6, 8, 12]), A = rng.int(1, 5), d = A + rng.int(1, 5), c = rng.int(1, T / 4 + 1), x1 = Math.min(16, c + T + 2), hx = c + T / 4, lx = c + (3 * T) / 4;
    return { params: {}, graph: { x: [0, Math.max(x1, 8)], y: [0, d + A + 2], xStep: T === 6 || T === 4 || T === 12 || T === 8 ? 1 : 2, yStep: 1, functions: [{ fn: { type: "trig", name: "sin", a: A, b: (2 * Math.PI) / T, c, d }, label: "f" }], points: [{ x: hx, y: d + A }, { x: lx, y: d - A }], alt: "A wave with one highest point and one lowest point marked" }, stem: `The graph shows $f(t) = a\\sin(b(t - c)) + d$, where $a > 0$ and $b > 0$. The marked points are the first highest point, $(${num(hx)},\\, ${d + A})$, and the next lowest point, $(${num(lx)},\\, ${d - A})$.`, parts: [
      P("Find the value of $a$.", 1, ans.int(A), `Half the distance from the lowest value to the highest value: $\\dfrac{${d + A} - ${d - A}}{2} = ${A}$`),
      P("Find the value of $b$.", 2, ans.exact((2 * Math.PI) / T, piFrac(2, T)), `Half a period is $${num(lx)} - ${num(hx)} = ${T / 2}$, so the period is $${T}$.`, `$b = \\dfrac{2\\pi}{${T}} = ${piFrac(2, T)}$`.replace(`\\dfrac{2\\pi}{${T}} = \\dfrac{2\\pi}{${T}}`, `\\dfrac{2\\pi}{${T}}`)),
      P("Find the smallest positive value of $c$.", 1, ans.int(c), `The wave goes up through its middle line a quarter of a period before the highest point: $${num(hx)} - ${num(T / 4)} = ${c}$`),
    ] };
  });
  add("fn-vary-ai-logistic-symmetry", "exact-times-in-a-logistic-model", "equation", 3, N, "2.9", "logistic-model carrying-capacity", "Find exact times in a logistic model", ({ rng }) => {
    const C0 = rng.int(3, 24), m = rng.int(2, 12), L = (C0 + 1) * rng.int(2, 60), v = (L * C0) / (C0 + 1), s = rng.pick([["The number of trees with a disease", "months", "trees"], ["The number of people who know some news", "hours", "people"], ["The number of birds on an island", "years", "birds"]]);
    return { params: { L, C0, m }, stem: `${s[0]} after $t$ ${s[1]} is $N(t) = \\dfrac{${num(L)}}{1 + ${C0}${EX}^{-\\frac{t}{${m}}}}$.`, parts: [
      P(`Find the number of ${s[2]} at the start.`, 1, ans.int(L / (C0 + 1)), `$\\dfrac{${num(L)}}{1 + ${C0}} = ${num(L / (C0 + 1))}$`),
      P(`Find the exact time in ${s[1]} when the number is half of its limit in the long term.`, 3, ans.exact(m * Math.log(C0), `${m}\\ln ${C0}`), `The limit is $${num(L)}$. The number is half of this when $${C0}${EX}^{-\\frac{t}{${m}}} = 1$.`, `$${EX}^{\\frac{t}{${m}}} = ${C0}$`, `$t = ${m}\\ln ${C0}$`),
      P(`Find the number of ${s[2]} when $t = ${2 * m}\\ln ${C0}$.`, 2, ans.int(v), `$${EX}^{-\\frac{t}{${m}}} = ${EX}^{-2\\ln ${C0}} = \\dfrac{1}{${C0 * C0}}$, so the denominator is $1 + \\dfrac{1}{${C0}} = \\dfrac{${C0 + 1}}{${C0}}$.`, `$N = \\dfrac{${num(L)} \\times ${C0}}{${C0 + 1}} = ${num(v)}$`),
    ] };
  });

  // ======== 2.10 logarithmic scales and linearising ========
  add("fn-vary-ai-read-log-axis", "value-from-a-log-axis", "words", 1, C, "2.10", "log-scale", "Turn a reading on a logarithmic axis into the original value", ({ rng }) => {
    const { v, y, u, w } = until(() => { const v = rng.int(12, 58) / 10, y = 10 ** v, u = rng.int(20, 90000), w = Math.log10(u); return !Number.isInteger(v) && !edge(y) && !edge(w) && !edge(u) && { v, y, u: Number(sf(u).replace(/\\,/g, "")), w }; }), s = rng.pick(["the number of bacteria $N$ in a sample", "the population $N$ of a town", "the mass $N$ of an animal in grams", "the number of views $N$ of a video"]), W = Math.log10(u);
    return { params: { v, u }, stem: `The vertical axis of a graph shows $${LG}N$, where $N$ is ${s.replace(" $N$", "")}.`, parts: [
      P(`One point has height $${num(v)}$ on this axis. Find the value of $N$.`, 1, ans.sf(y, 3, { misconceptions: [{ value: Math.exp(v), text: "The logarithm has base ten, so use a power of ten." }] }), `$N = 10^{${num(v)}} = ${sf(y)}$`),
      P(`Find the height on this axis for $N = ${num(u)}$.`, 1, ans.sf(W), `$${LG}${num(u)} = ${sf(W)}$`),
    ] };
  });
  add("fn-vary-ai-equal-steps", "what-an-equal-step-means", "words", 1, N, "2.10", "log-scale", "What does an equal step on a logarithmic scale mean?", ({ rng }) => {
    const n = rng.int(1, 4), a = rng.int(11, 49) / 10, s = rng.pick([["The strength of an earthquake", "the size of the wave on the record", "earthquake"], ["The amount of light from a lamp", "the power of the light", "lamp"], ["The level of a chemical in water", "the concentration", "sample"], ["The size of an online group", "the number of members", "group"]]), f = 10 ** n;
    return { params: { n, a }, stem: `${s[0]} is shown on a scale $S = ${LG}x$, where $x$ is ${s[1]}. One ${s[2]} has $S = ${num(a)}$ and a second ${s[2]} has $S = ${num(r9(a + n))}$.`, parts: [
      P("Which statement is true?", 1, ans.choice(rng, O("times", `The value of $x$ for the second ${s[2]} is $${num(f)}$ times the value for the first.`), [O("add", `The value of $x$ for the second ${s[2]} is $${num(f)}$ more than the value for the first.`, "A step on a logarithmic scale is a multiplication, not an addition."), O("diff", `The value of $x$ for the second ${s[2]} is $${n === 1 ? 2 : n}$ times the value for the first.`, "Raise ten to the power of the difference."), O("ratio", `The two values of $x$ have the ratio $${num(a)}$ to $${num(r9(a + n))}$.`, "The ratio of the logarithms is not the ratio of the values.")]), `The difference on the scale is $${n}$, so the ratio of the values is $10^{${n}} = ${num(f)}$.`.replace("10^{1} = 10", "10")),
    ] };
  });
  add("fn-vary-ai-wrong-log-entry", "find-the-wrong-entry", "table", 1, C, "2.10", "transform-data", "Find the wrong entry in a table of logarithms", ({ rng }) => {
    const xs = rng.sample([2, 3, 4, 5, 6, 7, 8, 12, 15, 20, 25, 30, 40, 50, 60, 80], 4).sort((a, b) => a - b), k = rng.int(0, 3), L = xs.map((x) => Number(Math.log(x).toFixed(2))), wrong = Number(Math.log10(xs[k]).toFixed(2)), t = L.map((v, i) => (i === k ? wrong : v)), right = Math.log(xs[k]);
    return { params: { xs, t }, stem: "A student makes a table to draw a graph of $\\ln y$ against $\\ln x$. One value of $\\ln x$ is wrong.", table: { head: ["$x$", ...xs.map(M)], rows: [["$\\ln x$", ...t.map((v) => M(v.toFixed(2)))]] }, parts: [
      P("For which value of $x$ is the entry wrong?", 1, ans.choice(rng, O(k, `$x = ${xs[k]}$`), xs.map((x, i) => O(i, `$x = ${x}$`, "This entry is correct.")).filter((_, i) => i !== k)), `The student used a logarithm with base ten for $x = ${xs[k]}$.`),
      P("Find the correct value of this entry.", 1, ans.sf(right), `$\\ln ${xs[k]} = ${sf(right)}$`),
    ] };
  });
  add("fn-vary-ai-log-log-gradient", "power-and-factor-from-two-points", "equation", 2, N, "2.10", "linear-form line-to-model", "Find a power model from two points on a log–log graph", ({ rng }) => {
    const { b, c, x1, x2 } = until(() => { const b = rng.pick([-3, -2, -1, 0.5, 1.5, 2, 2.5, 3]), c = rng.int(-1, 4), x1 = rng.int(1, 4), x2 = x1 + rng.pick([1, 2, 4]); return Number.isInteger(b * x1) && Number.isInteger(b * x2) && { b, c, x1, x2 }; }), pt = (x) => `(${x},\\, ${num(b * x + c)})`;
    return { params: { p: [x1, b * x1 + c], q: [x2, b * x2 + c] }, stem: `The graph of $${LG}y$ against $${LG}x$ is a straight line through the points $${pt(x1)}$ and $${pt(x2)}$. The model is $y = Ax^{n}$.`, parts: [
      P("Find the value of $n$.", 2, ans.dec(b), `$${LG}y = ${LG}A + n${LG}x$, so $n$ is the gradient.`, `$n = \\dfrac{${num(b * x2 + c)} - ${paren(b * x1 + c)}}{${x2} - ${x1}} = ${num(b)}$`),
      P("Find the value of $A$.", 2, ans.dec(r9(10 ** c)), `$${LG}A = ${num(b * x1 + c)} - ${paren(b)} \\times ${x1} = ${num(c)}$`, c === 1 ? "$A = 10$" : `$A = 10^{${num(c)}} = ${num(r9(10 ** c))}$`),
    ] };
  });
  add("fn-vary-ai-model-from-logs", "choose-the-model-from-tables", "table", 2, N, "2.10", "choose-plot linear-form transform-data", "Use tables of logarithms to choose a model", ({ rng }) => {
    const ex = rng.bool(), LX = [0, 0.69, 1.1, 1.39], { a, m, Y } = until(() => { const a = rng.int(5, 40) / 10, m = rng.pick([-1, 1]) * rng.int(2, 15) / 10, Y = [1, 2, 3, 4].map((x, i) => Number((a + m * (ex ? x : LX[i])).toFixed(2))); return Y.every((y) => y > 0) && { a, m, Y }; });
    const opt = { exp: O("exp", "An exponential model, $y = Ab^{x}$", "This needs equal changes in the logarithm of the output for equal changes in the input."), pow: O("pow", "A power model, $y = Ax^{n}$", "This needs a straight line when both logarithms are used."), lin: O("lin", "A linear model, $y = mx + c$", "The output itself does not change by equal amounts.") };
    return { params: { Y, LX, m, a }, stem: "The table shows some data. The logarithms are given to two decimal places.", table: { head: ["$x$", "$1$", "$2$", "$3$", "$4$"], rows: [["$\\ln x$", ...LX.map((v) => M(v.toFixed(2)))], ["$\\ln y$", ...Y.map((v) => M(v.toFixed(2)))]] }, parts: [
      P("Which type of model fits these data best?", 2, pickOne(rng, opt, ex ? "exp" : "pow"), ex ? `When $x$ increases by $1$, $\\ln y$ changes by $${num(m)}$ each time. So $\\ln y$ is linear in $x$.` : `From $x = 1$ to $x = 2$, $\\ln y$ changes by $${num(r9(Y[1] - Y[0]))}$ and $\\ln x$ by $0.69$. From $x = 1$ to $x = 4$ the changes are $${num(r9(Y[3] - Y[0]))}$ and $1.39$.`, ex ? "A straight line for these axes means an exponential model." : `Both ratios are close to $${num(m)}$, so $\\ln y$ is linear in $\\ln x$. This is a power model.`),
      P("Write down the value of $\\ln y$ when $x = 1$.", 1, ans.dec(Y[0]), `Read the entry in the column for $x = 1$: $${num(Y[0])}$`),
      P("One of the graphs, $\\ln y$ against $x$ or $\\ln y$ against $\\ln x$, is close to a straight line. Find the gradient of this line, to one decimal place.", 1, ans.dec(m), ex ? `The change for each step of $1$ in $x$ is $${num(m)}$.` : `$\\dfrac{${num(Y[3])} - ${num(Y[0])}}{1.39}$, which is $${num(m)}$ to one decimal place.`),
    ] };
  });
  add("fn-vary-ai-input-from-line", "input-for-a-given-output", "words", 2, C, "2.10", "predict-from-line", "Use a line for logarithms to find an input", ({ rng }) => {
    const { c, m, y, x, x0, y0 } = until(() => { const c = rng.int(20, 80) / 10, m = -rng.int(5, 60) / 100, x0 = rng.int(2, 9), y0 = Math.exp(c + m * x0), y = rng.int(3, 300), x = (Math.log(y) - c) / m; return x > 0.5 && x < 40 && r9(c + m * x0) !== 1 && !edge(x) && !edge(y0) && { c, m, y, x, x0, y0 }; }), s = rng.pick([["the light intensity $I$ at a depth of $d$ metres in a lake", "d", "I", "depth in metres"], ["the amount $M$ of a medicine in the blood, in milligrams, after $t$ hours", "t", "M", "time in hours"], ["the pressure $p$ in a leaking tank after $t$ minutes", "t", "p", "time in minutes"]]);
    return { params: { c, m, y, x0 }, stem: `Measurements of ${s[0]} give a straight line when $\\ln ${s[2]}$ is plotted against $${s[1]}$. The equation of the line is $\\ln ${s[2]} = ${num(c)} - ${num(-m)}${s[1]}$.`, parts: [
      P(`Find $${s[2]}$ when $${s[1]} = ${x0}$.`, 2, ans.sf(y0), `$\\ln ${s[2]} = ${num(c)} - ${num(-m)} \\times ${x0} = ${num(r9(c + m * x0))}$`, `$${s[2]} = ${EX}^{${num(r9(c + m * x0))}} = ${sf(y0)}$`),
      P(`Find the ${s[3]} at which $${s[2]} = ${y}$.`, 2, ans.sf(x), `$\\ln ${y} = ${num(c)} - ${num(-m)}${s[1]}$`, `$${s[1]} = \\dfrac{${num(c)} - ${sf(Math.log(y), 5)}}{${num(-m)}} = ${sf(x)}$`),
    ] };
  });
  add("fn-vary-ai-wrong-base", "constants-after-a-base-error", "equation", 2, C, "2.10", "line-to-model", "Correct a model that was made with the wrong base", ({ rng }) => {
    const { c, m, A, b, x } = until(() => { const c = rng.int(4, 28) / 10, m = rng.nonzero(-9, 9) / 20, A = 10 ** c, b = 10 ** m; return !Number.isInteger(c) && !edge(A) && !edge(b) && { c, m, A, b, x: rng.int(2, 6) }; });
    return { params: { c, m }, stem: `A graph of $${LG}y$ against $x$ is a straight line with equation $${LG}y = ${expr([[m, "x"], [c, ""]])}$. A student writes the model as $y = Ab^{x}$ with $A = ${EX}^{${num(c)}}$.`, parts: [
      P("What is the student's mistake?", 1, ans.choice(rng, O("base", "The student used the wrong base to undo the logarithm."), [O("swap", "The student exchanged the gradient and the intercept.", "The number in the exponent is the intercept, which is correct for this constant."), O("type", "The line shows a power model, not an exponential model.", "The horizontal axis shows the input itself, so the model is exponential."), O("sign", "The student changed the sign of the intercept.", "The sign of the exponent is the sign of the intercept.")]), "The logarithm has base ten, so use powers of ten."),
      P("Find the correct value of $A$.", 1, ans.sf(A), `$A = 10^{${num(c)}} = ${sf(A)}$`),
      P("Find the correct value of $b$.", 2, ans.sf(b), `$${LG}y = ${LG}A + x${LG}b$, so $${LG}b = ${num(m)}$.`, `$b = 10^{${num(m)}} = ${sf(b)}$`),
    ] };
  });
  add("fn-vary-ai-parallel-log-lines", "compare-two-power-models", "words", 3, N, "2.10", "linear-form line-to-model predict-from-line", "Compare two parallel lines on a log–log graph", ({ rng }) => {
    const { s, n, c, g, u, w } = until(() => { const [s, n, c, g, u] = rng.pick([() => [["power $y$, in watts, of a wind turbine depends on the wind speed $x$, in metres per second", "turbine", "wind speed"], 3, rng.int(0, 2), rng.int(1, 2), rng.int(2, 9)], () => [["area $y$, in square millimetres, of a leaf depends on its length $x$, in millimetres", "leaf", "length"], 2, -1, 1, 10 * rng.int(2, 9)], () => [["distance $y$, in metres, that a car needs to stop depends on its speed $x$, in kilometres per hour", "road", "speed"], 2, -2, 1, 10 * rng.int(2, 9)], () => [["energy $y$, in joules, of a moving object depends on its speed $x$, in metres per second", "object", "speed"], 2, rng.int(0, 2), rng.int(1, 3), rng.int(2, 9)]])(), w = /road|leaf/.test(s[1]) ? 10 * rng.int(2, 9) : rng.int(2, 9); return w !== u && { s, n, c, g, u, w }; }), G = c + g, LL = (c0) => `${LG}y = ${n}${LG}x${c0 ? ` ${signed(c0)}` : ""}`, ten = (k) => (k === 1 ? "10" : `10^{${k}}`), yP = r9(u ** n * 10 ** c), Y = r9(w ** n * 10 ** G), wn = `${LG}${num(w ** n)}`;
    return { params: { n, c, G, u, Y }, stem: `The ${s[0]}. On a graph of $${LG}y$ against $${LG}x$, the line for ${s[1]} $\\mathrm{P}$ is $${LL(c)}$ and the line for ${s[1]} $\\mathrm{Q}$ is $${LL(G)}$.`, parts: [
      P(`Find $y$ for ${s[1]} $\\mathrm{P}$ when $x = ${u}$.`, 2, ans.dec(yP), `$${LG}y = ${LG}${u}^{${n}}${c ? ` ${signed(c)}` : ""}$, so $y = ${c ? `${ten(c)} \\times ` : ""}x^{${n}}$.`, `$y = ${num(yP)}$`),
      P(`For the same ${s[2]}, the value of $y$ for ${s[1]} $\\mathrm{Q}$ is $r$ times the value for ${s[1]} $\\mathrm{P}$. Find $r$.`, 2, ans.int(10 ** g), `The vertical distance between the lines is always $${G} - ${paren(c)} = ${g}$.`, g === 1 ? "$r = 10$" : `$r = 10^{${g}} = ${num(10 ** g)}$`),
      P(`For ${s[1]} $\\mathrm{Q}$, find the value of $x$ when $y = ${num(Y)}$.`, 2, ans.int(w), `The equation gives $y = ${G ? `${ten(G)} \\times ` : ""}x^{${n}}$.`, `$x^{${n}} = ${num(w ** n)}$, so $x = ${w}$.`),
    ] };
  });
  add("fn-vary-ai-semi-log-by-hand", "exact-model-from-a-semi-log-line", "graph", 3, N, "2.10", "line-to-model predict-from-line log-scale", "Turn a semi-log line into exact values", ({ rng }) => {
    const { c, d, T } = until(() => { const c = rng.int(3, 6), d = rng.int(1, c - 1), T = d * rng.int(2, 6); return T <= 18 && { c, d, T }; }), h = T / d, j = rng.int(1, c - d), s = rng.pick([["The number of bacteria $N$ after $t$ hours of treatment", "hours"], ["The number of insects $N$ in a field $t$ days after spraying", "days"], ["The number of downloads $N$ each day, $t$ weeks after a release", "weeks"]]);
    return { params: { p: [0, c], q: [T, c - d], j }, graph: { x: [0, 20], y: [0, 7], xStep: 2, yStep: 1, functions: [{ fn: { type: "poly", coeffs: [c, -d / T] }, domain: [0, T] }], points: [{ x: 0, y: c }, { x: T, y: c - d }], alt: "A straight line that goes down from the vertical axis to a marked point" }, stem: `${s[0]} is studied. The graph shows $${LG}N$ against $t$. It is a straight line from $(0,\\, ${c})$ to $(${T},\\, ${c - d})$.`, parts: [
      P("Find the value of $N$ when $t = 0$.", 1, ans.int(10 ** c), `$N = 10^{${c}} = ${num(10 ** c)}$`),
      P(`Find the time in ${s[1]} for $N$ to be divided by $10$.`, 2, ans.int(h), "Dividing by $10$ moves the point down by $1$ on this axis.", `The gradient is $-${frac(d, T)}$, so the time is $${h}$.`),
      P(`The model is $N = 10^{${c}} \\times 10^{kt}$. Write down the value of $k$.`, 1, ans.frac(-d, T), `$k$ is the gradient of the line, $-${frac(d, T)}$.`),
      P(`The line continues. Find the value of $t$ when $N = 10^{${c - d - j}}$.`.replace("10^{1}", "10").replace("10^{0}", "1"), 2, ans.int(h * (d + j)), `The point has moved down by $${c} - ${paren(c - d - j)} = ${d + j}$.`, `$t = ${d + j} \\times ${h} = ${h * (d + j)}$`),
    ] };
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
