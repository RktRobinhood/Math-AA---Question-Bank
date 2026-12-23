/* More kinds of question for AI HL logarithms, rational exponents and complex numbers in Cartesian form (1.9, 1.10, 1.12).
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-d-3.mjs, same ids. */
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
  const LG = "\\log_{10} ", ten = (n) => { const v = num(r9(10 ** n)); return n === 1 ? v : `10^{${num(n)}} = ${v}`; };

  // ======== 1.9 laws of logarithms ========
  add("t1-vary-ai-false-law", "spot-the-false-statement", "equation", 1, N, "1.9", "combine expand", "Which statement about logarithms is false?", ({ rng }) => {
    const L = rng.bool() ? "\\ln " : LG, q = rng.int(2, 6), p = q * rng.int(2, 5), n = rng.int(2, 3);
    const T = { sum: `${L}${p} + ${L}${q} = ${L}${p * q}`, diff: `${L}${p} - ${L}${q} = ${L}${p / q}`, pow: `${n}${L}${q} = ${L}${q ** n}`, rec: `${L}${frac(1, p)} = -${L}${p}` }, F = { sumadd: [`${L}${p} + ${L}${q} = ${L}${p + q}`, "Adding logarithms multiplies the numbers."], diffsub: [`${L}${p} - ${L}${q} = ${L}${p - q}`, "Subtracting logarithms divides the numbers."], powmul: [`${n}${L}${q} = ${L}${n * q}`, "A number in front of a logarithm becomes a power."], quot: [`\\dfrac{${L}${p}}{${L}${q}} = ${L}${p / q}`, "The quotient law is for a difference of logarithms, not for a quotient of logarithms."] };
    const f = rng.pick(Object.keys(F).filter((k) => !(k === "sumadd" && p * q === p + q) && !(k === "powmul" && n * q === q ** n) && !(k === "diffsub" && p - q === p / q))), v = (k) => ({ k, p, q, n });
    return { params: { p, q, n }, stem: "Four statements about logarithms are given below.", parts: [
      P("Which statement is false?", 1, ans.choice(rng, O(v(f), M(F[f][0])), rng.sample(Object.keys(T), 3).map((k) => O(v(k), M(T[k]), "This statement is true. It uses one of the laws of logarithms correctly."))), F[f][1], { sumadd: `The correct result is $${T.sum}$.`, diffsub: `The correct result is $${T.diff}$.`, powmul: `The correct result is $${T.pow}$.`, quot: `The correct result is $${T.diff}$.` }[f]),
    ] };
  });
  add("t1-vary-ai-known-logs", "build-from-two-logs", "equation", 1, N, "1.9", "expand combine", "Use two known logarithms to find others", ({ rng }) => {
    const [a, b, la, lb] = rng.pick([[2, 3, 0.301, 0.477], [2, 7, 0.301, 0.845], [3, 5, 0.477, 0.699], [3, 7, 0.477, 0.845], [5, 7, 0.699, 0.845], [2, 11, 0.301, 1.041]]);
    const A3 = la.toFixed(3), B3 = lb.toFixed(3), pool = [[a * b, `${LG}${a} + ${LG}${b}`, la + lb, `${a} \\times ${b}`, `${A3} + ${B3}`], [a * a, `2${LG}${a}`, 2 * la, `${a}^{2}`, `2 \\times ${A3}`], [b * b, `2${LG}${b}`, 2 * lb, `${b}^{2}`, `2 \\times ${B3}`], [b / a, `${LG}${b} - ${LG}${a}`, lb - la, `\\dfrac{${b}}{${a}}`, `${B3} - ${A3}`], [10 * a, `${LG}${a} + ${LG}10`, la + 1, `${a} \\times 10`, `${A3} + 1`], [10 * b, `${LG}${b} + ${LG}10`, lb + 1, `${b} \\times 10`, `${B3} + 1`], [a * a * b, `2${LG}${a} + ${LG}${b}`, 2 * la + lb, `${a}^{2} \\times ${b}`, `2 \\times ${A3} + ${B3}`]];
    const s = rng.sample(pool, 2);
    return { params: { a, b, la, lb, n: s.map((x) => x[0]) }, stem: `Use the values $${LG}${a} \\approx ${num(la)}$ and $${LG}${b} \\approx ${num(lb)}$.`, parts: s.map((x) => P(`Find an approximate value of $${LG}${Number.isInteger(x[0]) ? x[0] : `\\left(${x[3]}\\right)`}$ to three decimal places.`, 1, ans.dec(r9(x[2])), Number.isInteger(x[0]) ? `$${x[0]} = ${x[3]}$, so the logarithm is $${x[1]}$.` : `This is the logarithm of a quotient, so subtract: $${x[1]}$`, `$${x[4]} = ${r9(x[2]).toFixed(3)}$`)) };
  });
  add("t1-vary-ai-undo-one-log", "number-from-its-logarithm", "equation", 1, N, "1.9", "solve-equation", "Solve an equation with one logarithm", ({ rng }) => {
    const n = rng.int(-2, 4), k = rng.pick([2, 4, 5, 8, 10, 20, 25, 50]), f = rng.int(0, 2), T = 10 ** n, [eq, x, w] = [[`${LG}(${k}x) = ${n}`, T / k, `$${k}x = ${ten(n)}$`], [`${LG}x - ${LG}${k} = ${n}`, T * k, `$${LG}\\left(\\dfrac{x}{${k}}\\right) = ${n}$, so $\\dfrac{x}{${k}} = ${ten(n)}$.`], [`${LG}x + ${LG}${k} = ${n}`, T / k, `$${LG}(${k}x) = ${n}$, so $${k}x = ${ten(n)}$.`]][f];
    return { params: { n, k, f }, stem: `It is given that $${eq}$, where $x > 0$.`, parts: [P("Find the value of $x$.", 2, ans.dec(r9(x)), w, `$x = ${num(r9(x))}$`)] };
  });
  add("t1-vary-ai-remove-logs", "relation-without-logs", "equation", 2, N, "1.9", "combine solve-equation", "Turn a relation between logarithms into a formula", ({ rng }) => {
    const n = rng.int(2, 3), c = rng.int(2, 9), u = rng.int(2, 5), v = until(() => { const v = rng.int(2, 9); return v !== u && v; }), Yv = c * v ** n;
    return { params: { n, c, u, Y: Yv }, stem: `The positive variables $x$ and $y$ satisfy $\\ln y = ${n}\\ln x + \\ln ${c}$.`, parts: [
      P(`Find the value of $y$ when $x = ${u}$.`, 2, ans.int(c * u ** n, { misconceptions: [{ value: n * u + c, text: "Combine the logarithms first. The laws do not let you remove each logarithm separately." }].filter((m) => m.value !== c * u ** n) }), `$\\ln y = \\ln x^{${n}} + \\ln ${c} = \\ln\\left(${c}x^{${n}}\\right)$, so $y = ${c}x^{${n}}$.`, `$y = ${c} \\times ${u}^{${n}} = ${c * u ** n}$`),
      P(`Find the value of $x$ when $y = ${num(Yv)}$.`, 2, ans.int(v), `$${c}x^{${n}} = ${num(Yv)}$, so $x^{${n}} = ${v ** n}$.`, `$x > 0$, so $x = ${v}$.`),
    ] };
  });
  add("t1-vary-ai-log-difference-equation", "solve-difference-of-logs", "equation", 2, C, "1.9", "solve-equation combine", "Solve an equation with a difference of natural logarithms", ({ rng }) => {
    const { a, c, k, x } = until(() => { const a = rng.int(2, 30), c = rng.int(3, 25) / 10, k = c === 1 ? 0 : Math.exp(c), x = a / (k - 1); return k && !edge(k) && !edge(x) && { a, c, k, x }; });
    return { params: { a, c }, stem: `Consider the equation $\\ln(x + ${a}) - \\ln x = ${num(c)}$, where $x > 0$.`, parts: [
      P(`The equation can be written as $\\dfrac{x + ${a}}{x} = k$. Find the value of $k$.`, 2, ans.sf(k), `$\\ln\\left(\\dfrac{x + ${a}}{x}\\right) = ${num(c)}$`, `$k = ${EX}^{${num(c)}} = ${sf(k)}$`),
      P("Solve the equation.", 2, ans.sf(x), `$x + ${a} = ${sf(k, 5)}x$`, `$x = \\dfrac{${a}}{${sf(k, 5)} - 1} = ${sf(x)}$`),
    ] };
  });
  add("t1-vary-ai-simultaneous-logs", "two-unknowns-in-logs", "equation", 3, N, "1.9", "solve-equation combine", "Solve simultaneous equations written with logarithms", ({ rng }) => {
    const { u, v, a, b, c } = until(() => { const u = rng.int(-1, 4), v = rng.int(-1, 4), a = rng.int(1, 3), b = rng.int(1, 3), c = rng.int(2, 3); return u !== v && u && v && u + a * v !== 0 && b * u - v !== 0 && { u, v, a, b, c }; }), p = u + a * v, q = b * u - v, ex = 2 * u + c * v, C1 = (k) => (k === 1 ? "" : k); 
    return { params: { a, b, p, q, c }, stem: `The positive numbers $x$ and $y$ satisfy the equations $${LG}x + ${C1(a)}${LG}y = ${num(p)}$ and $${C1(b)}${LG}x - ${LG}y = ${num(q)}$.`, parts: [
      P("Find the value of $x$.", 3, ans.dec(r9(10 ** u)), `Let $X = ${LG}x$ and $Y = ${LG}y$. Then $${expr([[1, "X"], [a, "Y"]])} = ${num(p)}$ and $${expr([[b, "X"], [-1, "Y"]])} = ${num(q)}$.`, `${a === 1 ? "Add the two equations" : `Add $${a}$ times the second equation to the first`}: $${1 + a * b}X = ${num(p + a * q)}$`, `$X = ${num(u)}$, so $x = ${ten(u)}$.`),
      P("Find the value of $y$.", 1, ans.dec(r9(10 ** v)), `$Y = ${num(v)}$, so $y = ${ten(v)}$.`),
      P(`Find the value of $${LG}\\left(x^{2}y^{${c}}\\right)$.`, 2, ans.int(ex), `$2${LG}x + ${c}${LG}y = 2${br(u)} + ${c}${br(v)}$`, `$= ${num(ex)}$`),
    ] };
  });
  add("t1-vary-ai-repair-log-solution", "first-wrong-line-and-solution", "equation", 3, N, "1.9", "solve-equation combine", "Find the mistake in a solution with logarithms, then correct it", ({ rng }) => {
    const { a, k, b, x, bad } = until(() => { const k = rng.int(2, 5), x = rng.int(1, 14), b = rng.int(0, 4), a = k * (x + b) - x; return a > 1 && a > b * k * k && a < 60 && a !== b * k && a - b !== k && { a, k, b, x, bad: rng.int(1, 2) }; });
    const R = b ? `x + ${b}` : "x", l1 = `\\ln(x + ${a}) - \\ln${b ? `(${R})` : " x"} = \\ln ${k}`;
    // the student either subtracts the arguments (line two) or inverts the quotient when clearing it (line three)
    const lines = bad === 1 ? [l1, `\\ln\\left(x + ${a} - (${R})\\right) = \\ln ${k}`, `${a - b} = ${k}`] : [l1, `\\ln\\left(\\dfrac{x + ${a}}{${R}}\\right) = \\ln ${k}`, `${k}(x + ${a}) = ${R}`, `${coef(k - 1, "x")} = ${num(b - a * k)}`];
    const set = { 0: O(0, "The first line", "This line is only the equation itself."), 1: O(1, "The second line", "Check how the two logarithms are combined."), 2: O(2, "The third line", "Check whether each line follows from the line before it."), 3: O(3, "The fourth line", "This line follows from the line before it. The mistake is earlier.") };
    if (bad === 1) delete set[3];
    return { params: { a, b, k, bad }, stem: `A student tries to solve the equation $${l1}$, where $x > 0$. The lines of the student's work, in order, are: ${lines.map(M).join("; ")}.`, parts: [
      P("Which line contains the first mistake?", 1, pickOne(rng, set, String(bad)), bad === 1 ? "A difference of logarithms is the logarithm of a quotient, not of a difference." : `The quotient is equal to $${k}$, so $x + ${a} = ${k}${b ? `(${R})` : "x"}$. The student multiplied the wrong side.`),
      P("Find the correct value of $x$.", 3, ans.int(x), `$\\dfrac{x + ${a}}{${R}} = ${k}$`, `$x + ${a} = ${k}${b ? `(${R})` : "x"}$`, k === 2 ? `$x = ${x}$` : `$${k - 1}x = ${a - b * k}$, so $x = ${x}$.`),
      P(`The right side of the equation is changed to $2\\ln ${k}$. Find the new solution.`, 2, ans.frac((a - b * k * k) / fmt.gcd(a - b * k * k, k * k - 1), (k * k - 1) / fmt.gcd(a - b * k * k, k * k - 1)), `$2\\ln ${k} = \\ln ${k * k}$, so $x + ${a} = ${k * k}${b ? `(${R})` : "x"}$.`, `$${k * k - 1}x = ${a - b * k * k}$, so $x = ${frac(a - b * k * k, k * k - 1)}$.`),
    ] };
  });
  add("t1-vary-ai-growth-crossing", "time-from-two-growth-models", "words", 4, C, "1.9", "solve-equation ratio-quotient-law", "Use logarithms to compare two growing amounts", ({ rng }) => {
    const { A, B, p, q, t, u, m } = until(() => { const A = 100 * rng.int(20, 60), B = A + 100 * rng.int(8, 60), p = rng.int(35, 90) / 10, q = rng.int(8, 30) / 10, m = rng.int(2, 3), g = Math.log((100 + p) / (100 + q)), t = Math.log(B / A) / g, u = Math.log((m * B) / A) / g; return p - q > 1.5 && t > 4 && u < 90 && !edge(t) && !edge(u) && { A, B, p, q, t, u, m }; });
    const s = rng.pick([["The population of town", "is", "people"], ["The number of members of club", "is", "members"]]), k = (100 + p) / (100 + q);
    return { params: { A, B, p, q, m }, stem: `${s[0]} $\\mathrm{X}$ is $${num(A)}$ and grows by $${num(p)}\\%$ each year. ${s[0]} $\\mathrm{Y}$ is $${num(B)}$ and grows by $${num(q)}\\%$ each year.`, parts: [
      P("Find the number of years until the two numbers are equal.", 4, ans.sf(t), `$${num(A)} \\times ${num(r9(1 + p / 100))}^{t} = ${num(B)} \\times ${num(r9(1 + q / 100))}^{t}$`, `Take logarithms and use the laws: $t\\left(\\ln ${num(r9(1 + p / 100))} - \\ln ${num(r9(1 + q / 100))}\\right) = \\ln ${num(B)} - \\ln ${num(A)}$`, `$t = \\dfrac{${sf(Math.log(B / A), 4)}}{${sf(Math.log(k), 4)}} = ${sf(t)}$`),
      P(`Find the number of years until the number for $\\mathrm{X}$ is $${m}$ times the number for $\\mathrm{Y}$.`, 3, ans.sf(u), `The right-hand side is now $\\ln(${m} \\times ${num(B)}) - \\ln ${num(A)} = ${sf(Math.log((m * B) / A), 4)}$.`, `$t = \\dfrac{${sf(Math.log((m * B) / A), 4)}}{${sf(Math.log(k), 4)}} = ${sf(u)}$`),
    ] };
  });

  // ======== 1.10 rational exponents ========
  const fr = (n, d) => (d === 1 ? String(n) : `\\frac{${n}}{${d}}`), pw = (b, n, d) => { const g = fmt.gcd(n, d); return `${b}^{${n < 0 ? "-" : ""}${fr(Math.abs(n) / g, d / g)}}`; };
  add("t1-vary-ai-between-integers", "consecutive-integers-around-a-root", "equation", 1, N, "1.10", "evaluate-numerical", "Between which two whole numbers is this power?", ({ rng }) => {
    const { d, m, n } = until(() => { const d = rng.pick([2, 3, 3, 4]), m = rng.int(2, d === 2 ? 14 : d === 3 ? 7 : 4), n = rng.int(m ** d + 1, (m + 1) ** d - 1); return { d, m, n }; });
    return { params: { d, n }, stem: `The value of $${n}^{\\frac{1}{${d}}}$ lies between two consecutive integers.`, parts: [
      P("Write down the smaller of the two integers.", 2, ans.int(m), `$${n}^{\\frac{1}{${d}}}$ is the number that gives $${n}$ when it is raised to the power $${d}$.`, `$${m}^{${d}} = ${m ** d}$ and $${m + 1}^{${d}} = ${(m + 1) ** d}$. The number $${n}$ is between these, so the smaller integer is $${m}$.`),
    ] };
  });
  add("t1-vary-ai-compare-powers", "order-powers-of-one-base", "equation", 1, N, "1.10", "evaluate-numerical", "Which power is the greatest?", ({ rng }) => {
    const [b, den] = rng.pick([[2, 1], [3, 1], [5, 1], [7, 1], [10, 1], [1, 2], [1, 3], [1, 5], [2, 3], [3, 4]]), E0 = rng.sample([[-1, 2], [-2, 3], [-1, 1], [-3, 2], [1, 2], [2, 3], [3, 4], [1, 1], [3, 2], [1, 3]], 4), big = b > den, val = ([n, d]) => (b / den) ** (n / d), up = rng.bool(), B0 = den === 1 ? String(b) : `\\left(\\dfrac{${b}}{${den}}\\right)`;
    const best = E0.reduce((x, y) => (up === val(y) > val(x) ? y : x)), t = (e) => M(e[0] === e[1] ? B0 : pw(B0, ...e));
    return { params: { b, den, up }, stem: "Do not use a calculator to find the values.", parts: [
      P(`Which of these numbers is the ${up ? "greatest" : "smallest"}?`, 1, ans.choice(rng, O(best, t(best)), E0.filter((e) => e !== best).map((e) => O(e, t(e), big ? "For a base greater than one, a greater exponent gives a greater value." : "For a base between zero and one, a greater exponent gives a smaller value."))), `The base is ${big ? "greater than $1$, so the value increases" : "between $0$ and $1$, so the value decreases"} as the exponent increases.`, `Choose the ${up === big ? "greatest" : "smallest"} exponent, $${frac(best[0], best[1])}$.`),
    ] };
  });
  add("t1-vary-ai-missing-exponent", "exponent-in-a-product", "equation", 1, N, "1.10", "simplify-algebraic", "Find the missing exponent", ({ rng }) => {
    const { f, a, b, c, k } = until(() => { const f = rng.int(0, 2), b = rng.int(2, 5), a = rng.int(1, 7), c = rng.int(1, 5), k = f === 0 ? [c * b - a, b] : f === 1 ? [c * b + a, b] : [c * b, a]; return a % b && k[0] && (f !== 2 || a > 1) && fmt.gcd(a, b) === 1 && { f, a, b, c, k }; });
    const e = pw("x", a, b), t = [`${e} \\times x^{k} = ${c === 1 ? "x" : `x^{${c}}`}`, `\\dfrac{x^{k}}{${e}} = ${c === 1 ? "x" : `x^{${c}}`}`, `\\left(${e}\\right)^{k} = ${c === 1 ? "x" : `x^{${c}}`}`][f];
    return { params: { f, a, b, c }, stem: `For all $x > 0$, $${t}$.`, parts: [P("Find the value of $k$.", 2, ans.frac(...k), [`Add the exponents: $${frac(a, b)} + k = ${c}$`, `Subtract the exponents: $k - ${frac(a, b)} = ${c}$`, `Multiply the exponents: $${frac(a, b)}k = ${c}$`][f], `$k = ${frac(...k)}$`)] };
  });
  add("t1-vary-ai-name-the-mistake", "what-went-wrong", "equation", 1, N, "1.10", "evaluate-numerical", "What mistake gives this wrong value?", ({ rng }) => {
    const { r, d, n } = until(() => { const [r, d, n] = rng.pick([[2, 3, 2], [3, 3, 2], [4, 3, 2], [5, 3, 2], [2, 3, 4], [3, 2, 3], [4, 2, 3], [5, 2, 3], [6, 2, 3], [2, 4, 3], [3, 4, 3], [2, 5, 2], [2, 5, 3], [10, 2, 3], [10, 3, 2]]); return { r, d, n }; }), b = r ** d, right = r ** n, D = ["", "", "square", "cube", "fourth", "fifth"][d];
    const all = { mult: [r9((b * n) / d), "They multiplied the base by the exponent"], root: [r, `They found the ${D} root but did not use the numerator`], pow: [b ** n, "They used the numerator as a power but did not find a root"], sum: [r * n, "They found the root, then multiplied by the numerator"] };
    const ok = Object.keys(all).filter((k) => all[k][0] !== right && Number.isInteger(all[k][0]) && Object.keys(all).filter((j) => all[j][0] === all[k][0]).length === 1), k = rng.pick(ok);
    return { params: { b, n, d, w: all[k][0] }, stem: `A student writes $${b}^{\\frac{${n}}{${d}}} = ${num(all[k][0])}$. This is wrong.`, parts: [
      P(`Find the correct value of $${b}^{\\frac{${n}}{${d}}}$.`, 1, ans.int(right), `The ${D} root of $${b}$ is $${r}$, and $${r}^{${n}} = ${right}$.`),
      P("Which mistake gives the student's value?", 1, ans.choice(rng, O(k, all[k][1]), Object.keys(all).filter((j) => j !== k).map((j) => O(j, all[j][1], `This mistake gives $${Number.isInteger(all[j][0]) ? num(all[j][0]) : frac(b * n, d)}$.`))), { mult: `$${b} \\times ${frac(n, d)} = ${num(all[k][0])}$. The exponent is not a factor.`, root: `The ${D} root of $${b}$ is $${r}$. The student did not raise it to the power $${n}$.`, pow: `$${b}^{${n}} = ${num(all[k][0])}$. The student did not take the ${D} root of $${b}$.`, sum: `The ${D} root of $${b}$ is $${r}$, and $${r} \\times ${n} = ${num(all[k][0])}$. The root must be raised to the power $${n}$, not multiplied by it.` }[k]),
    ] };
  });
  add("t1-vary-ai-undo-fraction-power", "base-from-a-power", "equation", 2, N, "1.10", "evaluate-numerical simplify-algebraic", "Solve equations with a fractional power", ({ rng }) => {
    const { r, n, d, c, s, m, e } = until(() => { const [r, n, d] = rng.pick([[2, 3, 2], [3, 3, 2], [4, 3, 2], [5, 3, 2], [2, 3, 4], [3, 3, 4], [2, 5, 2], [3, 5, 2], [2, 3, 5]]), [s, m, e] = rng.pick([[2, 1, 2], [3, 1, 2], [4, 1, 2], [5, 1, 2], [2, 1, 3], [3, 1, 3], [4, 1, 3], [5, 1, 3], [2, 3, 2], [3, 3, 2]]); return { r, n, d, c: rng.int(2, 6), s, m, e }; });
    return { params: { n, d, c, K: c * r ** n, m, e, S: s ** m }, stem: "In each equation, $x > 0$.", parts: [
      P(`Solve $${c}x^{\\frac{${n}}{${d}}} = ${num(c * r ** n)}$.`, 2, ans.int(r ** d), `$x^{\\frac{${n}}{${d}}} = ${r ** n}$, so $x = ${r ** n}^{\\frac{${d}}{${n}}}$.`, `The ${n === 3 ? "cube" : "fifth"} root of $${r ** n}$ is $${r}$, and $${r}^{${d}} = ${r ** d}$.`),
      P(`Solve $x^{-\\frac{${m}}{${e}}} = ${frac(1, s ** m)}$.`, 2, ans.int(s ** e), `Take reciprocals: $x^{\\frac{${m}}{${e}}} = ${s ** m}$`, m === 1 ? `$x = ${s}^{${e}} = ${s ** e}$` : `$x^{\\frac{1}{${e}}} = ${s}$, so $x = ${s}^{${e}} = ${s ** e}$.`),
    ] };
  });
  add("t1-vary-ai-scaling-by-powers", "factor-in-and-factor-out", "words", 2, N, "1.10", "evaluate-numerical simplify-algebraic", "How a fractional power changes a scale factor", ({ rng }) => {
    const { s, n, d, u, v } = until(() => { const [s, e] = rng.pick([[["The cost $T$ of a storage tank", "its volume $x$"], [[2, 3], [3, 4]]], [["The energy $T$ that an animal uses in one day", "its mass $x$"], [[2, 3], [3, 4]]], [["The time $T$ for a planet to go once around its star", "its mean distance $x$ from the star"], [[3, 2]]], [["The number $T$ of plant species on an island", "the area $x$ of the island"], [[1, 3], [1, 4]]], [["The time $T$ for a ball to fall to the ground", "the height $x$ of the fall"], [[1, 2]]], [["The amount $T$ of water that flows each second through a V-shaped gap in a wall", "the depth $x$ of the water"], [[5, 2]]]]), [n, d] = rng.pick(e), u = rng.int(2, 5), v = rng.int(2, 4); return u !== v && u ** d < 700 && { s, n, d, u, v }; });
    return { params: { n, d, u, v }, stem: `${s[0]} is modelled by $T = kx^{\\frac{${n}}{${d}}}$, where $x$ is ${s[1].replace(" $x$", "")} and $k$ is a positive constant.`, parts: [
      P(`The value of $x$ is multiplied by $${u ** d}$. Find the number by which $T$ is multiplied.`, 2, ans.int(u ** n), `$T$ is multiplied by $${u ** d}^{\\frac{${n}}{${d}}}$.`, `$${u ** d}^{\\frac{1}{${d}}} = ${u}$, and $${u}^{${n}} = ${u ** n}$.`.replace(`$${u}^{1} = ${u}$`, `the exponent has numerator $1$, so the number is $${u}$`)),
      P(`Find the number by which $x$ must be multiplied so that $T$ is multiplied by $${v ** n}$.`, 2, ans.int(v ** d), `$m^{\\frac{${n}}{${d}}} = ${v ** n}$, so $m = ${v ** n}^{${n === 1 ? d : `\\frac{${d}}{${n}}`}}$.`, `$m = ${v}^{${d}} = ${v ** d}$`),
    ] };
  });
  add("t1-vary-ai-wrong-exponent-line", "find-and-correct-the-line", "equation", 2, N, "1.10", "simplify-algebraic roots-as-powers", "Find the mistake in a simplification, then correct it", ({ rng }) => {
    // sqrt[d]{x^p} times x^q over x^s, with one wrong line
    const { d, p, q, s, bad, k } = until(() => { const d = rng.int(2, 5), p = rng.int(1, 7), q = rng.int(1, 4), s = rng.int(1, 5), k = p + d * q - d * s; return p % d && fmt.gcd(p, d) === 1 && k && p * q + 0 !== p + d * q && { d, p, q, s, bad: rng.int(1, 3), k }; });
    const X = (n, m) => (fmt.gcd(n, m) === m ? (n / m === 1 ? "x" : `x^{${num(n / m)}}`) : pw("x", n, m)), root = `\\sqrt${d === 2 ? "" : `[${d}]`}{${p === 1 ? "x" : `x^{${p}}`}}`, xq = q === 1 ? "x" : `x^{${q}}`, xs = s === 1 ? "x" : `x^{${s}}`;
    const l0 = `\\dfrac{${root} \\times ${xq}}{${xs}}`, e = bad === 1 ? [d, p] : [p, d], l1 = `\\dfrac{${X(...e)} \\times ${xq}}{${xs}}`, f = bad === 2 ? [e[0] * q, e[1]] : [e[0] + q * e[1], e[1]], l2 = `\\dfrac{${X(...f)}}{${xs}}`, g = bad === 3 ? [f[0] + s * f[1], f[1]] : [f[0] - s * f[1], f[1]], l3 = g[0] ? X(...g) : "1";
    const set = { 1: O(1, "The first step, from the root to a power", "Check how a root is written as a power."), 2: O(2, "The second step, multiplying the powers", "Check what happens to the exponents when powers are multiplied."), 3: O(3, "The third step, dividing the powers", "Check what happens to the exponents when powers are divided.") };
    return { params: { d, p, q, s, bad }, stem: `For $x > 0$, a student simplifies $${l0}$ in three steps. After the first step the student has $${l1}$, after the second step $${l2}$, and after the third step $${l3}$.`, parts: [
      P("In which step is the mistake?", 1, pickOne(rng, set, String(bad)), ["", `$${root} = ${X(p, d)}$: the root is the denominator of the exponent.`, "When powers of the same base are multiplied, the exponents are added.", "When powers of the same base are divided, the exponents are subtracted."][bad]),
      P("The correct result is $x^{k}$. Find the value of $k$.", 2, ans.frac(k, d), `$k = ${frac(p, d)} + ${q} - ${s}$`, `$k = ${frac(k, d)}$`),
    ] };
  });
  add("t1-vary-ai-nested-roots", "exponent-of-nested-roots", "equation", 3, N, "1.10", "roots-as-powers simplify-algebraic evaluate-numerical", "Write nested roots as one power, then solve an equation", ({ rng }) => {
    const { a, b, m, n, t } = until(() => { const a = rng.int(1, 3), b = rng.int(2, 3), m = rng.int(2, 3), n = a * b + 1, t = rng.int(2, 3); return t ** (b * m) < 5000 && t ** n < 20000 && { a, b, m, n, t }; }); // mth root of (x^a times bth root of x) = x^(n/(bm))
    const g = fmt.gcd(n, b * m), N1 = n / g, D1 = b * m / g, rt = (k, s) => `\\sqrt${k === 2 ? "" : `[${k}]`}{${s}}`, w = rng.int(1, 3), xa = a === 1 ? "x" : `x^{${a}}`;
    return { params: { a, b, m, t: t ** N1, w }, stem: `Let $f(x) = ${rt(m, `${xa}${rt(b, "x")}`)}$ for $x > 0$.`, parts: [
      P("The function can be written as $f(x) = x^{p}$. Find the value of $p$.", 3, ans.frac(n, b * m), `$${rt(b, "x")} = x^{\\frac{1}{${b}}}$, so the expression inside the outer root is $x^{\\frac{${n}}{${b}}}$.`, `The outer root divides the exponent by $${m}$.`, `$p = ${frac(n, b * m)}$`),
      P(`Solve $f(x) = ${t ** N1}$.`, 2, ans.int(t ** D1), `$x = ${t ** N1}^{\\frac{${D1}}{${N1}}}$`.replace(`\\frac{${D1}}{1}`, String(D1)), `$x = ${t}^{${D1}} = ${t ** D1}$`),
      P(`Find the value of $q$ for which $x^{q}f(x) = ${w === 1 ? "x" : `x^{${w}}`}$ for all $x > 0$.`, 1, ans.frac(w * b * m - n, b * m), `$q = ${w} - ${frac(n, b * m)} = ${frac(w * b * m - n, b * m)}$`),
    ] };
  });

  // ======== 1.12 complex numbers in Cartesian form ========
  add("t1-vary-ai-match-parts", "unknowns-from-equal-numbers", "equation", 1, N, "1.12", "equate-parts arithmetic", "Compare real and imaginary parts", ({ rng }) => {
    const { p, q, a, b, u, v } = until(() => { const p = rng.int(2, 6), q = rng.int(2, 6), a = rng.nonzero(-7, 7), b = rng.nonzero(-7, 7), u = rng.nonzero(-9, 9), v = rng.nonzero(-9, 9); return p * a + u && q * b + v && { p, q, a, b, u, v }; });
    return { params: { p, q, u, v, R: p * a + u, J: q * b + v }, stem: `The real numbers $a$ and $b$ satisfy $(${lin(p, u, "a")}) + (${lin(q, v, "b")})${I} = ${cx(p * a + u, q * b + v)}$.`, parts: [
      P("Find the value of $a$.", 1, ans.int(a), `The real parts are equal: $${lin(p, u, "a")} = ${num(p * a + u)}$, so $a = ${num(a)}$.`),
      P("Find the value of $b$.", 1, ans.int(b), `The imaginary parts are equal: $${lin(q, v, "b")} = ${num(q * b + v)}$, so $b = ${num(b)}$.`),
    ] };
  });
  add("t1-vary-ai-powers-of-i", "high-power-of-i", "equation", 1, N, "1.12", "arithmetic", "Find a high power of i", ({ rng }) => {
    const n = rng.int(9, 99), k = rng.int(2, 9), j = n % 4, set = [["1", ""], ["1", I], ["-1", ""], ["-1", I]].map(([s, u], i) => O(i, M(`${s === "-1" ? "-" : ""}${k}${u}`), "Divide the exponent by four and use the remainder."));
    return { params: { n, k }, stem: `The powers of $${I}$ repeat: $${I}^{2} = -1$ and $${I}^{4} = 1$.`, parts: [
      P(`Which number is equal to $${k}${I}^{${n}}$?`, 1, ans.choice(rng, set[j], set.filter((_, i) => i !== j)), `$${n} = 4 \\times ${(n - j) / 4}${j ? ` + ${j}` : ""}$, so $${I}^{${n}} = ${["1", I, "-1", "-" + I][j]}$.`),
    ] };
  });
  add("t1-vary-ai-which-has-complex-roots", "quadratic-with-no-real-roots", "equation", 1, N, "1.12", "quadratic-complex-roots", "Which quadratic equation has no real roots?", ({ rng }) => {
    const mk = (f) => until(() => { const a = rng.int(1, 3), b = rng.nonzero(-7, 7), c = rng.nonzero(-9, 9), D = b * b - 4 * a * c; return f(D) && { a, b, c, D }; });
    const qs = until(() => { const t = [mk((D) => D < 0 && D > -30), mk((D) => D > 0 && D < 30), mk((D) => D === 0), mk((D) => D > 0)]; return new Set(t.map((x) => [x.a, x.b, x.c].join())).size === 4 && t; }), t = (x) => M(`${poly([x.a, x.b, x.c])} = 0`), g = qs[0];
    return { params: {}, stem: "The graph of a quadratic function does not meet the $x$-axis when the equation has no real roots. Its two roots are then complex numbers.", parts: [
      P("Which equation has two complex roots that are not real?", 2, ans.choice(rng, O([g.a, g.b, g.c], t(g)), qs.slice(1).map((x) => O([x.a, x.b, x.c], t(x), x.D === 0 ? "The discriminant is zero, so there is one repeated real root." : "The discriminant is positive, so there are two real roots."))), "The roots are not real when the discriminant $b^{2} - 4ac$ is negative.", `For $${poly([g.a, g.b, g.c])} = 0$ the discriminant is $${paren(g.b)}^{2} - 4 \\times ${g.a} \\times ${paren(g.c)} = ${num(g.D)}$.`),
    ] };
  });
  add("t1-vary-ai-quadratic-from-root", "coefficients-from-one-root", "equation", 2, N, "1.12", "quadratic-complex-roots conjugate", "Find a real quadratic from one complex root", ({ rng }) => {
    const a = rng.nonzero(-7, 7), b = rng.nonzero(-8, 8);
    return { params: { a, b }, stem: `The equation $x^{2} + px + q = 0$ has real coefficients. One root is $${cx(a, b)}$.`, parts: [
      P("Write down the imaginary part of the other root.", 1, ans.int(-b), `The coefficients are real, so the other root is the conjugate, $${cx(a, -b)}$.`),
      P("Find the value of $p$.", 1, ans.int(-2 * a), `$\\left(x - (${cx(a, b)})\\right)\\left(x - (${cx(a, -b)})\\right) = 0$`, `The brackets multiply to give $(x ${signed(-a)})^{2} + ${b * b} = 0$.`, `The coefficient of $x$ is $${num(-2 * a)}$.`),
      P("Find the value of $q$.", 2, ans.int(a * a + b * b), `Expand $(x ${signed(-a)})^{2} + ${b * b} = 0$ to get $${poly([1, -2 * a, a * a + b * b])} = 0$.`, `$q = ${a * a} + ${b * b} = ${a * a + b * b}$`),
    ] };
  });
  add("t1-vary-ai-make-it-real", "parameter-for-a-real-product", "equation", 2, N, "1.12", "arithmetic equate-parts", "Choose a real number that makes a product real", ({ rng }) => {
    const { a, b, k, d } = until(() => { const a = rng.nonzero(-6, 6), b = rng.nonzero(-6, 6), d = rng.nonzero(-9, 9), k = -(a * d) / b; return Number.isInteger(k) && Math.abs(k) < 20 && !(k === a && d === -b) && { a, b, k, d }; });
    return { params: { a, b, d }, stem: `Let $z = ${cx(a, b)}$ and $w = k ${signed(d) === "+ 1" ? "+ " : signed(d) === "- 1" ? "- " : signed(d)}${I}$, where $k$ is a real number. The product $zw$ is a real number.`, parts: [
      P("Find the value of $k$.", 2, ans.int(k), `The imaginary part of $zw$ is $${expr([[b, "k"], [a * d, ""]])}$.`, `$${expr([[b, "k"], [a * d, ""]])} = 0$, so $k = ${num(k)}$.`),
      P("Find the value of $zw$.", 2, ans.int(a * k - b * d), `The real part is $${paren(a)} \\times ${paren(k)} - ${paren(b)} \\times ${paren(d)}$.`, `$zw = ${num(a * k - b * d)}$`),
    ] };
  });
  add("t1-vary-ai-distance-on-argand", "distance-and-middle", "equation", 2, C, "1.12", "argand-diagram arithmetic modulus-argument", "Distance and midpoint on an Argand diagram", ({ rng }) => {
    const { a, b, c, d, L } = until(() => { const [a, b, c, d] = [0, 0, 0, 0].map(() => rng.nonzero(-9, 9)), L = Math.hypot(a - c, b - d); return a !== c && b !== d && (a + c) % 2 === 0 && (b + d) % 2 === 0 && !edge(L) && { a, b, c, d, L }; });
    return { params: { a, b, c, d }, stem: `On an Argand diagram, the points $\\mathrm{A}$ and $\\mathrm{B}$ represent $z = ${cx(a, b)}$ and $w = ${cx(c, d)}$. The point $\\mathrm{M}$ is the midpoint of $[\\mathrm{AB}]$.`, parts: [
      P("Find the distance $\\mathrm{AB}$.", 2, ans.sf(L), `$\\mathrm{AB} = |z - w| = |${cx(a - c, b - d)}|$`, `$= \\sqrt{${paren(a - c)}^{2} + ${paren(b - d)}^{2}} = ${sf(L)}$`),
      P("The point $\\mathrm{M}$ represents $u$. Find the real part of $u$.", 1, ans.int((a + c) / 2), "$u = \\dfrac{z + w}{2}$", `The real part is $\\dfrac{${num(a)} + ${paren(c)}}{2} = ${num((a + c) / 2)}$.`),
      P("Find the imaginary part of $u$.", 1, ans.int((b + d) / 2), `$\\dfrac{${num(b)} + ${paren(d)}}{2} = ${num((b + d) / 2)}$`),
    ] };
  });
  add("t1-vary-ai-roots-from-graph", "complex-roots-from-a-parabola", "graph", 2, N, "1.12", "quadratic-complex-roots", "Read complex roots from a parabola above the axis", ({ rng }) => {
    const { h, k, s, a } = until(() => { const h = rng.nonzero(-4, 4), s = rng.int(1, 4), a = rng.int(1, 4), k = a * s * s; return k <= 12 && { h, s, a, k }; }), A = a === 1 ? "" : a, sq = `${factor(h)}^{2}`, si = `${s === 1 ? "" : s}${I}`;
    return { params: { h, k, a }, graph: { x: [-8, 8], y: [-2, 18], xStep: 2, yStep: 2, functions: [{ fn: { type: "poly", coeffs: [a * h * h + k, -2 * a * h, a] }, label: "f" }], points: [{ x: h, y: k }], alt: "A parabola that opens upwards, with its lowest point above the x-axis" }, stem: `The graph shows $f(x) = ${A}${sq} + c$, where $c$ is a constant. Its lowest point is $(${num(h)},\\, ${k})$. The equation $f(x) = 0$ has roots $p + q${I}$ and $p - q${I}$, where $p$ and $q$ are real and $q > 0$.`, parts: [
      P("Find the value of $p$.", 1, ans.int(h), `The lowest point gives $c = ${k}$, so $${A}${sq} = -${k}$.`, `$x = ${num(h)} \\pm ${si}$, so $p = ${num(h)}$.`),
      P("Find the value of $q$.", 2, ans.int(s), `$${sq} = -${s * s}$, so $x ${signed(-h)} = \\pm ${si}$.`, `$q = ${s}$`),
    ] };
  });
  add("t1-vary-ai-roots-triangle", "area-from-complex-roots", "equation", 3, N, "1.12", "quadratic-complex-roots argand-diagram", "Draw the triangle made by the roots of a quadratic", ({ rng }) => {
    const { a, b } = until(() => { const a = rng.nonzero(-9, 9), b = rng.int(2, 9); return Math.abs(a) !== b && { a, b }; }), p = -2 * a, q = a * a + b * b, k = rng.int(2, 4);
    return { params: { p, q, k }, stem: `The equation $z^{2} ${coef(p, "z").replace(/^-/, "- ").replace(/^(?!-)/, "+ ")} + ${q} = 0$ has two complex roots. On an Argand diagram the roots are the points $\\mathrm{A}$ and $\\mathrm{B}$, where $\\mathrm{A}$ is above the real axis, and $\\mathrm{O}$ is the origin.`, parts: [
      P("Find the imaginary part of the root at $\\mathrm{A}$.", 3, ans.int(b), `$z = \\dfrac{${num(-p)} \\pm \\sqrt{${p * p} - ${4 * q}}}{2}$`, `$\\sqrt{${p * p - 4 * q}} = ${2 * b}${I}$`, `$z = ${cx(a, b)}$ at $\\mathrm{A}$, so the imaginary part is $${b}$.`),
      P("Find the area of triangle $\\mathrm{OAB}$.", 2, ans.int(Math.abs(a) * b), `$\\mathrm{AB} = 2 \\times ${b} = ${2 * b}$, and the distance from $\\mathrm{O}$ to the line $\\mathrm{AB}$ is $${Math.abs(a)}$.`, `$\\dfrac{1}{2} \\times ${2 * b} \\times ${Math.abs(a)} = ${Math.abs(a) * b}$`),
      P(`Each root is multiplied by $${k}$. Find the area of the new triangle.`, 1, ans.int(k * k * Math.abs(a) * b), `Every length is multiplied by $${k}$, so the area is multiplied by $${k * k}$: $${k * k * Math.abs(a) * b}$`),
    ] };
  });
  add("t1-vary-ai-imaginary-quotient", "parameter-for-an-imaginary-quotient", "equation", 3, N, "1.12", "divide equate-parts conjugate", "Find the real number that makes a quotient imaginary", ({ rng }) => {
    const { c, d, b, k, m } = until(() => { const c = rng.nonzero(-4, 5), d = rng.nonzero(-5, 5), m = rng.nonzero(-5, 5); return { c, d, m, k: -m * d, b: m * c }; }); // (k + bi)/(c + di) = mi
    return { params: { c, d, b }, stem: `Let $w = \\dfrac{k ${signed(b).replace(/ 1$/, " ")}${I}}{${cx(c, d)}}$, where $k$ is a real number. The real part of $w$ is zero.`, parts: [
      P("Find the value of $k$.", 4, ans.int(k), `Multiply the numerator and the denominator by the conjugate $${cx(c, -d)}$.`, `The denominator becomes $${c * c + d * d}$.`, `The real part of the new numerator is $${expr([[c, "k"], [b * d, ""]])}$.`, `$${expr([[c, "k"], [b * d, ""]])} = 0$, so $k = ${num(k)}$.`),
      P("Find the imaginary part of $w$.", 2, ans.int(m), `The imaginary part is $\\dfrac{${num(b)} \\times ${paren(c)} - ${paren(k)} \\times ${paren(d)}}{${c * c + d * d}}$.`, `$= ${num(m)}$`),
      P("Write down the value of $w^{2}$.", 1, ans.int(-m * m), `$\\left(${coef(m, I)}\\right)^{2} = ${-m * m}$`),
    ] };
  });
  add("t1-vary-ai-parallel-impedance", "combine-by-a-reciprocal-rule", "words", 4, C, "1.12", "divide arithmetic modulus-argument", "Combine two complex numbers with a reciprocal rule", ({ rng }) => {
    const { a, b, c, d, x, y, m, t } = until(() => { const a = rng.int(2, 15), b = rng.nonzero(-12, 12), c = rng.int(2, 15), d = rng.nonzero(-12, 12), A = a / (a * a + b * b) + c / (c * c + d * d), B = -b / (a * a + b * b) - d / (c * c + d * d), n = A * A + B * B, x = A / n, y = -B / n, m = Math.hypot(x, y), t = Math.atan2(y, x); return Math.abs(y) > 0.3 && [x, y, m, t].every((v) => !edge(v)) && b !== d && { a, b, c, d, x, y, m, t }; });
    return { params: { a, b, c, d }, stem: `In an electric circuit, two parts have impedances $Z_{1} = ${cx(a, b)}$ and $Z_{2} = ${cx(c, d)}$, in ohms. Together they act as one part with impedance $Z$, where $\\dfrac{1}{Z} = \\dfrac{1}{Z_{1}} + \\dfrac{1}{Z_{2}}$.`, parts: [
      P("Find the real part of $Z$.", 3, ans.sf(x), `$Z = \\dfrac{Z_{1}Z_{2}}{Z_{1} + Z_{2}}$`, `$= \\dfrac{(${cx(a, b)})(${cx(c, d)})}{${b + d ? cx(a + c, b + d) : a + c}}$`, `With technology, $Z = ${sf(x)} ${y < 0 ? "-" : "+"} ${sf(Math.abs(y))}${I}$. The real part is $${sf(x)}$.`),
      P("Find $|Z|$.", 1, ans.sf(m), `$\\sqrt{${sf(x, 5)}^{2} + ${y < 0 ? `(${sf(y, 5)})` : sf(y, 5)}^{2}} = ${sf(m)}$`),
      P("Find the argument of $Z$ in radians, between $-\\pi$ and $\\pi$.", 2, ans.sf(t), `$Z$ is in the ${y > 0 ? "first" : "fourth"} quadrant.`, `$\\arctan\\left(\\dfrac{${sf(y, 5)}}{${sf(x, 5)}}\\right) = ${sf(t)}$`),
    ] };
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
