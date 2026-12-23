/* More kinds of question for long sessions on one subtopic: statistics and probability, 4.1 to 4.6.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-b-1.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, frac, signed, lin, gcd, sf } = fmt;
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (value, text, why) => ({ value, text, why });
  const add = (level, calculator) => (id, unknown, representation, code, skills, title, build) =>
    E.registerAll({ home: "aa-sl", format: "value", calculator: () => calculator, niceOk: true }, [{ type: id, unknown, representation, levels: [level], syllabus: [code], skills: skills.map((s) => `SL${code}.${s}`), title, build }]);
  const L1 = add(1, false), L2 = add(2, false), L3 = add(3, false), L4 = add(4, true);
  const until = (make) => { for (let i = 0; i < 60000; i++) { const r = make(); if (r) return r; } throw new Error("no parameters found"); };
  // likely wrong answers with the reason, without any that happen to equal the right one
  const mis = (right, ...list) => ({ misconceptions: list.filter(([v]) => Math.abs(v - right) > 0.02 * Math.abs(right) + 1e-9).map(([value, text]) => ({ value, text })) });
  const sum = (a) => a.reduce((s, x) => s + x, 0);
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  // a fraction as counted, then reduced when it can be
  const red = (a, b) => (gcd(a, b) > 1 ? `\\dfrac{${a}}{${b}} = ${frac(a, b)}` : frac(a, b));
  // residuals that add to zero and are balanced about the middle, so the given line is the exact regression line
  const RES = [[1, -2, 0, 2, -1], [-1, 2, 0, -2, 1], [2, -1, -2, -1, 2], [-2, 1, 2, 1, -2], [1, 0, -2, 0, 1], [-1, 0, 2, 0, -1]];

  // ======== 4.1 ========
  const STUDIES = [
    { all: "students in the school", part: "students in the sample", stem: (N, n, k) => `A headteacher wants to know how the $${num(N)}$ students in a school travel to school. A random sample of $${n}$ students is asked, and $${k}$ of them say that they walk.`, some: "students in the sample who walk", wide: "students in every school in the country", asked: "walk to school" },
    { all: "members of the gym", part: "members in the sample", stem: (N, n, k) => `A gym has $${num(N)}$ members. The manager wants to know how often the members exercise. A random sample of $${n}$ members fills in a form, and $${k}$ of them say that they exercise every day.`, some: "members in the sample who exercise every day", wide: "people who live near the gym", asked: "exercise every day" },
    { all: "light bulbs made that day", part: "light bulbs that are tested", stem: (N, n, k) => `A factory makes $${num(N)}$ light bulbs in one day. To check the quality of the bulbs made that day, a random sample of $${n}$ bulbs is tested, and $${k}$ of them last for more than one year.`, some: "tested light bulbs that last more than one year", wide: "light bulbs that the factory has ever made", asked: "last for more than one year" },
    { all: "trees in the orchard", part: "trees that are measured", stem: (N, n, k) => `A farmer wants to know about the heights of the $${num(N)}$ trees in an orchard. A random sample of $${n}$ trees is measured, and $${k}$ of them are taller than three metres.`, some: "measured trees that are taller than three metres", wide: "trees on every farm in the area", asked: "are taller than three metres" },
    { all: "employees of the company", part: "employees who are interviewed", stem: (N, n, k) => `A company has $${num(N)}$ employees and wants to know how satisfied they are with their work. A random sample of $${n}$ employees is interviewed, and $${k}$ of them say that they are satisfied.`, some: "interviewed employees who are satisfied", wide: "people who want to work for the company", asked: "are satisfied with their work" }];
  const study = (rng) => until(() => { const N = rng.pick([300, 400, 500, 600, 800, 900, 1200, 1500]), p = rng.pick([4, 5, 6, 8, 10, 12, 15, 20]), n = (N * p) / 100, k = Math.round(n * rng.pick([0.25, 0.4, 0.6, 0.7])); return n <= 120 && Number.isInteger((k * N) / n) && { N, p, n, k }; });
  L1("t4-vary-population-or-sample", "name-population", "words", "4.1", ["population-sample"], "Tell the population from the sample", ({ rng }) => {
    const c = rng.pick(STUDIES), { N, p, n, k } = study(rng);
    return { params: { N, n, k }, stem: c.stem(N, n, k), parts: [
      P("What is the population in this study?", 1, ans.choice(rng, O(N, `All the ${c.all}`), [O(n, `The ${c.part}`, "That is the sample. The population is the whole group that the study is about."), O(k, `The ${c.some}`, "That is only one part of the sample."), O(-1, `All the ${c.wide}`, "The study is not about such a large group.")]),
        "The population is the whole group that the study is about.", `Here that is all the ${c.all}.`),
      P("What percentage of the population is in the sample?", 1, ans.int(p, mis(p, [(k * 100) / N, "The sample is everyone who was chosen, not only one part of them."])), `$\\dfrac{${n}}{${N}} \\times 100 = ${p}$, so $${p}\\%$ of the population is in the sample.`),
    ] };
  });
  L1("t4-vary-one-stratum", "one-group-share", "words", "4.1", ["stratified-numbers"], "Find one group's share of a stratified sample", ({ rng }) => {
    const [place, who, g] = rng.pick([["A college", "students", "study science"], ["A company", "employees", "work at night"], ["A library", "members", "are under eighteen"], ["A village", "adults", "are retired"], ["A sports club", "members", "play tennis"]]);
    const { N, G, n } = until(() => { const N = 100 * rng.int(3, 12), G = 10 * rng.int(6, N / 10 - 8), n = 10 * rng.int(3, 9), s = (G * n) / N; return Number.isInteger(s) && 2 * G !== N && { N, G, n }; }), s = (G * n) / N;
    return { params: { N, G, n }, stem: `${place} has $${N}$ ${who}, and $${G}$ of them ${g}. A stratified sample of $${n}$ ${who} is chosen, so that each group has the same proportion in the sample as in the population.`, parts: [
      P(`Find the number of ${who} in the sample who ${g}.`, 2, ans.int(s, mis(s, [n - s, "That is the number from the rest of the population."], [n / 2, "The groups do not have the same size, so do not split the sample equally."])), `The proportion of the population is $\\dfrac{${G}}{${N}} = ${frac(G, N)}$.`, `$${frac(G, N)} \\times ${n} = ${s}$`),
    ] };
  });
  L2("t4-vary-random-digits", "follow-random-numbers", "words", "4.1", ["sampling-technique", "population-sample"], "Use random numbers to choose a simple random sample", ({ rng }) => {
    const two = (x) => `$${x < 10 ? "0" : ""}${x}$`;
    const { N, list, chosen, skip } = until(() => {
      const N = rng.int(45, 80), list = [...Array(11)].map(() => rng.int(1, 99)), chosen = [], skip = [];
      list[rng.int(3, 5)] = list[rng.int(0, 2)];
      for (const x of list) { if (chosen.length === 5) break; if (x > N || chosen.includes(x)) skip.push(x); else chosen.push(x); }
      return chosen.length === 5 && skip.some((x) => x > N) && skip.some((x) => x <= N) && skip.length < 5 && list.indexOf(chosen[2]) > 2 && list[4] !== chosen[4] && { N, list, chosen, skip };
    });
    return { params: { N, list }, stem: `A club has $${N}$ members, numbered from $01$ to $${N}$. A simple random sample of five members is chosen with random two-digit numbers, read from left to right. A number is ignored if no member has it, or if that member has already been chosen. The random numbers are ${list.map(two).join(", ")}.`, parts: [
      P("Write down the number of the third member chosen.", 1, ans.int(chosen[2], mis(chosen[2], [list[2], "Check whether any earlier number must be ignored."])), `The first three members chosen are ${chosen.slice(0, 3).map(two).join(", ")}.`, `The third member chosen is number ${two(chosen[2])}.`),
      P("Find the number of the fifth member chosen.", 2, ans.int(chosen[4], mis(chosen[4], [list[4], "Check whether any earlier number must be ignored."])), `Before the sample is complete, these numbers are ignored: ${skip.map(two).join(", ")}. Each one is greater than $${N}$ or has already been chosen.`, `The sample is ${chosen.map(two).join(", ")}, so the fifth member is number ${two(chosen[4])}.`),
    ] };
  });
  L2("t4-vary-scale-up-sample", "estimate-population-count", "words", "4.1", ["population-sample", "bias-reliability"], "Use a sample to estimate a number in the population", ({ rng }) => {
    const c = rng.pick(STUDIES), { N, n, k } = study(rng), r = (k * N) / n, who = c.all.split(" ")[0] === "light" ? "light bulbs" : c.all.split(" ")[0];
    return { params: { N, n, k }, stem: c.stem(N, n, k), parts: [
      P(`Estimate how many of the $${num(N)}$ ${who} ${c.asked}.`, 2, ans.int(r, mis(r, [k, "That is the number in the sample. Scale it up to the population."])), `The proportion in the sample is $\\dfrac{${k}}{${n}} = ${frac(k, n)}$.`, `$${frac(k, n)} \\times ${num(N)} = ${num(r)}$`),
      P("The study is to be repeated. Which change is most likely to give a more reliable estimate?", 1, ans.choice(rng, O([2 * n, 1], `Choose a random sample of $${2 * n}$ ${who}.`), [O([n / 2 | 0, 1], `Choose a random sample of $${n / 2 | 0}$ ${who}.`, "A smaller sample is usually less reliable."), O([2 * n, 0], `Choose the $${2 * n}$ ${who} that are easiest to reach.`, "A larger sample does not help if the way of choosing it is biased."), O([n, 0], `Choose the first $${n}$ ${who} on a list in order of size or age.`, "The start of such a list does not represent the whole population.")]), "The new sample should still be random, so that it is not biased.", "A larger random sample is likely to give a more reliable estimate."),
    ] };
  });

  // ======== 4.2 ========
  const BARS = [
    { unit: "minutes", v: "time", stem: "The histogram shows the times, in minutes, that a group of students took to travel to school.", who: "students", w: [5, 10], lo: [0, 5, 10] },
    { unit: "grams", v: "mass", stem: "The histogram shows the masses, in grams, of a sample of apples.", who: "apples", w: [10, 20], lo: [80, 100, 120] },
    { unit: "centimetres", v: "height", stem: "The histogram shows the heights, in centimetres, of the plants in a greenhouse.", who: "plants", w: [5, 10], lo: [10, 20, 30] },
    { unit: "kilometres", v: "length", stem: "The histogram shows the lengths, in kilometres, of the journeys made by a taxi in one week.", who: "journeys", w: [2, 5], lo: [0] }];
  const histogram = (lo, w, f, xLabel) => {
    const top = Math.max(...f) + 1, t = w / 200, fs = [];
    f.forEach((h, i) => { const a = lo + i * w, b = a + w; fs.push({ fn: { type: "pwl", points: [[a, h], [b, h]] }, domain: [a, b] }); });
    for (let i = 0; i <= f.length; i++) { const x = lo + i * w, h = Math.max(f[i - 1] || 0, f[i] || 0); fs.push({ fn: { type: "pwl", points: [[x - t, 0], [x + t, h]] }, domain: [x - t, x + t] }); }
    return { x: [Math.max(0, lo - w), lo + (f.length + 1) * w], y: [0, top], xStep: w, yStep: 1, xLabel, yLabel: "frequency", functions: fs, regions: f.map((h, i) => ({ x: [lo + i * w, lo + (i + 1) * w], fn: { type: "poly", coeffs: [h] } })), alt: "A histogram with five bars of equal width" };
  };
  L1("t4-vary-histogram-read", "count-from-bars", "graph", "4.2", ["frequency-histogram"], "Read frequencies from a histogram", ({ rng }) => {
    const c = rng.pick(BARS), w = rng.pick(c.w), lo = rng.pick(c.lo), { f, i } = until(() => { const f = [rng.int(1, 5), rng.int(3, 9), rng.int(5, 10), rng.int(3, 9), rng.int(1, 5)], i = rng.int(1, 3); return f[i] !== f[i + 1] && { f, i }; });
    const cut = lo + i * w, total = sum(f), above = sum(f.slice(i));
    return { params: { lo, w, f, cut }, graph: histogram(lo, w, f, c.v), stem: c.stem, parts: [
      P(`Find the total number of ${c.who}.`, 1, ans.int(total, mis(total, [f.length, "That is the number of bars. The height of each bar is a frequency."])), "Add the heights of all the bars.", `$${f.join(" + ")} = ${total}$`),
      P(`Find the number of ${c.who} with a ${c.v} of at least $${cut}$ ${c.unit}.`, 1, ans.int(above, mis(above, [f[i], "That is one bar only. Include every bar to the right of it as well."], [total - above, "Those are the values below the given one."])), `Add the heights of the bars to the right of $${cut}$.`, `$${f.slice(i).join(" + ")} = ${above}$`),
    ] };
  });
  L1("t4-vary-cumulative-error", "correct-one-entry", "table", "4.2", ["cumfreq-build", "frequency-histogram"], "Find and correct a mistake in a cumulative frequency table", ({ rng }) => {
    const [v, unit, los, ws] = rng.pick([["Time, $t$", "minutes", [0, 10, 20], [5, 10]], ["Mass, $m$", "kilograms", [40, 50], [5, 10]], ["Height, $h$", "centimetres", [140, 150], [5, 10]], ["Age, $a$", "years", [0, 20], [10, 20]], ["Distance, $d$", "kilometres", [0], [2, 4, 5]]]), s = v[v.length - 2];
    const lo = rng.pick(los), w = rng.pick(ws), f = [...Array(5)].map(() => rng.int(4, 19)), i = rng.int(1, 3), cf = f.map((_, j) => sum(f.slice(0, j + 1))), e = rng.pick([-3, -2, -1, 1, 2, 3]), shown = cf.map((x, j) => (j === i ? x + e : x));
    return { params: { f, shown }, stem: "A student makes this cumulative frequency table. All the frequencies are correct, but exactly one of the cumulative frequencies is wrong.",
      table: { head: [`${v} (${unit})`, "Frequency", "Cumulative frequency"], rows: f.map((x, j) => [`$${num(lo + j * w)} \\le ${s} < ${num(lo + (j + 1) * w)}$`, `$${x}$`, `$${shown[j]}$`]) }, parts: [
        P("Find the correct value of the cumulative frequency that is wrong.", 2, ans.int(cf[i], mis(cf[i], [cf[i] + e, "That is the wrong value in the table. What should it be?"])), "Each cumulative frequency is the total of the frequencies up to that row.", `In the ${["first", "second", "third", "fourth"][i]} row this gives $${cf[i - 1]} + ${f[i]} = ${cf[i]}$, but the table shows $${shown[i]}$.`, `The correct value is $${cf[i]}$.`),
      ] };
  });
  L1("t4-vary-quarters-of-data", "count-between-quartiles", "table", "4.2", ["box-plot"], "Use the four quarters of a data set", ({ rng }) => {
    const [thing, base, st] = rng.pick([["the masses, in grams, of some eggs", [45, 50], [3, 4, 5]], ["the times, in seconds, for some runners to finish a race", [60, 70, 80], [4, 6, 9]], ["the ages, in years, of the people at a concert", [12, 15, 18], [5, 7, 9]], ["the test scores of a group of students", [20, 30, 35], [8, 10, 12]]]);
    const v = [rng.pick(base)]; for (let j = 0; j < 4; j++) v.push(v[j] + rng.pick(st) + rng.int(0, 3));
    const q = rng.pick([20, 25, 30, 40, 45, 50, 60]), n = 4 * q, [a, b] = rng.pick([[0, 1], [3, 4], [1, 3], [0, 3], [1, 4], [2, 3], [1, 2]]), k = b - a, nm = ["minimum", "lower quartile", "median", "upper quartile", "maximum"];
    return { params: { v, n, a, b }, stem: `The table summarises ${thing}. There are $${n}$ values in the data set, and none of them is equal to a quartile or to the median.`,
      table: { head: nm.map(cap), rows: [v.map((x) => `$${x}$`)] }, parts: [
        P(`Find the number of values $x$ in the data set with $${v[a]} \\le x \\le ${v[b]}$.`, 2, ans.int(k * q, mis(k * q, [n - k * q, "Those are the values outside this interval."], [n / 2, "Count how many quarters of the data the interval contains."])), "The quartiles and the median split the data into four groups, each with one quarter of the values.", `From the ${nm[a]} to the ${nm[b]} there ${["is one of these groups", "are two of these groups", "are three of these groups"][k - 1]}.`, `$${frac(k, 4)} \\times ${n} = ${k * q}$`),
      ] };
  });
  const med = (s) => { const n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  L4("t4-vary-compare-two-samples", "median-and-iqr-conclusion", "table", "4.2", ["compare-distributions", "box-plot"], "Compare two samples with medians and interquartile ranges", ({ rng }) => {
    const [stem, A, B, lo, unit, better] = rng.pick([["Two swimmers, Ava and Ben, each record their times, in seconds, for twelve races over the same distance.", "Ava", "Ben", 58, "seconds", "swims faster"], ["Two cyclists, Kim and Leo, each record their times, in minutes, for twelve rides on the same route.", "Kim", "Leo", 31, "minutes", "rides faster"], ["Two bus companies, North and South, each record the times, in minutes, for twelve journeys between the same two towns.", "North", "South", 42, "minutes", "takes less time"], ["Two workers, Ida and Tom, each record the times, in minutes, that they take to pack twelve identical boxes.", "Ida", "Tom", 15, "minutes", "packs faster"]]);
    const g = until(() => {
      const mk = (c, s) => [...Array(12)].map(() => c + rng.int(-s, s) + rng.int(0, 9) / 10).sort((p, q) => p - q).map((x) => Number(x.toFixed(1))), c = lo + rng.int(0, 6), w = rng.shuffle([4, 9]), a = mk(c, w[0]), b = mk(c + rng.pick([-3, 3]), w[1]);
      const S = (x) => ({ m: med(x), i: med(x.slice(6)) - med(x.slice(0, 6)) }), s = S(a), t = S(b); return Math.abs(s.m - t.m) > 1.5 && Math.max(s.i, t.i) > 1.5 * Math.min(s.i, t.i) && Math.min(s.i, t.i) > 1 && { a: rng.shuffle(a), b: rng.shuffle(b), as: a, bs: b, s, t };
    });
    const mA = g.s.m < g.t.m, iA = g.s.i < g.t.i, dd = (x) => num(Number(x.toFixed(2))), cell = (x) => x.map((v) => `$${v.toFixed(1)}$`);
    const o = (m, i) => O([m, i], `${m === i ? `${m ? A : B} usually ${better}, and is also more consistent.` : `${m ? A : B} usually ${better}, but ${i ? A : B} is more consistent.`}`, m === mA ? "The more consistent times are the ones with the smaller interquartile range." : "A smaller median means that the times are usually shorter.");
    const W = (s, x, n) => [`$Q_{1} = ${dd(med(x.slice(0, 6)))}$ and $Q_{3} = ${dd(med(x.slice(6)))}$ for ${n}.`, `$\\text{IQR} = ${dd(med(x.slice(6)))} - ${dd(med(x.slice(0, 6)))} = ${dd(s.i)}$`];
    return { params: { a: g.a, b: g.b }, stem, table: { head: ["Number", ...g.a.map((_, j) => `$${j + 1}$`)], rows: [[A, ...cell(g.a)], [B, ...cell(g.b)]] }, parts: [
      P(`Find the difference between the median times of ${A} and ${B}, in ${unit}. Give a positive answer.`, 2, ans.dec(Number(Math.abs(g.s.m - g.t.m).toFixed(2))), `Enter both lists in the GDC. The median for ${A} is $${dd(g.s.m)}$ and the median for ${B} is $${dd(g.t.m)}$.`, `The difference is $${dd(Math.abs(g.s.m - g.t.m))}$.`),
      P(`Find the interquartile range of the times for ${A}.`, 2, ans.dec(Number(g.s.i.toFixed(2))), ...W(g.s, g.as, A)),
      P(`Find the interquartile range of the times for ${B}.`, 1, ans.dec(Number(g.t.i.toFixed(2))), ...W(g.t, g.bs, B)),
      P("Which conclusion do the medians and the interquartile ranges support?", 1, ans.choice(rng, o(mA, iA), [o(!mA, iA), o(mA, !iA), o(!mA, !iA)]), `The median for ${mA ? A : B} is smaller, so ${mA ? A : B} usually ${better}.`, `The interquartile range for ${iA ? A : B} is smaller, so the times for ${iA ? A : B} are more consistent.`),
    ] };
  });

  // ======== 4.3 ========
  L1("t4-vary-missing-value", "value-from-mean", "words", "4.3", ["mean-totals"], "Find a missing value from the mean", ({ rng }) => {
    const c = rng.pick([["The numbers of goals scored by a team in its last", "games", 0, 7], ["The numbers of books read last year by", "friends", 2, 20], ["The numbers of messages sent today by", "students", 5, 40], ["The prices, in euros, of", "tickets", 8, 30], ["The ages, in years, of", "cousins", 3, 18]]);
    const { d, m, x, n } = until(() => { const n = rng.int(4, 6), d = [...Array(n - 1)].map(() => rng.int(c[2], c[3])), m = rng.int(c[2] + 1, c[3] - 1), x = n * m - sum(d); return x >= c[2] && x <= c[3] && x !== m && new Set(d).size > 2 && { d, m, x, n }; });
    return { params: { d, m }, stem: `${c[0]} $${n}$ ${c[1]} are ${d.map((v) => `$${v}$`).join(", ")} and $x$. The mean of these $${n}$ values is $${m}$.`, parts: [
      P(`Find the sum of the $${n}$ values.`, 1, ans.int(n * m), `The sum is the mean multiplied by the number of values: $${m} \\times ${n} = ${n * m}$`),
      P("Find the value of $x$.", 1, ans.int(x, mis(x, [m, "That is the mean. The missing value makes the total correct."])), `The known values add to $${sum(d)}$.`, `$x = ${n * m} - ${sum(d)} = ${x}$`),
    ] };
  });
  L1("t4-vary-spread-by-eye", "compare-standard-deviations", "words", "4.3", ["sd-variance", "compare-average-spread"], "Compare standard deviations without calculating them", ({ rng }) => {
    const big = rng.bool(), dev = [rng.pick([[-1, 0, 0, 0, 1], [-1, -1, 0, 1, 1]]), rng.pick([[-3, -2, 0, 2, 3], [-3, -1, 0, 1, 3]]), rng.pick([[-6, -4, 0, 4, 6], [-6, -5, 0, 5, 6]]), rng.pick([[-9, -8, 0, 8, 9], [-10, -7, 0, 7, 10]])];
    // the set with the extreme mean is never the answer, so that comparing means does not work
    const ms = rng.sample([11, 14, 18, 23, 27, 32, 36, 41, 45], 4).sort((a, b) => (big ? b - a : a - b)).map((x, j, a) => (j === (big ? 3 : 0) ? a[1] : j === 1 ? a[big ? 3 : 0] : x)), sets = dev.map((d, j) => d.map((x) => x + ms[j])), t = (s) => `$${s.join(",\\; ")}$`, i = big ? 3 : 0;
    const why = "Compare how far the values are from their own mean. How large the values are does not matter.";
    return { params: { big }, stem: "Four data sets each have five values.", parts: [
      P(`Without calculating, decide which data set has the ${big ? "greatest" : "smallest"} standard deviation.`, 1, ans.choice(rng, O(sets[i], t(sets[i])), sets.filter((_, j) => j !== i).map((s) => O(s, t(s), why))), "The standard deviation measures how far the values are from their mean.", `The values ${t(sets[i])} are the ${big ? "most spread out" : "closest together"}, so this set has the ${big ? "greatest" : "smallest"} standard deviation.`),
    ] };
  });
  L2("t4-vary-unknown-frequency", "frequency-from-mean", "table", "4.3", ["mean-totals", "mean-median-mode"], "Find an unknown frequency from the mean of a table", ({ rng }) => {
    const [who, v] = rng.pick([["students in a class", "number of siblings"], ["houses in a street", "number of cars"], ["players in a club", "number of matches played last week"], ["customers in a shop", "number of items bought"]]);
    const { xs, f, i, m, N } = until(() => { const s = rng.int(0, 1), xs = [0, 1, 2, 3, 4].map((x) => x + s), f = xs.map(() => rng.int(2, 11)), i = rng.pick([0, 1, 3, 4]), N = sum(f), m = sum(xs.map((x, j) => x * f[j])) / N; return Math.abs(m * 10 - Math.round(m * 10)) < 1e-9 && !Number.isInteger(m) && N % 2 && { xs, f, i, m: Math.round(m * 10) / 10, N }; });
    const F = N - f[i], S = sum(xs.map((x, j) => (j === i ? 0 : x * f[j]))), list = xs.flatMap((x, j) => Array(f[j]).fill(x)), md = med(list);
    return { params: { xs, f: f.map((x, j) => (j === i ? null : x)), m }, stem: `The table shows the ${v} for each of the ${who}. One frequency is unknown and is called $k$. The mean of the data is $${num(m)}$.`,
      table: { head: [cap(v), ...xs.map((x) => `$${x}$`)], rows: [["Frequency", ...f.map((x, j) => (j === i ? "$k$" : `$${x}$`))]] }, parts: [
        P("Find the value of $k$.", 3, ans.int(f[i]), `The total frequency is $${F} + k$, and the sum of the data is $${S}${xs[i] ? ` + ${xs[i] === 1 ? "" : xs[i]}k` : ""}$.`, `$${S}${xs[i] ? ` + ${xs[i] === 1 ? "" : xs[i]}k` : ""} = ${num(m)}(${F} + k)$`, `$${num(Math.abs(xs[i] - m))}k = ${num(Math.abs(Math.round((m * F - S) * 10) / 10))}$`, `$k = ${f[i]}$`),
        P("Find the median of the data.", 1, ans.int(md), `There are $${N}$ values, so the median is value number $${(N + 1) / 2}$ in order.`, `Add the frequencies from the left until this position is reached. The median is $${md}$.`),
      ] };
  });
  L3("t4-vary-two-unknown-values", "ends-from-range-and-mean", "words", "4.3", ["mean-totals", "quartiles-discrete", "constant-changes"], "Find two unknown values from the range and the mean", ({ rng }) => {
    const { d, R, m, a, b, c, k } = until(() => { const a = rng.int(2, 12), g = [rng.int(1, 4), rng.int(1, 4), rng.int(1, 5), rng.int(1, 5)], d = g.map((_, j) => a + sum(g.slice(0, j + 1))); const b = d[3] + rng.int(1, 7), m = (a + b + sum(d)) / 6; return Number.isInteger(m) && { a, b, d, m, R: b - a, k: rng.int(2, 5), c: rng.nonzero(-9, 9) }; });
    const S = 6 * m - sum(d);
    return { params: { d, R, m, k, c }, stem: `Six integers, written in ascending order, are $a$, ${d.map((x) => `$${x}$`).join(", ")} and $b$. The range of the six integers is $${R}$ and their mean is $${m}$.`, parts: [
      P("Find the value of $a + b$.", 2, ans.int(S), `The six integers add to $6 \\times ${m} = ${6 * m}$.`, `$a + b = ${6 * m} - ${sum(d)} = ${S}$`),
      P("Find the value of $a$.", 2, ans.int(a), `The range gives $b - a = ${R}$, so $b = a + ${R}$.`, `$2a + ${R} = ${S}$`, `$a = ${a}$`),
      P("Write down the value of $b$.", 1, ans.int(b), `$b = ${a} + ${R} = ${b}$`),
      P(`Each of the six integers is multiplied by $${k}$, and then $${Math.abs(c)}$ is ${c > 0 ? "added to" : "subtracted from"} each result. Find the range of the new values.`, 2, ans.int(k * R, mis(k * R, [k * R + c, "Adding the same constant to every value does not change the range."])), `Multiplying by $${k}$ multiplies the range by $${k}$. ${c > 0 ? "Adding" : "Subtracting"} a constant moves both ends by the same amount.`, `The new range is $${k} \\times ${R} = ${k * R}$.`),
    ] };
  });

  // ======== 4.4 ========
  const pearson = (p) => { const n = p.length, mx = sum(p.map((q) => q[0])) / n, my = sum(p.map((q) => q[1])) / n; let a = 0, b = 0, c = 0; for (const [x, y] of p) { a += (x - mx) * (y - my); b += (x - mx) ** 2; c += (y - my) ** 2; } return a / Math.sqrt(b * c); };
  L1("t4-vary-match-r", "choose-r", "graph", "4.4", ["pearson-r", "describe-correlation"], "Match a scatter diagram to a value of r", ({ rng }) => {
    const kind = rng.pick(["sp", "sn", "mp", "mn", "none"]), band = { sp: [0.95, 0.99], sn: [-0.99, -0.95], mp: [0.5, 0.65], mn: [-0.65, -0.5], none: [-0.08, 0.08] }[kind];
    const { pts, r } = until(() => {
      const s = { sp: 1.3, sn: -1.3, mp: 0.8, mn: -0.8, none: 0 }[kind], z = kind[0] === "s" ? 1 : 5, pts = [...Array(11)].map((_, i) => [i + 1, Math.round(10 + s * (i - 5)) + rng.int(-z, z)]);
      if (pts.some(([, y]) => y < 1 || y > 19)) return null; const r = pearson(pts); return r > band[0] && r < band[1] && { pts, r };
    });
    const v = Number(r.toFixed(2)), a = rng.int(94, 98) / 100, b = rng.int(50, 64) / 100;
    const all = { sp: a, sn: -a, mp: b, mn: -b, none: rng.pick([0.02, 0.04, -0.03]) }, order = { sp: ["sn", "mp", "none"], sn: ["sp", "mn", "none"], mp: ["mn", "sp", "none"], mn: ["mp", "sn", "none"], none: ["sp", "sn", "mp"] }[kind];
    const why = { sp: "The points would lie very close to a line that goes up.", sn: "The points would lie very close to a line that goes down.", mp: "The points would show an upward trend that is not strong.", mn: "The points would show a downward trend that is not strong.", none: "The points would show no upward or downward trend." };
    const w = { sp: "The points lie close to a straight line that goes up, so $r$ is close to $1$.", sn: "The points lie close to a straight line that goes down, so $r$ is close to $-1$.", mp: "The points tend to go up but are far from a straight line, so $r$ is positive but not close to $1$.", mn: "The points tend to go down but are far from a straight line, so $r$ is negative but not close to $-1$.", none: "The points do not tend to go up or down, so $r$ is close to $0$." }[kind];
    return { params: {}, graph: { x: [0, 12], y: [0, 20], xStep: 2, yStep: 2, points: pts.map(([x, y]) => ({ x, y })), functions: [], alt: "A scatter diagram with eleven points" }, stem: "The scatter diagram shows a set of paired data. Let $r$ be Pearson's product-moment correlation coefficient for the data.", parts: [
      P("Which of these is the value of $r$?", 1, ans.choice(rng, O(v, `$${num(v)}$`), order.map((k) => O(all[k], `$${num(all[k])}$`, why[k]))), w, `The value is $r = ${num(v)}$.`),
    ] };
  });
  const PAIRS = { 1: [["the number of hours of revision", "the test score"], ["the temperature", "the number of ice creams sold"], ["the height of a tree", "the age of the tree"], ["the area of a flat", "the monthly rent of the flat"], ["the length of a journey", "the fare paid"]],
    "-1": [["the age of a car", "the value of the car"], ["the temperature", "the number of hot drinks sold"], ["the distance of a house from the city centre", "the price of the house"], ["the number of absences of a student", "the final grade of the student"], ["the altitude of a place", "the air temperature there"]] };
  L1("t4-vary-describe-r", "describe-in-words", "words", "4.4", ["describe-correlation"], "Describe a correlation from the value of r", ({ rng }) => {
    const s = rng.sign(), strong = rng.bool(), r = (s * (strong ? rng.int(88, 98) : rng.int(18, 36))) / 100, [x, y] = rng.pick(PAIRS[s]);
    const o = (st, sg) => O([st, sg], `${st ? "Strong" : "Weak"} ${sg > 0 ? "positive" : "negative"} linear correlation`, st === strong ? "The sign of $r$ tells you the direction of the trend." : sg === s ? "The strength depends on how close $r$ is to $1$ or to $-1$." : "Check both the sign of $r$ and how close it is to $1$ or $-1$.");
    return { params: { r }, stem: `For a sample of paired data, $x$ is ${x} and $y$ is ${y}. Pearson's product-moment correlation coefficient is $r = ${num(r)}$.`, parts: [
      P("Which description is correct?", 1, ans.choice(rng, o(strong, s), [o(strong, -s), o(!strong, s), o(!strong, -s)]), `$r$ is ${s > 0 ? "positive, so $y$ tends to increase" : "negative, so $y$ tends to decrease"} as $x$ increases.`, `$r$ is ${strong ? `close to $${s}$, so the correlation is strong` : `closer to $0$ than to $${s}$, so the correlation is weak`}.`),
    ] };
  });
  L1("t4-vary-impossible-r", "reject-a-value", "words", "4.4", ["pearson-r"], "Decide which value of r cannot be right", ({ rng }) => {
    const bad = rng.sign() * rng.pick([1.02, 1.05, 1.08, 1.1, 1.2, 1.25, 1.4]), sb = Math.sign(bad), ok = [(-sb * rng.int(90, 99)) / 100, rng.pick([0, 0.03, -0.02, 0.01]), (rng.sign() * rng.int(30, 70)) / 100];
    const why = [ok[0] > 0 ? "This value is less than $1$, so it is allowed. It shows a strong positive correlation." : "A negative value is allowed. It shows that one variable decreases as the other increases.", "A value close to $0$ is allowed. It shows little or no linear correlation.", "This value lies between $-1$ and $1$, so it is allowed."];
    return { params: {}, stem: "Four students each calculate Pearson's product-moment correlation coefficient, $r$, for a different set of data. One of the four answers must be wrong.", parts: [
      P("Which answer must be wrong?", 1, ans.choice(rng, O(bad, `$r = ${num(bad)}$`), ok.map((v, i) => O(v, `$r = ${num(v)}$`, why[i]))), "The value of $r$ always satisfies $-1 \\le r \\le 1$.", `$${num(bad)}$ is ${bad > 0 ? "greater than $1$" : "less than $-1$"}, so it cannot be a value of $r$.`),
    ] };
  });
  L1("t4-vary-inside-the-data", "most-reliable-estimate", "words", "4.4", ["predict"], "Decide which estimate from a regression line is reliable", ({ rng }) => {
    const [x, y, unit, a0, a1, w] = rng.pick([["the temperature at noon", "the number of cold drinks sold that day", "^\\circ\\text{C}", 12, 18, 12], ["the age of a child", "the height of the child", "\\text{ years}", 4, 6, 7], ["the length of a journey", "the cost of the journey", "\\text{ km}", 8, 15, 20], ["the number of hours of training", "the time to run a race", "\\text{ hours}", 10, 20, 25], ["the mass of a parcel", "the cost of sending the parcel", "\\text{ kg}", 5, 9, 14]]);
    const lo = rng.int(a0, a1), hi = lo + w + rng.int(0, 5), inn = rng.int(lo + 2, hi - 2), o = (v, why) => O(v, `$x = ${v}${unit}$`, why);
    return { params: { lo, hi }, stem: `For a sample of data, $x$ is ${x} and $y$ is ${y}. The values of $x$ in the sample go from $${lo}${unit}$ to $${hi}${unit}$. The correlation is strong, and the regression line of $y$ on $x$ is used to estimate $y$ for four new values of $x$.`, parts: [
      P("For which value of $x$ is the estimate of $y$ most reliable?", 1, ans.choice(rng, o(inn), [o(Math.max(1, lo - rng.int(2, 3)), "This is smaller than every $x$-value in the sample."), o(hi + rng.int(2, 4), "This is larger than every $x$-value in the sample, even though it is close to the data."), o(2 * hi + rng.int(0, 5), "This is far outside the data.")]), `An estimate is reliable when the value of $x$ is inside the range of the data, here $${lo} \\le x \\le ${hi}$.`, `Only $x = ${inn}$ is in this range. The other values need extrapolation, and the pattern may not continue.`),
    ] };
  });
  L2("t4-vary-missing-data-value", "value-from-regression-line", "table", "4.4", ["mean-point", "regression-y-on-x"], "Use a regression line to find a missing data value", ({ rng }) => {
    const { a, b, xs, ys, i } = until(() => {
      const d = rng.int(1, 4), m = rng.int(2 * d + 1, 20), a = rng.pick([2, 3, 4, 5, -2, -3]), b = a > 0 ? rng.int(2, 25) : rng.int(-a * (m + 2 * d) + 3, -a * (m + 2 * d) + 20), e = rng.pick(RES), g = rng.int(1, 2), xs = [-2, -1, 0, 1, 2].map((k) => m + k * d), ys = xs.map((x, j) => a * x + b + g * e[j]), z = [0, 1, 2, 3, 4].filter((j) => e[j]);
      return Math.min(...ys) > 0 && { a, b, xs, ys, i: rng.pick(z) };
    });
    const mx = sum(xs) / 5, my = a * mx + b, rest = sum(ys) - ys[i];
    return { params: { a, b, xs, ys: ys.map((y, j) => (j === i ? null : y)) }, stem: `The table shows five pairs of values of $x$ and $y$. One value of $y$ is missing and is called $k$. The regression line of $y$ on $x$ for all five pairs is $y = ${lin(a, b)}$.`,
      table: { head: ["$x$", ...xs.map((x) => `$${x}$`)], rows: [["$y$", ...ys.map((y, j) => (j === i ? "$k$" : `$${y}$`))]] }, parts: [
        P("Find the mean of the $x$-values.", 1, ans.int(mx), `$\\dfrac{${xs.join(" + ")}}{5} = ${mx}$`),
        P("Find the mean of the $y$-values.", 1, ans.int(my), `The regression line passes through the mean point $\\left(\\bar{x},\\, \\bar{y}\\right)$.`, `$\\bar{y} = ${num(a)}(${mx}) ${signed(b)} = ${my}$`),
        P("Find the value of $k$.", 2, ans.int(ys[i], mis(ys[i], [a * xs[i] + b, "That is the $y$-value on the line. The data point does not have to lie on the line."])), `The five values of $y$ add to $5 \\times ${my} = ${5 * my}$.`, `The four known values add to $${rest}$, so $k = ${5 * my} - ${rest} = ${ys[i]}$.`),
      ] };
  });
  L2("t4-vary-line-by-eye", "line-through-mean-point", "graph", "4.4", ["mean-point", "predict"], "Draw a line of best fit through the mean point", ({ rng }) => {
    const { pts, mx, my, c, g, x0 } = until(() => {
      const xs = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 5).sort((p, q) => p - q), g = rng.pick([-1, 1, 1, 2, -0.5, 0.5]), c = rng.int(1, 14), pts = xs.map((x) => [x, Math.round(c + g * x) + rng.int(-1, 1)]), mx = sum(xs) / 5, my = sum(pts.map((p) => p[1])) / 5;
      if (!Number.isInteger(mx) || !Number.isInteger(my) || my !== c + g * mx || pts.some(([, y]) => y < 1 || y > 14) || Math.abs(pearson(pts)) < 0.85) return null;
      const ok = [2, 3, 4, 5, 6, 7, 8].filter((x) => !xs.includes(x) && x !== mx && x > xs[0] && x < xs[4] && Number.isInteger(g * x)); return ok.length && { pts, mx, my, c, g, x0: rng.pick(ok) };
    });
    return { params: { c, x0 }, graph: { x: [0, 10], y: [0, 15], xStep: 1, yStep: 1, xLabel: "x", yLabel: "y", functions: [], points: pts.map(([x, y]) => ({ x, y })), alt: "A scatter diagram with five points at whole-number coordinates" },
      stem: `The scatter diagram shows five pairs of data, all with integer coordinates. A student draws a line of best fit that passes through the mean point $\\mathrm{M}$ of the data and through $(0,\\, ${c})$.`, parts: [
        P("Find the $x$-coordinate of $\\mathrm{M}$.", 1, ans.int(mx), `The mean of the $x$-values is $\\dfrac{${pts.map((p) => p[0]).join(" + ")}}{5} = ${mx}$.`),
        P("Find the $y$-coordinate of $\\mathrm{M}$.", 1, ans.int(my), `The mean of the $y$-values is $\\dfrac{${pts.map((p) => p[1]).join(" + ")}}{5} = ${my}$.`),
        P(`Use the student's line to estimate the value of $y$ when $x = ${x0}$.`, 2, ans.int(c + g * x0), `The gradient of the line is $\\dfrac{${my} - ${c}}{${mx} - 0} = ${num(g)}$.`, `$y = ${lin(g, c)}$, so when $x = ${x0}$, $y = ${num(c + g * x0)}$.`),
      ] };
  });
  L2("t4-vary-shift-every-value", "r-and-line-after-shift", "words", "4.4", ["pearson-r", "regression-y-on-x", "interpret-ab"], "See how adding a constant changes r and the regression line", ({ rng }) => {
    const [ctx, more, less] = rng.pick([["In a class, $x$ is the number of hours that a student revises and $y$ is the test score of the student.", "The teacher then adds $K$ marks to every score.", "The teacher then takes $K$ marks off every score."], ["For a set of parcels, $x$ is the mass of a parcel in kilograms and $y$ is the cost of sending it in euros.", "The company then increases every cost by $K$ euros.", "The company then reduces every cost by $K$ euros."], ["For a group of workers, $x$ is the number of years of experience and $y$ is the hourly pay in euros.", "The company then increases the hourly pay of every worker by $K$ euros.", "The company then reduces the hourly pay of every worker by $K$ euros."]]);
    const r = rng.int(71, 96) / 100, a = rng.pick([1.2, 1.4, 1.5, 1.8, 2.1, 2.4]), k = rng.int(2, 5), up = rng.bool(0.7), b = rng.int(8, 30), s = up ? k : -k;
    return { params: { a, b, s, r }, stem: `${ctx} The correlation coefficient is $r = ${num(r)}$, and the regression line of $y$ on $x$ is $y = ${lin(a, b)}$. ${(up ? more : less).replace("$K$", `$${k}$`)}`, parts: [
      P("Write down the new value of $r$.", 1, ans.dec(r, mis(r, [r * (1 + s / b), "The points all move by the same amount, so the pattern does not change."])), "Every point of the scatter diagram moves up or down by the same amount, so the pattern does not change.", `$r = ${num(r)}$`),
      P("Write down the gradient of the new regression line.", 1, ans.dec(a), `The line moves with the points and keeps its slope, so the gradient is $${num(a)}$.`),
      P("Find the new estimate of $y$ when $x = 10$.", 1, ans.dec(10 * a + b + s, mis(10 * a + b + s, [10 * a + b, "That is the estimate before the change."])), `The new line is $y = ${lin(a, b + s)}$.`, `When $x = 10$, $y = ${num(10 * a)} + ${b + s} = ${num(10 * a + b + s)}$.`),
    ] };
  });
  L3("t4-vary-new-pair-moves-line", "line-after-new-data", "words", "4.4", ["mean-point", "regression-y-on-x", "predict"], "Find how one new pair of data moves a regression line", ({ rng }) => {
    const { n, a, b, mx, my, t, s, a2 } = until(() => {
      const n = rng.pick([4, 7, 8, 9]), a = rng.pick([2, 3, 4]), b = rng.int(3, 20), mx = rng.int(6, 15), t = rng.pick([1, 1, -1]), s = rng.int(-3, 8), a2 = rng.pick([1.5, 2.5, 3, 3.5, 4, 2, 5]), k = s / t;
      return s && k !== a && a2 !== a && (a2 - a) * (k - a) > 0 && Math.abs(a2 - a) < Math.abs(k - a) && mx + (n + 1) * t > 0 && a * mx + b + (n + 1) * s > 0 && a * mx + b + s - a2 * (mx + t) > 0 && { n, a, b, mx, my: a * mx + b, t, s, a2 };
    });
    const X = mx + (n + 1) * t, Y = my + (n + 1) * s, mx2 = mx + t, my2 = my + s, b2 = my2 - a2 * mx2;
    return { params: { n, a, b, mx, X, Y, a2 }, stem: `A student records $${n}$ pairs of values of $x$ and $y$. The mean of the $x$-values is $${mx}$, and the regression line of $y$ on $x$ is $y = ${lin(a, b)}$. The student then adds one more pair, $x = ${X}$ and $y = ${Y}$.`, parts: [
      P(`Find the mean of the first $${n}$ values of $y$.`, 2, ans.int(my), "The regression line passes through the mean point.", `$\\bar{y} = ${a}(${mx}) ${signed(b)} = ${my}$`),
      P(`Find the mean of all $${n + 1}$ values of $x$.`, 1, ans.int(mx2), `$\\dfrac{${n} \\times ${mx} + ${X}}{${n + 1}} = \\dfrac{${n * mx + X}}{${n + 1}} = ${mx2}$`),
      P(`Find the mean of all $${n + 1}$ values of $y$.`, 1, ans.int(my2), `$\\dfrac{${n} \\times ${my} + ${Y}}{${n + 1}} = \\dfrac{${n * my + Y}}{${n + 1}} = ${my2}$`),
      P(`The regression line of $y$ on $x$ for all $${n + 1}$ pairs has gradient $${num(a2)}$. Find its $y$-intercept.`, 2, ans.dec(b2), `The new line passes through the new mean point $(${mx2},\\, ${my2})$.`, `$${my2} = ${num(a2)}(${mx2}) + c$, so $c = ${num(b2)}$.`),
    ] };
  });
  L3("t4-vary-same-unknown-twice", "unknown-in-both-rows", "table", "4.4", ["mean-point", "regression-y-on-x"], "Find an unknown that appears in both rows of a data table", ({ rng }) => {
    const { xs, ys, i, j, p, a, b, m } = until(() => {
      const p = rng.int(3, 12), a = rng.pick([1, 2, 3, 4]), b = rng.int(1, 12), m = rng.pick([2, 3, 4]), xs = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].filter((x) => x !== p), 4).concat(p).sort((u, v) => u - v), i = xs.indexOf(p), ys = xs.map((x) => a * x + b + rng.int(-3, 3)), js = [0, 1, 2, 3, 4].filter((k) => k !== i && ys[k] === m * p);
      return m !== a && js.length && sum(xs) % 5 === 0 && sum(ys) === a * sum(xs) + 5 * b && Math.min(...ys) > 0 && pearson(xs.map((x, k) => [x, ys[k]])) > 0.9 && { xs, ys, i, j: js[0], p, a, b, m };
    });
    const sx = sum(xs) - p, sy = sum(ys) - m * p, L = m - a, R = a * sx + 5 * b - sy, mp = `${m}p`;
    return { params: { xs: xs.map((x, k) => (k === i ? null : x)), ys: ys.map((y, k) => (k === j ? null : y)), m, a, b }, stem: `The table shows five pairs of data, where $p$ is a positive constant. A line of best fit with equation $y = ${lin(a, b)}$ passes through the mean point of the data.`,
      table: { head: ["$x$", ...xs.map((x, k) => (k === i ? "$p$" : `$${x}$`))], rows: [["$y$", ...ys.map((y, k) => (k === j ? `$${mp}$` : `$${y}$`))]] }, parts: [
        P("Find the value of $p$.", 4, ans.int(p), `$\\bar{x} = \\dfrac{${sx} + p}{5}$ and $\\bar{y} = \\dfrac{${sy} + ${mp}}{5}$`, `The mean point lies on the line: $\\dfrac{${sy} + ${mp}}{5} = ${a === 1 ? "" : a + " \\times "}\\dfrac{${sx} + p}{5} + ${b}$`, `Multiply by $5$: $${sy} + ${mp} = ${a * sx} + ${a === 1 ? "" : a}p + ${5 * b}$`, Math.abs(L) === 1 ? `$p = ${p}$` : `$${Math.abs(L)}p = ${Math.abs(R)}$, so $p = ${p}$.`),
        P("Write down the mean of the $x$-values.", 1, ans.int(sum(xs) / 5), `$\\dfrac{${sx} + ${p}}{5} = ${sum(xs) / 5}$`),
        P("Write down the mean of the $y$-values.", 1, ans.int(sum(ys) / 5), `$\\dfrac{${sy} + ${m} \\times ${p}}{5} = ${sum(ys) / 5}$`),
      ] };
  });

  // ======== 4.5 ========
  const isPrime = (x) => x > 1 && ![2, 3, 5].some((p) => x !== p && x % p === 0);
  L1("t4-vary-number-set", "count-the-outcomes", "words", "4.5", ["equally-likely"], "Count equally likely outcomes in a set of integers", ({ rng }) => {
    const { n, kind, k, hit } = until(() => {
      const n = rng.pick([10, 12, 15, 16, 18, 20, 24, 25]), kind = rng.pick(["mult", "fact", "prime", "square", "more"]), k = kind === "mult" ? rng.pick([3, 4, 5, 6, 7]) : kind === "fact" ? rng.pick([6, 8, 9, 10, 12, 15, 18, 20, 24].filter((x) => x <= n)) : kind === "more" ? rng.int(6, n - 3) : 0;
      const hit = [...Array(n)].map((_, i) => i + 1).filter((x) => ({ mult: x % k === 0, fact: k % x === 0, prime: isPrime(x), square: Number.isInteger(Math.sqrt(x)), more: x > k }[kind])); return hit.length > 1 && hit.length < n && { n, kind, k, hit };
    });
    const what = { mult: `a multiple of $${k}$`, fact: `a factor of $${k}$`, prime: "a prime number", square: "a square number", more: `greater than $${k}$` }[kind], c = hit.length;
    const wrong = kind === "more" ? [(c + 1) / n, `The number $${k}$ itself is not greater than $${k}$.`] : kind === "prime" ? [(c + 1) / n, "Remember that $1$ is not a prime number."] : kind === "square" ? [(c - 1) / n, "Remember that $1$ is a square number."] : kind === "fact" ? [(c - 1) / n, `Remember that $1$ and $${k}$ are both factors of $${k}$.`] : [1 / k, "Count the multiples in the list. The probability depends on how many there are."];
    return { params: { n, kind, k }, stem: `One integer is chosen at random from the integers from $1$ to $${n}$, inclusive.`, parts: [
      P(`Find the probability that the integer is ${what}.`, 2, ans.frac(c, n, mis(c / n, wrong)), kind === "more" ? `The integers from $${hit[0]}$ to $${hit[c - 1]}$ are greater than $${k}$. There are $${c}$ of them.` : `The favourable outcomes are $${hit.join(",\\; ")}$. There are $${c}$ of them.`, `There are $${n}$ equally likely outcomes, so the probability is $${red(c, n)}$.`),
    ] };
  });
  L1("t4-vary-complement-in-words", "opposite-event", "words", "4.5", ["complement"], "Say what the opposite of an event is", ({ rng }) => {
    const [stem, many] = rng.pick([[(n) => `A coin is thrown $${n}$ times and the number of heads is counted.`, "heads"], [(n) => `A die is rolled $${n}$ times and the number of sixes is counted.`, "sixes"], [(n) => `A student answers $${n}$ questions and the number of correct answers is counted.`, "correct answers"], [(n) => `A basketball player takes $${n}$ shots and the number of successful shots is counted.`, "successful shots"], [(n) => `An inspector tests $${n}$ batteries and the number of faulty batteries is counted.`, "faulty batteries"]]);
    const n = rng.int(6, 12), dir = rng.pick(["least", "most", "more", "fewer"]), k = rng.int(3, n - 3);
    const T = { least: (x) => O([x, n], `At least $${x}$ ${many}`), most: (x) => O([0, x], `At most $${x}$ ${many}`), exact: (x) => O([x, x], `Exactly $${x}$ ${many}`) }, y = (o, why) => ({ ...o, why });
    const over = `This also contains the outcome of exactly $${k}$, which is in event $A$.`, gap = `This leaves out the outcome of exactly $${k}$, which is not in event $A$.`, one = "This is only one of the outcomes that are not in event $A$.";
    const [ev, right, wrongs] = {
      least: [T.least(k), T.most(k - 1), [y(T.most(k), over), y(T.least(k + 1), "These outcomes are part of event $A$."), y(T.exact(k - 1), one)]],
      most: [T.most(k), T.least(k + 1), [y(T.least(k), over), y(T.most(k - 1), "These outcomes are part of event $A$."), y(T.exact(k + 1), one)]],
      more: [O([k + 1, n], `More than $${k}$ ${many}`), T.most(k), [y(T.most(k - 1), gap), y(T.least(k), "This contains all of event $A$."), y(T.exact(k), one)]],
      fewer: [O([0, k - 1], `Fewer than $${k}$ ${many}`), T.least(k), [y(T.least(k + 1), gap), y(T.most(k), "This contains all of event $A$."), y(T.exact(k), one)]] }[dir];
    const low = (s) => s[0].toLowerCase() + s.slice(1);
    return { params: { n, event: ev.value }, stem: `${stem(n)} Let $A$ be the event "${low(ev.text)}".`, parts: [
      P("Which event is the complement $A'$?", 1, ans.choice(rng, right, wrongs), "The complement contains every outcome that is not in $A$, and no outcome that is in $A$.", `Event $A$ contains the numbers from $${ev.value[0]}$ to $${ev.value[1]}$.`, `The other possible numbers go from $${right.value[0]}$ to $${right.value[1]}$. In words: ${low(right.text)}.`),
    ] };
  });
  L1("t4-vary-count-from-probability", "how-many-in-bag", "words", "4.5", ["equally-likely", "complement"], "Work back from a probability to a number of objects", ({ rng }) => {
    const [box, thing, A, B] = rng.pick([["A bag contains", "counters", "red", "blue"], ["A box contains", "pens", "black", "green"], ["A tin contains", "biscuits", "chocolate", "plain"], ["A drawer contains", "socks", "white", "grey"], ["A crate contains", "bottles", "full", "empty"]]);
    const { a, b, m } = until(() => { const b = rng.int(3, 9), a = rng.int(1, b - 1), m = rng.int(3, 9); return gcd(a, b) === 1 && 2 * a !== b && b * m >= 15 && b * m <= 60 && { a, b, m }; }), N = b * m;
    return { params: { a, b, N }, stem: `${box} $${N}$ ${thing}. Each one is either ${A} or ${B}. One of the ${thing} is chosen at random. The probability that it is ${A} is $${frac(a, b)}$.`, parts: [
      P(`Find the number of ${B} ${thing}.`, 2, ans.int(N - a * m, mis(N - a * m, [a * m, `That is the number of ${A} ${thing}.`])), `The probability of choosing one that is ${B} is $1 - ${frac(a, b)} = ${frac(b - a, b)}$.`, `$${frac(b - a, b)} \\times ${N} = ${N - a * m}$`),
    ] };
  });

  // ======== 4.6 ========
  L1("t4-vary-venn-read", "add-the-regions", "diagram", "4.6", ["venn", "union"], "Read totals and probabilities from a Venn diagram", ({ rng }) => {
    const [who, one, A, B, a0, b0] = rng.pick([["students in a class", "students", "study French", "study Spanish", "F", "S"], ["members of a sports club", "members", "play tennis", "play golf", "T", "G"], ["people in an office", "people", "drink tea", "drink coffee", "T", "C"], ["families in a street", "families", "have a cat", "have a dog", "C", "D"], ["students in a year group", "students", "play the guitar", "play the piano", "G", "K"]]);
    const { a, m, b, z } = until(() => { const [a, m, b, z] = [rng.int(3, 14), rng.int(2, 9), rng.int(3, 14), rng.int(2, 9)]; return new Set([a, m, b, z]).size === 4 && a + m + b + z >= 20 && { a, m, b, z }; }), N = a + m + b + z;
    return { params: { a, m, b, z }, stem: `The Venn diagram shows how many of the ${who} ${A} (set $${a0}$) and how many ${B} (set $${b0}$). The number in each region is the number of ${one} in that region.`,
      graph: { alt: `Venn diagram with two overlapping circles. Only ${a0}: ${a}. Both: ${m}. Only ${b0}: ${b}. Outside both circles: ${z}.`, shapes: [{ type: "polygon", points: [[-6, -3.6], [6, -3.6], [6, 4], [-6, 4]] }, { type: "circle", centre: [-1.6, 0], radius: 2.6 }, { type: "circle", centre: [1.6, 0], radius: 2.6 }, { type: "text", at: [-2.6, 0], text: String(a) }, { type: "text", at: [0, 0], text: String(m) }, { type: "text", at: [2.6, 0], text: String(b) }, { type: "text", at: [5.1, -2.9], text: String(z) }, { type: "text", at: [-3.9, 3], text: a0 }, { type: "text", at: [3.9, 3], text: b0 }] }, parts: [
        P(`How many of these ${one} ${A}?`, 1, ans.int(a + m, mis(a + m, [a, `The ${one} in the overlap also ${A}, so add them too.`])), `The whole of circle $${a0}$ counts, including the overlap: $${a} + ${m} = ${a + m}$`),
        P(`One of these ${one} is chosen at random. Find $\\mathrm{P}(${a0} \\cup ${b0})$.`, 1, ans.frac(a + m + b, N, mis((a + m + b) / N, [m / N, "That is the probability of both. The union is one, the other or both."])), `The union contains everything inside at least one circle: $${a} + ${m} + ${b} = ${a + m + b}$`, `There are $${N}$ in total, so the probability is $${red(a + m + b, N)}$.`),
      ] };
  });
  L1("t4-vary-tree-branch", "missing-branch", "words", "4.6", ["tree"], "Complete one branch of a tree diagram and multiply along it", ({ rng }) => {
    const [first, no, second, end, more] = rng.pick([["it rains", "it does not rain", "Ana walks to school", "Ana does not walk to school", -1], ["the bus is late", "the bus is not late", "Omar arrives at work on time", "Omar does not arrive at work on time", -1], ["the first alarm rings", "the first alarm does not ring", "Lena wakes up before seven", "Lena does not wake up before seven", 1], ["the shop has a sale", "the shop does not have a sale", "Max buys a book", "Max does not buy a book", 1]]);
    const p = rng.pick([2, 3, 4, 6, 7, 8]), { q, r } = until(() => { const q = rng.int(1, 9), r = rng.int(1, 9); return (q - r) * more > 0 && q !== 5 && q + r !== 10 && { q, r }; }), D = (x) => num(x / 10);
    return { params: { p, q, r }, stem: `On any day the probability that ${first} is $${D(p)}$. If ${first}, the probability that ${second} is $${D(q)}$. If ${no}, the probability that ${second} is $${D(r)}$. A tree diagram is drawn to show this.`, parts: [
      P(`Write down the probability on the branch from "${first}" to "${end}".`, 1, ans.dec((10 - q) / 10, mis((10 - q) / 10, [(10 - r) / 10, `That branch starts from "${no}".`])), "The probabilities on the branches from one point add to $1$.", `$1 - ${D(q)} = ${D(10 - q)}$`),
      P(`Find the probability that ${first} and ${end}.`, 1, ans.dec((p * (10 - q)) / 100, mis((p * (10 - q)) / 100, [(p + 10 - q) / 10, "Multiply along the branches. Do not add."])), `Multiply along the branches: $${D(p)} \\times ${D(10 - q)} = ${num((p * (10 - q)) / 100)}$`),
    ] };
  });
  const EVENTS = [["a multiple of $3$", (x) => x % 3 === 0], ["a multiple of $4$", (x) => x % 4 === 0], ["a multiple of $5$", (x) => x % 5 === 0], ["a prime number", isPrime], ["an even number", (x) => x % 2 === 0], ["an odd number", (x) => x % 2 === 1], ["a square number", (x) => Number.isInteger(Math.sqrt(x))], ["less than $5$", (x) => x < 5], ["greater than $7$", (x) => x > 7], ["a factor of $6$", (x) => 6 % x === 0]];
  L1("t4-vary-exclusive-pair", "choose-exclusive-pair", "words", "4.6", ["mutually-exclusive"], "Decide which two events are mutually exclusive", ({ rng }) => {
    const n = rng.pick([10, 12, 14, 15]), all = [...Array(n)].map((_, i) => i + 1), pairs = [];
    for (let i = 0; i < EVENTS.length; i++) for (let j = i + 1; j < EVENTS.length; j++) pairs.push({ i, j, both: all.filter((x) => EVENTS[i][1](x) && EVENTS[j][1](x)) });
    // "even" with "odd" and "less" with "greater" are left out: they can be spotted without looking at the numbers
    const good = rng.pick(pairs.filter((p) => !p.both.length && !(p.i === 4 && p.j === 5) && !(p.i === 7 && p.j === 8))), three = rng.sample(pairs.filter((p) => p.both.length === 1 || p.both.length === 2), 3);
    const ex = (e) => all.filter(e[1]).join(",\\; "), o = (p) => O([p.i, p.j], `"${EVENTS[p.i][0]}" and "${EVENTS[p.j][0]}"`, p.both.length ? `The number $${p.both[0]}$ is in both events, so they can happen together.` : undefined);
    return { params: { n }, stem: `One integer is chosen at random from the integers from $1$ to $${n}$, inclusive.`, parts: [
      P("Which two events are mutually exclusive?", 1, ans.choice(rng, o(good), three.map(o)), "Mutually exclusive events have no outcome in common.", `"${EVENTS[good.i][0]}": $${ex(EVENTS[good.i])}$`, `"${EVENTS[good.j][0]}": $${ex(EVENTS[good.j])}$`, "No number is in both lists, so these events cannot happen together."),
    ] };
  });
  L1("t4-vary-given-that-table", "condition-picks-row", "table", "4.6", ["conditional-diagram"], "Use 'given that' to choose the right row or column of a table", ({ rng }) => {
    const [who, r1, r2, c1, c2, g1, g2, h1, h2] = rng.pick([["students", "Year one", "Year two", "Walk", "Bus", "is in year one", "is in year two", "walks to school", "takes the bus to school"], ["customers", "Adult", "Child", "Pizza", "Pasta", "is an adult", "is a child", "chose pizza", "chose pasta"], ["employees", "Office", "Factory", "Train", "Car", "works in the office", "works in the factory", "travels by train", "travels by car"], ["passengers", "Window seat", "Aisle seat", "Tea", "Coffee", "has a window seat", "has an aisle seat", "chose tea", "chose coffee"]]);
    const { t } = until(() => { const t = [rng.int(5, 30), rng.int(5, 30), rng.int(5, 30), rng.int(5, 30)]; return new Set(t).size === 4 && Math.abs(t[1] - t[2]) > 3 && Math.abs(t[0] - t[3]) > 3 && { t }; });
    const byRow = rng.bool(), i = rng.int(0, 1), j = rng.int(0, 1), G = [g1, g2][i], H = [h1, h2][j], cell = t[2 * i + j], row = t[2 * i] + t[2 * i + 1], cl = t[j] + t[2 + j], den = byRow ? row : cl, other = byRow ? cl : row, N = sum(t), single = who.slice(0, -1);
    return { params: { t, i, j, byRow }, stem: `The table shows information about $${N}$ ${who}. One of these ${who} is chosen at random.`,
      table: { head: ["Group", c1, c2, "Total"], rows: [[r1, `$${t[0]}$`, `$${t[1]}$`, `$${t[0] + t[1]}$`], [r2, `$${t[2]}$`, `$${t[3]}$`, `$${t[2] + t[3]}$`], ["Total", `$${t[0] + t[2]}$`, `$${t[1] + t[3]}$`, `$${N}$`]] }, parts: [
        P(`Given that the ${single} ${byRow ? G : H}, find the probability that the ${single} ${byRow ? H : G}.`, 2, ans.frac(cell, den, mis(cell / den, [cell / N, `The condition is already known, so only the ${who} in that ${byRow ? "row" : "column"} are possible.`], [cell / other, "The condition comes after the words 'given that'. You have used the other group as the total."])), `Only the $${den}$ ${who} in the ${byRow ? `"${[r1, r2][i]}" row` : `"${[c1, c2][j]}" column`} are possible.`, `Of these, $${cell}$ are also in the ${byRow ? `"${[c1, c2][j]}" column` : `"${[r1, r2][i]}" row`}.`, `The probability is $${red(cell, den)}$.`),
      ] };
  });
  L4("t4-vary-best-of-three", "win-a-short-match", "words", "4.6", ["tree", "conditional-diagram", "independent"], "Find probabilities in a match won by the first player to win two games", ({ rng }) => {
    const [A, B, game] = rng.pick([["Ana", "Ben", "chess"], ["Carla", "Dev", "badminton"], ["Emil", "Fay", "table tennis"], ["Gita", "Hugo", "darts"]]), p = rng.pick([0.54, 0.55, 0.56, 0.58, 0.62, 0.63, 0.64, 0.65, 0.66, 0.68, 0.35, 0.36, 0.38, 0.42, 0.44, 0.45]), q = Number((1 - p).toFixed(2));
    const three = 2 * p * q, win = p * p + 2 * p * p * q, cond = (2 * p * p * q) / win;
    return { params: { p }, stem: `${A} and ${B} play a ${game} match. The first player to win two games wins the match, and then the match stops. The probability that ${A} wins any game is $${num(p)}$, the results of the games are independent, and no game ends in a draw.`, parts: [
      P("Find the probability that the match lasts for exactly three games.", 2, ans.sf(three), "The match lasts for three games when each player wins one of the first two games.", `$2 \\times ${num(p)} \\times ${num(q)} = ${sf(three)}$`),
      P(`Find the probability that ${A} wins the match.`, 2, ans.sf(win, 3, mis(win, [p * p, "That is only the case where the match lasts for two games."])), `${A} wins in two games with probability $${num(p)}^{2}$, or in three games with probability $2 \\times ${num(p)}^{2} \\times ${num(q)}$.`, `$${num(p)}^{2} + 2 \\times ${num(p)}^{2} \\times ${num(q)} = ${sf(win)}$`),
      P(`Given that ${A} wins the match, find the probability that the match lasts for three games.`, 2, ans.sf(cond), `$\\dfrac{2 \\times ${num(p)}^{2} \\times ${num(q)}}{${num(p)}^{2} + 2 \\times ${num(p)}^{2} \\times ${num(q)}}$`, `$= ${sf(cond)}$`),
    ] };
  });
  L4("t4-vary-unknown-total-two-draws", "total-from-two-draws", "words", "4.6", ["tree"], "Find how many objects there are from a probability for two draws", ({ rng }) => {
    const [box, thing, A, B] = rng.pick([["A bag contains", "counters", "red", "blue"], ["A box contains", "chocolates", "dark", "white"], ["A drawer contains", "batteries", "new", "old"], ["A folder contains", "tickets", "winning", "losing"]]);
    const { R, n } = until(() => { const R = rng.int(4, 11), n = rng.int(R + 3, 26); return 2 * R !== n && { R, n }; }), W = n - R, one = (2 * R * W) / (n * (n - 1)), t = R * (R - 1), d = n * (n - 1), ex = rng.pick([40, 50, 60, 80, 120]);
    return { params: { R, pn: t / gcd(t, d), pd: d / gcd(t, d), ex }, stem: `${box} $n$ ${thing}. Of these, $${R}$ are ${A} and the rest are ${B}. Two of the ${thing} are taken at random, one after the other, without replacement. The probability that both are ${A} is $${frac(t, d)}$.`, parts: [
      P("Find the value of $n$.", 3, ans.int(n), `$\\dfrac{${R}}{n} \\times \\dfrac{${R - 1}}{n - 1} = ${frac(t, d)}$`, `$n(n - 1) = ${d}$`, `Using the GDC, $n = ${n}$ or $n = ${1 - n}$. The number of ${thing} is positive, so $n = ${n}$.`),
      P(`Find the probability that exactly one of the two is ${A}.`, 2, ans.sf(one), `$\\dfrac{${R}}{${n}} \\times \\dfrac{${W}}{${n - 1}} + \\dfrac{${W}}{${n}} \\times \\dfrac{${R}}{${n - 1}}$`, `$= ${sf(one)}$`),
      P(`This experiment is carried out $${ex}$ times, and the two ${thing} are put back each time. Find the expected number of times that exactly one of the two is ${A}.`, 1, ans.sf(ex * one), `$${ex} \\times ${sf(one, 4)} = ${sf(ex * one)}$`),
    ] };
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
