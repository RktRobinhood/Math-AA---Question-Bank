/* More kinds of question for the AA SL subtopics 1.1 to 1.5, at every level.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-a-1.mjs, same ids. */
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
  const S = (a, k) => `${num(a)} \\times 10^{${k}}`;
  const FORM = "where $1 \\le a < 10$ and $k$ is an integer";

  // ======== 1.1 Standard form ========
  add("t1-vary-standard-form-order", 1, "1.1", "convert", "extreme-of-four", "equation", "Compare numbers in standard form", ({ rng }) => {
    const k = rng.pick([-8, -7, -6, -5, -4, 4, 5, 6, 7, 8]), big = rng.bool(), lo = rng.int(11, 29) / 10, mid = rng.int(31, 59) / 10, hi = rng.int(61, 79) / 10, top = rng.int(81, 98) / 10;
    const all = [[lo, k + 1], [hi, k], [mid, k], [top, k - 1]], right = big ? 0 : 3;
    const o = all.map(([a, n], i) => O(M(S(a, n)), [a, n], i === right ? null : big
      ? (i === 3 ? "This has the largest first factor, but the power of ten matters more." : "Another number here has a higher power of ten.")
      : (i === 0 ? "This has the smallest first factor, but the power of ten matters more." : "Another number here has a lower power of ten.")));
    return { params: { big }, stem: "Four numbers are written in standard form.", parts: [
      P(`Which of these numbers is the ${big ? "largest" : "smallest"}?`, 1, ans.choice(rng, o[right], o.filter((_, i) => i !== right)),
        `Compare the powers of ten first. The ${big ? "highest" : "lowest"} power is $10^{${big ? k + 1 : k - 1}}$.`, `Only $${S(...all[right])}$ has this power, so it is the ${big ? "largest" : "smallest"}.`)] };
  });
  add("t1-vary-standard-form-display", 1, "1.1", "convert", "read-calculator-display", "equation", "Read a calculator display", ({ rng }) => {
    const a = until(() => { const x = rng.int(12, 98); return x % 10 && x; }) / 10, k = rng.pick([-6, -5, -4, -3, 4, 5, 6, 7]);
    const v = (n) => tidy(a * 10 ** n), o = (n, why) => O(M(num(v(n))), v(n), why);
    return { params: { a, k }, stem: `A calculator shows the result $${num(a)}\\text{E}{${k}}$. The number after the letter E is the power of ten.`, parts: [
      P("Which ordinary number does this represent?", 1, ans.choice(rng, o(k), [o(k + 1, "The decimal point has moved one place too far to the right."), o(k - 1, "The decimal point has moved one place too far to the left."), o(-k, "The decimal point has moved in the wrong direction.")]),
        `The display means $${S(a, k)}$.`, `Move the decimal point $${Math.abs(k)}$ places to the ${k > 0 ? "right" : "left"}: $${num(v(k))}$.`)] };
  });
  add("t1-vary-standard-form-ratio", 1, "1.1", "multiply-divide context", "times-as-large", "words", "How many times as large?", ({ rng }) => {
    const c = rng.pick([
      ["The mass of a planet is", "The mass of its moon is", "kg", "How many times as heavy as the moon is the planet?", 23, 24, 1, 3],
      ["The population of a country is", "The population of one of its towns is", "", "How many times as large as the population of the town is the population of the country?", 7, 7, 2, 3],
      ["The size of a film file is", "The size of a photo file is", "bytes", "How many times as large as the photo file is the film file?", 9, 9, 2, 3],
      ["The distance from a star to a planet is", "The distance from the planet to its moon is", "km", "How many times as long as the second distance is the first distance?", 8, 8, 2, 3],
      ["The length of an ant is", "The length of a bacterium is", "m", "How many times as long as the bacterium is the ant?", -3, -3, 2, 3]]);
    const k = rng.int(c[4], c[5]), d = rng.int(c[6], c[7]), q = rng.pick([1.5, 2, 2.5, 3, 4]), b = rng.pick([1.2, 1.4, 1.6, 1.8, 2, 2.2, 2.4]), a = tidy(q * b), u = c[2] ? `\\text{ ${c[2]}}` : "", v = tidy(q * 10 ** d);
    return { params: { a, b, k, d }, stem: `${c[0]} $${S(a, k)}${u}$. ${c[1]} $${S(b, k - d)}${u}$.`, parts: [
      P(c[3], 2, ans.int(v, mis(v, [q, "Divide the powers of ten as well as the first factors."])),
        `Divide: $\\dfrac{${S(a, k)}}{${S(b, k - d)}} = \\dfrac{${num(a)}}{${num(b)}} \\times 10^{${k} - ${paren(k - d)}}$`, `$= ${num(q)} \\times ${num(10 ** d)} = ${num(v)}$`)] };
  });
  add("t1-vary-standard-form-adjust", 1, "1.1", "convert", "repair-the-form", "equation", "Turn a product into correct standard form", ({ rng }) => {
    const big = rng.bool(), d = until(() => { const x = rng.int(112, 987); return x % 10 && x; }), a = d / 100, k = rng.pick([-8, -7, -6, -5, 4, 5, 6, 7]), s = big ? 1 : -1, w = tidy(a * 10 ** s), o = (x, n, why) => O(M(S(x, n)), [x, n], why);
    return { params: { w, k }, stem: `A student writes a number as $${S(w, k)}$. This is not in standard form.`, parts: [
      P("Which of these is the same number in standard form?", 1, ans.choice(rng, o(a, k + s), [o(a, k - s, `The first factor became ten times ${big ? "smaller" : "larger"}. The power must change the other way to balance it.`), o(a, k, "The first factor changed, so the power of ten must change too."), o(tidy(w * 10 ** s), k - s, "This is the same number, but its first factor is not between one and ten.")]),
        `$${num(w)} = ${num(a)} \\times ${big ? "10" : "10^{-1}"}$`, `$${S(w, k)} = ${S(a, k + s)}$`)] };
  });
  add("t1-vary-standard-form-root", 2, "1.1", "powers-roots", "square-and-root", "equation", "Square and square root in standard form", ({ rng }) => {
    const m = rng.int(4, 9), j = rng.pick([-6, -5, -4, -3, 3, 4, 5, 6]), r = rng.int(4, 9), n = rng.pick([-6, -5, -4, -3, 2, 3, 4, 5]), c = (r * r) / 10, K = 2 * n + 1;
    return { params: { m, j, c, K }, stem: `Let $p = ${S(m, j)}$ and $q = ${S(c, K)}$.`, parts: [
      P(`The number $p^{2}$ is written in the form $a \\times 10^{k}$, ${FORM}. Find the value of $k$.`, 2, ans.int(2 * j + 1, mis(2 * j + 1, [2 * j, `Check the first factor: $${m}^{2} = ${m * m}$ is not between $1$ and $10$.`])),
        `$p^{2} = ${m}^{2} \\times \\left(10^{${j}}\\right)^{2} = ${m * m} \\times 10^{${2 * j}}$`, `$${m * m} = ${num(m * m / 10)} \\times 10$, so $p^{2} = ${S(m * m / 10, 2 * j + 1)}$ and $k = ${2 * j + 1}$.`),
      P("Find the value of $\\sqrt{q}$. Give your answer as an ordinary number.", 2, ans.dec(tidy(r * 10 ** n)),
        `Make the power of ten even: $q = ${r * r} \\times 10^{${2 * n}}$.`, `$\\sqrt{q} = \\sqrt{${r * r}} \\times 10^{${n}} = ${r} \\times 10^{${n}}$`, `$\\sqrt{q} = ${num(tidy(r * 10 ** n))}$`)] };
  });
  add("t1-vary-standard-form-error", 2, "1.1", "add-subtract", "find-the-mistake", "table", "Find the mistake in an addition", ({ rng }) => {
    const { a, b, k } = until(() => { const a = rng.int(21, 79) / 10, b = rng.int(2, 9), k = rng.pick([-9, -8, -7, -6, -5, 3, 4, 5, 6, 7, 8]); return a % 1 && tidy(10 * a + b) < 99 && tidy(10 * a + b) % 10 && { a, b, k }; });
    const e = rng.int(1, 3), A = e === 1 ? tidy(a / 10) : tidy(10 * a), s = tidy(A + b), n = e === 2 ? 2 * k : k, T = tidy(10 * a + b);
    const third = s >= 10 ? [tidy(s / 10), e === 3 ? n - 1 : n + 1] : [s, n];
    const lines = [[`${S(A, k)} + ${S(b, k)}`, A * 10 ** k + b * 10 ** k], [S(s, n), s * 10 ** n], [S(...third), third[0] * 10 ** third[1]]];
    if (s < 10) lines.splice(1, 1, [`(${num(A)} + ${b}) \\times 10^{${k}}`, s * 10 ** n]);
    const who = rng.pick(NAMES), why = ["", `$${S(a, k + 1)}$ is $${S(tidy(10 * a), k)}$, so the first number was rewritten with a different value.`, "The powers of ten are the same, so add the first factors and keep the power.", "The first factor became ten times smaller, so the power must go up by one."];
    return { params: { a, b, k, values: lines.map((l) => l[1]) }, stem: `${who} tries to work out $${S(a, k + 1)} + ${S(b, k)}$. The working has one mistake.`,
      table: { head: ["Line", "Working"], rows: lines.map((l, i) => [M(i + 1), M("= " + l[0])]) }, parts: [
        P("In which line does the mistake happen?", 1, ans.choice(rng, O(`Line $${e}$`, e), [1, 2, 3].filter((i) => i !== e).map((i) => O(`Line $${i}$`, i, i < e ? "This line is still equal to the original sum." : "This line follows correctly from the line before. The mistake is earlier."))), why[e]),
        P("The correct sum is $c \\times 10^{n}$, where $1 \\le c < 10$ and $n$ is an integer. Find the value of $c$.", 2, ans.dec(tidy(T / 10)), `$${S(a, k + 1)} = ${S(tidy(10 * a), k)}$`, `$${S(tidy(10 * a), k)} + ${S(b, k)} = ${S(T, k)}$`, `$${S(T, k)} = ${S(tidy(T / 10), k + 1)}$, so $c = ${num(tidy(T / 10))}$.`),
        P("Find the value of $n$.", 1, ans.int(k + 1), `The first factor was divided by $10$, so the power goes up by one: $n = ${k + 1}$.`)] };
  });
  add("t1-vary-standard-form-units", 2, "1.1", "context multiply-divide", "convert-then-divide", "words", "Change the units, then divide", ({ rng }) => {
    const [u, e] = rng.pick([["mm", -3], ["cm", -2], ["km", 3]]), [thing, small, j] = u === "km" ? ["A fibre-optic cable is", "The light in it has wavelength", -6] : rng.pick([["A thin wire is", "One atom of the metal has diameter", -10], ["A line of bacteria is", "Each bacterium has length", -6]]);
    const { L, d, q } = until(() => { const d = rng.pick([1.5, 2, 2.5, 3, 4]), q = rng.pick([0.4, 0.5, 0.6, 0.8, 1.2, 1.4, 1.6, 2, 2.2, 3, 3.5]), L = tidy(d * q); return L >= 1.2 && L < 10 && { L, d, q }; });
    const up = q < 1, b = up ? tidy(q * 10) : q, n = e - j - (up ? 1 : 0), ask = u === "km" ? "The number of wavelengths that fit along the cable" : j === -10 ? "The number of atoms that fit side by side along the wire" : "The number of bacteria in the line, placed end to end,";
    return { params: { L, d, e, j }, stem: `${thing} $${num(L)}\\text{ ${u}}$ long. ${small} $${S(d, j)}\\text{ m}$.`, parts: [
      P("The length is $a \\times 10^{k}\\text{ m}$, where $1 \\le a < 10$ and $k$ is an integer. Write down the value of $k$.", 1, ans.int(e), `$1\\text{ ${u}} = 10^{${e}}\\text{ m}$, so the length is $${S(L, e)}\\text{ m}$.`),
      P(`${ask} is $b \\times 10^{n}$, where $1 \\le b < 10$ and $n$ is an integer. Find the value of $b$.`, 2, ans.dec(b), `$\\dfrac{${S(L, e)}}{${S(d, j)}} = ${num(q)} \\times 10^{${e - j}}$`, up ? `$${num(q)} = ${num(b)} \\times 10^{-1}$, so $b = ${num(b)}$.` : `$b = ${num(b)}$`),
      P("Find the value of $n$.", 1, ans.int(n), up ? `$${num(b)} \\times 10^{-1} \\times 10^{${e - j}} = ${S(b, n)}$, so $n = ${n}$.` : `$${e} - (${j}) = ${n}$`)] };
  });
  add("t1-vary-standard-form-missing", 3, "1.1", "multiply-divide add-subtract", "missing-factor-and-power", "equation", "Recover the missing parts of a product", ({ rng }) => {
    const { p, a, j, m } = until(() => { const p = rng.int(3, 9), a = rng.int(2, 9), j = rng.pick([-8, -7, -6, -5, 3, 4, 5, 6]), m = j + rng.sign(); return p !== a && p * a > 11 && p * a % 10 && j + m !== 0 && j + m !== -1 && { p, a, j, m }; });
    const K = j + m + 1, c = (p * a) / 10, up = m > j, t = up ? 10 * p + a : 10 * a + p, lo = Math.min(j, m);
    return { params: { p, j, c, K }, stem: `Let $x = ${p} \\times 10^{m}$ and $y = a \\times 10^{${j}}$, where $1 \\le a < 10$ and $m$ is an integer. It is given that $xy = ${S(c, K)}$.`, parts: [
      P("Find the value of $a$.", 2, ans.int(a, mis(a, [c / p, "This is not between $1$ and $10$. Use one of the tens from the power."])), `The first factors give $${p}a = ${num(c)}$ or $${p}a = ${p * a}$.`, `$a = ${num(c)} \\div ${p}$ is less than $1$, so $${p}a = ${p * a}$ and $a = ${a}$.`),
      P("Find the value of $m$.", 2, ans.int(m, mis(m, [m + 1, `One ten was used to make $${p * a}$ from $${num(c)}$.`])), `$xy = ${p * a} \\times 10^{m ${signed(j)}}$ and $${S(c, K)} = ${p * a} \\times 10^{${K - 1}}$`, `$m ${signed(j)} = ${K - 1}$, so $m = ${m}$.`),
      P("The sum $x + y$ is written in the form $b \\times 10^{n}$, where $1 \\le b < 10$ and $n$ is an integer. Find the value of $b$.", 2, ans.dec(t / 10), `Write both numbers with the power $10^{${lo}}$: $${up ? 10 * p : p} \\times 10^{${lo}} + ${up ? a : 10 * a} \\times 10^{${lo}} = ${t} \\times 10^{${lo}}$`, `$${t} \\times 10^{${lo}} = ${S(t / 10, lo + 1)}$, so $b = ${num(t / 10)}$.`.replace("10^{1}", "10"))] };
  });
  add("t1-vary-standard-form-orbit", 4, "1.1", "context multiply-divide", "orbit-and-speed", "words", "Distance and speed of a satellite", ({ rng }) => {
    const { r, T, a, k, v, days, D } = until(() => { const r = tidy(rng.int(70, 420) * 1e5), T = Number(((2 * Math.PI * Math.sqrt(r ** 3 / 3.986e14)) / 3600).toPrecision(3)), len = 2 * Math.PI * r, k = Math.floor(Math.log10(len)), a = len / 10 ** k, v = len / (T * 3600), D = rng.int(11, 95) / 10, days = (D * 1e10) / v / 86400; return ![a, v, days].some(edge) && { r, T, a, k, v, days, D }; });
    const e = Math.floor(Math.log10(r));
    return { params: { r, T, D }, stem: `A satellite moves round the Earth in a circle with radius $${S(tidy(r / 10 ** e), e)}\\text{ m}$. It takes $${num(T)}$ hours to go round once.`, parts: [
      P(`The distance that the satellite travels in one circuit is $a \\times 10^{k}\\text{ m}$, ${FORM}. Find the value of $a$, correct to three significant figures.`, 2, ans.sf(a), `$2\\pi r = 2\\pi \\times ${S(tidy(r / 10 ** e), e)}$`, `$= ${sf(a)} \\times 10^{${k}}\\text{ m}$ (to three significant figures)`),
      P("Write down the value of $k$.", 1, ans.int(k), `From the distance above, $k = ${k}$.`),
      P("Find the speed of the satellite, in metres per second.", 2, ans.sf(v), `The time is $${num(T)} \\times 3600\\text{ s}$.`, `$\\dfrac{${a.toFixed(4)} \\times 10^{${k}}}{${num(T)} \\times 3600} = ${sf(v)}\\text{ m s}^{-1}$ (to three significant figures)`),
      P(`Find how many days the satellite takes to travel a total distance of $${S(D, 10)}\\text{ m}$.`, 2, ans.sf(days), `Time in seconds: $\\dfrac{${S(D, 10)}}{${v.toFixed(1)}}$. One day is $24 \\times 3600$ seconds.`, `Divide by $24 \\times 3600$: $${sf(days)}$ days (to three significant figures).`)] };
  });

  // ======== 1.2 Arithmetic sequences ========
  const seq = (t) => M(t.map(num).join(",\\; ") + ",\\; \\ldots");
  add("t1-vary-arithmetic-spot", 1, "1.2", "nth-term", "recognise-arithmetic", "equation", "Which sequence is arithmetic?", ({ rng }) => {
    const a = rng.int(3, 12), d = -rng.int(4, 7), g = rng.int(2, 5), q = rng.int(3, 9), z = rng.int(2, 6), w = rng.int(2, 4), i = [0, 1, 2, 3], o = (t, why) => O(seq(t), t, why);
    return { params: { a, d }, stem: "The first four terms of four sequences are given.", parts: [
      P("Which sequence could be arithmetic?", 1, ans.choice(rng, o(i.map((n) => a + n * d)), [o(i.map((n) => g * 2 ** n), "This sequence multiplies by the same number each time. An arithmetic sequence adds the same number."), o(i.map((n) => q + (n * (n + 3)) / 2), "The difference grows by one each time, so it is not constant."), o(i.map((n) => (n % 2 ? -1 : 1) * (z + n * w)), "The signs alternate, so the differences are not all equal.")]),
        "An arithmetic sequence has the same difference between consecutive terms.", `$${num(a + d)} - ${paren(a)} = ${d}$, $\\; ${num(a + 2 * d)} - ${paren(a + d)} = ${d}$ and $${num(a + 3 * d)} - ${paren(a + 2 * d)} = ${d}$`)] };
  });
  add("t1-vary-arithmetic-formula", 1, "1.2", "nth-term find-u1-d", "read-the-general-term", "equation", "First term and difference from the general term", ({ rng }) => {
    const c = rng.int(2, 40), d = rng.pick([-9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9]), up = d > 0 && rng.bool();
    return { params: { c, d }, stem: `The general term of an arithmetic sequence is $u_{n} = ${up ? `${coef(d, "n")} + ${c}` : `${c} ${signed(d)}n`}$.`, parts: [
      P("Find the first term.", 1, ans.int(c + d, mis(c + d, [c, "That is the value when $n = 0$. The first term has $n = 1$."])), `Substitute $n = 1$: $u_{1} = ${c} ${signed(d)} = ${num(c + d)}$.`),
      P("Write down the common difference.", 1, ans.int(d, mis(d, [c, "The common difference is the number multiplied by $n$."], [-d, "Check the sign. Do the terms go up or down?"])), `Each time $n$ goes up by one, $u_{n}$ changes by $${d}$, so the common difference is $${d}$.`)] };
  });
  add("t1-vary-arithmetic-middle", 1, "1.2", "nth-term find-u1-d", "missing-middle-term", "equation", "Find a missing middle term", ({ rng }) => {
    const a = rng.int(-15, 40), d = rng.nonzero(-9, 12), two = rng.bool(), n = two ? 3 : 2, b = a + n * d;
    const tx = two ? `${num(a)},\\; p,\\; q,\\; ${num(b)}` : `${num(a)},\\; p,\\; ${num(b)}`;
    return { params: { a, b, n }, stem: `The numbers $${tx}$ are consecutive terms of an arithmetic sequence.`, parts: [
      P("Find the common difference.", 1, ans.int(d, mis(d, [b - a, `There are $${n}$ equal steps between $${num(a)}$ and $${num(b)}$.`], [-d, "Subtract the first number from the last number, in that order."])), `There are $${n}$ equal steps: $${num(b)} - ${paren(a)} = ${n}d$.`, `$d = \\dfrac{${num(b - a)}}{${n}} = ${d}$`),
      P("Find the value of $p$.", 1, ans.int(a + d), `$p = ${num(a)} ${signed(d)} = ${num(a + d)}$`)] };
  });
  add("t1-vary-arithmetic-count-terms", 2, "1.2", "find-n sum", "terms-from-last-term", "equation", "Count the terms, then add them", ({ rng }) => {
    const { a, d, n, l, s } = until(() => { const a = rng.int(-12, 25), d = rng.pick([3, 4, 5, 6, 7, 8, 9, -3, -4, -5, -6]), n = rng.int(15, 32), l = a + (n - 1) * d, s = (n * (a + l)) / 2; return s && a && { a, d, n, l, s }; });
    return { params: { a, d, l }, stem: `Consider the finite arithmetic sequence $${num(a)},\\; ${num(a + d)},\\; ${num(a + 2 * d)},\\; \\ldots,\\; ${num(l)}$.`, parts: [
      P("Find the number of terms in the sequence.", 2, ans.int(n, mis(n, [n - 1, "That is the number of steps between terms. There is one more term than steps."])), `The common difference is $${d}$, so $${num(l)} = ${num(a)} + (n - 1)${br(d)}$.`, `$n - 1 = \\dfrac{${num(l)} - ${paren(a)}}{${d}} = ${n - 1}$`, `$n = ${n}$`),
      P("Find the sum of all the terms.", 2, ans.int(s), `$S_{n} = \\dfrac{n}{2}\\left(u_{1} + u_{n}\\right) = \\dfrac{${n}}{2}\\left(${num(a)} + ${paren(l)}\\right)$`, `$S_{${n}} = ${num(s)}$`)] };
  });
  add("t1-vary-arithmetic-parameter", 2, "1.2", "find-u1-d", "parameter-in-the-terms", "equation", "Find a constant that makes three terms arithmetic", ({ rng }) => {
    const { c, k, d } = until(() => { const c = [0, 1, 2].map(() => [rng.int(1, 6), rng.int(-9, 12)]), k = rng.int(2, 9), t = c.map(([m, b]) => m * k + b), q = 2 * c[1][0] - c[0][0] - c[2][0], d = t[1] - t[0]; return q && Math.abs(q) < 6 && d && t[2] - t[1] === d && c.every((x) => x[1]) && { c, k, d }; });
    const T = c.map(([m, b]) => lin(m, b, "k")), q = 2 * c[1][0] - c[0][0] - c[2][0], r = c[0][1] + c[2][1] - 2 * c[1][1];
    return { params: { c }, stem: `The first three terms of an arithmetic sequence are $${T.join("$, $").replace(/, (?=[^,]*$)/, " and ")}$, in this order, where $k$ is a constant.`, parts: [
      P("Find the value of $k$.", 3, ans.int(k), "The two differences are equal, so twice the middle term is the sum of the other two terms.", `$2(${T[1]}) = (${T[0]}) + (${T[2]})$`, `$${lin(2 * c[1][0], 2 * c[1][1], "k")} = ${lin(c[0][0] + c[2][0], c[0][1] + c[2][1], "k")}$`, `$${coef(q, "k")} = ${r}$, so $k = ${k}$.`),
      P("Hence find the common difference.", 1, ans.int(d), `The first two terms are $${num(c[0][0] * k + c[0][1])}$ and $${num(c[1][0] * k + c[1][1])}$.`, `The common difference is $${num(c[1][0] * k + c[1][1])} - ${paren(c[0][0] * k + c[0][1])} = ${num(d)}$.`)] };
  });

  // ======== 1.3 Geometric sequences ========
  add("t1-vary-geometric-percent", 1, "1.3", "find-r-u1 model", "ratio-and-percentage", "words", "Link a percentage change to the common ratio", ({ rng }) => {
    const p = rng.pick([2, 3, 4, 5, 6, 8, 12, 15, 18, 25, 30, 35]), q = until(() => { const x = rng.pick([2, 3, 4, 5, 6, 7, 8, 9, 12, 14, 16, 20, 40]); return x !== p && x; }), down = rng.bool(), s = down ? -1 : 1, r = tidy(1 + (s * p) / 100), r2 = tidy(1 - (s * q) / 100);
    const c = rng.pick(["The number of fish in a lake", "The number of visitors to a website", "The mass of ice on a mountain", "The population of a village"]);
    return { params: { p, r2, down }, stem: `${c} ${down ? "decreases" : "increases"} by $${p}\\%$ each year. The yearly values form a geometric sequence.`, parts: [
      P("Write down the common ratio of this sequence, as a decimal.", 1, ans.dec(r, mis(r, [p / 100, `That gives only the ${down ? "part lost" : "part added"}. The ratio must give the whole new value.`], [tidy(1 - (s * p) / 100), "Does the value go up or down each year?"])), `$r = 1 ${down ? "-" : "+"} ${num(p / 100)} = ${num(r)}$`),
      P(`A different geometric sequence has common ratio $${num(r2)}$ and positive terms. By what percentage does each term ${down ? "increase" : "decrease"} to give the next term?`, 1, ans.int(q), `$${num(r2)} = 1 ${down ? "+" : "-"} ${num(q / 100)}$, so each term ${down ? "increases" : "decreases"} by $${q}\\%$.`)] };
  });
  add("t1-vary-geometric-evaluate", 1, "1.3", "nth-term", "term-from-general-term", "equation", "Use the general term of a geometric sequence", ({ rng }) => {
    const { a, r, m } = until(() => { const a = rng.int(2, 9), r = rng.pick([2, 3, 4, 5, -2, -3]), m = rng.int(3, 5); return Math.abs(a * r ** (m - 1)) <= 800 && a !== Math.abs(r) && { a, r, m }; }), v = a * r ** (m - 1);
    return { params: { a, r, m }, stem: `The general term of a geometric sequence is $u_{n} = ${a} \\times ${paren(r)}^{n - 1}$.`, parts: [
      P(`Find $u_{${m}}$.`, 2, ans.int(v, mis(v, [(a * r) ** (m - 1), "Work out the power first, then multiply. The power belongs only to the ratio."], [a * r ** m, `The power is $n - 1$, which is $${m - 1}$ here.`], [a * r * (m - 1), "The power means repeated multiplication, not multiplying by the power."])),
        `$u_{${m}} = ${a} \\times ${paren(r)}^{${m - 1}}$`, `$= ${a} \\times ${paren(r ** (m - 1))} = ${num(v)}$`)] };
  });
  add("t1-vary-geometric-rule", 1, "1.3", "nth-term", "choose-general-term", "equation", "Choose the general term", ({ rng }) => {
    const { a, r } = until(() => { const a = rng.int(2, 9), r = rng.int(2, 6); return a * r * r <= 250 && a !== r && { a, r }; }), t = [a, a * r, a * r * r];
    return { params: { t }, stem: `The first three terms of a geometric sequence are $${t.join(",\\; ")}$.`, parts: [
      P("Which expression gives the general term $u_{n}$?", 1, ans.choice(rng, O(M(`${a} \\times ${r}^{n - 1}`), [a, r, 1]), [O(M(`${a} \\times ${r}^{n}`), [a, r, 0], `Test $n = 1$: this gives $${a * r}$, not the first term.`), O(M(`${r} \\times ${a}^{n - 1}`), [r, a, 1], "The first term and the common ratio have changed places."), O(M(`${a * r}^{n - 1}`), [1, a * r, 1], "Test $n = 1$: this gives $1$, not the first term.")]),
        `The first term is $${a}$ and the common ratio is $\\dfrac{${a * r}}{${a}} = ${r}$.`, `$u_{n} = u_{1}r^{n - 1} = ${a} \\times ${r}^{n - 1}$`)] };
  });
  add("t1-vary-geometric-middle", 1, "1.3", "find-r-u1", "missing-middle-term", "equation", "Find a missing middle term", ({ rng }) => {
    const { a, p, q } = until(() => { const [p, q] = rng.pick([[2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [3, 2], [5, 2], [4, 3], [1, 2], [1, 3], [2, 3], [2, 5], [1, 4]]), a = q * q * rng.int(1, 9); return (a * p * p) / (q * q) <= 300 && a < 200 && a > 1 && { a, p, q }; }), x = (a * p) / q, b = (x * p) / q;
    return { params: { a, b }, stem: `The numbers $${a},\\; x,\\; ${b}$ are consecutive terms of a geometric sequence. All the terms are positive.`, parts: [
      P("Find the value of $x$.", 2, ans.int(x, mis(x, [(a + b) / 2, "That is halfway between the two numbers, which makes an arithmetic sequence."], [a * b, "That is $x^{2}$. Take the square root."])), `The ratios are equal: $\\dfrac{x}{${a}} = \\dfrac{${b}}{x}$.`, `$x^{2} = ${a} \\times ${b} = ${num(a * b)}$`, `$x = ${x}$, since the terms are positive.`)] };
  });
  add("t1-vary-geometric-parameter", 3, "1.3", "find-r-u1 nth-term", "parameter-in-the-terms", "equation", "Three terms written with one constant", ({ rng }) => {
    const { p, q } = until(() => { const p = rng.int(2, 12), q = rng.int(3, 20); return q > p && (p * q) % (q - p) === 0 && q / p <= 4 && q !== 2 * p && { p, q }; }), k = (p * q) / (q - p), up = rng.bool(), t = up ? [k - p, k, k + q] : [k + q, k, k - p], T = up ? [`k - ${p}`, "k", `k + ${q}`] : [`k + ${q}`, "k", `k - ${p}`], [n, d] = up ? [q, p] : [p, q];
    return { params: { p: up ? -p : q, q: up ? q : -p }, stem: `The first three terms of a geometric sequence are $${T[0]}$, $k$ and $${T[2]}$, where $k > ${p}$.`, parts: [
      P("Find the value of $k$.", 3, ans.int(k), `The ratios are equal: $\\dfrac{k}{${T[0]}} = \\dfrac{${T[2]}}{k}$.`, `$k^{2} = (k - ${p})(k + ${q})$`, `$k^{2} = k^{2} ${signed(q - p) === "+ 1" ? "+ " : signed(q - p)}k - ${p * q}$`.replace("+ 1k", "+ k"), `$${coef(q - p, "k")} = ${p * q}$, so $k = ${k}$.`),
      P("Find the common ratio.", 2, ans.frac(n, d), `The first two terms are $${num(t[0])}$ and $${k}$.`, `$r = \\dfrac{${k}}{${num(t[0])}} = ${frac(k, t[0])}$`),
      P("Find the fourth term.", 2, ans.frac(t[2] * n, d), `$u_{4} = u_{3} \\times r = ${num(t[2])} \\times ${frac(n, d)}$`, `$u_{4} = ${frac(t[2] * n, d)}$`)] };
  });

  // ======== 1.4 Financial applications ========
  const KS = [[2, "half-yearly"], [4, "quarterly"], [12, "monthly"]];
  add("t1-vary-interest-periods", 1, "1.4", "future-value", "periods-and-rate", "words", "Interest periods and the rate for each period", ({ rng }) => {
    const [k, w] = rng.pick(KS), y = rng.int(2, 12), per = rng.pick(k === 12 ? [0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5] : k === 4 ? [0.6, 0.7, 0.8, 0.9, 1.1, 1.2, 1.3] : [1.1, 1.2, 1.3, 1.4, 1.6, 1.7, 1.8, 2.1, 2.3]), R = tidy(per * k);
    return { params: { k, y, R }, stem: `Money is invested for $${y}$ years. The nominal annual interest rate is $${num(R)}\\%$, compounded ${w}.`, parts: [
      P("How many times is interest added in total?", 1, ans.int(k * y, mis(k * y, [y, "Interest is added more than once each year."], [k, "That is the number of times in one year."])), `Interest is added $${k}$ times a year, so $${k} \\times ${y} = ${k * y}$ times.`),
      P("Find the interest rate, as a percentage, that is used each time interest is added.", 1, ans.dec(per, mis(per, [tidy(per / 100), "That is the rate as a decimal. The question asks for a percentage."], [R, "That is the rate for a whole year. Share it between the periods."])), `$\\dfrac{${num(R)}\\%}{${k}} = ${num(per)}\\%$`)] };
  });
  add("t1-vary-interest-expression", 1, "1.4", "future-value", "choose-expression", "equation", "Choose the calculation for compound interest", ({ rng }) => {
    const [k, w] = rng.pick(KS), y = until(() => { const v = rng.int(3, 9); return v !== k && v; }), R = rng.pick([1.5, 1.8, 2.4, 2.7, 3, 3.2, 3.6, 4.2, 4.5]), C = rng.int(2, 30) * 500;
    const f = (c, n) => `${num(C)}\\left(1 + \\dfrac{${num(R)}}{${c === 1 ? 100 : `100 \\times ${c}`}}\\right)^{${n}}`, o = (c, n, why) => O(M(f(c, n)), [c, n], why);
    return { params: { k, y, R, C }, stem: `Someone invests $${num(C)}$ euros at a nominal annual interest rate of $${num(R)}\\%$, compounded ${w}.`, parts: [
      P(`Which calculation gives the value of the investment, in euros, after $${y}$ years?`, 1, ans.choice(rng, o(k, k * y), [o(k, y, `Interest is added $${k}$ times a year, so there are more than $${y}$ periods.`), o(1, k * y, "This adds the full annual rate every time."), o(1, y, "This is for interest compounded once a year.")]),
        `Each period uses the annual rate divided by $${k}$, and there are $${k} \\times ${y} = ${k * y}$ periods.`, `The value is $${f(k, k * y)}$ euros.`)] };
  });
  add("t1-vary-two-changes", 1, "1.4", "depreciation", "overall-percentage-change", "words", "Combine two percentage changes", ({ rng }) => {
    const { u, d, first, m, c } = until(() => { const u = rng.pick([5, 10, 15, 20, 25, 30, 40, 50]), d = rng.pick([5, 10, 15, 20, 25, 30, 40]), first = rng.bool(), m = tidy((1 + u / 100) * (1 - d / 100)), c = tidy((m - 1) * 100); return c && { u, d, first, m, c }; });
    const thing = rng.pick(["a painting", "a house", "a share in a company", "an old coin"]), w = first ? [`rises by $${u}\\%$`, `falls by $${d}\\%$`] : [`falls by $${d}\\%$`, `rises by $${u}\\%$`], a = 1 + u / 100, b = 1 - d / 100;
    return { params: { u, d }, stem: `In one year the value of ${thing} ${w[0]}. In the next year its value ${w[1]}.`, parts: [
      P("The original value is multiplied by one number to give the final value. Find this number.", 1, ans.dec(m, mis(m, [tidy(1 + (u - d) / 100), "The second percentage is taken from the new value, so multiply the two multipliers."])), `$${num(first ? a : b)} \\times ${num(first ? b : a)} = ${num(m)}$`),
      P(`Find the overall percentage ${c > 0 ? "increase" : "decrease"} in the value.`, 1, ans.dec(Math.abs(c)), c > 0 ? `$${num(m)} - 1 = ${num(tidy(c / 100))}$, which is $${num(c)}\\%$.` : `$1 - ${num(m)} = ${num(tidy(-c / 100))}$, which is $${num(-c)}\\%$.`)] };
  });
  add("t1-vary-offer-compare", 2, "1.4", "future-value compare-options", "better-account", "words", "Compare two savings accounts", ({ rng }) => {
    const { C, y, r, s, k, w, A, B } = until(() => { const [k, w] = rng.pick([KS[1], KS[2]]), C = rng.int(2, 24) * 500, y = rng.int(3, 8), r = rng.int(20, 58) / 10, s = tidy(r - rng.pick([0.05, 0.1])), A = C * (1 + r / 100) ** y, B = C * (1 + s / 100 / k) ** (k * y); return Math.abs(A - B) > 1 && { C, y, r, s, k, w, A, B }; });
    const win = A > B ? "A" : "B", lose = A > B ? "B" : "A";
    return { params: { C, y, r, s, k }, stem: `A bank offers two accounts for an investment of $${num(C)}$ euros. Account A pays $${num(r)}\\%$ interest per year, compounded yearly. Account B pays a nominal annual rate of $${num(s)}\\%$, compounded ${w}.`, parts: [
      P(`Find the value of Account A, in euros, after $${y}$ years. Give your answer to two decimal places.`, 2, ans.dp(A, 2), `$${num(C)}\\left(1 + \\dfrac{${num(r)}}{100}\\right)^{${y}} = ${dp(A, 2)}$`),
      P(`Which account has the greater value after $${y}$ years?`, 2, ans.choice(rng, O(`Account ${win}`, win), [O(`Account ${lose}`, lose, win === "A" ? "More frequent interest does not make up for the lower rate here." : "The higher annual rate does not make up for adding interest only once a year here."), O("The two values are the same", "same", "Work out both values to the nearest cent.")]),
        `Account B: $${num(C)}\\left(1 + \\dfrac{${num(s)}}{100 \\times ${k}}\\right)^{${k * y}} = ${dp(B, 2)}$`, `$${dp(Math.max(A, B), 2)} > ${dp(Math.min(A, B), 2)}$, so Account ${win} has the greater value.`)] };
  }, true);
  add("t1-vary-present-value", 2, "1.4", "find-rate-or-pv", "amount-to-invest-now", "words", "How much to invest now for a future target", ({ rng }) => {
    const [k, w] = rng.pick(KS), F = rng.int(6, 60) * 500, y = rng.int(3, 10), R = rng.int(18, 52) / 10, v = Number((F / (1 + R / 100 / k) ** (k * y)).toFixed(2));
    const goal = rng.pick(["a used car", "a long trip", "a university course", "new solar panels", "a small boat"]);
    return { params: { k, F, y, R }, stem: `A family wants to have $${num(F)}$ euros in $${y}$ years to pay for ${goal}. They make one investment now at a nominal annual interest rate of $${num(R)}\\%$, compounded ${w}.`, parts: [
      P("Find the amount, in euros, that they must invest now. Give your answer to two decimal places.", 3, ans.dp(v, 2, mis(v, [Number((F * (1 + R / 100 / k) ** (k * y)).toFixed(2)), "You have made the target grow. The target is the final value, so work backwards."], [Number((F / (1 + R / 100) ** y).toFixed(2)), `This is for interest compounded once a year. Here it is compounded ${w}.`])),
        `Let the amount be $C$. Then $C\\left(1 + \\dfrac{${num(R)}}{100 \\times ${k}}\\right)^{${k * y}} = ${num(F)}$.`, `$C = ${num(F)} \\div \\left(1 + \\dfrac{${num(R)}}{100 \\times ${k}}\\right)^{${k * y}}$`, `$C = ${dp(v, 2)}$`),
      P("Hence find the interest, in euros, that the investment earns. Give your answer to two decimal places.", 1, ans.dp(F - v, 2), `$${num(F)} - ${dp(v, 2)} = ${dp(F - v, 2)}$`)] };
  }, true);
  add("t1-vary-growth-rate", 2, "1.4", "find-rate-or-pv", "average-annual-rate", "words", "Find the annual rate from two values", ({ rng }) => {
    const { A, F, y, r, t } = until(() => { const A = rng.int(8, 90) * 500, y = rng.int(4, 12), F = Math.round((A * (1 + rng.int(15, 85) / 1000) ** y) / 10) * 10, r = 100 * ((F / A) ** (1 / y) - 1), t = 100 * (F / A - 1); return !edge(r) && !edge(t) && { A, F, y, r, t }; });
    const thing = rng.pick(["A piece of land", "A collection of stamps", "An investment", "A painting"]);
    return { params: { A, F, y }, stem: `${thing} was worth $${num(A)}$ euros. After $${y}$ years it is worth $${num(F)}$ euros.`, parts: [
      P(`Find the percentage increase in value over the whole $${y}$ years.`, 1, ans.sf(t), `$\\dfrac{${num(F)} - ${num(A)}}{${num(A)}} \\times 100 = ${sf(t)}$ (to three significant figures)`),
      P("The value grew by the same percentage every year, compounded yearly. Find this annual rate, as a percentage.", 3, ans.sf(r, 3, mis(r, [t / y, "The increases are compounded, so the total cannot be shared equally between the years."])), `$${num(A)}\\left(1 + \\dfrac{r}{100}\\right)^{${y}} = ${num(F)}$`, `$1 + \\dfrac{r}{100} = \\left(\\dfrac{${num(F)}}{${num(A)}}\\right)^{\\frac{1}{${y}}} = ${(1 + r / 100).toFixed(5)}$`, `$r = ${sf(r)}$ (to three significant figures)`)] };
  }, true);

  // ======== 1.5 Exponents and logarithms ========
  add("t1-vary-index-true", 1, "1.5", "integer-exponent-laws zero-negative", "true-statement", "equation", "Which index statement is always true?", ({ rng }) => {
    const { m, n } = until(() => { const m = rng.int(2, 7), n = rng.int(2, 5); return m !== n && m * n !== m + n && { m, n }; }), c = rng.int(2, 5);
    const right = { mul: O(M(`a^{${m}} \\times a^{${n}} = a^{${m + n}}`), [`a**${m}*a**${n}`, `a**${m + n}`]), pow: O(M(`\\left(a^{${m}}\\right)^{${n}} = a^{${m * n}}`), [`(a**${m})**${n}`, `a**${m * n}`]), neg: O(M(`a^{-${m}} = \\dfrac{1}{a^{${m}}}`), [`a**(-${m})`, `1/a**${m}`]), bra: O(M(`(${c}a)^{${n}} = ${c ** n}a^{${n}}`), [`(${c}*a)**${n}`, `${c ** n}*a**${n}`]), div: O(M(`\\dfrac{a^{${m * n}}}{a^{${n}}} = a^{${m * n - n}}`), [`a**${m * n}/a**${n}`, `a**${m * n - n}`]) };
    const wrong = { mul: O(M(`a^{${m}} \\times a^{${n}} = a^{${m * n}}`), [`a**${m}*a**${n}`, `a**${m * n}`], "To multiply powers of the same base, add the exponents."), pow: O(M(`\\left(a^{${m}}\\right)^{${n}} = a^{${m + n}}`), [`(a**${m})**${n}`, `a**${m + n}`], "For a power of a power, multiply the exponents."), neg: O(M(`a^{-${m}} = -a^{${m}}`), [`a**(-${m})`, `-(a**${m})`], "A negative exponent means a reciprocal, not a negative number."), bra: O(M(`(${c}a)^{${n}} = ${c}a^{${n}}`), [`(${c}*a)**${n}`, `${c}*a**${n}`], `The power applies to the $${c}$ as well.`), div: O(M(`\\dfrac{a^{${m * n}}}{a^{${n}}} = a^{${m}}`), [`a**${m * n}/a**${n}`, `a**${m}`], "To divide powers of the same base, subtract the exponents.") };
    const say = { mul: `Multiplying powers of the same base adds the exponents: $${m} + ${n} = ${m + n}$.`, pow: `A power of a power multiplies the exponents: $${m} \\times ${n} = ${m * n}$.`, neg: "A negative exponent means one divided by the positive power.", bra: `The power applies to both factors: $${c}^{${n}} = ${c ** n}$.`, div: `Dividing powers of the same base subtracts the exponents: $${m * n} - ${n} = ${m * n - n}$.` };
    const [r, ...rest] = rng.shuffle(Object.keys(right));
    return { params: { m, n, c }, stem: "Let $a$ be a real number with $a \\ne 0$.", parts: [P("Which statement is true for every value of $a$?", 1, ans.choice(rng, right[r], rest.slice(0, 3).map((x) => wrong[x])), say[r])] };
  });
  add("t1-vary-log-between", 1, "1.5", "exp-log-form", "integers-either-side", "equation", "Trap a logarithm between two integers", ({ rng }) => {
    const b = rng.pick([2, 3, 5, 10, 10]), n = b === 10 ? rng.pick([-4, -3, -2, 2, 3, 4, 5]) : b === 2 ? rng.int(3, 6) : b === 3 ? rng.int(2, 4) : rng.int(2, 3);
    const N = b === 10 ? tidy(rng.int(12, 98) * 10 ** (n - 1)) : rng.int(b ** n + 1, b ** (n + 1) - 1), pw = (k) => `${b}^{${k}} = ${num(tidy(b ** k))}`;
    return { params: { b, N }, stem: `The number $\\log_{${b}} ${num(N)}$ satisfies $n < \\log_{${b}} ${num(N)} < n + 1$, where $n$ is an integer.`, parts: [
      P("Find the value of $n$ without evaluating the logarithm.", 2, ans.int(n, mis(n, [n + 1, "That is the integer above the logarithm."])), `$${pw(n)}$ and $${pw(n + 1)}$`, `$${num(N)}$ lies between these two powers of $${b}$, so its logarithm lies between $${n}$ and $${n + 1}$.`, `$n = ${n}$`)] };
  });
  add("t1-vary-log-argument", 1, "1.5", "exp-log-form", "number-from-its-logarithm", "equation", "Find a number from its logarithm", ({ rng }) => {
    const [b, n] = rng.pick([[2, 5], [2, 6], [2, 7], [3, 3], [3, 4], [4, 3], [5, 3], [6, 2], [7, 2], [9, 2], [10, 4], [12, 2]]), [c, m] = until(() => { const p = rng.pick([[2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [4, 2], [5, 2], [6, 2], [7, 1], [8, 1], [9, 1], [10, 3]]); return p[0] !== b && p; });
    return { params: { b, n, c, m }, stem: `Let $\\log_{${b}} x = ${n}$ and $\\log_{${c}} y = -${m}$.`, parts: [
      P("Find the value of $x$.", 1, ans.int(b ** n, mis(b ** n, [b * n, "The logarithm is a power, so do not multiply."], [n ** b, "The base of the logarithm is the base of the power."])), `$x = ${b}^{${n}} = ${num(b ** n)}$`),
      P("Find the value of $y$, giving your answer as a fraction.", 1, ans.frac(1, c ** m, mis(1 / c ** m, [-(c ** m), "A negative power gives a reciprocal, not a negative number."])), `$y = ${c}^{-${m}} = ${frac(1, c ** m)}$`)] };
  });
  add("t1-vary-power-from-power", 2, "1.5", "integer-exponent-laws zero-negative", "related-powers", "equation", "Use one power to find others", ({ rng }) => {
    const b = rng.pick([2, 3, 5, 10]), c = until(() => { const x = rng.pick([5, 6, 7, 11, 12, 13]); return gcd(x, b) === 1 && x; }), m = rng.int(2, b === 2 ? 5 : b === 3 ? 3 : 2), j = rng.int(2, b === 2 ? 5 : b === 3 ? 3 : 2);
    return { params: { b, c, m, j }, stem: `It is given that $${b}^{x} = ${c}$. You do not need to find $x$.`, parts: [
      P(`Find the value of $${b}^{x + ${m}}$.`, 1, ans.int(c * b ** m, mis(c * b ** m, [c + b ** m, "Adding exponents means multiplying the powers."], [c + m, `Adding $${m}$ to the exponent multiplies the value by $${b}^{${m}}$.`])), `$${b}^{x + ${m}} = ${b}^{x} \\times ${b}^{${m}} = ${c} \\times ${b ** m} = ${num(c * b ** m)}$`),
      P(`Find the value of $${b * b}^{x}$.`, 1, ans.int(c * c, mis(c * c, [2 * c, `$${b * b}^{x} = \\left(${b}^{x}\\right)^{2}$, so square the value.`])), `$${b * b}^{x} = \\left(${b}^{2}\\right)^{x} = \\left(${b}^{x}\\right)^{2} = ${c}^{2} = ${c * c}$`),
      P(`Find the value of $${b}^{${j} - x}$.`, 2, ans.frac(b ** j, c), `$${b}^{${j} - x} = \\dfrac{${b}^{${j}}}{${b}^{x}}$`, `$= ${frac(b ** j, c)}$`)] };
  });
  add("t1-vary-log-unknown-base", 2, "1.5", "exp-log-form", "base-from-logarithm", "equation", "Find the base of a logarithm", ({ rng }) => {
    const { a, m, j, up } = until(() => { const a = rng.int(2, 12), m = rng.int(2, 6), j = rng.int(1, 5), up = rng.bool(); return a ** m <= 1300 && a ** j <= 1300 && j !== m && (j > 1 || !up) && { a, m, j, up }; }), W = up ? num(a ** j) : frac(1, a ** j);
    return { params: { V: a ** m, m, w: [up ? a ** j : 1, up ? 1 : a ** j] }, stem: `It is given that $\\log_{a} ${num(a ** m)} = ${m}$, where $a > 0$.`, parts: [
      P("Find the value of $a$.", 2, ans.int(a, mis(a, [a ** m / m, `The statement means $a^{${m}} = ${num(a ** m)}$, not $${m}a = ${num(a ** m)}$.`])), `In exponential form, $a^{${m}} = ${num(a ** m)}$.`, `$a = ${a}$, because $${a}^{${m}} = ${num(a ** m)}$ and $a$ is positive.`),
      P(up ? `Hence find the value of $\\log_{a} ${W}$.` : `Hence find the value of $\\log_{a}\\left(${W}\\right)$.`, 2, ans.int(up ? j : -j), up ? `Look for the power of $${a}$ that gives $${W}$.` : `Look for the power of $${a}$ that gives $${W}$. A reciprocal needs a negative power.`, `$${W} = ${a}^{${up ? j : -j}}$, so the logarithm is $${up ? j : -j}$.`)] };
  });
  add("t1-vary-prime-powers", 2, "1.5", "integer-exponent-laws", "powers-of-two-and-three", "equation", "Write a product as powers of two and three", ({ rng }) => {
    const F = { 6: [1, 1], 12: [2, 1], 18: [1, 2], 24: [3, 1], 54: [1, 3], 4: [2, 0], 8: [3, 0], 9: [0, 2], 27: [0, 3] };
    const X = rng.pick([6, 12, 18, 24, 54]), m = rng.int(2, 9), Y = rng.pick([4, 8, 9, 27]), n = rng.int(2, 7), up = rng.bool(), s = up ? 1 : -1, a = m * F[X][0] + s * n * F[Y][0], b = m * F[X][1] + s * n * F[Y][1];
    const pr = (x) => F[x].map((e, i) => (e ? (i ? "3" : "2") + (e > 1 ? `^{${e}}` : "") : "")).filter(Boolean).join(" \\times "), pw = (x, k) => F[x].map((e, i) => (e ? `${i ? 3 : 2}^{${e * k}}` : "")).filter(Boolean).join(" \\times ");
    const line = up ? `${pw(X, m)} \\times ${pw(Y, n)}` : `\\dfrac{${pw(X, m)}}{${pw(Y, n)}}`, j = (i, k) => (F[Y][i] ? `${m * F[X][i]} ${up ? "+" : "-"} ${n * F[Y][i]} = ${k}` : `${k}`);
    return { params: { X, m, Y, n: s * n }, stem: `The number $${up ? `${X}^{${m}} \\times ${Y}^{${n}}` : `\\dfrac{${X}^{${m}}}{${Y}^{${n}}}`}$ can be written in the form $2^{a} \\times 3^{b}$, where $a$ and $b$ are integers.`, parts: [
      P("Find the value of $a$.", 2, ans.int(a), `$${X} = ${pr(X)}$ and $${Y} = ${pr(Y)}$`, `The number is $${line}$.`, `Power of $2$: $a = ${j(0, a)}$.`),
      P("Find the value of $b$.", 2, ans.int(b), `Use the same product, $${line}$.`, `Power of $3$: $b = ${j(1, b)}$.`)] };
  });
  add("t1-vary-index-factor", 3, "1.5", "integer-exponent-laws zero-negative", "take-out-common-power", "equation", "Take out a common power to solve an equation", ({ rng }) => {
    const { b, m, s, t, j } = until(() => { const b = rng.pick([2, 3, 5]), m = rng.int(b === 2 ? 3 : 2, b === 2 ? 5 : b === 3 ? 3 : 2), s = rng.sign(), t = rng.int(2, b === 2 ? 5 : 3), j = rng.int(1, 3); return (b ** m + s) * b ** t < 1500 && { b, m, s, t, j }; }), k = b ** m + s, op = s > 0 ? "+" : "-";
    return { params: { b, m, s, V: k * b ** t, W: [k, b ** j] }, stem: `The expression $${b}^{x + ${m}} ${op} ${b}^{x}$ can be written in the form $k \\times ${b}^{x}$, where $k$ is an integer.`, parts: [
      P("Find the value of $k$.", 2, ans.int(k, mis(k, [b ** m, `Remember the second term: $${b}^{x} = 1 \\times ${b}^{x}$.`])), `$${b}^{x + ${m}} = ${b}^{${m}} \\times ${b}^{x} = ${b ** m} \\times ${b}^{x}$`, `$${b ** m} \\times ${b}^{x} ${op} ${b}^{x} = ${k} \\times ${b}^{x}$, so $k = ${k}$.`),
      P(`Hence solve the equation $${b}^{x + ${m}} ${op} ${b}^{x} = ${num(k * b ** t)}$.`, 2, ans.int(t), `$${k} \\times ${b}^{x} = ${num(k * b ** t)}$, so $${b}^{x} = ${b ** t}$.`, `$${b ** t} = ${b}^{${t}}$, so $x = ${t}$.`),
      P(`Solve the equation $${b}^{y + ${m}} ${op} ${b}^{y} = ${frac(k, b ** j)}$.`, 2, ans.int(-j), `$${k} \\times ${b}^{y} = ${frac(k, b ** j)}$, so $${b}^{y} = ${frac(1, b ** j)}$.`, `$${frac(1, b ** j)} = ${b}^{${-j}}$, so $y = ${-j}$.`)] };
  });
  add("t1-vary-log-counting", 3, "1.5", "exp-log-form log-context", "count-integers-and-digits", "equation", "Use a logarithm to count integers and digits", ({ rng }) => {
    const { b, p, q } = until(() => { const b = rng.pick([2, 3, 4, 5]), p = rng.int(1, 4), q = p + rng.int(1, 3); return b ** q <= 700 && b ** q - b ** p > 5 && { b, p, q }; }), w = rng.int(14, 58), f = rng.pick([0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 0.9]), L = tidy(w + f), n = b ** q - b ** p - 1, W = Math.floor(2 * L);
    return { params: { b, p, q, L }, stem: "This question uses logarithms to describe the size of a number.", parts: [
      P(`Find how many integers $n$ satisfy $${p} < \\log_{${b}} n < ${q}$.`, 3, ans.int(n, mis(n, [n + 1, "The two end numbers are not included."], [n + 2, "The two end numbers are not included."])), `In exponential form, $${b}^{${p}} < n < ${b}^{${q}}$, so $${b ** p} < n < ${b ** q}$.`.replace("^{1}", ""), `The integers are $${b ** p + 1}$ to $${b ** q - 1}$.`, `$${b ** q - 1} - ${b ** p + 1} + 1 = ${n}$`),
      P(`A positive integer $N$ satisfies $\\log_{10} N = ${num(L)}$, correct to one decimal place. Find the number of digits of $N$.`, 2, ans.int(w + 1, mis(w + 1, [w, "Check a small case: $\\log_{10} 100 = 2$, but $100$ has three digits."])), `$10^{${w}} < N < 10^{${w + 1}}$`, `$10^{${w}}$ is the smallest number with $${w + 1}$ digits, so $N$ has $${w + 1}$ digits.`),
      P("Find the number of digits of $N^{2}$.", 2, ans.int(W + 1, mis(W + 1, [2 * w + 2, "Double the logarithm, not the number of digits."])), `$\\log_{10} N^{2} = 2\\log_{10} N$, which is close to $${num(tidy(2 * L))}$.`, `$10^{${W}} < N^{2} < 10^{${W + 1}}$, so $N^{2}$ has $${W + 1}$ digits.`)] };
  });
})(typeof window !== "undefined" ? window : globalThis);
