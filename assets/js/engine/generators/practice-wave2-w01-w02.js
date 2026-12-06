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
        stem: "A function is already split into partial fractions: " + M("F(u)=" + expression) + ". Define " + M("G(x)=F\\left(" + lin(m,n) + "\\right)") +
          ". Write " + M("G(x)") + " in the form " + M(F("\\alpha","x-r") + " + " + F("\\beta","x-s")) + ", where " + M("r<s") + ".",
        parts: [
          P("Find the smaller excluded input " + M("r") + ".", 1, ans.frac(low-n,m), [
            "The excluded inputs come from " + M(lin(m,n) + "=" + p) + " and " + M(lin(m,n) + "=" + q) + ".",
            "The respective solutions are " + M(frac(p-n,m)) + " and " + M(frac(q-n,m)) + ". The smaller is " + M(r) + ".",
          ]),
          P("Find the greater excluded input " + M("s") + ".", 1, ans.frac(high-n,m), [
            "Compare the two solved inputs. The greater is " + M(s) + ".",
          ]),
          P("Find the numerator " + M("\\alpha") + " over " + denom("r") + ".", 2, ans.frac(smallA,m), [
            rewrite(low,smallA),
            "This is the factor that is zero at the smaller excluded input, so it supplies " + M("\\alpha=" + frac(smallA,m)) + ".",
          ]),
          P("Find the numerator " + M("\\beta") + " over " + denom("s") + ".", 2, ans.frac(bigA,m), [
            rewrite(high,bigA),
            "This is the factor that is zero at the greater excluded input, so it supplies " + M("\\beta=" + frac(bigA,m)) + ".",
          ]),
          P("A student moves both excluded inputs but keeps the original numerators. Why is that incorrect?", 1, ans.choice(rng,
            { value:"scale", text:"Making each denominator have leading coefficient one requires dividing its numerator by the same factor." },
            [
              { value:"none", text:"It is not incorrect: an input change only moves excluded values." },
              { value:"multiply", text:"The numerators must instead be multiplied by the denominator scale." },
              { value:"sum", text:"The two original numerators must be replaced with their sum." },
            ],4), [
              "After the input change, the leading coefficient of both denominators is " + M(num(m)) + ". Factoring that out divides each numerator by " + M(num(m)) + ".",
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
          P("Find the new lower limit.", 1, ans.int(L), ["Substitute the starting value of " + M("x") + " in " + M("u=x^{2}") + ": " + M("u=" + L) + "."]),
          P("Find the new upper limit.", 1, ans.int(H), ["Do the same at the upper limit to obtain " + M("u=" + H) + "."]),
          P("After substitution, the integrand in " + M("u") + " is " + M(F("1","(u+a)(u+b)")) + " with " + M("a<b") + ". Find " + M("a") + ".", 1, ans.int(r), [
            M("2x\\,\\mathrm{d}x=\\mathrm{d}u") + " and the denominator becomes " + M("u^{2}+" + (r+s) + "u+" + r*s) + ".",
            "The pair for the sum and product is " + M(r + "," + s) + ". Thus " + M("a=" + r) + ".",
          ]),
          P("Find " + M("b") + ".", 1, ans.int(s), ["The larger factor constant is " + M("b=" + s) + "."]),
          P("Write the integrand as " + M(F("c","u+a") + "-" + F("c","u+b")) + ". Find " + M("c") + ".", 1, ans.frac(1,delta), [
            "Combining the two terms gives a numerator of " + M("c(b-a)") + ". Set this equal to one, giving " + M("c=" + frac(1,delta)) + ".",
          ]),
          P("Evaluate " + M("I") + " in the form " + M("c\\ln K") + ", using the same " + M("c") + ". Enter the exact value of " + M("K") + ".", 2, ans.frac((H+r)*(L+s),(H+s)*(L+r)), [
            "The linear factors are positive on the whole interval. Integrating the difference of reciprocals gives " + w + ".",
            "Subtract the lower logarithm by dividing its argument into the upper argument. The exact integral is " +
              M((delta === 1 ? "" : F(1,delta)) + "\\ln\\left(" + exactK + "\\right)") + ", so " + M("K=" + exactK) + ".",
          ]),
        ],
      };
    },
  }]);
})(typeof globalThis !== "undefined" ? globalThis : this);
