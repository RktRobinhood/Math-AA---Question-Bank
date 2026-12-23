/* More kinds of question for content that AI shares with AA, where practice was still thin: sequences, exponents, functions,
   graphs, triangles, infinite series and transformations. Self-contained: needs only engine.js. Verifiers: vary-d-9.mjs, same ids. */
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
  const FULL = { S: "SL", A: "AI-SL", H: "AI-AHL" };
  const def = (home, type, unknown, representation, level, calc, codes, skills, title, build, extra) =>
    E.registerAll({ home, format: "value", calculator: () => calc }, [Object.assign({ type, unknown, representation, levels: [level], syllabus: codes.split(" "), skills: skills.split(" ").map((s) => FULL[s[0]] + s.slice(1)), title, build }, extra)]);
  const win = (x, y, extra) => Object.assign({ x, y, xStep: 1, yStep: 1 }, extra);

  // ======== sequences ========
  def("ai-sl", "t1-vary-ai-simple-interest", "interest-and-value", "words", 1, N, "1.2", "S1.2.simple-interest S1.2.model", "Simple interest as an arithmetic sequence", ({ rng }) => {
    const p = rng.int(4, 40) * 200, r = rng.int(2, 6), n = rng.int(3, 9), d = (p * r) / 100, s = rng.pick(["lends", "invests", "saves"]);
    return { params: { p, r, n }, stem: `A person ${s} $${num(p)}$ euros at a simple interest rate of $${r}\\%$ per year. With simple interest, the interest is the same every year.`, parts: [
      P("Find the interest for one year, in euros.", 1, ans.int(d), `$0.0${r} \\times ${num(p)} = ${num(d)}$`),
      P(`Find the total value after $${n}$ years, in euros.`, 1, ans.int(p + n * d, { misconceptions: [{ value: p + (n - 1) * d, text: "The first interest is added at the end of the first year, so there are as many additions as years." }] }), `$${num(p)} + ${n} \\times ${num(d)} = ${num(p + n * d)}$`),
    ] };
  });
  def("ai-sl", "t1-vary-ai-nearly-arithmetic", "average-step-and-limit-of-model", "table", 2, N, "1.2", "S1.2.model S1.2.find-u1-d S1.2.find-n", "Model nearly equal steps with an arithmetic sequence", ({ rng }) => {
    const { u, d, a, n0 } = until(() => { const d = rng.int(4, 12), a = rng.int(8, 14) * d + rng.int(1, d - 1), e = [0, rng.int(-1, 1), rng.int(-1, 1), rng.int(-1, 1), 0]; if (!e.some((x) => x)) return 0; return { u: e.map((x, i) => a - i * d + x), d, a, n0: Math.floor((a - 1) / d) + 1 }; }), s = rng.pick([["The mass of a bar of soap, in grams,", "at the start of day"], ["The height of a candle, in millimetres,", "at the start of hour"], ["The volume of water in a leaking bucket, in decilitres,", "at the start of hour"], ["The number of tickets left for a concert", "at the start of day"]]);
    return { params: { u }, stem: `${s[0]} is measured ${s[1]} $n$. The differences between the measurements are not all equal. An arithmetic sequence is used as a model. It has the same first and fifth terms as the data.`, table: { head: ["$n$", ...u.map((_, i) => M(i + 1))], rows: [["Measurement", ...u.map((x) => M(x))]] }, parts: [
      P("Find the common difference of the model.", 2, ans.int(-d, { misconceptions: [{ value: d, text: "The terms decrease, so the common difference is negative." }] }), "There are four steps from the first term to the fifth term.", `$d = \\dfrac{${u[4]} - ${u[0]}}{4} = ${-d}$`),
      P("Find the last value of $n$ for which the model gives a positive value.", 2, ans.int(n0), `$${a} - ${d}(n - 1) > 0$`, `The term for $n = ${n0}$ is $${a - (n0 - 1) * d}$. The next term is $${a - n0 * d}$, which is not positive.`),
    ] };
  });
  def("ai-sl", "t1-vary-ai-simple-or-compound", "first-year-compound-is-greater", "words", 4, C, "1.2 1.4", "S1.2.simple-interest S1.2.model S1.4.future-value S1.4.compare-options", "Compare simple interest with compound interest", ({ rng }) => {
    const { p, s, c, n, m, A, B, big } = until(() => { const p = rng.int(8, 60) * 250, s = rng.int(8, 14) / 2, c = s - rng.int(4, 12) / 10, f = (n) => p * (1 + (s * n) / 100), g = (n) => p * Math.pow(1 + c / 100, n); let n = 1; while (n < 60 && g(n) <= f(n)) n++; const m = rng.int(3, 6), big = g(n + 5) - f(n + 5); return n > 7 && n < 32 && g(n) - f(n) > p * 0.001 && f(n - 1) - g(n - 1) > p * 0.001 && c > 2 && !edge(f(m) - g(m)) && !edge(big) && big > 20 && { p, s, c: r9(c), n, m, A: f(m), B: g(m), big }; });
    return { params: { p, s, c, m }, stem: `Two accounts each start with $${num(p)}$ euros. Account $\\mathrm{A}$ pays simple interest of $${s}\\%$ of the first amount every year. Account $\\mathrm{B}$ pays compound interest of $${c}\\%$ per year, compounded once each year.`, parts: [
      P(`Find the difference in euros between the two accounts after $${m}$ years.`, 3, ans.sf(A - B), `Account $\\mathrm{A}$: $${num(p)} + ${m} \\times ${num(r9((p * s) / 100))} = ${num(r9(A))}$`, `Account $\\mathrm{B}$: $${num(p)} \\times ${r9(1 + c / 100)}^{${m}} = ${dp(B, 2)}$`, `Difference: $${sf(A - B)}$ euros`),
      P("Find the smallest whole number of years after which account $\\mathrm{B}$ has more money.", 2, ans.int(n), "Compare the two sequences in a table on the GDC.", `Account $\\mathrm{B}$ is greater for the first time when $n = ${n}$.`),
      P("Find how much more is in account $\\mathrm{B}$ five years after that time, in euros.", 2, ans.sf(big), `Use $n = ${n + 5}$ in both accounts.`, `The difference is $${sf(big)}$ euros.`),
    ] };
  });
  def("aa-sl", "t1-vary-ratio-from-first-total", "ratio-from-three-term-sum", "words", 4, C, "1.3", "S1.3.find-r-u1 S1.3.sum S1.3.find-n S1.3.model", "Find a growth ratio from the total of three terms", ({ rng }) => {
    const { a, S, r, k, u, Tt, n } = until(() => { const a = rng.int(12, 90) * 10, S = Math.round(a * (1 + rng.int(105, 150) / 100 + rng.int(110, 225) / 100)), r = (-1 + Math.sqrt(1 - 4 * (1 - S / a))) / 2, k = rng.int(6, 9), u = a * r ** (k - 1), Tt = rng.int(20, 90) * a, s = (n) => (a * (r ** n - 1)) / (r - 1); if (!(r > 1.04 && r < 1.5) || edge(r) || edge(u) || Math.abs(r * 100 - Math.round(r * 100)) < 0.02) return 0; let n = 1; while (s(n) <= Tt) n++; return n > 6 && n < 26 && s(n) - Tt > a / 50 && Tt - s(n - 1) > a / 50 && { a, S, r, k, u, Tt, n }; }), c = rng.pick([["A video gets", "views", "day"], ["A new app has", "downloads", "week"], ["A new bakery sells", "loaves", "month"], ["A recycling centre collects", "bottles", "week"]]);
    return { params: { a, S, k, Tt }, stem: `${c[0]} $${num(a)}$ ${c[1]} in the first ${c[2]}. In the first three ${c[2]}s together, the total is $${num(S)}$ ${c[1]}. The number of ${c[1]} in each ${c[2]} is modelled by a geometric sequence with positive terms.`, parts: [
      P("Find the common ratio.", 3, ans.sf(r), `$${num(a)}(1 + r + r^{2}) = ${num(S)}$`, "Solve this quadratic equation with technology and take the positive solution.", `$r = ${sf(r)}$`),
      P(`Use the model to find the number of ${c[1]} in ${c[2]} $${k}$, to three significant figures.`, 2, ans.sf(u), `$${num(a)} \\times r^{${k - 1}} = ${sf(u)}$, with the full value of $r$.`),
      P(`Find the number of ${c[2]}s until the total is first more than $${num(Tt)}$ ${c[1]}.`, 2, ans.int(n), `$\\dfrac{${num(a)}(r^{n} - 1)}{r - 1} > ${num(Tt)}$`, `The smallest whole number is $n = ${n}$.`),
    ] };
  });

  // ======== exponents and logarithms ========
  def("aa-sl", "t1-vary-log-undo", "undo-a-power", "equation", 1, N, "1.5", "S1.5.exp-log-form", "Logarithms and powers that undo each other", ({ rng }) => {
    const a = rng.int(2, 12), b = rng.int(2, 60), base = rng.bool(), s = rng.sign(), k = rng.int(2, 9), A = base ? `\\ln\\left(\\mathrm{e}^{${s * a}}\\right)` : `\\log_{10}\\left(10^{${s * a}}\\right)`, B = base ? `\\mathrm{e}^{\\ln ${b}}` : `10^{\\log_{10} ${b}}`;
    return { params: { a: s * a, b, k, base }, stem: "A logarithm and a power with the same base undo each other.", parts: [
      P(`Find the value of $${A}$.`, 1, ans.int(s * a), `The logarithm gives the exponent: $${s * a}$`),
      P(`Find the value of $${k}\\left(${B}\\right)$.`, 1, ans.int(k * b), `$${B} = ${b}$, so the value is $${k} \\times ${b} = ${k * b}$.`),
    ] };
  });
  def("aa-sl", "t1-vary-log-steps", "ratio-from-two-logarithms", "table", 1, N, "1.5", "S1.5.log-context S1.5.exp-log-form", "Compare sizes from their logarithms", ({ rng }) => {
    const { v, i, j, d } = until(() => { const f = rng.int(1, 9) / 10, v = rng.sample([2, 3, 4, 5, 6, 7], 4).map((x) => r9(x + f)), o = rng.sample([0, 1, 2, 3], 2), d = Math.round(v[o[0]] - v[o[1]]); return d > 0 && d < 5 && { v, i: o[0], j: o[1], d }; }), s = rng.pick([["The number of bacteria in a sample is $N$.", "sample", "Sample"], ["The number of followers of an account is $N$.", "account", "Account"], ["The number of visits to a website is $N$.", "website", "Website"], ["The number of cells in a dish is $N$.", "dish", "Dish"]]), L = ["A", "B", "C", "D"], big = v.indexOf(Math.max(...v)), w = Math.floor(v[big]);
    return { params: { v, i, j }, stem: `${s[0]} The table gives $\\log_{10} N$ for four cases.`, table: { head: [s[2], ...L.map((x) => `$\\mathrm{${x}}$`)], rows: [["$\\log_{10} N$", ...v.map((x) => M(x.toFixed(1)))]] }, parts: [
      P(`The value of $N$ for ${s[1]} $\\mathrm{${L[i]}}$ is $r$ times the value for ${s[1]} $\\mathrm{${L[j]}}$. Find the value of $r$.`, 1, ans.int(10 ** d, { misconceptions: [{ value: d, text: "This is the difference of the logarithms. Each step of one multiplies the number by ten." }] }), `The logarithms differ by $${v[i].toFixed(1)} - ${v[j].toFixed(1)} = ${d}$. Each step of $1$ multiplies the number by $10$.`, d === 1 ? "$r = 10$" : `$r = 10^{${d}} = ${num(10 ** d)}$`),
      P("Find the number of digits of the greatest value of $N$, written as a whole number.", 1, ans.int(w + 1), `The greatest logarithm is $${v[big].toFixed(1)}$, so $N$ is between $10^{${w}}$ and $10^{${w + 1}}$.`, `It has $${w + 1}$ digits.`),
    ] };
  });
  def("aa-sl", "t1-vary-index-error", "wrong-line-and-correct-power", "table", 2, N, "1.5", "S1.5.integer-exponent-laws S1.5.zero-negative", "Find the mistake in a calculation with powers", ({ rng }) => {
    const { c, a, b, m, w } = until(() => { const c = rng.int(3, 9), a = rng.int(3, 7), b = rng.int(2, 9), m = rng.int(2, 9), w = rng.int(1, 3), n = 2 * a + b - m; return a !== b && b !== m && Math.abs(n) > 1 && { c, a, b, m, w }; });
    const l1 = w === 1 ? [2 * c, 2 * a] : [c * c, 2 * a], l2 = [l1[0], w === 2 ? l1[1] * b : l1[1] + b], l3 = [l2[0], w === 3 ? l2[1] + m : l2[1] - m], right = 2 * a + b - m;
    const x = (n) => (n === 0 ? "" : n === 1 ? "x" : `x^{${n}}`), t = (p) => `${p[0]}${x(p[1])}`;
    return { params: { c, a, b, m, l1, l2, l3 }, stem: `A student simplifies $\\dfrac{\\left(${c}x^{${a}}\\right)^{2} \\times ${x(b)}}{${x(m)}}$, where $x \\ne 0$. Exactly one line has a mistake. The other lines follow correctly from the line before.`, table: { head: ["Line", "Working"], rows: [["$1$", `$\\left(${c}x^{${a}}\\right)^{2} = ${t(l1)}$`], ["$2$", `$${t(l1)} \\times ${x(b)} = ${t(l2)}$`], ["$3$", `$${t(l2)} \\div ${x(m)} = ${t(l3)}$`]] }, parts: [
      P("Which line has the mistake?", 1, ans.choice(rng, O(w, `Line $${w}$`), [1, 2, 3].filter((k) => k !== w).map((k) => O(k, `Line $${k}$`, "This line follows correctly from the line before."))), ["Square the number in front too: do not double it.", "Add the exponents when powers of the same base are multiplied.", "Subtract the exponents when powers of the same base are divided."][w - 1]),
      P("The correct answer is $kx^{n}$. Find the value of $k$.", 1, ans.int(c * c), `$${c}^{2} = ${c * c}$`),
      P("Find the value of $n$.", 2, ans.int(right), `$${a} \\times 2 + ${b} - ${m} = ${right}$`),
    ] };
  });
  def("aa-sl", "t1-vary-doubling-powers", "exponents-in-a-doubling-model", "words", 3, N, "1.5", "S1.5.integer-exponent-laws S1.5.zero-negative", "Compare growing amounts as powers of two", ({ rng }) => {
    const { a, b, t, q, n } = until(() => { const b = rng.int(3, 8), t = rng.int(3, 9), a = b + t, q = rng.int(2, 5), n = rng.int(2, 9); return n !== t && n !== t + q && { a, b, t, q, n }; }), s = rng.pick([["cells", "hour", "Two cultures of cells grow in a laboratory."], ["algae", "day", "Two ponds contain algae."], ["yeast cells", "hour", "Two bowls of dough contain yeast cells."]]);
    return { params: { a, b, n, q }, stem: `${s[2]} At time $0$ the first has $2^{${a}}$ ${s[0]} and the second has $2^{${b}}$ ${s[0]}. The number in the first doubles every ${s[1]}. The number in the second is multiplied by $4$ every ${s[1]}.`, parts: [
      P(`After $${n}$ ${s[1]}s the number in the second is $2^{k}$. Find the value of $k$.`, 2, ans.int(b + 2 * n), `$4^{${n}} = \\left(2^{2}\\right)^{${n}} = 2^{${2 * n}}$`, `$2^{${b}} \\times 2^{${2 * n}} = 2^{${b + 2 * n}}$`),
      P(`Find the number of ${s[1]}s until both numbers are equal.`, 2, ans.int(t), `$2^{${a} + t} = 2^{${b} + 2t}$`, `$${a} + t = ${b} + 2t$, so $t = ${t}$.`),
      P(`At a later time the second number is $${2 ** q}$ times the first number. Find this time in ${s[1]}s.`, 2, ans.int(t + q), `$2^{${b} + 2t} \\div 2^{${a} + t} = 2^{t - ${a - b}}$`, `$${2 ** q} = 2^{${q}}$, so $t - ${a - b} = ${q}$ and $t = ${t + q}$.`),
    ] };
  });

  // ======== functions and graphs ========
  def("aa-sl", "fn-vary-tank-domain", "domain-and-range-from-a-context", "words", 2, N, "2.2", "S2.2.domain S2.2.range S2.2.function-model", "Domain and range of a function in context", ({ rng }) => {
    const { r, T1, k } = until(() => { const r = rng.int(3, 12) * 5, T1 = rng.int(6, 16), k = rng.int(2, T1 - 2); return T1 !== r && { r, T1, k }; }), v = r * T1, s = rng.pick([["A tank holds", "litres of water. It empties at", "litres per minute", "minutes", "V"], ["A battery stores", "units of charge. It uses", "units per hour", "hours", "Q"], ["A stall has", "leaflets. It gives away", "leaflets per hour", "hours", "L"]]), iv = (a, b) => `$${a} \\le ${s[4]}(t) \\le ${b}$`;
    return { params: { r, v, k }, stem: `${s[0]} $${v}$ ${s[1]} $${r}$ ${s[2]} until nothing is left. After $t$ ${s[3]} the amount left is $${s[4]}(t) = ${v} - ${r}t$, for $0 \\le t \\le a$. At $t = a$ nothing is left.`, parts: [
      P("Find the value of $a$.", 1, ans.int(T1), `$${v} - ${r}t = 0$ gives $t = ${T1}$.`),
      P(`What is the range of $${s[4]}$?`, 1, ans.choice(rng, O([0, v], iv(0, v)), [O([0, r], iv(0, r), "This uses the rate, not the amount at the start."), O([r, v], iv(r, v), "The least amount is reached when nothing is left."), O([0, v - r], iv(0, v - r), "At the start, no time has passed, so the full amount is there.")]), `The amount goes down from $${v}$ to $0$.`),
      P(`The domain is made smaller: $${k} \\le t \\le a$. Find the greatest value of $${s[4]}$ on this domain.`, 2, ans.int(v - r * k), "The function decreases, so its greatest value is at the smallest $t$.", `$${s[4]}(${k}) = ${v} - ${r} \\times ${k} = ${v - r * k}$`),
    ] };
  });
  def("aa-sl", "fn-vary-inverse-value-clue", "line-from-an-inverse-value", "equation", 3, N, "2.2", "S2.2.inverse-undo S2.2.evaluate-notation", "Use a value of the inverse to find a function", ({ rng }) => {
    const { a, b, p, q, x } = until(() => { const a = rng.nonzero(-5, 5), x = rng.nonzero(-6, 6), b = x * (1 - a), p = rng.int(-4, 5), q = rng.int(-4, 5); return Math.abs(a) > 1 && p !== q && Math.abs(b) < 25 && p !== x && q !== x && { a, b, p, q, x }; }), f = (x) => a * x + b, z = until(() => { const z = rng.int(-6, 7); return ![p, q, x].includes(z) && [z]; })[0], y = f(z);
    return { params: { p, fp: f(p), q, fq: f(q), y }, stem: `The function $f$ is linear, with $f(x) = ax + b$. It is given that $f(${p}) = ${f(p)}$ and $f^{-1}(${f(q)}) = ${q}$.`, parts: [
      P(`Write down the value of $f(${q})$.`, 1, ans.int(f(q)), `The inverse undoes $f$, so $f(${q}) = ${f(q)}$.`),
      P("Find the value of $a$.", 2, ans.int(a), `$a = \\dfrac{${f(q)} - ${paren(f(p))}}{${q} - ${paren(p)}} = ${a}$`),
      P(`Find the value of $f^{-1}(${y})$.`, 2, ans.int(z), `$b = ${f(p)} - ${paren(a)} \\times ${paren(p)} = ${b}$`, `$${lin(a, b)} = ${y}$, so $x = ${z}$.`),
      P("The graphs of $f$ and $f^{-1}$ meet at one point. Find its $x$-coordinate.", 2, ans.int(x), "The graphs are reflections in the line $y = x$, so solve $f(x) = x$.", `$${lin(a, b)} = x$ gives $x = ${x}$.`),
    ] };
  });
  def("aa-sl", "fn-vary-graph-from-story", "graph-that-matches-a-story", "words", 2, N, "2.3", "S2.3.match-graph S2.3.sketch-from-info", "Choose the graph that matches a description", ({ rng }) => {
    const { t1, t2, h, t3 } = until(() => { const t1 = rng.int(2, 4), t2 = t1 + rng.int(1, 3), u = rng.int(1, 3), h = t1 * u, t3 = t2 + rng.int(1, 4); return h % (t3 - t2) === 0 && t3 - t2 !== t1 && h > 2 && h < 9 && { t1, t2, h, t3 }; }), s = rng.pick([["The depth of water in a pool, in metres, rises at a constant rate", "hour"], ["The distance of a drone from its base, in hundreds of metres, increases at a constant rate", "minute"], ["The number of boxes in a store room, in hundreds, increases at a constant rate", "day"]]).map((x, i) => (h > 3 && i === 0 ? x.replace("a pool, in metres,", "a pool, in decimetres,") : x)), sl = t2 - t1, dn = t3 - t2, un = (n) => (n === 1 ? s[1] : `${s[1]}s`);
    const g = (pts, value, why) => ({ value, why, graph: win([0, 12], [0, 9], { functions: [{ fn: { type: "pwl", points: pts } }], xLabel: "t", alt: `A graph made of straight segments through ${pts.map((p) => `(${p[0]}, ${p[1]})`).join(", ")}` }) });
    return { params: { t1, t2, t3, h }, stem: `${s[0]} for the first $${t1}$ ${un(t1)}, from $0$ to $${h}$. Then it does not change for $${sl}$ ${un(sl)}. Then it goes down at a constant rate for $${dn}$ ${un(dn)}, until it is $0$ again. The time in ${s[1]}s is $t$.`, parts: [
      P("Which graph shows this?", 2, ans.graph(rng, g([[0, 0], [t1, h], [t2, h], [t3, 0]], [t1, t2, t3]), [g([[0, 0], [t1, h], [t1 + dn, 0]], "noflat", "The graph needs a horizontal part, where nothing changes."), g([[0, h], [t1, 0], [t2, 0], [t3, h]], "flip", "The quantity starts at zero and rises first."), g([[0, 0], [dn, h], [dn + sl, h], [t3, 0]], "swap", "Check how long the rise takes and how long the fall takes.")]), `The graph joins $(0, 0)$, $(${t1}, ${h})$, $(${t2}, ${h})$ and $(${t3}, 0)$.`),
      P(`Find the amount by which the quantity goes down in each ${s[1]} of the last stage, in the units of the graph.`, 1, ans.int(h / dn), `$${h} \\div ${dn} = ${h / dn}$`),
      P(`Find the value of the quantity at $t = ${t1 - 1}$.`, 1, ans.int((h / t1) * (t1 - 1)), `The rise in each ${s[1]} is $${h} \\div ${t1} = ${h / t1}$, so the value is $${h / t1} \\times ${t1 - 1} = ${(h / t1) * (t1 - 1)}$.`),
    ] };
  });
  def("aa-sl", "fn-vary-count-crossings", "number-of-solutions-from-a-graph", "graph", 3, N, "2.3", "S2.3.read-graph", "Count the solutions of an equation from a graph", ({ rng }) => {
    const { ys, two, k0 } = until(() => { const ys = [rng.int(1, 7), rng.int(-6, -2), rng.int(0, 5), rng.int(-6, -1), rng.int(1, 7)], cnt = (k) => { const s = new Set(); for (let i = 0; i < 4; i++) { const [a, b] = [ys[i], ys[i + 1]]; if (k >= Math.min(a, b) && k <= Math.max(a, b)) s.add((i + (k - a) / (b - a)).toFixed(6)); } return s.size; }, all = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7], four = all.filter((k) => cnt(k) === 4), two = all.filter((k) => cnt(k) === 2); return ys[0] !== ys[4] && ys[1] !== ys[3] && ys[0] > ys[2] && ys[4] > ys[2] && four.length && two.length > 1 && { ys, two, k0: rng.pick(four) }; }), pts = ys.map((y, i) => [2 * i - 4, y]), lo = Math.min(...ys), hi = Math.max(...ys);
    return { params: { pts, k0 }, graph: win([-5, 5], [-7, 8], { functions: [{ fn: { type: "pwl", points: pts }, label: "f" }], points: pts.map(([x, y]) => ({ x, y })), alt: `The graph of f, made of straight segments through ${pts.map((p) => `(${p[0]}, ${p[1]})`).join(", ")}` }), stem: "The graph of $y = f(x)$ is shown for $-4 \\le x \\le 4$. It is made of straight line segments, and the marked points have integer coordinates.", parts: [
      P(`Write down the number of solutions of $f(x) = ${k0}$.`, 1, ans.int(4), `The horizontal line $y = ${k0}$ meets the graph $4$ times.`),
      P("There are two values of $k$ for which $f(x) = k$ has exactly three solutions. Find the greater of these values.", 2, ans.int(ys[2]), "The horizontal line must pass through a turning point and cross the graph twice more.", `The greater value is at the middle turning point: $k = ${ys[2]}$.`),
      P("Find the number of integers $k$ for which $f(x) = k$ has exactly two solutions.", 2, ans.int(two.length), `Move a horizontal line from $y = ${lo}$ up to $y = ${hi}$ and count the points where it meets the graph.`, `The line meets the graph exactly twice for $k = ${two.join("$, $")}$: $${two.length}$ integers.`),
      P("Find the number of integers $k$ for which $f(x) = k$ has at least one solution.", 1, ans.int(hi - lo + 1), `The range is $${lo} \\le y \\le ${hi}$: $${hi - lo + 1}$ integers.`),
    ] };
  });
  def("aa-sl", "fn-vary-two-graphs-combined", "values-and-zeros-of-a-difference", "graph", 3, N, "2.3 2.4", "S2.3.sum-difference S2.3.read-graph S2.4.intersection", "Use two graphs to study their difference", ({ rng }) => {
    const { v, pts, m, c, x0, x1, x2, f, g } = until(() => { const v = rng.int(-1, 1), k = rng.int(-6, -2), l = rng.int(1, 2), r = 3 - l, m = rng.pick([0, 1, -1]), c = rng.int(-2, 3), f = (x) => (x <= v ? k + l * (v - x) : k + r * (x - v)), g = (x) => m * x + c, xs = [-3, -2, -1, 0, 1, 2, 3].map((d) => v + d), z = xs.filter((x) => f(x) === g(x)); if (z.length !== 2 || !(z[0] < v && z[1] > v) || m === -l || m === r || Math.abs(g(v - 3)) > 6 || Math.abs(g(v + 3)) > 6) return 0; const o = xs.filter((x) => !z.includes(x) && f(x) + g(x) !== 0); return o.length && { v, pts: [v - 3, v, v + 3].map((x) => [x, f(x)]), m, c, x0: rng.pick(o), x1: z[0], x2: z[1], f, g }; }), a = pts[0][0], b = pts[2][0];
    return { params: { pts, m, c, x0 }, graph: win([-5, 5], [-7, 7], { functions: [{ fn: { type: "pwl", points: pts }, label: "f" }, { fn: { type: "poly", coeffs: [c, m] }, domain: [a, b], dashed: true, label: "g" }], points: pts.map(([x, y]) => ({ x, y })), alt: `The graph of f, made of two segments through ${pts.map((p) => `(${p[0]}, ${p[1]})`).join(", ")}, and the straight line g from (${a}, ${g(a)}) to (${b}, ${g(b)}), dashed` }), stem: `The graphs of $f$ and $g$ are shown for $${a} \\le x \\le ${b}$. The graph of $f$ has two line segments. The graph of $g$ is a straight line, shown dashed.`, parts: [
      P(`Find the value of $f(${x0}) + g(${x0})$.`, 2, ans.int(f(x0) + g(x0)), `Read both heights at $x = ${x0}$: $${f(x0)} + ${paren(g(x0))} = ${f(x0) + g(x0)}$`),
      P("The function $h$ is given by $h(x) = f(x) - g(x)$. Find the smaller zero of $h$.", 1, ans.int(x1), `The zeros of $h$ are where the graphs meet: $x = ${x1}$ and $x = ${x2}$.`),
      P("Find the least value of $h$.", 2, ans.int(f(v) - g(v)), `The graph of $f$ is farthest below the graph of $g$ at the corner, where $x = ${v}$.`, `$h(${v}) = ${f(v)} - ${paren(g(v))} = ${f(v) - g(v)}$`),
      P("Find the length of the interval on which $h(x) < 0$.", 1, ans.int(x2 - x1), `The graph of $f$ is below the graph of $g$ for $${x1} < x < ${x2}$: length $${x2 - x1}$`),
    ] };
  });
  def("aa-sl", "fn-vary-exponential-by-hand", "features-of-an-exponential-graph", "equation", 3, N, "2.4 2.2", "S2.4.asymptotes S2.4.zeros-intercepts S2.2.range", "Exact key features of an exponential graph", ({ rng }) => {
    const { b, n, A, B } = until(() => { const b = rng.pick([2, 3, 5]), n = rng.pick([-2, -1, 1, 2, 3, 4]), k = rng.int(1, 6), sg = rng.sign(), A = n > 0 ? k : k * b ** -n, B = n > 0 ? -k * b ** n : -k; return Math.abs(B) < 100 && A < 60 && { b, n, A: sg * A, B: sg * B }; }), a = A === 1 ? "" : A === -1 ? "-" : `${A} \\times `, up = A > 0, y0 = A + B;
    const o = { above: O("above", `$y > ${B}$`, "Test one value of $x$ to see on which side of the asymptote the graph is."), below: O("below", `$y < ${B}$`, "Test one value of $x$ to see on which side of the asymptote the graph is."), zero: O("zero", up ? "$y > 0$" : "$y < 0$", "The boundary of the range is the asymptote, not the $x$-axis."), closed: O("closed", up ? `$y \\ge ${B}$` : `$y \\le ${B}$`, "The graph approaches the asymptote but never reaches it.") };
    return { params: { A, B, b }, stem: `The function $f$ is given by $f(x) = ${a}${b}^{x} ${signed(B)}$ for all real $x$.`, parts: [
      P("Find the $y$-intercept of the graph of $f$.", 1, ans.int(y0), `$${b}^{0} = 1$, so $y = ${A} ${signed(B)} = ${y0}$.`),
      P("Find the $x$-intercept of the graph of $f$.", 2, ans.int(n), `$${a}${b}^{x} = ${-B}$`, `$${b}^{x} = ${n > 0 ? b ** n : frac(1, b ** -n)}$, so $x = ${n}$.`),
      P("What is the range of $f$?", 2, pickOne(rng, o, up ? "above" : "below"), `The horizontal asymptote is $y = ${B}$, because $${b}^{x}$ approaches $0$ as $x$ decreases.`, `$${b}^{x}$ is always positive, so $f(x)$ is always ${up ? "greater" : "less"} than $${B}$.`),
    ] };
  });

  // ======== triangles, exact ========
  def("aa-sl", "t3-vary-sine-rule-ratios", "sides-from-given-sines", "words", 3, N, "3.2", "S3.2.sine-rule S3.2.area-sine", "Use given sine values in the sine rule", ({ rng }) => {
    const tri = rng.pick([[13, 14, 15], [13, 20, 21], [10, 17, 21], [17, 25, 28], [17, 39, 44], [25, 39, 56], [13, 37, 40]]), k = rng.int(1, 3), [a, b, c] = rng.shuffle(tri).map((x) => x * k), s = (a + b + c) / 2, ar = Math.round(Math.sqrt(s * (s - a) * (s - b) * (s - c))), g = (n, d) => { const h = fmt.gcd(n, d); return [n / h, d / h]; }, sA = g(2 * ar, b * c), sB = g(2 * ar, a * c), sC = g(2 * ar, a * b), w = rng.pick(["triangular garden", "triangular car park", "triangular field", "triangular lawn"]);
    return { params: { a, sA, sB, sC }, stem: `A ${w} $\\mathrm{ABC}$ has $\\mathrm{BC} = ${a}\\text{ m}$. It is given that $\\sin \\mathrm{A} = ${frac(...sA)}$, $\\sin \\mathrm{B} = ${frac(...sB)}$ and $\\sin \\mathrm{C} = ${frac(...sC)}$.`, parts: [
      P("Find the length of $\\mathrm{AC}$, in metres.", 2, ans.int(b), "$\\dfrac{\\mathrm{AC}}{\\sin \\mathrm{B}} = \\dfrac{\\mathrm{BC}}{\\sin \\mathrm{A}}$", `$\\mathrm{AC} = ${a} \\div ${frac(...sA)} \\times ${frac(...sB)} = ${b}$`),
      P("Find the perimeter, in metres.", 2, ans.int(a + b + c), `$\\mathrm{AB} = ${a} \\div ${frac(...sA)} \\times ${frac(...sC)} = ${c}$`, `$${a} + ${b} + ${c} = ${a + b + c}$`),
      P("Find the area, in square metres.", 2, ans.int(ar), `$\\dfrac{1}{2} \\times ${a} \\times ${b} \\times ${frac(...sC)} = ${ar}$`),
    ] };
  });
  def("aa-sl", "t3-vary-quadratic-cosine-rule", "side-from-a-quadratic", "words", 3, N, "3.2", "S3.2.cosine-rule-side", "Find a side when the cosine rule gives a quadratic", ({ rng }) => {
    // whole-number triangles with an angle of 60 or 120 degrees between the first two sides
    const six = rng.bool(), t = rng.pick(six ? [[8, 5, 7], [8, 3, 7], [15, 7, 13], [15, 8, 13], [21, 5, 19], [21, 16, 19]] : [[5, 3, 7], [8, 7, 13], [16, 5, 19], [24, 11, 31], [33, 7, 37], [13, 35, 43]]), k = rng.int(1, t[2] > 40 ? 1 : t[2] > 32 ? 2 : 3), sw = rng.bool(), A = t[sw ? 1 : 0] * k, X = t[sw ? 0 : 1] * k, D = t[2] * k, q = [1, six ? -A : A, A * A - D * D], other = -q[1] - X, two = other > 0, cs = `${six ? "" : "-"}\\dfrac{1}{2}`;
    const w = rng.pick([["Two straight paths leave a gate", "path", "the ends of the paths"], ["Two straight cables on the ground leave a box", "cable", "the ends of the cables"], ["Two straight roads leave a village", "road", "the ends of the roads"]]), un = w[1] === "road" ? "km" : "m", far = un === "km" ? "kilometres" : "metres";
    return { params: { A, D, six, big: X > other }, stem: `${w[0]}. The angle between them is $${six ? 60 : 120}^{\\circ}$. One ${w[1]} is $${A}\\text{ ${un}}$ long and the other is $x\\text{ ${un}}$ long. The distance between ${w[2]} is $${D}\\text{ ${un}}$. Use $\\cos ${six ? 60 : 120}^{\\circ} = ${cs}$.`, parts: [
      P("The cosine rule gives $x^{2} + px + q = 0$. Find the value of $p$.", 2, ans.int(q[1]), `$${D}^{2} = ${A}^{2} + x^{2} - 2(${A})(x)\\left(${cs}\\right)$`, `$${poly(q)} = 0$, so $p = ${q[1]}$.`),
      P("Find the value of $q$.", 1, ans.int(q[2]), `$q = ${A}^{2} - ${D}^{2} = ${q[2]}$`),
      P(two ? `Find the ${X > other ? "greater" : "smaller"} possible value of $x$.` : "Find the value of $x$.", 2, ans.int(X), `$${factor(X)}${factor(other)} = 0$`, two ? `$x = ${Math.min(X, other)}$ or $x = ${Math.max(X, other)}$` : `The length is positive, so $x = ${X}$.`),
      P(`Use this value of $x$. A person goes along one ${w[1]}, then straight to the end of the other, and back. Find the total distance, in ${far}.`, 1, ans.int(A + X + D), `$${A} + ${X} + ${D} = ${A + X + D}$`),
    ] };
  });

  // ======== infinite series and transformations ========
  def("aa-sl", "t1-vary-infinite-squares", "ratio-and-area-of-a-tower", "words", 3, N, "1.8", "S1.8.sum-to-infinity S1.8.find-unknown S1.8.applications", "An infinite tower of squares", ({ rng }) => {
    const { a, p, q, H } = until(() => { const [p, q] = rng.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5]]), a = q * rng.int(1, 8), H = (a * q) / (q - p); return a > 3 && a < 31 && Number.isInteger(H) && (a * a * q * q) / fmt.gcd(a * a * q * q, q * q - p * p) < 10000 && { a, p, q, H }; }), d = q * q - p * p, g = fmt.gcd(a * a * q * q, d), h = fmt.gcd(q * q, d), s = rng.pick(["An artist", "A designer", "A computer program"]);
    return { params: { a, H }, stem: `${s} draws a tower of infinitely many squares, one on top of the other. The lowest square has sides of $${a}\\text{ cm}$. The side of each new square is $r$ times the side of the square below it, where $0 < r < 1$. The heights of the squares have the total $${H}\\text{ cm}$.`, parts: [
      P("Find the value of $r$.", 2, ans.frac(p, q), `$\\dfrac{${a}}{1 - r} = ${H}$`, `$1 - r = ${frac(a, H)}$, so $r = ${frac(p, q)}$.`),
      P("Find the total area of the squares, in square centimetres.", 3, ans.frac((a * a * q * q) / g, d / g), `The areas have first term $${a * a}$ and ratio $r^{2} = ${frac(p * p, q * q)}$.`, `$\\dfrac{${a * a}}{1 - r^{2}} = ${frac(a * a * q * q, d)}$`),
      P("The total area is $k$ times the area of the lowest square. Find the value of $k$.", 1, ans.frac((q * q) / h, d / h), `$k = \\dfrac{1}{1 - r^{2}} = ${frac(q * q, d)}$`),
    ] };
  });
  def("aa-sl", "fn-vary-table-of-transformed-values", "values-of-a-transformed-function", "table", 2, N, "2.11", "S2.11.stretch S2.11.translate S2.11.reflect", "Values of a transformed function from a table", ({ rng }) => {
    const { y, h, k, i, j, a } = until(() => { const y = rng.sample([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8], 5), k = rng.nonzero(-6, 6), h = 2 * rng.nonzero(-3, 3), a = rng.pick([-3, -2, -1, 2, 3]), i = rng.int(0, 4), j = rng.int(0, 4); return i !== j && { y, h, k, i, j, a }; }), xs = [-4, -2, 0, 2, 4], x0 = xs[i] + h, g = a * y[j] + k, z = xs[j] + h, fx = `${a === -1 ? "-" : a}f(x ${signed(-h)})`;
    return { params: { xs, y, h, k, a, x0, g }, stem: `The table shows all the values of a function $f$ with domain $\\{-4, -2, 0, 2, 4\\}$. The function $g$ is given by $g(x) = ${fx} ${signed(k)}$.`, table: { head: ["$x$", ...xs.map((x) => M(x))], rows: [["$f(x)$", ...y.map((v) => M(v))]] }, parts: [
      P(`Find the value of $g(${x0})$.`, 2, ans.int(a * y[i] + k), `$g(${x0}) = ${a === -1 ? "-" : a}f(${xs[i]}) ${signed(k)}$`, `$= ${a} \\times ${paren(y[i])} ${signed(k)} = ${a * y[i] + k}$`),
      P(`Solve $g(x) = ${g}$.`, 2, ans.int(z), `$${fx} = ${a * y[j]}$, so $f(x ${signed(-h)}) = ${y[j]}$.`, `From the table, $x ${signed(-h)} = ${xs[j]}$, so $x = ${z}$.`),
    ] };
  });
  def("aa-sl", "fn-vary-stretch-and-shift-constants", "constants-from-two-image-points", "equation", 2, N, "2.11", "S2.11.stretch S2.11.image-point S2.11.translate", "Find a stretch and a translation from two image points", ({ rng }) => {
    const { p, q, x, y } = until(() => { const p = rng.nonzero(-5, 5), q = rng.nonzero(-9, 9), x = rng.sample([-5, -3, -1, 0, 2, 4, 6], 2), y = [rng.int(-6, 6), rng.int(-6, 6)]; return Math.abs(p) > 1 && y[0] !== y[1] && y[0] !== 0 && y[1] !== 0 && { p, q, x, y }; }), Y = y.map((v) => p * v + q);
    return { params: { y, Y }, stem: `The graph of $y = f(x)$ passes through $\\mathrm{A}${point(x[0], y[0])}$ and $\\mathrm{B}${point(x[1], y[1])}$. The images of these points on the graph of $y = pf(x) + q$ are $\\mathrm{C}${point(x[0], Y[0])}$ and $\\mathrm{D}${point(x[1], Y[1])}$.`, parts: [
      P("Find the value of $p$.", 2, ans.int(p), "The translation does not change the difference between the $y$-coordinates. Only the stretch changes it.", `$p = \\dfrac{${Y[1]} - ${paren(Y[0])}}{${y[1]} - ${paren(y[0])}} = ${p}$`),
      P("Find the value of $q$.", 2, ans.int(q), `$${p} \\times ${paren(y[0])} + q = ${Y[0]}$`, `$q = ${q}$`),
    ] };
  });
  def("aa-sl", "fn-vary-domain-range-transform", "domain-and-range-of-an-image", "equation", 3, N, "2.11 2.2", "S2.11.composite-transform S2.11.stretch S2.11.reflect S2.2.range S2.2.domain", "Domain and range after several transformations", ({ rng }) => {
    const { a, b, c, d, p, h, k } = until(() => { const h = rng.pick([2, 3]), a = -h * rng.int(1, 4), b = h * rng.int(1, 5), c = rng.int(-8, -1), d = rng.int(2, 9), p = -rng.int(2, 4), k = rng.nonzero(-9, 9); return -a !== b && -c !== d && { a, b, c, d, p, h, k }; }), lo = p * d + k, hi = p * c + k, w = (b - a) / h;
    return { params: { a, b, c, d, p, h, k }, stem: `The function $f$ has domain $${a} \\le x \\le ${b}$ and range $${c} \\le y \\le ${d}$. The function $g$ is given by $g(x) = ${p}f(${h}x) ${signed(k)}$.`, parts: [
      P("Find the greatest value of $x$ in the domain of $g$.", 1, ans.int(b / h), `$${h}x \\le ${b}$, so $x \\le ${b / h}$.`),
      P("Find the length of the domain of $g$.", 1, ans.int(w), `The domain is $${a / h} \\le x \\le ${b / h}$, with length $${w}$.`),
      P("Find the greatest value of $g$.", 2, ans.int(hi), `The factor $${p}$ is negative, so the least value of $f$ gives the greatest value of $g$.`, `$${p} \\times ${paren(c)} ${signed(k)} = ${hi}$`),
      P("The equation $g(x) = m$ has at least one solution. Find the number of possible integers $m$.", 2, ans.int(hi - lo + 1), `The least value of $g$ is $${p} \\times ${d} ${signed(k)} = ${lo}$.`, `$${lo} \\le m \\le ${hi}$ gives $${hi - lo + 1}$ integers.`),
    ] };
  });
  def("aa-sl", "fn-vary-change-units-of-a-curve", "features-after-a-change-of-units", "words", 4, C, "2.11 2.4", "S2.11.composite-transform S2.11.image-point S2.4.max-min S2.4.intersection", "Change the units and the starting time of a model", ({ rng }) => {
    const { a, k, c, d, L, tm, fm, w } = until(() => { const a = rng.int(20, 60), k = rng.pick([3, 4, 5, 6, 7, 8, 9, 11, 12]) / 10, c = rng.int(12, 24), d = rng.int(2, 6) / 2, f = (t) => a * t * Math.exp(-k * t) + c, tm = 1 / k, fm = f(tm), G = 1.8 * fm + 32, L = Math.round(1.8 * (c + 0.6 * (fm - c)) + 32), h = (t) => 1.8 * f(t) + 32 - L; if (fm > 90 || fm < c + 12 || edge(tm + d) || edge(G)) return 0; const root = (lo, hi) => { const s = h(lo) < 0; for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2; if (h(m) < 0 === s) lo = m; else hi = m; } return lo; }, w = root(tm, tm + 40) - root(0, tm); return !edge(w) && { a, k, c, d, L, tm, fm, w }; }), s = rng.pick(["a drying cabinet", "a glass house", "an engine part", "a compost heap"]), G = 1.8 * fm + 32;
    return { params: { a, k, c, d, L }, stem: `The temperature of ${s}, in degrees Celsius, is modelled by $f(t) = ${a}t\\mathrm{e}^{${num(-k)}t} + ${c}$ for $t \\ge 0$, where $t$ is the time in hours after the heating starts. The heating starts $${d}$ hours after noon. A temperature of $C$ degrees Celsius is $1.8C + 32$ degrees Fahrenheit. Let $g(x)$ be the temperature in degrees Fahrenheit, $x$ hours after noon.`.replace(/\$1\$ hours after noon\. A/, "$1$ hour after noon. A"), parts: [
      P(`Which formula is correct for $x \\ge ${d}$?`, 2, ans.choice(rng, O([1.8, d, 32], `$g(x) = 1.8f(x - ${d}) + 32$`), [O([1.8, -d, 32], `$g(x) = 1.8f(x + ${d}) + 32$`, "At a given clock time, less time has passed since the heating started."), O([1.8, d, 57.6], `$g(x) = 1.8\\left(f(x - ${d}) + 32\\right)$`, "The number is added after the multiplication."), O([1, d, 32], `$g(x) = f(1.8x - ${d}) + 32$`, "The factor changes the temperature, not the time.")]), `The time since the heating started is $x - ${d}$. Multiply the temperature by $1.8$, then add $32$.`),
      P("Find the value of $x$ at which the temperature is greatest.", 2, ans.sf(tm + d), `With technology, the maximum of $f$ is at $t = ${sf(tm)}$.`, `$x = ${sf(tm)} + ${d} = ${sf(tm + d)}$`),
      P("Find the greatest temperature in degrees Fahrenheit.", 1, ans.sf(G), `$1.8 \\times ${sf(fm)} + 32 = ${sf(G)}$`),
      P(`Find the number of hours for which the temperature is above $${L}$ degrees Fahrenheit.`, 2, ans.sf(w), `Solve $1.8f(t) + 32 = ${L}$ with technology. The translation does not change the length of the interval.`, `The time is $${sf(w)}$ hours.`),
    ] };
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
