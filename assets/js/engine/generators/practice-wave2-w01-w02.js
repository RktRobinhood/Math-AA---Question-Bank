/* Original AA HL Exam designs W2-01 and W2-02, from the reviewed ledger #319. */
(function (root) {
  "use strict";
  const E = root.QBEngine, { fmt, ans } = E;
  const { num, frac, signed } = fmt;
  const P = (prompt, marks, answer, working) => ({ prompt, marks, answer, working });
  const M = tex => "$" + tex + "$";
  const F = (top, bottom) => "\\dfrac{" + top + "}{" + bottom + "}";
  const diff = (key, p) => p === 0 ? key : key + " " + signed(-p);
  const lin = (m, n) => num(m) + "x" + (n ? " " + signed(n) : "");
  const Int = (a,b,f,v) => "\\displaystyle\\int_{" + a + "}^{" + b + "} " + f + "\\,\\mathrm{d}" + v;

  E.registerAll({ home: "aa-hl", calculator: false, format: "value", representation: "equation", levels: [3] }, [{
    type: "t1-ahl-partial-fractions", unknown: "transport-decomposition-through-affine-input", syllabus: ["1.11"],
    skills: ["AHL1.11.distinct-linear-factors","AHL1.11.cover-up-or-compare"],
    title: "Rewrite a partial-fraction split after changing its input",
    build({ rng }) {
      const m = rng.nonzero(-5,5) < 0 ? -rng.int(2,5) : rng.int(2,5);
      const n = rng.int(-7,7), p = rng.int(-5,4), q = p + rng.int(1,7);
      const a = rng.nonzero(-8,8), b = rng.nonzero(-8,8);
      const low = m > 0 ? p : q, high = m > 0 ? q : p;
      const smallA = m > 0 ? a : b, bigA = m > 0 ? b : a;
      const r = frac(low-n,m), s = frac(high-n,m);
      const expression = (a < 0 ? "-" : "") + F(Math.abs(a),diff("u",p)) + (b < 0 ? " - " : " + ") + F(Math.abs(b), diff("u",q));
      const denom = label => M("x-" + label);
      const rewrite = (pole,k) => {
        const shift = pole - n, den = shift === 0 ? "x" : "x" + ((shift / m < 0) ? " + " : " - ") + frac(Math.abs(shift), Math.abs(m));
        return M(lin(m,n-pole) + "=" + m + "\\left(" + den + "\\right)") +
          ", so moving the factor " + M(num(m)) + " outside the denominator changes the numerator from " + M(num(k)) + " to " + M(frac(k,m)) + ".";
      };
      return {
        params: { m,n,p,q,a,b },
        stem: "The function " + M("F") + " is given in partial fractions by " + M("F(u)=" + expression) + ". The function " + M("G") + " is given by " + M("G(x)=F\\left(" + lin(m,n) + "\\right)") +
          ". It can be written in the form " + M("G(x)=" + F("\\alpha","x-r") + " + " + F("\\beta","x-s")) + ", where " + M("r<s") + ".",
        parts: [
          P("Find the value of " + M("r") + ".", 1, ans.frac(low-n,m), [
            M("G(x)") + " does not exist when a denominator is zero, so solve " + M(lin(m,n) + "=" + p) + " and " + M(lin(m,n) + "=" + q) + ".",
            "The respective solutions are " + M(frac(p-n,m)) + " and " + M(frac(q-n,m)) + ". The smaller is " + M(r) + ".",
          ]),
          P("Find the value of " + M("s") + ".", 1, ans.frac(high-n,m), [
            "Compare the two solutions. The greater is " + M(s) + ".",
          ]),
          P("Find the value of " + M("\\alpha") + ".", 2, ans.frac(smallA,m), [
            rewrite(low,smallA),
            "This factor is zero at " + M("x=r") + ", so " + M("\\alpha=" + frac(smallA,m)) + ".",
          ]),
          P("Find the value of " + M("\\beta") + ".", 2, ans.frac(bigA,m), [
            rewrite(high,bigA),
            "This factor is zero at " + M("x=s") + ", so " + M("\\beta=" + frac(bigA,m)) + ".",
          ]),
          P("A student finds " + M("r") + " and " + M("s") + " correctly but uses the numerators of " + M("F(u)") + " as the values of " + M("\\alpha") + " and " + M("\\beta") + ". Which statement about this method is correct?", 1, ans.choice(rng,
            { value:"scale", text:"It is not correct: when the coefficient of $x$ in each denominator is made equal to one, each numerator must be divided by the same number." },
            [
              { value:"none", text:"It is correct: replacing $u$ changes only the values at which the denominators are zero." },
              { value:"multiply", text:"It is not correct: each numerator must be multiplied by the coefficient of $x$ in its denominator." },
              { value:"sum", text:"It is not correct: each numerator must be replaced by the sum of the two numerators." },
            ],4), [
              "In " + M("G(x)") + ", the coefficient of " + M("x") + " in both denominators is " + M(num(m)) + ". Taking out this factor divides each numerator by " + M(num(m)) + ".",
            ]),
        ],
      };
    },
  }, {
    type: "t5-ahl-substitution", unknown: "quadratic-substitution-to-linear-partial-fractions", syllabus: ["5.16", "5.15", "1.11"],
    skills: ["AHL5.16.given-substitution","AHL5.16.change-limits","AHL5.15.partial-fraction-integral","AHL1.11.distinct-linear-factors"],
    title: "Expose linear partial fractions with a substitution before integrating",
    build({ rng }) {
      const r = rng.int(1,7), s = r + rng.int(1,5), delta = s-r;
      const lo = rng.pick([0,0,1,2]), hi = lo + rng.int(1,4), L = lo ** 2, H = hi ** 2;
      const form = F("2x", "x^{4} + " + (r+s) + "x^{2} + " + r*s);
      const exactK = frac((H+r)*(L+s),(H+s)*(L+r));
      const w = M("\\left[" + (delta === 1 ? "" : F(1,delta)) + "\\ln\\left(" + F("u+"+r,"u+"+s) + "\\right)\\right]_{" + L + "}^{" + H + "}");
      return {
        params: { r,s,lo,hi },
        stem: "Let " + M("I=" + Int(lo,hi,form,"x")) + ". Use the substitution " + M("u=x^{2}") + ".",
        parts: [
          P("Find the lower limit of the integral in terms of " + M("u") + ".", 1, ans.int(L), ["Substitute the starting value of " + M("x") + " in " + M("u=x^{2}") + ": " + M("u=" + L) + "."]),
          P("Find the upper limit of the integral in terms of " + M("u") + ".", 1, ans.int(H), ["Do the same at the upper limit to obtain " + M("u=" + H) + "."]),
          P("After the substitution, the integrand is " + M(F("1","(u+a)(u+b)")) + ", where " + M("a<b") + ". Find the value of " + M("a") + ".", 1, ans.int(r), [
            M("2x\\,\\mathrm{d}x=\\mathrm{d}u") + " and the denominator becomes " + M("u^{2}+" + (r+s) + "u+" + r*s) + ".",
            "The pair for the sum and product is " + M(r + "," + s) + ". Thus " + M("a=" + r) + ".",
          ]),
          P("Find the value of " + M("b") + ".", 1, ans.int(s), ["The larger factor constant is " + M("b=" + s) + "."]),
          P("The integrand can be written as " + M(F("c","u+a") + "-" + F("c","u+b")) + ". Find the value of " + M("c") + ".", 1, ans.frac(1,delta), [
            "Combining the two terms gives a numerator of " + M("c(b-a)") + ". Set this equal to one, giving " + M("c=" + frac(1,delta)) + ".",
          ]),
          P("Hence " + M("I=c\\ln K") + ", where " + M("c") + " is the value found in part (e). Find the exact value of " + M("K") + ".", 2, ans.frac((H+r)*(L+s),(H+s)*(L+r)), [
            "The linear factors are positive on the whole interval. Integrating the difference of reciprocals gives " + w + ".",
            "Subtract the lower logarithm by dividing its argument into the upper argument. The exact integral is " +
              M((delta === 1 ? "" : F(1,delta)) + "\\ln\\left(" + exactK + "\\right)") + ", so " + M("K=" + exactK) + ".",
          ]),
        ],
      };
    },
  }]);
})(typeof globalThis !== "undefined" ? globalThis : this);
