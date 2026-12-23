/* More kinds of question for long sessions on one subtopic: calculus, 5.1 to 5.5.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-b-4.mjs, same ids. */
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

  // ======== 5.1 ========
  L1("t5-vary-units-of-rate", "choose-units", "words", "5.1", ["interpret-derivative"], "Choose the units of a derivative", ({ rng }) => {
    const [t, y, uy, x, ux, up] = rng.pick([["The volume of water in a tank after $t$ minutes is $V$ litres.", "V", "litres", "t", "minutes", "minute"], ["The mass of a chemical after $t$ hours is $m$ grams.", "m", "grams", "t", "hours", "hour"], ["The height of a balloon after $t$ seconds is $h$ metres.", "h", "metres", "t", "seconds", "second"], ["The cost of making $n$ kilograms of paint is $C$ euros.", "C", "euros", "n", "kilograms", "kilogram"], ["The fuel used by a car after $s$ kilometres is $F$ millilitres.", "F", "millilitres", "s", "kilometres", "kilometre"], ["The area of an oil patch after $t$ hours is $A$ square metres.", "A", "square metres", "t", "hours", "hour"], ["The temperature of an oven after $t$ minutes is $T$ degrees Celsius.", "T", "degrees Celsius", "t", "minutes", "minute"]]), v = y === "F" ? rng.int(50, 90) : rng.int(2, 15), a = rng.int(2, 20), one = { litres: "litre", millilitres: "millilitre", grams: "gram", metres: "metre", euros: "euro", "square metres": "square metre", "degrees Celsius": "degree Celsius" }[uy];
    return { params: { uy, ux, up }, stem: `${t} It is found that $\\dfrac{\\mathrm{d}${y}}{\\mathrm{d}${x}} = ${v}$ when $${x} = ${a}$.`, parts: [
      P(`What are the units of the value $${v}$?`, 1, ans.choice(rng, O("y/x", `${uy} per ${up}`), [O("x/y", `${ux} per ${one}`, `This is the wrong way round. The derivative tells you how $${y}$ changes when $${x}$ changes.`), O("y", uy, `These are the units of $${y}$ itself, not of its rate of change.`), O("x", ux, `These are the units of $${x}$.`)]), `The derivative is a change in $${y}$ divided by a change in $${x}$.`, `$${y}$ is in ${uy} and $${x}$ is in ${ux}, so the units are ${uy} per ${up}.`),
    ] };
  });
  L1("t5-vary-compare-steepness", "point-by-gradient", "graph", "5.1", ["gradient-from-graph"], "Compare the gradient of a curve at four points", ({ rng }) => {
    const m = rng.pick([1.5, 2]), s = rng.sign(), h = rng.pick([-0.5, 0, 0.5]), k = rng.int(-1, 1), a = (s * rng.pick([1.5, 1.8, 2])) / m ** 3, c = [a, -3 * a * h, 3 * a * (h * h - m * m), -a * h ** 3 + 3 * a * m * m * h + k], xs = [h - 1.6 * m, h - m, h, h + 1.25 * m], g = xs.map((x) => ev(D(c), x).toFixed(4) * 1), names = ["A", "B", "C", "D"];
    const kinds = [["equal to zero", (v) => Math.abs(v) < 0.01], ["positive", (v) => v > 0.1], ["negative", (v) => v < -0.1], ["the greatest", (v) => v === Math.max(...g)]].filter(([, t]) => g.filter(t).length === 1), [word, test] = rng.pick(kinds), i = g.findIndex(test);
    const why = (v) => (Math.abs(v) < 0.01 ? "At this point the curve is flat, so its gradient is zero." : v > 0 ? "At this point the curve goes up from left to right, so its gradient is positive." : "At this point the curve goes down from left to right, so its gradient is negative.");
    return { params: { word }, graph: { x: [-4, 4], y: [-6, 6], xStep: 1, yStep: 1, functions: [curve(c, { domain: [h - 1.95 * m, h + 1.95 * m] })], points: xs.map((x, j) => ({ x, y: ev(c, x), label: names[j] })), alt: "A curve with one highest and one lowest turning point, with four labelled points on it" }, stem: "The graph shows a curve and four points on it, labelled $\\mathrm{A}$, $\\mathrm{B}$, $\\mathrm{C}$ and $\\mathrm{D}$ from left to right.", parts: [
      P(`At which point is the gradient of the curve ${word}?`, 1, ans.choice(rng, O(xs[i], `$\\mathrm{${names[i]}}$`), xs.map((x, j) => O(x, `$\\mathrm{${names[j]}}$`, word === "the greatest" && g[j] > 0.1 ? "The gradient here is positive, but the curve is steeper at another point." : why(g[j]))).filter((_, j) => j !== i)), "Imagine the tangent to the curve at each point.", word === "the greatest" ? `The curve rises most steeply at $\\mathrm{${names[i]}}$.` : `Only at $\\mathrm{${names[i]}}$ ${word === "equal to zero" ? "is the tangent horizontal" : word === "positive" ? "does the tangent slope up from left to right" : "does the tangent slope down from left to right"}.`),
    ] };
  });
  L1("t5-vary-average-rate", "average-rate-in-context", "words", "5.1", ["chord-to-tangent", "interpret-derivative"], "Find an average rate of change in context", ({ rng }) => {
    const at = (n, w) => `$${n}$ ${n === 1 ? w.slice(0, -1) : w}`;
    const [f, u, r0, r1, lo, hi, end, way] = rng.pick([[(a, b, p, q) => `The depth of water in a garden pond is $${p}$ centimetres after ${at(a, "days")} and $${q}$ centimetres after ${at(b, "days")}.`, "depth, in centimetres per day", 1, 6, 50, 95, 20, 0], [(a, b, p, q) => `The temperature of a drink is $${p}$ degrees Celsius after ${at(a, "minutes")} and $${q}$ degrees Celsius after ${at(b, "minutes")}.`, "temperature, in degrees Celsius per minute", 1, 6, 40, 85, 25, -1], [(a, b, p, q) => `The number of visitors in a park is $${p}$ after ${at(a, "hours")} and $${q}$ after ${at(b, "hours")}.`, "number of visitors, in visitors per hour", 5, 60, 80, 400, 20, 0], [(a, b, p, q) => `The mass of a melting block of ice is $${p}$ kilograms after ${at(a, "hours")} and $${q}$ kilograms after ${at(b, "hours")}.`, "mass, in kilograms per hour", 1, 10, 30, 95, 10, -1]]), s = way || rng.sign(), a = rng.int(1, 5);
    const { p, q, h, r } = until(() => { const h = rng.pick([2, 4, 5, 8]), r = (rng.int(r0, r1) / 2) * s, p = rng.int(lo, hi), q = p + r * h; return Number.isInteger(q) && q >= end && { p, q, h, r }; });
    return { params: { a, b: a + h, p, q }, stem: f(a, a + h, p, q), parts: [
      P(`Find the average rate of change of the ${u}, between these two times.`, 2, ans.dec(r, mis(r, [-r, "Subtract in the same order in both differences."], [q / (a + h), "Use the changes, not the final values."])), "Divide the change in the quantity by the change in time.", `$\\dfrac{${q} - ${p}}{${a + h} - ${a}} = \\dfrac{${q - p}}{${h}} = ${num(r)}$`),
    ] };
  });
  L2("t5-vary-gradient-pattern", "pattern-of-gradients", "table", "5.1", ["estimate-limit", "chord-to-tangent"], "Find a rule for the gradient from a table of short chords", ({ rng }) => {
    const a = rng.int(1, 4), b = rng.nonzero(-6, 6), xs = [1, 2, 3, 4], n = rng.int(6, 12), g = (x) => 2 * a * x + b;
    return { params: { a, b, n }, stem: "For several points on a curve $y = f(x)$, a chord is drawn from the point with $x$-coordinate $x$ to the point with $x$-coordinate $x + 0.001$. The table shows the gradient of each chord.", table: { head: ["$x$", ...xs.map((x) => `$${x}$`)], rows: [["Gradient of the chord", ...xs.map((x) => `$${num(dd(g(x) + 0.001 * a))}$`)]] }, parts: [
      P("Estimate $f'(1)$, to the nearest integer.", 1, ans.int(g(1)), "The chord is very short, so its gradient is very close to the gradient of the curve.", `$${num(dd(g(1) + 0.001 * a))}$ is close to $${g(1)}$.`),
      P("The gradient of the curve is given by $f'(x) = px + q$, where $p$ and $q$ are integers. Find the value of $p$.", 1, ans.int(2 * a), `To the nearest integer, the gradients are $${xs.map((x) => num(g(x))).join(",\\; ")}$.`, `They increase by $${2 * a}$ each time, so $p = ${2 * a}$.`),
      P("Find the value of $q$.", 1, ans.int(b), `When $x = 1$: $${2 * a} + q = ${g(1)}$, so $q = ${b}$.`),
      P(`Find the value of $f'(${n})$.`, 1, ans.int(g(n)), `$f'(${n}) = ${2 * a}(${n}) ${signed(b)} = ${g(n)}$`),
    ] };
  });
  L2("t5-vary-small-step-estimate", "estimate-next-value", "words", "5.1", ["interpret-derivative"], "Use a rate of change to estimate a later value", ({ rng }) => {
    const [t, F, u, lo, hi, tt, o1] = rng.pick([["The temperature of a room, $T(t)$ degrees Celsius, is measured $t$ hours after a heater is turned off.", "T", "degrees Celsius", 14, 26, "hours", -1], ["The height of a plant, $H(t)$ centimetres, is measured $t$ days after planting.", "H", "centimetres", 20, 70, "days", 1], ["The volume of water in a pool, $W(t)$ thousand litres, is measured $t$ hours after a tap is opened.", "W", "thousand litres", 30, 80, "hours", 1], ["The charge left in a battery, $Q(t)$ percent, is measured $t$ hours after it was full.", "Q", "percent", 40, 90, "hours", -1]]), a = rng.int(3, 15), v = rng.int(lo, hi), r = o1 * rng.pick([0.2, 0.4, 0.6, 0.8, 1.2, 1.4]), h = 0.5, up = r > 0 ? "increasing" : "decreasing", R = num(Math.abs(r)), one = tt.slice(0, -1);
    return { params: { a, v, r, h }, stem: `${t} It is given that $${F}(${a}) = ${v}$ and $${F}'(${a}) = ${num(r)}$.`, parts: [
      P(`What does $${F}'(${a}) = ${num(r)}$ mean?`, 1, ans.choice(rng, O([Math.sign(r), "at"], `At $t = ${a}$, the quantity is ${up} at a rate of $${R}$ ${u} per ${one}.`), [O([-Math.sign(r), "at"], `At $t = ${a}$, the quantity is ${r > 0 ? "decreasing" : "increasing"} at a rate of $${R}$ ${u} per ${one}.`, `The derivative is ${r > 0 ? "positive, so the quantity is increasing" : "negative, so the quantity is decreasing"}.`), O([Math.sign(r), "total"], `The quantity has changed by $${num(r)}$ ${u} since $t = 0$.`, "The derivative is the rate at one instant, not a total change."), O([Math.sign(r), "time"], `After $${R}$ ${tt}, the quantity is $${a}$ ${u}.`, `The number in the brackets, $${a}$, is the time.`)]), "The derivative is the rate of change at that instant.", `Its sign is ${r > 0 ? "positive, so the quantity is increasing" : "negative, so the quantity is decreasing"}.`),
      P(`Use the rate at $t = ${a}$ to estimate $${F}(${num(a + h)})$.`, 2, ans.dec(dd(v + r * h), mis(v + r * h, [v + r, `The time increases by $${h}$, not by $1$.`])), `In $${h}$ ${tt} the change is approximately $${num(r)} \\times ${h} = ${num(dd(r * h))}$.`, `$${F}(${num(a + h)}) \\approx ${v} ${signed(dd(r * h))} = ${num(dd(v + r * h))}$`),
    ] };
  });
  L3("t5-vary-rate-equals-average", "x-where-rates-agree", "equation", "5.1", ["chord-to-tangent", "gradient-from-graph"], "Find where the gradient equals the average rate of change", ({ rng }) => {
    const [p, q, m] = rng.pick([[1, 4, 2], [1, 9, 3], [2, 8, 4], [4, 9, 6], [3, 12, 6], [1, 16, 4], [2, 18, 6]]), a = p * q * rng.int(1, p * q < 12 ? 5 : 2), b = rng.nonzero(-5, 6), f = (x) => b * x + a / x, g = b - a / (p * q);
    return { params: { a, b, p, q }, stem: `The function $f$ is given by $f(x) = ${coef(b, "x")} + \\dfrac{${a}}{x}$, for $x > 0$.`, parts: [
      P(`Find the average rate of change of $f$ from $x = ${p}$ to $x = ${q}$.`, 2, ans.int(g), `$f(${p}) = ${num(f(p))}$ and $f(${q}) = ${num(f(q))}$`, `$\\dfrac{f(${q}) - f(${p})}{${q} - ${p}} = ${g}$`),
      P(`Find the value of $x$ for which $f'(x)$ is equal to this average rate of change.`, 3, ans.int(m, mis(m, [(p + q) / 2, "The point is halfway along the interval for a quadratic function, but not for this one."])), `$f'(x) = ${b} - \\dfrac{${a}}{x^{2}}$`, `$${b} - \\dfrac{${a}}{x^{2}} = ${g}$, so $x^{2} = ${m * m}$.`, `Since $x > 0$, $x = ${m}$.`),
    ] };
  });
  L3("t5-vary-function-from-chord", "values-from-chord-expression", "equation", "5.1", ["chord-to-tangent", "estimate-limit"], "Recover information about a function from its chord gradient", ({ rng }) => {
    const { a, p, m, k, v, x } = until(() => { const a = rng.int(1, 4), p = rng.int(1, 4), m = rng.nonzero(-6, 9), k = rng.sign() * rng.int(1, 4), v = rng.int(-6, 12), x = rng.int(2, 5); return p + x !== 0 && { a, p, m, k: a * k, v, x }; });
    return { params: { a: k, p, m, v, x }, stem: `The curve $y = f(x)$ passes through the point $\\mathrm{A}(${p},\\, ${v})$. For every $h \\ne 0$, the gradient of the chord from $\\mathrm{A}$ to the point on the curve with $x$-coordinate $${p} + h$ is $${lin(k, m, "h").replace(/^(-?\d*h) ([+-]) (\d+)$/, (s, u, o, c) => (o === "+" ? `${c} ${u.startsWith("-") ? "- " + u.slice(1) : "+ " + u}` : s))}$.`, parts: [
      P(`Find $f'(${p})$.`, 1, ans.int(m), "As $h$ gets closer to $0$, the chord gets closer to the tangent at $\\mathrm{A}$.", `The gradient of the chord gets closer to $${m}$.`),
      P(`Find $f(${p + x})$.`, 3, ans.int(v + x * (m + k * x), mis(v + x * (m + k * x), [m + k * x, "That is the gradient of the chord. Use it to find the change in $y$."])), `$${p + x} = ${p} + h$, so $h = ${x}$.`, `The gradient of the chord is $${k}(${x}) ${signed(m)} = ${m + k * x}$.`, `$f(${p + x}) = ${v} + ${x} \\times ${paren(m + k * x)} = ${v + x * (m + k * x)}$`),
      P("Find $f(0)$.", 2, ans.int(v - p * (m - k * p)), `Here $h = ${-p}$, so the gradient of the chord is $${k}(${-p}) ${signed(m)} = ${m - k * p}$.`, `$f(0) = ${v} + (${-p}) \\times ${paren(m - k * p)} = ${v - p * (m - k * p)}$`),
    ] };
  });
  L4("t5-vary-cooling-rates", "time-for-given-rate", "words", "5.1", ["gradient-from-graph", "interpret-derivative", "chord-to-tangent"], "Compare average and instantaneous rates in a cooling model", ({ rng }) => {
    const [thing, A, B] = rng.pick([["a cup of tea", [18, 23], [55, 70]], ["a metal bar", [15, 25], [120, 240]], ["a loaf of bread", [18, 26], [60, 78]], ["a bowl of soup", [17, 24], [48, 65]]]), a = rng.int(...A), b = rng.int(...B), k = rng.pick([0.04, 0.05, 0.06, 0.07, 0.08, 0.09]), n = rng.pick([5, 8, 10, 12]), avg = (b * (Math.exp(-k * n) - 1)) / n, T = rng.int(6, 25), r = Number((b * k * Math.exp(-k * T)).toPrecision(2)), t = Math.log((b * k) / r) / k;
    return { params: { a, b, k, n, r }, stem: `The temperature of ${thing}, $T$ degrees Celsius, is modelled by $T(t) = ${a} + ${b}\\mathrm{e}^{-${num(k)}t}$, where $t$ is the time in minutes, $t \\ge 0$.`, parts: [
      P(`Find the average rate of change of the temperature during the first $${n}$ minutes, in degrees Celsius per minute.`, 2, ans.sf(avg, 3, mis(avg, [-avg, "The temperature falls, so the rate of change is negative."])), `$T(0) = ${a + b}$ and $T(${n}) = ${sf(a + b * Math.exp(-k * n), 5)}$`, `$\\dfrac{T(${n}) - T(0)}{${n}} = ${sf(avg)}$`),
      P("Find $T'(0)$.", 2, ans.sf(-b * k), "Use the numerical derivative function on the GDC at $t = 0$.", `$T'(0) = ${sf(-b * k)}$`),
      P(`Find the time, in minutes, at which the temperature is falling at a rate of $${num(r)}$ ${r === 1 ? "degree" : "degrees"} Celsius per minute.`, 3, ans.sf(t), `The temperature is falling, so $T'(t) = ${num(-r)}$.`, "Draw the graph of the derivative on the GDC and find where it has this value.", `$t = ${sf(t)}$`),
    ] };
  });

  // ======== 5.2 ========
  L1("t5-vary-decreasing-from-curve", "interval-ends-from-curve", "graph", "5.2", ["increasing-decreasing-intervals"], "Read an interval from the graph of a function", ({ rng }) => {
    const { p, q, s, c } = until(() => { const p = rng.int(-4, 1), q = p + rng.pick([2, 3, 4]), s = rng.sign(), H = rng.pick([4, 6]), k = (s * 6 * H) / (q - p) ** 3, m = rng.int(-1, 1), b = (-k * (p + q)) / 2, c = [k / 3, b, k * p * q, 0]; c[3] = m - ev(c, (p + q) / 2); return q < 5 && { p, q, s, c }; }), dn = s > 0;
    return { params: {}, graph: { x: [-6, 6], y: [-7, 7], xStep: 1, yStep: 1, functions: [curve(c)], alt: "A curve with one highest and one lowest turning point at whole-number values of x" }, stem: `The graph shows the curve $y = f(x)$. The function is ${dn ? "decreasing" : "increasing"} for $a < x < b$ only.`, parts: [
      P("Write down the value of $a$.", 1, ans.int(p, mis(p, [ev(c, p), "Read the $x$-coordinate of the turning point, not its $y$-coordinate."])), `The curve goes ${dn ? "down" : "up"} from left to right between the two turning points.`, `The first turning point is at $x = ${p}$, so $a = ${p}$.`),
      P("Write down the value of $b$.", 1, ans.int(q), `The second turning point is at $x = ${q}$, so $b = ${q}$.`),
    ] };
  });
  L1("t5-vary-symbols-for-behaviour", "choose-symbol-statement", "words", "5.2", ["sign-at-point", "increasing-decreasing-intervals"], "Match a description of a curve with a statement about its derivative", ({ rng }) => {
    const a = rng.int(-6, 9), k = rng.pick([1, -1, 0]), o = (s, d, why) => O([d, s], `$f${d ? "'" : ""}(${a}) ${s > 0 ? "> 0" : s < 0 ? "< 0" : "= 0"}$`, why), v = rng.pick([1, -1]);
    const w = { 1: "increasing", [-1]: "decreasing" };
    const rest = [1, -1, 0].filter((s) => s !== k).map((s) => o(s, 1, s ? `This means that $f$ is ${w[s]} at this point.` : "This means that the tangent is horizontal at this point."));
    return { params: { k, a }, stem: k ? `A function $f$ is ${w[k]} at $x = ${a}$. The derivative is not zero at this point.` : `The tangent to the curve $y = f(x)$ at $x = ${a}$ is horizontal.`, parts: [
      P("Which statement must be true?", 1, ans.choice(rng, o(k, 1), [...rest, o(k || v, 0, `This is about the height of the curve at $x = ${a}$, not about its gradient.`)]), k ? `When a function is ${w[k]}, its gradient is ${k > 0 ? "positive" : "negative"}.` : "A horizontal tangent has gradient zero.", `The gradient at $x = ${a}$ is $f'(${a})$, so ${o(k, 1).text}.`),
    ] };
  });
  L1("t5-vary-sign-table-of-derivative", "interval-from-sign-table", "table", "5.2", ["sign-from-graph", "increasing-decreasing-intervals"], "Use a table of signs of the derivative", ({ rng }) => {
    const p = rng.int(-6, 2), q = p + rng.int(2, 7), s = rng.sign(), want = rng.sign(), T = (l, h) => (l === null ? `$x < ${h}$` : h === null ? `$x > ${l}$` : `$${l} < x < ${h}$`), sg = (v) => (v > 0 ? "positive" : "negative"), outer = s === want, u = outer ? O("out", `$x < ${p}$ and $x > ${q}$`) : O("in", T(p, q)), W = want > 0 ? "increasing" : "decreasing";
    const no = `The derivative must be ${sg(want)} on the whole of the interval.`;
    return { params: { p, q, s, want }, stem: `The function $f$ is defined for all real numbers. The table shows the sign of $f'(x)$. It is also given that $f'(${p}) = 0$ and $f'(${q}) = 0$.`, table: { head: ["Values of $x$", T(null, p), T(p, q), T(q, null)], rows: [["Sign of $f'(x)$", sg(s), sg(-s), sg(s)]] }, parts: [
      P(`For which values of $x$ is $f$ ${W}?`, 1, ans.choice(rng, u, [outer ? O("in", T(p, q), no) : O("out", `$x < ${p}$ and $x > ${q}$`, no), O("left", `$x < ${q}$`, no), O("right", `$x > ${p}$`, no)]), `$f$ is ${W} where $f'(x)$ is ${sg(want)}.`, `From the table, this is ${u.text}.`),
    ] };
  });
  L2("t5-vary-coefficients-from-interval", "b-and-c-from-interval", "equation", "5.2", ["parameter-for-monotonic", "increasing-decreasing-intervals"], "Find the coefficients of a cubic from where it decreases", ({ rng }) => {
    const { p, q } = until(() => { const p = rng.int(-5, 4), q = p + rng.pick([2, 4, 6, 8]); return p && q && p + q && { p, q }; }), s = rng.sign(), b = (-3 * (p + q)) / 2, c = 3 * p * q;
    return { params: { p, q, s }, stem: `The function $f$ is given by $f(x) = ${s < 0 ? "-" : ""}x^{3} + bx^{2} + cx$, where $b$ and $c$ are constants. The function is ${s > 0 ? "decreasing" : "increasing"} only for $${p} < x < ${q}$.`, parts: [
      P("Write down the smaller value of $x$ for which $f'(x) = 0$.", 1, ans.int(p), "The derivative changes sign at the ends of the interval, so it is zero there.", `The smaller value is $x = ${p}$.`),
      P("Find the value of $b$.", 2, ans.int(s * b), `$f'(x) = ${s * 3}x^{2} + 2bx + c$ has zeros $${p}$ and $${q}$, so $f'(x) = ${s * 3}${fmt.factor(p)}${fmt.factor(q)}$.`, `$f'(x) = ${poly([3 * s, 2 * s * b, s * c])}$`, `$2b = ${2 * s * b}$, so $b = ${s * b}$.`),
      P("Find the value of $c$.", 1, ans.int(s * c), `Compare the constant terms: $c = ${s * c}$`),
    ] };
  });
  L2("t5-vary-missing-half-of-solution", "find-missing-interval", "words", "5.2", ["increasing-decreasing-intervals"], "Find what is missing from a solution about an increasing function", ({ rng }) => {
    const { a, h, m } = until(() => { const a = rng.int(1, 3), h = rng.int(-3, 3), m = rng.int(1, 5); return h && h - m !== 0 && h + m !== 0 && { a, h, m }; }), n = rng.pick(["Lena", "Omar", "Priya", "Tom"]), c = [a, -3 * a * h, 3 * a * (h * h - m * m), rng.int(-9, 9)], p = h - m, q = h + m, kind = rng.pick(["part", "roots", "dir"]), [u, w] = kind === "roots" ? [-q, -p] : [p, q];
    return { params: { c, q, kind, u, w }, stem: `The function $f$ is given by $f(x) = ${poly(c)}$. ${n} is asked for all the values of $x$ for which $f$ is increasing. ${n} writes: $f'(x) = ${poly(D(c))}$. Then $f'(x) = 0$ when $x = ${u}$ or $x = ${w}$. So $f$ is increasing for ${kind === "part" ? `$x > ${w}$` : kind === "dir" ? `$${u} < x < ${w}$` : `$x < ${u}$ and for $x > ${w}$`}.`, parts: [
      P(`Which statement about ${n}'s solution is correct?`, 1, (() => { const o = [O("part", "All the steps are correct, but the answer is only part of the full answer.", kind === "roots" ? "Check the zeros first by substituting them into the derivative." : "The interval given is not part of the answer. Test a value inside it in the derivative."), O("deriv", "The derivative is wrong.", "Differentiate each term again and compare."), O("roots", "The derivative is correct, but the values where it is zero are wrong.", `Substitute $x = ${p}$ and $x = ${q}$ into the derivative to check.`), O("dir", "The values where the derivative is zero are correct, but the function is decreasing in the interval given.", kind === "roots" ? "Check the zeros first by substituting them into the derivative." : `Test a value greater than $${q}$ in the derivative. It is positive.`)]; return ans.choice(rng, o.find((x) => x.value === kind), o.filter((x) => x.value !== kind)); })(), "Each term of the derivative is correct.", `$f'(x) = ${coef(3 * a, "")}${fmt.factor(p)}${fmt.factor(q)}$, so it is zero when $x = ${p}$ or $x = ${q}$.`, kind === "roots" ? `The values $${u}$ and $${w}$ have the wrong signs.` : "The graph of $y = f'(x)$ is a parabola that opens upwards, so $f'(x) > 0$ on both sides of its zeros and $f'(x) < 0$ between them.", ...(kind === "roots" ? [] : [kind === "part" ? "One of the two sides is missing from the answer." : "The answer gives the interval between the zeros, where the function is decreasing."])),
      P("The function is increasing for $x < k$. Find the greatest possible value of $k$.", 2, ans.int(p), `$f'(x)$ is positive to the left of its smaller zero, and negative between the zeros.`, `So $f$ is increasing for $x < ${p}$, and $k = ${p}$.`),
    ] };
  });
  L4("t5-vary-fall-then-rise", "time-decrease-stops", "words", "5.2", ["increasing-decreasing-intervals"], "Find when a quantity stops decreasing and when it recovers", ({ rng }) => {
    const [w, u] = rng.pick([["The number of fish in a lake, $N$ hundred,", "months"], ["The value of a painting, $N$ thousand euros,", "years"], ["The depth of water in a well, $N$ metres,", "weeks"], ["The number of users of an app, $N$ thousand,", "months"]]), g = until(() => { const A = rng.int(8, 40), k = rng.pick([0.2, 0.25, 0.3, 0.35, 0.4, 0.5]), b = rng.int(3, 20) / 10, f = (t) => A * Math.exp(-k * t) + b * t, t0 = Math.log((A * k) / b) / k; return t0 > 2 && t0 < 12 && { A, k, b, f, t0, t1: solve((t) => f(t) - A, t0, 200) }; });
    return { params: { A: g.A, k: g.k, b: g.b }, stem: `${w} is modelled by $N(t) = ${g.A}\\mathrm{e}^{-${num(g.k)}t} + ${coef(g.b, "t")}$, where $t$ is the time in ${u}, $t \\ge 0$. The model shows that $N$ decreases at first and then increases.`, parts: [
      P(`Find the time, in ${u}, at which $N$ stops decreasing.`, 3, ans.sf(g.t0), "$N$ is decreasing while $N'(t) < 0$, so find where $N'(t) = 0$.", "Use the GDC to find the minimum point of the graph of $N$, or the zero of the graph of its derivative.", `$t = ${sf(g.t0)}$`),
      P("Find the least value of $N$.", 1, ans.sf(g.f(g.t0)), `$N(${sf(g.t0, 5)}) = ${sf(g.f(g.t0))}$`),
      P(`Find the time, in ${u}, at which $N$ is again equal to its value at $t = 0$.`, 2, ans.sf(g.t1), `$N(0) = ${g.A}$`, `The positive solution of $N(t) = ${g.A}$ is $t = ${sf(g.t1)}$.`),
    ] };
  });

  // ======== 5.3 ========
  L1("t5-vary-fraction-as-power", "rewrite-as-power", "equation", "5.3", ["negative-powers"], "Write a fraction as a power before differentiating", ({ rng }) => {
    const n = rng.int(2, 6), a = rng.int(2, 9), d = rng.bool() ? 1 : rng.pick([2, 3, 5, 7].filter((k) => gcd(a, k) === 1)), A = frac(a, d), o = (c, p, why, t) => O([c, p], `$${t || `${c === a / d ? A : frac(d === 1 ? 1 : a * d, d === 1 ? a : 1)}x^{${p}}`}$`, why);
    return { params: { a, d, n }, stem: `A student wants to differentiate $f(x) = \\dfrac{${a}}{${d === 1 ? "" : d}x^{${n}}}$, for $x \\ne 0$. The first step is to write $f(x)$ in the form $kx^{m}$.`, parts: [
      P("Which form is correct?", 1, ans.choice(rng, o(a / d, -n), [o(a / d, n, "Moving a power of $x$ from the bottom of a fraction to the top changes the sign of the power."), o(d === 1 ? 1 / a : a * d, -n, d === 1 ? `The number $${a}$ is on the top of the fraction, so it stays there.` : `Only $x^{${n}}$ moves to the top. The number $${d}$ stays on the bottom.`), O([(a / d) * -n, -n - 1], `$${frac(-a * n, d)}x^{${-n - 1}}$`, "This is the derivative, which is the next step.")]), `$\\dfrac{1}{x^{${n}}} = x^{${-n}}$`, `$f(x) = ${A}x^{${-n}}$`),
    ] };
  });
  L1("t5-vary-find-wrong-term", "wrong-term-in-derivative", "equation", "5.3", ["power-rule"], "Find the mistake in a derivative", ({ rng }) => {
    const a = rng.int(2, 6), b = rng.int(2, 9), c = rng.int(2, 9), d = rng.int(2, 12), n = rng.int(4, 6), s = [rng.sign(), rng.sign(), rng.sign()], T = [[a, n], [s[0] * b, 2], [s[1] * c, 1], [s[2] * d, 0]], ok = T.map(([k, p]) => [k * p, p - 1]), i = rng.int(0, 3), bad = [[[a, n - 1], "The number in front must also be multiplied by the power."], [[2 * s[0] * b, 2], "The power must go down by one."], [[s[1] * c, 1], `The derivative of $${coef(s[1] * c, "x")}$ is the number $${s[1] * c}$.`], [[s[2] * d, 0], "The derivative of a constant is zero."]][i];
    const mono = ([k, p]) => coef(k, p === 0 ? "" : p === 1 ? "x" : `x^{${p}}`), show = (l) => fmt.expr(l.map(([k, p]) => [k, p === 0 ? "" : p === 1 ? "x" : `x^{${p}}`])), got = ok.map((t, j) => (j === i ? bad[0] : t)), nm = rng.pick(["Eva", "Karim", "Yuki", "Luca"]), shown = got.filter((t) => t[0]);
    return { params: { T, got }, stem: `${nm} differentiates $f(x) = ${show(T)}$ and writes $f'(x) = ${show(shown)}$. Exactly one term of $f(x)$ has been differentiated incorrectly.`, parts: [
      P("Which term of $f(x)$ has been differentiated incorrectly?", 1, ans.choice(rng, O(T[i][1], `$${mono(T[i])}$`), T.map((t, j) => O(t[1], `$${mono(t)}$`, t[1] ? `The derivative of this term is $${mono(ok[j])}$, which is correct in the answer.` : "The derivative of this term is $0$, so it is correct that it does not appear.")).filter((_, j) => j !== i)), bad[1], `The correct derivative is $${show(ok.filter((t) => t[0]))}$.`),
    ] };
  });
  L1("t5-vary-power-backwards", "a-and-n-from-derivative", "equation", "5.3", ["power-rule", "unknown-coefficients"], "Find the original power from its derivative", ({ rng }) => {
    const a = rng.nonzero(-7, 9), n = rng.pick([-4, -3, -2, 3, 4, 5, 6, 7]);
    return { params: { b: a * n, m: n - 1 }, stem: `The function $f$ is given by $f(x) = ax^{n}$${n < 0 ? ", for $x \\ne 0$" : ""}, where $a$ and $n$ are constants. Its derivative is $f'(x) = ${coef(a * n, `x^{${n - 1}}`)}$.`, parts: [
      P("Find the value of $n$.", 1, ans.int(n, mis(n, [n - 2, "Differentiating lowers the power by one, so the original power is one more."])), "Differentiating lowers the power by one.", `$n - 1 = ${n - 1}$, so $n = ${n}$.`),
      P("Find the value of $a$.", 1, ans.int(a), "Differentiating multiplies by the power.", `$${n}a = ${a * n}$, so $a = ${a}$.`),
    ] };
  });
  L2("t5-vary-expand-then-differentiate", "coefficients-after-expanding", "equation", "5.3", ["power-rule", "gradient-at-point"], "Expand brackets before differentiating", ({ rng }) => {
    const { a, b, c, k } = until(() => { const a = rng.int(1, 4), b = rng.nonzero(-5, 5), c = rng.nonzero(-6, 6), k = rng.nonzero(-3, 3); return a * c + b && { a, b, c, k }; }), sq = rng.bool(0.35), e = sq ? [1, 2 * b, b * b, 0] : [a, a * c + b, b * c, 0], f = D(e), t = sq ? `x(x ${signed(b)})^{2}` : `x(${lin(a, b)})(x ${signed(c)})`;
    return { params: { a, b, c, k, sq }, stem: `The function $f$ is given by $f(x) = ${t}$. Its derivative can be written as $f'(x) = px^{2} + qx + r$, where $p$, $q$ and $r$ are integers.`, parts: [
      P("Find the value of $q$.", 2, ans.int(f[1]), `Expand first: $f(x) = ${poly(e)}$`, `$f'(x) = ${poly(f)}$, so $q = ${f[1]}$.`),
      P("Write down the value of $r$.", 1, ans.int(f[2]), `From the derivative, $r = ${f[2]}$.`),
      P(`Find the gradient of the curve $y = f(x)$ at $x = ${k}$.`, 1, ans.int(ev(f, k)), `$f'(${k}) = ${f[0]}(${k})^{2} ${signed(f[1])}(${k}) ${signed(f[2])} = ${ev(f, k)}$`),
    ] };
  });
  L2("t5-vary-rate-of-geometric-formula", "rate-with-respect-to-radius", "words", "5.3", ["power-rule", "gradient-at-point", "point-with-given-gradient"], "Differentiate a formula for an area or a volume", ({ rng }) => {
    const h = rng.int(2, 9), [t, L, u, tex, n, c, d] = rng.pick([["The volume of a sphere with radius $r$ centimetres is $V$ cubic centimetres, where $V = \\dfrac{4}{3}\\pi r^{3}$.", "V", "r", "\\dfrac{4}{3}\\pi r^{3}", 3, 4, 3], ["The surface area of a sphere with radius $r$ centimetres is $A$ square centimetres, where $A = 4\\pi r^{2}$.", "A", "r", "4\\pi r^{2}", 2, 4, 1], [`The volume of a cylinder with radius $r$ centimetres and height $${h}$ centimetres is $V$ cubic centimetres, where $V = ${h}\\pi r^{2}$.`, "V", "r", `${h}\\pi r^{2}`, 2, h, 1], ["The volume of a cone with radius $r$ centimetres and height $r$ centimetres is $V$ cubic centimetres, where $V = \\dfrac{1}{3}\\pi r^{3}$.", "V", "r", "\\dfrac{1}{3}\\pi r^{3}", 3, 1, 3]]), k = (c * n) / d, r0 = rng.int(2, 9), r1 = until(() => { const v = rng.int(2, 12); return v !== r0 && v; }), D1 = `${k === 1 ? "" : k}\\pi r${n === 3 ? "^{2}" : ""}`, val = (r) => k * r ** (n - 1);
    return { params: { c, d, n, r0, N: val(r1) }, stem: t, parts: [
      P(`Find the value of $\\dfrac{\\mathrm{d}${L}}{\\mathrm{d}${u}}$ when $r = ${r0}$. Give your answer as a multiple of $\\pi$.`, 2, ans.exact(val(r0) * Math.PI, `${val(r0)}\\pi`, mis(val(r0) * Math.PI, [((c * r0 ** n) / d) * Math.PI, "That is the value of the formula itself. Differentiate first."])), `$\\dfrac{\\mathrm{d}${L}}{\\mathrm{d}r} = ${D1}$`, `When $r = ${r0}$ this is $${val(r0)}\\pi$.`),
      P(`Find the value of $r$ for which $\\dfrac{\\mathrm{d}${L}}{\\mathrm{d}${u}} = ${val(r1)}\\pi$.`, 2, ans.int(r1), `$${D1} = ${val(r1)}\\pi$`, n === 3 ? `$r^{2} = ${r1 * r1}$ and $r$ is positive, so $r = ${r1}$.` : `$r = ${r1}$`),
    ] };
  });
  L4("t5-vary-equal-gradients-two-curves", "x-where-gradients-match", "equation", "5.3", ["negative-powers", "point-with-given-gradient", "gradient-at-point"], "Find where two curves have equal gradients", ({ rng }) => {
    const g = until(() => { const a = rng.int(3, 15) / 10, b = rng.int(15, 95) / 10, c = rng.int(10, 90) / 10, n = rng.int(1, 2), h = (x) => 3 * a * x * x - b + (n * c) / x ** (n + 1); let r = [], u = h(0.05); for (let x = 0.06; x < 8; x += 0.01) { const v = h(x); if (u * v < 0) r.push(solve(h, x - 0.01, x)); u = v; } return r.length === 2 && r[1] - r[0] > 0.3 && r[0] > 0.3 && { a, b, c, n, r }; }), { a, b, c, n, r } = g, f = (x) => a * x ** 3 - b * x, k = (x) => c / x ** n, x0 = rng.pick([1.5, 2.5]), pw = n === 1 ? "x" : "x^{2}", d = Math.abs(f(r[1]) - k(r[1]));
    return { params: { a, b, c, n, x0 }, stem: `Two curves have equations $y = f(x)$ and $y = g(x)$, where $f(x) = ${coef(a, "x^{3}")} - ${coef(b, "x")}$ and $g(x) = \\dfrac{${num(c)}}{${pw}}$, for $x > 0$.`, parts: [
      P(`Find $f'(${x0})$.`, 2, ans.sf(3 * a * x0 * x0 - b), `$f'(x) = ${num(dd(3 * a))}x^{2} - ${num(b)}$`, `$f'(${x0}) = ${sf(3 * a * x0 * x0 - b)}$`),
      P("The two curves have the same gradient for two values of $x$. Find the larger of these values.", 3, ans.sf(r[1], 3, mis(r[1], [r[0], "That is the smaller value."])), `$g'(x) = -\\dfrac{${num(dd(n * c))}}{x^{${n + 1}}}$`, `Solve $${num(dd(3 * a))}x^{2} - ${num(b)} = -\\dfrac{${num(dd(n * c))}}{x^{${n + 1}}}$ on the GDC: $x = ${sf(r[0])}$ or $x = ${sf(r[1])}$`, `The larger value is $${sf(r[1])}$.`),
      P("Find the vertical distance between the two curves at this larger value of $x$.", 2, ans.sf(d), `$f(${sf(r[1], 5)}) = ${sf(f(r[1]), 5)}$ and $g(${sf(r[1], 5)}) = ${sf(k(r[1]), 5)}$`, `The distance is $${sf(d)}$.`),
    ] };
  });

  // ======== 5.4 ========
  L1("t5-vary-gradient-of-normal", "normal-gradient-from-derivative", "equation", "5.4", ["normal-equation", "parallel-or-perpendicular"], "Find the gradient of a normal", ({ rng }) => {
    const { n, d } = until(() => { const d = rng.int(1, 5), n = rng.nonzero(-7, 7); return gcd(n, d) === 1 && !(d === 1 && Math.abs(n) === 1) && { n, d }; }), a = rng.int(-4, 8);
    return { params: { n, d }, stem: `For the curve $y = f(x)$ it is given that $f'(${a}) = ${frac(n, d)}$.`, parts: [
      P(`Write down the gradient of the tangent to the curve at $x = ${a}$.`, 1, ans.frac(n, d), "The derivative is the gradient of the tangent."),
      P(`Find the gradient of the normal to the curve at $x = ${a}$.`, 1, ans.frac(-d, n, mis(-d / n, [d / n, "Change the sign as well."], [-n / d, "Turn the fraction upside down as well."])), "The normal is perpendicular to the tangent, so the product of the two gradients is $-1$.", `The gradient of the normal is $${frac(-d, n)}$.`),
    ] };
  });
  L1("t5-vary-choose-tangent", "tangent-equation-from-values", "equation", "5.4", ["tangent-equation"], "Choose the equation of a tangent from two facts", ({ rng }) => {
    const { a, b, m } = until(() => { const a = rng.nonzero(-5, 7), b = rng.nonzero(-9, 9), m = rng.nonzero(-6, 6); return Math.abs(a) !== Math.abs(b) && Math.abs(m) > 1 && b !== m && a !== m && b !== m * a && { a, b, m }; }), T = (x, y, k) => `$y ${signed(-y)} = ${k}(x ${signed(-x)})$`, o = (x, y, k, why) => O([k, y - k * x], T(x, y, k), why);
    return { params: { a, b, m }, stem: `For the curve $y = f(x)$ it is given that $f(${a}) = ${b}$ and $f'(${a}) = ${m}$.`, parts: [
      P(`Which equation is the equation of the tangent to the curve at $x = ${a}$?`, 1, ans.choice(rng, o(a, b, m), [o(b, a, m, "The coordinates of the point are the wrong way round."), o(a, m, b, "The gradient and the $y$-coordinate are the wrong way round."), o(-a, -b, m, "The signs of the coordinates are wrong. Use $y - y_{1} = m(x - x_{1})$.")]), `The curve passes through $${pt(a, b)}$ and the gradient there is $${m}$.`, `Substitute into $y - y_{1} = m(x - x_{1})$ to get ${T(a, b, m)}.`),
    ] };
  });
  L1("t5-vary-lines-at-turning-point", "horizontal-and-vertical-lines", "words", "5.4", ["vertical-horizontal-tangent"], "Write the tangent and the normal at a turning point", ({ rng }) => {
    const { a, b } = until(() => { const a = rng.nonzero(-9, 9), b = rng.nonzero(-12, 12); return a !== b && { a, b }; }), w = rng.pick(["maximum", "minimum"]);
    return { params: { a, b }, stem: `A smooth curve has a local ${w} point at $${pt(a, b)}$. The tangent at this point has equation $y = c$ and the normal at this point has equation $x = d$.`, parts: [
      P("Write down the value of $c$.", 1, ans.int(b, mis(b, [a, "A horizontal line has a fixed value of $y$."])), `At a local ${w} point the tangent is horizontal, and it passes through $${pt(a, b)}$.`, `Its equation is $y = ${b}$, so $c = ${b}$.`),
      P("Write down the value of $d$.", 1, ans.int(a), `The normal is vertical and passes through $${pt(a, b)}$.`, `Its equation is $x = ${a}$, so $d = ${a}$.`),
    ] };
  });
  L1("t5-vary-which-line-is-normal", "normal-from-tangent", "graph", "5.4", ["normal-equation", "parallel-or-perpendicular"], "Choose the normal when the tangent is known", ({ rng }) => {
    const { a, b, n, d } = until(() => { const [n, d] = rng.pick([[2, 1], [-2, 1], [3, 1], [-3, 1], [1, 2], [-1, 2], [1, 3], [-1, 3]]), a = rng.int(-3, 3), b = rng.int(-3, 3), c = b - (n * a) / d, e = b + (d * a) / n; return Number.isInteger(c) && Number.isInteger(e) && c && e && Math.abs(c) < 7 && Math.abs(e) < 7 && c !== e && a && { a, b, n, d }; });
    const L = (p, q, why) => { const c = b - (p * a) / q, C = Number.isInteger(c) ? c : (b * q - p * a); return O([p / q, c], `$y = ${Math.abs(q) === 1 ? coef(p * q, "x") : `${frac(p, q)}x`} ${Number.isInteger(c) ? signed(C) : (C * q > 0 ? "+ " : "- ") + frac(Math.abs(C), Math.abs(q))}$`, why); }, k = 0.15 * rng.sign();
    // a parabola that touches the tangent at the point
    const cc = [k, n / d - 2 * k * a, b - (n * a) / d + k * a * a];
    const right = L(-d, n), c0 = b - (n * a) / d;
    return { params: { a, b, n, d }, graph: { x: [-7, 7], y: [-7, 7], xStep: 1, yStep: 1, functions: [curve(cc), curve([n / d, c0], { dashed: true })], points: [{ x: a, y: b, label: "A" }], alt: "A curve with a dashed tangent at a labelled point A" }, stem: `The graph shows a curve and, as a dashed line, its tangent at the point $\\mathrm{A}${pt(a, b)}$. The equation of the tangent is $y = ${d === 1 ? coef(n, "x") : `${frac(n, d)}x`} ${signed(c0)}$.`, parts: [
      P("Which is the equation of the normal to the curve at $\\mathrm{A}$?", 1, ans.choice(rng, right, [L(d, n, "The product of the gradients of the tangent and the normal must be $-1$."), L(-n, d, "Changing the sign is not enough. The gradient must also be turned upside down."), O([-d / n, c0], right.text.replace(/ [+-] \S+\$$/, ` ${signed(c0)}$`), "The gradient is correct, but this line does not pass through $\\mathrm{A}$.")]), `The gradient of the tangent is $${frac(n, d)}$, so the gradient of the normal is $${frac(-d, n)}$.`, `The normal must also pass through $${pt(a, b)}$, so its equation is ${right.text}.`),
    ] };
  });
  L2("t5-vary-tangent-through-two-points", "derivative-then-normal", "words", "5.4", ["read-from-tangent", "normal-equation", "tangent-equation"], "Use a second point on the tangent", ({ rng }) => {
    const { a, b, m, p } = until(() => { const m = rng.pick([-4, -3, -2, 2, 3, 4]), a = m * rng.nonzero(-2, 2), b = rng.int(-6, 9), p = rng.nonzero(1, 5) * rng.sign(); return a + p !== 0 && { a, b, m, p }; }), n0 = b + a / m, B = b + m * p;
    return { params: { a, b, p: a + p, B }, stem: `The tangent to the curve $y = f(x)$ at the point $\\mathrm{A}${pt(a, b)}$ also passes through the point $\\mathrm{B}${pt(a + p, B)}$.`, parts: [
      P(`Find $f'(${a})$.`, 2, ans.int(m, mis(m, [1 / m, "Divide the change in $y$ by the change in $x$."])), `$f'(${a})$ is the gradient of the tangent, which passes through both points.`, `$\\dfrac{${B} - ${paren(b)}}{${a + p} - ${paren(a)}} = ${m}$`),
      P("The normal to the curve at $\\mathrm{A}$ crosses the $y$-axis at $(0,\\, k)$. Find the value of $k$.", 2, ans.int(n0), `The gradient of the normal is $${frac(-1, m)}$.`, `$y - ${paren(b)} = ${frac(-1, m)}\\left(0 - ${paren(a)}\\right)$`, `$k = ${n0}$`),
    ] };
  });
  L2("t5-vary-two-tangents-meet", "meeting-point-of-tangents", "equation", "5.4", ["tangent-equation", "tangent-gradient"], "Find where two tangents to a parabola meet", ({ rng }) => {
    const { b, c, p, q, a } = until(() => { const a = rng.pick([1, 1, 2, -1]), b = rng.int(-6, 6), c = rng.int(-6, 8), p = rng.int(-4, 3), q = p + rng.pick([2, 4, 6]); return 2 * a * p + b && 2 * a * q + b && { a, b, c, p, q }; }), T = (t) => [2 * a * t + b, c - a * t * t], [m1, k1] = T(p), [m2, k2] = T(q), X = (p + q) / 2;
    return { params: { a, b, c, p, q }, stem: `The tangent to the curve $y = ${poly([a, b, c])}$ at the point where $x = ${p}$ has equation $y = ${lin(m1, k1)}$. The tangent at the point where $x = ${q}$ has equation $y = mx + k$.`, parts: [
      P("Find the value of $m$.", 1, ans.int(m2), `$\\dfrac{\\mathrm{d}y}{\\mathrm{d}x} = ${lin(2 * a, b)}$`, `When $x = ${q}$, $m = ${m2}$.`),
      P("Find the value of $k$.", 1, ans.int(k2), `When $x = ${q}$, $y = ${ev([a, b, c], q)}$.`, `$${ev([a, b, c], q)} = ${m2}(${q}) + k$, so $k = ${k2}$.`),
      P("Find the $x$-coordinate of the point where the two tangents meet.", 2, ans.int(X), `$${lin(m1, k1)} = ${lin(m2, k2)}$`, `$${coef(m1 - m2, "x")} = ${k2 - k1}$, so $x = ${X}$.`),
    ] };
  });
  L3("t5-vary-tangent-through-origin", "contact-point", "equation", "5.4", ["tangency-condition", "tangent-equation"], "Find the point where a tangent through the origin touches a curve", ({ rng }) => {
    const cubic = rng.bool(0.4), { a, b, t } = until(() => { const a = rng.int(1, cubic ? 2 : 4), b = rng.nonzero(-7, 7), t = rng.int(1, cubic ? 3 : 5); return (cubic ? 3 : 2) * a * t ** (cubic ? 2 : 1) + b && { a, b, t }; }), k = cubic ? 2 * a * t ** 3 : a * t * t, n = cubic ? 3 : 2, c = cubic ? [a, 0, b, k] : [a, b, k], m = ev(D(c), t);
    return { params: { c }, stem: `The curve $C$ has equation $y = ${poly(c)}$. The tangent to $C$ at the point $\\mathrm{A}$ passes through the origin. The $x$-coordinate of $\\mathrm{A}$ is $t$, where $t > 0$.`, parts: [
      P("Find the value of $t$.", 4, ans.int(t), `$\\dfrac{\\mathrm{d}y}{\\mathrm{d}x} = ${poly(D(c))}$`, "The line from the origin to $\\mathrm{A}$ is the tangent, so its gradient is equal to the derivative at $\\mathrm{A}$.", `$\\dfrac{${poly(c, "t")}}{t} = ${poly(D(c), "t")}$`, `$${poly(c, "t")} = ${coef(n * a, `t^{${n}}`)} ${b === 1 ? "+ t" : b === -1 ? "- t" : signed(b) + "t"}$, so $${a * (n - 1) === 1 ? "" : a * (n - 1)}t^{${n}} = ${k}$.`, `$t = ${t}$`),
      P("Find the gradient of this tangent.", 1, ans.int(m), `When $x = ${t}$, $\\dfrac{\\mathrm{d}y}{\\mathrm{d}x} = ${m}$.`),
      P("Find the $y$-coordinate of $\\mathrm{A}$.", 1, ans.int(m * t), `$\\mathrm{A}$ is on the line $y = ${coef(m, "x")}$, so $y = ${m * t}$.`),
    ] };
  });
  L4("t5-vary-normal-cuts-curve-again", "second-meeting-point", "equation", "5.4", ["normal-equation", "tangent-meets-axes-or-curve"], "Find where a normal meets the curve again", ({ rng }) => {
    const g = until(() => { const a = rng.int(2, 9) / 10, b = -rng.int(5, 40) / 10, c = rng.int(-20, 40) / 10, p = rng.pick([1, 2, 3, 4, 5]), m = dd(2 * a * p + b); if (Math.abs(m) < 0.25 || Math.abs(m) === 1 || Math.abs(m) > 3 || !c) return 0; const y = ev([a, b, c], p), k = y + p / m, q = -(b + 1 / m) / a - p; return Math.abs(q) < 12 && Math.abs(q - p) > 1 && Math.abs(q) > 0.2 && { a, b, c, p, m, y: dd(y), k, q }; }), { a, b, c, p, m, y, k, q } = g, y2 = ev([a, b, c], q), d = Math.hypot(q - p, y2 - y);
    return { params: { a, b, c, p }, stem: `The curve $C$ has equation $y = ${poly([a, b, c])}$. The point $\\mathrm{A}$ on $C$ has $x$-coordinate $${p}$.`, parts: [
      P("Find the gradient of the normal to $C$ at $\\mathrm{A}$.", 2, ans.sf(-1 / m, 3, mis(-1 / m, [m, "That is the gradient of the tangent."])), `$\\dfrac{\\mathrm{d}y}{\\mathrm{d}x} = ${lin(dd(2 * a), b)}$, which is $${num(m)}$ when $x = ${p}$.`, `The gradient of the normal is $-\\dfrac{1}{${num(m)}} = ${sf(-1 / m)}$.`),
      P("The normal at $\\mathrm{A}$ meets $C$ again at the point $\\mathrm{B}$. Find the $x$-coordinate of $\\mathrm{B}$.", 3, ans.sf(q), `At $\\mathrm{A}$, $y = ${num(y)}$, so the normal is $y - ${paren(y)} = -\\dfrac{1}{${num(m)}}(x - ${p})$.`, "Find where this line meets the curve, using the GDC.", `The other intersection is at $x = ${sf(q)}$.`),
      P("Find the length of $\\mathrm{AB}$.", 2, ans.sf(d), `$\\mathrm{B}$ is approximately $${pt(sf(q, 5), sf(y2, 5))}$.`, `$\\mathrm{AB} = \\sqrt{(${sf(q, 5)} - ${p})^{2} + (${sf(y2, 5)} - ${paren(y)})^{2}} = ${sf(d)}$`),
    ] };
  });
  L4("t5-vary-leaving-along-tangent", "landing-point-of-tangent", "words", "5.4", ["tangent-equation", "tangent-gradient", "tangent-meets-axes-or-curve"], "Follow a tangent from a curved track to the ground", ({ rng }) => {
    const g = until(() => { const a = rng.int(3, 12) / 100, X = rng.int(9, 16), h = rng.int(5, 15) / 10, b = -Number((2 * a * X).toFixed(2)), c = Number((h + a * X * X).toFixed(1)), p = rng.int(2, 6), m = dd(2 * a * p + b), y = dd(ev([a, b, c], p)); return m < -0.3 && m > -1.8 && y > 2 && ev([a, b, c], -b / (2 * a)) > 0.3 && { a, b, c, p, m, y }; }), { a, b, c, p, m, y } = g, th = (Math.atan(-m) * 180) / Math.PI, x = p - y / m;
    const [t, w, unit] = rng.pick([["The side view of a slide at a water park", "A straight cable runs", "metres"], ["The side view of a ramp for toy cars", "A laser beam shines", "decimetres"], ["The side view of a dry ski slope", "A straight wire runs", "metres"]]);
    return { params: { a, b, c, p }, stem: `${t} is modelled by the curve $y = ${poly([a, b, c])}$ for $0 \\le x \\le ${Math.floor(-b / (2 * a))}$, where $x$ is the horizontal distance and $y$ is the height above the ground, both in ${unit}. ${w} along the tangent to the curve at the point $\\mathrm{A}$, where $x = ${p}$, down to the ground.`, parts: [
      P("Find the size of the acute angle between the tangent and the horizontal, in degrees.", 3, ans.sf(th), `$\\dfrac{\\mathrm{d}y}{\\mathrm{d}x} = ${lin(dd(2 * a), b)}$, which is $${num(m)}$ when $x = ${p}$.`, `$\\tan \\theta = ${num(-m)}$`, `$\\theta = ${sf(th)}^{\\circ}$`),
      P(`Find the height of $\\mathrm{A}$ above the ground, in ${unit}.`, 1, ans.sf(y), `When $x = ${p}$, $y = ${num(y)}$${num(y) === sf(y) ? "" : `, which is $${sf(y)}$ to three significant figures`}.`),
      P("Find the value of $x$ at the point where the tangent meets the ground.", 2, ans.sf(x), `The tangent is $y - ${num(y)} = ${num(m)}(x - ${p})$. Put $y = 0$.`, `$x = ${p} + \\dfrac{${num(y)}}{${num(-m)}} = ${sf(x)}$`),
    ] };
  });

  // ======== 5.5 ========
  L1("t5-vary-not-an-antiderivative", "odd-one-out", "equation", "5.5", ["antidiff-power"], "Find the function that is not an antiderivative", ({ rng }) => {
    const n = rng.int(2, 5), a = rng.int(2, 6), c = a * n, k = rng.int(1, 9), j = rng.int(1, 5), X = `x^{${n}}`, wrong = rng.pick([[[c, n], `${c}${X}`], [[c * (n - 1), n - 2], coef(c * (n - 1), n === 2 ? "" : n === 3 ? "x" : `x^{${n - 2}}`)], [[a, n + 1], `${a}x^{${n + 1}}`]]);
    const w = (t) => `Differentiate it: the result is $${c}x${n === 2 ? "" : `^{${n - 1}}`}$. ${t}`;
    return { params: { a: a, n }, stem: `Four functions are given. Three of them have derivative $${c}x${n === 2 ? "" : `^{${n - 1}}`}$.`, parts: [
      P(`Which function does not have derivative $${c}x${n === 2 ? "" : `^{${n - 1}}`}$?`, 1, ans.choice(rng, O([wrong[0][0], wrong[0][1], 0], `$${wrong[1]}$`), [O([a, n, k], `$${a}${X} + ${k}$`, w("The constant disappears.")), O([a, n, -k], `$${a}${X} - ${k}$`, w("The constant disappears.")), O([a, n, a * j], `$${a}(${X} + ${j})$`, w("Expand the bracket first."))]), `The antiderivatives of $${c}x${n === 2 ? "" : `^{${n - 1}}`}$ all have the form $${a}${X} + C$.`, `$${wrong[1]}$ does not have this form.`),
    ] };
  });
  L1("t5-vary-integral-from-shape", "area-of-trapezium", "graph", "5.5", ["area-expression", "definite-integral-gdc"], "Find an integral from the area of a simple shape", ({ rng }) => {
    const { m, c, a, b } = until(() => { const m = rng.pick([0, 0.5, 1, 2, -0.5, -1]), c = rng.int(1, 8), a = rng.int(0, 3), b = a + rng.int(2, 6), u = m * a + c, v = m * b + c; return b < 9 && u >= 0 && v >= 0 && u + v > 1 && u < 10 && v < 10 && Number.isInteger(u) && Number.isInteger(v) && { m, c, a, b }; }), u = m * a + c, v = m * b + c, A = ((u + v) * (b - a)) / 2;
    return { params: { a, b }, graph: { x: [0, 10], y: [0, 10], xStep: 1, yStep: 1, functions: [curve([m, c], { domain: [0, 10] })], regions: [{ x: [a, b], fn: 0 }], alt: "A straight line with the region between it and the horizontal axis shaded" }, stem: `The graph shows the straight line $y = f(x)$. The shaded region is between the line and the $x$-axis, from $x = ${a}$ to $x = ${b}$.`, parts: [
      P(`Find the value of $${int(a, b, "f(x)")}$.`, 2, ans.dec(A), "The line is above the $x$-axis, so the integral is equal to the shaded area.", u === v ? `The region is a rectangle: $${b - a} \\times ${u} = ${num(A)}$` : u && v ? `The region is a trapezium with parallel sides $${u}$ and $${v}$ and width $${b - a}$.` : `The region is a triangle with base $${b - a}$ and height $${u + v}$.`, ...(u === v ? [] : [u && v ? `$\\dfrac{1}{2}(${u} + ${v}) \\times ${b - a} = ${num(A)}$` : `$\\dfrac{1}{2} \\times ${b - a} \\times ${u + v} = ${num(A)}$`])),
    ] };
  });
  L1("t5-vary-integral-for-region", "choose-area-expression", "graph", "5.5", ["area-expression"], "Choose the integral that gives a shaded area", ({ rng }) => {
    const p = rng.int(-3, 1), q = p + rng.int(3, 5), k = q - p > 4 ? 1 : rng.pick([1, 2]), c = [-k, k * (p + q), -k * p * q], top = -k * p * q, part = p < 0 && q > 0 && rng.bool(), a = part ? 0 : p, f = poly(c), H = (k * (q - p) ** 2) / 4, bad = part ? p : q > 0 && p !== 0 ? 0 : p - 1, o = (l, h, g, neg, why) => O([l, h, g, neg], `$${neg ? "-" : ""}${int(l, h, g ? `\\left(${poly(D(c))}\\right)` : `\\left(${f}\\right)`)}$`, why);
    return { params: { c, a, q }, graph: { x: [-5, 7], y: [-3, Math.ceil(H) + 1], xStep: 1, yStep: 1, functions: [curve(c)], regions: [{ x: [a, q], fn: 0 }], alt: "A parabola that opens downwards with a shaded region between it and the horizontal axis" }, stem: `The graph shows the curve $y = ${f}$, which crosses the $x$-axis at $x = ${p}$ and $x = ${q}$. The shaded region is bounded by the curve${part ? ", the $y$-axis" : ""} and the $x$-axis${part ? ", with $x \\ge 0$" : ""}.`, parts: [
      P("Which integral gives the area of the shaded region?", 1, ans.choice(rng, o(a, q, 0, 0), [o(bad, q, 0, 0, `The shaded region starts at $x = ${a}$.`), o(a, q, 1, 0, "This integrates the derivative. The area needs the function itself."), part ? o(0, top, 0, 0, `$${top}$ is where the curve crosses the $y$-axis. The limits must be $x$-values.`) : o(a, q, 0, 1, "The region is above the $x$-axis, so no change of sign is needed.")]), `The region goes from $x = ${a}$ to $x = ${q}$, and it is above the $x$-axis.`, `The area is $${int(a, q, `\\left(${f}\\right)`)}$.`),
    ] };
  });
  L2("t5-vary-amount-from-rate", "total-from-rate", "words", "5.5", ["total-change-from-rate", "boundary-condition"], "Find an amount from its rate of change", ({ rng }) => {
    const [s, w, u, tt] = rng.pick([["Water flows into a tank.", "volume of water in the tank", "litres", "minutes"], ["Sand falls onto a pile.", "mass of the pile", "kilograms", "minutes"], ["A large balloon is filled with gas.", "volume of the gas", "litres", "seconds"], ["A lake fills after heavy rain.", "depth of the lake", "centimetres", "days"]]), a = rng.int(1, 3), b = rng.int(0, 4), c = rng.int(2, 9), T = rng.int(2, 5), V0 = rng.int(5, 60), R = [3 * a, 2 * b, c], F = [a, b, c, 0], tot = ev(F, T);
    return { params: { R, T, V0 }, stem: `${s} The rate of change of the ${w}, in ${u} per ${tt.slice(0, -1)}, is $${poly(R, "t")}$, where $t$ is the time in ${tt}. When $t = 0$, the ${w} is $${V0}$ ${u}.`, parts: [
      P(`Find the total increase, in ${u}, from $t = 0$ to $t = ${T}$.`, 3, ans.int(tot, mis(tot, [ev(R, T), "That is the rate at the end, not the total increase."])), `The increase is $${int(0, T, `\\left(${poly(R, "t")}\\right)`, "t")}$.`, `An antiderivative is $${poly(F, "t")}$.`, `$${T ** 3 * a}${b ? ` + ${b * T * T}` : ""} + ${c * T} = ${tot}$`),
      P(`Find the ${w}, in ${u}, when $t = ${T}$.`, 1, ans.int(V0 + tot), `$${V0} + ${tot} = ${V0 + tot}$`),
    ] };
  });
  L2("t5-vary-coefficient-from-area", "k-from-area", "equation", "5.5", ["area-positive", "definite-integral-gdc"], "Find a coefficient from the area under a curve", ({ rng }) => {
    const n = rng.int(2, 3), k = rng.int(1, 6), a = rng.int(1, n === 2 ? 4 : 2), { v, b } = until(() => { const v = (k * a ** (n + 1)) / (n + 1), b = a + rng.int(1, 3); return b ** (n + 1) * k < 2200 && { v, b }; }), F = (x) => k * x ** (n + 1);
    return { params: { n, a, A: [F(a), n + 1], b }, stem: `The region between the curve $y = kx^{${n}}$ and the $x$-axis, from $x = 0$ to $x = ${a}$, has area $${frac(F(a), n + 1)}$, where $k$ is a positive constant.`, parts: [
      P("Find the value of $k$.", 3, ans.int(k), `$${int(0, a, `kx^{${n}}`)} = \\dfrac{${a === 1 ? "" : a ** (n + 1)}k}{${n + 1}}$`, `$\\dfrac{${a === 1 ? "" : a ** (n + 1)}k}{${n + 1}} = ${frac(F(a), n + 1)}$`, `$k = ${k}$`),
      P(`Find the area of the region between the curve and the $x$-axis from $x = ${a}$ to $x = ${b}$.`, 1, ans.frac(F(b) - F(a), n + 1), `$\\dfrac{${F(b)}}{${n + 1}} - ${frac(F(a), n + 1)} = ${frac(F(b) - F(a), n + 1)}$`),
    ] };
  });
  L3("t5-vary-two-points-fix-the-curve", "constants-from-two-points", "equation", "5.5", ["boundary-condition", "antidiff-power"], "Use two points to find a function from its derivative", ({ rng }) => {
    const { a, k, c, p, q, n } = until(() => { const a = rng.int(1, 3) * rng.sign(), k = rng.nonzero(-7, 7), c = rng.nonzero(-9, 9), p = rng.int(-2, 1), q = p + rng.int(1, 3), n = q + rng.int(1, 2); return q > 0 && p !== 0 && { a, k, c, p, q, n }; }), F = [a, 0, k, c], f = (x) => ev(F, x), eqn = (x) => (x === 0 ? `c = ${f(0)}` : `${a * x ** 3} ${x === 1 ? "+ k" : x === -1 ? "- k" : signed(x) + "k"} + c = ${f(x)}`);
    return { params: { a, p, q, fp: f(p), fq: f(q), n }, stem: `The curve $y = f(x)$ passes through the points $${pt(p, f(p))}$ and $${pt(q, f(q))}$. Its gradient is given by $f'(x) = ${3 * a}x^{2} + k$, where $k$ is a constant.`, parts: [
      P("Find the value of $k$.", 4, ans.int(k), `Integrate: $f(x) = ${coef(a, "x^{3}")} + kx + c$, where $c$ is a constant.`, `At $x = ${p}$: $${eqn(p)}$`, `At $x = ${q}$: $${eqn(q)}$`, `Subtract the first equation from the second: $${a * (q ** 3 - p ** 3)} + ${q - p === 1 ? "" : q - p}k = ${f(q) - f(p)}$, so $k = ${k}$.`),
      P("Find the $y$-coordinate of the point where the curve crosses the $y$-axis.", 1, ans.int(c), `Use one of the equations with $k = ${k}$: $c = ${c}$`),
      P(`Find $f(${n})$.`, 1, ans.int(f(n)), `$f(x) = ${poly(F)}$, so $f(${n}) = ${f(n)}$.`),
    ] };
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
