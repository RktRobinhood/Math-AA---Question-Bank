/* AA HL skills that had no generated practice below Challenge (skill coverage audit, December 2026).
   Self-contained: needs only engine.js. Verifiers: scripts/engine-checks/skill-gaps-aa-hl.mjs, same ids. */
(function (root) {
  "use strict";
  const E = root.QBEngine;
  const { ans, fmt } = E;
  const { num, frac, signed, br, paren, poly, lin, factor, sf, expr, coef, piFrac } = fmt;
  const P = (prompt, marks, answer, ...working) => ({ prompt, marks, answer, working });
  const O = (value, text, why) => ({ value, text, why });
  const reg = (def) => E.registerAll({ home: "aa-hl", format: "value", calculator: (level) => level === 4 }, [def])[0];
  const M = (s) => `$${s}$`;
  const I = "\\mathrm{i}", EX = "\\mathrm{e}", V = (s) => `\\boldsymbol{${s}}`;
  const col = (...v) => `\\begin{pmatrix} ${v.map(num).join(" \\\\ ")} \\end{pmatrix}`;
  const edge = (v) => { if (Math.abs(v) < 1e-9) return true; const s = Math.abs(v) / Math.pow(10, Math.floor(Math.log10(Math.abs(v))) - 2); return Math.abs(s - Math.floor(s) - 0.5) < 0.03; };
  const nCr = (n, r) => { let c = 1; for (let i = 0; i < r; i++) c = (c * (n - i)) / (i + 1); return c; };

  // ---- 1.14 roots of unity ----
  reg({ type: "t1-gap-roots-of-unity", unknown: "sum-and-product", representation: "equation", levels: [3], syllabus: ["1.14", "2.12"],
    skills: ["AHL1.14.roots-of-unity", "AHL2.12.factor-theorem"], title: "Use the sum and factors of the roots of unity",
    build({ rng }) {
      const n = rng.int(5, 9), k = rng.int(2, 4), c = rng.int(3, 9), a = rng.pick(n > 7 ? [2, -2] : [2, 3, -2]);
      const prod = (a ** n - 1) / (a - 1);
      return { params: { n, k, c, a }, stem: `Let $\\omega = \\cos\\dfrac{2\\pi}{${n}} + ${I}\\sin\\dfrac{2\\pi}{${n}}$.`,
        parts: [
          P(`Write down the value of $\\omega^{${n * k}}$.`, 1, ans.int(1), `By De Moivre's theorem $\\omega^{${n}} = \\cos 2\\pi + ${I}\\sin 2\\pi = 1$.`, `$\\omega^{${n * k}} = \\left(\\omega^{${n}}\\right)^{${k}} = 1$`),
          P(`Show that $1 + \\omega + \\omega^{2} + \\dots + \\omega^{${n - 1}} = 0$.`, 2, ans.self(`The sum is geometric with ratio $\\omega \\ne 1$, so it equals $\\dfrac{\\omega^{${n}} - 1}{\\omega - 1}$, and $\\omega^{${n}} = 1$ makes this zero.`), `The terms form a geometric series with first term $1$, ratio $\\omega$ and $${n}$ terms.`, `The sum is $\\dfrac{\\omega^{${n}} - 1}{\\omega - 1} = \\dfrac{1 - 1}{\\omega - 1} = 0$, since $\\omega \\ne 1$.`),
          P(`Hence find the value of $${c} + \\omega + \\omega^{2} + \\dots + \\omega^{${n - 1}}$.`, 1, ans.int(c - 1), `From the previous part, $\\omega + \\omega^{2} + \\dots + \\omega^{${n - 1}} = -1$.`, `$${c} - 1 = ${c - 1}$`),
          P(`By factorising $z^{${n}} - 1$, find the value of $\\left(${a} - \\omega\\right)\\left(${a} - \\omega^{2}\\right)\\cdots\\left(${a} - \\omega^{${n - 1}}\\right)$.`, 3, ans.int(prod), `The roots of $z^{${n}} - 1 = 0$ are $1, \\omega, \\omega^{2}, \\dots, \\omega^{${n - 1}}$, so $z^{${n}} - 1 = (z - 1)(z - \\omega)\\cdots\\left(z - \\omega^{${n - 1}}\\right)$.`, `Put $z = ${a}$: the product is $\\dfrac{${br(a)}^{${n}} - 1}{${a} - 1} ${a === 2 ? "" : ` = \\dfrac{${num(a ** n - 1)}}{${a - 1}}`} = ${num(prod)}$.`),
        ] };
    } });

  // ---- 1.14 multiple angles from De Moivre ----
  // cos n(theta) in powers of cos, and sin n(theta) in powers of sin, highest power first
  const MULTI = [
    { n: 3, f: "cos", real: true, co: [4, -3], pw: [3, 1] }, { n: 3, f: "sin", real: false, co: [-4, 3], pw: [3, 1] },
    { n: 4, f: "cos", real: true, co: [8, -8, 1], pw: [4, 2, 0] }, { n: 5, f: "cos", real: true, co: [16, -20, 5], pw: [5, 3, 1] },
    { n: 5, f: "sin", real: false, co: [16, -20, 5], pw: [5, 3, 1] },
  ];
  reg({ type: "t1-gap-de-moivre-identity", unknown: "multiple-angle-coefficients", representation: "equation", levels: [3], syllabus: ["1.14", "1.9"],
    skills: ["AHL1.14.trig-identity-from-de-moivre", "AHL1.14.de-moivre-power"], title: "Derive a multiple-angle identity with De Moivre's theorem",
    build({ rng }) {
      const s = rng.pick(MULTI), n = s.n, [p, q] = rng.pick([[1, 3], [2, 3], [1, 2], [1, 4], [3, 4], [1, 5], [2, 5]]);
      const names = ["A", "B", "D"], fn = `\\${s.f}`, body = (k) => (k === 0 ? "" : k === 1 ? `${fn}\\theta` : `${fn}^{${k}}\\theta`);
      const shown = s.co.map((_, i) => names[i] + (s.pw[i] ? ` ${body(s.pw[i])}` : "")).join(" + ");
      const full = expr(s.co.map((c, i) => [c, body(s.pw[i])]));
      const top = s.co.reduce((t, c, i) => t + c * p ** s.pw[i] * q ** (n - s.pw[i]), 0);
      // the raw part of the binomial expansion
      const raw = []; for (let r = s.real ? 0 : 1; r <= n; r += 2) raw.push([((r - (s.real ? 0 : 1)) / 2) % 2 ? -nCr(n, r) : nCr(n, r), `${n - r === 0 ? "" : n - r === 1 ? "\\cos\\theta" : `\\cos^{${n - r}}\\theta`}${r === 0 ? "" : r === 1 ? "\\sin\\theta" : `\\sin^{${r}}\\theta`}`]);
      const askN = s.real ? 2 : 1, powC = `${n - askN === 1 ? "\\cos" : `\\cos^{${n - askN}}`}\\theta${askN === 1 ? "\\sin\\theta" : "\\sin^{2}\\theta"}`;
      return { params: { n, f: s.f, p, q }, stem: `By De Moivre's theorem, $\\left(\\cos\\theta + ${I}\\sin\\theta\\right)^{${n}} = \\cos ${n}\\theta + ${I}\\sin ${n}\\theta$.`,
        parts: [
          P(`Expand the left-hand side with the binomial theorem. Find the coefficient of $${powC}$ in the ${s.real ? "real" : "imaginary"} part.`, 2, ans.int(raw[s.real ? 1 : 0][0]), `The ${s.real ? "even" : "odd"} powers of $${I}\\sin\\theta$ give the ${s.real ? "real" : "imaginary"} part.`, `It is $${expr(raw)}$.`),
          P(`Hence $${fn} ${n}\\theta = ${shown}$, where the coefficients are integers. Find the value of $A$.`, 3, ans.int(s.co[0]), `Compare ${s.real ? "real" : "imaginary"} parts, then use $\\sin^{2}\\theta + \\cos^{2}\\theta = 1$ to leave only $${fn}\\theta$.`, `$${fn} ${n}\\theta = ${raw.map(([c, ], i) => { const r = 2 * i + (s.real ? 0 : 1), cp = n - r, one = s.real ? `\\left(1 - \\cos^{2}\\theta\\right)` : `\\left(1 - \\sin^{2}\\theta\\right)`, e = (s.real ? r : cp) / 2, keep = s.real ? cp : r, kp = keep === 0 ? "" : `${fn}${keep === 1 ? "" : `^{${keep}}`}\\theta`; return `${i ? (c < 0 ? " - " : " + ") : c < 0 ? "-" : ""}${Math.abs(c) === 1 ? "" : Math.abs(c)}${kp}${e === 0 ? "" : one + (e === 1 ? "" : `^{${e}}`)}`; }).join("")}$`, `$${fn} ${n}\\theta = ${full}$, so $A = ${num(s.co[0])}$.`),
          P(`Given that $${fn}\\theta = ${frac(p, q)}$, find the exact value of $${fn} ${n}\\theta$.`, 2, ans.frac(top, q ** n), `Substitute into $${full}$.`, `$${fn} ${n}\\theta = ${frac(top, q ** n)}$`),
        ] };
    } });

  // ---- 1.13 powers of cos and sin with Euler's form ----
  reg({ type: "t1-gap-euler-powers", unknown: "linearise-then-integrate", representation: "equation", levels: [3], syllabus: ["1.13", "1.14", "5.15"],
    skills: ["AHL1.13.euler-trig-link", "AHL1.14.trig-identity-from-de-moivre"], title: "Write a power of cosine or sine with multiple angles",
    build({ rng }) {
      const [n, f] = rng.pick([[2, "cos"], [3, "cos"], [4, "cos"], [2, "sin"], [4, "sin"], [5, "cos"]]), cos = f === "cos", k = rng.int(2, 9);
      const z = `${EX}^{${I}\\theta}`;
      // (2cos)^n = sum of 2C(n,r)cos((n-2r)theta); for even n sine has alternating signs
      const terms = []; for (let r = 0; 2 * r <= n; r++) { const m = n - 2 * r, sign = cos ? 1 : ((n / 2 + r) % 2 ? -1 : 1); terms.push([(m === 0 ? 1 : 2) * nCr(n, r) * sign, m === 0 ? "" : m === 1 ? "\\cos\\theta" : `\\cos ${m}\\theta`, m]); }
      const T2 = 2 ** n, half = terms.map(([c, b]) => [c, b]), at = 1;
      const odd = n % 2 === 1;
      // integral over [0, pi/2] of k * cos^n or k * sin^n
      const intN = odd ? terms.reduce((s, [c, , m]) => s + (c / m) * (m % 4 === 1 ? 1 : -1) * 15, 0) : terms[terms.length - 1][0];
      const [N, D] = odd ? [Math.round(k * intN), 15 * T2] : [k * intN, 2 * T2];
      const [cc, , cm] = terms[at];
      return { params: { n, f, k }, stem: `Let $z = ${z}$, where $\\theta \\in \\mathbb{R}$.`,
        parts: [
          P(cos ? "Which expression is equal to $z^{m} + z^{-m}$ for a positive integer $m$?" : "Which expression is equal to $z^{m} - z^{-m}$ for a positive integer $m$?", 1,
            ans.choice(rng, cos ? O("ok", "$2\\cos m\\theta$") : O("ok", `$2${I}\\sin m\\theta$`), [cos ? O("other", `$2${I}\\sin m\\theta$`, "The imaginary parts cancel when the two terms are added.") : O("other", "$2\\cos m\\theta$", "The real parts cancel when one term is subtracted from the other."), O("power", cos ? "$2\\cos^{m}\\theta$" : `$2${I}\\sin^{m}\\theta$`, "Raising to a power multiplies the angle; it does not raise the trigonometric function to that power."), O("half", cos ? "$\\cos m\\theta$" : `$${I}\\sin m\\theta$`, "Both terms contribute the same amount.")]),
            `$z^{m} = \\cos m\\theta + ${I}\\sin m\\theta$ and $z^{-m} = \\cos m\\theta - ${I}\\sin m\\theta$.`),
          P(`By expanding $\\left(z ${cos ? "+" : "-"} z^{-1}\\right)^{${n}}$, ${cm === 0 ? `find the constant term when $${T2}\\${f}^{${n}}\\theta$ is written as a sum of cosines of multiple angles` : `find the coefficient of $${terms[at][1]}$ when $${T2}\\${f}^{${n}}\\theta$ is written as a sum of cosines of multiple angles`}.`, 3, ans.int(cc),
            `$${cos ? "2\\cos\\theta" : `2${I}\\sin\\theta`} = z ${cos ? "+" : "-"} z^{-1}$. The binomial expansion of the power is $${expr(Array.from({ length: n + 1 }, (_, r) => [(cos || r % 2 === 0 ? 1 : -1) * nCr(n, r), n === 2 * r ? "" : n - 2 * r === 1 ? "z" : `z^{${n - 2 * r}}`]))}$.`, `Pair the terms $z^{m}$ and $z^{-m}$.${cos ? "" : ` On the left, $${I}^{${n}} = ${n === 2 ? -1 : 1}$, so the power is $${n === 2 ? -T2 : T2}\\sin^{${n}}\\theta$.`}`, `$${T2}\\${f}^{${n}}\\theta = ${expr(half)}$`),
          P(`Hence find the exact value of $\\displaystyle\\int_{0}^{\\frac{\\pi}{2}} ${k}\\${f}^{${n}}\\theta \\,\\mathrm{d}\\theta$.`, 3,
            odd ? ans.frac(N, D) : ans.exact((N / D) * Math.PI, piFrac(N, D)),
            `Integrate $\\dfrac{${k}}{${T2}}\\left(${expr(half)}\\right)$ term by term: $\\dfrac{${k}}{${T2}}\\left[${terms.map(([c, , m], i) => { const w = Math.abs(c), sg = i ? (c < 0 ? " - " : " + ") : c < 0 ? "-" : "", tr = m === 0 ? coef(w, "\\theta") : `${w === m ? "" : frac(w, m)}\\sin ${m === 1 ? "" : m}\\theta`; return sg + tr; }).join("")}\\right]_{0}^{\\frac{\\pi}{2}}$`, odd ? "At the upper limit, use the sine of odd multiples of a right angle; at the lower limit every sine is zero." : "Each sine term is zero at both limits, so only the constant term contributes.", `The value is $${odd ? frac(N, D) : piFrac(N, D)}$.`),
        ] };
    } });

  // ---- 1.15 induction: nth derivative ----
  reg({ type: "t1-gap-induction-derivative", unknown: "nth-derivative-proof", representation: "equation", levels: [3], syllabus: ["1.15", "5.12"],
    skills: ["AHL1.15.induction-derivative"], title: "Prove a formula for the nth derivative by induction",
    build({ rng }) {
      const a = rng.pick([2, 3, 4, 5, -2, -3]), b = rng.int(0, 5), n = rng.int(3, a > 3 ? 4 : 5), ex = `${EX}^{${coef(a, "x")}}`;
      const f = b === 0 ? `x${ex}` : `\\left(x + ${b}\\right)${ex}`, base = a < 0 ? `(${a})` : `${a}`;
      const form = b === 0 ? `\\left(${base}^{n}x + n${base === String(a) ? "\\times " : ""}${base}^{n-1}\\right)${ex}` : `\\left(${base}^{n}(x + ${b}) + n${base === String(a) ? "\\times " : ""}${base}^{n-1}\\right)${ex}`;
      return { params: { a, b, n }, stem: `Let $f(x) = ${f}$, and let $f^{(n)}$ be the $n$th derivative of $f$.`,
        parts: [
          P("Find $f'(0)$.", 1, ans.int(a * b + 1), `By the product rule, $f'(x) = ${ex} + ${paren(a)}${b === 0 ? "x" : `(x + ${b})`}${ex}$.`, `$f'(0) = 1${b === 0 ? "" : ` ${signed(a * b)} = ${num(a * b + 1)}`}$`),
          P(`Prove by induction that $f^{(n)}(x) = ${form}$ for all $n \\in \\mathbb{Z}^{+}$.`, 5, ans.self(`Check $n = 1$ with $f'(x)$. Assume the result for $n = k$, differentiate it with the product rule, and collect terms to reach the same form with $n = k + 1$. Then state the conclusion.`),
            `For $n = 1$ the formula gives $f'(x)$ as found above, so it is true.`, `Assume $f^{(k)}(x) = \\left(${base}^{k}${b === 0 ? "x" : `(x + ${b})`} + k${base === String(a) ? "\\times " : ""}${base}^{k-1}\\right)${ex}$. Differentiate with the product rule.`, `$f^{(k+1)}(x) = ${base}^{k}${ex} ${signed(a)}\\left(${base}^{k}${b === 0 ? "x" : `(x + ${b})`} + k${base === String(a) ? "\\times " : ""}${base}^{k-1}\\right)${ex}$`, `$= \\left(${base}^{k+1}${b === 0 ? "x" : `(x + ${b})`} + (k + 1)${base === String(a) ? "\\times " : ""}${base}^{k}\\right)${ex}$, which is the formula with $n = k + 1$.`, "True for $n = 1$, and true for $n = k + 1$ whenever it is true for $n = k$, so it is true for all $n \\in \\mathbb{Z}^{+}$."),
          P(`Find $f^{(${n})}(0)$.`, 1, ans.int(b * a ** n + n * a ** (n - 1)), `Put $x = 0$ and $n = ${n}$: $${b === 0 ? "" : `${b}${br(a)}^{${n}} + `}${n}${br(a)}^{${n - 1}} = ${num(b * a ** n + n * a ** (n - 1))}$.`),
        ] };
    } });

  // ---- 1.15 induction: inequality ----
  reg({ type: "t1-gap-induction-inequality", unknown: "find-start-then-prove", representation: "equation", levels: [3], syllabus: ["1.15"],
    skills: ["AHL1.15.induction-other"], title: "Find where an inequality starts, then prove it by induction",
    build({ rng }) {
      let a, b, c, N; do { a = rng.int(2, 5); b = rng.int(2, 12); c = rng.int(1, 15); N = 1; while (!(a ** N > b * N + c)) N++; } while (N < 2 || N > 6);
      const rhs = lin(b, c, "n");
      return { params: { a, b, c }, stem: `Consider the inequality $${a}^{n} > ${rhs}$, for $n \\in \\mathbb{Z}^{+}$.`,
        parts: [
          P("Find the smallest positive integer $N$ for which the inequality is true.", 2, ans.int(N), "Compare the two sides for successive values of $n$.", `At $n = ${N - 1}$: $${num(a ** (N - 1))}$ and $${num(b * (N - 1) + c)}$, so it is false. At $n = ${N}$: $${num(a ** N)}$ and $${num(b * N + c)}$, so it is true.`),
          P(`Prove by induction that the inequality is true for all integers $n \\ge N$, for the value of $N$ found in the previous part.`, 5, ans.self(`Base case $n = ${N}$. Assume $${a}^{k} > ${lin(b, c, "k")}$ for some $k \\ge ${N}$. Then $${a}^{k+1} > ${a}(${lin(b, c, "k")})$, and this is greater than $${lin(b, b + c, "k")}$. State the conclusion.`),
            `The case $n = ${N}$ was checked above.`, `Assume $${a}^{k} > ${lin(b, c, "k")}$ for some $k \\ge ${N}$. Multiply by $${a}$: $${a}^{k+1} > ${lin(a * b, a * c, "k")}$.`, `$${lin(a * b, a * c, "k")} - \\left(${lin(b, b + c, "k")}\\right) = ${lin((a - 1) * b, a * c - b - c, "k")}$, which is positive for $k \\ge ${N}$.`, `So $${a}^{k+1} > ${b}(k + 1) + ${c}$: the result for $n = k$ gives the result for $n = k + 1$.`, `Since it is true for $n = ${N}$, it is true for all integers $n \\ge ${N}$.`),
        ] };
    } });

  // ---- 1.15 conjecture ----
  reg({ type: "t1-gap-conjecture", unknown: "conjecture-then-prove", representation: "equation", levels: [3], syllabus: ["1.15"],
    skills: ["AHL1.15.conjecture", "AHL1.15.induction-series"], title: "Conjecture a formula for a sum, then prove it",
    build({ rng }) {
      const d = rng.int(2, 6); let a; do { a = rng.int(1, 5); } while (fmt.gcd(a, d) !== 1);
      const t = (r) => a + (r - 1) * d, gen = lin(d, a - d, "r"), next = lin(d, a, "r");
      const wrapT = (s) => (s === "r" ? s : `(${s})`);
      const den = (n) => a * (a + n * d);
      return { params: { a, d }, stem: `Let $S_{n} = \\displaystyle\\sum_{r=1}^{n} \\dfrac{1}{${wrapT(gen)}${wrapT(next)}}$, for $n \\in \\mathbb{Z}^{+}$.`,
        parts: [
          P("Find $S_{2}$ as a fraction.", 1, ans.frac(2, den(2)), `$S_{2} = \\dfrac{1}{${t(1)} \\times ${t(2)}} + \\dfrac{1}{${t(2)} \\times ${t(3)}} = ${frac(2, den(2))}$`),
          P(`The values of $S_{1}$, $S_{2}$ and $S_{3}$ suggest that $S_{n} = \\dfrac{n}{pn + ${a * a}}$. Find the value of $p$.`, 1, ans.int(a * d), `$S_{1} = \\dfrac{1}{${t(1)} \\times ${t(2)}} = ${frac(1, t(1) * t(2))}$, so $p + ${a * a} = ${t(1) * t(2)}$ and $p = ${a * d}$.`, `Check: $S_{2} = \\dfrac{2}{2(${a * d}) + ${a * a}} = ${frac(2, den(2))}$.`),
          P("Prove your conjecture by induction.", 5, ans.self(`Base case $n = 1$. Assume $S_{k} = \\dfrac{k}{${lin(a * d, a * a, "k")}}$, add the term with $r = k + 1$ and simplify to $\\dfrac{k + 1}{${lin(a * d, a * d + a * a, "k")}}$. State the conclusion.`),
            "The formula is true for $n = 1$.", `Assume $S_{k} = \\dfrac{k}{${a === 1 ? "" : a}(${lin(d, a, "k")})}$. The next term is $\\dfrac{1}{(${lin(d, a, "k")})(${lin(d, a + d, "k")})}$.`, `$S_{k+1} = \\dfrac{k(${lin(d, a + d, "k")}) + ${a}}{${a === 1 ? "" : a}(${lin(d, a, "k")})(${lin(d, a + d, "k")})}$ and the numerator is $(k + 1)(${lin(d, a, "k")})$.`, `So $S_{k+1} = \\dfrac{k + 1}{${a === 1 ? "" : a}(${lin(d, a + d, "k")})}$, the formula with $n = k + 1$. By induction it is true for all $n \\in \\mathbb{Z}^{+}$.`),
        ] };
    } });

  // ---- 2.12 polynomial from its roots ----
  reg({ type: "fn-gap-polynomial-from-roots", unknown: "coefficients-from-roots", representation: "words", levels: [3], syllabus: ["2.12", "1.14"],
    skills: ["AHL2.12.polynomial-from-roots", "AHL1.14.conjugate-root"], title: "Build a real cubic from a complex root and a real root",
    build({ rng }) {
      const a = rng.nonzero(-4, 4), b = rng.int(1, 5), r = rng.nonzero(-5, 5), s = 2 * a, p = a * a + b * b;
      const z = (sign) => `${a} ${sign} ${b === 1 ? "" : b}${I}`;
      return { params: { a, b, r }, stem: `The polynomial $p(x) = x^{3} + Bx^{2} + Cx + D$ has real coefficients. Two of its zeros are $${z("+")}$ and $${r}$.`,
        parts: [
          P("Which number is the third zero?", 1, ans.choice(rng, O("conj", M(z("-"))), [O("neg", M(`${-a} - ${b === 1 ? "" : b}${I}`), "Only the imaginary part changes sign in the conjugate."), O("flip", M(`${-a} + ${b === 1 ? "" : b}${I}`), "The conjugate keeps the real part."), O("real", M(num(-r)), "Non-real zeros of a real polynomial come in conjugate pairs.")]), "The coefficients are real, so non-real zeros occur in conjugate pairs."),
          P("Find the value of $B$.", 2, ans.int(-(s + r)), `The sum of the zeros is $${s} ${signed(r)} = ${num(s + r)}$, and this equals $-B$.`, `$B = ${num(-(s + r))}$`),
          P("Find the value of $C$.", 2, ans.int(p + s * r), `The complex pair gives the factor $${poly([1, -s, p])}$.`, `$p(x) = \\left(${poly([1, -s, p])}\\right)${factor(r)}$, so $C = ${p} ${signed(s * r)} = ${num(p + s * r)}$.`),
          P("Find the value of $D$.", 1, ans.int(-r * p), `$D = ${p} \\times ${paren(-r)} = ${num(-r * p)}$`),
        ] };
    } });
  reg({ type: "fn-gap-root-property", unknown: "roots-in-sequence", representation: "words", levels: [3], syllabus: ["2.12", "1.2"],
    skills: ["AHL2.12.root-property", "AHL2.12.sum-product-roots"], title: "A cubic whose roots form an arithmetic sequence",
    build({ rng }) {
      let m, d; do { m = rng.nonzero(-5, 5); d = rng.int(1, 6); } while (d === Math.abs(m));
      const p = -3 * m, q = 3 * m * m - d * d, k = -m * (m * m - d * d);
      return { params: { p, q, m, d }, stem: `The roots of $${poly([1, p, q, 0])} + k = 0$ are three terms of an arithmetic sequence, $\\alpha - d$, $\\alpha$ and $\\alpha + d$, where $d > 0$.`,
        parts: [
          P("Find the value of $\\alpha$.", 2, ans.int(m), `The sum of the roots is $3\\alpha$, and it equals $${num(-p)}$.`, `$\\alpha = ${num(m)}$`),
          P("Find the value of $d$.", 3, ans.int(d), "The sum of the products of the roots in pairs is $\\alpha(\\alpha - d) + \\alpha(\\alpha + d) + (\\alpha - d)(\\alpha + d) = 3\\alpha^{2} - d^{2}$.", `$3${br(m)}^{2} - d^{2} = ${num(q)}$, so $d^{2} = ${d * d}$ and $d = ${d}$.`),
          P("Find the value of $k$.", 2, ans.int(k), `The product of the roots is $\\alpha\\left(\\alpha^{2} - d^{2}\\right) = ${num(-k)}$, and it equals $-k$.`, `$k = ${num(k)}$`),
        ] };
    } });
  reg({ type: "fn-gap-polynomial-graph", unknown: "stationary-values-and-intersections", representation: "equation", levels: [4], syllabus: ["2.12", "2.4", "2.10"],
    skills: ["AHL2.12.polynomial-graph", "SL2.4.max-min"], title: "Use the graph of a cubic to count solutions",
    build({ rng }) {
      let a, b, c, d, f, x1, x2, top, low, z;
      do {
        a = rng.int(1, 3); b = rng.nonzero(-6, 6); c = -rng.int(4, 14); d = rng.nonzero(-9, 9); f = (x) => ((a * x + b) * x + c) * x + d;
        const disc = Math.sqrt(4 * b * b - 12 * a * c); x1 = (-2 * b - disc) / (6 * a); x2 = (-2 * b + disc) / (6 * a); top = f(x1); low = f(x2);
        let l = x2, h = 40; for (let i = 0; i < 100; i++) { const x = (l + h) / 2; if (f(x) < 0) l = x; else h = x; } z = (l + h) / 2;
      } while (low >= -0.5 || edge(top) || edge(low) || edge(z) || Math.abs(top - Math.round(top)) < 0.1 || Math.abs(low - Math.round(low)) < 0.1 || Math.max(top, -low) > 99);
      return { params: { a, b, c, d }, stem: `Consider the graph of $y = f(x)$, where $f(x) = ${poly([a, b, c, d])}$ and $x \\in \\mathbb{R}$.`,
        parts: [
          P("Find the greatest $x$-intercept of the graph.", 1, ans.sf(z), "Graph $f$ in a window that shows both turning points and find the zeros.", `The greatest is $x = ${sf(z)}$.`),
          P("Find the $y$-coordinate of the local maximum point.", 2, ans.sf(top), `The local maximum is at $x = ${sf(x1)}$, where $y = ${sf(top)}$.`),
          P("Find the $y$-coordinate of the local minimum point.", 1, ans.sf(low), `The local minimum is at $x = ${sf(x2)}$, where $y = ${sf(low)}$.`),
          P("The equation $f(x) = k$ has three distinct real solutions. Find the number of possible integer values of $k$.", 3, ans.int(Math.floor(top) - Math.ceil(low) + 1), "The line $y = k$ meets the graph three times when it lies strictly between the two turning points.", `$${sf(low)} < k < ${sf(top)}$, so the integers run from $${num(Math.ceil(low))}$ to $${num(Math.floor(top))}$.`),
        ] };
    } });

  // ---- 3.9 reciprocal ratios at exam level ----
  reg({ type: "t3-gap-reciprocal-ratios", unknown: "ratios-in-a-quadrant", representation: "equation", levels: [3], syllabus: ["3.9", "3.10"],
    skills: ["AHL3.9.reciprocal-ratios", "AHL3.9.pythagorean-identities", "AHL3.10.tan-double-angle"], title: "Reciprocal ratios in a given quadrant",
    build({ rng }) {
      let [x, y, h] = rng.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25]]);
      const quad = rng.pick([2, 3, 4]); const X = quad === 4 ? x : -x, Y = quad === 2 ? y : -y, bySec = rng.bool();
      const range = { 2: "\\dfrac{\\pi}{2} < \\theta < \\pi", 3: "\\pi < \\theta < \\dfrac{3\\pi}{2}", 4: "\\dfrac{3\\pi}{2} < \\theta < 2\\pi" }[quad];
      const given = bySec ? [h, X] : [h, Y], other = bySec ? [h, Y] : [h, X], nm = bySec ? "\\operatorname{cosec}" : "\\sec", gv = bySec ? "\\sec" : "\\operatorname{cosec}";
      return { params: { X, Y, h, bySec }, stem: `The angle $\\theta$ satisfies $${gv}\\theta = ${frac(...given)}$ and $${range}$.`,
        parts: [
          P("Find the exact value of $\\cot\\theta$.", 3, ans.frac(X, Y, { misconceptions: X / Y < 0 ? [{ value: -X / Y, text: "The size is right. Use the quadrant to decide the sign." }] : [{ value: -X / Y, text: "The size is right. Sine and cosine have the same sign in this quadrant." }] }), `$${bySec ? "\\cos" : "\\sin"}\\theta = ${frac(given[1], h)}$ and $\\sin^{2}\\theta + \\cos^{2}\\theta = 1$ give $${bySec ? "\\sin" : "\\cos"}\\theta = \\pm ${frac(Math.abs(other[1]), h)}$.`, `In this quadrant $${bySec ? "\\sin" : "\\cos"}\\theta$ is ${other[1] > 0 ? "positive" : "negative"}, so $\\cot\\theta = \\dfrac{\\cos\\theta}{\\sin\\theta} = ${frac(X, Y)}$.`),
          P(`Write down the exact value of $${nm}\\theta$.`, 1, ans.frac(...other), `$${nm}\\theta = ${frac(...other)}$, the reciprocal of $${bySec ? "\\sin" : "\\cos"}\\theta$.`),
          P("Find the exact value of $\\cot 2\\theta$.", 3, ans.frac(X * X - Y * Y, 2 * X * Y), `$\\tan\\theta = ${frac(Y, X)}$ and $\\tan 2\\theta = \\dfrac{2\\tan\\theta}{1 - \\tan^{2}\\theta} = ${frac(2 * X * Y, X * X - Y * Y)}$.`, `$\\cot 2\\theta = ${frac(X * X - Y * Y, 2 * X * Y)}$`),
        ] };
    } });

  // ---- 3.10 prove an identity, then use it ----
  const IDS = [
    { id: "tan-half", left: (u, v) => `\\dfrac{\\sin ${v}}{1 + \\cos ${v}}`, right: (u) => `\\tan ${u}`, why: (u, v) => [`$\\sin ${v} = 2\\sin ${u}\\cos ${u}$ and $1 + \\cos ${v} = 2\\cos^{2} ${u}$.`, `The quotient is $\\dfrac{2\\sin ${u}\\cos ${u}}{2\\cos^{2} ${u}} = \\tan ${u}$.`], sols: [["\\sqrt{3}", 1, 3], ["1", 1, 4], ["\\dfrac{\\sqrt{3}}{3}", 1, 6]] },
    { id: "cot-half", left: (u, v) => `\\dfrac{\\sin ${v}}{1 - \\cos ${v}}`, right: (u) => `\\cot ${u}`, why: (u, v) => [`$\\sin ${v} = 2\\sin ${u}\\cos ${u}$ and $1 - \\cos ${v} = 2\\sin^{2} ${u}$.`, `The quotient is $\\dfrac{2\\sin ${u}\\cos ${u}}{2\\sin^{2} ${u}} = \\cot ${u}$.`], sols: [["\\sqrt{3}", 1, 6], ["1", 1, 4], ["\\dfrac{\\sqrt{3}}{3}", 1, 3]] },
    { id: "tan-cot", left: (u) => `\\tan ${u} + \\cot ${u}`, right: (u, v) => `2\\operatorname{cosec} ${v}`, why: (u, v) => [`$\\dfrac{\\sin ${u}}{\\cos ${u}} + \\dfrac{\\cos ${u}}{\\sin ${u}} = \\dfrac{\\sin^{2} ${u} + \\cos^{2} ${u}}{\\sin ${u}\\cos ${u}}$`, `The numerator is $1$ and $\\sin ${u}\\cos ${u} = \\dfrac{1}{2}\\sin ${v}$, so this is $2\\operatorname{cosec} ${v}$.`], sols: [["4", 1, 12], ["\\dfrac{4\\sqrt{3}}{3}", 1, 6], ["2\\sqrt{2}", 1, 8]] },
  ];
  reg({ type: "t3-gap-prove-identity", unknown: "prove-then-solve", representation: "equation", levels: [3], syllabus: ["3.10", "3.9"],
    skills: ["AHL3.10.prove-identity", "AHL3.10.solve-equation"], title: "Prove a double-angle identity and use it to solve an equation",
    build({ rng }) {
      const s = rng.pick(IDS), k = rng.int(1, 5), u = coef(k, "x"), v = coef(2 * k, "x"), [rhs, n, d] = rng.pick(s.sols);
      return { params: { id: s.id, k, rhs }, stem: `Consider the expression $${s.left(u, v)}$, for $0 < x < \\dfrac{\\pi}{${2 * k}}$.`,
        parts: [
          P(`Show that $${s.left(u, v)} = ${s.right(u, v)}$.`, 3, ans.self(s.why(u, v).join(" ")), ...s.why(u, v)),
          P(`Hence ${s.id === "tan-cot" ? "find the smallest solution of" : "solve"} $${s.left(u, v)} = ${rhs}$ in this interval. Give your answer as an exact multiple of $\\pi$.`, 3, ans.exact((n / (d * k)) * Math.PI, piFrac(n, d * k)), `Solve $${s.right(u, v)} = ${rhs}$ with $0 < ${u} < \\dfrac{\\pi}{2}$.`, `The ${s.id === "tan-cot" ? "smallest " : ""}solution has $${u} = ${piFrac(n, d)}$, ${k === 1 ? "which is the answer" : `so $x = ${piFrac(n, d * k)}$`}.`),
        ] };
    } });

  // ---- 3.12 vector proof ----
  reg({ type: "t3-gap-vector-proof", unknown: "parallel-and-ratio", representation: "words", levels: [3], syllabus: ["3.12"],
    skills: ["AHL3.12.geometric-proof", "AHL3.12.vector-algebra", "AHL3.12.parallel-vectors"], title: "Prove a geometric result with vectors",
    build({ rng }) {
      let m, n; do { m = rng.int(1, 5); n = rng.int(1, 5); } while (fmt.gcd(m, n) !== 1);
      const w = m + n, OM = "\\overrightarrow{\\mathrm{OM}}", A = V("a"), B = V("b");
      return { params: { m, n }, stem: `In triangle $\\mathrm{OAB}$, $\\overrightarrow{\\mathrm{OA}} = ${A}$ and $\\overrightarrow{\\mathrm{OB}} = ${B}$. The point $\\mathrm{M}$ lies on $[\\mathrm{OA}]$ with $\\mathrm{OM} : \\mathrm{MA} = ${m} : ${n}$. The point $\\mathrm{N}$ lies on $[\\mathrm{AB}]$ with $\\mathrm{BN} : \\mathrm{NA} = ${m} : ${n}$.`,
        parts: [
          P(`$\\overrightarrow{\\mathrm{ON}} = p${A} + q${B}$. Find the value of $p$.`, 2, ans.frac(m, w), `$\\overrightarrow{\\mathrm{ON}} = ${B} + ${frac(m, w)}(${A} - ${B})$`, `$= ${frac(m, w)}${A} + ${frac(n, w)}${B}$, so $p = ${frac(m, w)}$.`),
          P(`Prove that $[\\mathrm{MN}]$ is parallel to $[\\mathrm{OB}]$.`, 3, ans.self(`$\\overrightarrow{\\mathrm{MN}} = \\overrightarrow{\\mathrm{ON}} - ${OM} = ${frac(n, w)}${B}$. This is a scalar multiple of $\\overrightarrow{\\mathrm{OB}}$, so the segments are parallel.`), `$${OM} = ${frac(m, w)}${A}$`, `$\\overrightarrow{\\mathrm{MN}} = \\left(${frac(m, w)}${A} + ${frac(n, w)}${B}\\right) - ${frac(m, w)}${A} = ${frac(n, w)}${B}$`, `$\\overrightarrow{\\mathrm{MN}}$ is a scalar multiple of $${B} = \\overrightarrow{\\mathrm{OB}}$, so $[\\mathrm{MN}]$ is parallel to $[\\mathrm{OB}]$.`),
          P("Find the area of triangle $\\mathrm{AMN}$ as a fraction of the area of triangle $\\mathrm{AOB}$.", 2, ans.frac(n * n, w * w, { misconceptions: [{ value: n / w, text: "That is the ratio of the lengths. Areas scale with the square of the length ratio." }] }), `The triangles are similar with length ratio $\\mathrm{MN} : \\mathrm{OB} = ${n} : ${w}$.`, `The area ratio is $\\left(${frac(n, w)}\\right)^{2} = ${frac(n * n, w * w)}$.`),
        ] };
    } });

  // ---- 3.14 forms of a line at exam level ----
  reg({ type: "t3-gap-line-forms", unknown: "cartesian-to-point-and-parameter", representation: "equation", levels: [3], syllabus: ["3.14"],
    skills: ["AHL3.14.convert-forms", "AHL3.14.line-equation", "AHL3.14.point-on-line"], title: "Move between the forms of a line in space",
    build({ rng }) {
      const A = [rng.nonzero(-6, 6), rng.nonzero(-6, 6), 0], l = rng.nonzero(-5, 5); let m; do { m = rng.nonzero(-5, 5); } while (m === l || A[0] * m === A[1] * l);
      const n = rng.pick([1, 2, 3]), s = rng.pick([2, 3, -2, -1]); A[2] = -s * n;
      const D = [l, m, n], at = (k) => A.map((x, i) => x + k * D[i]), t = rng.pick([1, 2, 4, -3].filter((x) => x !== s)), Q = at(t);
      const ratio = (i, v) => { const top = lin(1, -A[i], v); return D[i] === 1 ? top : `\\dfrac{${top}}{${D[i]}}`; };
      const vec = (p, d) => `${V("r")} = ${col(...p)} + \\lambda${col(...d)}`;
      return { params: { A, D, t }, stem: `The line $L$ has equation $${ratio(0, "x")} = ${ratio(1, "y")} = ${ratio(2, "z")}$.`,
        parts: [
          P("Which is a vector equation of $L$?", 2, ans.choice(rng, O("ok", M(vec(A, D))), [O("swap", M(vec(D, A)), "The denominators give the direction, and the numerators give a point."), O("sign", M(vec(A.map((x) => (x === 0 ? 0 : -x)), D)), "Each numerator is zero at the point, so the signs change."), O("both", M(vec(A.map((x) => (x === 0 ? 0 : -x)), D.map((x) => -x))), "Reversing the direction is allowed, but the point must be on the line.")]), `The numerators are zero at $\\left(${A.map(num).join(",\\, ")}\\right)$ and the denominators give the direction.`),
          P(`The point $\\left(p,\\, q,\\, ${num(Q[2])}\\right)$ lies on $L$. Find the value of $p$.`, 2, ans.int(Q[0]), `From the last coordinate, $${num(A[2])} ${signed(n).replace(/(\d+)$/, (d) => (d === "1" ? "" : d))}\\lambda = ${num(Q[2])}$, so $\\lambda = ${num(t)}$.`, `$p = ${num(A[0])} + ${paren(t)}${br(l)} = ${num(Q[0])}$`),
          P("Find the value of $q$.", 1, ans.int(Q[1]), `$q = ${num(A[1])} + ${paren(t)}${br(m)} = ${num(Q[1])}$`),
          P("$L$ meets the plane $z = 0$ at the point $\\mathrm{R}$. Find the $x$-coordinate of $\\mathrm{R}$.", 2, ans.int(at(s)[0]), `$${num(A[2])} ${signed(n).replace(/(\d+)$/, (d) => (d === "1" ? "" : d))}\\lambda = 0$ gives $\\lambda = ${num(s)}$.`, `$x = ${num(A[0])} + ${paren(s)}${br(l)} = ${num(at(s)[0])}$`),
        ] };
    } });

  // ---- 5.16 reduction formula ----
  reg({ type: "t5-gap-reduction-formula", unknown: "derive-and-apply", representation: "equation", levels: [3], syllabus: ["5.16"],
    skills: ["AHL5.16.reduction-formula", "AHL5.16.by-parts", "AHL5.16.repeated-parts"], title: "Derive and use a reduction formula",
    build({ rng }) {
      const mode = rng.pick(["exp", "decay", "log"]), k = rng.int(1, 5);
      // every case has I_n = B_n - s n I_{n-1}, where B_n is the boundary term
      const e = (p) => (p === 0 ? "1" : p === 1 ? EX : `${EX}^{${p}}`);
      let Iname, rec, zero, two, three, val, how;
      if (mode === "exp") {
        Iname = `\\displaystyle\\int_{0}^{${k}} x^{n}${EX}^{x}\\,\\mathrm{d}x`; rec = `I_{n} = ${k === 1 ? "" : `${k}^{n}`}${e(k)} - nI_{n-1}`; zero = `I_{0} = ${e(k)} - 1`;
        two = [k * k - 2 * k + 2, -2]; three = [k ** 3 - 3 * k * k + 6 * k - 6, 6]; val = e(k);
        how = `Take $u = x^{n}$ and $\\dfrac{\\mathrm{d}v}{\\mathrm{d}x} = ${EX}^{x}$. Then $I_{n} = \\left[x^{n}${EX}^{x}\\right]_{0}^{${k}} - n\\displaystyle\\int_{0}^{${k}} x^{n-1}${EX}^{x}\\,\\mathrm{d}x$.`;
      } else if (mode === "decay") {
        Iname = `\\displaystyle\\int_{0}^{${k}} x^{n}${EX}^{-x}\\,\\mathrm{d}x`; rec = `I_{n} = nI_{n-1} - ${k === 1 ? "" : `${k}^{n}`}${e(-k)}`; zero = `I_{0} = 1 - ${e(-k)}`;
        two = [-(k * k + 2 * k + 2), 2]; three = [-(k ** 3 + 3 * k * k + 6 * k + 6), 6]; val = e(-k);
        how = `Take $u = x^{n}$ and $\\dfrac{\\mathrm{d}v}{\\mathrm{d}x} = ${EX}^{-x}$. Then $I_{n} = \\left[-x^{n}${EX}^{-x}\\right]_{0}^{${k}} + n\\displaystyle\\int_{0}^{${k}} x^{n-1}${EX}^{-x}\\,\\mathrm{d}x$.`;
      } else {
        Iname = `\\displaystyle\\int_{1}^{${e(k)}} (\\ln x)^{n}\\,\\mathrm{d}x`; rec = `I_{n} = ${k === 1 ? "" : `${k}^{n}`}${e(k)} - nI_{n-1}`; zero = `I_{0} = ${e(k)} - 1`;
        two = [k * k - 2 * k + 2, -2]; three = [k ** 3 - 3 * k * k + 6 * k - 6, 6]; val = e(k);
        how = `Take $u = (\\ln x)^{n}$ and $\\dfrac{\\mathrm{d}v}{\\mathrm{d}x} = 1$. Then $I_{n} = \\left[x(\\ln x)^{n}\\right]_{1}^{${e(k)}} - n\\displaystyle\\int_{1}^{${e(k)}} (\\ln x)^{n-1}\\,\\mathrm{d}x$.`;
      }
      return { params: { mode, k }, stem: `Let $I_{n} = ${Iname}$, for $n = 0, 1, 2, \\dots$`,
        parts: [
          P(`Show that $${rec}$ for $n \\ge 1$.`, 3, ans.self(`${how} The bracket gives the first term, and the remaining integral is $I_{n-1}$.`), how, "Evaluate the bracket at both limits. It is zero at the lower limit because $n \\ge 1$."),
          P(`$I_{2} = a${val} + b$, where $a$ and $b$ are integers. Find the value of $a$.`, 2, ans.int(two[0]), `$${zero}$`, `$I_{1} = ${mode === "decay" ? `I_{0} - ${coef(k, val)}` : `${coef(k, val)} - I_{0}`} = ${mode === "decay" ? expr([[1, ""], [-(k + 1), val]]) : expr([[k - 1, val], [1, ""]])}$`, `$I_{2} = ${mode === "decay" ? `2I_{1} - ${coef(k * k, val)}` : `${coef(k * k, val)} - 2I_{1}`}$`, `$I_{2} = ${expr([[two[0], val], [two[1], ""]])}$, so $a = ${num(two[0])}$.`),
          P(`Hence find the integer $m$ for which $I_{3} = m${val} ${signed(three[1])}$.`, 2, ans.int(three[0]), `$I_{3} = ${mode === "decay" ? `3I_{2} - ${k ** 3 === 1 ? "" : k ** 3}${val}` : `${k ** 3 === 1 ? "" : k ** 3}${val} - 3I_{2}`}$`, `$= ${expr([[three[0], val], [three[1], ""]])}$, so $m = ${num(three[0])}$.`),
        ] };
    } });
})(typeof window !== "undefined" ? window : globalThis);
