/* More kinds of question for AI HL 5.9 to 5.12: derivatives, the second derivative, integration, areas and volumes.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-e-4.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, sf, signed, paren, br, unit, poly, frac, expr, coef } = fmt;
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (value, text, why) => ({ value, text, why });
  const M = (s) => `$${s}$`, H = (i) => `$\\mathrm{H}_{${i}}$`, UP = (s) => `$\\mathrm{${s}}$`, EX = "\\mathrm{e}";
  const D = (y, x) => `\\dfrac{\\mathrm{d}${y}}{\\mathrm{d}${x}}`, EE = (s) => `\\mathrm{E}(${s})`, VA = (s) => `\\mathrm{Var}(${s})`, PR = (s) => `\\mathrm{P}(${s})`;
  const add = (code, level, calculator, type, unknown, representation, skills, title, build) =>
    E.registerAll({ home: "ai-hl", format: "value" }, [{ type, unknown, representation, levels: [level], syllabus: [].concat(code), skills: skills.map((s) => (s.startsWith("AI") || s.startsWith("SL") ? s : `AI-AHL${[].concat(code)[0]}.${s}`)), calculator, title, niceOk: false, build }]);
  const until = (make) => { for (let i = 0; i < 5000; i++) { const r = make(); if (r) return r; } throw new Error("no parameters found"); };
  const edge = (v) => { if (Math.abs(v) < 1e-9) return true; const s = Math.abs(v) / Math.pow(10, Math.floor(Math.log10(Math.abs(v))) - 2); return Math.abs(s - Math.floor(s) - 0.5) < 0.03; };
  const sum = (a) => a.reduce((s, x) => s + x, 0), r2 = (x) => Number(x.toFixed(2)), r4 = (x) => Number(x.toFixed(4)), rnd = (x) => Number(x.toPrecision(10));
  const WORD = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const cdf = (z) => { if (z < -8) return 0; if (z > 8) return 1; const n = 200, h = z / n, f = (t) => Math.exp(-t * t / 2); let s = f(0) + f(z); for (let i = 1; i < n; i++) s += f(i * h) * (i % 2 ? 4 : 2); return 0.5 + s * h / 3 / Math.sqrt(2 * Math.PI); };
  const solve = (f, a, b) => { const s = f(a) < 0; for (let i = 0; i < 70; i++) { const m = (a + b) / 2; if (f(m) < 0 === s) a = m; else b = m; } return (a + b) / 2; }, inv = (p) => solve((x) => cdf(x) - p, -8, 8);
  const mean = (a) => sum(a) / a.length, sdu = (a) => { const m = mean(a); return Math.sqrt(sum(a.map((v) => (v - m) ** 2)) / (a.length - 1)); };
  const mis = (v, l) => ({ misconceptions: l.filter((m) => Math.abs(m.value / v - 1) > 0.03) });
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a)), F = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? String(n) : `${n < 0 ? "-" : ""}\\dfrac{${Math.abs(n)}}{${d}}`; };
  const simp = (f, a, b, n = 400) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
  const INT = (a, b, f, v = "x") => `\\int_{${a}}^{${b}} ${f}\\,\\mathrm{d}${v}`, co = (k, t) => (k === 1 ? t : k === -1 ? `-${t}` : `${num(k)}${t}`);

  // ======== 5.9 ========
  add("5.9", 1, false, "t5-vary-rules-from-a-table", "derivatives-from-values", "table", ["product-rule", "chain-rule"], "Use the product and chain rules with values from a table", ({ rng }) => {
    const { a, b, f, df, g, dg } = until(() => { const a = rng.int(1, 4), b = rng.int(5, 8), v = () => rng.nonzero(-6, 7); const f = [v(), v()], df = [v(), v()], g = [b, v()], dg = [v(), v()]; return df[0] !== df[1] && { a, b, f, df, g, dg }; });
    return { params: { a, b, f, df, g, dg }, stem: "The functions $f$ and $g$ can be differentiated. The table shows some of their values.", table: { head: [M("x"), M("f(x)"), M("f'(x)"), M("g(x)"), M("g'(x)")], rows: [[M(a), M(f[0]), M(df[0]), M(g[0]), M(dg[0])], [M(b), M(f[1]), M(df[1]), M(g[1]), M(dg[1])]] }, parts: [
      P(`Let $h(x) = f(x)g(x)$. Find $h'(${a})$.`, 1, ans.int(df[0] * g[0] + f[0] * dg[0], mis(df[0] * g[0] + f[0] * dg[0] || 1e-9, [{ value: df[0] * dg[0], text: "The derivative of a product is not the product of the derivatives." }])), `$h'(${a}) = f'(${a})g(${a}) + f(${a})g'(${a})$`, `$= ${paren(df[0])} \\times ${paren(g[0])} + ${paren(f[0])} \\times ${paren(dg[0])} = ${df[0] * g[0] + f[0] * dg[0]}$`),
      P(`Let $k(x) = f(g(x))$. Find $k'(${a})$.`, 1, ans.int(df[1] * dg[0], mis(df[1] * dg[0], [{ value: df[0] * dg[0], text: `Use the value of $f'$ at $g(${a})$, not at $${a}$.` }])), `$k'(${a}) = f'(g(${a})) \\times g'(${a}) = f'(${b}) \\times g'(${a})$`, `$= ${paren(df[1])} \\times ${paren(dg[0])} = ${df[1] * dg[0]}$`),
    ] };
  });
  add("5.9", 1, false, "t5-vary-multiply-two-rates", "rate-from-two-given-rates", "words", ["related-rates"], "Multiply two rates of change", ({ rng }) => {
    const [w, y, x, uy, ux] = rng.pick([["The area of an oil patch is $A$ square metres when its radius is $r$ metres.", "A", "r", "square metres", "metres"], ["The volume of water in a tank is $V$ litres when its depth is $h$ centimetres.", "V", "h", "litres", "centimetres"], ["The cost of a flight is $C$ euros when the mass of the load is $m$ kilograms.", "C", "m", "euros", "kilograms"], ["The pressure on a diver is $P$ units at a depth of $d$ metres.", "P", "d", "units", "metres"]]), a = rng.int(3, 40), b = rng.int(2, 9) * rng.pick([1, 10]) / 10, s = rng.sign(), v = rnd(s * a * b);
    return { params: { a, b: s * b }, stem: `${w} At one instant, $${D(y, x)} = ${a}$, and $${x}$ ${s > 0 ? "increases" : "decreases"} at a rate of $${num(b)}$ ${ux} per minute.`, parts: [
      P(`Find $${D(y, "t")}$ at this instant, in ${uy} per minute.`, 2, ans.dec(v, { misconceptions: s < 0 ? [{ value: -v, text: "The quantity decreases, so its rate of change is negative." }] : [] }), `$${D(y, "t")} = ${D(y, x)} \\times ${D(x, "t")}$`, `$= ${a} \\times ${paren(rnd(s * b))} = ${num(v)}$`),
    ] };
  });
  add("5.9", 1, false, "t5-vary-forgotten-inner-derivative", "missing-factor", "words", ["chain-rule"], "Find the factor that is missing from a derivative", ({ rng }) => {
    const t = rng.pick(["pow", "sin", "exp", "ln", "cos"]), a = rng.int(2, 9), b = rng.nonzero(-9, 9), n = rng.int(3, 8), q = rng.bool(), inn = q ? poly([a, 0, b], "x") : poly([a, b], "x"), p = rng.int(1, 3), fac = q ? 2 * a * p : a;
    const Y = { pow: `(${inn})^{${n}}`, sin: `\\sin(${inn})`, exp: `\\mathrm{e}^{${inn}}`, ln: `\\ln(${inn})`, cos: `\\cos(${inn})` }[t], Z = { pow: `${n}(${inn})^{${n - 1}}`, sin: `\\cos(${inn})`, exp: `\\mathrm{e}^{${inn}}`, ln: `\\dfrac{1}{${inn}}`, cos: `-\\sin(${inn})` }[t];
    return { params: { t, a, b, n, q, p }, stem: `A student is asked to differentiate $y = ${Y}$. The student writes $${D("y", "x")} = ${Z}$, but forgets to multiply by the derivative of the inner function.`, parts: [
      P(`Find the number that the student's answer must be multiplied by when $x = ${p}$.`, 2, ans.int(fac), `The inner function is $${inn}$, and its derivative is $${q ? `${2 * a}x` : a}$.`, q ? `When $x = ${p}$, this is $${2 * a} \\times ${p} = ${fac}$.` : `This is $${a}$ for every value of $x$.`),
    ] };
  });
  add("5.9", 2, true, "t5-vary-power-law-rate", "rate-and-input-for-rate", "words", ["standard-derivatives"], "Differentiate a power law with a fractional index", ({ rng }) => {
    const [w, y, x, uy, ux, p, A, X] = rng.pick([["The energy that an animal uses each day, $E$ kilojoules, depends on its mass, $m$ kilograms.", "E", "m", "kilojoules", "kilograms", 0.75, [200, 400], [5, 90]], ["The time for one swing of a long pendulum, $T$ seconds, depends on its length, $L$ metres.", "T", "L", "seconds", "metres", 0.5, [20, 21], [2, 30]], ["The number of plant species on an island, $S$, depends on its area, $a$ square kilometres.", "S", "a", "species", "square kilometres", 0.3, [15, 60], [10, 300]], ["The distance to the horizon, $D$ kilometres, depends on the height of the observer, $h$ metres.", "D", "h", "kilometres", "metres", 0.5, [35, 37], [5, 200]]]);
    const { k, x0, v, r, x1 } = until(() => { const k = y === "T" ? 2.01 : y === "D" ? 3.57 : rng.int(...A), x0 = rng.int(...X), v = k * p * x0 ** (p - 1), r = Number((v * rng.pick([0.5, 0.8, 1.25, 1.6])).toPrecision(2)), x1 = (r / (k * p)) ** (1 / (p - 1)); return ![v, x1].some(edge) && x1 > 0.5 && x1 < 9000 && { k, x0, v, r, x1 }; });
    return { params: { k, p, x0, r }, stem: `${w} A model is $${y} = ${num(k)}${x}^{${num(p)}}$.`, parts: [
      P(`Find the rate of change of $${y}$ with respect to $${x}$ when $${x} = ${x0}$.`, 2, ans.sf(v), `$${D(y, x)} = ${num(k)} \\times ${num(p)}${x}^{${num(rnd(p - 1))}}$`, `When $${x} = ${x0}$, this is $${sf(v)}$ ${uy} per ${ux.replace(/s$/, "").replace("square kilometre", "square kilometre")}.`),
      P(`Find the value of $${x}$ for which this rate of change is $${num(r)}$.`, 2, ans.sf(x1), `$${num(rnd(k * p))}${x}^{${num(rnd(p - 1))}} = ${num(r)}$`, `The GDC gives $${x} = ${sf(x1)}$.`),
    ] };
  });
  add("5.9", 2, true, "t5-vary-quotient-model-rate", "rates-of-a-quotient-model", "words", ["quotient-rule"], "Find rates of change in a model with a quotient", ({ rng }) => {
    const { a, b, t, r, c } = until(() => { const a = rng.int(12, 90), b = rng.int(3, 30), t = rng.int(1, 12), r = a * (b - t * t) / (t * t + b) ** 2; return a % b !== 0 && Math.abs(r) > 0.02 && ![r, a / b].some(edge) && { a, b, t, r }; }), [w, y] = rng.pick([["The concentration of a medicine in the blood, $C$ milligrams per litre, $t$ hours after an injection", "C"], ["The number of people in a queue, $N$, $t$ minutes after a shop opens", "N"], ["The brightness of a flash, $C$ units, $t$ milliseconds after it begins", "C"], ["The number of visits to a web page, $N$ thousand per hour, $t$ hours after it is published", "N"]]);
    return { params: { a, b, t }, stem: `${w}, is modelled by $${y} = \\dfrac{${a}t}{t^{2} + ${b}}$.`, parts: [
      P(`Find $${D(y, "t")}$ when $t = 0$.`, 2, ans.sf(a / b), `$${D(y, "t")} = \\dfrac{${a}(t^{2} + ${b}) - ${a}t(2t)}{(t^{2} + ${b})^{2}}$`, `When $t = 0$: $${F(a, b)} = ${sf(a / b)}$`),
      P(`Find $${D(y, "t")}$ when $t = ${t}$.`, 1, ans.sf(r), `Substitute $t = ${t}$: $${D(y, "t")} = ${sf(r)}$`),
      P(`What does this second value say about $${y}$ when $t = ${t}$?`, 1, ans.choice(rng, r > 0 ? O("up", `$${y}$ is increasing.`) : O("down", `$${y}$ is decreasing.`), [r > 0 ? O("down", `$${y}$ is decreasing.`, "Look at the sign of the derivative.") : O("up", `$${y}$ is increasing.`, "Look at the sign of the derivative."), O("neg", `$${y}$ is negative.`, "The derivative is the rate of change, not the value."), O("max", `$${y}$ has its greatest value.`, "At a maximum the derivative would be zero.")]), `The derivative is ${r > 0 ? "positive" : "negative"}, so $${y}$ is ${r > 0 ? "increasing" : "decreasing"}.`),
    ] };
  });
  add(["5.9", "3.8"], 3, false, "t5-vary-angle-of-elevation-rate", "exact-rate-of-an-angle", "words", ["related-rates", "standard-derivatives", "show-derivative-result"], "Find how quickly an angle of elevation changes", ({ rng }) => {
    const [p, q, h] = rng.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [1, 1, 0], [8, 15, 17]]), k = rng.int(2, 12) * (p + q < 3 ? 5 : 1), d = q * k, y0 = p * k, s = rng.sign(), [w, sub, lo, hi] = rng.pick([["A drone", "drone", 2, 8], ["A hot-air balloon", "balloon", 1, 4], ["A lift on the outside of a building", "lift", 1, 3], ["A window cleaner's platform", "platform", 1, 1]]), v = rng.int(lo, hi);
    const c2 = [q * q, p * p + q * q], n = s * v * c2[0], m = d * c2[1];
    return { params: { p, q, d, y0, v: s * v }, stem: `${w} moves vertically ${s > 0 ? "upwards" : "downwards"} at a constant speed of $${v}$ ${v === 1 ? "metre" : "metres"} per second. An observer stands on level ground $${d}$ metres from the point directly below the ${sub}. When the ${sub} is $y$ metres above the ground, its angle of elevation from this observer is $\\theta$ radians.`, parts: [
      P(`Show that $${D("y", "\\theta")} = \\dfrac{${d}}{\\cos^{2}\\theta}$.`, 1, ans.self(`$${D("y", "\\theta")} = \\dfrac{${d}}{\\cos^{2}\\theta}$`), `$\\tan\\theta = \\dfrac{y}{${d}}$, so $y = ${d}\\tan\\theta$.`, `The derivative of $\\tan\\theta$ is $\\dfrac{1}{\\cos^{2}\\theta}$.`),
      P(`Find the exact value of $\\cos^{2}\\theta$ when $y = ${y0}$.`, 2, ans.frac(...c2), `The distance from the observer to the ${sub} is $\\sqrt{${d}^{2} + ${y0}^{2}}$ metres.`, `$\\cos^{2}\\theta = \\dfrac{${d}^{2}}{${d}^{2} + ${y0}^{2}} = ${F(...c2)}$`),
      P(`Find $${D("\\theta", "t")}$ at this instant, in radians per second.`, 3, ans.frac(n, m), `$${D("y", "t")} = ${D("y", "\\theta")} \\times ${D("\\theta", "t")}$, and $${D("y", "t")} = ${s * v}$.`, `$${D("\\theta", "t")} = ${paren(s * v)} \\times \\dfrac{\\cos^{2}\\theta}{${d}}$`, `$= ${F(n, m)}$`),
    ] };
  });

  // ======== 5.10 ========
  add("5.10", 1, false, "t5-vary-second-derivative-test-table", "which-x-is-maximum", "table", ["concavity"], "Use a table for the second derivative test", ({ rng }) => {
    const mx = rng.bool(), xs = rng.sample([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7], 4).sort((a, b) => a - b), sg = rng.nonzero(-1, 1), k = () => rng.int(2, 9), R = rng.shuffle([[0, -k()], [0, k()], [sg * k(), -k()], [-sg * k(), k()]]), i = R.findIndex((r) => r[0] === 0 && (mx ? r[1] < 0 : r[1] > 0));
    return { params: { xs, R, mx }, stem: "The table shows values of the first and second derivatives of a function $f$.", table: { head: [M("x"), ...xs.map((x) => M(x))], rows: [[M("f'(x)"), ...R.map((r) => M(r[0]))], [M("f''(x)"), ...R.map((r) => M(r[1]))]] }, parts: [
      P(`At which value of $x$ does $f$ have a local ${mx ? "maximum" : "minimum"}?`, 1, ans.choice(rng, O(xs[i], M(xs[i])), xs.map((x, j) => O(x, M(x), R[j][0] ? "The first derivative is not zero here." : `The curve is concave-${R[j][1] > 0 ? "up" : "down"} here, so this is a local ${R[j][1] > 0 ? "minimum" : "maximum"}.`)).filter((_, j) => j !== i)), `A local ${mx ? "maximum" : "minimum"} here needs $f'(x) = 0$ and $f''(x) ${mx ? "<" : ">"} 0$.`),
      P(`Is the curve concave-up or concave-down when $x = ${xs[(i + 1) % 4]}$?`, 1, ans.choice(rng, ...((u) => [u ? O("up", "Concave-up") : O("down", "Concave-down"), [u ? O("down", "Concave-down", "The second derivative is positive.") : O("up", "Concave-up", "The second derivative is negative."), O("none", "Neither, because the curve is a straight line there", "The second derivative is not zero.")]])(R[(i + 1) % 4][1] > 0)), `The second derivative is ${R[(i + 1) % 4][1] > 0 ? "positive, so the curve is concave-up" : "negative, so the curve is concave-down"}.`),
    ] };
  });
  add("5.10", 1, false, "t5-vary-words-to-signs", "signs-from-description", "words", ["concavity", "greatest-rate-of-change"], "Turn a description into signs of derivatives", ({ rng }) => {
    const [q, sy] = rng.pick([["The price of oil", "C"], ["The population of a village", "N"], ["The depth of a lake", "h"], ["The temperature of an oven", "T"], ["The number of users of an app", "U"], ["The mass of a melting snowman", "m"], ["The height of a tree", "h"]]), dn = q.includes("melting") ? true : q.includes("tree") ? false : rng.bool(), sl = rng.bool(), s1 = dn ? "<" : ">", s2 = dn === sl ? ">" : "<", f = sy;
    const T = (a, b) => `$${f}'(t) ${a} 0$ and $${f}''(t) ${b} 0$`;
    return { params: { dn, sl }, stem: `${q} at time $t$ is $${f}(t)$. During one period, it ${dn ? "decreases" : "increases"}, and it ${dn ? "decreases" : "increases"} more and more ${sl ? "slowly" : "quickly"}.`, parts: [
      P("Which statement is true during this period?", 1, ans.choice(rng, O(s1 + s2, T(s1, s2)), [">>", "><", "<>", "<<"].filter((x) => x !== s1 + s2).map((x) => O(x, T(x[0], x[1]), x[0] !== s1 ? `The quantity ${dn ? "decreases" : "increases"}, so the first derivative is ${dn ? "negative" : "positive"}.` : "Think about whether the first derivative itself increases or decreases."))), `The quantity ${dn ? "decreases" : "increases"}, so $${f}'(t) ${s1} 0$.`, `The first derivative ${s2 === ">" ? "increases" : "decreases"}, so $${f}''(t) ${s2} 0$.`),
    ] };
  });
  add("5.10", 1, false, "t5-vary-point-with-given-signs", "point-on-the-curve", "graph", ["concavity"], "Find the point with the given signs of the derivatives", ({ rng }) => {
    const s = rng.sign(), c = rng.int(4, 6), v = rng.int(4, 6), k = rng.pick([0.13, 0.15, 0.17]) * s, w = 6.5, f = (x) => v + k * ((x - c) ** 3 - w * (x - c)), r = Math.sqrt(w / 3), ds = rng.pick([0.4, 0.55, 0.7]), pts = [c - r - ds - 0.2, c - r + 0.7, c + r - 0.7, c + r + ds + 0.2].map((x) => Number(x.toFixed(2))), d1 = (x) => k * (3 * (x - c) ** 2 - w), d2 = (x) => 6 * k * (x - c), i = rng.int(0, 3), g = (x) => (x > 0 ? ">" : "<"), L = "ABCD";
    const cf = [v - k * (c ** 3 - w * c), k * (3 * c * c - w), -3 * k * c, k];
    return { params: { cf, pts, i, s1: g(d1(pts[i])), s2: g(d2(pts[i])) }, stem: "The graph shows the curve $y = f(x)$, with four points marked on it.", graph: { x: [0, 10], y: [0, 10], xStep: 1, yStep: 1, functions: [{ fn: { type: "poly", coeffs: cf }, domain: [Math.max(0, c - r - 1.7), Math.min(10, c + r + 1.7)] }], points: pts.map((x, j) => ({ x, y: f(x), label: L[j] })), xLabel: "x", yLabel: "y", alt: "A cubic curve with four points marked on it" }, parts: [
      P(`At which point is $f'(x) ${g(d1(pts[i]))} 0$ and $f''(x) ${g(d2(pts[i]))} 0$?`, 1, ans.choice(rng, O(i, UP(L[i])), pts.map((x, j) => O(j, UP(L[j]), g(d1(x)) !== g(d1(pts[i])) ? `The gradient is ${d1(x) > 0 ? "positive" : "negative"} at this point.` : `The curve is concave-${d2(x) > 0 ? "up" : "down"} at this point.`)).filter((_, j) => j !== i)), `The curve must go ${d1(pts[i]) > 0 ? "up" : "down"} from left to right and be concave-${d2(pts[i]) > 0 ? "up" : "down"}.`),
    ] };
  });
  add("5.10", 1, false, "t5-vary-second-derivative-of-sum", "value-of-second-derivative", "equation", ["find-second-derivative"], "Find the value of a second derivative", ({ rng }) => {
    const t = rng.pick(["exp", "poly", "sin", "inv"]), a = rng.int(2, 7), b = rng.nonzero(-9, 9), k = rng.int(2, 5), p = rng.int(1, 3);
    const D2 = { exp: [`${a}\\mathrm{e}^{${k}x} ${signed(b)}x`, 0, a * k * k, `f'(x) = ${a * k}\\mathrm{e}^{${k}x} ${signed(b)}`, `f''(x) = ${a * k * k}\\mathrm{e}^{${k}x}`], poly: [poly([a, b, 0, 0], "x"), p, 6 * a * p + 2 * b, `f'(x) = ${poly([3 * a, 2 * b, 0], "x")}`, `f''(x) = ${poly([6 * a, 2 * b], "x")}`], sin: [`${a}\\cos(${k}x) ${signed(b)}x`, 0, -a * k * k, `f'(x) = -${a * k}\\sin(${k}x) ${signed(b)}`, `f''(x) = -${a * k * k}\\cos(${k}x)`], inv: [`${poly([a, 0, 0], "x")} ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}\\ln x`, 1, 2 * a - b, `f'(x) = ${2 * a}x ${b < 0 ? "-" : "+"} \\dfrac{${Math.abs(b)}}{x}`, `f''(x) = ${2 * a} ${b < 0 ? "+" : "-"} \\dfrac{${Math.abs(b)}}{x^{2}}`] }[t];
    const fx = D2[0].replace(/([+-]) 1x/, "$1 x");
    return { params: { t, a, b, k, x: D2[1] }, stem: `A function is given by $f(x) = ${fx}$.`, parts: [P(`Find $f''(${D2[1]})$.`, 2, ans.int(D2[2]), `$${D2[3]}$`, `$${D2[4]}$`, `$f''(${D2[1]}) = ${D2[2]}$`)] };
  });
  add("5.10", 2, false, "t5-vary-coefficient-from-inflexion", "unknown-coefficient", "equation", ["points-of-inflexion", "find-second-derivative"], "Find a coefficient from a point of inflexion", ({ rng }) => {
    const { a, h, k, m, c, y } = until(() => { const a = rng.nonzero(-3, 3), h = rng.nonzero(-4, 4), k = -3 * a * h, m = rng.nonzero(-9, 9), c = rng.int(-9, 9), y = a * h ** 3 + k * h * h + m * h + c; return Math.abs(y) < 100 && { a, h, k, m, c, y }; });
    return { params: { a, h, m, y }, stem: `The curve $y = ${co(a, "x^{3}")} + kx^{2} ${signed(m).replace(/ 1$/, " ")}x + c$ has a point of inflexion at $(${h},\\, ${y})$.`, parts: [
      P("Find the value of $k$.", 2, ans.int(k), `$\\dfrac{\\mathrm{d}^{2}y}{\\mathrm{d}x^{2}} = ${6 * a}x + 2k$`, `This is zero when $x = ${h}$: $${6 * a * h} + 2k = 0$, so $k = ${k}$.`),
      P("Find the value of $c$.", 2, ans.int(c), `The point is on the curve: $${a * h ** 3} ${signed(k * h * h)} ${signed(m * h)} + c = ${y}$`, `$c = ${c}$`),
    ] };
  });
  add("5.10", 2, false, "t5-vary-inflexion-on-gradient-graph", "inflexion-and-concavity-from-derivative-graph", "graph", ["points-of-inflexion", "concavity"], "Use the graph of the first derivative", ({ rng }) => {
    const { s, h, k, a, p, q } = until(() => { const s = rng.sign(), h = rng.int(-2, 3), r = rng.int(1, 3), a = s, k = -s * r * r; return Math.abs(k) < 9 && { s, h, k, a, p: h - r, q: h + r }; }), co2 = [a * h * h + k, -2 * a * h, a], x0 = rng.pick([h - 1, h + 1, h - 2, h + 2]);
    const gr = 2 * a * (x0 - h);
    return { params: { a, h, k, x0 }, stem: "The graph shows the first derivative, $y = f'(x)$, of a function $f$. The graph of $y = f'(x)$ is a parabola.", graph: { x: [-6, 7], y: [-10, 10], xStep: 1, yStep: 2, functions: [{ fn: { type: "poly", coeffs: co2 } }], xLabel: "x", yLabel: "y", alt: "A parabola that is the graph of the first derivative" }, parts: [
      P("Write down the $x$-coordinate of the point of inflexion of $y = f(x)$.", 1, ans.int(h, { misconceptions: [{ value: p, text: "This is where the first derivative is zero, so it is a stationary point." }, { value: q, text: "This is where the first derivative is zero, so it is a stationary point." }] }), "The concavity of $f$ changes where $f'$ has a turning point.", `This is at $x = ${h}$.`),
      P(`Is $y = f(x)$ concave-up or concave-down when $x = ${x0}$?`, 1, ans.choice(rng, gr > 0 ? O("up", "Concave-up") : O("down", "Concave-down"), [gr > 0 ? O("down", "Concave-down", "The graph of the first derivative goes up here.") : O("up", "Concave-up", "The graph of the first derivative goes down here."), O("flat", "Neither, because this is a point of inflexion", "The first derivative does not have a turning point here.")]), `At this value the first derivative ${gr > 0 ? "increases" : "decreases"}, so the second derivative is ${gr > 0 ? "positive" : "negative"}.`),
      P(`Find the $x$-coordinate of the local ${s > 0 ? "maximum" : "minimum"} of $f$.`, 1, ans.int(p, { misconceptions: [{ value: q, text: `Here the first derivative changes from ${s > 0 ? "negative to positive" : "positive to negative"}.` }] }), `The first derivative is zero at $x = ${p}$ and $x = ${q}$.`, `It changes from ${s > 0 ? "positive to negative" : "negative to positive"} at $x = ${p}$.`),
    ] };
  });
  add(["5.10", "5.9"], 3, false, "t5-vary-exponential-product-shape", "stationary-point-and-inflexion-exactly", "equation", ["find-second-derivative", "points-of-inflexion", "AI-AHL5.9.product-rule"], "Study the shape of a curve with an exponential factor", ({ rng }) => {
    const a = rng.nonzero(-5, 4), m = rng.sign() * rng.int(2, 7), c = 1 + a, i = 2 + a, L = (n) => (n === 0 ? "x" : `x ${signed(n)}`);
    const e = (n) => (n === 0 ? "" : n === 1 ? "\\mathrm{e}" : `\\mathrm{e}^{${n}}`), yI = `${m * 2}${e(-i)}`;
    return { params: { a, m }, stem: `A curve has equation $y = ${m}(${L(-a)})\\mathrm{e}^{-x}$. Its first derivative can be written as $${D("y", "x")} = ${m}(c - x)\\mathrm{e}^{-x}$.`, parts: [
      P("Find the value of $c$.", 2, ans.int(c), `$${D("y", "x")} = ${m}\\mathrm{e}^{-x} ${signed(-m)}(${L(-a)})\\mathrm{e}^{-x}$`, `$= ${m}(${c} - x)\\mathrm{e}^{-x}$, so $c = ${c}$.`),
      P("Find the $x$-coordinate of the point of inflexion.", 2, ans.int(i), `$\\dfrac{\\mathrm{d}^{2}y}{\\mathrm{d}x^{2}} = ${-m}\\mathrm{e}^{-x} ${signed(-m)}(${c} - x)\\mathrm{e}^{-x} = ${m}(${L(-i)})\\mathrm{e}^{-x}$`, `This is zero and changes sign at $x = ${i}$.`),
      P("Find the exact $y$-coordinate of the point of inflexion.", 1, ans.exact(2 * m * Math.exp(-i), yI), `When $x = ${i}$, the bracket is equal to $2$.`, `$y = ${m} \\times 2${e(-i) ? ` \\times ${e(-i)}` : ""} = ${yI}$`),
      P("What kind of stationary point does the curve have?", 1, ans.choice(rng, m > 0 ? O("max", "A local maximum") : O("min", "A local minimum"), [m > 0 ? O("min", "A local minimum", "Find the sign of the second derivative at the stationary point.") : O("max", "A local maximum", "Find the sign of the second derivative at the stationary point."), O("inf", "A horizontal point of inflexion", "The second derivative is not zero at the stationary point."), O("none", "The curve has no stationary point", "The first derivative is zero for one value of $x$.")]), `At $x = ${c}$ the second derivative is $${-m}${e(-c)}$, which is ${m > 0 ? "negative" : "positive"}.`),
    ] };
  });
  add("5.10", 4, true, "t5-vary-falling-fastest", "time-of-fastest-fall", "words", ["greatest-rate-of-change", "points-of-inflexion", "concavity"], "Find when a quantity falls fastest", ({ rng }) => {
    const { a, b, t1, r, tm, cm } = until(() => { const a = rng.int(8, 60), b = rng.int(15, 85) / 100, t1 = 2 / b, r = a * (1 - b * t1) * Math.exp(-b * t1), tm = 1 / b, cm = a * tm * Math.exp(-1); return ![t1, r, tm, cm].some(edge) && { a, b, t1, r, tm, cm }; }), [w, u, un] = rng.pick([["The concentration of a painkiller in the blood, $C$ milligrams per litre, $t$ hours after a tablet is taken", "hours", "concentration"], ["The height of a wave after a stone falls into a pond, $C$ millimetres, $t$ seconds after the splash", "seconds", "height"], ["The number of cases of an illness, $C$ hundred, $t$ weeks after the first report", "weeks", "number of cases"], ["The power from a battery, $C$ watts, $t$ seconds after it is connected", "seconds", "power"]]), late = rng.bool();
    return { params: { a, b }, stem: `${w}, is modelled by $C = ${a}t\\mathrm{e}^{-${num(b)}t}$ for $t \\ge 0$.`, parts: [
      P(`Find the greatest value of $C$.`, 2, ans.sf(cm), `The GDC gives a maximum at $t = ${sf(tm)}$.`, `The greatest value is $C = ${sf(cm)}$.`),
      P(`Find the value of $t$ at which the ${un} falls fastest.`, 3, ans.sf(t1, 3, mis(t1, [{ value: tm, text: "This is where the value of $C$ is greatest, so its rate of change is zero." }])), `The rate of change is $${D("C", "t")} = ${a}(1 - ${num(b)}t)\\mathrm{e}^{-${num(b)}t}$.`, "It falls fastest where this rate has its least value. This is a point of inflexion of the graph of $C$.", `The GDC gives $t = ${sf(t1)}$.`),
      P(`Find the value of $${D("C", "t")}$ at this time.`, 1, ans.sf(r), `$${D("C", "t")} = ${sf(r)}$`),
      late ? P(`Which statement about the ${un} is true after this time?`, 1, ans.choice(rng, O("slow", "It still falls, but more slowly."), [O("fast", "It falls more and more quickly.", "The second derivative is positive after this time."), O("rise", "It rises again after this time.", "The first derivative stays negative."), O("lin", "It falls at a constant rate.", "The second derivative is not zero after this time.")]), "The first derivative is negative and the second derivative is positive.")
        : P(`Which statement about the ${un} is true between the time of the greatest value and the time in part (b)?`, 1, ans.choice(rng, O("fast", "It falls more and more quickly."), [O("slow", "It still falls, but more slowly.", "The second derivative is negative between these times."), O("rise", "It rises more and more slowly.", "The first derivative is negative after the greatest value."), O("lin", "It falls at a constant rate.", "The second derivative is not zero between these times.")]), "The first derivative is negative and the second derivative is also negative."),
    ] };
  });
  add(["5.10", "5.9"], 4, true, "t5-vary-steepest-part-of-a-path", "greatest-gradient-and-angle", "words", ["greatest-rate-of-change", "AI-AHL5.9.standard-derivatives"], "Find the steepest part of a path", ({ rng }) => {
    const w = rng.pick(["A mountain road", "A cycle path", "A ski slope", "A steep footpath"]), top = /road|cycle/.test(w) ? 0.2 : 0.5, { A, k, m, c, X, x0, g, y0, an, y1 } = until(() => { const A = rng.int(5, 25), k = rng.int(12, 40) / 1000, m = rng.int(3, 15) / 100, c = rng.int(50, 400), X = 10 * Math.floor(2 * Math.PI / k * 0.095) * 1, x0 = Math.PI / k, g = A * k + m, y0 = c - 0 + m * x0, an = Math.atan(g) * 180 / Math.PI, x1 = solve((x) => A * k * Math.sin(k * x) + m, x0, 1.5 * x0); return m < 0.8 * A * k && g < top && x1 < X && X > x0 * 1.4 && X < 2 * x0 && ![x0, g, an, x1].some(edge) && { A, k, m, c, X, x0, g, an, y1: x1 }; });
    // height = c + m x - A cos(k x) - ... : gradient m + A k sin(kx) has its greatest value at k x = pi/2
    const xs = x0 / 2;
    return { params: { A, k, m, c, X }, stem: `${w} is modelled by $h = ${c} + ${num(m)}x - ${A}\\cos(${num(k)}x)$ for $0 \\le x \\le ${X}$. Here $h$ metres is the height above sea level, $x$ metres is the horizontal distance from the start, and the angle is in radians.`, parts: [
      P("Find the value of $x$ at the steepest uphill point.", 3, ans.sf(xs), `$${D("h", "x")} = ${num(m)} + ${num(rnd(A * k))}\\sin(${num(k)}x)$`, "The steepest uphill point is where this gradient has its greatest value, so the second derivative is zero there.", `The GDC gives $x = ${sf(xs)}$.`),
      P("Find the gradient at this point.", 1, ans.sf(g), `The greatest gradient is $${num(m)} + ${num(rnd(A * k))} = ${sf(g)}$.`),
      P("Find the angle that the path makes with the horizontal at this point, in degrees.", 1, ans.sf(an), `$\\tan^{-1}(${sf(g, 4)}) = ${sf(an)}^\\circ$`),
      P("Find the value of $x$ at which the path first starts to go down.", 2, ans.sf(y1), `The path goes down where $${D("h", "x")} < 0$, so solve $${num(m)} + ${num(rnd(A * k))}\\sin(${num(k)}x) = 0$.`, `The first solution is $x = ${sf(y1)}$.`),
    ] };
  });

  // ======== 5.11 ========
  add("5.11", 1, false, "t5-vary-integrate-fractional-power", "coefficient-and-index", "equation", ["standard-integrals"], "Integrate a fractional power", ({ rng }) => {
    const [p, q, tex] = rng.pick([[1, 2, "\\sqrt{x}"], [-1, 2, "\\dfrac{1}{\\sqrt{x}}"], [1, 3, "x^{\\frac{1}{3}}"], [3, 2, "x^{\\frac{3}{2}}"], [2, 3, "x^{\\frac{2}{3}}"], [-1, 3, "x^{-\\frac{1}{3}}"], [1, 4, "x^{\\frac{1}{4}}"]]), n = p + q, c = rng.int(2, 9) * (rng.bool() ? n : 1), k = rng.sign() * c, tx = p === -1 && q === 2 ? `\\dfrac{${c}}{\\sqrt{x}}` : `${c}${tex}`;
    return { params: { p, q, k }, stem: `It is given that $\\int ${k < 0 ? "-" : ""}${tx}\\,\\mathrm{d}x = ax^{n} + C$, where $a$ and $n$ are constants.`, parts: [
      P("Find the value of $n$.", 1, ans.frac(n, q), `The integrand is a multiple of $x^{${p < 0 ? "-" : ""}\\frac{${Math.abs(p)}}{${q}}}$. Add $1$ to the index: $n = ${F(n, q)}$.`),
      P("Find the value of $a$.", 1, ans.frac(k * q, n), `Divide by the new index: $a = ${k} \\div ${F(n, q)} = ${F(k * q, n)}$`),
    ] };
  });
  add("5.11", 1, false, "t5-vary-logarithm-from-reciprocal", "coefficient-of-logarithm", "equation", ["standard-integrals", "exact-definite-integral"], "Write the integral of a reciprocal as a logarithm", ({ rng }) => {
    const k = rng.int(2, 9), a = rng.int(1, 6), r = rng.pick([2, 3, 5, 6, 7, 10]), s = rng.bool();
    return { params: { k, a, r, s }, stem: `It is given that $${INT(a, a * r, `\\dfrac{${k}}{x}`)} = m\\ln n$, where $m$ and $n$ are whole numbers and $n$ is as small as possible.`, parts: [
      P("Write down the value of $m$.", 1, ans.int(k), `$\\int \\dfrac{${k}}{x}\\,\\mathrm{d}x = ${k}\\ln x + C$ for $x > 0$, so $m = ${k}$.`),
      P("Find the value of $n$.", 1, ans.int(r, mis(r, [{ value: a * r - a, text: "Subtract the logarithms, which means that the numbers are divided." }])), `$${k}\\ln ${a * r} - ${k}\\ln ${a} = ${k}\\ln ${r}$, so $n = ${r}$.`),
    ] };
  });
  add("5.11", 1, false, "t5-vary-pick-the-substitution", "expression-for-u", "equation", ["inspection-substitution"], "Choose a substitution that works", ({ rng }) => {
    const a = rng.int(2, 9), n = rng.int(3, 7), t = rng.pick(["p2", "p3", "sc", "ex", "ln", "exl"]), G = {
      p2: [`x(x^{2} + ${a})^{${n}}`, `x^{2} + ${a}`, ["x", `(x^{2} + ${a})^{${n}}`, `x(x^{2} + ${a})`], "2x"], p3: [`x^{2}(x^{3} + ${a})^{${n}}`, `x^{3} + ${a}`, ["x^{2}", `x^{2} + ${a}`, `x^{2}(x^{3} + ${a})`], "3x^{2}"],
      sc: [`\\cos x\\,(\\sin x + ${a})^{${n}}`, `\\sin x + ${a}`, ["\\cos x", `\\cos x + ${a}`, "x"], "\\cos x"], ex: [`x\\,\\mathrm{e}^{${a}x^{2} + ${n}}`, `${a}x^{2} + ${n}`, ["x", `x\\,\\mathrm{e}^{x}`, `\\mathrm{e}^{x}`], `${2 * a}x`],
      ln: [`\\dfrac{(\\ln x + ${a})^{${n}}}{x}`, `\\ln x + ${a}`, ["\\dfrac{1}{x}", "x", `x + ${a}`], "\\dfrac{1}{x}"], exl: [`\\dfrac{\\mathrm{e}^{x}}{(\\mathrm{e}^{x} + ${a})^{${n}}}`, `\\mathrm{e}^{x} + ${a}`, ["x", `x + ${a}`, `(\\mathrm{e}^{x} + ${a})^{${n}}`], "\\mathrm{e}^{x}"] }[t];
    return { params: { t, a, n }, stem: `The integral $\\int ${G[0]}\\,\\mathrm{d}x$ is found with a substitution. After the substitution, the integrand must contain only $u$.`, parts: [
      P("Which substitution is the most suitable?", 1, ans.choice(rng, O(G[1], M(`u = ${G[1]}`)), G[2].map((s) => O(s, M(`u = ${s}`), "Choose the inner function whose derivative is also a factor of the integrand."))), `If $u = ${G[1]}$, then $${D("u", "x")} = ${G[3]}$.`, "A multiple of this derivative is a factor of the integrand."),
    ] };
  });
  add("5.11", 2, false, "t5-vary-exponential-upper-limit", "limit-from-integral", "equation", ["exact-definite-integral", "linear-composites"], "Find an upper limit from the value of an integral", ({ rng }) => {
    const b = rng.int(2, 5), m = rng.int(2, 9), n = rng.pick([2, 3, 5, 6, 7, 10, 11]), neg = rng.bool(), a = m * b;
    // growth: m(e^{bk} - 1) = m(n-1); decay: m(1 - e^{-bk}) = m(1 - 1/n)
    const V = neg ? [m * (n - 1), n] : [m * (n - 1), 1], e = neg ? `-${b}` : `${b}`;
    return { params: { a, b: neg ? -b : b, V }, stem: `The constant $k$ is positive, and $${INT(0, "k", `${a}\\mathrm{e}^{${e}x}`)} = ${F(...V)}$.`, parts: [
      P(`The integral of $${a}\\mathrm{e}^{${e}x}$ is $p\\mathrm{e}^{${e}x} + C$. Find the value of $p$.`, 1, ans.int(neg ? -m : m), `Divide by the coefficient of $x$: $p = ${a} \\div ${neg ? `(-${b})` : b} = ${neg ? -m : m}$`),
      P("Find the exact value of $k$.", 3, ans.exact(Math.log(n) / b, `\\dfrac{\\ln ${n}}{${b}}`), neg ? `$${m} - ${m}\\mathrm{e}^{-${b}k} = ${F(...V)}$` : `$${m}\\mathrm{e}^{${b}k} - ${m} = ${F(...V)}$`, `$\\mathrm{e}^{${e}k} = ${neg ? `\\dfrac{1}{${n}}` : n}$`, `$k = \\dfrac{\\ln ${n}}{${b}}$`),
    ] };
  });
  add("5.11", 2, true, "t5-vary-flow-with-linear-denominator", "total-from-a-reciprocal-rate", "words", ["linear-composites", "exact-definite-integral"], "Find a total from a rate with a linear denominator", ({ rng }) => {
    const { a, b, c, T, tot, Q, t1 } = until(() => { const a = rng.int(20, 95), b = rng.int(2, 5), c = rng.int(1, 9), T = rng.int(3, 15), tot = a / b * Math.log((b * T + c) / c), Q = Math.round(tot * rng.pick([1.2, 1.3, 1.5])), t1 = (c * Math.exp(Q * b / a) - c) / b; return gcd(b, c) === 1 && a % b && ![tot, t1].some(edge) && t1 < 80 && { a, b, c, T, tot, Q, t1 }; }), [w, u] = rng.pick([["Water leaks from a barrel at a rate of", "litres per hour"], ["Oil flows from a pipe at a rate of", "litres per hour"], ["A charity receives money at a rate of", "thousand euros per hour"], ["Sand falls from a lorry at a rate of", "kilograms per hour"]]), un = u.replace(" per hour", "");
    return { params: { a, b, c, T, Q }, stem: `${w} $\\dfrac{${a}}{${b}t + ${c}}$ ${u}, where $t$ is the time in hours and $t \\ge 0$.`, parts: [
      P(`Find the total amount in the first $${T}$ hours, in ${un}.`, 2, ans.sf(tot), `$${INT(0, T, `\\dfrac{${a}}{${b}t + ${c}}`, "t")} = \\left[\\dfrac{${a}}{${b}}\\ln(${b}t + ${c})\\right]_{0}^{${T}}$`, `$= ${sf(tot)}$`),
      P(`Find the time at which the total amount is $${Q}$ ${un}, in hours.`, 2, ans.sf(t1), `$\\dfrac{${a}}{${b}}\\ln\\left(\\dfrac{${b}t + ${c}}{${c}}\\right) = ${Q}$`, `The GDC gives $t = ${sf(t1)}$.`),
    ] };
  });
  add("5.11", 2, false, "t5-vary-change-the-limits", "limits-and-value-after-substitution", "equation", ["inspection-substitution", "exact-definite-integral"], "Change the limits in a substitution", ({ rng }) => {
    const { a, p, q, n, k, u0, u1, v } = until(() => { const p = rng.int(0, 1), q = p + rng.int(1, 2), a = rng.int(-2, 3), n = rng.int(2, 3), k = rng.pick([1, 2, 3, 4]) * 2, u0 = p * p + a, u1 = q * q + a; return a && u0 >= 0 && u1 < 9 && { a, p, q, n, k, u0, u1, v: [k * (u1 ** (n + 1) - u0 ** (n + 1)), 2 * (n + 1)] }; });
    return { params: { a, p, q, n, k }, stem: `The substitution $u = x^{2} ${signed(a)}$ is used to find $${INT(p, q, `${k}x(x^{2} ${signed(a)})^{${n}}`)}$. After the substitution, the integral is $${INT("c", "d", `${k === 2 ? "" : k / 2}u^{${n}}`, "u")}$.`, parts: [
      P("Find the value of $c$.", 1, ans.int(u0, mis(u0 || 1e-9, u0 === p ? [] : [{ value: p, text: "The new limits must be values of $u$, not of $x$." }])), `When $x = ${p}$, $u = ${p}^{2} ${signed(a)} = ${u0}$.`),
      P("Find the value of $d$.", 1, ans.int(u1), `When $x = ${q}$, $u = ${q}^{2} ${signed(a)} = ${u1}$.`),
      P("Find the value of the integral.", 2, ans.frac(...v), `$\\left[${F(k, 2 * (n + 1)) === "1" ? "" : F(k, 2 * (n + 1))}u^{${n + 1}}\\right]_{${u0}}^{${u1}} = ${F(...v)}$`),
    ] };
  });
  add("5.11", 3, false, "t5-vary-logarithmic-integral-limit", "logarithm-then-limit", "equation", ["inspection-substitution", "exact-definite-integral"], "Integrate a fraction whose top is linked to the derivative below", ({ rng }) => {
    const { a, m, p, n, k, A } = until(() => { const a = rng.int(1, 12), p = rng.int(1, 4), n = rng.pick([2, 3, 4, 5, 9, 10]), A = a * (n - 1), k = Math.sqrt(A), m = rng.int(1, 4); return Number.isInteger(k) && k > 1 && k !== p && { a, m, p, n, k, A }; }), up = `${2 * m}x`, L = m === 1 ? "" : m;
    const g = gcd(a + p * p, a), N = (a + p * p) / g, R = a / g;
    return { params: { a, m, p, n }, stem: `Let $f(x) = \\dfrac{${up}}{x^{2} + ${a}}$.`, parts: [
      P("Which expression is equal to $\\int f(x)\\,\\mathrm{d}x$?", 2, ans.choice(rng, O("ok", M(`${L}\\ln(x^{2} + ${a}) + C`)), [O("dbl", M(`${2 * m}\\ln(x^{2} + ${a}) + C`), "The derivative of $x^{2}$ already gives a factor of $2$."), O("x", M(`${L}x^{2}\\ln(x^{2} + ${a}) + C`), "Differentiate this to check: a product needs the product rule."), O("sq", M(`-\\dfrac{${m}}{(x^{2} + ${a})^{2}} + C`), "The integral of $\\dfrac{1}{u}$ is a logarithm.")]), `Let $u = x^{2} + ${a}$. Then $${D("u", "x")} = 2x$.`, `$\\int \\dfrac{${m}}{u}\\,\\mathrm{d}u = ${L}\\ln u + C$`),
      P(`Find the exact value of $${INT(0, p, "f(x)")}$.`, 2, ans.exact(m * Math.log(N / R), `${L}\\ln ${R === 1 ? N : `\\left(\\dfrac{${N}}{${R}}\\right)`}`), `$${L}\\ln ${a + p * p} - ${L}\\ln ${a}$`, `$= ${L}\\ln ${R === 1 ? N : `\\left(\\dfrac{${N}}{${R}}\\right)`}$`),
      P(`The number $k$ is positive and $${INT(0, "k", "f(x)")} = ${L}\\ln ${n}$. Find the value of $k$.`, 2, ans.int(k), `$\\dfrac{k^{2} + ${a}}{${a}} = ${n}$`, `$k^{2} = ${A}$, so $k = ${k}$.`),
    ] };
  });

  // ======== 5.12 ========
  add("5.12", 1, false, "t5-vary-volume-set-up", "correct-volume-integral", "equation", ["volume-x-axis", "volume-y-axis", "rearrange-for-x"], "Choose the correct integral for a volume", ({ rng }) => {
    const yx = rng.bool(), a = rng.int(2, 5), b = rng.int(1, 9), p = rng.int(2, 4), y0 = b, y1 = a * p * p + b, f = `${a}x^{2} + ${b}`;
    const g = `\\dfrac{y - ${b}}{${a}}`, X = { v: `\\pi${INT(0, p, `(${f})^{2}`)}`, s: `\\pi${INT(0, p, `(${f})`)}`, w: `2\\pi${INT(0, p, `(${f})^{2}`)}`, y: `\\pi${INT(y0, y1, g, "y")}`, yl: `\\pi${INT(0, p, g, "y")}`, ys: `\\pi${INT(y0, y1, `\\left(${g}\\right)^{2}`, "y")}` };
    return { params: { yx, a, b, p }, stem: yx ? `The region is bounded by the curve $y = ${f}$ for $x \\ge 0$, the $y$-axis and the line $y = ${y1}$. It is rotated through $360^\\circ$ about the $y$-axis.` : `The region is bounded by the curve $y = ${f}$, the $x$-axis, the $y$-axis and the line $x = ${p}$. It is rotated through $360^\\circ$ about the $x$-axis.`, parts: [
      P("Which expression gives the volume of the solid?", 1, ans.choice(rng, O(yx ? "y" : "v", M(X[yx ? "y" : "v"])), yx ? [O("yl", M(X.yl), "The limits must be values of $y$."), O("ys", M(X.ys), `The expression $${g}$ is already equal to $x^{2}$.`), O("v", M(X.v), "This is for a rotation about the $x$-axis.")] : [O("s", M(X.s), "The radius of each disc must be squared."), O("w", M(X.w), "The area of a disc has the factor $\\pi$, not $2\\pi$."), O("y", M(X.y), "This is for a rotation about the $y$-axis.")]), yx ? "For the $y$-axis, integrate $\\pi x^{2}$ with respect to $y$." : "For the $x$-axis, integrate $\\pi y^{2}$ with respect to $x$.", ...(yx ? [`$x^{2} = ${g}$, and $y$ goes from $${y0}$ to $${y1}$.`] : [])),
    ] };
  });
  add("5.12", 1, false, "t5-vary-signed-and-total-area", "integral-against-area", "graph", ["area-below-axis"], "Tell the difference between an integral and an area", ({ rng }) => {
    const { p, q, A, Bb, s } = until(() => { const p = rng.int(3, 5), q = rng.int(8, 10), A = rng.int(6, 16), Bb = rng.int(4, 14); return A !== Bb && { p, q, A, Bb, s: rng.sign() }; }), h1 = s * 1.5 * A / p, h2 = -s * 1.5 * Bb / (q - p);
    const f = (x) => (x <= p ? h1 * (1 - ((x - p / 2) / (p / 2)) ** 2) : h2 * (1 - ((x - (p + q) / 2) / ((q - p) / 2)) ** 2)), pts = []; for (let i = 0; i <= 80; i++) { const x = i <= 40 ? p * i / 40 : p + (q - p) * (i - 40) / 40; pts.push([Number(x.toFixed(4)), Number(f(x).toFixed(4))]); }
    const up = s > 0 ? A : Bb;
    return { params: { p, q, A, B: Bb, s }, stem: `The curve $y = f(x)$ meets the $x$-axis at $x = 0$, $x = ${p}$ and $x = ${q}$. The area of the shaded region on the left is $${A}$. The area of the shaded region on the right is $${Bb}$.`, graph: { x: [0, 11], y: [-9, 9], xStep: 1, yStep: 3, functions: [{ fn: { type: "pwl", points: pts } }], regions: [{ x: [0, p], fn: { type: "pwl", points: pts }, to: 0 }, { x: [p, q], fn: { type: "pwl", points: pts }, to: 0 }], xLabel: "x", yLabel: "y", alt: "A curve that crosses the x-axis, with one shaded region above the axis and one below it" }, parts: [
      P(`Find $${INT(0, q, "f(x)")}$.`, 1, ans.int(s * (A - Bb), mis(s * (A - Bb), [{ value: A + Bb, text: "The integral is negative where the curve is below the axis." }])), "The integral is negative for the region below the axis.", `$${s > 0 ? A : -A} ${signed(-s * Bb)} = ${s * (A - Bb)}$`),
      P(`Find $${INT(0, q, "|f(x)|")}$.`, 1, ans.int(A + Bb), `This is the total area: $${A} + ${Bb} = ${A + Bb}$`),
    ] };
  });
  add("5.12", 1, true, "t5-vary-disc-at-a-height", "radius-squared-then-area", "words", ["rearrange-for-x", "volume-y-axis"], "Find the area of a horizontal slice", ({ rng }) => {
    const { a, b, h, r2v } = until(() => { const a = rng.pick([0.2, 0.25, 0.4, 0.5, 0.8, 2, 4]), b = rng.int(1, 6), h = b + rng.int(2, 20), r2v = rnd((h - b) / a); return Number.isInteger(r2v * 10) && r2v < 80 && !edge(Math.PI * r2v) && { a, b, h, r2v }; }), w = rng.pick(["The inside of a vase", "The inside of a bowl", "A candle holder", "A glass weight"]);
    return { params: { a, b, h }, stem: `${w} has the shape that is made when the curve $y = ${num(a)}x^{2} + ${b}$ is rotated about the $y$-axis. Lengths are in centimetres. The height is $y$.`, parts: [
      P(`Find the value of $x^{2}$ when $y = ${h}$.`, 1, ans.dec(r2v), `$x^{2} = (${h} - ${b}) \\div ${num(a)} = ${num(r2v)}$`),
      P(`Find the area of the horizontal cross-section at this height, in square centimetres.`, 1, ans.sf(Math.PI * r2v), `The cross-section is a circle with radius $x$: $\\pi x^{2} = ${sf(Math.PI * r2v)}$`),
    ] };
  });
  add("5.12", 2, true, "t5-vary-bowl-capacity", "volume-about-y-axis", "words", ["volume-y-axis", "rearrange-for-x"], "Find the capacity of a bowl", ({ rng }) => {
    const t = rng.pick(["quad", "ln", "sqrt"]), { a, h, V, tex, r2t, g } = until(() => { const h = rng.int(4, 12); if (t === "quad") { const a = rng.int(5, 40) / 100, g = (y) => y / a, V = Math.PI * simp(g, 0, h); return !edge(V) && { a, h, V, g, tex: `${num(a)}x^{2}`, r2t: `x^{2} = \\dfrac{y}{${num(a)}}` }; } if (t === "ln") { const a = rng.int(2, 6), g = (y) => Math.exp(2 * y / a), V = Math.PI * simp(g, 0, h); return V < 9000 && !edge(V) && { a, h, V, g, tex: `${a}\\ln x`, r2t: `x^{2} = \\mathrm{e}^{\\frac{2y}{${a}}}` }; } const a = rng.int(11, 35) / 100, g = (y) => (y / a) ** (2 / 3), V = Math.PI * simp((s) => (s ** 3 / a) ** (2 / 3) * 3 * s * s, 0, Math.cbrt(h)); return !edge(V) && { a, h, V, g, tex: `${num(a)}x^{3}`, r2t: `x^{2} = \\left(\\dfrac{y}{${num(a)}}\\right)^{\\frac{2}{3}}` }; });
    const w = rng.pick(["A salad bowl", "A fountain basin", "A plant pot", "A glass"]), fl = t === "ln";
    return { params: { t, a, h }, stem: `The inside of ${w[0].toLowerCase() + w.slice(1)} is made by rotating the curve $y = ${tex}$, for $0 \\le y \\le ${h}$${t === "ln" ? "" : " and $x \\ge 0$"}, about the $y$-axis. Lengths are in centimetres.${fl ? " The bottom is a flat circle at $y = 0$." : ""}`, parts: [
      P(`Find the radius of the circle at the top.`, 1, ans.sf(Math.sqrt(g(h))), `When $y = ${h}$, $x = ${sf(Math.sqrt(g(h)))}$.`),
      P("Find the volume of water that fills it, in cubic centimetres.", 3, ans.sf(V), `$${r2t}$`, `$V = \\pi${INT(0, h, "x^{2}", "y")}$`, `$= ${sf(V)}$`),
    ] };
  });
  add("5.12", 2, false, "t5-vary-area-beside-y-axis", "area-by-integrating-in-y", "equation", ["area-y-axis"], "Find an area against the y-axis", ({ rng }) => {
    const { a, b, p, q, V, tex, xt } = until(() => { const p = rng.int(0, 2), q = p + rng.int(1, 3), b = rng.int(0, 5), a = rng.pick([1, 2, 3]), k = rng.pick(["sq", "rt"]); return k === "sq" ? { p, q, b, a, V: [a * (q ** 3 - p ** 3) + 3 * b * (q - p), 3], tex: "sq", xt: `${co(a, "y^{2}")}${b ? ` + ${b}` : ""}` } : (() => { const P2 = p * p, Q2 = q * q; return { p: P2, q: Q2, b, a, V: [2 * a * (q ** 3 - p ** 3) + 3 * b * (Q2 - P2), 3], tex: "rt", xt: `${co(a, "\\sqrt{y}")}${b ? ` + ${b}` : ""}` }; })(); });
    const an = tex === "sq" ? `${F(a, 3) === "1" ? "" : F(a, 3)}y^{3}${b ? ` + ${co(b, "y")}` : ""}` : `${F(2 * a, 3)}y^{\\frac{3}{2}}${b ? ` + ${co(b, "y")}` : ""}`;
    return { params: { t: tex, a, b, p, q }, stem: `A region is bounded by the curve $x = ${xt}$, the $y$-axis and the lines $y = ${p}$ and $y = ${q}$.`, parts: [
      P("With respect to which variable should $x$ be integrated to find the area of this region?", 1, ans.choice(rng, O("y", "$y$, from $" + p + "$ to $" + q + "$"), [O("x", "$x$, from $" + p + "$ to $" + q + "$", "The limits are values of $y$, and the strips are horizontal."), O("yz", `$y$, from $0$ to $${q + 1}$`, `The region is between $y = ${p}$ and $y = ${q}$.`), O("pi", "$y$, after $x$ is squared and multiplied by $\\pi$", "This gives a volume, not an area.")]), "The region is against the $y$-axis, so use horizontal strips of length $x$ and integrate with respect to $y$."),
      P("Find the exact area of the region.", 3, ans.frac(...V), `$${INT(p, q, `\\left(${xt}\\right)`, "y")}$`, `$= \\left[${an}\\right]_{${p}}^{${q}}$`, `$= ${F(...V)}$`),
    ] };
  });
  add("5.12", 2, true, "t5-vary-hollow-in-a-cylinder", "material-in-a-hollowed-cylinder", "words", ["composite-volume", "volume-x-axis"], "Subtract a hollow from a cylinder", ({ rng }) => {
    const { R, H, c, k, V, W, m } = until(() => { const H = rng.int(6, 14), c = rng.int(12, 30) / 10, k = rng.int(4, 12) / 100, R = Math.ceil(c * Math.exp(k * H)) + rng.int(1, 2), V = Math.PI * c * c * (Math.exp(2 * k * H) - 1) / (2 * k), W = Math.PI * R * R * H - V; return ![V, W].some(edge) && R < 9 && { R, H, c, k, V, W }; }), w = rng.pick(["A wooden cylinder", "A block of stone in the shape of a cylinder", "A plastic cylinder", "A metal cylinder"]);
    return { params: { R, H, c, k }, stem: `${w} has radius $${R}\\text{ cm}$ and length $${H}\\text{ cm}$. Its axis is the $x$-axis, from $x = 0$ to $x = ${H}$. A hole is made through it along the axis. The wall of the hole is made by rotating the curve $y = ${num(c)}\\mathrm{e}^{${num(k)}x}$ about the $x$-axis. Lengths are in centimetres.`, parts: [
      P("Find the volume of the hole, in cubic centimetres.", 2, ans.sf(V), `$\\pi${INT(0, H, `\\left(${num(c)}\\mathrm{e}^{${num(k)}x}\\right)^{2}`)} = ${sf(V)}$`),
      P("Find the volume of the material that is left, in cubic centimetres.", 2, ans.sf(W), `The volume of the cylinder is $\\pi \\times ${R}^{2} \\times ${H} = ${sf(Math.PI * R * R * H, 4)}$.`, `$${sf(Math.PI * R * R * H, 4)} - ${sf(V, 4)} = ${sf(W)}$`),
    ] };
  });
  add(["5.12", "5.5"], 4, true, "t5-vary-ring-between-two-curves", "ring-volume-and-mass", "equation", ["composite-volume", "volume-x-axis"], "Rotate a region between two curves", ({ rng }) => {
    const { A, k, c, a, b, V, S, rho, m } = until(() => { const c = rng.int(2, 6), A = rng.int(5, 12), k = rng.int(4, 20) / 100, f = (x) => A - k * x * x, b = Math.sqrt((A - c) / k), S = 2 * simp((x) => f(x) - c, 0, b), V = 2 * Math.PI * simp((x) => f(x) ** 2 - c * c, 0, b), rho = rng.pick([0.7, 2.7, 7.9, 8.5, 10.5, 1.2]), m = rho * V; return A - c >= 2 && b < 9 && ![b, S, V, m].some(edge) && { A, k, c, a: -b, b, V, S, rho, m }; }), [w, un] = rng.pick([["A ring", "ring"], ["A pulley wheel", "wheel"], ["A bracelet", "bracelet"], ["A bead with a hole through it", "bead"]]), big = m > 9999;
    return { params: { A, k, c, rho }, stem: `${w} is made by rotating a region through $360^\\circ$ about the $x$-axis. The region is bounded by the curve $y = ${A} - ${num(k)}x^{2}$ and the line $y = ${c}$. Lengths are in millimetres.`, parts: [
      P("Find the positive value of $x$ at which the curve and the line meet.", 1, ans.sf(b), `$${A} - ${num(k)}x^{2} = ${c}$ gives $x = ${sf(b)}$.`),
      P("Find the area of the region.", 2, ans.sf(S), `Integrate from $-${sf(b, 4)}$ to $${sf(b, 4)}$.`, `$\\int \\left(${A} - ${num(k)}x^{2} - ${c}\\right)\\mathrm{d}x = ${sf(S)}$ between these limits.`),
      P(`Find the volume of the ${un}, in cubic millimetres.`, 3, ans.sf(V, 3, mis(V, [{ value: 2 * Math.PI * simp((x) => (A - k * x * x - c) ** 2, 0, b), text: "Square each radius first, then subtract." }])), `Subtract the hole from the outer solid: $\\pi\\int \\left((${A} - ${num(k)}x^{2})^{2} - ${c}^{2}\\right)\\mathrm{d}x$`, "The limits are the same as before.", `The volume is $${sf(V)}$.`),
      P(`One cubic millimetre of the material has a mass of $${num(rho)}$ milligrams. Find the mass of the ${un}, in milligrams.`, 1, ans.sf(m), `$${num(rho)} \\times ${sf(V, 4)} = ${sf(m)}$`),
    ] };
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
