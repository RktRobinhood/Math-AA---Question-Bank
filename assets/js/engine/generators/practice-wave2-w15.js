/* Original Practice Challenge W2-15 from the reviewed ledger #319. */
(function(root){
  "use strict";
  const E=root.QBEngine,{fmt,ans}=E,{frac}=fmt;
  const M=x=>"$"+x+"$", F=(a,b)=>M(frac(a,b));
  const P=(prompt,marks,answer,working)=>({prompt,marks,answer,working});
  const O=(v,text,why)=>({value:v,text,why});
  E.register({
    home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],calculator:false,
    type:"t5-ahl-by-parts",unknown:"choose-a-coefficient-to-cancel-the-logarithmic-term",
    representation:"equation",format:"value",levels:[5],syllabus:["5.16","5.15"],
    skills:["AHL5.16.by-parts","AHL5.15.inverse-trig-derivatives","AHL5.15.standard-integrals"],
    title:"Choose a coefficient to cancel the logarithm in a definite integral",
    build({rng}){
      const k=rng.int(2,7),m=rng.pick([3,4]),n=m===3?4:2;
      const a=m===3?"\\sqrt{3}":"1", endpoint="\\dfrac{"+a+"}{"+k+"}";
      const atan="\\tan^{-1}("+k+"x)", D="1+"+(k*k)+"x^{2}",
        theta="\\dfrac{\\pi}{"+m+"}", base="\\dfrac{"+(m===3?"\\sqrt{3}\\pi":"\\pi")+"}{"+(k*m)+"}",
        sq="\\dfrac{\\pi^{2}}{"+(2*k*m*m)+"}", ii="\\ln "+n;
      const options=[
        O("product",M("x"+atan),"Differentiate the product, including both factors’ derivatives."),
        O("scaled",M(k+"x"+atan),"This has an extra factor that multiplies both terms of the derivative."),
        O("atan",M(atan),"The derivative of this function does not contain "+M(atan)+"."),
      ];
      return {
        params:{k,m,n},
        stem:"Let "+M("L="+endpoint)+". Let "+M("I(\\lambda)=\\int_{0}^{L}\\left("+atan+"+\\dfrac{"+atan+"+\\lambda x}{"+D+"}\\right)\\,\\mathrm{d}x")+". The value of "+M("\\lambda")+" is chosen so that "+M("I(\\lambda)="+base+"+"+sq)+".",
        parts:[
          P("It is given that "+M("\\int_{0}^{L}"+atan+"\\,\\mathrm{d}x="+base+"-c"+ii)+". Use integration by parts to find the value of "+M("c")+".",3,ans.frac(1,2*k),[
            "Differentiate "+M(atan)+" and integrate "+M("1")+" to get "+M("x")+".",
            "The term "+M("x"+atan)+" gives "+M("L"+theta)+" and the remaining integral is "+M("\\int_{0}^{L}\\dfrac{"+k+"x}{"+D+"}\\,\\mathrm{d}x")+".",
            "The remaining integral is "+M(frac(1,2*k)+ii)+", so "+M("c="+frac(1,2*k))+"."]),
          P("It is given that "+M("\\int_{0}^{L}\\dfrac{"+atan+"}{"+D+"}\\,\\mathrm{d}x=d\\pi^{2}")+". Find the value of "+M("d")+".",3,ans.frac(1,2*k*m*m),[
            "If "+M("u="+atan)+", then "+M("\\dfrac{\\mathrm{d}u}{\\mathrm{d}x}=\\dfrac{"+k+"}{"+D+"}")+".",
            "Integrate "+M(frac(1,k)+"u")+" from zero to "+M(theta)+". The result is "+M(sq)+"."]),
          P("Hence find the value of "+M("\\lambda")+".",2,ans.int(k),[
            "The integral of the term with "+M("\\lambda")+" is "+M("\\dfrac{\\lambda}{"+(2*k*k)+"}"+ii)+".",
            "It must cancel the logarithm term from part (a), because the given value of "+M("I(\\lambda)")+" has no logarithm. Equate the coefficients of "+M(ii)+" to obtain "+M("\\lambda="+k)+"."]),
          P("For this value of "+M("\\lambda")+", which function has derivative "+M(atan+"+\\dfrac{\\lambda x}{"+D+"}")+"?",2,
            ans.choice(rng,options[0],options.slice(1),3),[
              "By the product rule, differentiating "+M("x"+atan)+" gives "+M(atan+"+\\dfrac{"+k+"x}{"+D+"}")+".",
              "This agrees with the value of "+M("\\lambda")+" found in part (c)."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
