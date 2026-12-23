/* Original fictional replay zoom model (AA HL 1.9 × 5.19). */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x)), R=(a,b)=>ans.frac(a,b).display;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const base="After a cut in a video replay, the zoom multiplier is modelled by "+M("F(x)=(1+x)^n\\mathrm{e}^{-ax}(1+bx^2)")+", where "+M("x")+" is the time in seconds after the cut, "+M("n")+" is a positive integer, and "+M("a")+" and "+M("b")+" are constants. The coefficient of "+M("x")+" in the Maclaurin expansion of "+M("F")+" is zero.";
  const rule="Use the binomial theorem on "+M("(1+x)^n")+" and the Maclaurin series of the exponential. The constant term is one and the linear coefficient is "+M("n-a")+".";
  const coef="When "+M("a=n")+", multiplying the two expansions and then "+M("1+bx^2")+" gives quadratic coefficient "+M("b-\\frac n2")+" and cubic coefficient "+M("\\frac n3")+".";
  for(const [unknown,level] of [["make-the-cut-flat",4],["recover-allowed-zoom-dials",5]])register({
    type:"t5-next20-animation-dial",home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],
    syllabus:["5.19","1.9"],skills:["AHL5.19.multiply-series","SL1.9.specific-term"],unknown,
    title:level===4?"Expand a zoom model as a series":"Find the constants in a zoom model from its series",
    representation:"table",levels:[level],calculator:false,format:"value",situationKey:"replay-zoom-dial",
    build({rng:r}){
      const n=r.int(4,12),B=r.int(1,3),b4=r.int(1,4*B),c24=b4-2*n;
      const revised4=r.pick([r.int(0,4*B),4*B+r.int(1,4)]),r24=revised4-2*n;
      let stem=base,table,parts;
      if(level===4){
        table={head:["Constant","Value"],rows:[[M("n"),F(n)],[M("b"),R(b4,4)]]};
        parts=[P("Using the binomial theorem, find the coefficient of "+M("x^2")+" in "+M("(1+x)^n")+".",2,ans.int(n*(n-1)/2),
          "Choose the term for two factors of "+M("x")+" in the binomial theorem."),
          P("Use the Maclaurin expansion of "+M("\\mathrm{e}^{-ax}")+" to find the value of "+M("a")+".",3,ans.int(n),rule,"Set the linear coefficient equal to zero."),
          P("Find the coefficient of "+M("x^2")+" in the Maclaurin expansion of "+M("F(x)")+".",2,ans.frac(c24,4),coef)];
      }else{
        stem+=" The table gives the coefficients of "+M("x^2")+" and "+M("x^3")+" in this expansion. The zoom control allows only values of "+M("b")+" with "+M("0\\le b\\le "+B)+".";
        table={head:["Term","Coefficient"],rows:[[M("x^2"),R(c24,4)],[M("x^3"),R(n,3)]]};
        parts=[P("Use the binomial theorem and the Maclaurin expansion of "+M("\\mathrm{e}^{-ax}")+" to express "+M("a")+" in terms of "+M("n")+".",2,
          ans.self("The coefficient of "+M("x")+" is "+M("n-a")+" and must be zero, so "+M("a=n")+"."),
          rule),
          P("Use the coefficient of "+M("x^3")+" to find the value of "+M("n")+".",3,ans.int(n),coef),
          P("Find the value of "+M("b")+".",2,ans.frac(b4,4),"Set the quadratic coefficient equal to "+M("b-\\frac n2")+" and solve."),
          P("The coefficient of "+M("x^2")+" must now be changed to "+R(r24,4)+" without changing the coefficients of "+M("x")+" and "+M("x^3")+". Find the value of "+M("b")+" that this requires.",2,
            ans.frac(revised4,4),"The coefficient of "+M("x^3")+" is unchanged, so "+M("n")+" is unchanged. Solve for "+M("b")+" using the new coefficient of "+M("x^2")+"."),
          P("Is this change possible with the zoom control? Choose the correct answer and reason.",1,
            ((o)=>ans.pick(o[revised4<=4*B?0:1],[o[revised4<=4*B?1:0],o[2]]))([{text:"It is possible, because the new value of "+M("b")+" is in the allowed interval.",value:"possible"},{text:"It is not possible, because the new value of "+M("b")+" is greater than the maximum allowed value.",value:"too-high"},{text:"It is not possible, because the new value of "+M("b")+" is negative.",value:"negative"}]),
            "Compare the required value of "+M("b")+" with the interval of allowed values.")];
      }
      return {stem,table,parts,params:{n,B,b4,revised4}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
