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
    title:"Compare fault tests with four and five readings",
    build({rng}) {
      const [a,d,ac,bc]=rng.pick(cases), b=d-a;
      const tie=6*a*a*b*b, e=10*a**3*b*b+5*a**4*b+a**5, four=6*a*a*b*b+4*a**3*b+a**4;
      const N=(n,q)=>F(n,d**q), A=(n,q)=>ans.exact(n/d**q,latexFrac(n,d**q));
      const opts=[
        O("tie","Only if exactly two of the first four readings are high.","If two readings are high, the fifth reading decides whether the total reaches three."),
        O("three","Only if exactly three of the first four readings are high.","If three readings are already high, the fifth reading does not change the decision. If two are high, the fifth reading matters."),
        O("low","Only if at most one of the first four readings is high.","Even with another high reading, the total is at most two, so the decision is already known."),
      ];
      return {
        params:{a,d,ac,bc},
        stem:"A sensor on a machine takes independent readings. Each reading is either high or not high. The probability of a high reading is "+M("p")+" when there is no fault, where "+M("p<\\tfrac12")+", and "+M("1-p")+" when there is a fault. In both cases, the probability of exactly two high readings out of four is "+N(tie,4)+". A false alarm occurs if a test declares a fault when there is no fault. The probability of a false alarm must be at most "+F(ac,1000)+", and the probability of missing a fault must be at most "+F(bc,1000)+".",
        parts:[
          P("Find the value of "+M("p")+".",2,ans.frac(a,d),[
            "The probability of two high readings in four is "+M("6p^2(1-p)^2")+". Solve first for "+M("p(1-p)")+", taking the positive square root.",
            "The two roots are "+F(a,d)+" and "+F(b,d)+". Since "+M("p<\\tfrac12")+", take the smaller one."]),
          P("One test takes four readings and declares a fault if at least two of them are high. Find the probability of a false alarm for this test.",2,A(four,4),[
            "When there is no fault, calculate "+M("\\mathrm{P}(X\\ge2)")+" where "+M("X\\sim\\mathrm{B}(4,p)")+". This gives "+N(four,4)+", which is greater than the limit for false alarms."]),
          P("Consider tests that declare a fault if at least "+M("c")+" out of four readings are high. Why can no such test meet both limits?",2,
            ans.choice(rng,O("limits","If "+M("c\\le2")+", there are too many false alarms. If "+M("c\\ge3")+", too many faults are missed.",""),
            [O("only2","If "+M("c=2")+", there are too many false alarms, so no other value of "+M("c")+" can improve either error.","Increasing "+M("c")+" reduces false alarms but makes faults easier to miss."),O("three","If "+M("c=3")+", both limits are met.","When "+M("c=3")+", a fault is missed if at most two readings are high. This probability is greater than the limit.")],3),[
              "When "+M("c=3")+", a fault is missed if at least two readings are not high. When there is a fault, each reading is not high with probability "+M("p")+", so this probability is also "+N(four,4)+". This is greater than the limit for missed faults.",
              "Decreasing "+M("c")+" increases the probability of a false alarm. Increasing "+M("c")+" increases the probability of missing a fault."]),
          P("A new test declares a fault if at least three out of five readings are high. After four readings, when is the fifth reading needed to make the decision?",2,
            ans.choice(rng,opts[0],opts.slice(1),3),[
              "If zero or one of the first four readings is high, the total cannot reach three. If three or four are high, the total has already reached three.",
              "If exactly two are high, a fault is declared if and only if the fifth reading is high."]),
          P("In the new test, the fifth reading is taken only when it is needed. Find the probability of a false alarm for the new test.",2,A(e,5),[
            "The decision is always the same as if all five readings were taken.",
            "Use "+M("\\mathrm{P}(Y\\ge3)")+" for "+M("Y\\sim\\mathrm{B}(5,p)")+". The result is "+N(e,5)+"."]),
          P("Find the probability that the new test misses a fault.",1,A(e,5),[
            "A fault is missed if at most two of the five readings are high, so at least three are not high. When there is a fault, the probability that a reading is not high is "+M("p")+".",
            "So the probability of missing a fault is also "+N(e,5)+"; both limits are met."]),
          P("Find the expected number of readings taken in the new test when there is no fault.",2,A(4*d**4+tie,4),[
            "There are always four readings, and one more if exactly two of the first four are high.",
            "Hence the expectation is "+M("4+"+latexFrac(tie,d**4))+", which is "+N(4*d**4+tie,4)+"."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
