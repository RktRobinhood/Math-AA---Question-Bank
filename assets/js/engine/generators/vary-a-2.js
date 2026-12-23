/* More kinds of question for the AA SL subtopics 1.6 to 1.9, at every level.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-a-2.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, frac, signed, paren, br, poly, lin, expr, coef, surd, piFrac, factor, sf, dp, deg, gcd } = fmt;
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (text, value, why) => ({ text, value, why });
  const M = (s) => `$${s}$`;
  // wrong answers worth a comment; any that equal the right answer are dropped
  const mis = (v, ...list) => ({ misconceptions: list.filter(([w]) => Math.abs(w - v) > 1e-9).map(([value, text]) => ({ value, text })) });
  const until = (make) => { for (let i = 0; i < 3000; i++) { const r = make(); if (r) return r; } throw new Error("no parameters found"); };
  // these go beyond the AI treatment of a statement the courses share
  const AA_ONLY = new Set("t1-vary-log-between t1-vary-log-argument t1-vary-log-unknown-base t1-vary-log-counting".split(" "));
  const add = (type, level, code, skills, unknown, representation, title, build, calculator = level === 4) =>
    E.registerAll({ home: "aa-sl", format: "value", calculator: () => calculator, ...(AA_ONLY.has(type) ? { notFor: ["ai-sl", "ai-hl"] } : {}) }, [{ type, unknown, representation, levels: [level], syllabus: code.split(" "), skills: skills.split(" ").map((s) => (/^SL/.test(s) ? s : `SL${code.split(" ")[0]}.${s}`)), title, build }]);
  const tidy = (x) => Number(x.toPrecision(12));
  // too close to a rounding boundary at three significant figures
  const edge = (v) => { const s = Math.abs(v) / 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2); return Math.abs(s - Math.floor(s) - 0.5) < 0.03; };
  const NAMES = ["Aisha", "Ben", "Chloe", "Diego", "Emma", "Farid", "Grace", "Hugo", "Ines", "Jonas"];
  const line3 = (rng, e, same) => ans.choice(rng, O(`Line $${e}$`, e), [1, 2, 3].filter((i) => i !== e).map((i) => O(`Line $${i}$`, i, i < e ? `This line is still equal to ${same}.` : "This line follows correctly from the line before. The mistake is earlier.")));
  const rows = (lines) => ({ head: ["Line", "Working"], rows: lines.map((l, i) => [M(i + 1), M(`= ${l}`)]) });

  // ======== 1.6 Proof ========
  add("t1-vary-proof-represent", 1, "1.6", "integer-proof", "algebra-from-words", "words", "Turn a description into algebra", ({ rng }) => {
    const m = rng.int(3, 9), o = (tex, js, why) => O(M(tex), js, why);
    const c = rng.pick([
      ["prodcon", "the product of two consecutive integers", o("n(n + 1)", "n*(n+1)"), [o("n(n + 2)", "n*(n+2)", "These two integers differ by two."), o("n^{2} + 1", "n*n+1", "The second integer is one more than the first, not one more than the product."), o("2n + 1", "2*n+1", "This is a sum, not a product.")], "If the first integer is $n$, the next integer is $n + 1$. Multiply them."],
      ["sqsum", "the sum of the squares of two consecutive integers", o("n^{2} + (n + 1)^{2}", "n*n+(n+1)**2"), [o("(n + n + 1)^{2}", "(2*n+1)**2", "This adds first and then squares."), o("n^{2} + n^{2} + 1", "2*n*n+1", "Square the whole of the second integer."), o("n^{2} + (n + 2)^{2}", "n*n+(n+2)**2", "These two integers differ by two.")], "The integers are $n$ and $n + 1$. Square each one, then add."],
      ["oddsq", "the square of any odd integer", o("(2n + 1)^{2}", "(2*n+1)**2"), [o("2n^{2} + 1", "2*n*n+1", "The whole odd integer must be squared."), o("(n + 1)^{2}", "(n+1)**2", "The integer $n + 1$ can be even."), o("(3n)^{2}", "(3*n)**2", "The integer $3n$ can be even.")], "An odd integer is $2n + 1$. Square the whole expression."],
      ["prododd", "the product of two consecutive odd integers", o("(2n + 1)(2n + 3)", "(2*n+1)*(2*n+3)"), [o("(2n + 1)(2n + 2)", "(2*n+1)*(2*n+2)", "The second integer here is even."), o("(n + 1)(n + 3)", "(n+1)*(n+3)", "These integers are even when $n$ is odd."), o("2n(2n + 2)", "2*n*(2*n+2)", "Both of these integers are even.")], "An odd integer is $2n + 1$. The next odd integer is two more: $2n + 3$."],
      ["prodeven", "the product of two consecutive even integers", o("2n(2n + 2)", "2*n*(2*n+2)"), [o("2n(2n + 1)", "2*n*(2*n+1)", "The second integer here is odd."), o("n(n + 2)", "n*(n+2)", "These integers are odd when $n$ is odd."), o("(2n + 1)(2n + 3)", "(2*n+1)*(2*n+3)", "Both of these integers are odd.")], "An even integer is $2n$. The next even integer is two more: $2n + 2$."],
      ["remainder", `any integer that is $${m - 1}$ more than a multiple of $${m}$`, o(`${m}n + ${m - 1}`, `${m}*n+${m - 1}`), [o(`${m - 1}n + ${m}`, `${m - 1}*n+${m}`, "The multiple is the part that contains $n$."), o(`${m}(n + ${m - 1})`, `${m}*(n+${m - 1})`, `This is always a multiple of $${m}$.`), o(`n + ${m - 1}`, `n+${m - 1}`, `This can be any integer. It needs a multiple of $${m}$.`)], `A multiple of $${m}$ is $${m}n$. Add $${m - 1}$.`],
      ["multsum", `the sum of two consecutive multiples of $${m}$`, o(`${m}n + ${m}(n + 1)`, `${m}*n+${m}*(n+1)`), [o(`${m}n + (${m}n + 1)`, `${m}*n+${m}*n+1`, `The next multiple of $${m}$ is $${m}$ more, not one more.`), o(`${m}n + ${m}n`, `${m}*n+${m}*n`, "These are the same multiple, not consecutive ones."), o(`(n + ${m}) + (n + ${2 * m})`, `2*n+${3 * m}`, `These numbers are not multiples of $${m}$ for every $n$.`)], `A multiple of $${m}$ is $${m}n$. The next one is $${m}(n + 1)$. Add them.`]]);
    return { params: { kind: c[0], m }, stem: "In a proof, $n$ represents any integer.", parts: [P(`Which expression represents ${c[1]}?`, 1, ans.choice(rng, c[2], c[3]), c[4])] };
  });
  add("t1-vary-identity-spot", 1, "1.6", "identity-lhs-rhs", "recognise-identity", "equation", "Identity or equation?", ({ rng }) => {
    const { a, b } = until(() => { const a = rng.int(2, 9), b = rng.int(2, 9); return a !== b && { a, b }; }), e = (l, r) => M(`${l} = ${r}`);
    const right = rng.pick([
      [O(e(`${a}(x + ${b})`, lin(a, a * b)), [`${a}*(x+${b})`, `${a}*x+${a * b}`]), `Expand the left side: $${a} \\times x + ${a} \\times ${b} = ${lin(a, a * b)}$.`],
      [O(e(`(x + ${a})(x - ${a})`, `x^{2} - ${a * a}`), [`(x+${a})*(x-${a})`, `x*x-${a * a}`]), `Expand the left side: $x^{2} - ${a}x + ${a}x - ${a * a} = x^{2} - ${a * a}$.`],
      [O(e(`(x + ${a})^{2} - x^{2}`, lin(2 * a, a * a)), [`(x+${a})**2-x*x`, `${2 * a}*x+${a * a}`]), `Expand the left side: $x^{2} + ${2 * a}x + ${a * a} - x^{2} = ${lin(2 * a, a * a)}$.`]]);
    const wrong = [O(e(`(x + ${b})^{2}`, `x^{2} + ${b * b}`), [`(x+${b})**2`, `x*x+${b * b}`], "This is true only when $x = 0$. The middle term is missing."), O(e(lin(a + 1, b), lin(a, 2 * b)), [`${a + 1}*x+${b}`, `${a}*x+${2 * b}`], "This is true for only one value of $x$."), O(e(`${b}(x + ${a})`, lin(b, a)), [`${b}*(x+${a})`, `${b}*x+${a}`], "The bracket has not been fully expanded. This is never true.")];
    return { params: { a, b }, stem: "An identity is an equality that is true for every value of $x$.", parts: [P("Which of these is an identity?", 1, ans.choice(rng, right[0], wrong), right[1], "The two sides are the same for every value of $x$, so this is an identity.")] };
  });
  add("t1-vary-proof-conclusion", 1, "1.6", "integer-proof", "what-the-last-line-proves", "words", "What does the last line prove?", ({ rng }) => {
    const c = rng.pick([["even", 2, 0], ["odd", 2, 1], ["mult", 3, 0], ["mult", 5, 0], ["mult", 7, 0], ["more", 3, 1], ["more", 5, 2]]), [kind, m, r] = c, e = rng.pick([["n^{2} + 2n", "n*n+2*n"], ["n^{2} - 4n", "n*n-4*n"], ["2n^{2} + n", "2*n*n+n"], ["n^{2} + 6n + 2", "n*n+6*n+2"], ["3n^{2} - 2n + 1", "3*n*n-2*n+1"], ["n^{2} + 5", "n*n+5"]]);
    const o = (m2, r2, why) => O(r2 === 0 ? (m2 === 2 ? "It is always even." : `It is always a multiple of $${m2}$.`) : m2 === 2 ? "It is always odd." : `It is always $${r2}$ more than a multiple of $${m2}$.`, [m2, r2], why);
    const wrong = kind === "even" ? [o(2, 1, "Two times an integer is even."), o(4, 0, "The bracket can be odd, so there may be only one factor of two."), o(3, 0, "There is no factor of three in this line.")] : kind === "odd" ? [o(2, 0, "One more than an even integer is odd."), o(3, 0, "There is no factor of three in this line."), o(4, 1, "The bracket can be odd, so two times the bracket need not be a multiple of four.")] : r === 0 ? [o(2, 0, "The bracket can be odd, so the integer can be odd."), o(2, 1, "The bracket can be even, so the integer can be even."), o(2 * m, 0, `The bracket can be odd, so the integer need not be a multiple of $${2 * m}$.`)] : [o(m, 0, "Look at the number added at the end."), o(2, 1, "The bracket can be odd, so the parity can change."), o(2 * m, r, "The bracket need not be even.")];
    return { params: { code: `${m}*(${e[1]})+${r}` }, stem: `The last line of a proof shows that an integer is equal to $${m}\\left(${e[0]}\\right)${r ? ` + ${r}` : ""}$, where $n$ is an integer.`, parts: [
      P("What does this line prove about the integer, for every value of $n$?", 1, ans.choice(rng, o(m, r), wrong), `$${e[0]}$ is an integer, so $${m}\\left(${e[0]}\\right)$ is a multiple of $${m}$.`, r ? `Adding $${r}$ makes the integer ${m === 2 ? "odd" : `$${r}$ more than a multiple of $${m}$`}.` : `The integer is always ${m === 2 ? "even" : `a multiple of $${m}$`}.`)] };
  });
  add("t1-vary-numerical-check", 1, "1.6", "numerical-show-that identity-lhs-rhs", "test-a-claimed-identity", "equation", "Test a claimed identity with one value", ({ rng }) => {
    const { a, b, t } = until(() => { const a = rng.int(2, 9), b = rng.int(1, 9), t = rng.int(1, 3); return a !== b && { a, b, t }; }), diff = rng.bool(), good = rng.bool(), op = diff ? "-" : "+", s = diff ? -1 : 1, B = b * b, L = (t + a) ** 2 + s * B, R = t * t + (good ? 2 * a * t : 0) + a * a + s * B;
    const o = { no: O("It shows that the claim is false.", "no", "The two sides are equal for this value, so the test does not disprove the claim."), yes: O("It proves the claim for every value of $x$.", "yes", "One value can never prove a claim about every value of $x$."), open: O("It does not decide whether the claim is true.", "open", "One value where the sides differ is enough to show that the claim is false.") }, r = good ? "open" : "no";
    return { params: { a, b, t, diff, good }, stem: `A student claims that $(x + ${a})^{2} ${op} ${B} = x^{2} ${good ? `+ ${2 * a}x ` : ""}+ ${a * a} ${op} ${B}$ for every value of $x$.`, parts: [
      P(`Find the value of the left side when $x = ${t}$.`, 1, ans.int(L), `$(${t} + ${a})^{2} ${op} ${B} = ${(t + a) ** 2} ${op} ${B} = ${L}$`),
      P(`When $x = ${t}$ the right side is $${num(R)}$. What does this one test show?`, 1, ans.choice(rng, o[r], Object.values(o).filter((x) => x.value !== r)), `The left side is $${L}$ and the right side is $${num(R)}$.`, good ? "The sides are equal for this value, but other values have not been tested. A proof needs algebra." : `The claim fails for $x = ${t}$, so it is not true for every value of $x$.`)] };
  });
  add("t1-vary-proof-fractions", 2, "1.6", "identity-lhs-rhs series-proof", "prove-then-add", "equation", "Prove a fraction identity, then use it", ({ rng }) => {
    const k = rng.int(2, 6), a = rng.int(2, 7), b = a + 3 * k, t = (x) => `\\dfrac{${k}}{${x} \\times ${x + k}}`;
    return { params: { k, a }, stem: "Let $n$ be a positive integer.", parts: [
      P(`Show that $\\dfrac{1}{n} - \\dfrac{1}{n + ${k}} = \\dfrac{${k}}{n(n + ${k})}$.`, 2, ans.self(`$\\dfrac{(n + ${k}) - n}{n(n + ${k})} = \\dfrac{${k}}{n(n + ${k})}$`), `Use the common denominator $n(n + ${k})$: $\\dfrac{1}{n} - \\dfrac{1}{n + ${k}} = \\dfrac{(n + ${k}) - n}{n(n + ${k})}$`, `$= \\dfrac{${k}}{n(n + ${k})}$, as required.`),
      P(`Hence find the exact value of $${t(a)} + ${t(a + k)} + ${t(a + 2 * k)}$.`, 2, ans.frac(3 * k, a * b), `Write each term as a difference: $\\left(\\dfrac{1}{${a}} - \\dfrac{1}{${a + k}}\\right) + \\left(\\dfrac{1}{${a + k}} - \\dfrac{1}{${a + 2 * k}}\\right) + \\left(\\dfrac{1}{${a + 2 * k}} - \\dfrac{1}{${b}}\\right)$`, `The middle terms cancel: $\\dfrac{1}{${a}} - \\dfrac{1}{${b}} = ${frac(3 * k, a * b)}$`)] };
  });
  add("t1-vary-proof-error", 2, "1.6", "integer-proof identity-lhs-rhs", "find-the-mistake", "table", "Find the mistake in a proof", ({ rng }) => {
    const { a, b } = until(() => { const a = rng.int(2, 9), b = rng.int(2, 9); return a !== b && { a, b }; }), e = rng.int(1, 3), A = a * a, B = b * b, c = 2 * (a + b), d = A - B, who = rng.pick(NAMES);
    const l1 = [`\\left(n^{2} + ${2 * a}n + ${A}\\right) - \\left(${e === 1 ? `n^{2} - ${B}` : `n^{2} - ${2 * b}n + ${B}`}\\right)`, `(n*n+${2 * a}*n+${A})-(n*n-${e === 1 ? "" : `${2 * b}*n+`}${B})`];
    const l2 = e === 1 ? [`n^{2} + ${2 * a}n + ${A} - n^{2} + ${B}`, `${2 * a}*n+${A + B}`] : e === 2 ? [`n^{2} + ${2 * a}n + ${A} - n^{2} - ${2 * b}n + ${B}`, `${2 * a - 2 * b}*n+${A + B}`] : [`n^{2} + ${2 * a}n + ${A} - n^{2} + ${2 * b}n - ${B}`, `${c}*n+${d}`];
    const v3 = e === 1 ? [2 * a, A + B] : e === 2 ? [2 * a - 2 * b, A + B] : [c, A + B], l3 = [expr([[v3[0], "n"], [v3[1], ""]]), `${v3[0]}*n+${v3[1]}`];
    const why = ["", `$(n - ${b})^{2} = n^{2} - ${2 * b}n + ${B}$, so Line $1$ is wrong.`, "Line $2$ does not change every sign when the second bracket is removed.", `Line $3$ adds $${B}$, but it should be subtracted.`];
    return { params: { a, b, lines: [l1[1], l2[1], l3[1]] }, stem: `As part of a proof, ${who} simplifies $(n + ${a})^{2} - (n - ${b})^{2}$. The working has one mistake.`, table: rows([l1[0], l2[0], l3[0]]), parts: [
      P("In which line does the mistake happen?", 1, line3(rng, e, "the original expression"), why[e]),
      P("The correct answer is $cn + d$, where $c$ and $d$ are integers. Find the value of $c$.", 1, ans.int(c), `The terms in $n$ are $${2 * a}n - (-${2 * b}n) = ${c}n$, so $c = ${c}$.`),
      P("Find the value of $d$.", 1, ans.int(d), `The constant terms are $${A} - ${B} = ${d}$, so $d = ${d}$.`)] };
  });
  add("t1-vary-proof-least-value", 2, "1.6", "inequality-proof deduce-inequality", "always-greater-than", "equation", "Show that an expression is always large enough", ({ rng }) => {
    const h = rng.nonzero(-9, 9), k = rng.int(2, 20), c = h * h + k;
    return { params: { h, c }, stem: `Let $f(x) = ${poly([1, -2 * h, c])}$, where $x \\in \\mathbb{R}$.`, parts: [
      P(`Find the value of the constant $k$ for which $f(x) = ${factor(h)}^{2} + k$.`, 2, ans.int(k, mis(k, [c, "The square also gives a constant term. Subtract it."])), `$${factor(h)}^{2} = ${poly([1, -2 * h, h * h])}$`, `$k = ${c} - ${h * h} = ${k}$`),
      P("Hence find the greatest integer $m$ for which $f(x) > m$ for every value of $x$.", 2, ans.int(k - 1, mis(k - 1, [k, `The value $${k}$ is reached when $x = ${h}$, so $f(x)$ is not always greater than $${k}$.`])), `$${factor(h)}^{2} \\ge 0$, so $f(x) \\ge ${k}$, and $f(${h}) = ${k}$.`, `$f(x)$ is always greater than $${k - 1}$, but not always greater than $${k}$. So $m = ${k - 1}$.`)] };
  });
  add("t1-vary-proof-digits", 3, "1.6", "integer-proof", "reverse-the-digits", "words", "A proof about the digits of a number", ({ rng }) => {
    const { a, b, plus } = until(() => { const a = rng.int(2, 9), b = rng.int(1, 9); return a > b && { a, b, plus: rng.bool() }; }), s = a + b, d = a - b;
    return { params: { s, D: 9 * d }, stem: "A two-digit number has first digit $a$ and second digit $b$, so its value is $10a + b$. The two digits change places to make a second number.", parts: [
      P("Show that the difference between the first number and the second number is always a multiple of $9$.", 3, ans.self("$(10a + b) - (10b + a) = 9(a - b)$"), "The second number has value $10b + a$.", "$(10a + b) - (10b + a) = 9a - 9b$", "$= 9(a - b)$. Since $a - b$ is an integer, this is a multiple of $9$."),
      P(`For one such number, the first number is $${9 * d}$ more than the second number. Find the value of $a - b$.`, 1, ans.int(d), `$9(a - b) = ${9 * d}$, so $a - b = ${d}$.`),
      P(`The sum of the two digits of this number is $${s}$. Find the first number.`, 3, ans.int(10 * a + b), `$a + b = ${s}$ and $a - b = ${d}$`, `Add the equations: $2a = ${s + d}$, so $a = ${a}$ and $b = ${b}$.`, `The first number is $${10 * a + b}$.`)] };
  });

  // ======== 1.7 Rational exponents and logarithm laws ========
  add("t1-vary-log-rewrite", 1, "1.7", "log-laws", "choose-rewritten-form", "equation", "Rewrite a logarithm using the laws", ({ rng }) => {
    const m = rng.int(2, 9), half = m === 2 ? "pq" : m % 2 ? `\\dfrac{${m}}{2}pq` : `${m / 2}pq`, c = rng.pick([
      ["\\dfrac{x^{K}}{y}", "x**K/y", ["Kp - q", "K*p-q"], [["\\dfrac{Kp}{q}", "K*p/q", "The logarithm of a quotient is a difference of logarithms."], ["K(p - q)", "K*(p-q)", "The power belongs only to $x$."], ["p^{K} - q", "p**K-q", "The power law multiplies the logarithm by the power."]], "\\log_{a} x^{K} - \\log_{a} y"],
      ["xy^{K}", "x*y**K", ["p + Kq", "p+K*q"], [["Kpq", "K*p*q", "The logarithm of a product is a sum of logarithms."], ["K(p + q)", "K*(p+q)", "The power belongs only to $y$."], ["p + q^{K}", "p+q**K", "The power law multiplies the logarithm by the power."]], "\\log_{a} x + \\log_{a} y^{K}"],
      ["\\dfrac{x}{y^{K}}", "x/y**K", ["p - Kq", "p-K*q"], [["\\dfrac{p}{Kq}", "p/(K*q)", "The logarithm of a quotient is a difference of logarithms."], ["K(p - q)", "K*(p-q)", "The power belongs only to $y$."], ["p + Kq", "p+K*q", "Dividing gives a minus sign."]], "\\log_{a} x - \\log_{a} y^{K}"],
      ["x^{K}\\sqrt{y}", "x**K*Math.sqrt(y)", ["Kp + \\dfrac{1}{2}q", "K*p+q/2"], [["Kp + 2q", "K*p+2*q", "A square root is a power of one half."], [half, "K*p*q/2", "The logarithm of a product is a sum of logarithms."], ["p^{K} + \\dfrac{1}{2}q", "p**K+q/2", "The power law multiplies the logarithm by the power."]], "\\log_{a} x^{K} + \\log_{a} \\sqrt{y}"]]);
    const f = (s) => s.replace(/K/g, m), o = ([t, j, w]) => O(M(f(t)), f(j), w);
    return { params: { arg: f(c[1]) }, stem: "Let $p = \\log_{a} x$ and $q = \\log_{a} y$, where $a > 1$, $x > 0$ and $y > 0$.", parts: [
      P(`Which expression is equal to $\\log_{a}\\left(${f(c[0])}\\right)$?`, 1, ans.choice(rng, o(c[2]), c[3].map(o)), `$\\log_{a}\\left(${f(c[0])}\\right) = ${f(c[4])}$`, `Use the power law: $${f(c[2][0])}$.`)] };
  });
  const rootTex = ({ m, n }) => `\\sqrt${n === 2 ? "" : `[${n}]`}{x${m === 1 ? "" : `^{${m}}`}}`;
  add("t1-vary-root-as-power", 1, "1.7", "rational-exponents", "exponent-of-a-root", "equation", "Write a root as a power", ({ rng }) => {
    const pr = () => until(() => { const n = rng.int(2, 7), m = rng.int(1, 7); return gcd(m, n) === 1 && m !== n && { m, n }; }), A = pr(), B = until(() => { const r = pr(); return (r.m !== A.m || r.n !== A.n) && r; });
    return { params: { A, B }, stem: "Let $x > 0$.", parts: [
      P(`Write down the value of $p$ for which $${rootTex(A)} = x^{p}$.`, 1, ans.frac(A.m, A.n, mis(A.m / A.n, [A.n / A.m, "The root goes in the denominator of the exponent."])), `The power gives the numerator and the root gives the denominator: $p = ${frac(A.m, A.n)}$.`),
      P(`Write down the value of $q$ for which $\\dfrac{1}{${rootTex(B)}} = x^{q}$.`, 1, ans.frac(-B.m, B.n, mis(-B.m / B.n, [B.m / B.n, "One divided by a power has a negative exponent."])), `$${rootTex(B)} = x^{\\frac{${B.m}}{${B.n}}}$, and the reciprocal changes the sign: $q = ${frac(-B.m, B.n)}$.`)] };
  });
  add("t1-vary-fractional-log", 1, "1.7", "rational-exponents change-of-base", "logarithm-that-is-a-fraction", "equation", "A logarithm that is a fraction", ({ rng }) => {
    const { b, m, n } = until(() => { const b = rng.pick([2, 2, 3, 5, 10]), m = rng.int(2, 6), n = rng.int(1, 7); return gcd(m, n) === 1 && b ** m <= 1000 && b ** n <= 1000 && { b, m, n }; });
    return { params: { B: b ** m, V: b ** n }, stem: `The numbers $${num(b ** m)}$ and $${num(b ** n)}$ are both powers of $${b}$.`, parts: [
      P(`Find the exact value of $\\log_{${b ** m}} ${num(b ** n)}$.`, 2, ans.frac(n, m, mis(n / m, [m / n, "The base goes in the denominator."], [n - m, "Do not subtract the powers. Divide them."])), `Let the logarithm be $x$. Then $${num(b ** m)}^{x} = ${num(b ** n)}$, so $${b}^{${m}x} = ${b}^{${n}}$.`.replace("^{1}$.", "$."), `$${m}x = ${n}$, so $x = ${frac(n, m)}$.`)] };
  });
  add("t1-vary-solve-rational-power", 2, "1.7", "rational-exponents", "unknown-base", "equation", "Solve an equation with a fractional power", ({ rng }) => {
    const [m, n, r] = rng.pick([[3, 2, 2], [3, 2, 3], [3, 2, 4], [3, 2, 5], [2, 3, 2], [2, 3, 3], [2, 3, 4], [2, 3, 5], [3, 4, 2], [3, 4, 3], [4, 3, 2], [4, 3, 3], [5, 2, 2], [2, 5, 2]]), [k, s] = rng.pick([[2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [2, 8], [2, 9], [3, 2], [3, 3], [3, 4], [3, 5], [4, 2], [4, 3]]);
    return { params: { m, n, V: r ** m, k, s }, stem: "Let $x > 0$ and $y > 0$.", parts: [
      P(`Solve $x^{\\frac{${m}}{${n}}} = ${r ** m}$.`, 2, ans.int(r ** n, mis(r ** n, [r, `You have undone only the power $${m}$. The root is still there.`])), `Raise both sides to the power $${frac(n, m)}$: $x = ${r ** m}^{\\frac{${n}}{${m}}}$.`, `$x = ${r}^{${n}} = ${r ** n}$`),
      P(`Solve $y^{-\\frac{1}{${k}}} = ${frac(1, s)}$.`, 2, ans.int(s ** k), `Take the reciprocal of both sides: $y^{\\frac{1}{${k}}} = ${s}$.`, `$y = ${s}^{${k}} = ${s ** k}$`)] };
  });
  add("t1-vary-log-error", 2, "1.7", "log-laws", "find-the-mistake", "table", "Find the mistake in a logarithm calculation", ({ rng }) => {
    const e = rng.int(1, 3), { b, a, m, d, c, k, p, x, z } = until(() => {
      const b = rng.pick([2, 3, 5, 10]), a = rng.int(2, 5), m = rng.int(2, 3), c = rng.int(2, 6), d = rng.int(3, 12), n = a ** m * d, p = e === 1 ? a * m : a ** m, x = e === 2 ? p + d : p * d, z = e === 3 ? [x - c, 1] : [x, c];
      return n % c === 0 && n <= 400 && n / c > 1 && c !== d && a ** m !== a * m && x !== a ** m * d * (e === 2) && z[0] % z[1] === 0 && z[0] / z[1] > 1 && z[0] * c !== n * z[1] * (e === 3) && { b, a, m, d, c, k: n / c, p, x, z };
    });
    const l = `\\log_{${b}}`, who = rng.pick(NAMES), why = ["", `The power law gives $${m}${l} ${a} = ${l} ${a}^{${m}} = ${l} ${a ** m}$, not $${l} ${a * m}$.`, "A sum of logarithms is the logarithm of a product, not of a sum.", "A difference of logarithms is the logarithm of a quotient, not of a difference."];
    return { params: { a, m, d, c, vals: [[p * d, c], [x, c], z] }, stem: `${who} tries to write $${m}${l} ${a} + ${l} ${d} - ${l} ${c}$ as a single logarithm. The working has one mistake.`, table: rows([`${l} ${p} + ${l} ${d} - ${l} ${c}`, `${l} ${x} - ${l} ${c}`, `${l} ${z[0] / z[1]}`]), parts: [
      P("In which line does the mistake happen?", 1, line3(rng, e, "the original expression"), why[e]),
      P(`The correct answer is $${l} k$. Find the value of $k$.`, 2, ans.int(k), `$${m}${l} ${a} = ${l} ${a ** m}$`, `$k = \\dfrac{${a ** m} \\times ${d}}{${c}} = ${k}$`)] };
  });
  add("t1-vary-log-sequence", 3, "1.7 1.2", "log-laws SL1.2.sum", "arithmetic-sequence-of-logarithms", "equation", "Logarithms that form an arithmetic sequence", ({ rng }) => {
    const { a, r, n } = until(() => { const a = rng.int(2, 9), r = rng.int(2, 6), n = rng.pick([5, 6, 7, 8, 9, 10]); return a !== r && !["24", "42", "82", "84", "39", "93"].includes(`${a}${r}`) && { a, r, n }; });
    return { params: { a, r, n }, stem: `The first three terms of a sequence are $\\ln ${a}$, $\\ln ${a * r}$ and $\\ln ${a * r * r}$.`, parts: [
      P("The sequence is arithmetic, with common difference $\\ln k$. Find the value of $k$.", 2, ans.int(r, mis(r, [a * r - a, "A difference of logarithms is the logarithm of a quotient."])), `$\\ln ${a * r} - \\ln ${a} = \\ln\\left(\\dfrac{${a * r}}{${a}}\\right)$`, `$= \\ln ${r}$, so $k = ${r}$.`),
      P(`The sum of the first $${n}$ terms can be written in the form $p\\ln ${a} + q\\ln k$, where $p$ and $q$ are integers. Find the value of $q$.`, 3, ans.int((n * (n - 1)) / 2, mis((n * (n - 1)) / 2, [n - 1, "That is the multiple of the difference in the last term only."])), `$S_{${n}} = \\dfrac{${n}}{2}\\left(2\\ln ${a} + ${n - 1}\\ln ${r}\\right)$`, `$S_{${n}} = ${n}\\ln ${a} + ${(n * (n - 1)) / 2}\\ln ${r}$`, `$q = ${(n * (n - 1)) / 2}$`),
      P(`Given that $\\mathrm{e}^{u_{${n}}} = ${a} \\times k^{m}$, where $u_{${n}}$ is the term with $n = ${n}$, find the value of $m$.`, 1, ans.int(n - 1), `$u_{${n}} = \\ln ${a} + ${n - 1}\\ln ${r} = \\ln\\left(${a} \\times ${r}^{${n - 1}}\\right)$, so $m = ${n - 1}$.`)] };
  });

  // ======== 1.8 Infinite geometric series ========
  const FR = (p, q) => (p < 0 ? `\\left(${frac(p, q)}\\right)` : frac(p, q));
  add("t1-vary-infinite-direct", 1, "1.8", "sum-to-infinity", "sum-from-first-term-and-ratio", "equation", "Sum to infinity from the first term and the ratio", ({ rng }) => {
    const { p, q, a } = until(() => { const q = rng.int(2, 7), p = rng.nonzero(1 - q, q - 1), a = rng.int(2, 36); return gcd(p, q) === 1 && (a * q) % (q - p) === 0 && { p, q, a }; }), v = (a * q) / (q - p);
    return { params: { a, p, q }, stem: `A geometric sequence has first term $${a}$ and common ratio $${frac(p, q)}$.`, parts: [
      P("Find the sum to infinity.", 2, ans.int(v, mis(v, [(a * q) / (q + p), "Check the sign in the denominator: it is one minus the ratio."])), `$S_{\\infty} = \\dfrac{u_{1}}{1 - r}$, and $1 - ${FR(p, q)} = ${frac(q - p, q)}$.`, `$S_{\\infty} = ${a} \\div ${frac(q - p, q)} = ${v}$`)] };
  });
  add("t1-vary-infinite-from-formula", 1, "1.8", "sn-vs-sinf", "limit-of-partial-sums", "equation", "Read the sum to infinity from a formula for the sum", ({ rng }) => {
    const { L, p, q } = until(() => { const q = rng.int(2, 6), p = rng.int(1, q - 1), L = q * rng.int(3, 15); return gcd(p, q) === 1 && { L, p, q }; }), u = (L * (q - p)) / q;
    return { params: { L, p, q }, stem: `The sum of the first $n$ terms of a geometric sequence is $S_{n} = ${L}\\left(1 - \\left(${frac(p, q)}\\right)^{n}\\right)$.`, parts: [
      P("Write down the sum to infinity.", 1, ans.int(L), `As $n$ gets larger, $\\left(${frac(p, q)}\\right)^{n}$ gets closer to $0$.`, `$S_{\\infty} = ${L}(1 - 0) = ${L}$`),
      P("Find the first term of the sequence.", 1, ans.int(u, mis(u, [L, "That is the sum to infinity. The first term is $S_{1}$."])), `$u_{1} = S_{1} = ${L}\\left(1 - ${frac(p, q)}\\right) = ${u}$`)] };
  });
  add("t1-vary-infinite-condition", 1, "1.8", "convergence", "values-that-converge", "equation", "When does the series have a finite sum?", ({ rng }) => {
    const { k, a } = until(() => { const k = rng.int(3, 12), a = rng.int(1, 9); return gcd(a, k) === 1 && { k, a }; }), A = a === 1 ? "" : a;
    return { params: { k, a }, stem: `Consider the infinite geometric series $${a} + \\dfrac{${A}x}{${k}} + \\dfrac{${A}x^{2}}{${k * k}} + \\ldots$, where $x \\ne 0$.`, parts: [
      P("Find the common ratio when $x = 2$.", 1, ans.frac(2, k), `Each term is multiplied by $\\dfrac{x}{${k}}$, so $r = ${frac(2, k)}$ when $x = 2$.`),
      P("Find the greatest integer value of $x$ for which the series has a sum to infinity.", 1, ans.int(k - 1, mis(k - 1, [k, "This makes the ratio equal to one, so the terms never get smaller."])), `The ratio must be between $-1$ and $1$, so $-${k} < x < ${k}$.`, `The greatest integer in this interval is $${k - 1}$.`)] };
  });
  add("t1-vary-infinite-find-ratio", 2, "1.8", "find-unknown", "ratio-from-sum", "equation", "Find the ratio from the sum to infinity", ({ rng }) => {
    const { a, s, p, q } = until(() => { const q = rng.int(2, 6), p = rng.nonzero(1 - q, q - 1), a = rng.int(1, 6) * q * q; return gcd(p, q) === 1 && (a * q) % (q - p) === 0 && a <= 150 && { a, s: (a * q) / (q - p), p, q }; });
    return { params: { a, s }, stem: `A geometric sequence has first term $${a}$ and sum to infinity $${s}$.`, parts: [
      P("Find the common ratio.", 2, ans.frac(p, q), `$\\dfrac{${a}}{1 - r} = ${s}$, so $1 - r = \\dfrac{${a}}{${s}} = ${frac(a, s)}$.`, `$r = 1 - ${frac(a, s)} = ${frac(p, q)}$`),
      P("Find the third term.", 2, ans.int((a * p * p) / (q * q)), `$u_{3} = u_{1}r^{2} = ${a} \\times \\left(${frac(p, q)}\\right)^{2}$`, `$u_{3} = ${(a * p * p) / (q * q)}$`)] };
  });
  add("t1-vary-infinite-dose", 2, "1.8", "applications sum-to-infinity", "long-run-amount", "words", "Repeated doses and the long-run amount", ({ rng }) => {
    const { D, c, three, lim } = until(() => { const c = rng.pick([10, 20, 25, 30, 40, 50, 60, 75, 80]), D = rng.int(2, 40) * 10, r = c / 100, lim = tidy(D / (1 - r)), three = tidy(D * (1 + r + r * r)); return Number.isInteger(lim) && Number.isInteger(tidy(three * 10)) && { D, c, three, lim }; }), r = c / 100;
    return { params: { D, c }, stem: `A patient takes $${D}\\text{ mg}$ of a medicine at the same time every day. After one day, $${c}\\%$ of the medicine in the body is still there. The patient has none of this medicine in the body before the first dose.`, parts: [
      P("Find the amount of medicine in the body, in milligrams, just after the third dose.", 2, ans.dec(three), `Just after the third dose the amount is $${D} + ${D}(${num(r)}) + ${D}(${num(r)})^{2}$.`, `$= ${D} + ${num(tidy(D * r))} + ${num(tidy(D * r * r))} = ${num(three)}$`),
      P("The patient continues to take the medicine every day. Find the value, in milligrams, that the amount just after a dose approaches.", 2, ans.int(lim), `The amounts are sums of a geometric series with $u_{1} = ${D}$ and $r = ${num(r)}$.`, `$S_{\\infty} = \\dfrac{${D}}{1 - ${num(r)}} = ${lim}$`)] };
  });
  add("t1-vary-infinite-bounce", 2, "1.8", "applications sum-to-infinity", "total-distance", "words", "Total distance of a bouncing ball", ({ rng }) => {
    const { h, p, q, T } = until(() => { const q = rng.int(2, 6), p = rng.int(1, q - 1), h = rng.int(1, 12) * (rng.bool() ? 1 : q), T = h + (2 * h * p) / (q - p); return gcd(p, q) === 1 && Number.isInteger(T) && h > 1 && h <= 20 && { h, p, q, T }; });
    return { params: { h, p, q }, stem: `A ball falls from a height of $${h}\\text{ m}$ onto level ground. After each bounce it rises to $${frac(p, q)}$ of the height it has just fallen from. In a model, the ball bounces an infinite number of times.`, parts: [
      P("Find the height, in metres, that the ball reaches after the first bounce.", 1, ans.frac(h * p, q), `$${h} \\times ${frac(p, q)} = ${frac(h * p, q)}$`),
      P("Find the total vertical distance, in metres, that the ball travels.", 3, ans.int(T, mis(T, [(h * q) / (q - p), "Every height after the first bounce is travelled twice, once up and once down."], [(2 * h * q) / (q - p), "The first height is travelled only once, on the way down."])), `The ball goes up and down for each bounce: $${h} + 2\\left(${frac(h * p, q)} + ${frac(h * p * p, q * q)} + \\ldots\\right)$`, `The sum in the brackets is $${frac(h * p, q)} \\div \\left(1 - ${frac(p, q)}\\right) = ${frac(h * p, q - p)}$.`, `$${h} + 2 \\times ${frac(h * p, q - p)} = ${T}$`)] };
  });
  add("t1-vary-infinite-two-ratios", 3, "1.8 2.7", "find-unknown sum-to-infinity SL2.7.solve-equation", "two-possible-ratios", "equation", "Two series with the same sum and second term", ({ rng }) => {
    const { p, q, c } = until(() => { const q = rng.int(3, 8), p = rng.int(1, Math.ceil(q / 2) - 1), c = rng.int(1, 6); return gcd(p, q) === 1 && 2 * p < q && c * q * q <= 200 && { p, q, c }; }), s = c * q * q, u2 = c * p * (q - p);
    return { params: { s, u2 }, stem: `A geometric sequence has second term $${u2}$ and sum to infinity $${s}$. The common ratio is $r$.`, parts: [
      P(`Show that $${q * q}r^{2} - ${q * q}r + ${p * (q - p)} = 0$.`, 2, ans.self(`$${s}(1 - r)r = ${u2}$`), `$u_{1} = ${s}(1 - r)$ from the sum to infinity, and $u_{2} = u_{1}r$.`, `$${s}r(1 - r) = ${u2}$, and dividing by $${c}$ gives $${q * q}r - ${q * q}r^{2} = ${p * (q - p)}$.`.replace("dividing by $1$ gives", "so"), `$${q * q}r^{2} - ${q * q}r + ${p * (q - p)} = 0$, as required.`),
      P("Find the smaller possible value of $r$.", 2, ans.frac(p, q), `$(${q}r - ${p})(${q}r - ${q - p}) = 0$`, `$r = ${frac(p, q)}$ or $r = ${frac(q - p, q)}$. The smaller value is $${frac(p, q)}$.`),
      P("Find the first term of the sequence that has the larger value of $r$.", 2, ans.int(c * q * p), `$u_{1} = ${s}\\left(1 - ${frac(q - p, q)}\\right)$`, `$u_{1} = ${s} \\times ${frac(p, q)} = ${c * q * p}$`)] };
  });
  add("t1-vary-infinite-fraction-left", 4, "1.8", "sn-vs-sinf find-unknown", "ratio-from-partial-and-infinite-sum", "words", "Find the ratio from a partial sum and the sum to infinity", ({ rng }) => {
    const { L, n, s, r, u, m } = until(() => { const L = rng.int(12, 90) * 10, n = rng.int(4, 9), r0 = rng.int(55, 88) / 100, s = Math.round(L * (1 - r0 ** n)), r = (1 - s / L) ** (1 / n), u = L * (1 - r), m = Math.ceil(Math.log(0.01) / Math.log(r)); return s < L && !edge(r) && !edge(u) && Math.abs(Math.log(0.01) / Math.log(r) - Math.round(Math.log(0.01) / Math.log(r))) > 0.05 && { L, n, s, r, u, m }; });
    const c = rng.pick([["A machine pumps water out of a tank. The volumes pumped out in each hour", "litres", "hours", "hour"], ["A mine produces less gold each year. The masses produced in each year", "kilograms", "years", "year"], ["A company sells fewer copies of a game each month. The numbers sold in each month", "copies", "months", "month"]]);
    return { params: { L, n, s }, stem: `${c[0]} form a geometric sequence with a positive common ratio. The total for the first $${n}$ ${c[2]} is $${s}$ ${c[1]}. In this model the total approaches $${L}$ ${c[1]}.`, parts: [
      P("Find the common ratio.", 3, ans.sf(r), `$S_{${n}} = \\dfrac{u_{1}\\left(1 - r^{${n}}\\right)}{1 - r} = S_{\\infty}\\left(1 - r^{${n}}\\right)$`, `$${s} = ${L}\\left(1 - r^{${n}}\\right)$, so $r^{${n}} = 1 - \\dfrac{${s}}{${L}}$.`, `$r = ${sf(r)}$ (to three significant figures)`),
      P(`Find the ${c[1] === "copies" ? "number of copies sold" : c[1] === "litres" ? "number of litres pumped out" : "mass, in kilograms, produced"} in the first ${c[3]}, according to the model.`, 2, ans.sf(u), `$u_{1} = S_{\\infty}(1 - r) = ${L}(1 - ${r.toFixed(5)})$`, `$u_{1} = ${sf(u)}$ (to three significant figures)`),
      P(`Find the least number of ${c[2]} after which the total is more than $99\\%$ of $${L}$ ${c[1]}.`, 2, ans.int(m), `$1 - r^{k} > 0.99$, so $r^{k} < 0.01$.`, `$k > \\dfrac{\\ln 0.01}{\\ln ${r.toFixed(5)}} = ${(Math.log(0.01) / Math.log(r)).toFixed(2)}$, so the least number is $${m}$.`)] };
  });

  // ======== 1.9 Binomial theorem ========
  const C = (n, r) => { let v = 1; for (let i = 1; i <= r; i++) v = (v * (n - r + i)) / i; return Math.round(v); };
  const nCr = (n, r) => `\\dbinom{${n}}{${r}}`;
  add("t1-vary-binomial-powers", 1, "1.9", "specific-term", "matching-powers", "equation", "Match the powers in a binomial term", ({ rng }) => {
    const { n, j } = until(() => { const n = rng.int(6, 14), j = rng.int(2, n - 2); return Math.abs(n - 2 * j) > 1 && { n, j }; }), o = (t, v, w) => O(M(t), v, w);
    return { params: { n, j }, stem: `One term in the expansion of $(a + b)^{${n}}$ contains $a^{${j}}$.`, parts: [
      P("Write down the power of $b$ in this term.", 1, ans.int(n - j, mis(n - j, [j, "The two powers must add up to the power of the bracket."])), `The powers of $a$ and $b$ add up to $${n}$, so the power of $b$ is $${n} - ${j} = ${n - j}$.`),
      P("Which of these is the coefficient of this term?", 1, ans.choice(rng, o(nCr(n, j), C(n, j)), [o(nCr(n, j + 1), C(n, j + 1), "The lower number must match one of the powers in the term."), o(nCr(n - 1, j), C(n - 1, j), "The upper number is the power of the bracket."), o(nCr(n + 1, j), C(n + 1, j), "The upper number is the power of the bracket, not the number of terms.")]), `The coefficient is $${nCr(n, j)}$, which is equal to $${nCr(n, n - j)}$.`)] };
  });
  add("t1-vary-pascal-next-row", 1, "1.9", "ncr-pascal", "add-neighbours", "words", "Build the next row of Pascal's triangle", ({ rng }) => {
    const n = rng.int(5, 13), s = rng.int(1, n < 8 ? 2 : 3), row = [0, 1, 2, 3].map((i) => C(n, s - 1 + i)), x = row[1] === row[3] ? 0 : rng.int(0, 1);
    return { params: { row, x }, stem: `Four neighbouring numbers in one row of Pascal's triangle are $${row.map(num).join(",\\; ")}$, in this order.`, parts: [
      P(`Find the number in the next row that lies between $${num(row[x])}$ and $${num(row[x + 1])}$.`, 1, ans.int(row[x] + row[x + 1]), `Each number is the sum of the two numbers above it: $${num(row[x])} + ${num(row[x + 1])} = ${num(row[x] + row[x + 1])}$.`),
      P(`Find the number in the next row that lies between $${num(row[2])}$ and $${num(row[3])}$.`, 1, ans.int(row[2] + row[3]), `$${num(row[2])} + ${num(row[3])} = ${num(row[2] + row[3])}$`)] };
  });
  add("t1-vary-binomial-ends", 1, "1.9", "full-expansion", "first-and-last-terms", "equation", "The two end terms of an expansion", ({ rng }) => {
    const { a, b, n } = until(() => { const a = rng.int(2, 5), b = rng.nonzero(-5, 5), n = rng.int(3, 5); return Math.abs(b) > 1 && a ** n <= 1100 && Math.abs(b) ** n <= 1100 && { a, b, n }; });
    return { params: { a, b, n }, stem: `The expression $(${lin(a, b)})^{${n}}$ is expanded and simplified.`, parts: [
      P(`Find the coefficient of $x^{${n}}$.`, 1, ans.int(a ** n, mis(a ** n, [a, `The power applies to the $${a}$ as well as to $x$.`], [a * n, "The power means repeated multiplication."])), `$(${a}x)^{${n}} = ${a}^{${n}}x^{${n}} = ${num(a ** n)}x^{${n}}$`),
      P("Find the constant term.", 1, ans.int(b ** n, mis(b ** n, [b, `The constant is raised to the power $${n}$ too.`], [-(b ** n), "Check the sign of the power of a negative number."])), `$${paren(b)}^{${n}} = ${num(b ** n)}$`)] };
  });
  add("t1-vary-binomial-surd", 2, "1.9", "full-expansion", "powers-of-a-surd", "equation", "Expand a bracket that contains a square root", ({ rng }) => {
    const n = rng.pick([3, 3, 4]), a = rng.int(1, n === 4 ? 2 : 5), c = rng.pick([2, 3, 5, 6, 7]), s = rng.sign(), op = s > 0 ? "+" : "-", R = `\\sqrt{${c}}`, t = [...Array(n + 1)].map((_, r) => C(n, r) * a ** (n - r) * s ** r * c ** Math.floor(r / 2));
    const p = t.filter((_, r) => r % 2 === 0), q = t.filter((_, r) => r % 2), sum = (l) => l.reduce((x, y) => x + y, 0);
    const term = (r) => { const bits = []; if (r > 0 && r < n) bits.push(C(n, r)); if (r < n) bits.push(n - r > 1 ? `${a}^{${n - r}}` : `${a}`); if (r) bits.push((s < 0 ? `\\left(-${R}\\right)` : r > 1 ? `\\left(${R}\\right)` : R) + (r > 1 ? `^{${r}}` : "")); return bits.join(" \\times "); };
    return { params: { n, a, c, s }, stem: `The expression $\\left(${a} ${op} ${R}\\right)^{${n}}$ can be written in the form $p + q${R}$, where $p$ and $q$ are integers.`, parts: [
      P("Find the value of $p$.", 2, ans.int(sum(p)), `Expand: $${t.map((_, r) => term(r)).join(" + ")}$`, `The even powers of $${R}$ give integers: $p = ${p.join(" + ")} = ${sum(p)}$.`),
      P("Find the value of $q$.", 2, ans.int(sum(q)), `The odd powers of $${R}$ leave one factor of $${R}$, since $\\left(${R}\\right)^{3} = ${c}${R}$.`, `$q = ${q[0]} ${q[1] < 0 ? "-" : "+"} ${Math.abs(q[1])} = ${sum(q)}$`)] };
  });
  add("t1-vary-binomial-estimate", 2, "1.9", "full-expansion specific-term", "estimate-a-power", "equation", "Estimate a power with the first three terms", ({ rng }) => {
    const n = rng.int(5, 12), x = rng.pick([0.01, 0.02, -0.01, -0.02]), b = tidy(1 + x), v = tidy(1 + n * x + C(n, 2) * x * x), up = x > 0;
    const o = { less: O("The estimate is less than the exact value.", "less", "The next term is negative, so leaving it out makes the estimate too large."), more: O("The estimate is greater than the exact value.", "more", "The next term is positive, so leaving it out makes the estimate too small."), same: O("The estimate is equal to the exact value.", "same", "The terms that were left out are small, but they are not zero.") };
    return { params: { n, x }, stem: `The first three terms of the expansion of $(1 + x)^{${n}}$, in ascending powers of $x$, are used to estimate $${num(b)}^{${n}}$.`, parts: [
      P("Find this estimate. Give the exact sum of the three terms, without rounding.", 3, Object.assign(ans.dec(v), { tolerance: 1e-7 }), `The first three terms are $1 + ${n}x + ${C(n, 2)}x^{2}$.`, `$1 + x = ${num(b)}$ gives $x = ${num(x)}$.`, `$1 + ${n}${br(x)} + ${C(n, 2)}${br(x)}^{2} = ${num(v)}$`),
      P("How does the estimate compare with the exact value? Think about the sign of the next term of the expansion.", 1, ans.choice(rng, up ? o.less : o.more, [up ? o.more : o.less, o.same]), `The next term is $${C(n, 3)}x^{3}$, which is ${up ? "positive" : "negative"} here. The later terms are much smaller.`, `Leaving it out makes the estimate ${up ? "less" : "greater"} than the exact value.`)] };
  });
  add("t1-vary-binomial-index", 2, "1.9", "find-unknown ncr-pascal", "power-of-the-bracket", "equation", "Find the power of the bracket", ({ rng }) => {
    const n = rng.int(5, 16), a = rng.int(1, 4), K = a * a * C(n, 2), T = a ** 3 * C(n, 3);
    return { params: { a, K }, stem: `In the expansion of $(1 + ${coef(a, "x")})^{n}$, where $n$ is a positive integer, the coefficient of $x^{2}$ is $${num(K)}$.`, parts: [
      P("Find the value of $n$.", 3, ans.int(n), a === 1 ? `$\\dbinom{n}{2} = ${K}$` : `$\\dbinom{n}{2} \\times ${a}^{2} = ${num(K)}$, so $\\dbinom{n}{2} = ${C(n, 2)}$.`, `$\\dfrac{n(n - 1)}{2} = ${C(n, 2)}$, so $n(n - 1) = ${2 * C(n, 2)}$.`, `$${n} \\times ${n - 1} = ${2 * C(n, 2)}$, so $n = ${n}$.`),
      P("Hence find the coefficient of $x$.", 1, ans.int(n * a), `$\\dbinom{${n}}{1} \\times ${a} = ${n * a}$`)] };
  });
  add("t1-vary-binomial-two-unknowns", 3, "1.9", "find-unknown", "power-and-constant", "equation", "Find two unknowns from two coefficients", ({ rng }) => {
    const { n, k } = until(() => { const n = rng.int(4, 12), k = rng.nonzero(-5, 5); return Math.abs(k) > 1 && Math.abs(C(n, 3) * k ** 3) < 9000 && { n, k }; }), A = n * k, B = C(n, 2) * k * k;
    return { params: { A, B }, stem: `The expansion of $(1 + kx)^{n}$, in ascending powers of $x$, begins $1 ${signed(A)}x + ${num(B)}x^{2}$, where $k$ is a constant and $n$ is a positive integer.`, parts: [
      P("Find the value of $n$.", 4, ans.int(n), `Compare coefficients: $nk = ${A}$ and $\\dfrac{n(n - 1)}{2}k^{2} = ${num(B)}$.`, `$k = \\dfrac{${A}}{n}$ gives $\\dfrac{(n - 1)}{2n} \\times ${num(A * A)} = ${num(B)}$.`, `$${num(A * A)}(n - 1) = ${num(2 * B)}n$`, `$${num(A * A - 2 * B)}n = ${num(A * A)}$, so $n = ${n}$.`),
      P("Find the value of $k$.", 1, ans.int(k), `$k = \\dfrac{${A}}{${n}} = ${k}$`),
      P("Find the coefficient of $x^{3}$.", 2, ans.int(C(n, 3) * k ** 3), `$\\dbinom{${n}}{3} \\times ${paren(k)}^{3} = ${C(n, 3)} \\times ${paren(k ** 3)}$`, `$= ${num(C(n, 3) * k ** 3)}$`)] };
  });
})(typeof window !== "undefined" ? window : globalThis);
