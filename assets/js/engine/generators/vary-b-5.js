/* More kinds of question for long sessions on one subtopic: calculus, 5.6 to 5.8.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-b-5.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, frac, signed, paren, br, lin, poly, coef, gcd, sf } = fmt;
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (value, text, why) => ({ value, text, why });
  const add = (level, calculator) => (id, unknown, representation, code, skills, title, build) =>
    E.registerAll({ home: "aa-sl", format: "value", calculator: () => calculator, niceOk: true }, [{ type: id, unknown, representation, levels: [level], syllabus: [code], skills: skills.map((s) => `SL${code}.${s}`), title, build }]);
  const L1 = add(1, false), L2 = add(2, false), L3 = add(3, false), L4 = add(4, true), L2c = add(2, true), L1c = add(1, true);
  const until = (make) => { for (let i = 0; i < 60000; i++) { const r = make(); if (r) return r; } throw new Error("no parameters found"); };
  // likely wrong answers with the reason, without any that happen to equal the right one
  const mis = (right, ...list) => ({ misconceptions: list.filter(([v]) => Math.abs(v - right) > 0.02 * Math.abs(right) + 1e-9).map(([value, text]) => ({ value, text })) });
  const sum = (a) => a.reduce((s, x) => s + x, 0);
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  // a fraction as counted, then reduced when it can be
  const red = (a, b) => (gcd(a, b) > 1 ? `\\dfrac{${a}}{${b}} = ${frac(a, b)}` : frac(a, b));
  // polynomials as lists of coefficients, highest power first
  const ev = (c, x) => c.reduce((s, k) => s * x + k, 0);
  const D = (c) => c.slice(0, -1).map((k, i) => k * (c.length - 1 - i));
  const dd = (x) => Number(x.toFixed(6));
  const curve = (c, extra = {}) => ({ fn: { type: "poly", coeffs: c.slice().reverse() }, ...extra });
  const solve = (g, a, b) => { let u = g(a); for (let i = 0; i < 100; i++) { const m = (a + b) / 2, v = g(m); if (u * v <= 0) b = m; else { a = m; u = v; } } return (a + b) / 2; };
  const pt = (x, y) => `(${typeof x === "string" ? x : num(x)},\\, ${typeof y === "string" ? y : num(y)})`;
  const int = (a, b, body, v = "x") => `\\displaystyle\\int_{${a}}^{${b}} ${body} \\,\\mathrm{d}${v}`;
  const E1 = Math.E, ex = (k) => (k === 0 ? "1" : k === 1 ? "\\mathrm{e}" : `\\mathrm{e}^{${k}}`), X = (n) => (n === 1 ? "x" : `x^{${n}}`);
  // a multiple of a power of e: 6e^2, and 6 when the power is 0
  const eAns = (k, p, m) => (p === 0 ? ans.int(k, m) : ans.exact(k * E1 ** p, coef(k, ex(p)), m));

  // ======== 5.6 ========
  L1("t5-vary-choose-the-rule", "rule-for-function", "equation", "5.6", ["product-rule", "chain-rule", "quotient-rule"], "Decide which rule is needed", ({ rng }) => {
    const n = rng.int(2, 5), a = rng.int(2, 7), b = rng.int(1, 9), kind = rng.pick(["product", "chain", "quotient"]), f = rng.pick({ product: [`${X(n)} \\sin x`, `${X(n)}\\mathrm{e}^{x}`, `${X(n)} \\ln x`, `\\mathrm{e}^{x} \\cos x`], chain: [`\\sin (x^{${n}})`, `(${a}x + ${b})^{${n + 2}}`, `\\mathrm{e}^{x^{${n}}}`, `\\ln (x^{${n}} + ${b})`], quotient: [`\\dfrac{\\sin x}{${a}x + ${b}}`, `\\dfrac{\\mathrm{e}^{x}}{x^{${n}} + ${b}}`, `\\dfrac{\\ln x}{x + ${b}}`, `\\dfrac{${a}x}{x^{${n}} + ${b}}`] }[kind]);
    const text = { product: O("product", "Product rule", "Two functions of $x$ would have to be multiplied together."), chain: O("chain", "Chain rule", "One function would have to be inside another function."), quotient: O("quotient", "Quotient rule", "One function of $x$ would have to be divided by another."), sum: O("sum", "Differentiate term by term", "The function is not a sum of standard functions.") }, say = { product: "The function is one function of $x$ multiplied by another.", chain: "The function has one function of $x$ inside another.", quotient: "The function is one function of $x$ divided by another." }[kind];
    return { params: { f }, stem: `A student wants to find the derivative of $f(x) = ${f}$ without rewriting the function first.`, parts: [
      P("Which rule should be used first?", 1, ans.choice(rng, text[kind], Object.keys(text).filter((k) => k !== kind).map((k) => text[k])), say, `So the first rule is the ${kind} rule.`),
    ] };
  });
  L1("t5-vary-factor-from-chain-rule", "missing-number", "equation", "5.6", ["chain-rule"], "Find the number in a derivative of a composite function", ({ rng }) => {
    const a = rng.int(2, 7) * rng.sign(), b = rng.int(1, 9), n = rng.int(3, 7), [f, g, k, w, m] = rng.pick([[`(${lin(a, b)})^{${n}}`, `k(${lin(a, b)})^{${n - 1}}`, a * n, `Multiply by the power, $${n}$, and by the derivative of the bracket, $${a}$: $k = ${n} \\times ${paren(a)}$`, n], [`\\mathrm{e}^{${coef(a, "x")}}`, `k\\mathrm{e}^{${coef(a, "x")}}`, a, `Multiply by the derivative of the power: $k = ${a}$`, 1], [`${n}\\mathrm{e}^{${coef(a, "x")}}`, `k\\mathrm{e}^{${coef(a, "x")}}`, a * n, `Multiply by the derivative of the power: $k = ${n} \\times ${paren(a)}$`, n], [`${n}\\sin (${coef(Math.abs(a), "x")})`, `k\\cos (${coef(Math.abs(a), "x")})`, n * Math.abs(a), `Multiply by the derivative of the inside function: $k = ${n} \\times ${Math.abs(a)}$`, n], [`${n}\\cos (${coef(Math.abs(a), "x")})`, `k\\sin (${coef(Math.abs(a), "x")})`, -n * Math.abs(a), `The derivative of cosine is negative sine, and the derivative of the inside function is $${Math.abs(a)}$: $k = -${n} \\times ${Math.abs(a)}$`, -n]]);
    return { params: { f, g }, stem: `The derivative of $f(x) = ${f}$ can be written as $f'(x) = ${g}$, where $k$ is a constant.`, parts: [
      P("Find the value of $k$.", 2, ans.int(k, mis(k, [m, "Multiply by the derivative of the inside function as well."])), "Use the chain rule.", w, ...(w.endsWith(`= ${k}$`) ? [] : [`$k = ${k}$`])),
    ] };
  });
  L1("t5-vary-gradient-of-root", "gradient-of-root-function", "equation", "5.6", ["standard-derivatives"], "Differentiate a function with a square root", ({ rng }) => {
    const r = rng.int(1, 8), a = rng.nonzero(-9, 12), b = rng.nonzero(-5, 5), W = rng.bool(), s = `f(x) = ${fmt.expr([[a, "\\sqrt{x}"], [b, W ? "x" : ""]])}`, g = W ? b : 0;
    return { params: { a, b, W, r }, stem: `The function $f$ is given by $${s}$, for $x > 0$.`, parts: [
      P(`Find the value of $f'(${r * r})$.`, 2, ans.frac(a + 2 * r * g, 2 * r, mis(a / (2 * r) + g, [a / 2 / r ** 2 + g, "The power of $x$ in the derivative is $-\\dfrac{1}{2}$, so divide by the square root of $x$."])), `$\\sqrt{x} = x^{\\frac{1}{2}}$, and its derivative is $\\dfrac{1}{2}x^{-\\frac{1}{2}} = \\dfrac{1}{2\\sqrt{x}}$.`, `$f'(x) = ${a < 0 ? "-" : ""}\\dfrac{${Math.abs(a)}}{2\\sqrt{x}}${g ? " " + signed(g) : ""}$`, `$f'(${r * r}) = ${a < 0 ? "-" : ""}\\dfrac{${Math.abs(a)}}{2 \\times ${r}}${g ? " " + signed(g) : ""} = ${frac(a + 2 * r * g, 2 * r)}$`),
    ] };
  });
  L1("t5-vary-standard-functions-at-zero", "gradient-at-zero", "equation", "5.6", ["standard-derivatives"], "Differentiate a sum of standard functions and use x equal to zero", ({ rng }) => {
    const { a, b, c, d } = until(() => { const [a, b, c, d] = [0, 0, 0, 0].map(() => rng.nonzero(-7, 8)); return a + b + d !== a + c && { a, b, c, d }; }), e = (l) => fmt.expr(l);
    return { params: { a, b, c, d }, stem: `The function $f$ is given by $f(x) = ${e([[a, "\\mathrm{e}^{x}"], [b, "\\sin x"], [c, "\\cos x"], [d, "x"]])}$, where $x$ is in radians.`, parts: [
      P("Find the value of $f'(0)$.", 2, ans.int(a + b + d, mis(a + b + d, [a + c, "That is $f(0)$. Differentiate first."], [a + b - c + d, "The sine of $0$ is $0$, not $1$."])), `$f'(x) = ${e([[a, "\\mathrm{e}^{x}"], [b, "\\cos x"], [-c, "\\sin x"], [d, ""]])}$`, `$\\mathrm{e}^{0} = 1$, $\\cos 0 = 1$ and $\\sin 0 = 0$, so $f'(0) = ${e([[a, ""], [b, ""], [d, ""]])} = ${a + b + d}$.`),
    ] };
  });
  L2("t5-vary-power-times-logarithm", "gradient-at-one-and-e", "equation", "5.6", ["product-rule", "rules-with-values"], "Differentiate a power of x multiplied by a logarithm", ({ rng }) => {
    const a = rng.nonzero(-5, 6), n = rng.int(1, 4), aX = coef(a, X(n)), top = coef(a * n, n === 1 ? "" : X(n - 1)), add = coef(a, n === 1 ? "" : X(n - 1)), W = `${top} \\ln x ${add.startsWith("-") ? "- " + add.slice(1) : "+ " + add}`.replace(/^1 \\ln/, "\\ln").replace(/^-1 \\ln/, "-\\ln");
    return { params: { a, n }, stem: `The function $f$ is given by $f(x) = ${aX} \\ln x$, for $x > 0$.`, parts: [
      P("Find the gradient of the curve $y = f(x)$ at the point where $x = 1$.", 3, ans.int(a, mis(a, [a * n, "Differentiate both factors with the product rule. The derivative of $\\ln x$ is $\\dfrac{1}{x}$."])), `Use the product rule: $f'(x) = ${top === "1" ? "" : top === "-1" ? "-" : top}${/^-?1$/.test(top) ? "" : " \\times "}\\ln x + ${a < 0 ? `(${aX})` : aX} \\times \\dfrac{1}{x}$`, `$f'(x) = ${W}$`, `$\\ln 1 = 0$, so $f'(1) = ${a}$.`),
      P("Find the exact gradient at the point where $x = \\mathrm{e}$.", 1, eAns(a * (n + 1), n - 1), `$\\ln \\mathrm{e} = 1$, so $f'(\\mathrm{e}) = ${n === 1 ? `${a} ${signed(a)} = ${2 * a}` : `${coef(a * n, ex(n - 1))} ${a < 0 ? "-" : "+"} ${coef(Math.abs(a), ex(n - 1))} = ${coef(a * (n + 1), ex(n - 1))}`}$.`),
    ] };
  });
  L2("t5-vary-exact-trig-gradient", "exact-gradient-of-trig", "equation", "5.6", ["chain-rule", "standard-derivatives"], "Find an exact gradient of a trigonometric curve", ({ rng }) => {
    const b = rng.int(2, 6), a = rng.nonzero(-6, 8), sn = rng.bool(), d = rng.pick([6, 3, 4]), c = a * b * (sn ? 1 : -1), [vt, v] = { s6: ["\\dfrac{1}{2}", 0.5], s3: ["\\dfrac{\\sqrt{3}}{2}", Math.sqrt(3) / 2], s4: ["\\dfrac{\\sqrt{2}}{2}", Math.SQRT1_2], c6: ["\\dfrac{\\sqrt{3}}{2}", Math.sqrt(3) / 2], c3: ["\\dfrac{1}{2}", 0.5], c4: ["\\dfrac{\\sqrt{2}}{2}", Math.SQRT1_2] }[(sn ? "c" : "s") + d], g = c * v, rt = vt.includes("sqrt{3}") ? "\\sqrt{3}" : vt.includes("sqrt{2}") ? "\\sqrt{2}" : "", ev2 = c % 2 === 0, tex = rt ? (ev2 ? coef(c / 2, rt) : `${c < 0 ? "-" : ""}\\dfrac{${Math.abs(c) === 1 ? "" : Math.abs(c)}${rt}}{2}`) : frac(c, 2), F = sn ? "\\sin" : "\\cos", G = sn ? "\\cos" : "\\sin";
    return { params: { a, b, sn, d }, stem: `The function $f$ is given by $f(x) = ${coef(a, `${F} (${b}x)`)}$, where $x$ is in radians.`, parts: [
      P(`The derivative is $f'(x) = k ${G} (${b}x)$. Find the value of $k$.`, 2, ans.int(c, mis(c, [-c, "Check the sign in the derivative of the trigonometric function."], [c / b, "Multiply by the derivative of the inside function."])), `The derivative of $${F} (${b}x)$ is $${sn ? "" : "-"}${b} ${G} (${b}x)$.`, `$k = ${paren(a)} \\times ${paren(sn ? b : -b)} = ${c}$`),
      P(`Find the exact gradient of the curve $y = f(x)$ at the point where $x = ${fmt.piFrac(1, b * d)}$.`, 2, rt ? ans.exact(g, tex) : ans.frac(c, 2), `$f'\\left(${fmt.piFrac(1, b * d)}\\right) = ${c} ${G} \\left(${fmt.piFrac(1, d)}\\right)$`, `$= ${c} \\times ${vt} = ${tex}$`),
    ] };
  });
  L2("t5-vary-chain-rule-with-values", "derivatives-from-known-values", "table", "5.6", ["rules-with-values", "chain-rule", "quotient-rule"], "Use the chain and quotient rules with given values", ({ rng }) => {
    const a = rng.int(1, 6), f = rng.int(2, 6), g = rng.nonzero(-5, 7), h = rng.nonzero(1, 4), n = rng.int(2, 3), k = rng.nonzero(-4, 5);
    return { params: { a, f, g, n, h, k }, stem: `The table shows the values of two functions and their derivatives at $x = ${a}$. The function $f$ is positive for all values of $x$.`, table: { head: ["Expression", `$f(${a})$`, `$f'(${a})$`, `$g(${a})$`, `$g'(${a})$`], rows: [["Value", `$${f}$`, `$${g}$`, `$${h}$`, `$${k}$`]] }, parts: [
      P(`Given that $p(x) = (f(x))^{${n}}$, find $p'(${a})$.`, 2, ans.int(n * f ** (n - 1) * g, mis(n * f ** (n - 1) * g, [n * f ** (n - 1), "Multiply by the derivative of the inside function, $f'(x)$."])), `By the chain rule, $p'(x) = ${n}${n === 2 ? "f(x)" : `(f(x))^{${n - 1}}`} \\times f'(x)$.`, `$p'(${a}) = ${n} \\times ${f}${n === 2 ? "" : `^{${n - 1}}`} \\times ${paren(g)} = ${n * f ** (n - 1) * g}$`),
      P(`Given that $q(x) = \\dfrac{f(x)}{g(x)}$, find $q'(${a})$.`, 2, ans.frac(g * h - f * k, h * h, mis((g * h - f * k) / (h * h), [g / k, "The derivative of a quotient is not the quotient of the derivatives."])), `$q'(${a}) = \\dfrac{f'(${a})g(${a}) - f(${a})g'(${a})}{(g(${a}))^{2}}$`, `$= \\dfrac{${paren(g)} \\times ${h} - ${f} \\times ${paren(k)}}{${h}^{2}} = ${frac(g * h - f * k, h * h)}$`),
    ] };
  });
  L3("t5-vary-logarithm-over-power", "form-then-greatest-value", "equation", "5.6", ["quotient-rule", "show-derivative-form"], "Differentiate a logarithm divided by a power", ({ rng }) => {
    const n = rng.int(1, 6), a = rng.int(1, 6);
    return { params: { a, n }, stem: `The function $f$ is given by $f(x) = \\dfrac{${coef(a, "\\ln x")}}{${X(n)}}$, for $x > 0$. Its derivative can be written as $f'(x) = \\dfrac{p - q \\ln x}{x^{m}}$, where $p$, $q$ and $m$ are positive integers.`, parts: [
      P("Find the value of $q$.", 3, ans.int(a * n, mis(a * n, [a, "That is $p$. Differentiate the power of $x$ as well."], [n, "Remember the number in front of the logarithm."])), "Use the quotient rule.", `The derivative of $${coef(a, "\\ln x")}$ is $\\dfrac{${a}}{x}$, and $\\dfrac{${a}}{x} \\times ${X(n)} = ${coef(a, n === 1 ? "" : X(n - 1))}$.`, `$f'(x) = \\dfrac{${coef(a, n === 1 ? "" : X(n - 1))} - ${n === 1 ? coef(a, "\\ln x") : `${coef(a * n, X(n - 1))} \\ln x`}}{x^{${2 * n}}}$`, n === 1 ? `The number in front of $\\ln x$ is $${a}$, so $q = ${a}$.` : `Divide the top and the bottom by $${X(n - 1)}$: $f'(x) = \\dfrac{${a} - ${coef(a * n, "\\ln x")}}{x^{${n + 1}}}$, so $q = ${a * n}$.`),
      P("Find the exact value of $x$ for which $f'(x) = 0$.", 2, ans.exact(E1 ** (1 / n), n === 1 ? "\\mathrm{e}" : `\\mathrm{e}^{\\frac{1}{${n}}}`), `$${a} - ${coef(a * n, "\\ln x")} = 0$, so $\\ln x = ${frac(1, n)}$.`, `$x = ${n === 1 ? "\\mathrm{e}" : `\\mathrm{e}^{\\frac{1}{${n}}}`}$`),
      P("Find the exact value of $f(x)$ at this value of $x$.", 1, ans.exact(a / (n * E1), `\\dfrac{${a / gcd(a, n)}}{${n / gcd(a, n) === 1 ? "" : n / gcd(a, n)}\\mathrm{e}}`), `$\\ln x = ${frac(1, n)}$ and $${X(n)} = \\mathrm{e}$, so $f(x) = \\dfrac{${a / gcd(a, n)}}{${n / gcd(a, n) === 1 ? "" : n / gcd(a, n)}\\mathrm{e}}$.`),
    ] };
  });
  L4("t5-vary-rising-fast-enough", "time-rate-exceeds-value", "words", "5.6", ["chain-rule", "standard-derivatives"], "Find how long a rate of change is above a given value", ({ rng }) => {
    const [w, u, tt, lo, hi, a0, a1, per] = rng.pick([["The depth of water in a harbour, $D$ metres,", "metres per hour", "hours", 5, 9, 15, 35, [12, 12.4, 13]], ["The height of a cabin on a big wheel, $D$ metres,", "metres per minute", "minutes", 40, 60, 250, 480, [16, 20, 24, 30]], ["The temperature in a greenhouse, $D$ degrees Celsius,", "degrees Celsius per hour", "hours", 18, 25, 40, 90, [24]]]), c = rng.int(lo, hi), a = rng.int(a0, a1) / 10, p = rng.pick(per), b = Number(((2 * Math.PI) / p).toFixed(3)), t0 = rng.int(1, 3), T = (2 * Math.PI) / b, M = a * b, r = Number((M * rng.pick([0.4, 0.5, 0.6, 0.7])).toPrecision(2)), tm = 2 * Math.acos(r / M) / b;
    return { params: { a, b, c, t0, r }, stem: `${w} is modelled by $D(t) = ${c} - ${num(a)} \\cos (${num(b)}t)$, where $t$ is the time in ${tt}, $0 \\le t \\le ${Math.floor(T)}$, and the angle is in radians.`, parts: [
      P(`Find the rate of change of $D$ when $t = ${t0}$, in ${u}.`, 2, ans.sf(M * Math.sin(b * t0)), `$D'(t) = ${num(a)} \\times ${num(b)} \\sin (${num(b)}t)$`, `$D'(${t0}) = ${sf(M * Math.sin(b * t0))}$`),
      P(`Find the greatest rate of change of $D$, in ${u}.`, 2, ans.sf(M), "The greatest value of the sine function is $1$.", `$${num(a)} \\times ${num(b)} = ${sf(M)}$`),
      P(`Find the length of time, in ${tt}, during which $D$ is increasing at a rate greater than $${num(r)}$ ${r === 1 ? u.replace("metres", "metre").replace("degrees", "degree") : u}.`, 3, ans.sf(tm), `Solve $${num(a)} \\times ${num(b)} \\sin (${num(b)}t) = ${num(r)}$ on the GDC.`, `$t = ${sf(Math.asin(r / M) / b, 4)}$ or $t = ${sf(T / 2 - Math.asin(r / M) / b, 4)}$`, `Between these times the rate is greater, so the length of time is $${sf(tm)}$ ${tt}.`),
    ] };
  });

  // ======== 5.7 ========
  const SIGNS = [[1, 1], [1, -1], [-1, 1], [-1, -1]], sg = (s) => (s > 0 ? "> 0" : "< 0");
  L1("t5-vary-signs-at-a-point", "signs-of-both-derivatives", "graph", "5.7", ["concavity", "sketch-match-graphs"], "Read the signs of both derivatives from a curve", ({ rng }) => {
    const m = rng.pick([1.5, 2]), s = rng.sign(), h = rng.pick([-1, -0.5, 0, 0.5, 1]), k = rng.int(-1, 1), a = (s * rng.pick([1.5, 2])) / m ** 3, c = [a, -3 * a * h, 3 * a * (h * h - m * m), -a * h ** 3 + 3 * a * m * m * h + k], u = rng.pick([-1.5, -0.6, 0.6, 1.5]) * m, x = h + u, d1 = Math.sign(ev(D(c), x)), d2 = Math.sign(ev(D(D(c)), x));
    const why = ([p, r]) => (p !== d1 ? `At $\\mathrm{A}$ the curve goes ${d1 > 0 ? "up" : "down"} from left to right, so the first derivative is ${d1 > 0 ? "positive" : "negative"}.` : `Near $\\mathrm{A}$ the curve bends ${d2 > 0 ? "upwards" : "downwards"}, so the second derivative is ${d2 > 0 ? "positive" : "negative"}.`), t = (v) => `$f'(a) ${sg(v[0])}$ and $f''(a) ${sg(v[1])}$`;
    return { params: { h, m, u: u / m, s, k }, graph: { x: [-5, 5], y: [-6, 6], xStep: 1, yStep: 1, functions: [curve(c, { domain: [h - 1.95 * m, h + 1.95 * m] })], points: [{ x, y: ev(c, x), label: "A" }], alt: "A curve with one highest and one lowest turning point and a labelled point A" }, stem: "The graph shows the curve $y = f(x)$. The point $\\mathrm{A}$ on the curve has $x$-coordinate $a$.", parts: [
      P("Which statement is correct?", 1, ans.choice(rng, O([d1, d2], t([d1, d2])), SIGNS.filter((v) => v[0] !== d1 || v[1] !== d2).map((v) => O(v, t(v), why(v)))), `The curve goes ${d1 > 0 ? "up" : "down"} from left to right at $\\mathrm{A}$, so $f'(a) ${sg(d1)}$.`, `The curve is concave ${d2 > 0 ? "up" : "down"} near $\\mathrm{A}$, so $f''(a) ${sg(d2)}$.`),
    ] };
  });
  L1("t5-vary-differentiate-once-more", "second-from-first-derivative", "equation", "5.7", ["find-second-derivative"], "Find a value of the second derivative when the first is given", ({ rng }) => {
    const { c, k } = until(() => { const c = [rng.nonzero(-4, 5), rng.nonzero(-7, 7), rng.nonzero(-9, 9)], k = rng.nonzero(-4, 5); return ev(D(c), k) !== ev(c, k) && { c, k }; });
    return { params: { c, k }, stem: `The derivative of a function $f$ is $f'(x) = ${poly(c)}$.`, parts: [
      P(`Find $f''(${k})$.`, 2, ans.int(ev(D(c), k), mis(ev(D(c), k), [ev(c, k), `That is $f'(${k})$. Differentiate once more.`], [ev(D(D(c)), k), "This differentiates twice more. The first derivative is already given."])), `Differentiate once more: $f''(x) = ${poly(D(c))}$`, `$f''(${k}) = ${2 * c[0]}(${k}) ${signed(c[1])} = ${ev(D(c), k)}$`),
    ] };
  });
  L1("t5-vary-signs-from-a-story", "signs-from-context", "words", "5.7", ["interpret-second-derivative"], "Turn a description of a changing quantity into signs", ({ rng }) => {
    const [a, b] = rng.pick(SIGNS), [n, q, u, dn] = rng.pick([["The number of members of a club, $N$,", "N", "The number of members is increasing", "The number of members is decreasing"], ["The price of a share, $S$ euros,", "S", "The price is increasing", "The price is decreasing"], ["The height of a hot-air balloon, $H$ metres,", "H", "The balloon is rising", "The balloon is falling"], ["The mass of ice on a lake, $M$ tonnes,", "M", "The mass is increasing", "The mass is decreasing"], ["The number of people with a cold, $C$,", "C", "The number is increasing", "The number is decreasing"]]), t = ([p, r]) => `$\\dfrac{\\mathrm{d}${q}}{\\mathrm{d}t} ${sg(p)}$ and $\\dfrac{\\mathrm{d}^{2}${q}}{\\mathrm{d}t^{2}} ${sg(r)}$`, fast = a === b;
    const why = ([p, r]) => (p !== a ? `The quantity is ${a > 0 ? "increasing" : "decreasing"}, so the first derivative is ${a > 0 ? "positive" : "negative"}.` : `Think about whether the first derivative, with its sign, is going up or down. ${a < 0 ? "A fall that slows down has a gradient that goes from very negative towards zero." : "A rise that slows down has a gradient that gets smaller."}`);
    return { params: { up: a > 0, fast }, stem: `${n} depends on the time $t$. ${a > 0 ? u : dn}, and it is doing so ${fast ? "faster and faster" : "more and more slowly"}.`, parts: [
      P("Which statement matches this description?", 1, ans.choice(rng, O([a, b], t([a, b])), SIGNS.filter((v) => v[0] !== a || v[1] !== b).map((v) => O(v, t(v), why(v)))), `The quantity is ${a > 0 ? "increasing" : "decreasing"}, so the first derivative is ${a > 0 ? "positive" : "negative"}.`, `The gradient is ${b > 0 ? "increasing" : "decreasing"}, because ${a > 0 ? (fast ? "the rise becomes steeper" : "the rise becomes less steep") : fast ? "it becomes more negative" : "it moves up towards zero"}. So the second derivative is ${b > 0 ? "positive" : "negative"}.`),
    ] };
  });
  L2("t5-vary-coefficients-from-second-derivative", "a-b-c-from-derivatives", "equation", "5.7", ["find-second-derivative"], "Find the coefficients of a cubic from its second derivative", ({ rng }) => {
    const { a, b, c, k } = until(() => { const a = rng.nonzero(-4, 5), b = rng.nonzero(-7, 7), c = rng.nonzero(-9, 9), k = rng.nonzero(-2, 3); return { a, b, c, k }; }), d = [3 * a, 2 * b, c];
    return { params: { p: 6 * a, q: 2 * b, k, v: ev(d, k) }, stem: `The function $f$ is given by $f(x) = ax^{3} + bx^{2} + cx$, where $a$, $b$ and $c$ are constants. It is given that $f''(x) = ${lin(6 * a, 2 * b)}$ and $f'(${k}) = ${ev(d, k)}$.`, parts: [
      P("Find the value of $a$.", 1, ans.int(a), "$f'(x) = 3ax^{2} + 2bx + c$ and $f''(x) = 6ax + 2b$", `$6a = ${6 * a}$, so $a = ${a}$.`),
      P("Find the value of $b$.", 1, ans.int(b), `$2b = ${2 * b}$, so $b = ${b}$.`),
      P("Find the value of $c$.", 2, ans.int(c), `$f'(${k}) = ${3 * a}(${k})^{2} ${signed(2 * b)}(${k}) + c = ${ev(d, k)}$`, `$${ev([3 * a, 2 * b, 0], k)} + c = ${ev(d, k)}$, so $c = ${c}$.`),
    ] };
  });
  L4("t5-vary-steepest-part-of-model", "inflexion-and-greatest-rate", "words", "5.7", ["find-second-derivative", "interpret-second-derivative", "concavity"], "Use the second derivative to find the steepest part of a model", ({ rng }) => {
    const [w, tt] = rng.pick([["The concentration of a medicine in the blood, $C$ milligrams per litre,", "hours"], ["The number of new orders for a game, $C$ hundred per day,", "days"], ["The brightness of a flare, $C$ units,", "seconds"]]), a = rng.int(12, 95) / 10, b = rng.pick([0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.1, 1.2]), f = (t) => a * t * t * Math.exp(-b * t), f1 = (t) => a * (2 * t - b * t * t) * Math.exp(-b * t), f2 = (t) => a * (2 - 4 * b * t + b * b * t * t) * Math.exp(-b * t), t1 = (2 - Math.SQRT2) / b, t0 = rng.pick([1, 2, 3]);
    return { params: { a, b, t0 }, stem: `${w} is modelled by $C(t) = ${num(a)}t^{2}\\mathrm{e}^{-${num(b)}t}$, where $t$ is the time in ${tt}, $t \\ge 0$.`, parts: [
      P(`Find $C''(${t0})$.`, 2, ans.sf(f2(t0)), "Find $C'(t)$ and then differentiate it numerically on the GDC, or use the product rule twice.", `$C''(${t0}) = ${sf(f2(t0))}$`),
      P(`Find the time, in ${tt}, at which $C$ is increasing most quickly.`, 3, ans.sf(t1, 3, mis(t1, [2 / b, "At that time $C$ is greatest, so its rate of change is zero."])), "$C'(t)$ is greatest where $C''(t) = 0$ and changes from positive to negative.", `The solutions of $C''(t) = 0$ are $t = ${sf(t1)}$ and $t = ${sf((2 + Math.SQRT2) / b)}$.`, `$C$ is increasing only at the first of these, so $t = ${sf(t1)}$.`),
      P("Find the greatest rate of increase of $C$.", 2, ans.sf(f1(t1)), `Find $C'(t)$ at $t = ${sf(t1, 5)}$.`, `$C'(${sf(t1, 5)}) = ${sf(f1(t1))}$`),
    ] };
  });

  // ======== 5.8 ========
  L1("t5-vary-second-derivative-test", "type-from-values", "words", "5.8", ["classify-stationary-points"], "Use the second derivative to classify a point", ({ rng }) => {
    const a = rng.int(-6, 8), z = rng.bool(0.25), m = z ? rng.nonzero(-7, 7) : 0, s = rng.nonzero(-9, 9), T = { max: O("max", "A local maximum"), min: O("min", "A local minimum"), none: O("none", "A point that is not stationary"), inf: O("inf", "A point of inflexion") }, k = z ? "none" : s > 0 ? "min" : "max";
    const why = { max: z ? "The first derivative must be zero at a local maximum." : "The second derivative is positive, so the curve bends upwards here.", min: z ? "The first derivative must be zero at a local minimum." : "The second derivative is negative, so the curve bends downwards here.", none: "The first derivative is zero, so the point is stationary.", inf: "The second derivative would have to be zero." };
    return { params: { m, s }, stem: `For a smooth curve $y = f(x)$ it is given that $f'(${a}) = ${m}$ and $f''(${a}) = ${s}$.`, parts: [
      P(`What does the curve have at the point where $x = ${a}$?`, 1, ans.choice(rng, T[k], Object.keys(T).filter((j) => j !== k).map((j) => ({ ...T[j], why: why[j] }))), z ? `The gradient at this point is $${m}$, which is not zero.` : `$f'(${a}) = 0$, so the point is stationary.`, z ? "So the point is not stationary, whatever the value of the second derivative is." : `$f''(${a})$ is ${s > 0 ? "positive, so the curve is concave up and the point is a local minimum" : "negative, so the curve is concave down and the point is a local maximum"}.`),
    ] };
  });
  L1("t5-vary-extreme-on-restricted-graph", "endpoint-extreme-from-graph", "graph", "5.8", ["closed-interval-extremes"], "Read the greatest or least value of a function on an interval", ({ rng }) => {
    const s = rng.sign(), v = rng.int(-2, 2), [l, r] = rng.shuffle([1, rng.int(2, 3)]), H = s > 0 ? rng.int(3, 6) : rng.int(-6, -3), f = (x) => H - s * (x - v) ** 2, a = v - l, b = v + r, c = [-s, 2 * s * v, H - s * v * v], far = l > r ? a : b, near = l > r ? b : a;
    return { params: { s }, graph: { x: [-6, 6], y: [-8, 8], xStep: 1, yStep: 1, functions: [curve(c, { domain: [a, b] })], points: [{ x: a, y: f(a) }, { x: b, y: f(b) }], alt: "Part of a parabola between two marked endpoints" }, stem: `The graph shows the function $f$, which is defined only for $${a} \\le x \\le ${b}$.`, parts: [
      P(`Write down the ${s > 0 ? "least" : "greatest"} value of $f(x)$.`, 1, ans.int(f(far), mis(f(far), [f(near), "Compare both ends of the graph."], [far, "That is the value of $x$, not the value of $f(x)$."], [H, "That is the value at the turning point."])), `The ${s > 0 ? "lowest" : "highest"} point of the graph is at an end, where $x = ${far}$.`, `Its $y$-coordinate is $${f(far)}$.`),
      P("Write down the value of $x$ at the turning point of the graph.", 1, ans.int(v), `The curve changes direction at $x = ${v}$.`),
    ] };
  });
  L2("t5-vary-greatest-product", "maximise-with-fixed-sum", "words", "5.8", ["optimisation-modelling", "optimise-given-function"], "Find the greatest product of two numbers with a fixed sum", ({ rng }) => {
    const k = rng.pick([1, 1, 2, 3]), S = 3 * rng.int(2, 12), x = (2 * S) / 3, m = k * x * x * (S - x);
    return { params: { S, k }, stem: `Two positive numbers $x$ and $y$ have sum $${S}$. Let $P = ${k === 1 ? "" : k}x^{2}y$.`, parts: [
      P("Find the value of $x$ for which $P$ is greatest.", 3, ans.int(x, mis(x, [S / 2, "The product has $x$ squared, so the best split is not into two equal numbers."])), `$y = ${S} - x$, so $P = ${coef(k, "x^{2}")}(${S} - x) = ${fmt.expr([[k * S, "x^{2}"], [-k, "x^{3}"]])}$.`, `$\\dfrac{\\mathrm{d}P}{\\mathrm{d}x} = ${2 * k * S}x - ${3 * k}x^{2} = ${coef(k, "x")}(${2 * S} - 3x)$`, `The derivative is zero when $x = 0$ or $x = ${x}$. Since $x$ is positive, $x = ${x}$.`, `$\\dfrac{\\mathrm{d}P}{\\mathrm{d}x}$ is positive for $0 < x < ${x}$ and negative for $${x} < x < ${S}$, so $P$ is greatest when $x = ${x}$.`),
      P("Find the greatest value of $P$.", 1, ans.int(m), `$y = ${S} - ${x} = ${S - x}$`, `$P = ${k === 1 ? "" : `${k} \\times `}${x}^{2} \\times ${S - x} = ${num(m)}$`),
    ] };
  });
  L2("t5-vary-three-solutions", "k-for-three-solutions", "equation", "5.8", ["find-stationary-points", "stationary-point-conditions"], "Use turning points to count the solutions of an equation", ({ rng }) => {
    const C0 = until(() => { const m = rng.int(1, 4), h = rng.int(-2, 2), c = rng.int(-9, 9), s = rng.sign(), C = [s, -3 * s * h, 3 * s * (h * h - m * m), c]; return Math.max(Math.abs(ev(C, h - m)), Math.abs(ev(C, h + m))) < 91 && { m, h, s, C }; }), { m, h, s, C } = C0, [p, q] = [h - m, h + m], hi = Math.max(ev(C, p), ev(C, q)), lo = Math.min(ev(C, p), ev(C, q)), xh = ev(C, p) === hi ? p : q, xl = xh === p ? q : p;
    return { params: { C }, stem: `The function $f$ is given by $f(x) = ${poly(C)}$. The equation $f(x) = k$ has three different real solutions only when $a < k < b$.`, parts: [
      P("Find the value of $b$.", 3, ans.int(hi, mis(hi, [xh, "That is the $x$-coordinate of the turning point. Find $f(x)$ there."])), `$f'(x) = ${poly(D(C))} = ${3 * s}${p === 0 ? "x" : fmt.factor(p)}${q === 0 ? "x" : fmt.factor(q)}$`.replace(/(-?3)(\([^)]*\))x\$$/, "$1x$2$"), `The turning points are at $x = ${p}$ and $x = ${q}$.`, `A horizontal line crosses the curve three times only when it is between the local minimum and the local maximum. The local maximum value is $f(${xh}) = ${hi}$, so $b = ${hi}$.`),
      P("Find the value of $a$.", 1, ans.int(lo), `The local minimum value is $f(${xl}) = ${lo}$, so $a = ${lo}$.`),
    ] };
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
