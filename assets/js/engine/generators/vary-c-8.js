/* More ways of practising AA HL subtopics, part 8: l'Hôpital's rule, implicit differentiation and further derivatives.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-c-8.mjs, same ids. */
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

  const LM = (a, f) => `\\displaystyle\\lim_{x \\to ${a}}${f}`, dv = (y, x) => D(y, x), fact = (n) => (n < 2 ? 1 : n * fact(n - 1));
  // a sum of terms with fraction coefficients: fp([[n, d, "x"], ...])
  const fp = (t) => t.filter(([n]) => n).map(([n, d, b], i) => { const q = fmt.Q(n, d), m = q.d === 1 && Math.abs(q.n) === 1 && b ? b : `${frac(Math.abs(q.n), q.d)}${b}`; return (q.n < 0 ? (i ? " - " : "-") : i ? " + " : "") + m; }).join("");
  // sigma of an exponent: ex(3) = "e^{3x}"
  const ex = (a, x = "x") => `${EX}^{${coef(a, x)}}`;

  // ======== 5.13 ========
  G("t5-vary-limit-from-derivative-table", "two-limits-from-table", 1, "5.13", "lhopital indeterminate-form-condition", "Find limits of a quotient from a table of values", ({ rng }) => {
    const [a, b] = rng.sample([1, 2, 3, 4, 5, 6], 2), f1 = rng.pick(NZ(-12, 12)), g1 = rng.pick(NZ(-9, 9)), fb = rng.pick(NZ(-12, 12)), gb = rng.pick(NZ(-9, 9)), f2 = rng.pick(NZ(-9, 9)), g2 = rng.pick(NZ(-9, 9)), rows = [[a, 0, 0, f1, g1], [b, fb, gb, f2, g2]].sort((x, y) => x[0] - y[0]);
    return { params: { a, b, rows }, stem: "The functions $f$ and $g$ and their derivatives are continuous. The table shows some values.", table: { head: ["$x$", "$f(x)$", "$g(x)$", "$f'(x)$", "$g'(x)$"], rows: rows.map((r) => r.map((v) => `$${num(v)}$`)) }, parts: [
      P(`Find $${LM(a, "\\dfrac{f(x)}{g(x)}")}$.`, 1, ans.frac(f1, g1), `$f(${a}) = 0$ and $g(${a}) = 0$, so use l'Hôpital's rule.`, `The limit is $f'(${a}) \\div g'(${a}) = ${frac(f1, g1)}$.`),
      P(`Find $${LM(b, "\\dfrac{f(x)}{g(x)}")}$.`, 1, ans.frac(fb, gb), `$g(${b})$ is not $0$, so put $x = ${b}$ directly. L'Hôpital's rule must not be used.`, `The limit is $f(${b}) \\div g(${b}) = ${frac(fb, gb)}$.`),
    ] };
  }, { rep: "table" });
  G("t5-vary-first-line-of-lhopital", "choose-next-expression", 1, "5.13", "lhopital", "Choose the correct first line of l'Hôpital's rule", ({ rng }) => {
    const a = rng.int(3, 9), b = until(() => rng.int(2, 9), (v) => v !== a), k = rng.int(0, 2), L = (u, v) => `$${LM(0, `\\dfrac{${u}}{${v}}`)}$`, sb1 = `\\sin(${b}x)`, cb = `${b}\\cos(${b}x)`, q1 = `(1 + ${a}x)`, l1 = `\\ln${q1}`;
    const [N, D0, ok, inv, top, quot] = [
      [`${ex(a)} - 1`, sb1, L(`${a}${ex(a)}`, cb), L(cb, `${a}${ex(a)}`), L(`${a}${ex(a)}`, sb1), L(`${a}${ex(a)}${sb1} - ${b}(${ex(a)} - 1)\\cos(${b}x)`, `\\sin^{2}(${b}x)`)],
      [`\\sin(${a}x)`, `${ex(b)} - 1`, L(`${a}\\cos(${a}x)`, `${b}${ex(b)}`), L(`${b}${ex(b)}`, `${a}\\cos(${a}x)`), L(`${a}\\cos(${a}x)`, `${ex(b)} - 1`), L(`${a}(${ex(b)} - 1)\\cos(${a}x) - ${b}${ex(b)}\\sin(${a}x)`, `(${ex(b)} - 1)^{2}`)],
      [l1, sb1, L(a, `${b}${q1}\\cos(${b}x)`), L(`${b}${q1}\\cos(${b}x)`, a), L(a, `${q1}${sb1}`), L(`${a}${sb1} - ${b}${q1}${l1}\\cos(${b}x)`, `${q1}\\sin^{2}(${b}x)`)]][k];
    return { params: { a, b, k }, stem: `Consider the limit ${L(N, D0)}.`, parts: [
      P("Which expression is equal to this limit by l'Hôpital's rule?", 1, ans.choice(rng, O("ok", ok), [O("inv", inv, "The numerator and the denominator have changed places."), O("top", top, "The denominator must be differentiated too."), O("quot", quot, "This is the quotient rule. L'Hôpital's rule differentiates the two parts separately.")]), "Both parts are $0$ at $x = 0$. Differentiate the numerator and the denominator separately.", ...(k === 2 ? [`The derivative of the numerator is $\\dfrac{${a}}{1 + ${a}x}$, and the derivative of the denominator is $${cb}$.`] : []), `This gives ${ok}.`),
    ] };
  });
  G("t5-vary-limit-from-tangents", "limit-from-gradients", 1, "5.13", "lhopital", "Use tangents on a graph to find the limit of a quotient", ({ rng }) => {
    const c = rng.int(-3, 3), [m, n] = until(() => [rng.pick(NZ(-4, 4)), rng.pick(NZ(-4, 4))], ([x, y]) => x !== y);
    return { params: { c, m, n }, stem: `The curves $y = f(x)$ and $y = g(x)$ both pass through $(${num(c)},\\, 0)$. The graph shows only their tangents at this point: the tangent to $y = f(x)$ is labelled $f$ and the tangent to $y = g(x)$ is labelled $g$.`, graph: { x: [-6, 6], y: [-6, 6], xStep: 1, yStep: 1, functions: [{ fn: { type: "poly", coeffs: [-m * c, m] }, label: "f" }, { fn: { type: "poly", coeffs: [-n * c, n] }, label: "g" }], points: [{ x: c, y: 0 }], alt: `Two straight lines that cross at (${c}, 0)` }, parts: [
      P(`Write down the value of $f'(${num(c)})$.`, 1, ans.int(m), `This is the gradient of the line labelled $f$, which is $${num(m)}$.`),
      P(`Find $${LM(num(c), "\\dfrac{f(x)}{g(x)}")}$.`, 1, ans.frac(m, n), `Both functions are $0$ at $x = ${num(c)}$, so use l'Hôpital's rule: $f'(${num(c)}) \\div g'(${num(c)})$`, `The gradient of the line labelled $g$ is $${num(n)}$, so the limit is $${frac(m, n)}$.`),
    ] };
  }, { rep: "graph" });
  G("t5-vary-count-uses-of-lhopital", "number-of-uses-and-limit", 2, "5.13", "lhopital-repeated", "Decide how many times l'Hôpital's rule is needed", ({ rng }) => {
    const n = rng.int(2, 3), a = rng.pick(n === 2 ? [-4, -3, -2, 2, 3, 4, 5] : [-4, -2, 2, 4]), c = rng.int(1, 6), num0 = `${ex(a)} - 1 ${sb(-a, "x")}${n === 3 ? ` - ${frac(a * a, 2) === "1" ? "" : frac(a * a, 2)}x^{2}` : ""}`, q = fmt.Q(a ** n, c * fact(n));
    return { params: { n, a, c }, stem: `Consider the limit $${LM(0, `\\dfrac{${num0}}{${c === 1 ? "" : c}x^{${n}}}`)}$.`, parts: [
      P("How many times must l'Hôpital's rule be used before the limit can be found by putting $x = 0$?", 2, ans.int(n), `The derivatives of $${c === 1 ? "" : c}x^{${n}}$ are $0$ at $x = 0$ until the constant $${c * fact(n)}$, which appears after $${n}$ steps.`, "The numerator is also $0$ at $x = 0$ at each earlier step, so the rule can be used each time."),
      P("Find the exact value of the limit.", 2, ans.frac(q.n, q.d), `After $${n}$ steps: $${LM(0, `\\dfrac{${num(a ** n)}${ex(a)}}{${c * fact(n)}}`)}$`, `$= ${frac(q.n, q.d)}$`),
    ] };
  });
  G("t5-vary-constant-from-limit-value", "constant-from-limit", 2, "5.13", "lhopital-repeated standard-limit", "Find a constant from the value of a limit", ({ rng }) => {
    const { k, b, L, t } = until(() => { const k = rng.int(2, 9), b = rng.int(1, 9), t = rng.int(0, 1), L = fmt.Q(t ? -k * k : k * k, 2 * b); return { k, b, L, t }; }), N = t ? "\\cos(kx) - 1" : "1 - \\cos(kx)";
    return { params: { b, L: L.n / L.d, t }, stem: `It is given that $${LM(0, `\\dfrac{${N}}{${b === 1 ? "" : b}x^{2}}`)} = ${frac(L.n, L.d)}$, where $k > 0$.`, parts: [
      P("Find the value of $k$.", 4, ans.int(k), `Use l'Hôpital's rule: $${LM(0, `\\dfrac{${t ? "-" : ""}k\\sin(kx)}{${2 * b}x}`)}$`, `This is still $0 \\div 0$, so use the rule again: $${LM(0, `\\dfrac{${t ? "-" : ""}k^{2}\\cos(kx)}{${2 * b}}`)} = ${t ? "-" : ""}\\dfrac{k^{2}}{${2 * b}}$`, `$${t ? "-" : ""}\\dfrac{k^{2}}{${2 * b}} = ${frac(L.n, L.d)}$, so $k^{2} = ${k * k}$.`, `$k$ is positive, so $k = ${k}$.`),
    ] };
  });
  G("t5-vary-limit-of-given-series", "limits-from-two-series", 2, "5.13", "limit-by-series", "Find limits from the first terms of two Maclaurin series", ({ rng }) => {
    const [a, b, c, d] = [0, 0, 0, 0].map(() => rng.pick(NZ(-9, 9))), n = rng.int(1, 3), p = (k) => (k === 1 ? "x" : `x^{${k}}`), S = (u, v) => `${coef(u, p(n))} ${sb(v, p(n + 1))} + \\dots`, q = fmt.Q(b * c - a * d, c);
    return { params: { a, b, c, d, n }, stem: `The first terms of two Maclaurin series are $f(x) = ${S(a, b)}$ and $g(x) = ${S(c, d)}$`, parts: [
      P(`Find $${LM(0, "\\dfrac{f(x)}{g(x)}")}$.`, 2, ans.frac(a, c), `Divide both series by $${p(n)}$: $${LM(0, `\\dfrac{${num(a)} ${sb(b, "x")} + \\dots}{${num(c)} ${sb(d, "x")} + \\dots}`)}$`, `Put $x = 0$: the limit is $${frac(a, c)}$.`),
      P(`Find $${LM(0, `\\dfrac{f(x) ${sb(-a, p(n))}}{x^{${n + 1}}}`)}$.`, 1, ans.int(b), `The first term cancels, which leaves $${LM(0, `(${num(b)} + \\dots)`)} = ${num(b)}$.`),
    ] };
  });
  G("t5-vary-wrong-use-of-lhopital", "wrong-line-and-correct-limit", 2, "5.13", "indeterminate-form-condition lhopital", "Find the mistake in a use of l'Hôpital's rule", ({ rng }) => {
    const { a, b } = until(() => ({ a: rng.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), b: rng.pick([2, 3, 4, 5, 6, 7, 8, 9]) }), ({ a, b }) => a * b !== 2 && a !== b), c = until(() => rng.int(2, 6), (v) => 2 * v !== a * b), who = rng.pick(["Ines", "Marek", "Yusuf", "Lena"]), w = rng.int(0, 2), good = `${num(a)}${ex(a)}`, den = `${2 * c}x + ${b}`;
    const L1 = `$L = ${LM(0, `\\dfrac{${w === 0 ? ex(a) : good}}{${den}}`)}$`, L2 = w === 0 ? `$L = ${frac(1, b)}$` : w === 1 ? `$L = ${LM(0, `\\dfrac{${a * a}${ex(a)}}{${2 * c}}`)} = ${frac(a * a, 2 * c)}$` : `$L = 0 \\div ${b} = 0$`;
    const T = [["Line $1$, because the numerator is not differentiated correctly", "The derivative of the numerator in Line $1$ is correct."], ["Line $2$, because l'Hôpital's rule is used when the form is not $0 \\div 0$", "L'Hôpital's rule is not used in Line $2$."], ["Line $2$, because the value of the numerator at $x = 0$ is wrong", "Line $2$ follows from Line $1$ in another way. Look at each line again."], ["Line $1$, because the quotient rule should be used", "L'Hôpital's rule differentiates the two parts separately."]];
    return { params: { a, b, c, w }, stem: `${who} finds $L = ${LM(0, `\\dfrac{${ex(a)} - 1}{${c}x^{2} + ${b}x}`)}$ in the following way.`, table: { head: ["Line", "Working"], rows: [["$1$", L1], ["$2$", L2]] }, parts: [
      P("Which line contains the first mistake, and why?", 2, ans.choice(rng, O(w, T[w][0]), [0, 1, 2, 3].filter((i) => i !== w).map((i) => O(i, T[i][0], T[i][1]))), w === 0 ? `The derivative of $${ex(a)} - 1$ is $${good}$, not $${ex(a)}$.` : w === 1 ? `At $x = 0$ the numerator in Line $1$ is $${num(a)}$ and the denominator is $${b}$, so the rule cannot be used again.` : `At $x = 0$ the numerator in Line $1$ is $${num(a)} \\times 1 = ${num(a)}$, not $0$.`),
      P("Find the correct value of $L$.", 1, ans.frac(a, b), `The correct Line $1$ is $L = ${LM(0, `\\dfrac{${good}}{${den}}`)}$.`, `Put $x = 0$: $L = ${frac(a, b)}$`),
    ] };
  }, { rep: "table" });
  G("t5-vary-segment-area-limit", "limits-of-area-ratios", 3, "5.13", "lhopital-repeated lhopital", "Find limits of areas in a circle as an angle becomes small", ({ rng }) => {
    const r = rng.int(2, 12), k = rng.int(1, 6), a = fmt.Q(r * r, 12 * k), m = rng.int(1, 6), b = fmt.Q(r * r, 6 * m), K = (x) => (x === 1 ? "" : x), H = frac(r * r, 2) ;
    return { params: { r, k, m }, stem: `A chord of a circle with radius $${r}$ makes an angle of $\\theta$ radians at the centre, where $0 < \\theta < \\pi$. The area of the smaller segment cut off by the chord is $A = ${H}(\\theta - \\sin\\theta)$.`, parts: [
      P(`Find the exact value of $\\displaystyle\\lim_{\\theta \\to 0}\\dfrac{A}{${K(k)}\\theta^{3}}$.`, 4, ans.frac(a.n, a.d), `Both parts are $0$ at $\\theta = 0$. Use l'Hôpital's rule on $\\dfrac{\\theta - \\sin\\theta}{\\theta^{3}}$: this gives $\\dfrac{1 - \\cos\\theta}{3\\theta^{2}}$.`, "Use the rule again: $\\dfrac{\\sin\\theta}{6\\theta}$", "The limit of $\\dfrac{\\sin\\theta}{\\theta}$ is $1$, so the limit of this is $\\dfrac{1}{6}$.", `Multiply by the constants: $${H} \\times \\dfrac{1}{6}${k === 1 ? "" : ` \\div ${k}`} = ${frac(a.n, a.d)}$`),
      P(`Hence, or otherwise, find the exact value of $\\displaystyle\\lim_{\\theta \\to 0}\\dfrac{A}{${K(m)}\\theta(1 - \\cos\\theta)}$.`, 3, ans.frac(b.n, b.d), "Write $\\dfrac{A}{\\theta(1 - \\cos\\theta)} = \\dfrac{A}{\\theta^{3}} \\times \\dfrac{\\theta^{2}}{1 - \\cos\\theta}$.", "By l'Hôpital's rule used twice, the limit of the second factor is $2$.", `The limit is $${frac(r * r, 12)} \\times 2${m === 1 ? "" : ` \\div ${m}`} = ${frac(b.n, b.d)}$.`),
    ] };
  });
  G("t5-vary-fill-the-gap-in-function", "value-and-derivative-at-gap", 3, ["5.13", "5.12"], "lhopital lhopital-repeated AHL5.12.continuity AHL5.12.first-principles", "Fill a gap in a function and find its derivative there", ({ rng }) => {
    const a = rng.pick(NZ(-6, 6)), b = rng.int(2, 9), t = rng.int(0, 1), N = t ? `\\ln(1 ${sb(a, "x")})` : `${ex(a)} - 1`, c = fmt.Q(a, b), g = fmt.Q(t ? -a * a : a * a, 2 * b);
    return { params: { a, b, t }, stem: `A function is given by $f(x) = \\begin{cases} \\dfrac{${N}}{${b}x} & x \\ne 0 \\\\ c & x = 0 \\end{cases}$${t ? ` for values of $x$ close to $0$` : ""}. The function is continuous at $x = 0$.`, parts: [
      P("Find the value of $c$.", 2, ans.frac(c.n, c.d), `$c$ must equal the limit of $f(x)$ as $x \\to 0$. Use l'Hôpital's rule.`, t ? `The derivative of the numerator is $\\dfrac{${num(a)}}{1 ${sb(a, "x")}}$, which is $${num(a)}$ at $x = 0$.` : `The derivative of the numerator is $${coef(a, ex(a))}$, which is $${num(a)}$ at $x = 0$.`, `$c = ${frac(c.n, c.d)}$`),
      P("Use the definition of the derivative as a limit to find $f'(0)$.", 5, ans.frac(g.n, g.d), `$f'(0) = \\displaystyle\\lim_{h \\to 0}\\dfrac{f(h) - c}{h} = \\displaystyle\\lim_{h \\to 0}\\dfrac{${N.replace(/x/g, "h")} ${sb(-a, "h")}}{${b}h^{2}}$`, t ? `Use l'Hôpital's rule. The numerator becomes $\\dfrac{${num(a)}}{1 ${sb(a, "h")}} ${signed(-a)}$ and the denominator becomes $${2 * b}h$.` : `Use l'Hôpital's rule: $\\displaystyle\\lim_{h \\to 0}\\dfrac{${coef(a, ex(a, "h"))} ${signed(-a)}}{${2 * b}h}$`, t ? `Both are $0$ at $h = 0$, so use the rule again. The numerator becomes $-\\dfrac{${a * a}}{(1 ${sb(a, "h")})^{2}}$ and the denominator becomes $${2 * b}$.` : `This is still $0 \\div 0$, so use the rule again: $\\displaystyle\\lim_{h \\to 0}\\dfrac{${k1(a * a)}${ex(a, "h")}}{${2 * b}}$`, `$f'(0) = ${frac(g.n, g.d)}$`),
    ] };
  });
  G("t5-vary-hormone-after-injection", "limit-maximum-threshold", 4, "5.13", "lhopital", "Use a limit, a maximum and an equation in a hormone model", ({ rng }) => {
    const { A, b, m, L, t, t1, c } = until(() => { const c = rng.int(4, 40) / 10, A = rng.int(20, 95) / 10, b = rng.int(15, 60) / 10, m = c + (A * b) / Math.E, L = Math.round(10 * c + (m - c) * rng.int(2, 7)) / 10, C = (t) => c + A * t * Math.exp(-t / b), B = (l, h, up) => { for (let i = 0; i < 90; i++) { const q = (l + h) / 2; if ((C(q) < L) === up) l = q; else h = q; } return l; }; const t = B(b, 60 * b, false), t1 = B(0, b, true); return [m, t - t1].every(safe) && { A, b, m, L, t, t1, c }; });
    return { params: { A, b, L, c }, stem: `After an injection, the concentration of a hormone in the blood, $C$ units per litre, is modelled by $C = ${num(c)} + ${num(A)}t${EX}^{-\\frac{t}{${num(b)}}}$, where $t \\ge 0$ is the time in hours.`, parts: [
      P(`Write the second term as $\\dfrac{${num(A)}t}{${EX}^{\\frac{t}{${num(b)}}}}$ and use l'Hôpital's rule to find the limit of $C$ as $t \\to \\infty$.`, 2, ans.dec(c), "Both parts of the fraction tend to infinity, so differentiate them separately.", `The new numerator is the constant $${num(A)}$, and the new denominator still tends to infinity. The fraction tends to $0$, so the limit of $C$ is $${num(c)}$.`),
      P("Find the greatest concentration. Give your answer to three significant figures.", 2, ans.sf(m), "Use the graph on a GDC, or solve $\\dfrac{\\mathrm{d}C}{\\mathrm{d}t} = 0$.", `The maximum is at $t = ${num(b)}$, where $C = ${sf(m)}$.`),
      P(`The injection has an effect while $C$ is at least $${num(L)}$. Find for how many hours it has an effect. Give your answer to three significant figures.`, 3, ans.sf(t - t1), `Solve $C = ${num(L)}$ on a GDC: $t = ${sf(t1, 5)}$ and $t = ${sf(t, 5)}$`, `The difference is $${sf(t - t1)}$ hours.`),
    ] };
  }, { rep: "words" });

  // ======== 5.14 ========
  G("t5-vary-differentiate-one-implicit-term", "choose-term-derivative", 1, "5.14", "implicit-derivative", "Differentiate one term of an implicit equation", ({ rng }) => {
    const a = rng.int(1, 6), m = rng.int(1, 4), n = rng.int(2, 5), dy = D("y", "x"), pw = (v, k) => (k === 0 ? "" : k === 1 ? v : `${v}^{${k}}`), t1 = `${k1(a * m)}${pw("x", m - 1)}${pw("y", n)}`, t2 = `${a * n}${pw("x", m)}${pw("y", n - 1)}`;
    return { params: { a, m, n }, stem: "The variables $x$ and $y$ are connected by an implicit equation.", parts: [
      P(`What is the derivative of $${k1(a)}${pw("x", m)}${pw("y", n)}$ with respect to $x$?`, 1, ans.choice(rng, O([1, 1, 1], `$${t1} + ${t2}${dy}$`), [O([1, 1, 0], `$${t1} + ${t2}$`, `The derivative of $y$ with respect to $x$ is $${dy}$, not $1$.`), O([0, 1, 1], `$${k1(a * m * n)}${pw("x", m - 1)}${pw("y", n - 1)}${dy}$`, "The product rule is needed."), O([1, 1, 2], `$\\left(${t1} + ${t2}\\right)${dy}$`, `Only the derivative of the power of $y$ gives a factor $${dy}$.`)]), `Use the product rule: $${t1} + ${k1(a)}${pw("x", m)} \\times \\dfrac{\\mathrm{d}}{\\mathrm{d}x}\\left(y^{${n}}\\right)$`, `By the chain rule, $\\dfrac{\\mathrm{d}}{\\mathrm{d}x}\\left(y^{${n}}\\right) = ${n}${pw("y", n - 1)}${dy}$.`, `$${t1} + ${t2}${dy}$`),
    ] };
  });
  G("t5-vary-rates-along-a-curve", "rate-of-other-coordinate", 1, "5.14", "related-rates", "Connect the rates of change of two coordinates", ({ rng }) => {
    const { a, b, r, n, s } = until(() => { const a = rng.int(1, 5), b = rng.pick(NZ(-9, 9)), r = rng.pick([2, 3, 4, 5, -2, -3, -4]), n = rng.int(-3, 4), s = 2 * a * n + b; return s && { a, b, r, n, s }; });
    return { params: { a, b, r, n }, stem: `A point moves along the curve $y = ${poly([a, b, 0])}$. Its $x$-coordinate changes at a rate of $${num(r)}$ units per second.`, parts: [
      P(`Find $${D("y", "x")}$ when $x = ${num(n)}$.`, 1, ans.int(s), `$${D("y", "x")} = ${poly([2 * a, b])} = ${num(s)}$`),
      P(`Find the rate of change of the $y$-coordinate at this moment, in units per second.`, 1, ans.int(s * r), `$${D("y", "t")} = ${D("y", "x")} \\times ${D("x", "t")} = ${num(s)} \\times ${paren(r)} = ${num(s * r)}$`),
    ] };
  });
  G("t5-vary-greatest-value-from-table", "greatest-and-least-from-table", 1, "5.14", "endpoint-optimisation", "Find the greatest and least values on a closed interval", ({ rng }) => {
    const xs = until(() => rng.sample([...Array(13)].map((_, i) => i - 4), 4).sort((p, q) => p - q)), up = rng.bool(), ys = until(() => { const y = [0, 0, 0, 0].map(() => rng.int(-15, 20)); return new Set(y).size === 4 && (up ? y[1] > y[0] && y[1] > y[2] && y[3] > y[2] : y[1] < y[0] && y[1] < y[2] && y[3] < y[2]) && y; }), M = Math.max(...ys), m = Math.min(...ys), at = (v) => xs[ys.indexOf(v)];
    return { params: { xs, ys }, stem: `A differentiable function $f$ has the domain $${num(xs[0])} \\le x \\le ${num(xs[3])}$. Its only stationary points are at $x = ${num(xs[1])}$ and $x = ${num(xs[2])}$. The table shows some values.`, table: { head: ["$x$", ...xs.map((v) => `$${num(v)}$`)], rows: [["$f(x)$", ...ys.map((v) => `$${num(v)}$`)]] }, parts: [
      P("Write down the greatest value of $f$.", 1, ans.int(M), `Compare the values at the stationary points and at both ends. The greatest is $${num(M)}$, at $x = ${num(at(M))}$.`),
      P("Write down the value of $x$ at which $f$ has its least value.", 1, ans.int(at(m)), `The least value is $${num(m)}$, at $x = ${num(at(m))}$.`),
    ] };
  }, { rep: "table" });
  G("t5-vary-horizontal-and-vertical-tangents", "coordinates-from-derivative", 1, "5.14", "implicit-tangent-normal", "Read where tangents are horizontal or vertical", ({ rng }) => {
    const a = rng.int(1, 6), b = rng.pick(NZ(-12, 12)), c = rng.int(1, 6), d = rng.pick(NZ(-12, 12)), n = expr([[b, ""], [-a, "x"]]), m = expr([[c, "y"], [d, ""]]);
    return { params: { a, b, c, d }, stem: `A closed curve has the gradient function $${D("y", "x")} = \\dfrac{${n}}{${m}}$. It has two horizontal tangents and two vertical tangents.`, parts: [
      P("Find the $x$-coordinate of the points where the tangent is horizontal.", 1, ans.frac(b, a), `The numerator is $0$: $${n} = 0$, so $x = ${frac(b, a)}$.`),
      P("Find the $y$-coordinate of the points where the tangent is vertical.", 1, ans.frac(-d, c), `The denominator is $0$: $${m} = 0$, so $y = ${frac(-d, c)}$.`),
    ] };
  });
  G("t5-vary-constant-product-rates", "rate-with-constant-product", 2, "5.14", "related-rates", "Find a rate when the product of two quantities is constant", ({ rng }) => {
    const { x, y, r, w } = until(() => { const x = rng.int(2, 20), y = rng.int(2, 20), r = rng.pick([2, 3, 4, 5]), w = rng.int(0, 2); return x !== y && x * y > 20 && { x, y, r, w }; }), q = fmt.Q(-y * r, x), [st, X, Y, ux, uy] = [["A rectangle changes its shape, but its area stays the same. Its length is $x$ cm and its width is $y$ cm.", "length", "width", "cm", "cm per second"], ["A gas is kept at a constant temperature, so the product of its pressure $x$ and its volume $y$ is constant. The pressure is measured in atmospheres and the volume in litres.", "pressure", "volume", "atmospheres", "litres per second"], ["The base $x$ cm and the height $y$ cm of a triangle change, but its area stays the same.", "base", "height", "cm", "cm per second"]][w];
    return { params: { x, y, r, w }, stem: `${st} At one moment $x = ${x}$ and $y = ${y}$, and the ${X} is increasing at a rate of $${r}$ ${ux} per second.`, parts: [
      P(`Write down the constant value of $xy$.`, 1, ans.int(x * y), `$${x} \\times ${y} = ${x * y}$`),
      P(`Find $${D("y", "t")}$ at this moment, in ${uy}.`, 3, ans.frac(q.n, q.d), `Differentiate $xy = ${x * y}$ with respect to $t$: $x${D("y", "t")} + y${D("x", "t")} = 0$`, `$${x}${D("y", "t")} + ${y} \\times ${r} = 0$`, `$${D("y", "t")} = ${frac(q.n, q.d)}$`),
    ] };
  }, { rep: "words" });
  G("t5-vary-second-derivative-of-conic", "first-and-second-derivative", 2, "5.14", "implicit-second-derivative implicit-derivative", "Find a second derivative by implicit differentiation", ({ rng }) => {
    const { x, y, s } = until(() => { const s = rng.sign(), x = rng.pick(NZ(-6, 6)), y = rng.pick(NZ(-5, 5)); return Math.abs(x) !== Math.abs(y) && { x, y, s }; }), c = x * x + s * y * y, p = fmt.Q(-s * x, y), q = fmt.Q(-s * (y * y + s * x * x), y ** 3), dy = D("y", "x"), d2 = "\\dfrac{\\mathrm{d}^{2}y}{\\mathrm{d}x^{2}}", sq2 = `(${frac(p.n, p.d)})^{2}`.replace("(", "\\left(").replace(/\)\^/, "\\right)^");
    return { params: { x, y, s }, stem: `The point $\\mathrm{A}${pt(x, y)}$ is on the curve $x^{2} ${s > 0 ? "+" : "-"} y^{2} = ${num(c)}$.`, parts: [
      P(`Find $${dy}$ at $\\mathrm{A}$.`, 2, ans.frac(p.n, p.d), `$2x ${s > 0 ? "+" : "-"} 2y${dy} = 0$, so $${dy} = ${s > 0 ? "-" : ""}\\dfrac{x}{y}$.`, `At $\\mathrm{A}$ this is $${frac(p.n, p.d)}$.`),
      P(`Find $${d2}$ at $\\mathrm{A}$.`, 2, ans.frac(q.n, q.d), `Differentiate $x ${s > 0 ? "+" : "-"} y${dy} = 0$ again: $1 ${s > 0 ? "+" : "-"} \\left(${dy}\\right)^{2} ${s > 0 ? "+" : "-"} y${d2} = 0$`, `$${num(-s * y)}${d2} = 1 ${s > 0 ? "+" : "-"} ${sq2}$, so $${d2} = ${frac(q.n, q.d)}$.`.replace("$1y", "$y").replace("$1\\", "$\\").replace("$-1\\", "$-\\")),
    ] };
  });
  G("t5-vary-constants-of-implicit-curve", "coefficient-then-constant", 2, "5.14", "implicit-derivative", "Find the constants of an implicit curve from a gradient", ({ rng }) => {
    const { x, y, k, m, c } = until(() => { const x = rng.pick(NZ(-4, 4)), y = rng.pick(NZ(-4, 4)), k = rng.pick(NZ(-5, 5)), d = k * x + 2 * y; if (!d || !(y + (-(2 * x + k * y) / d) * x)) return null; const m = fmt.Q(-(2 * x + k * y), d); return m.d < 6 && m.n && { x, y, k, m, c: x * x + k * x * y + y * y }; }), dy = D("y", "x"), mm = frac(m.n, m.d), A = fmt.Q(y * m.d + m.n * x, m.d), B = fmt.Q(2 * x * m.d + 2 * y * m.n, m.d);
    return { params: { x, y, m: m.n / m.d }, stem: `The curve $x^{2} + k\\,xy + y^{2} = c$ passes through $\\mathrm{A}${pt(x, y)}$. The gradient of the curve at $\\mathrm{A}$ is $${mm}$.`, parts: [
      P("Find the value of $k$.", 3, ans.int(k), `$2x + ky + kx${dy} + 2y${dy} = 0$`, `Put $x = ${num(x)}$, $y = ${num(y)}$ and $${dy} = ${mm}$: $${fp([[B.n, B.d, ""], [A.n, A.d, "k"]])} = 0$`.replace("$ = 0$", "$0 = 0$"), `$k = ${num(k)}$`),
      P("Find the value of $c$.", 1, ans.int(c), `$c = ${num(x * x)} + ${paren(k)} \\times ${paren(x)} \\times ${paren(y)} + ${num(y * y)} = ${num(c)}$`),
    ] };
  });
  G("t5-vary-camera-follows-balloon", "rate-of-angle", 3, "5.14", "related-rates", "Find the rate of change of a viewing angle", ({ rng }) => {
    const d = 5 * rng.int(2, 16), v = rng.int(1, 8), [p, q] = rng.pick([[3, 4], [4, 3], [1, 1], [1, 2], [2, 1], [3, 1], [1, 3], [2, 3], [3, 2]]), h = fmt.Q(d * p, q), r = fmt.Q(v * q * q, d * (p * p + q * q)), [obj, w] = rng.pick([["A balloon rises vertically from a point on level ground", "balloon"], ["A lift moves straight up the outside of a tower", "lift"], ["A drone flies vertically upwards from level ground", "drone"]]), F = fmt.Q(v, d), [fw, fq, ct, ta, tt] = rng.pick([["half", "\\dfrac{1}{2}", "\\dfrac{\\sqrt{2}}{2}", Math.PI / 4, "\\dfrac{\\pi}{4}"], ["one quarter", "\\dfrac{1}{4}", "\\dfrac{1}{2}", Math.PI / 3, "\\dfrac{\\pi}{3}"], ["three quarters", "\\dfrac{3}{4}", "\\dfrac{\\sqrt{3}}{2}", Math.PI / 6, "\\dfrac{\\pi}{6}"]]);
    return { params: { d, v, p, q, fw }, stem: `${obj} at a constant speed of $${v}$ metres per second. A camera on the ground is $${d}$ metres from the starting point of the ${w}. When the ${w} is at a height of $h$ metres, the camera points at an angle of $\\theta$ radians above the horizontal.`, parts: [
      P(`Find the height $h$ at which $\\tan\\theta = ${frac(p, q)}$, in metres.`, 1, ans.frac(h.n, h.d), `$\\tan\\theta = \\dfrac{h}{${d}}$, so $h = ${d} \\times ${frac(p, q)} = ${frac(h.n, h.d)}$.`),
      P(`Find the exact value of $${D("\\theta", "t")}$ at this moment, in radians per second.`, 4, ans.frac(r.n, r.d), `Differentiate with respect to $t$: $\\sec^{2}\\theta\\,${D("\\theta", "t")} = \\dfrac{1}{${d}}${D("h", "t")} = ${frac(F.n, F.d)}$`, `$\\sec^{2}\\theta = 1 + \\tan^{2}\\theta = ${frac(p * p + q * q, q * q)}$`, `$${D("\\theta", "t")} = ${frac(F.n, F.d)} \\div ${frac(p * p + q * q, q * q)} = ${frac(r.n, r.d)}$`),
      P(`Find the exact value of $\\theta$ when $${D("\\theta", "t")}$ is ${fw} of its greatest value.`, 2, ans.exact(ta, tt), `$${D("\\theta", "t")} = ${frac(F.n, F.d)}\\cos^{2}\\theta$, which is greatest when $\\theta = 0$.`, `$\\cos^{2}\\theta = ${fq}$ and $\\theta$ is acute, so $\\cos\\theta = ${ct}$ and $\\theta = ${tt}$.`),
    ] };
  }, { rep: "words" });
  G("t5-vary-two-boats", "distance-rate-and-closest", 4, "5.14", "related-rates", "Study the changing distance between two boats", ({ rng }) => {
    const { a, b, u, v, t, D1, r, tc } = until(() => { const a = rng.int(8, 30), b = rng.int(8, 30), u = rng.int(4, 18), v = rng.int(4, 18), t = rng.int(2, 6) / 4, x = a - u * t, y = b - v * t, D1 = Math.hypot(x, y), r = -(u * x + v * y) / D1, tc = (a * u + b * v) / (u * u + v * v), dm = Math.abs(a * v - b * u) / Math.hypot(u, v); return u !== v && t < tc - 0.2 && dm > 0.5 && x > 0 && [D1, r, tc].every(safe) && { a, b, u, v, t, D1, r, tc }; });
    return { params: { a, b, u, v, t }, stem: `At noon boat A is $${a}$ km west of a buoy and sails east towards the buoy at $${u}$ km per hour. At the same time boat B is $${b}$ km south of the buoy and sails north at $${v}$ km per hour. Both boats keep the same speed and direction after they pass the buoy. After $t$ hours the distance between the boats is $D$ km.`, parts: [
      P(`Find $D$ when $t = ${num(t)}$. Give your answer to three significant figures.`, 2, ans.sf(D1), `$D = \\sqrt{(${a} - ${u}t)^{2} + (${b} - ${v}t)^{2}}$`, `$D = ${sf(D1)}$`),
      P(`Find $${D("D", "t")}$ when $t = ${num(t)}$, in km per hour. Give your answer to three significant figures.`, 3, ans.sf(r), `$2D${D("D", "t")} = -${2 * u}(${a} - ${u}t) - ${2 * v}(${b} - ${v}t)$`, `Put in $t = ${num(t)}$ and $D = ${sf(D1, 5)}$: $${D("D", "t")} = ${sf(r)}$`),
      P("Find the value of $t$ when the boats are closest to each other. Give your answer to three significant figures.", 2, ans.sf(tc), `At this time $${D("D", "t")} = 0$: $${u}(${a} - ${u}t) + ${v}(${b} - ${v}t) = 0$`, `$t = \\dfrac{${num(a * u + b * v)}}{${u * u + v * v}} = ${sf(tc)}$`),
    ] };
  }, { rep: "words" });

  // ======== 5.15 ========
  G("t5-vary-recognise-an-integral", "choose-antiderivative", 1, "5.15", "standard-integrals linear-composites", "Recognise the integral of a further standard function", ({ rng }) => {
    const a = rng.int(2, 9), c = rng.int(2, 9), q = fmt.Q(c, a), [f, g, bad, k] = rng.pick([[`\\sec^{2}(${a}x)`, `\\tan(${a}x)`, `\\sec(${a}x)`, 0], [`\\sec(${a}x)\\tan(${a}x)`, `\\sec(${a}x)`, `\\tan(${a}x)`, 1], [`\\operatorname{cosec}^{2}(${a}x)`, `\\cot(${a}x)`, `\\operatorname{cosec}(${a}x)`, 2], [`\\operatorname{cosec}(${a}x)\\cot(${a}x)`, `\\operatorname{cosec}(${a}x)`, `\\cot(${a}x)`, 3]]), s = k > 1 ? -1 : 1, T = (n, d, h) => `$${(n < 0 ? "-" : "") + (Math.abs(n) === d ? "" : frac(Math.abs(n), d))}${h} + C$`;
    return { params: { a, c, k }, stem: "In each option, $C$ is a constant.", parts: [
      P(`Which expression is equal to $${INT(null, null, `${c}${f}`)}$?`, 1, ans.choice(rng, O([s * c, a, 0], T(s * c, a, g)), [O([-s * c, a, 0], T(-s * c, a, g), "The sign is wrong. Check by differentiating."), O([s * c * a, 1, 0], T(s * c * a, 1, g), `Divide by $${a}$, do not multiply.`), O([s * c, a, 1], T(s * c, a, bad), "The derivative of this function is a different standard result.")]), `The derivative of $${g}$ is $${s < 0 ? "-" : ""}${a}${f}$.`, `Multiply by $${frac(s * c, a)}$ to get $${c}${f}$.`),
    ] };
  });
  G("t5-vary-gradient-of-any-base", "gradient-exponential-or-log", 1, "5.15", "exp-log-base-derivatives", "Find the gradient of an exponential or logarithmic curve at a point", ({ rng }) => {
    const b = rng.int(2, 9), t = rng.bool(), n = rng.int(1, 3), a = rng.int(2, 12), k = rng.int(1, 5);
    return { params: { b, t, n, a, k }, stem: t ? `Let $f(x) = ${k1(k)}${k === 1 ? "" : " \\times "}${b}^{x}$.` : `Let $f(x) = ${k1(k)}\\log_{${b}}x$, where $x > 0$.`, parts: [
      t ? P(`Find the exact value of $f'(${n})$.`, 2, ans.exact(k * b ** n * Math.log(b), `${k * b ** n}\\ln ${b}`), `$f'(x) = ${k1(k)}${k === 1 ? "" : " \\times "}${b}^{x}\\ln ${b}$`, `$f'(${n}) = ${k * b ** n}\\ln ${b}$`) : P(`Find the exact value of $f'(${a})$.`, 2, ans.exact(k / (a * Math.log(b)), `\\dfrac{${fmt.Q(k, a).n}}{${k1(fmt.Q(k, a).d)}\\ln ${b}}`), `$f'(x) = \\dfrac{${k}}{x\\ln ${b}}$`, `Put $x = ${a}$ and simplify: $\\dfrac{${fmt.Q(k, a).n}}{${k1(fmt.Q(k, a).d)}\\ln ${b}}$`),
    ] };
  });
  G("t5-vary-constants-in-inverse-trig-integral", "constants-in-standard-form", 1, "5.15", "standard-integrals inverse-trig-derivatives", "Find the constants in the integral of an inverse trigonometric type", ({ rng }) => {
    const { a, t, k } = until(() => { const a = rng.int(2, 9), t = rng.bool(), k = rng.int(1, 12); return { a, t, k }; }), p = t ? fmt.Q(k, a) : fmt.Q(k, 1);
    return { params: { a, t, k }, stem: t ? `It is given that $${INT(null, null, `\\dfrac{${k}}{${a * a} + x^{2}}`)} = p\\arctan(qx) + C$, where $p$ and $q$ are positive constants.` : `It is given that $${INT(null, null, `\\dfrac{${k}}{\\sqrt{${a * a} - x^{2}}}`)} = p\\arcsin(qx) + C$, where $p$ and $q$ are positive constants.`, parts: [
      P("Write down the value of $q$.", 1, ans.frac(1, a), `Here $a^{2} = ${a * a}$, so $a = ${a}$. The function is $${t ? "\\arctan" : "\\arcsin"}\\left(\\dfrac{x}{${a}}\\right)$.`),
      P("Write down the value of $p$.", 1, ans.frac(p.n, p.d), t ? `The standard result has the factor $\\dfrac{1}{${a}}$: $p = ${k} \\times \\dfrac{1}{${a}}${k === 1 || p.d === 1 || p.n !== k ? ` = ${frac(p.n, p.d)}` : ` = ${frac(p.n, p.d)}`}$` : `The standard result has the factor $1$, so $p = ${k}$.`),
    ] };
  });
  G("t5-vary-gradient-of-tan-or-sec", "exact-gradient-at-angle", 1, "5.15", "trig-derivatives linear-composites", "Find the exact gradient of a trigonometric curve at an angle", ({ rng }) => {
    const b = rng.int(1, 5), k = rng.int(1, 6), [n, d] = rng.pick([[1, 6], [1, 4], [1, 3]]), S = sinAt(n, d), C = cosAt(n, d), c2 = fmt.Q(C[2] ** 2, C[0] ** 2 * C[1]), s2 = fmt.Q(S[2] ** 2, S[0] ** 2 * S[1]), t = rng.int(0, 1), q = t ? s2 : c2, val = (t ? -1 : 1) * k * b, r = fmt.Q(val * q.n, q.d), name = t ? "\\cot" : "\\tan", dn = t ? "\\operatorname{cosec}^{2}" : "\\sec^{2}", x = piFrac(n, d * b), X = b === 1 ? "x" : `(${b}x)`;
    return { params: { b, k, n, d, t }, stem: `Let $f(x) = ${k1(k)}${name} ${X}$, where $0 < x < ${piFrac(1, 2 * b)}$ and $x$ is in radians.`, parts: [
      P(`Find the exact value of $f'\\left(${x}\\right)$.`, 2, ans.frac(r.n, r.d), `$f'(x) = ${k1(val)}${dn} ${X}$`, `At $x = ${x}$, $${dn} ${X} = ${frac(q.n, q.d)}$, so the gradient is $${frac(r.n, r.d)}$.`),
    ] };
  });
  G("t5-vary-area-under-power-curve", "exact-area-any-base", 2, "5.15", "exp-log-base-derivatives standard-integrals", "Integrate an exponential function with any base", ({ rng }) => {
    const b = rng.int(2, 7), p = rng.int(0, 2), q = p + rng.int(1, b > 4 ? 2 : 3), k = until(() => rng.int(1, 6), (k) => k !== b), N = k * (b ** q - b ** p), pw = (n) => (n < 2 ? num(b ** n) : `${b}^{${n}}`);
    return { params: { b, p, q, k }, stem: `The region between the curve $y = ${k === 1 ? "" : `${k} \\times `}${b}^{x}$, the $x$-axis and the lines $x = ${p}$ and $x = ${q}$ has area $\\dfrac{A}{\\ln ${b}}$.`, parts: [
      P("Find the value of $A$.", 3, ans.int(N), `The derivative of $${b}^{x}$ is $${b}^{x}\\ln ${b}$, so an antiderivative of $${b}^{x}$ is $\\dfrac{${b}^{x}}{\\ln ${b}}$.`, `The area is $\\dfrac{1}{\\ln ${b}}\\left(${k === 1 ? "" : `${k} \\times `}${pw(q)} - ${k === 1 ? "" : `${k} \\times `}${pw(p)}\\right)$.`, `$A = ${num(k * b ** q)} - ${k * b ** p} = ${num(N)}$`),
    ] };
  });
  G("t5-vary-complete-square-then-arctan", "definite-integral", 2, "5.15", "standard-integrals linear-composites", "Complete the square and integrate to an inverse tangent", ({ rng }) => {
    const p = rng.pick(NZ(-6, 6)), q = rng.int(1, 6), k = rng.int(1, 8), c = [1, 2 * p, p * p + q * q], v = fmt.Q(k, 4 * q);
    return { params: { p, q, k }, stem: `Let $f(x) = \\dfrac{${k}}{${poly(c)}}$.`, parts: [
      P(`Find the exact value of $${INT(num(-p), num(-p + q), "f(x)")}$.`, 4, ans.exact((k * Math.PI) / (4 * q), piFrac(v.n, v.d)), `Complete the square: $${poly(c)} = (x ${signed(p)})^{2} + ${q * q}$`, `An antiderivative is $${v.n && q === 1 ? k1(k) : frac(k, q) === "1" ? "" : frac(k, q)}\\arctan${q === 1 ? `(x ${signed(p)})` : `\\left(\\dfrac{x ${signed(p)}}{${q}}\\right)`}$.`, `At the upper limit $\\arctan 1 = \\dfrac{\\pi}{4}$, and at the lower limit $\\arctan 0 = 0$.`, `The integral is $${piFrac(v.n, v.d)}$.`),
    ] };
  });
  G("t5-vary-point-with-given-gradient", "x-from-gradient", 2, "5.15", "inverse-trig-derivatives linear-composites", "Find where an inverse tangent curve has a given gradient", ({ rng }) => {
    const { k, m, x, t } = until(() => { const k = rng.int(1, 9), r = rng.int(1, 5), s = rng.int(1, 4), t = rng.int(1, 4), m = fmt.Q(t * k * s * s, s * s + r * r), x = fmt.Q(r, k * s); return gcd(r, s) === 1 && { k, m, x, t }; });
    return { params: { k, t, m: m.n / m.d }, stem: `Let $f(x) = ${k1(t)}\\arctan${k === 1 ? " x" : `(${k}x)`}$. The gradient of the graph of $f$ is $${frac(m.n, m.d)}$ at two points.`, parts: [
      P("Find the positive value of $x$ at one of these points.", 4, ans.frac(x.n, x.d), `$f'(x) = \\dfrac{${t * k}}{1 + ${k === 1 ? "" : k * k}x^{2}}$`, `$\\dfrac{${t * k}}{1 + ${k === 1 ? "" : k * k}x^{2}} = ${frac(m.n, m.d)}$, so $1 + ${k === 1 ? "" : k * k}x^{2} = ${frac(t * k * m.d, m.n)}$.`, `$x^{2} = ${frac(x.n ** 2, x.d ** 2)}$`, `The positive value is $x = ${frac(x.n, x.d)}$.`),
    ] };
  });
  G("t5-vary-viewing-angle", "angle-maximum-and-rate", 4, "5.15", "inverse-trig-derivatives linear-composites", "Find the best place to look at a screen", ({ rng }) => {
    const { a, b, x0, th, xm, r } = until(() => { const a = rng.int(5, 30) / 10, b = a + rng.int(15, 60) / 10, x0 = rng.int(4, 15), th = Math.atan(b / x0) - Math.atan(a / x0), xm = Math.sqrt(a * b), r = -b / (x0 * x0 + b * b) + a / (x0 * x0 + a * a); return Math.abs(xm - x0) > 0.7 && x0 > xm && [th, xm, r].every(safe) && { a, b: Math.round(b * 10) / 10, x0, th, xm, r }; });
    return { params: { a, b, x0 }, stem: `The bottom of a cinema screen is $${num(a)}$ metres above the eyes of a visitor, and the top is $${num(b)}$ metres above them. The visitor sits at a horizontal distance of $x$ metres from the wall with the screen. The angle between the lines from the eyes to the top and to the bottom is $\\theta = \\arctan\\left(\\dfrac{${num(b)}}{x}\\right) - \\arctan\\left(\\dfrac{${num(a)}}{x}\\right)$ radians.`, parts: [
      P(`Find $\\theta$ when $x = ${x0}$. Give your answer to three significant figures.`, 1, ans.sf(th), `$\\theta = ${sf(th)}$ radians`),
      P(`Find $${D("\\theta", "x")}$ when $x = ${x0}$. Give your answer to three significant figures.`, 3, ans.sf(r), `The derivative of $\\arctan\\left(\\dfrac{c}{x}\\right)$ is $-\\dfrac{c}{x^{2} + c^{2}}$.`, `$${D("\\theta", "x")} = -\\dfrac{${num(b)}}{${x0}^{2} + ${num(b)}^{2}} + \\dfrac{${num(a)}}{${x0}^{2} + ${num(a)}^{2}} = ${sf(r)}$`),
      P("Find the distance $x$ for which $\\theta$ is greatest. Give your answer in metres to three significant figures.", 2, ans.sf(xm), `Solve $${D("\\theta", "x")} = 0$ on a GDC, or find the maximum on the graph.`, `$x = ${sf(xm)}$ metres`),
    ] };
  }, { rep: "words" });
  G("t5-vary-leak-with-halving-rate", "amount-time-and-limit", 4, "5.15", "exp-log-base-derivatives standard-integrals", "Integrate a rate that is an exponential function with any base", ({ rng }) => {
    const { A, b, c, T, Q, L, M, t } = until(() => { const A = rng.int(20, 90), b = rng.pick([2, 3, 4, 5]), c = rng.int(3, 12), T = rng.int(4, 15), L = (A * c) / Math.log(b), Q = L * (1 - b ** (-T / c)), M = 5 * Math.round((L * rng.int(5, 9)) / 50), t = -c * Math.log(1 - M / L) / Math.log(b); return [Q, L, t].every(safe) && Math.abs(t - T) > 1 && M < L * 0.95 && Q < L * 0.93 && { A, b, c, T, Q, L, M, t }; });
    return { params: { A, b, c, T, M }, stem: `Water leaks from a tank at a rate of $R(t) = ${A} \\times ${b}^{-\\frac{t}{${c}}}$ litres per hour, where $t \\ge 0$ is the time in hours after the leak starts.`, parts: [
      P(`Find how much water leaks out in the first $${T}$ hours. Give your answer in litres to three significant figures.`, 2, ans.sf(Q), `$${INT(0, T, "R(t)", "t")} = ${sf(Q)}$ on a GDC`),
      P(`Find the time at which $${M}$ litres have leaked out. Give your answer in hours to three significant figures.`, 3, ans.sf(t), `An antiderivative of $R$ is $-\\dfrac{${num(A * c)}}{\\ln ${b}} \\times ${b}^{-\\frac{t}{${c}}}$.`, `Solve $\\dfrac{${num(A * c)}}{\\ln ${b}}\\left(1 - ${b}^{-\\frac{t}{${c}}}\\right) = ${M}$.`, `$t = ${sf(t)}$ hours`),
      P("The leak is never repaired. Find the limit of the total amount of water that leaks out. Give your answer in litres to three significant figures.", 2, ans.sf(L), `As $t \\to \\infty$, $${b}^{-\\frac{t}{${c}}} \\to 0$.`, `The limit is $\\dfrac{${num(A * c)}}{\\ln ${b}} = ${sf(L)}$ litres.`),
    ] };
  }, { rep: "words" });
})(typeof window !== "undefined" ? window : globalThis);
