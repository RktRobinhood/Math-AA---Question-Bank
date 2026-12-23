/* Original fictional replay zoom model (AA HL 1.9 × 5.19). */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x)), R=(a,b)=>ans.frac(a,b).display;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const base="The zoom multiplier after a replay cut is modelled by "+M("F(x)=(1+x)^n\\mathrm{e}^{-ax}(1+bx^2)")+", where "+M("x")+" is the time in seconds since the cut and "+M("n")+" is a positive integer. The editor requires the coefficient of "+M("x")+" in the Maclaurin expansion of "+M("F")+" to be zero.";
  const rule="Use the binomial theorem on "+M("(1+x)^n")+" and the Maclaurin series of the exponential. The constant term is one and the linear coefficient is "+M("n-a")+".";
  const coef="When "+M("a=n")+", multiplying the two expansions and then "+M("1+bx^2")+" gives quadratic coefficient "+M("b-\\frac n2")+" and cubic coefficient "+M("\\frac n3")+".";
  for(const [unknown,level] of [["make-the-cut-flat",4],["recover-allowed-zoom-dials",5]])register({
    type:"t5-next20-animation-dial",home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],
    syllabus:["5.19","1.9"],skills:["AHL5.19.multiply-series","SL1.9.specific-term"],unknown,
    title:level===4?"Tune out a first-order zoom change":"Recover replay dials from series data",
    representation:"table",levels:[level],calculator:false,format:"value",situationKey:"replay-zoom-dial",
    build({rng:r}){
      const n=r.int(4,12),B=r.int(1,3),b4=r.int(1,4*B),c24=b4-2*n;
      const revised4=r.pick([r.int(0,4*B),4*B+r.int(1,4)]),r24=revised4-2*n;
      let stem=base,table,parts;
      if(level===4){
        table={head:["Dial","Setting"],rows:[[M("n"),F(n)],[M("b"),R(b4,4)]]};
        parts=[P("Using the binomial theorem, find the coefficient of "+M("x^2")+" in "+M("(1+x)^n")+".",2,ans.int(n*(n-1)/2),
          "Choose the term for two factors of "+M("x")+" in the binomial theorem."),
          P("Use the Maclaurin expansion of "+M("\\mathrm{e}^{-ax}")+" to find the required value of "+M("a")+" that cancels the linear term.",3,ans.int(n),rule,"Set the linear coefficient equal to zero."),
          P("Find the coefficient of "+M("x^2")+" in the Maclaurin expansion of the adjusted "+M("F(x)")+".",2,ans.frac(c24,4),coef)];
      }else{
        stem+=" The table gives the quadratic and cubic coefficients. The device permits only "+M("0\\le b\\le "+B)+".";
        table={head:["Term","Coefficient"],rows:[[M("x^2"),R(c24,4)],[M("x^3"),R(n,3)]]};
        parts=[P("Use the binomial theorem and the exponential Maclaurin series to explain how the zero linear coefficient relates "+M("a")+" and "+M("n")+".",2,
          ans.self("The coefficient of "+M("x")+" is "+M("n-a")+" and must be zero, so "+M("a=n")+"."),
          rule),
          P("By comparing the cubic coefficient, find the value of "+M("n")+".",3,ans.int(n),coef),
          P("Find the matching value of "+M("b")+".",2,ans.frac(b4,4),"Set the quadratic coefficient equal to "+M("b-\\frac n2")+" and solve."),
          P("The editor now requests a quadratic coefficient of "+R(r24,4)+" without changing the cubic coefficient. What value of "+M("b")+" would this require?",2,
            ans.frac(revised4,4),"The unchanged cubic coefficient fixes "+M("n")+". Work back from the new quadratic coefficient."),
          P("Decide whether the revised request is possible on this device. Explain.",1,
            ((o)=>ans.pick(o[revised4<=4*B?0:1],[o[revised4<=4*B?1:0],o[2]]))([{text:"It is possible, because the revised "+M("b")+" lies on the dial.",value:"possible"},{text:"It is not possible, because the revised "+M("b")+" is above the top of the dial.",value:"too-high"},{text:"It is not possible, because the revised "+M("b")+" is negative.",value:"negative"}]),
            "Compare the required setting with the device's allowed interval.")];
      }
      return {stem,table,parts,params:{n,B,b4,revised4}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
