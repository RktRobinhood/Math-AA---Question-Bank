/* More ways of practising AA HL subtopics, part 1: counting, partial fractions and complex numbers.
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/vary-c-1.mjs, same ids. */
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

  // ======== 1.10 ========
  G("t1-vary-order-matters", "choose-count", 1, "1.10", "combinations permutations multiplication-addition", "Choose the expression that counts the possibilities", ({ rng }) => {
    const [kind, text, why] = rng.pick([
      ["comb", (n, r) => `A committee of $${r}$ people is chosen from $${n}$ volunteers.`, "All the committee places are the same, so only the set of people matters."],
      ["comb", (n, r) => `A reader takes $${r}$ books from a shelf of $${n}$ different books to pack in a bag.`, "Only the set of books in the bag matters."],
      ["comb", (n, r) => `A smoothie is made by blending $${r}$ different fruits chosen from $${n}$ fruits.`, "The fruits are blended together, so only the set of fruits matters."],
      ["perm", (n, r) => `There are $${n}$ runners in a race and no two finish together. The names of the first $${r}$ runners are listed in finishing order.`, "The finishing order matters and no runner appears twice."],
      ["perm", (n, r) => `A play has $${r}$ different roles. They are given to $${r}$ of $${n}$ actors, one role each.`, "The roles are different, so it matters who gets which role, and no actor is used twice."],
      ["perm", (n, r) => `From $${n}$ different photos, $${r}$ are chosen and hung in a row, from left to right.`, "The position in the row matters and no photo is used twice."],
      ["power", (n, r) => `A code has $${r}$ symbols. Each symbol is one of $${n}$ letters, and letters may be repeated.`, "Each symbol is a separate choice and letters can be used again."],
      ["power", (n, r) => `Each of $${r}$ friends orders one of the $${n}$ dishes on a menu. Several friends may order the same dish.`, "Each friend makes a separate choice from the whole menu."],
    ]);
    const n = rng.int(6, 11), r = rng.int(3, 4);
    const list = [O("comb", `$\\dbinom{${n}}{${r}}$`, "This counts selections in which order does not matter."), O("perm", `$\\dfrac{${n}!}{${n - r}!}$`, "This counts ordered arrangements with no repeats."), O("power", `$${n}^{${r}}$`, "This allows the same item to be used again."), O("other", `$${r}^{${n}}$`, "The base and the power are the wrong way round.")];
    const right = list.find((o) => o.value === kind);
    return { params: { kind, n, r }, stem: text(n, r), parts: [P("Which expression gives the number of different possibilities?", 1, ans.choice(rng, right, list.filter((o) => o !== right)), why, `The number of possibilities is ${right.text}.`)] };
  }, { rep: "words" });
  const pw = (s, t) => (t === 1 ? num(s) : `${s < 0 ? "-" : ""}\\frac{${Math.abs(s)}}{${t}}`);
  G("t1-vary-take-out-factor", "factor-and-inner-coefficient", 1, "1.10", "binomial-rational-index", "Prepare a binomial for expansion by taking out a factor", ({ rng }) => {
    const [s, t, As] = rng.pick([[1, 2, [4, 9, 16, 25, 36]], [1, 3, [8, 27, 64]], [-1, 2, [4, 9, 16, 25]], [-1, 1, [2, 3, 4, 5]], [-2, 1, [2, 3, 4, 5]]]), A = rng.pick(As), b = rng.pick(NZ(-5, 5)), rt = Math.round(A ** (1 / t)), cN = s > 0 ? rt ** s : 1, cD = s > 0 ? 1 : rt ** -s;
    return { params: { A, b, n: s / t }, stem: `The expression $(${expr([[A, ""], [b, "x"]])})^{${pw(s, t)}}$ can be written in the form $c(1 + qx)^{${pw(s, t)}}$, where $c > 0$.`, parts: [
      P("Write down the value of $c$.", 1, ans.frac(cN, cD), `Take the factor $${A}$ out of the bracket. The power applies to it, so $c = ${A}^{${pw(s, t)}}$.`, `$c = ${frac(cN, cD)}$`),
      P("Write down the value of $q$.", 1, ans.frac(b, A), `Inside the bracket every term is divided by $${A}$, so $q = ${frac(b, A)}$.`),
    ] };
  });
  G("t1-vary-allowed-input", "choose-valid-value", 1, "1.10", "validity-interval", "Choose a value for which an infinite expansion can be used", ({ rng }) => {
    const a = rng.pick([-10, -8, -6, -5, -4, 4, 5, 6, 8, 10]), m = Math.abs(a), [s, t] = rng.pick([[1, 2], [-1, 2], [-1, 1], [-2, 1], [1, 3], [-3, 1]]), sg = rng.sign();
    const good = fmt.Q(sg, m + rng.int(1, 4)), bad = [fmt.Q(sg, m - 1), fmt.Q(-sg, m - rng.int(1, 2)), fmt.Q(sg * rng.int(2, 3), m - 1 + (m % 2 ? 1 : 0)), fmt.Q(-sg, 2)].filter((q, i, l) => Math.abs(q.n / q.d) > 1 / m && l.findIndex((x) => x.n === q.n && x.d === q.d) === i), T = (q) => `$x = ${frac(q.n, q.d)}$`;
    return { params: { a }, stem: `The expression $(1 ${sb(a, "x")})^{${pw(s, t)}}$ is expanded as an infinite series in powers of $x$.`, parts: [
      P("For which of these values can the series be used?", 1, ans.choice(rng, O(good.n / good.d, T(good)), bad.map((q) => O(q.n / q.d, T(q), `Here $|${num(a)}x|$ is not less than $1$.`))), `The series is valid when $|${num(a)}x| < 1$, which means $|x| < ${frac(1, m)}$.`, `Only ${T(good)} satisfies this.`),
    ] };
  });

  // ======== 1.11 ========
  const pf = (A, r, B, s) => `${A < 0 ? "-" : ""}\\dfrac{${Math.abs(A)}}{${lin(1, -r)}} ${B < 0 ? "-" : "+"} \\dfrac{${Math.abs(B)}}{${lin(1, -s)}}`;
  G("t1-vary-pf-recombine", "single-numerator", 1, "1.11", "distinct-linear-factors", "Put two partial fractions back together", ({ rng }) => {
    const { A, B, r, s } = until(() => { const [r, s] = rng.sample(NZ(-6, 6), 2), A = rng.pick(NZ(-5, 5)), B = rng.pick(NZ(-5, 5)); return A + B && A * s + B * r && { A, B, r, s }; });
    const a = A + B, b = -(A * s + B * r);
    return { params: { A, B, r, s }, stem: `The expression $${pf(A, r, B, s)}$ is written as the single fraction $\\dfrac{ax + b}{${factor(r)}${factor(s)}}$.`, parts: [
      P("Find the value of $a$.", 1, ans.int(a), `The numerator is $${expr([[A, factor(s)], [B, factor(r)]])}$.`, `The coefficient of $x$ is $a = ${A} ${signed(B)} = ${num(a)}$.`),
      P("Find the value of $b$.", 1, ans.int(b), `The constant term is $b = ${paren(A)} \\times ${paren(-s)} + ${paren(B)} \\times ${paren(-r)} = ${num(b)}$.`),
    ] };
  });
  G("t1-vary-pf-right-form", "choose-form", 1, "1.11", "distinct-linear-factors", "Choose the correct form for a partial fraction split", ({ rng }) => {
    const { r, s } = until(() => { const [r, s] = rng.sample([-7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7], 2); return r + s && { r, s }; });
    const a = rng.int(2, 7), b = rng.pick(NZ(-9, 9)), f = (u, v, j) => (j === "sum" ? `$\\dfrac{A}{${lin(1, -u)}} + \\dfrac{B}{${lin(1, -v)}}$` : `$\\dfrac{A}{${lin(1, -u)}} \\times \\dfrac{B}{${lin(1, -v)}}$`);
    return { params: { r, s }, stem: `The expression $\\dfrac{${lin(a, b)}}{${poly([1, -(r + s), r * s])}}$ is to be split into partial fractions, where $A$ and $B$ are constants.`, parts: [
      P("Which form should be used?", 2, ans.choice(rng, O([r, s, "sum"], f(r, s, "sum")), [O([-r, -s, "sum"], f(-r, -s, "sum"), "Expand these two factors: the coefficient of $x$ has the wrong sign."), O([r, s, "product"], f(r, s, "product"), "Partial fractions are added, not multiplied."), O([1, r * s, "sum"], f(1, r * s, "sum"), "These numbers multiply to the constant term, but the coefficient of $x$ is wrong.")]),
        `Factorise the denominator: $${poly([1, -(r + s), r * s])} = ${factor(r)}${factor(s)}$`, `There is one fraction for each linear factor, and they are added: ${f(r, s, "sum")}`),
    ] };
  });
  G("t1-vary-pf-test-by-value", "choose-split", 1, "1.11", "cover-up-or-compare", "Test a partial fraction split with a value of x", ({ rng }) => {
    const { A, B, r, s } = until(() => { const [r, s] = rng.sample(NZ(-5, 5), 2), A = rng.pick(NZ(-6, 6)), B = rng.pick(NZ(-6, 6)); return Math.abs(A) !== Math.abs(B) && A + B && { A, B, r, s }; }), a = A + B, b = -(A * s + B * r);
    const o = (A, B, w) => O([A, B], `$${pf(A, r, B, s)}$`, w);
    return { params: { a, b, r, s }, stem: `Consider $\\dfrac{${lin(a, b)}}{${factor(r)}${factor(s)}}$.`, parts: [
      P("Which expression is equal to it?", 2, ans.choice(rng, o(A, B), [o(B, A, "The two numerators have been swapped."), o(-A, -B, "Both numerators have the wrong sign."), o(A, -B, "The second numerator has the wrong sign.")]),
        `The numerators must agree: $${lin(a, b)} = A${factor(s)} + B${factor(r)}$`, `Let $x = ${num(r)}$: $${num(a * r + b)} = ${coef(r - s, "A")}$, so $A = ${num(A)}$.`, `Let $x = ${num(s)}$: $${num(a * s + b)} = ${coef(s - r, "B")}$, so $B = ${num(B)}$.`),
    ] };
  });
  G("t1-vary-pf-unknown-numerator", "one-numerator-given", 2, "1.11", "distinct-linear-factors cover-up-or-compare", "Find an unknown numerator when one partial fraction is known", ({ rng }) => {
    const { A, B, r, s } = until(() => { const [r, s] = rng.sample(NZ(-6, 6), 2), A = rng.pick(NZ(-7, 7)), B = rng.pick(NZ(-7, 7)); return A + B && A * s + B * r && { A, B, r, s }; });
    const k = A + B, m = -(A * s + B * r);
    return { params: { B, m, r, s }, stem: `It is given that $\\dfrac{kx ${signed(m)}}{${factor(r)}${factor(s)}} = \\dfrac{A}{${lin(1, -r)}} ${B < 0 ? "-" : "+"} \\dfrac{${Math.abs(B)}}{${lin(1, -s)}}$, where $A$ and $k$ are constants.`, parts: [
      P("Find the value of $A$.", 3, ans.int(A), `Compare the numerators: $kx ${signed(m)} = A${factor(s)} ${sb(B, factor(r))}$`, `Constant terms: $${num(m)} = ${coef(-s, "A")} ${signed(-B * r)}$`, `$A = ${num(A)}$`),
      P("Find the value of $k$.", 1, ans.int(k), `Coefficients of $x$: $k = A ${signed(B)} = ${num(k)}$`),
    ] };
  });
  G("t1-vary-pf-missing-factor", "unknown-in-denominator", 2, "1.11", "distinct-linear-factors cover-up-or-compare", "Find the missing constant in a denominator", ({ rng }) => {
    const { r, a, B } = until(() => { const r = rng.pick(NZ(-6, 6)), a = rng.int(1, 9), B = rng.int(1, 6); return a + r > 1 && { r, a, B }; }), c = B * (a + r);
    return { params: { r, B, c }, stem: `It is given that $\\dfrac{${c}}{${factor(r)}(x + a)} = \\dfrac{${B}}{${lin(1, -r)}} - \\dfrac{${B}}{x + a}$, where $a$ is a positive constant.`, parts: [
      P("Find the value of $a$.", 3, ans.int(a), `Put the right-hand side over the common denominator. The numerator is $${k1(B)}(x + a) - ${k1(B)}${factor(r)}$.`, `The terms in $x$ cancel, which leaves $${coef(B, "a")} ${signed(B * r)}$.`, `$${coef(B, "a")} ${signed(B * r)} = ${c}$, so $a = ${a}$.`),
    ] };
  });
  G("t1-vary-pf-area", "logarithm-argument", 2, ["1.11", "5.15"], "before-integrating cover-up-or-compare AHL5.15.partial-fraction-integral", "Use a partial fraction split to integrate", ({ rng }) => {
    const { p, d, m, u, v } = until(() => { const p = rng.int(1, 5), d = rng.int(1, 4), m = rng.int(1, 3), u = rng.int(0, 3), v = u + rng.int(1, 4); return (m === 1 ? d > 1 : d < 3) && Math.max((v + p + d) * (u + p), (v + p) * (u + p + d)) ** m < 9999 && { p, d, m, u, v }; }), q = p + d;
    const one = (v + p) * (u + q), two = (v + q) * (u + p), N = one ** m, D2 = two ** m, L = (t) => `${k1(m)}\\ln\\left(${t}\\right)`;
    return { params: { p, q, m, u, v }, stem: `Let $f(x) = \\dfrac{${m * d}}{(x + ${p})(x + ${q})}$, for $x \\ge 0$.`, parts: [
      P(`It is given that $f(x) = \\dfrac{A}{x + ${p}} - \\dfrac{A}{x + ${q}}$. Find the value of $A$.`, 1, ans.int(m), `$A(x + ${q}) - A(x + ${p}) = ${coef(d, "A")}$`, `$${coef(d, "A")} = ${m * d}$, so $A = ${m}$.`),
      P(`Given that $${INT(u, v, "f(x)")} = \\ln k$, find the exact value of $k$.`, 3, ans.frac(N, D2), `$${INT(null, null, "f(x)")} = ${k1(m)}\\ln(x + ${p}) - ${k1(m)}\\ln(x + ${q}) + C = ${L(`\\dfrac{x + ${p}}{x + ${q}}`)} + C$`, `From $${u}$ to $${v}$: $${L(frac(v + p, v + q))} - ${L(frac(u + p, u + q))} = ${L(frac(one, two))}$`, m === 1 ? `$k = ${frac(N, D2)}$` : `$k = \\left(${frac(one, two)}\\right)^{${m}} = ${frac(N, D2)}$`),
    ] };
  });
  G("t1-vary-pf-quadratic-first", "constants-after-factorising", 2, "1.11", "distinct-linear-factors cover-up-or-compare", "Factorise a quadratic with a leading coefficient, then split", ({ rng }) => {
    const { a, b, r, A, B } = until(() => { const a = rng.int(2, 4), b = rng.pick(NZ(-5, 5)), r = rng.pick(NZ(-4, 4)), A = rng.pick(NZ(-6, 6)), B = rng.pick(NZ(-6, 6)); return gcd(a, b) === 1 && a * r + b && A + a * B > 0 && b * B - A * r && { a, b, r, A, B }; });
    const c1 = A + a * B, c0 = b * B - A * r, h = a * r + b;
    return { params: { a, b, r, c1, c0 }, stem: `The expression $\\dfrac{${lin(c1, c0)}}{${poly([a, b - a * r, -b * r])}}$ can be written as $\\dfrac{A}{${lin(a, b)}} + \\dfrac{B}{x ${signed(-r)}}$, where $A$ and $B$ are constants.`, parts: [
      P("Find the value of $B$.", 2, ans.int(B), `$${poly([a, b - a * r, -b * r])} = (${lin(a, b)})${factor(r)}$, so $${lin(c1, c0)} = A${factor(r)} + B(${lin(a, b)})$`, `Let $x = ${num(r)}$: $${num(c1 * r + c0)} = ${coef(h, "B")}$`, `$B = ${num(B)}$`),
      P("Find the value of $A$.", 2, ans.int(A), `Compare the coefficients of $x$: $${num(c1)} = A ${sb(a, "B")}$`, `$A = ${num(c1)} - ${a} \\times ${paren(B)} = ${num(A)}$`),
    ] };
  });
  G("t1-vary-pf-then-series", "coefficient-and-validity", 3, ["1.11", "1.10"], "distinct-linear-factors AHL1.10.binomial-rational-index AHL1.10.validity-interval", "Split a fraction, then expand it as a series", ({ rng }) => {
    const { p, q, A, B } = until(() => { const p = rng.pick(NZ(-4, 4)), q = rng.pick([1, 2, 3, 4, 5]), A = rng.pick(NZ(-4, 5)), B = rng.pick(NZ(-4, 5)); return Math.abs(p) !== q && A + B && A * q + B * p && A * p * p + B * q * q && A + B > 0 && { p, q, A, B }; });
    const c0 = A + B, c1 = A * q + B * p, x2 = A * p * p + B * q * q, mx = Math.max(Math.abs(p), q), L = (u) => `1 ${sb(u, "x")}`;
    return { params: { p, q, c0, c1 }, stem: `Let $f(x) = \\dfrac{${expr([[c0, ""], [c1, "x"]])}}{(${L(p)})(${L(q)})} = \\dfrac{A}{${L(p)}} + \\dfrac{B}{${L(q)}}$, where $A$ and $B$ are constants.`, parts: [
      P("Find the value of $A$.", 2, ans.int(A), `$${expr([[c0, ""], [c1, "x"]])} = A(${L(q)}) + B(${L(p)})$`, `Let $x = ${frac(-1, p)}$: $${frac(c0 * p - c1, p)} = ${coef([p - q, p], "A")}$, so $A = ${num(A)}$.`),
      P("Find the value of $B$.", 1, ans.int(B), `Compare the constant terms: $A + B = ${num(c0)}$, so $B = ${num(B)}$.`),
      P("The function $f$ is expanded as a series in ascending powers of $x$. Find the coefficient of $x^{2}$.", 3, ans.int(x2), `$(1 + u)^{-1} = 1 - u + u^{2} - \\dots$`, `The coefficients of $x^{2}$ in the two parts are $${paren(A)} \\times ${paren(p)}^{2}$ and $${paren(B)} \\times ${q}^{2}$.`, `Their sum is $${num(A * p * p)} ${signed(B * q * q)} = ${num(x2)}$.`),
      P("The series is valid for $|x| < c$. Write down the greatest possible value of $c$.", 1, ans.frac(1, mx), `Both $|${k1(p)}x| < 1$ and $|${k1(q)}x| < 1$ are needed.`, `The stricter condition is $|x| < ${frac(1, mx)}$.`),
    ] };
  });
  G("t1-vary-pf-spread-time", "time-and-size", 4, ["1.11", "5.15"], "before-integrating distinct-linear-factors AHL5.15.partial-fraction-integral", "Use partial fractions to find how long a spread takes", ({ rng }) => {
    const { N, h, a, b, t, T, x } = until(() => { const N = 100 * rng.int(3, 12), h = rng.int(3, 12) / 2, a = 5 * rng.int(2, 10), b = N / 2 + 10 * rng.int(-6, 9), t = rng.int(4, 15), T = h * Math.log((b * (N - a)) / (a * (N - b))), e = Math.exp(t / h), x = (N * a * e) / (N - a + a * e); return safe(T) && safe(x) && b > 3 * a && b < 0.9 * N && x < 0.9 * N && x > 2 * a && Math.abs(x - b) > 20 && { N, h, a, b, t, T, x }; }), c = N * h;
    return { params: { c, N, a, b, t }, stem: `A message spreads through a school of $${num(N)}$ students. At first $${a}$ students have seen it. The time, $t$ days, until $x$ students have seen it is modelled by $t = ${INT(a, "x", `\\dfrac{${num(c)}}{u(${num(N)} - u)}`, "u")}$, for $${a} \\le x < ${num(N)}$.`, parts: [
      P(`It is given that $\\dfrac{${num(c)}}{u(${num(N)} - u)} = \\dfrac{A}{u} + \\dfrac{A}{${num(N)} - u}$. Find the value of $A$.`, 2, ans.dec(h), `$${num(c)} = A(${num(N)} - u) + Au = ${num(N)}A$`, `$A = ${num(h)}$`),
      P(`Find the number of days until $${b}$ students have seen the message. Give your answer to three significant figures.`, 3, ans.sf(T), `$t = ${num(h)}\\left[\\ln u - \\ln(${num(N)} - u)\\right]_{${a}}^{x} = ${num(h)}\\ln\\left(\\dfrac{${N - a}x}{${a}(${num(N)} - x)}\\right)$`, `Put $x = ${b}$: $t = ${sf(T)}$`),
      P(`Find the value of $x$ given by the model when $t = ${t}$. Give your answer to three significant figures.`, 2, ans.sf(x), `Solve $${num(h)}\\ln\\left(\\dfrac{${N - a}x}{${a}(${num(N)} - x)}\\right) = ${t}$ on a GDC.`, `$x = ${sf(x)}$`),
    ] };
  }, { rep: "words" });

  // ======== 1.12 ========
  G("t1-vary-power-of-i", "power-and-next-one", 1, "1.12", "arithmetic", "Work out a power of i from the cycle of four", ({ rng }) => {
    const n = until(() => { const n = rng.int(10, 99); return n % 4 && n; }), all = ["1", I, "-1", `-${I}`], k = n % 4;
    return { params: { n }, stem: `Let $z = ${I}^{${n}}$.`, parts: [
      P("Which is the value of $z$?", 1, ans.choice(rng, O(k, `$${all[k]}$`), [0, 1, 2, 3].filter((j) => j !== k).map((j) => O(j, `$${all[j]}$`, `Powers of $${I}$ repeat every four. Look at the remainder when $${n}$ is divided by $4$.`))), `The powers of $${I}$ repeat every four: $${I},\\ -1,\\ -${I},\\ 1$`, `$${n} = 4 \\times ${(n - k) / 4} + ${k}$, so $${I}^{${n}} = ${k === 1 ? I : `${I}^{${k}} = ${all[k]}`}$.`),
      P(`Find the smallest positive integer $m$ for which $${I}^{${n} + m} = 1$.`, 1, ans.int(4 - k), `The power must be a multiple of $4$. The next one after $${n}$ is $${n + 4 - k}$, so $m = ${4 - k}$.`),
    ] };
  });
  G("t1-vary-match-parts", "two-real-unknowns", 1, "1.12", "equate-parts", "Match real and imaginary parts to find two unknowns", ({ rng }) => {
    const { a, b, c, d, x, y } = until(() => { const a = rng.int(2, 5), b = rng.pick(NZ(-7, 7)), c = rng.int(1, 4), d = rng.pick(NZ(-7, 7)), x = rng.pick(NZ(-6, 6)), y = rng.pick(NZ(-6, 6)); return a * x + b && c * y + d && { a, b, c, d, x, y }; });
    return { params: { a, b, c, d, e: a * x + b, f: c * y + d }, stem: `The real numbers $x$ and $y$ satisfy $(${lin(a, b)}) + (${lin(c, d, "y")})${I} = ${cx(a * x + b, c * y + d)}$.`, parts: [
      P("Find the value of $x$.", 1, ans.int(x), `The real parts are equal: $${lin(a, b)} = ${num(a * x + b)}$`, `$x = ${num(x)}$`),
      P("Find the value of $y$.", 1, ans.int(y), `The imaginary parts are equal: $${lin(c, d, "y")} = ${num(c * y + d)}$`, `$y = ${num(y)}$`),
    ] };
  });
  G("t1-vary-argument-quadrant", "choose-argument", 1, "1.12", "modulus-argument-values argand-diagram", "Use the quadrant to choose the argument", ({ rng }) => {
    const { p, q } = until(() => { const p = rng.int(1, 9), q = rng.int(1, 9); return p !== q && { p, q }; }), sx = rng.sign(), sy = rng.sign(), a = sx * p, b = sy * q, t = Math.atan(q / p), at = `\\arctan\\left(${frac(q, p)}\\right)`;
    const all = [[t, `$${at}$`, "This is the angle for a number in the first quadrant."], [Math.PI - t, `$\\pi - ${at}$`, "This is the angle for a number in the second quadrant."], [t - Math.PI, `$${at} - \\pi$`, "This is the angle for a number in the third quadrant."], [-t, `$-${at}$`, "This is the angle for a number in the fourth quadrant."]], i = sx > 0 ? (sy > 0 ? 0 : 3) : sy > 0 ? 1 : 2;
    return { params: { a, b }, stem: `Let $z = ${cx(a, b)}$.`, parts: [
      P("Which is the argument of $z$, where $-\\pi < \\arg z \\le \\pi$?", 2, ans.choice(rng, O(all[i][0], all[i][1]), all.filter((_, j) => j !== i).map((o) => O(...o))), `The point $${pt(a, b)}$ is in the ${["first", "second", "third", "fourth"][i]} quadrant of the Argand diagram.`, `The acute angle between the real axis and the line from the origin to the point is $${at}$.`, `Measured from the positive real axis, the argument is ${all[i][1]}.`),
    ] };
  });
  G("t1-vary-square-slip", "correct-a-squared-number", 1, "1.12", "arithmetic", "Correct a mistake in squaring a complex number", ({ rng }) => {
    const { a, b } = until(() => { const a = rng.pick(NZ(-7, 7)), b = rng.pick(NZ(-7, 7)); return Math.abs(a) !== Math.abs(b) && { a, b }; }), who = rng.pick(["Ada", "Ben", "Chloe", "Dev", "Ela", "Finn"]);
    return { params: { a, b }, stem: `${who} writes $(${cx(a, b)})^{2} = ${a * a} ${sb(2 * a * b, I)} + ${b * b}$. The last term is wrong.`, parts: [
      P(`Find the correct real part of $(${cx(a, b)})^{2}$.`, 2, ans.int(a * a - b * b, { misconceptions: [{ value: a * a + b * b, text: `Remember that $${I}^{2} = -1$.` }] }), `The last term is $(${coef(b, I)})^{2} = ${coef(b * b, `${I}^{2}`)}$, and $${I}^{2} = -1$, so it is $-${b * b}$.`, `The real part is $${a * a} - ${b * b} = ${num(a * a - b * b)}$.`),
    ] };
  }, { rep: "words" });
  G("t1-vary-argand-parallelogram", "sum-and-diagonal", 2, "1.12", "argand-diagram arithmetic", "Use a parallelogram in the Argand diagram", ({ rng }) => {
    const { a, b, c, d } = until(() => { const [a, b, c, d] = [0, 0, 0, 0].map(() => rng.pick(NZ(-7, 7))); return a * d - b * c && a + c && b + d && a !== c && b !== d && { a, b, c, d }; }), S = (a - c) ** 2 + (b - d) ** 2;
    return { params: { a, b, c, d }, stem: `In an Argand diagram, the points $\\mathrm{A}$ and $\\mathrm{B}$ represent $z = ${cx(a, b)}$ and $w = ${cx(c, d)}$. The origin is $\\mathrm{O}$, and $\\mathrm{OACB}$ is a parallelogram.`, parts: [
      P("The point $\\mathrm{C}$ represents the complex number $u$. Find the real part of $u$.", 1, ans.int(a + c), `Moving from $\\mathrm{A}$ to $\\mathrm{C}$ is the same as moving from $\\mathrm{O}$ to $\\mathrm{B}$, so $u = z + w$.`, `The real part is $${a} ${signed(c)} = ${num(a + c)}$.`),
      P("Write down the imaginary part of $u$.", 1, ans.int(b + d), `$${b} ${signed(d)} = ${num(b + d)}$`),
      P("Find the exact length of the diagonal $[\\mathrm{AB}]$.", 2, ans.exact(Math.sqrt(S), surd(S)), `$\\mathrm{AB} = |z - w| = |${cx(a - c, b - d)}|$`, `$= \\sqrt{${paren(a - c)}^{2} + ${paren(b - d)}^{2}} = ${surd(S)}$`),
    ] };
  }, { rep: "words" });
  G("t1-vary-force-real", "constant-for-real-or-imaginary", 2, "1.12", "arithmetic equate-parts", "Choose a constant that makes a product real or purely imaginary", ({ rng }) => {
    const real = rng.bool(), { a, b, c, k } = until(() => { const a = rng.pick(NZ(-6, 6)), b = rng.pick(NZ(-5, 5)), c = rng.pick(NZ(-5, 5)), k = real ? (-a * b) / c : (a * c) / b; return Number.isInteger(k) && k && Math.abs(k) < 13 && Math.abs(b) !== Math.abs(c) && { a, b, c, k }; });
    const re = expr([[b, "k"], [-a * c, ""]]), im = expr([[c, "k"], [a * b, ""]]), val = real ? k * b - a * c : k * c + a * b;
    return { params: { a, b, c, real }, stem: `Let $z = (k ${sb(a, I)})(${cx(b, c)})$, where $k$ is a real constant.`, parts: [
      P(`Find the value of $k$ for which $z$ is ${real ? "a real number" : "purely imaginary"}.`, 3, ans.int(k), `Expand and use $${I}^{2} = -1$: $z = (${re}) + (${im})${I}$`, real ? `$z$ is real when its imaginary part is zero: $${im} = 0$` : `$z$ is purely imaginary when its real part is zero: $${re} = 0$`, `$k = ${num(k)}$`),
      P(`For this value of $k$, write down the ${real ? "real" : "imaginary"} part of $z$.`, 1, ans.int(val), `Put $k = ${num(k)}$ into $${real ? re : im}$. The value is $${num(val)}$.`),
    ] };
  });
  G("t1-vary-number-with-conjugate", "number-from-conjugate-equation", 2, "1.12", "conjugate equate-parts modulus-argument-values", "Solve an equation that contains a number and its conjugate", ({ rng }) => {
    const k = rng.pick([-5, -4, -3, -2, 2, 3, 4, 5]), x = rng.pick(NZ(-6, 6)), y = rng.pick(NZ(-6, 6));
    return { params: { k, p: (1 + k) * x, q: (1 - k) * y }, stem: `The complex number $z$ satisfies $z ${sb(k, "z^{\\ast}")} = ${cx((1 + k) * x, (1 - k) * y)}$, where $z^{\\ast}$ is the conjugate of $z$.`, parts: [
      P("Find the real part of $z$.", 2, ans.int(x), `Let $z = x + y${I}$. Then $z^{\\ast} = x - y${I}$.`, `The left-hand side is $${coef(1 + k, "x")} ${sb(1 - k, `y${I}`)}$.`, `Real parts: $${coef(1 + k, "x")} = ${num((1 + k) * x)}$, so $x = ${num(x)}$.`),
      P("Find the imaginary part of $z$.", 1, ans.int(y), `Imaginary parts: $${coef(1 - k, "y")} = ${num((1 - k) * y)}$, so $y = ${num(y)}$.`),
      P("Find the value of $zz^{\\ast}$.", 1, ans.int(x * x + y * y), `$zz^{\\ast} = x^{2} + y^{2} = ${paren(x)}^{2} + ${paren(y)}^{2} = ${x * x + y * y}$`),
    ] };
  });
  const TRI = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10], [8, 15, 17], [15, 8, 17], [7, 24, 25], [9, 12, 15], [12, 9, 15]];
  G("t1-vary-modulus-of-product", "parameter-from-modulus", 2, "1.12", "modulus-argument-values arithmetic", "Use the modulus of a product to find a parameter", ({ rng }) => {
    const [k, a, h] = rng.pick(TRI), { b, c } = until(() => { const b = rng.pick(NZ(-6, 6)), c = rng.pick(NZ(-6, 6)); return Math.abs(b) !== Math.abs(c) && !Number.isInteger(Math.hypot(b, c)) && { b, c }; }), sa = a * rng.sign(), S = b * b + c * c;
    return { params: { a: sa, b, c, M2: h * h * S }, stem: `Let $z = k ${sb(sa, I)}$ and $w = ${cx(b, c)}$, where $k$ is a positive constant. It is given that $|zw| = ${surd(S, h)}$.`, parts: [
      P("Find the exact value of $|w|$.", 1, ans.exact(Math.sqrt(S), surd(S)), `$|w| = \\sqrt{${paren(b)}^{2} + ${paren(c)}^{2}} = ${surd(S)}$`),
      P("Hence find the value of $k$.", 3, ans.int(k), `$|zw| = |z||w|$, so $|z| = ${h}$.`, `$k^{2} + ${a * a} = ${h * h}$`, `$k^{2} = ${k * k}$ and $k > 0$, so $k = ${k}$.`),
    ] };
  });
  G("t1-vary-complex-coefficients", "second-root-and-coefficients", 3, "1.12", "complex-quadratic arithmetic equate-parts", "A quadratic with complex coefficients: use one root to find the other", ({ rng }) => {
    const { a, b, c, d } = until(() => { const [a, b, c, d] = [0, 0, 0, 0].map(() => rng.pick(NZ(-5, 5))); return a + c && b + d && (a !== c || b !== d) && a * c - b * d && a * d + b * c && { a, b, c, d }; });
    const s = [-(a + c), -(b + d)], p = [a * c - b * d, a * d + b * c];
    return { params: { a, b, s }, stem: `The equation $z^{2} + (${cx(...s)})z + w = 0$, where $w$ is a complex constant, has one solution $z_{1} = ${cx(a, b)}$ and a second solution $z_{2}$.`, parts: [
      P("Explain why $z_{2}$ does not have to be the conjugate of $z_{1}$.", 1, ans.self("The coefficients are not all real, so the conjugate root theorem does not apply."), "Complex roots come in conjugate pairs only when all the coefficients are real.", `Here the coefficient of $z$ is $${cx(...s)}$, which is not real.`),
      P("Find the real part of $z_{2}$.", 2, ans.int(c), `The sum of the solutions is $-(${cx(...s)}) = ${cx(a + c, b + d)}$.`, `$z_{2} = ${cx(a + c, b + d)} - (${cx(a, b)}) = ${cx(c, d)}$, so the real part is $${num(c)}$.`),
      P("Write down the imaginary part of $z_{2}$.", 1, ans.int(d), `From $z_{2} = ${cx(c, d)}$, it is $${num(d)}$.`),
      P("Find the real part of $w$.", 2, ans.int(p[0]), `$w$ is the product of the solutions: $w = (${cx(a, b)})(${cx(c, d)})$`, `$= ${cx(...p)}$, so the real part is $${num(p[0])}$.`),
    ] };
  });
  G("t1-vary-argument-condition", "parameter-from-argument", 4, "1.12", "modulus-argument-values arithmetic", "Find a parameter from the argument of a product", ({ rng }) => {
    const { b, c, a, th, k, m } = until(() => { const b = rng.int(1, 6), c = rng.pick(NZ(-6, 6)), a = rng.int(2, 9), th = rng.int(3, 28) / 10, t = Math.tan(th), k = (-t * a * c - a * b) / (c - t * b), re = k * b - a * c, im = k * c + a * b, m = Math.hypot(re, im); return im > 0 && k > 0.5 && k < 30 && safe(k) && safe(m) && Math.abs(Math.atan2(im, re) - th) < 1e-9 && { b, c, a, th, k, m }; });
    return { params: { a, b, c, th }, stem: `Let $z = (k + ${a}${I})(${cx(b, c)})$, where $k$ is a real constant. It is given that $\\arg z = ${num(th)}$ radians.`, parts: [
      P("Write the real part of $z$ in the form $pk + q$. Find the value of $q$.", 2, ans.int(-a * c), `$z = ${coef(b, "k")} ${sb(c, `k${I}`)} ${sb(a * b, I)} ${sb(a * c, `${I}^{2}`)}$`, `The real part is $${lin(b, -a * c, "k")}$, so $q = ${num(-a * c)}$.`),
      P("Find the value of $k$. Give your answer to three significant figures.", 3, ans.sf(k), `The imaginary part is $${lin(c, a * b, "k")}$.`, `$\\dfrac{${lin(c, a * b, "k")}}{${lin(b, -a * c, "k")}} = \\tan ${num(th)}$`, `Solve on a GDC: $k = ${sf(k)}$. The imaginary part is then positive, as it must be for this argument.`),
      P("Hence find $|z|$. Give your answer to three significant figures.", 2, ans.sf(m), `$|z| = |k + ${a}${I}| \\times |${cx(b, c)}| = \\sqrt{k^{2} + ${a * a}} \\times ${surd(b * b + c * c)}$`, `$|z| = ${sf(m)}$`),
    ] };
  });

  // ======== 1.13 ========
  const ANG = [[1, 12], [1, 8], [1, 6], [1, 5], [1, 4], [1, 3], [2, 5], [5, 12], [3, 8]], SP = [[1, 6], [1, 4], [1, 3], [2, 3], [3, 4], [5, 6]];
  const eu = (r, n, d) => `${r === 1 ? "" : num(r)}${EX}^{${n < 0 ? "-" : ""}\\frac{${Math.abs(n) === 1 ? "" : Math.abs(n)}\\pi ${I}}{${d}}}`, sum = (a, b, s = 1) => fmt.Q(a[0] * b[1] + s * b[0] * a[1], a[1] * b[1]);
  G("t1-vary-combine-euler", "modulus-and-argument-of-product", 1, "1.13", "multiply-divide-polar", "Multiply or divide two numbers in Euler form", ({ rng }) => {
    const { a, b, div, S, r, s } = until(() => { const a = rng.pick(ANG), b = rng.pick(ANG), div = rng.bool(), S = sum(a, b, div ? -1 : 1), s = rng.int(2, 6); return a !== b && S.d <= 24 && S.n > 0 && { a, b, div, S, r: div ? s * rng.int(2, 6) : rng.int(2, 9), s }; }), R = div ? r / s : r * s, X = div ? "\\dfrac{z}{w}" : "zw";
    return { params: { r, s, a: a[0] / a[1], b: b[0] / b[1], div }, stem: `Let $z = ${eu(r, ...a)}$ and $w = ${eu(s, ...b)}$.`, parts: [
      P(`Write down the modulus of $${X}$.`, 1, ans.int(R), `${div ? "Divide" : "Multiply"} the moduli: $${r} ${div ? "\\div" : "\\times"} ${s} = ${R}$`),
      P(`Find the exact argument of $${X}$, in radians, between $0$ and $\\pi$.`, 1, ans.exact((S.n / S.d) * Math.PI, piFrac(S.n, S.d)), `${div ? "Subtract" : "Add"} the arguments: $${piFrac(...a)} ${div ? "-" : "+"} ${piFrac(...b)} = ${piFrac(S.n, S.d)}$`),
    ] };
  });
  G("t1-vary-principal-argument", "argument-in-range", 1, "1.13", "cartesian-to-polar", "Bring an argument into the principal range", ({ rng }) => {
    const { n0, d, k, r } = until(() => { const d = rng.pick([3, 4, 5, 6, 7, 8]), n0 = rng.int(1, d - 1) * rng.sign(), k = rng.pick([-2, -1, 1, 2]); return gcd(n0, d) === 1 && { n0, d, k, r: rng.int(2, 9) }; }), n = n0 + 2 * k * d;
    return { params: { n, d }, stem: `Let $z = ${r}\\left(\\cos\\left(${piFrac(n, d)}\\right) + ${I}\\sin\\left(${piFrac(n, d)}\\right)\\right)$.`, parts: [
      P("Find the exact argument of $z$, where $-\\pi < \\arg z \\le \\pi$.", 2, ans.exact((n0 / d) * Math.PI, piFrac(n0, d)), `Adding or subtracting a multiple of $2\\pi$ does not change the complex number.`, `$${piFrac(n, d)} ${k > 0 ? "-" : "+"} ${piFrac(2 * Math.abs(k))} = ${piFrac(n0, d)}$, which is in the required range.`),
    ] };
  });
  G("t1-vary-match-polar-form", "choose-polar-form", 1, "1.13", "cartesian-to-polar", "Match a Cartesian number with its Euler form", ({ rng }) => {
    const [n, d] = rng.pick(SP), sg = rng.sign(), m = rng.int(1, 6), c = cosAt(n, d), s = sinAt(n, d), r2 = d === 4 ? 2 * m * m : 4 * m * m, r = d === 4 ? surd(2, m) : num(2 * m), f = d === 4 ? [m * Math.sign(c[0]), 1, 1] : [2 * m * c[0], c[1], c[2]], g = d === 4 ? [m, 1, 1] : [2 * m * s[0], s[1], s[2]], e = (r, a, b) => `$${r}${EX}^{${a < 0 ? "-" : ""}\\frac{${Math.abs(a) === 1 ? "" : Math.abs(a)}\\pi ${I}}{${b}}}$`;
    const im = rq(...g), z = `${rq(...f)} ${sg < 0 ? "-" : "+"} ${im === "1" ? "" : im}${I}`, R = Math.sqrt(r2), o = (q, sg, w) => O([R, (sg * q) / d], e(r, sg * q, d), w);
    return { params: { x: rv(...f), y: sg * rv(...g) }, stem: `Let $z = ${z}$.`, parts: [
      P("Which is equal to $z$?", 2, ans.choice(rng, o(n, sg), [o(n, -sg, "This is the conjugate: its imaginary part has the opposite sign."), o(d - n, sg, "This has the correct imaginary part, but its real part has the opposite sign."), O([r2, (sg * n) / d], e(num(r2), sg * n, d), "The modulus needs a square root.")]),
        `$|z| = \\sqrt{${num(Math.round(rv(...f) ** 2))} + ${num(Math.round(rv(...g) ** 2))}} = ${r}$`, `$z$ is in the ${sg > 0 ? (c[0] > 0 ? "first" : "second") : c[0] > 0 ? "fourth" : "third"} quadrant, and its argument is $${piFrac(sg * n, d)}$.`),
    ] };
  });
  G("t1-vary-undo-product", "missing-factor-polar", 2, "1.13", "multiply-divide-polar polar-to-cartesian", "Find a missing factor in polar form, then write it in Cartesian form", ({ rng }) => {
    const { a, b, r, s, S } = until(() => { const a = rng.pick(ANG), b = rng.pick(SP), S = sum(a, b); return S.d <= 24 && S.n < S.d && { a, b, r: rng.int(2, 5), s: rng.int(2, 8), S }; });
    const im = rng.bool(), c = im ? sinAt(...b) : cosAt(...b), tex = rq(s * c[0], c[1], c[2]);
    return { params: { r, a: a[0] / a[1], R: r * s, S: S.n / S.d, im }, stem: `The complex numbers $z$ and $w$ satisfy $zw = ${eu(r * s, S.n, S.d)}$ and $z = ${eu(r, ...a)}$.`, parts: [
      P("Write down the modulus of $w$.", 1, ans.int(s), `$|w| = |zw| \\div |z| = ${r * s} \\div ${r} = ${s}$`),
      P("Find the exact argument of $w$, in radians, between $0$ and $\\pi$.", 1, ans.exact((b[0] / b[1]) * Math.PI, piFrac(...b)), `$\\arg w = \\arg(zw) - \\arg z = ${piFrac(S.n, S.d)} - ${piFrac(...a)} = ${piFrac(...b)}$`),
      P(`Hence find the exact ${im ? "imaginary" : "real"} part of $w$.`, 2, ans.exact(rv(s * c[0], c[1], c[2]), tex), `$w = ${s}\\left(\\cos ${piFrac(...b)} + ${I}\\sin ${piFrac(...b)}\\right)$`, `The ${im ? "imaginary" : "real"} part is $${s}\\${im ? "sin" : "cos"} ${piFrac(...b)} = ${tex}$.`),
    ] };
  });
  G("t1-vary-euler-pair", "sum-and-difference-of-exponentials", 2, "1.13", "euler-trig-link", "Add and subtract a pair of conjugate exponentials", ({ rng }) => {
    const [n, d] = rng.pick(SP), p = rng.int(2, 7), q = rng.int(2, 7), c = cosAt(n, d), s = sinAt(n, d), A = rq(2 * p * c[0], c[1], c[2]), B = rq(2 * q * s[0], s[1], s[2]);
    return { params: { t: n / d, p, q }, stem: `Let $z = ${eu(1, n, d)}$ and let $z^{\\ast} = ${eu(1, -n, d)}$ be its conjugate.`, parts: [
      P(`Find the exact value of $${p}\\left(z + z^{\\ast}\\right)$.`, 2, ans.exact(2 * p * rv(...c), A), `$z + z^{\\ast} = 2\\cos ${piFrac(n, d)}$, because the imaginary parts cancel.`, `$${p} \\times 2\\cos ${piFrac(n, d)} = ${A}$`),
      P(`It is given that $${q}\\left(z - z^{\\ast}\\right) = k${I}$. Find the exact value of $k$.`, 2, ans.exact(2 * q * rv(...s), B), `$z - z^{\\ast} = 2${I}\\sin ${piFrac(n, d)}$, because the real parts cancel.`, `$k = ${q} \\times 2\\sin ${piFrac(n, d)} = ${B}$`),
    ] };
  });
  const MUL = [[1, 1, 2, 1, 4], [-1, 1, 2, 3, 4], [1, -1, 2, -1, 4], [-1, -1, 2, -3, 4], [0, 1, 1, 1, 2], [0, -1, 1, -1, 2]];
  G("t1-vary-find-the-turn", "scale-factor-and-angle", 2, "1.13", "geometric-interpretation multiply-divide-polar", "Find the enlargement and the turn between two complex numbers", ({ rng }) => {
    const { a, b, u, v, sq, n, d, m, c, e } = until(() => { const [u, v, sq, n, d] = rng.pick(MUL), m = rng.int(1, 4), a = rng.pick(NZ(-5, 5)), b = rng.pick(NZ(-5, 5)), c = m * (a * u - b * v), e = m * (a * v + b * u); return (m > 1 || d === 4) && c && e && { a, b, u, v, sq, n, d, m, c, e }; }), N = a * a + b * b;
    return { params: { a, b, c, e }, stem: `In an Argand diagram, the point $\\mathrm{A}$ represents $${cx(a, b)}$ and the point $\\mathrm{B}$ represents $${cx(c, e)}$. The point $\\mathrm{A}$ is moved to $\\mathrm{B}$ by an enlargement with positive scale factor $k$ and a rotation through an angle $\\theta$ anticlockwise, both with centre the origin. A negative value of $\\theta$ means a clockwise rotation.`, parts: [
      P("Find the exact value of $k$.", 2, ans.exact(m * Math.sqrt(sq), surd(sq, m)), `$k = \\dfrac{\\mathrm{OB}}{\\mathrm{OA}} = \\dfrac{${surd(c * c + e * e)}}{${surd(N)}}$`.replace(/\\dfrac\{(\d+)\}\{(\d+)\}/, "$1 \\div $2"), `$k = ${surd(sq, m)}$`),
      P("Find the exact value of $\\theta$, in radians, where $-\\pi < \\theta \\le \\pi$.", 2, ans.exact((n / d) * Math.PI, piFrac(n, d)), `$\\dfrac{${cx(c, e)}}{${cx(a, b)}} = \\dfrac{(${cx(c, e)})(${cx(a, -b)})}{${N}} = ${cx(m * u, m * v)}$`, `$\\theta = \\arg(${cx(m * u, m * v)}) = ${piFrac(n, d)}$`),
    ] };
  }, { rep: "words" });
  G("t1-vary-exact-angle-from-product", "exact-cosine-or-sine", 3, "1.13", "multiply-divide-polar cartesian-to-polar polar-to-cartesian", "Compare two forms of a product to find an exact ratio", ({ rng }) => {
    // z = m(1 + i) or m(1 - i), w = n(sqrt3 + i) or n(1 + sqrt3 i); the modulus of zw is 2 sqrt2 mn
    const m = rng.int(1, 5), n = rng.int(1, 5), s = rng.sign(), t = rng.bool(), sine = rng.bool(), wa = t ? [1, 6] : [1, 3], S = sum([s, 4], wa), [wx, wy] = t ? ["\\sqrt{3}", "1"] : ["1", "\\sqrt{3}"];
    const nz = n === 1 ? "" : n, K = m * n, x = t ? [1, -s] : [-s, 1], y = t ? [s, 1] : [1, s]; // coefficients of sqrt3 and 1
    const two = ([p, q]) => (p > 0 ? `\\sqrt{3} ${q < 0 ? "-" : "+"} 1` : "1 - \\sqrt{3}"), pr = ([p, q]) => (p > 0 ? `\\sqrt{6} ${q < 0 ? "-" : "+"} \\sqrt{2}` : "\\sqrt{2} - \\sqrt{6}"), pick = sine ? y : x, val = (pick[0] * Math.sqrt(6) + pick[1] * Math.SQRT2) / 4;
    return { params: { m, n, s, t, sine }, stem: `Let $z = ${cx(m, s * m)}$ and $w = ${t ? `${nz}\\sqrt{3} + ${nz}${I}` : `${n} + ${nz}\\sqrt{3}${I}`}$.`, parts: [
      P("Find the exact modulus of $zw$.", 2, ans.exact(2 * Math.SQRT2 * K, surd(2, 2 * K)), `$|z| = ${surd(2, m)}$ and $|w| = ${2 * n}$`, `$|zw| = ${surd(2, m)} \\times ${2 * n} = ${surd(2, 2 * K)}$`),
      P("Find the exact argument of $zw$, in radians, where $-\\pi < \\arg(zw) \\le \\pi$.", 2, ans.exact((S.n / S.d) * Math.PI, piFrac(S.n, S.d)), `$\\arg z = ${piFrac(s, 4)}$ and $\\arg w = ${piFrac(...wa)}$`, `The sum is $${piFrac(S.n, S.d)}$.`),
      P(`Let $\\varphi$ be the argument in the previous part. By expanding $zw$ in Cartesian form, find the exact value of $\\${sine ? "sin" : "cos"}\\varphi$.`, 3, ans.exact(val, `\\dfrac{${pr(pick)}}{4}`), `$zw = ${k1(K)}(${two(x)}) + ${k1(K)}(${two(y)})${I}$`, `The ${sine ? "imaginary" : "real"} part is also $${surd(2, 2 * K)}\\${sine ? "sin" : "cos"}\\left(${piFrac(S.n, S.d)}\\right)$.`, `$\\${sine ? "sin" : "cos"}\\left(${piFrac(S.n, S.d)}\\right) = ${K === 1 ? "" : `${K}`}(${two(pick)}) \\div \\left(${surd(2, 2 * K)}\\right) = \\dfrac{${two(pick)}}{2\\sqrt{2}}$`, `Multiply the numerator and the denominator by $\\sqrt{2}$: $\\dfrac{${pr(pick)}}{4}$`),
    ] };
  });
  G("t1-vary-add-two-waves", "single-wave", 4, "1.13", "euler-trig-link cartesian-to-polar", "Add two waves by adding complex exponentials", ({ rng }) => {
    const { a, b, p, R, al, t } = until(() => { const a = rng.int(2, 9), b = rng.int(2, 9), p = rng.pick([3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14]) / 10, X = a + b * Math.cos(p), Y = b * Math.sin(p), R = Math.hypot(X, Y), al = Math.atan2(Y, X), t = Math.PI / 2 - al; return a !== b && safe(R) && safe(al) && safe(t) && { a, b, p, R, al, t }; });
    return { params: { a, b, p }, stem: `Two sound signals at time $t$ milliseconds are $${a}\\sin t$ and $${b}\\sin(t + ${num(p)})$, with angles in radians. Their sum is $R\\sin(t + \\alpha)$, where $R > 0$ and $0 < \\alpha < \\dfrac{\\pi}{2}$. The sum is the imaginary part of $${EX}^{${I}t}\\left(${a} + ${b}${EX}^{${num(p)}${I}}\\right)$.`, parts: [
      P("Find the value of $R$. Give your answer to three significant figures.", 3, ans.sf(R), `$${a} + ${b}${EX}^{${num(p)}${I}} = (${a} + ${b}\\cos ${num(p)}) + (${b}\\sin ${num(p)})${I} = R${EX}^{${I}\\alpha}$`, `$R = \\sqrt{(${a} + ${b}\\cos ${num(p)})^{2} + (${b}\\sin ${num(p)})^{2}}$`, `$R = ${sf(R)}$`),
      P("Find the value of $\\alpha$. Give your answer to three significant figures.", 2, ans.sf(al), `$\\tan\\alpha = \\dfrac{${b}\\sin ${num(p)}}{${a} + ${b}\\cos ${num(p)}}$, and both parts are positive.`, `$\\alpha = ${sf(al)}$`),
      P("Find the smallest positive value of $t$ at which the sum is greatest. Give your answer to three significant figures.", 2, ans.sf(t), `The sine is $1$ when $t + \\alpha = \\dfrac{\\pi}{2}$.`, `$t = \\dfrac{\\pi}{2} - ${sf(al, 5)} = ${sf(t)}$`),
    ] };
  }, { rep: "words" });
})(typeof window !== "undefined" ? window : globalThis);
