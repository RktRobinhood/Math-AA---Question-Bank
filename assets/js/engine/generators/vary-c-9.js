/* More ways of practising AA HL subtopics, part 9: substitution, by parts, volumes, differential equations and Maclaurin series.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-c-9.mjs, same ids. */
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

  // a sum of terms with fraction coefficients: fp([[n, d, "x"], ...])
  const fp = (t) => t.filter(([n]) => n).map(([n, d, b], i) => { const q = fmt.Q(n, d), m = q.d === 1 && Math.abs(q.n) === 1 && b ? b : `${frac(Math.abs(q.n), q.d)}${b}`; return (q.n < 0 ? (i ? " - " : "-") : i ? " + " : "") + m; }).join("") || "0";
  const ex = (a, x = "x") => `${EX}^{${coef(a, x)}}`, X = (n) => (n === 0 ? "" : n === 1 ? "x" : `x^{${n}}`), dyx = D("y", "x");
  // a exact multiple of pi: n pi / d
  const pq = (n, d) => { const q = fmt.Q(n, d); return ans.exact((q.n * Math.PI) / q.d, pt_(q)); }, pt_ = (q) => piFrac(q.n, q.d);

  const rt = (n) => rq(1, n, 1);

  // ======== 5.16 ========
  G("t5-vary-choose-u-for-parts", "choose-parts", 1, "5.16", "by-parts", "Choose u and v' for integration by parts", ({ rng }) => {
    const a = rng.int(2, 9), n = rng.int(1, 4), k = rng.int(0, 3), [f, g, why] = [[X(n), ex(a), "Differentiating the power of $x$ makes it simpler, and the exponential function is easy to integrate."], [X(n), `\\cos(${a}x)`, "Differentiating the power of $x$ makes it simpler, and the cosine function is easy to integrate."], [`\\ln(${a}x)`, X(n), "The derivative of the logarithm is a simple power, and the power of $x$ is easy to integrate."], ["\\arctan x", X(n), "The derivative of $\\arctan x$ is a simple fraction, but its integral is not a standard result."]][k], dvx = D("v", "x"), T = (u, v) => `$u = ${u}$ and $${dvx} = ${v}$`, whole = k < 2 ? `${f}${g}` : `${g}${f}`;
    return { params: { a, n, k }, stem: `The integral $${INT(null, null, whole)}$ is found with integration by parts.`, parts: [
      P("Which choice is the best first step?", 1, ans.choice(rng, O("ok", T(f, g)), [O("swap", T(g, f), "The new integral would be harder than the first one."), O("all", T(whole, "1"), "The derivative of the whole product makes the new integral harder."), O("one", T("1", whole), "This needs the integral that we want to find.")]), why, `So $u = ${f}$ and $${dvx} = ${g}$.`),
    ] };
  });
  G("t5-vary-constant-after-substitution", "outside-constant", 1, "5.16", "given-substitution", "Find the constant that a substitution puts outside an integral", ({ rng }) => {
    const { m, p, c, b, k, n } = until(() => ({ m: rng.int(1, 3), p: rng.int(1, 4), c: rng.pick(NZ(-9, 9)), b: rng.int(1, 12), k: rng.int(0, 3), n: rng.int(3, 9) })), N = m + 1, q = fmt.Q(b, p * N), u = `${coef(p, X(N))} ${signed(c)}`, F = [(s) => `(${s})^{${n}}`, (s) => `\\sqrt{${s}}`, (s) => `\\cos(${s})`, (s) => `${EX}^{${s}}`][k];
    return { params: { m, p, c, b, k, n }, stem: `The substitution $u = ${u}$ gives $${INT(null, null, `${coef(b, X(m))}${F(u)}`)} = k${INT(null, null, F("u").replace("(u)^", "u^"), "u")}$, where $k$ is a constant.`, parts: [
      P("Find the value of $k$.", 2, ans.frac(q.n, q.d), `$${D("u", "x")} = ${coef(p * N, X(m))}$`, `$${coef(b, X(m))}\\,\\mathrm{d}x = ${frac(q.n, q.d) === "1" ? "" : `${frac(q.n, q.d)}\\,`}\\mathrm{d}u$, so $k = ${frac(q.n, q.d)}$.`),
    ] };
  });
  G("t5-vary-spot-the-substitution", "choose-substitution", 1, "5.16", "given-substitution", "Choose a substitution that makes an integral simple", ({ rng }) => {
    const a = rng.int(2, 9), n = rng.int(3, 8), [f, u, ws, dn] = rng.pick([
      [`\\dfrac{\\ln x}{x}`, "\\ln x", ["x \\ln x", "\\dfrac{1}{x}", "x^{2}"], "\\dfrac{1}{x}"],
      [`\\dfrac{(\\ln x)^{${n}}}{${a}x}`, "\\ln x", ["x \\ln x", `${a}x`, "\\dfrac{1}{x}"], "\\dfrac{1}{x}"],
      [`\\sin x\\cos^{${n}}x`, "\\cos x", ["\\sin x", `\\sin x\\cos x`, "\\tan x"], "-\\sin x"],
      [`\\cos x\\,${EX}^{${a}\\sin x}`, "\\sin x", ["\\cos x", `${EX}^{\\cos x}`, "\\tan x"], "\\cos x"],
      [`\\sec^{2}x\\tan^{${n}}x`, "\\tan x", ["\\cos x", "\\sec x", "\\sin x"], "\\sec^{2} x"],
      [`\\dfrac{${EX}^{x}}{(${EX}^{x} + ${a})^{${n}}}`, `${EX}^{x} + ${a}`, [`${EX}^{2x}`, `\\dfrac{1}{${EX}^{x}}`, `x + ${a}`], `${EX}^{x}`],
    ]);
    return { params: { a, n, f }, stem: `Consider the integral $${INT(null, null, f)}$.`, parts: [
      P(`Which substitution changes this integral into the form $${f.startsWith("\\cos x") ? `k\\displaystyle\\int \\mathrm{e}^{mu}` : "k\\displaystyle\\int u^{m}"}\\,\\mathrm{d}u$, where $k$ and $m$ are constants?`, 1, ans.choice(rng, O(u, `$u = ${u}$`), ws.map((w) => O(w, `$u = ${w}$`, "With this substitution the integral does not get the required form."))), `The derivative of $${u}$ is $${dn}$.`, "This is a factor of the function in the integral, up to a constant, and the rest depends only on $u$."),
    ] };
  });
  G("t5-vary-mistake-in-parts", "wrong-line-and-correct-value", 1, "5.16", "by-parts", "Find the mistake in an integration by parts", ({ rng }) => {
    const a = rng.int(2, 6), c = until(() => rng.int(1, 9), (v) => gcd(v, a) === 1), b = rng.int(0, 2), S = `\\sin(${a}x)`, Cc = `\\cos(${a}x)`, F = (s, t) => `\\dfrac{${c === 1 ? "" : c}x}{${a}}${S} ${s} ${t}${Cc} + C`, qa = frac(c, a * a) === "1" ? "" : frac(c, a * a);
    const R = [["$1$", `$u = ${coef(c, "x")}$ and $${D("v", "x")} = ${Cc}$`], ["$2$", b === 0 ? `$${D("u", "x")} = ${c}$ and $v = ${a}${S}$` : `$${D("u", "x")} = ${c}$ and $v = \\dfrac{1}{${a}}${S}$`], ["$3$", b === 0 ? `$${a * c}x${S} - ${INT(null, null, `${a * c}${S}`)}$` : b === 1 ? `$\\dfrac{${c === 1 ? "" : c}x}{${a}}${S} + ${INT(null, null, `${frac(c, a) === "1" ? "" : frac(c, a)}${S}`)}$` : `$\\dfrac{${c === 1 ? "" : c}x}{${a}}${S} - ${INT(null, null, `${frac(c, a) === "1" ? "" : frac(c, a)}${S}`)}$`], ["$4$", b === 0 ? `$${a * c}x${S} + ${coef(c, Cc)} + C$` : `$${F("-", qa)}$`]], W = [2, 3, 4][b];
    return { params: { a, c, b }, stem: `A student finds $${INT(null, null, `${coef(c, "x")}${Cc}`)}$ in four lines. One line contains the first mistake.`, table: { head: ["Line", "Working"], rows: R }, parts: [
      P("In which line is the first mistake?", 2, ans.choice(rng, O(W, `Line $${W}$`), [1, 2, 3, 4].filter((l) => l !== W).map((l) => O(l, `Line $${l}$`, "Check each line by differentiating or by using the formula again."))), [`The integral of $${Cc}$ is $\\dfrac{1}{${a}}${S}$, not $${a}${S}$.`, "The formula has a minus sign before the new integral.", `The integral of $${S}$ is $-\\dfrac{1}{${a}}${Cc}$, so the last term must be positive.`][b], `The correct result is $${F("+", qa)}$.`),
    ] };
  }, { rep: "table" });
  G("t5-vary-parts-from-table-values", "integral-from-values", 2, "5.16", "by-parts", "Use integration by parts with a function given by values", ({ rng }) => {
    const [a, b] = rng.sample([0, 1, 2, 3, 4, 5, 6], 2).sort((x, y) => x - y), fa = rng.int(-6, 9), fb = rng.int(-6, 9), S = rng.pick(NZ(-9, 15)), k = rng.int(2, 5), v = b * fb - a * fa - S;
    return { params: { a, b, fa, fb, S, k }, stem: `The function $f$ has a continuous derivative. It is given that $f(${a}) = ${num(fa)}$, $f(${b}) = ${num(fb)}$ and $${INT(a, b, "f(x)")} = ${num(S)}$.`, parts: [
      P(`Find the value of $${INT(a, b, "xf'(x)")}$.`, 3, ans.int(v), `Use integration by parts with $u = x$ and $${D("v", "x")} = f'(x)$: $\\left[xf(x)\\right]_{${a}}^{${b}} - ${INT(a, b, "f(x)")}$`, `$= ${b} \\times ${paren(fb)} - ${a} \\times ${paren(fa)} - ${paren(S)}$`, `$= ${num(v)}$`),
      P(`Hence find the value of $${INT(a, b, `(${k}x + 1)f'(x)`)}$.`, 1, ans.int(k * v + fb - fa), `$${k} \\times ${paren(v)} + \\left(f(${b}) - f(${a})\\right) = ${num(k * v)} ${fb === fa ? "+ 0" : signed(fb - fa)} = ${num(k * v + fb - fa)}$`),
    ] };
  });
  G("t5-vary-substitution-for-unknown-function", "transformed-integrals", 2, "5.16", "given-substitution change-limits", "Use substitution with an unknown function", ({ rng }) => {
    const a = rng.int(2, 5), m = rng.int(1, 6), A = rng.pick(NZ(-12, 20)), c = rng.int(1, 9), n = rng.int(2, 4), k = rng.int(1, 9), U = a * m, V_ = m ** n > 90 ? 2 : n, M = m ** V_, q = fmt.Q(A, a), r = fmt.Q(k * A, V_), t = rng.bool();
    return { params: { a, U: t ? U : M, A, c, n: V_, k, t, m }, stem: `The function $f$ is continuous and $${INT(0, t ? U : M, "f(x)")} = ${num(A)}$.`, parts: [
      t ? P(`Find the value of $${INT(0, m, `f(${a}x)`)}$.`, 2, ans.frac(q.n, q.d), `Let $u = ${a}x$, so $\\mathrm{d}u = ${a}\\,\\mathrm{d}x$. The limits become $0$ and $${U}$.`, `The integral is $\\dfrac{1}{${a}} \\times ${paren(A)} = ${frac(q.n, q.d)}$.`) : P(`Find the value of $${INT(0, m, `${coef(k, X(V_ - 1))}f(x^{${V_}})`)}$.`, 2, ans.frac(r.n, r.d), `Let $u = x^{${V_}}$, so $\\mathrm{d}u = ${V_}${X(V_ - 1)}\\,\\mathrm{d}x$. The limits become $0$ and $${M}$.`, `The integral is $${frac(k, V_)} \\times ${paren(A)} = ${frac(r.n, r.d)}$.`),
      P(`Find the value of $${INT(c, (t ? U : M) + c, `f(x - ${c})`)}$.`, 1, ans.int(A), `Let $u = x - ${c}$. The limits become $0$ and $${t ? U : M}$, so the value is still $${num(A)}$.`),
    ] };
  });
  G("t5-vary-limit-of-integration-by-substitution", "unknown-upper-limit", 2, "5.16", "given-substitution change-limits", "Find an upper limit of integration with a substitution", ({ rng }) => {
    const c = rng.int(1, 12), m = rng.int(2, 6), k = rng.int(1, 4), t = rng.bool(), N = t ? c * (m - 1) : c * (m * m - 1);
    return { params: { c, m, k, t }, stem: `It is given that $${INT(0, "a", `\\dfrac{${coef(t ? 2 * k : k, "x")}}{x^{2} + ${c}}`)} = ${k1(k)}\\ln ${m}$, where $a > 0$.`, parts: [
      P("Find the exact value of $a$.", 4, ans.exact(Math.sqrt(N), rt(N)), `Let $u = x^{2} + ${c}$, so $\\mathrm{d}u = 2x\\,\\mathrm{d}x$. The limits become $${c}$ and $a^{2} + ${c}$.`, `The integral is $${t ? k1(k) : k === 2 ? "" : frac(k, 2)}\\ln\\left(\\dfrac{a^{2} + ${c}}{${c}}\\right)$.`, `$\\dfrac{a^{2} + ${c}}{${c}} = ${t ? m : `${m}^{2} = ${m * m}`}$, so $a^{2} = ${N}$.`, `$a$ is positive, so $a = ${rt(N)}$.`),
    ] };
  });
  G("t5-vary-root-inside-exponential", "limits-then-exact-integral", 3, "5.16", "given-substitution change-limits by-parts", "Use a substitution and then integration by parts", ({ rng }) => {
    const b = rng.int(1, 4), m = rng.int(1, 3), k = rng.int(1, 6), U = b * m, C = 2 * k * b * b;
    const val = C * ((m - 1) * Math.exp(m) + 1), tex = m === 1 ? num(C) : `${num(C)}(${m === 2 ? "" : m - 1}${EX}^{${m}} + 1)`, e = b === 1 ? "u" : `\\frac{u}{${b}}`, ee = b === 1 ? "\\sqrt{x}" : `\\frac{\\sqrt{x}}{${b}}`;
    return { params: { b, m, k }, stem: `Let $J = ${INT(0, U * U, `${k1(k)}${EX}^{${ee}}`)}$. The substitution $u = \\sqrt{x}$ is used.`, parts: [
      P("Write down the new upper limit of the integral.", 1, ans.int(U), `When $x = ${U * U}$, $u = ${U}$.`),
      P("Find the exact value of $J$.", 6, ans.exact(val, tex), `$x = u^{2}$, so $\\mathrm{d}x = 2u\\,\\mathrm{d}u$ and $J = ${INT(0, U, `${2 * k}u${EX}^{${e}}`, "u")}$.`, `Integrate by parts with $${2 * k}u$ and $${EX}^{${e}}$: $J = \\left[${2 * k * b}u${EX}^{${e}}\\right]_{0}^{${U}} - ${INT(0, U, `${2 * k * b}${EX}^{${e}}`, "u")}$`, `$= ${2 * k * b * U === 1 ? "" : 2 * k * b * U}${EX}${m === 1 ? "" : `^{${m}}`} - ${C}(${EX}${m === 1 ? "" : `^{${m}}`} - 1)$`, `$= ${tex}$`),
    ] };
  });
  G("t5-vary-signal-energy", "integral-half-and-limit", 4, "5.16", "by-parts", "Study the area under the product of t and an exponential function", ({ rng }) => {
    const { A, b, T, Q, h, L } = until(() => { const A = rng.int(2, 30), b = rng.int(12, 60) / 10, T = rng.int(3, 14), F = (t) => A * b * b * (1 - (1 + t / b) * Math.exp(-t / b)), L = A * b * b, Q = F(T); let lo = 0, hi = 60 * b; for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2; if (F(m) < L / 2) lo = m; else hi = m; } return Math.abs(T - lo) > 0.5 && Q < 0.97 * L && [Q, lo, L].every(safe) && { A, b, T, Q, h: lo, L }; }), E1 = `${EX}^{-\\frac{t}{${num(b)}}}`;
    return { params: { A, b, T }, stem: `The power of a radio signal, in watts, is $p(t) = ${A}t${E1}$, where $t \\ge 0$ is the time in seconds. The energy sent in the first $T$ seconds, in joules, is $W(T) = ${INT(0, "T", "p(t)", "t")}$.`, parts: [
      P(`Find $W(${T})$. Give your answer to three significant figures.`, 1, ans.sf(Q), `$W(${T}) = ${sf(Q)}$ on a GDC`),
      P("Use integration by parts to find the limit of $W(T)$ as $T \\to \\infty$. Give your answer to three significant figures.", 4, ans.sf(L), `$W(T) = \\left[-${num(Math.round(A * b * 10) / 10)}t${E1}\\right]_{0}^{T} + ${INT(0, "T", `${num(Math.round(A * b * 10) / 10)}${E1}`, "t")}$`, `The integral is $\\left[-${num(Math.round(A * b * b * 100) / 100)}${E1}\\right]_{0}^{T}$.`, "All the terms with $T$ tend to $0$ as $T \\to \\infty$.", `The limit is $${A} \\times ${num(b)}^{2} = ${sf(L)}$.`),
      P("Find the time by which half of this limiting energy has been sent. Give your answer in seconds to three significant figures.", 2, ans.sf(h), `Solve $W(T) = ${sf(L / 2, 5)}$ on a GDC.`, `$T = ${sf(h)}$ seconds`),
    ] };
  }, { rep: "words" });
  G("t5-vary-area-under-logarithm", "area-and-two-unknown-limits", 4, "5.16", "by-parts", "Find areas and limits with the integral of a logarithm", ({ rng }) => {
    const { k, c, S, M, p, H, q } = until(() => { const k = rng.int(2, 9), c = rng.int(2, 9), F = (p) => k * (p * Math.log(p) - p + 1), S = F(c), M = rng.int(3, 60), solve = (g, l, h) => { for (let i = 0; i < 90; i++) { const m = (l + h) / 2; if (g(m) < 0) l = m; else h = m; } return l; }, p = solve((x) => F(x) - M, 1, 200), H = rng.int(2, 3 * k) / 2, q = solve((x) => F(x) / (x - 1) - H, 1.0001, 400); return Math.abs(p - c) > 0.4 && q < 60 && [S, p, q].every(safe) && { k, c, S, M, p, H, q }; });
    return { params: { k, c, M, H }, stem: `Let $f(x) = ${k}\\ln x$ for $x \\ge 1$. The area between the graph of $f$ and the $x$-axis from $x = 1$ to $x = a$ is $S(a)$.`, parts: [
      P(`The integral of $f$ is $${k}x\\ln x + mx + C$. Use integration by parts to find the value of $m$.`, 2, ans.int(-k), `Take $u = \\ln x$ and $${D("v", "x")} = ${k}$: $${k}x\\ln x - ${INT(null, null, `${k}x \\times \\dfrac{1}{x}`)}$`, `$= ${k}x\\ln x - ${k}x + C$, so $m = -${k}$.`),
      P(`Find $S(${c})$. Give your answer to three significant figures.`, 1, ans.sf(S), `$${k}(${c}\\ln ${c} - ${c} + 1) = ${sf(S)}$`),
      P(`Find the value of $a$ for which $S(a) = ${M}$. Give your answer to three significant figures.`, 2, ans.sf(p), `Solve $${k}(a\\ln a - a + 1) = ${M}$ on a GDC.`, `$a = ${sf(p)}$`),
      P(`A rectangle has its base on the $x$-axis from $x = 1$ to $x = a$, and its height is $${num(H)}$. Its area is equal to $S(a)$. Find the value of $a$. Give your answer to three significant figures.`, 2, ans.sf(q), `Solve $${k}(a\\ln a - a + 1) = ${num(H)}(a - 1)$ on a GDC, where $a > 1$.`, `$a = ${sf(q)}$`),
    ] };
  });

  // ======== 5.17 ========
  G("t5-vary-choose-volume-about-y-axis", "choose-volume-integral", 1, "5.17", "volume-y-axis rearrange-for-x", "Choose the integral for a rotation about the y-axis", ({ rng }) => {
    const a = rng.int(1, 6), b = rng.int(1, 9), p = rng.int(1, 3), l = a * p * p + b, k = `${coef(a, "x^{2}")} + ${b}`, r = a === 1 ? `(y - ${b})` : `\\dfrac{y - ${b}}{${a}}`, T = (lo, hi, f, v) => `$\\pi${INT(lo, hi, f, v)}$`, sqr = a === 1 ? `(y - ${b})^{2}` : `\\left(${r}\\right)^{2}`;
    return { params: { a, b, p }, stem: `The region between the curve $y = ${k}$, where $x \\ge 0$, the $y$-axis and the line $y = ${l}$ is rotated through $2\\pi$ radians about the $y$-axis.`, parts: [
      P("Which integral gives the volume of the solid?", 2, ans.choice(rng, O("ok", T(b, l, r, "y")), [O("xlim", T(0, p, r, "y"), "These limits are values of $x$, but the integral is with respect to $y$."), O("sq", T(b, l, sqr, "y"), `The curve gives $x^{2}$ directly, so it must not be squared again.`), O("xax", T(0, p, `(${k})^{2}`, "x"), "This is a rotation about the $x$-axis.")]), `The volume is $\\pi$ times the integral of $x^{2}$ with respect to $y$.`, `$x^{2} = ${r.replace(/^\((.*)\)$/, "$1")}$, and $y$ goes from $${b}$ to $${l}$.`),
    ] };
  });
  G("t5-vary-new-limits-on-y-axis", "limits-on-y-axis", 1, "5.17", "area-y-axis rearrange-for-x", "Rewrite a curve and its end points for integration along the y-axis", ({ rng }) => {
    const { k, c, x0, x1, a } = until(() => { const k = rng.int(0, 2), c = rng.pick(NZ(-6, 9)), a = rng.int(2, 6), x0 = rng.int(0, 3), x1 = x0 + rng.int(1, 3); return { k, c, x0, x1, a }; }), f = [(x) => x ** 3 + c, (x) => a * x + c, (x) => 2 ** x + c][k], s = [`x^{3} ${signed(c)}`, `${a}x ${signed(c)}`, `2^{x} ${signed(c)}`][k];
    return { params: { k, c, x0, x1, a }, stem: `The part of the curve $y = ${s}$ from $x = ${x0}$ to $x = ${x1}$ and two horizontal lines through its end points make a region next to the $y$-axis. Its area is $\\displaystyle\\int_{p}^{q} x\\,\\mathrm{d}y$.`, parts: [
      P("Write down the value of $p$.", 1, ans.int(f(x0)), `$p$ is the value of $y$ at $x = ${x0}$, which is $${num(f(x0))}$.`),
      P("Write down the value of $q$.", 1, ans.int(f(x1)), `$q$ is the value of $y$ at $x = ${x1}$, which is $${num(f(x1))}$.`),
    ] };
  });
  G("t5-vary-cone-by-rotation", "volume-of-cone-or-frustum", 1, "5.17", "volume-x-axis", "Find the volume when a line segment is rotated", ({ rng }) => {
    const { m, h, q } = until(() => { const m = fmt.Q(rng.int(1, 6), rng.int(1, 4)), h = rng.int(2, 9), q = fmt.Q(m.n * m.n * h ** 3, 3 * m.d * m.d); return q.d < 20 && q.n < 1000 && { m, h, q }; }), s = frac(m.n, m.d) === "1" ? "x" : `${frac(m.n, m.d)}x`, sq2 = fmt.Q(m.n * m.n, m.d * m.d);
    return { params: { m: m.n / m.d, h }, stem: `The region between the line $y = ${s}$, the $x$-axis and the line $x = ${h}$ is rotated through $2\\pi$ radians about the $x$-axis.`, parts: [
      P("Find the exact volume of the solid.", 2, pq(q.n, q.d), `$\\pi${INT(0, h, `${frac(sq2.n, sq2.d) === "1" ? "" : frac(sq2.n, sq2.d)}x^{2}`)} = \\pi\\left[${frac(sq2.n, 3 * sq2.d) === "1" ? "" : frac(sq2.n, 3 * sq2.d)}x^{3}\\right]_{0}^{${h}}$`, `$= ${pt_(q)}$, which agrees with the formula for a cone.`),
    ] };
  });
  G("t5-vary-stretch-changes-volume", "volumes-after-stretch", 1, "5.17", "volume-x-axis", "Find how a stretch of a graph changes a volume of revolution", ({ rng }) => {
    const { W, a, k, m } = until(() => ({ W: rng.int(2, 15), a: rng.int(1, 9), k: rng.int(2, 6), m: rng.int(2, 6) }), (v) => v.k !== v.m);
    return { params: { W, a, k, m }, stem: `The region between the graph of $y = f(x)$, the $x$-axis and the lines $x = 0$ and $x = ${a}$ is rotated through $2\\pi$ radians about the $x$-axis. The volume of the solid is $${W}\\pi$.`, parts: [
      P(`Find the volume when $y = ${k}f(x)$ is used, with the same lines.`, 1, pq(W * k * k, 1), `The volume uses $y^{2}$, so it is multiplied by $${k}^{2} = ${k * k}$: $${pt_(fmt.Q(W * k * k, 1))}$`),
      P(`Find the volume when $y = f\\left(\\dfrac{x}{${m}}\\right)$ is used, with the lines $x = 0$ and $x = ${a * m}$.`, 1, pq(W * m, 1), `The solid is $${m}$ times as long, with the same radii: $${pt_(fmt.Q(W * m, 1))}$`),
    ] };
  });
  G("t5-vary-length-from-volume", "limit-from-volume", 2, "5.17", "volume-x-axis", "Find a limit of integration from a volume of revolution", ({ rng }) => {
    const { c, a, b, q } = until(() => { const c = rng.int(1, 8), b = rng.int(0, 5), a = rng.int(2, 9), q = fmt.Q(c * a * a + 2 * b * a, 2); return { c, a, b, q }; }), s = `${coef(c, "x")}${b ? ` + ${b}` : ""}`, Q2 = [c, 2 * b, -(c * a * a + 2 * b * a)], g = Q2.reduce((x, y) => gcd(x, Math.abs(y)), 0), W = Q2.map((x) => x / g);
    return { params: { c, b, v: q.n / q.d }, stem: `The region between the curve $y = \\sqrt{${s}}$, the $x$-axis, the $y$-axis and the line $x = a$, where $a > 0$, is rotated through $2\\pi$ radians about the $x$-axis. The volume of the solid is $${pt_(q)}$.`, parts: [
      P("Find the value of $a$.", 4, ans.int(a), `$\\pi${INT(0, "a", b ? `(${s})` : s)} = ${pt_(q)}$`, `$${frac(c, 2) === "1" ? "" : frac(c, 2)}a^{2}${b ? ` ${sb(b, "a")}` : ""} = ${frac(q.n, q.d)}$`, `$${poly(W, "a")} = 0$`, `The solutions are $${a}$ and $${frac(-(c * a + 2 * b), c)}$. $a$ is positive, so $a = ${a}$.`),
    ] };
  });
  G("t5-vary-area-with-x-as-function-of-y", "crossings-and-area", 2, "5.17", "area-y-axis", "Find an area next to the y-axis when x is given in terms of y", ({ rng }) => {
    const { k, p, q, S } = until(() => { const k = rng.int(1, 4), p = rng.int(-4, 3), q = p + rng.int(1, 5); return { k, p, q, S: fmt.Q(k * (q - p) ** 3, 6) }; }), c = [-k, k * (p + q), -k * p * q], F = fp([[-k, 3, "y^{3}"], [k * (p + q), 2, "y^{2}"], [-k * p * q, 1, "y"]]);
    return { params: { c, S: S.n / S.d }, stem: `The curve $x = ${poly(c, "y")}$ and the $y$-axis enclose a region.`, parts: [
      P("Find the greater $y$-coordinate of the points where the curve meets the $y$-axis.", 1, ans.int(q), `$x = 0$ gives $${poly([1, -(p + q), p * q], "y")} = 0$, so $y = ${num(p)}$ or $y = ${num(q)}$. The greater is $${num(q)}$.`),
      P("Find the exact area of the region.", 3, ans.frac(S.n, S.d), `The area is $${INT(num(p), num(q), `(${poly(c, "y")})`, "y")}$.`, `$= \\left[${F}\\right]_{${num(p)}}^{${num(q)}}$`, `$= ${frac(S.n, S.d)}$`),
    ] };
  });
  G("t5-vary-same-region-two-axes", "volumes-about-both-axes", 3, "5.17", "volume-between-curves volume-y-axis rearrange-for-x", "Rotate the same region about each axis", ({ rng }) => {
    const { a, k, p, u, v } = until(() => { const a = rng.int(1, 6), p = rng.int(1, 9), k = a * p, u = fmt.Q(2 * k * k * p ** 3, 15), v = fmt.Q(k * p ** 3, 6); return u.n < 10000 && { a, k, p, u, v }; }), A = coef(a, "x^{2}"), B = coef(k, "x"), H = k * p, kk = k * k, aa = a * a;
    return { params: { a, k }, stem: `The curve $y = ${A}$ and the line $y = ${B}$ enclose a region.`, parts: [
      P("Find the $x$-coordinate of the point, other than the origin, where the curve and the line meet.", 1, ans.int(p), `$${A} = ${B}$ and $x$ is not $0$, so $x = ${p}$.`),
      P("The region is rotated through $2\\pi$ radians about the $x$-axis. Find the exact volume of the solid.", 3, pq(u.n, u.d), `$\\pi${INT(0, p, `(${coef(kk, "x^{2}")} - ${coef(aa, "x^{4}")})`)} = \\pi\\left[${fp([[kk, 3, "x^{3}"], [-aa, 5, "x^{5}"]])}\\right]_{0}^{${p}}$`, `$= ${pt_(u)}$`),
      P("The region is rotated through $2\\pi$ radians about the $y$-axis instead. Find the exact volume of the solid.", 3, pq(v.n, v.d), `The curve gives $x^{2} = ${a === 1 ? "y" : `\\dfrac{y}{${a}}`}$ and the line gives $x^{2} = ${kk === 1 ? "y^{2}" : `\\dfrac{y^{2}}{${kk}}`}$. The region goes from $y = 0$ to $y = ${H}$.`, `$\\pi${INT(0, H, `\\left(${a === 1 ? "y" : `\\dfrac{y}{${a}}`} - ${kk === 1 ? "y^{2}" : `\\dfrac{y^{2}}{${kk}}`}\\right)`, "y")} = \\pi\\left[${fp([[1, 2 * a, "y^{2}"], [-1, 3 * kk, "y^{3}"]])}\\right]_{0}^{${H}}$`, `$= ${pt_(v)}$`),
    ] };
  });
  G("t5-vary-cap-of-a-sphere", "cap-volume-and-fraction", 3, "5.17", "volume-y-axis rearrange-for-x", "Find the volume of water in a bowl that is part of a sphere", ({ rng }) => {
    const { R, h, q, f } = until(() => { const R = rng.int(3, 12), h = rng.int(1, R - 1), q = fmt.Q(h * h * (3 * R - h), 3), f = fmt.Q(h * h * (3 * R - h), 2 * R ** 3); return q.n < 10000 && f.d < 1000 && { R, h, q, f }; });
    return { params: { R, h }, stem: `A bowl has the shape of a half sphere with radius $${R}$ cm. It is made by rotating the part of the circle $x^{2} + y^{2} = ${R * R}$ with $x \\ge 0$ and $y \\le 0$ through $2\\pi$ radians about the $y$-axis. The bowl holds water with a depth of $${h}$ cm at the centre.`, parts: [
      P("Write down the $y$-coordinate of the surface of the water.", 1, ans.int(h - R), `The lowest point of the bowl is at $y = -${R}$, so the surface is at $y = -${R} + ${h} = ${num(h - R)}$.`),
      P("Find the exact volume of the water, in cubic centimetres.", 4, pq(q.n, q.d), `The volume is $\\pi${INT(`-${R}`, num(h - R), `(${R * R} - y^{2})`, "y")}$.`, `$= \\pi\\left[${R * R}y - \\dfrac{1}{3}y^{3}\\right]_{-${R}}^{${num(h - R)}}$`, `$= ${pt_(q)}$`),
      P("Find the volume of the water as a fraction of the volume of the full bowl.", 1, ans.frac(f.n, f.d), `The full bowl holds $${pt_(fmt.Q(2 * R ** 3, 3))}$, so the fraction is $${frac(f.n, f.d)}$.`),
    ] };
  }, { rep: "words" });
  G("t5-vary-filling-a-curved-bowl", "volume-depth-and-rate", 4, ["5.17", "5.14"], "volume-y-axis rearrange-for-x AHL5.14.related-rates", "Fill a curved bowl at a constant rate", ({ rng }) => {
    const { a, H, h1, v1, r, t, h2, dh } = until(() => { const a = rng.pick([2, 3, 4, 6, 7, 8, 9]) / 10, H = rng.int(8, 20), h1 = rng.int(3, H - 2), v1 = (Math.PI * h1 * h1) / (2 * a), r = rng.int(5, 40), t = rng.int(4, 30), h2 = Math.sqrt((2 * a * r * t) / Math.PI), dh = (r * a) / (Math.PI * h2); return h2 < H - 0.5 && Math.abs(h2 - h1) > 0.5 && [v1, h2, dh].every(safe) && { a, H, h1, v1, r, t, h2, dh }; });
    return { params: { a, H, h1, r, t }, stem: `The curve $y = ${num(a)}x^{2}$, for $0 \\le y \\le ${H}$, is rotated through $2\\pi$ radians about the $y$-axis to make the inside of a bowl. Lengths are in centimetres. Water is poured into the empty bowl at a constant rate of $${r}$ cubic centimetres per second.`, parts: [
      P(`Find the volume of water when its depth is $${h1}$ cm. Give your answer in cubic centimetres to three significant figures.`, 2, ans.sf(v1), `$x^{2} = \\dfrac{y}{${num(a)}}$, so the volume is $\\pi${INT(0, h1, `\\dfrac{y}{${num(a)}}`, "y")} = ${sf(v1)}$.`),
      P(`Find the depth of the water after $${t}$ seconds. Give your answer in centimetres to three significant figures.`, 2, ans.sf(h2), `For a depth $h$ the volume is $\\dfrac{\\pi h^{2}}{${num(2 * a)}}$, and this equals $${r} \\times ${t} = ${num(r * t)}$.`, `$h = ${sf(h2)}$`),
      P(`Find the rate at which the depth is increasing after $${t}$ seconds, in centimetres per second. Give your answer to three significant figures.`, 2, ans.sf(dh), `$${D("V", "t")} = \\dfrac{\\pi h}{${num(a)}} \\times ${D("h", "t")}$`, `$${D("h", "t")} = \\dfrac{${r} \\times ${num(a)}}{\\pi \\times ${sf(h2, 5)}} = ${sf(dh)}$`),
    ] };
  }, { rep: "words" });
  G("t5-vary-glass-tube-with-waves", "outer-volume-and-glass", 4, "5.17", "volume-x-axis volume-between-curves", "Find the volume of glass in a decorated tube", ({ rng }) => {
    const { a, b, w, L, t, Vo, Vg, m, rho } = until(() => { const a = rng.int(30, 60) / 10, b = rng.int(4, 12) / 10, w = rng.int(1, 4), L = rng.int(8, 25), t = rng.int(3, 9) / 10, I2 = (d) => { const n = 4000, h = L / n; let s = 0; for (let i = 0; i < n; i++) s += (a - d + b * Math.sin(w * (i + 0.5) * h)) ** 2 * h; return Math.PI * s; }, Vo = I2(0), Vg = Vo - I2(t), rho = rng.int(22, 29) / 10; return [Vo, Vg, Vg * rho].every(safe) && { a, b, w, L, t, Vo, Vg, m: Vg * rho, rho }; }), f = (c) => `${num(c)} + ${coef(b, `\\sin${w === 1 ? " x" : `(${w}x)`}`)}`, ai = Math.round((a - t) * 10) / 10;
    return { params: { a, b, w, L, t, rho }, stem: `A glass tube is $${L}$ cm long. Its outside surface is made by rotating the curve $y = ${f(a)}$, for $0 \\le x \\le ${L}$, through $2\\pi$ radians about the $x$-axis. Its inside surface is made in the same way from the curve $y = ${f(ai)}$. Lengths are in centimetres and $x$ is in radians in the sine function.`, parts: [
      P("Find the volume inside the outside surface. Give your answer in cubic centimetres to three significant figures.", 2, ans.sf(Vo), `$\\pi${INT(0, L, `\\left(${f(a)}\\right)^{2}`)} = ${sf(Vo)}$ on a GDC`),
      P("Find the volume of glass in the tube. Give your answer in cubic centimetres to three significant figures.", 3, ans.sf(Vg), `The space inside has volume $\\pi${INT(0, L, `\\left(${f(ai)}\\right)^{2}`)} = ${sf(Vo - Vg, 5)}$.`, `$${sf(Vo, 6)} - ${sf(Vo - Vg, 6)} = ${sf(Vg)}$`),
      P(`Each cubic centimetre of this glass has a mass of $${num(rho)}$ grams. Find the mass of the tube. Give your answer in grams to three significant figures.`, 1, ans.sf(m), `$${num(rho)} \\times ${sf(Vg, 5)} = ${sf(m)}$`),
    ] };
  }, { rep: "words" });

  // ======== 5.18 ========
  G("t5-vary-choose-method-for-equation", "choose-method", 1, "5.18", "separable homogeneous integrating-factor", "Choose a method for a first-order differential equation", ({ rng }) => {
    const a = rng.int(2, 9), b = rng.int(2, 9), k = rng.pick(["sep", "hom", "lin"]), i = rng.int(0, 1), M = { sep: "Separate the variables.", hom: "Use the substitution $y = vx$.", lin: "Use an integrating factor." }, f = { sep: [`${coef(a, "x")}(y^{2} + ${b})`, `\\dfrac{${EX}^{${a}x}}{y^{2} + ${b}}`], hom: [`\\dfrac{${a}x^{2} + ${b}y^{2}}{xy}`, `\\dfrac{y^{2} + ${a}xy + ${b}x^{2}}{x^{2}}`], lin: [`x^{${b}} - ${a}y`, `\\sin(${b}x) + ${a}y`] }[k][i];
    return { params: { a, b, k, i }, stem: `Consider the differential equation $${dyx} = ${f}$.`, parts: [
      P("Which method solves this equation?", 1, ans.choice(rng, O(k, M[k]), [...Object.keys(M).filter((m) => m !== k).map((m) => O(m, M[m], "The equation does not have the form that this method needs.")), O("int", "Integrate the right-hand side with respect to $x$ only.", "The right-hand side also contains $y$.")]), { sep: "The right-hand side is a function of $x$ multiplied by a function of $y$.", hom: `Divide each term: the right-hand side is $${i ? `\\left(\\dfrac{y}{x}\\right)^{2} + ${a}\\left(\\dfrac{y}{x}\\right) + ${b}` : `${a}\\left(\\dfrac{x}{y}\\right) + ${b}\\left(\\dfrac{y}{x}\\right)`}$. It depends only on $\\dfrac{y}{x}$.`, lin: `Rewrite the equation as $${dyx} ${i ? "-" : "+"} ${a}y = ${i ? `\\sin(${b}x)` : `x^{${b}}`}$. This has the form $${dyx} + py = q$, where $p$ and $q$ depend only on $x$.` }[k]),
    ] };
  });
  G("t5-vary-read-integrating-factor", "integrating-factor-value", 1, "5.18", "integrating-factor", "Find an integrating factor", ({ rng }) => {
    const k = rng.int(0, 2), a = rng.int(2, 8), b = rng.int(2, 9), c = rng.int(2, 4), [eqn, I0, why, n] = [[`x${dyx} + ${a}y = ${b}x^{${c}}`, "x^{n}", `Divide by $x$: the coefficient of $y$ is $\\dfrac{${a}}{x}$.`, a], [`${dyx} + ${2 * a}xy = ${b}x`, `${EX}^{nx^{2}}`, `The coefficient of $y$ is $${2 * a}x$.`, a], [`${b}${dyx} + ${a * b}y = x^{${c}}`, `${EX}^{nx}`, `Divide by $${b}$: the coefficient of $y$ is $${a}$.`, a]][k];
    return { params: { k, a, b, c }, stem: `The differential equation $${eqn}$, where $x > 0$, has an integrating factor of the form $${I0}$.`, parts: [
      P("Find the value of $n$.", 2, ans.int(n), why, [`$${EX}^{${a}\\ln x} = x^{${a}}$, so $n = ${a}$.`, `The integral of $${2 * a}x$ is $${a}x^{2}$, so $n = ${a}$.`, `The integral of $${a}$ is $${a}x$, so $n = ${a}$.`][k]),
    ] };
  });
  G("t5-vary-check-given-solution", "constant-of-proposed-solution", 1, "5.18", "interpret-solution", "Find a constant so that a function satisfies a differential equation", ({ rng }) => {
    const { t, n, a, k } = until(() => ({ t: rng.bool(), n: rng.int(2, 5), a: rng.int(1, 9), k: rng.pick(NZ(-6, 9)) }), (v) => v.k !== 1 && v.a !== v.n), r = t ? k * (n + a) : n + a;
    return { params: { t, n, a, k, r: t ? r : 0 }, stem: t ? `The function $y = kx^{${n}}$ satisfies the differential equation $x${dyx} + ${a === 1 ? "" : a}y = ${coef(r, X(n))}$.` : `The function $y = ${coef(k, `${EX}^{${n}x}`)}$ satisfies the differential equation $${dyx} + ${a === 1 ? "" : a}y = c${EX}^{${n}x}$.`, parts: [
      t ? P("Find the value of $k$.", 2, ans.int(k), `$${dyx} = ${n}k${X(n - 1)}$, so the left-hand side is $${n}kx^{${n}} + ${a === 1 ? "" : a}kx^{${n}} = ${n + a}kx^{${n}}$.`, `$${n + a}k = ${num(r)}$, so $k = ${num(k)}$.`) : P("Find the value of $c$.", 2, ans.int(k * (n + a)), `$${dyx} = ${num(k * n)}${EX}^{${n}x}$`, `The left-hand side is $${num(k * n)}${EX}^{${n}x} ${sb(k * a, `${EX}^{${n}x}`)}$, so $c = ${num(k * (n + a))}$.`),
    ] };
  });
  G("t5-vary-step-length-from-euler", "step-then-next-value", 2, "5.18", "eulers-method", "Find the step length that was used in Euler's method", ({ rng }) => {
    const { x0, y0, h, a, b, y1, y2, s } = until(() => { const x0 = rng.int(0, 3), y0 = rng.int(1, 5), h = rng.pick([1, 2, 5]) / 10, a = rng.int(1, 4), b = rng.pick(NZ(-3, 3)), s = a * x0 + b * y0, y1 = y0 + h * s, y2 = y1 + h * (a * (x0 + h) + b * y1), R = (v) => Math.round(v * 1e6) / 1e6; return s && Math.abs(s) < 20 && { x0, y0, h, a, b, s, y1: R(y1), y2: R(y2) }; });
    return { params: { x0, y0, a, b, y1 }, stem: `Euler's method with step length $h$ is used for the differential equation $${dyx} = ${expr([[a, "x"], [b, "y"]])}$, where $y = ${y0}$ when $x = ${x0}$. The first step gives $y_{1} = ${num(y1)}$.`, parts: [
      P("Find the value of $h$.", 2, ans.dec(h), `At the starting point the gradient is $${num(s)}$.`, `$${y0} ${sb(s, "h")} = ${num(y1)}$, so $h = ${num(h)}$.`),
      P("Find the exact value of $y_{2}$.", 2, ans.dec(y2), `$x_{1} = ${num(Math.round((x0 + h) * 10) / 10)}$, and the gradient there is $${num(Math.round((a * (x0 + h) + b * y1) * 1e6) / 1e6)}$.`, `$y_{2} = ${num(y1)} + ${num(h)} \\times ${paren(Math.round((a * (x0 + h) + b * y1) * 1e6) / 1e6)} = ${num(y2)}$`),
    ] };
  });
  G("t5-vary-tank-with-a-hole", "constant-height-and-empty", 4, "5.18", "separable particular-solution interpret-solution", "Solve a differential equation for water that flows out of a hole", ({ rng }) => {
    const { H, h1, t1, k, t2, h2, te } = until(() => { const H = rng.int(40, 200), h1 = Math.round(H * rng.int(50, 85) / 100), t1 = rng.int(3, 15), k = (2 * (Math.sqrt(H) - Math.sqrt(h1))) / t1, te = (2 * Math.sqrt(H)) / k, t2 = Math.round(t1 * rng.int(13, 25) / 10), h2 = (Math.sqrt(H) - (k * t2) / 2) ** 2; return t2 < 0.9 * te && t2 > t1 && [k, te, h2].every(safe) && { H, h1, t1, k, t2, h2, te }; });
    return { params: { H, h1, t1, t2 }, stem: `Water flows out of a tank through a hole at the bottom. The height of the water, $h$ cm, after $t$ minutes satisfies $${D("h", "t")} = -k\\sqrt{h}$, where $k$ is a positive constant. At the start the height is $${H}$ cm, and after $${t1}$ minutes it is $${h1}$ cm.`, parts: [
      P("Find the value of $k$. Give your answer to three significant figures.", 4, ans.sf(k), `Separate the variables: $${INT(null, null, "h^{-\\frac{1}{2}}", "h")} = ${INT(null, null, "-k", "t")}$, so $2\\sqrt{h} = -kt + C$.`, `At $t = 0$: $C = 2\\sqrt{${H}}$`, `At $t = ${t1}$: $2\\sqrt{${h1}} = -${t1}k + 2\\sqrt{${H}}$`, `$k = ${sf(k)}$`),
      P(`Find the height after $${t2}$ minutes. Give your answer in centimetres to three significant figures.`, 1, ans.sf(h2), `$\\sqrt{h} = \\sqrt{${H}} - \\dfrac{1}{2} \\times ${sf(k, 5)} \\times ${t2}$, so $h = ${sf(h2)}$.`),
      P("Find the time at which the tank becomes empty. Give your answer in minutes to three significant figures.", 2, ans.sf(te), `$h = 0$ gives $t = \\dfrac{2\\sqrt{${H}}}{k}$.`, `$t = ${sf(te)}$`),
    ] };
  }, { rep: "words" });

  // ======== 5.19 ========
  G("t5-vary-match-function-to-series", "choose-function", 1, "5.19", "standard-series substitute-series", "Match the first terms of a Maclaurin series with a function", ({ rng }) => {
    const a = rng.int(2, 6), k = rng.int(0, 3), S = [fp([[1, 1, ""], [a, 1, "x"], [a * a, 2, "x^{2}"]]), fp([[a, 1, "x"], [-(a ** 3), 6, "x^{3}"]]), fp([[1, 1, ""], [-a * a, 2, "x^{2}"], [a ** 4, 24, "x^{4}"]]), fp([[a, 1, "x"], [-a * a, 2, "x^{2}"], [a ** 3, 3, "x^{3}"]])][k], F = [`${EX}^{${a}x}`, `\\sin(${a}x)`, `\\cos(${a}x)`, `\\ln(1 + ${a}x)`], W = ["This series has a constant term of $1$ and a term in $x$.", "This series has only odd powers.", "This series has only even powers.", "This series has no constant term, and it has both odd and even powers."];
    return { params: { a, k }, stem: `The Maclaurin series of a function starts with $${S} + \\dots$`, parts: [
      P("Which function has this series?", 1, ans.choice(rng, O(k, `$${F[k]}$`), [0, 1, 2, 3].filter((j) => j !== k).map((j) => O(j, `$${F[j]}$`, W[j]))), W[k], `Replace $x$ by $${a}x$ in the standard series. The coefficients agree with $${F[k]}$.`),
    ] };
  });
  G("t5-vary-series-from-derivative-table", "coefficients-from-table", 1, "5.19", "derive-from-derivatives", "Use a table of derivatives to find Maclaurin coefficients", ({ rng }) => {
    const v = [0, 0, 0, 0, 0].map(() => rng.pick(NZ(-12, 12))), [i, j] = rng.sample([2, 3, 4], 2).sort(), F = [1, 1, 2, 6, 24], q = (n) => fmt.Q(v[n], F[n]);
    return { params: { v, i, j }, stem: "The table shows the values of a function $f$ and its derivatives at $x = 0$.", table: { head: ["$f(0)$", "$f'(0)$", "$f''(0)$", "$f'''(0)$", "$f^{(4)}(0)$"], rows: [v.map((x) => `$${num(x)}$`)] }, parts: [i, j].map((n) => P(`Find the coefficient of $x^{${n}}$ in the Maclaurin series of $f$.`, 1, ans.frac(q(n).n, q(n).d), `Divide the value of this derivative by $${n}! = ${F[n]}$: $${frac(q(n).n, q(n).d)}$`)) };
  }, { rep: "table" });
  G("t5-vary-estimate-with-series", "estimate-from-terms", 1, "5.19", "series-approximation standard-series", "Estimate a value with the first terms of a series", ({ rng }) => {
    const k = rng.int(0, 2), a = rng.int(1, 9), h = a / (rng.bool() ? 20 : 50), v = [1 + h + (h * h) / 2, 1 - (h * h) / 2, h - (h * h) / 2][k], R = (x) => Math.round(x * 1e6) / 1e6, H = num(h), f = [`${EX}^{${H}}`, `\\cos(${H})`, `\\ln(${num(R(1 + h))})`][k], s = ["1 + x + \\dfrac{x^{2}}{2}", "1 - \\dfrac{x^{2}}{2}", "x - \\dfrac{x^{2}}{2}"][k], g = [`${EX}^{x}`, "\\cos x", "\\ln(1 + x)"][k];
    return { params: { k, h }, stem: `For values of $x$ close to $0$, $${g}$ is approximately equal to $${s}$${k === 1 ? ", where $x$ is in radians" : ""}.`, parts: [
      P(`Use this to find an estimate for $${f}$. Give the exact value of the estimate as a decimal.`, 2, ans.dec(R(v)), k === 2 ? `$1 + x = ${num(R(1 + h))}$, so $x = ${H}$.` : `Put $x = ${H}$.`, `$${[`1 + ${H} + \\dfrac{${H}^{2}}{2}`, `1 - \\dfrac{${H}^{2}}{2}`, `${H} - \\dfrac{${H}^{2}}{2}`][k]} = ${num(R(v))}$`),
    ] };
  });
  G("t5-vary-first-term-of-product", "power-and-coefficient", 1, "5.19", "standard-series multiply-series", "Find the first term of a series that is not zero", ({ rng }) => {
    const m = rng.int(1, 4), a = rng.int(2, 6), k = rng.int(0, 2), c = rng.int(1, 5), [f, p, q, why] = [[`\\sin(${a}x)`, 1, fmt.Q(c * a, 1), `$\\sin(${a}x) = ${a}x - \\dots$`], [`(1 - \\cos(${a}x))`, 2, fmt.Q(c * a * a, 2), `$1 - \\cos(${a}x) = ${frac(a * a, 2)}x^{2} - \\dots$`], [`(${EX}^{${a}x} - 1)`, 1, fmt.Q(c * a, 1), `$${EX}^{${a}x} - 1 = ${a}x + \\dots$`]][k];
    return { params: { m, a, k, c }, stem: `The first term that is not zero in the Maclaurin series of $${coef(c, X(m))}${f}$ is $bx^{n}$.`, parts: [
      P("Write down the value of $n$.", 1, ans.int(m + p), why, `Multiply by $${coef(c, X(m))}$: the lowest power is $x^{${m + p}}$.`),
      P("Write down the value of $b$.", 1, ans.frac(q.n, q.d), `The coefficient of $x^{${m + p}}$ is $${frac(q.n, q.d)}$.`),
    ] };
  });
  G("t5-vary-series-of-derivative-and-integral", "coefficients-after-calculus", 2, "5.19", "differentiate-integrate-series", "Differentiate and integrate a Maclaurin series", ({ rng }) => {
    const c = [rng.int(-9, 9), rng.pick(NZ(-9, 9)), rng.pick(NZ(-9, 9)), rng.pick(NZ(-9, 9))], g0 = rng.pick(NZ(-9, 9)), n = rng.int(1, 2), m = rng.int(1, 4), M = c[m - 1] ? m : 2, Q = fmt.Q(c[M - 1], M);
    return { params: { c, g0, n, M }, stem: `The Maclaurin series of $f$ is $f(x) = ${fp(c.map((v, i) => [v, 1, X(i)]))} + \\dots$ The function $g$ satisfies $g'(x) = f(x)$ and $g(0) = ${num(g0)}$.`, parts: [
      P(`Find the coefficient of $${X(n)}$ in the Maclaurin series of $f'(x)$.`, 2, ans.int((n + 1) * c[n + 1]), `Differentiate each term: the derivative of $${coef(c[n + 1], X(n + 1))}$ is $${coef((n + 1) * c[n + 1], X(n))}$.`),
      P(`Find the coefficient of $${X(M)}$ in the Maclaurin series of $g(x)$.`, 1, ans.frac(Q.n, Q.d), `Integrate each term: the integral of $${M === 1 ? num(c[0]) : coef(c[M - 1], X(M - 1))}$ is $${fp([[Q.n, Q.d, X(M)]])}$.`),
      P("Write down the constant term in the Maclaurin series of $g(x)$.", 1, ans.int(g0), `The constant term is $g(0) = ${num(g0)}$.`),
    ] };
  });
  G("t5-vary-constant-from-series-condition", "constant-for-zero-coefficient", 2, "5.19", "multiply-series substitute-series", "Find a constant that removes a term from a series", ({ rng }) => {
    const a = rng.pick(NZ(-9, 9)), t = rng.int(0, 1);
    // t = 0: (1 + kx) e^{ax}, x^2: a^2/2 + ka = 0; x^3: a^3/6 + k a^2/2.   t = 1: (1 + kx) ln(1 + ax), x^2: -a^2/2 + ka = 0
    const K = fmt.Q(t ? a : -a, 2), C = fmt.Q(t ? a ** 3 : -(a ** 3), 12), f = t ? `\\ln(1 ${sb(a, "x")})` : ex(a), S = t ? fp([[a, 1, "x"], [-a * a, 2, "x^{2}"], [a ** 3, 3, "x^{3}"]]) : fp([[1, 1, ""], [a, 1, "x"], [a * a, 2, "x^{2}"], [a ** 3, 6, "x^{3}"]]);
    return { params: { a, t }, stem: `The Maclaurin series of $(1 + kx)${f}$ has no term in $x^{2}$.`, parts: [
      P("Find the value of $k$.", 3, ans.frac(K.n, K.d), `$${f} = ${S} + \\dots$`, `The coefficient of $x^{2}$ is $${fp([[t ? -a * a : a * a, 2, ""], [a, 1, "k"]])}$.`, `This is $0$, so $k = ${frac(K.n, K.d)}$.`),
      P("Find the coefficient of $x^{3}$.", 1, ans.frac(C.n, C.d), `$${frac(a ** 3, t ? 3 : 6)} + \\left(${frac(K.n, K.d)}\\right) \\times \\left(${frac(t ? -a * a : a * a, 2)}\\right) = ${frac(C.n, C.d)}$`),
    ] };
  });
  G("t5-vary-logarithm-of-a-fraction", "two-coefficients-with-log-laws", 2, "5.19", "standard-series substitute-series", "Use a law of logarithms before writing a Maclaurin series", ({ rng }) => {
    const { a, b } = until(() => ({ a: rng.int(1, 7), b: rng.int(1, 7) }), (v) => v.a !== v.b), t = rng.bool(), s = t ? -1 : 1;
    // t: ln((1 + ax)/(1 + bx)); otherwise ln((1 + ax)(1 + bx))
    const c1 = a + s * b, c2 = fmt.Q(-(a * a) - s * b * b, 2), L = (c) => `(1 + ${coef(c, "x")})`;
    return { params: { a, b, t }, stem: `Let $f(x) = ${t ? `\\ln\\left(\\dfrac{1 + ${coef(a, "x")}}{1 + ${coef(b, "x")}}\\right)` : `\\ln\\left(${L(a)}${L(b)}\\right)`}$, for values of $x$ close to $0$.`, parts: [
      P("Find the coefficient of $x$ in the Maclaurin series of $f$.", 2, ans.int(c1), `$f(x) = \\ln${L(a)} ${t ? "-" : "+"} \\ln${L(b)}$`, `The terms in $x$ are $${coef(a, "x")}$ and $${coef(b, "x")}$, so the coefficient is $${a} ${t ? "-" : "+"} ${b} = ${num(c1)}$.`),
      P("Find the coefficient of $x^{2}$ in the Maclaurin series of $f$.", 2, ans.frac(c2.n, c2.d), `The two series have the coefficients $${frac(-a * a, 2)}$ and $${frac(-b * b, 2)}$.`, `$${frac(-a * a, 2)} ${t ? "-" : "+"} \\left(${frac(-b * b, 2)}\\right) = ${frac(c2.n, c2.d)}$`),
    ] };
  });
  G("t5-vary-inverse-tangent-series", "series-by-integration-then-limit", 3, ["5.19", "5.13"], "differentiate-integrate-series substitute-series AHL5.13.limit-by-series", "Build the series of an inverse tangent function by integration", ({ rng }) => {
    const a = rng.int(2, 6), k = rng.int(1, 8), ax = coef(a, "x"), q3 = fmt.Q(-(a ** 3), 3), q5 = fmt.Q(a ** 5, 5), L = fmt.Q(-(a ** 3), 3 * k);
    return { params: { a, k }, stem: `Let $f(x) = \\arctan${a === 1 ? " x" : `(${a}x)`}$. For $-${frac(1, a)} < x < ${frac(1, a)}$, $f'(x) = ${a}(1 + ${a === 1 ? "" : a * a}x^{2})^{-1}$.`, parts: [
      P("Use the binomial theorem to find the coefficient of $x^{4}$ in the Maclaurin series of $f'(x)$.", 2, ans.int(a ** 5), `$(1 + ${a === 1 ? "" : a * a}x^{2})^{-1} = ${fp([[1, 1, ""], [-a * a, 1, "x^{2}"], [a ** 4, 1, "x^{4}"]])} - \\dots$`, `Multiply by $${a}$: the coefficient is $${num(a ** 5)}$.`),
      P("Hence find the coefficient of $x^{3}$ in the Maclaurin series of $f(x)$.", 2, ans.frac(q3.n, q3.d), `$f(0) = 0$, so $f(x) = ${INT(0, "x", `(${fp([[a, 1, ""], [-(a ** 3), 1, "t^{2}"], [a ** 5, 1, "t^{4}"]])} - \\dots)`, "t")}$.`, `$= ${fp([[a, 1, "x"], [q3.n, q3.d, "x^{3}"], [q5.n, q5.d, "x^{5}"]])} - \\dots$, so the coefficient is $${frac(q3.n, q3.d)}$.`),
      P(`Hence find the exact value of $\\displaystyle\\lim_{x \\to 0}\\dfrac{f(x) - ${ax}}{${coef(k, "x^{3}")}}$.`, 2, ans.frac(L.n, L.d), `$f(x) - ${ax} = ${fp([[q3.n, q3.d, "x^{3}"]])} + \\dots$`, `Divide by $${coef(k, "x^{3}")}$ and let $x \\to 0$: the limit is $${frac(L.n, L.d)}$.`),
    ] };
  });
  G("t5-vary-series-inside-a-series", "composite-coefficients-and-tangent", 3, "5.19", "substitute-series multiply-series derive-from-derivatives", "Put one Maclaurin series into another", ({ rng }) => {
    const { a, b } = until(() => ({ a: rng.int(1, 9), b: rng.int(1, 5) }), ({ a, b }) => a * b < 22), c2 = fmt.Q(a * a * b * b, 2), c3 = fmt.Q(a ** 3 * b ** 3 - a * b ** 3, 6), d3 = a ** 3 * b ** 3 - a * b ** 3, S = b === 1 ? "\\sin x" : `\\sin(${b}x)`, p = coef(a * b, "x"), s3 = fmt.Q(a * b ** 3, 6);
    return { params: { a, b }, stem: `Let $f(x) = ${EX}^{${k1(a)}${S}}$.`, parts: [
      P(`Find the coefficient of $x^{3}$ in the Maclaurin series of $${k1(a)}${S}$.`, 1, ans.frac(-s3.n, s3.d), `$${k1(a)}${S} = ${fp([[a * b, 1, "x"], [-s3.n, s3.d, "x^{3}"]])} + \\dots$`),
      P("Hence find the coefficient of $x^{2}$ in the Maclaurin series of $f$.", 2, ans.frac(c2.n, c2.d), `Put $u = ${k1(a)}${S}$ into $${EX}^{u} = 1 + u + \\dfrac{u^{2}}{2} + \\dfrac{u^{3}}{6} + \\dots$`, `Only $\\dfrac{u^{2}}{2}$ gives a term in $x^{2}$: $\\dfrac{(${p})^{2}}{2} = ${fp([[c2.n, c2.d, "x^{2}"]])}$`),
      P("Find the value of $f'''(0)$.", 3, ans.int(d3), `The terms in $x^{3}$ come from $u$ and from $\\dfrac{u^{3}}{6}$.`, `Their sum has the coefficient $${frac(-s3.n, s3.d)} + ${frac((a * b) ** 3, 6)} = ${frac(c3.n, c3.d)}$.`, `$f'''(0) = 3! \\times \\left(${frac(c3.n, c3.d)}\\right) = ${num(d3)}$`),
    ] };
  });
  G("t5-vary-error-of-series-estimate", "estimate-error-and-range", 4, "5.19", "series-approximation substitute-series differentiate-integrate-series", "Measure the error of an estimate from a series", ({ rng }) => {
    const { c, b, S, e, d, x } = until(() => { const c = rng.int(2, 9), b = rng.int(8, 16) / 10 * Math.sqrt(c), B = Math.round(b * 10) / 10, S = B - B ** 3 / (3 * c) + B ** 5 / (10 * c * c), n = 2000, h = B / n; let I0 = 0; for (let i = 0; i < n; i++) I0 += Math.exp(-(((i + 0.5) * h) ** 2) / c) * h; const e = (100 * (S - I0)) / I0, d = rng.pick([0.001, 0.002, 0.005, 0.01, 0.02]), g = (x) => 1 - (x * x) / c + x ** 4 / (2 * c * c) - Math.exp(-(x * x) / c); let lo = 0, hi = 20; for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2; if (g(m) < d) lo = m; else hi = m; } return [S, e, lo].every(safe) && e > 0.3 && { c, b: B, S, e, d, x: lo }; }), f = `${EX}^{-\\frac{x^{2}}{${c}}}`, p = fp([[1, 1, ""], [-1, c, "x^{2}"], [1, 2 * c * c, "x^{4}"]]);
    return { params: { c, b, d }, stem: `Let $f(x) = ${f}$. The first three terms that are not zero in its Maclaurin series give the polynomial $p(x)$.`, parts: [
      P(`Use $p(x)$ to estimate $${INT(0, num(b), "f(x)")}$. Give your answer to three significant figures.`, 3, ans.sf(S), `Put $-\\dfrac{x^{2}}{${c}}$ into the series of $${EX}^{x}$: $p(x) = ${p}$`, `$${INT(0, num(b), "p(x)")} = ${sf(S)}$`),
      P("Find the percentage error of this estimate. Give your answer to three significant figures.", 2, ans.sf(e), `The value from a GDC is $${sf(S / (1 + e / 100), 6)}$.`, `$\\dfrac{${sf(S, 6)} - ${sf(S / (1 + e / 100), 6)}}{${sf(S / (1 + e / 100), 6)}} \\times 100\\% = ${sf(e)}\\%$`),
      P(`Find the positive value of $x$ for which $p(x) - f(x) = ${num(d)}$. Give your answer to three significant figures.`, 2, ans.sf(x), "Solve the equation on a GDC.", `$x = ${sf(x)}$`),
    ] };
  });
})(typeof window !== "undefined" ? window : globalThis);
