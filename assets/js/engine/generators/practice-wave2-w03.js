/* Original Practice Challenge W2-03 from the reviewed ledger #319. */
(function (root) {
  "use strict";
  const E = root.QBEngine, { fmt, ans } = E;
  const { frac, num } = fmt;
  const M = tex => "$" + tex + "$", latexFrac = (a,b) => frac(a,b).replace(/\d{5,}/g, digits => num(Number(digits))), F = (a,b) => M(latexFrac(a,b));
  const P = (prompt, marks, answer, working) => ({prompt, marks, answer, working});
  const O = (value,text,why) => ({value,text,why});
  const cases = [[1,5,60,100],[1,4,125,155],[3,20,40,58],[1,6,47,65],[1,8,24,34],[2,9,95,115]];
  E.register({
    home:"ai-hl", notFor:["ai-sl","aa-sl","aa-hl"], calculator:true,
    type:"t4-ai-critical-region", unknown:"extra-trial-only-when-the-decision-is-open",
    representation:"words", format:"value", levels:[5], syllabus:["4.18","4.8"],
    skills:["AI-AHL4.18.critical-region","AI-AHL4.18.error-probability","AI-AHL4.18.proportion-test"],
    title:"Keep the same binomial decision with fewer trials",
    build({rng}) {
      const [a,d,ac,bc]=rng.pick(cases), b=d-a;
      const tie=6*a*a*b*b, e=10*a**3*b*b+5*a**4*b+a**5, four=6*a*a*b*b+4*a**3*b+a**4;
      const N=(n,q)=>F(n,d**q), A=(n,q)=>ans.exact(n/d**q,latexFrac(n,d**q));
      const opts=[
        O("tie","Take the fifth reading only if exactly two of the first four are high.","At two high readings, the fifth one can move the total across the cutoff."),
        O("three","Take it only if exactly three of the first four are high.","With three high readings already recorded, no fifth result changes the decision. With two, the fifth result matters."),
        O("low","Take it if at most one of the first four is high.","Even another high reading leaves at most two, so the decision is already settled."),
      ];
      return {
        params:{a,d,ac,bc},
        stem:"A sensor reading is either high or not high. Readings are independent. Compare a baseline probability "+M("p<\\tfrac12")+" of a high result with a fault probability "+M("1-p")+". Under either condition the probability of exactly two high readings out of four is "+N(tie,4)+". A test must have a false-alarm probability at most "+F(ac,1000)+" and a missed-fault probability at most "+F(bc,1000)+".",
        parts:[
          P("Find the baseline probability "+M("p")+".",2,ans.frac(a,d),[
            "The probability of two high readings in four is "+M("6p^2(1-p)^2")+". Solve first for "+M("p(1-p)")+", taking the positive square root.",
            "The two roots are "+F(a,d)+" and "+F(b,d)+". The smaller one is the baseline."]),
          P("A four-reading rule declares a fault if at least two readings are high. Find its false-alarm probability.",2,A(four,4),[
            "Under the baseline, calculate "+M("\\mathrm{P}(X\\ge2)")+" where "+M("X\\sim\\mathrm{B}(4,p)")+". This gives "+N(four,4)+", greater than the false-alarm limit."]),
          P("Why can no rule of the form ‘declare a fault if at least c of four are high’ meet both limits?",2,
            ans.choice(rng,O("limits","All cutoffs at or below two give too many false alarms. All cutoffs of three or above miss too many faults.",""),
            [O("only2","A cutoff of two already gives too many false alarms, so no other cutoff can improve either error.","Raising the cutoff reduces false alarms but makes faults easier to miss."),O("three","A cutoff of three meets both limits.","At three the fault is missed when the count is at most two, too often for the stated limit.")],3),[
              "At cutoff three, the missed-fault probability under "+M("1-p")+" is also "+N(four,4)+": counting at least two non-high results is equivalent. This exceeds the missed-fault limit.",
              "Lowering the cutoff only increases false alarms; raising it only increases missed faults."]),
          P("Instead, declare a fault if at least three out of five readings are high. When is a fifth reading actually needed to make exactly the same decision?",2,
            ans.choice(rng,opts[0],opts.slice(1),3),[
              "Zero or one high result after four cannot reach three. Three or four have already reached three.",
              "Only two leaves the decision open: declare a fault if and only if the fifth result is high."]),
          P("Find the false-alarm probability for this new rule.",2,A(e,5),[
            "The rule gives exactly the same decision as the full five-reading rule for every possible sequence.",
            "Use "+M("\\mathrm{P}(Y\\ge3)")+" for "+M("Y\\sim\\mathrm{B}(5,p)")+". The result is "+N(e,5)+"."]),
          P("Find the missed-fault probability for this new rule.",1,A(e,5),[
            "Under the fault, a miss means at most two high results, equivalently at least three non-high results. The chance of a non-high reading under a fault is "+M("p")+".",
            "So the missed-fault probability is also "+N(e,5)+"; both limits are met."]),
          P("Find the expected number of readings under the baseline with this rule.",2,A(4*d**4+tie,4),[
            "There are always four readings, plus one more exactly when the first four contain two highs.",
            "Hence the expectation is "+M("4+"+latexFrac(tie,d**4))+", which is "+N(4*d**4+tie,4)+"."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
