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
        O("scaled",M(k+"x"+atan),"This multiplies both derivative terms by the extra factor."),
        O("atan",M(atan),"The derivative of inverse tangent alone does not include the inverse-tangent term itself."),
      ];
      return {
        params:{k,m,n},
        stem:"Let "+M("L="+endpoint)+". Consider the definite integral "+M("I(\\lambda)=\\int_{0}^{L}\\left("+atan+"+\\dfrac{"+atan+"+\\lambda x}{"+D+"}\\right)\\,\\mathrm{d}x")+". You want "+M("I(\\lambda)="+base+"+"+sq)+".",
        parts:[
          P("By integrating by parts, write the integral of the first inverse-tangent term from zero to "+M("L")+" in the form "+M(base+"-c"+ii)+". Find "+M("c")+".",3,ans.frac(1,2*k),[
            "Integrate by parts using inverse tangent and the antiderivative "+M("x")+" of one.",
            "The endpoint term is "+M("L"+theta)+" and the remaining integral is "+M("\\int_{0}^{L}\\dfrac{"+k+"x}{"+D+"}\\,\\mathrm{d}x")+".",
            "The remaining integral is "+M(frac(1,2*k)+ii)+", so "+M("c="+frac(1,2*k))+"."]),
          P("Write the definite integral of "+M("\\dfrac{"+atan+"}{"+D+"}")+" on the same interval as "+M("d\\pi^{2}")+". Find "+M("d")+".",3,ans.frac(1,2*k*m*m),[
            "If "+M("u="+atan)+", then "+M("\\dfrac{\\mathrm{d}u}{\\mathrm{d}x}=\\dfrac{"+k+"}{"+D+"}")+".",
            "Integrate "+M(frac(1,k)+"u")+" from zero to "+M(theta)+". The result is "+M(sq)+"."]),
          P("Find the value of "+M("\\lambda")+" that gives the required total.",2,ans.int(k),[
            "The last term integrates to "+M("\\dfrac{\\lambda}{"+(2*k*k)+"}"+ii)+".",
            "It must cancel the logarithm subtracted in the first part. Since "+M(ii+"\\ne0")+", equate its coefficients to obtain "+M("\\lambda="+k)+"."]),
          P("For that value of "+M("\\lambda")+", the first inverse-tangent term plus the term containing "+M("\\lambda x")+" is a single derivative. What can be differentiated to get it?",2,
            ans.choice(rng,options[0],options.slice(1),3),[
              "By the product rule, differentiating "+M("x"+atan)+" gives "+M(atan+"+\\dfrac{"+k+"x}{"+D+"}")+".",
              "So that pair integrates straight to its endpoint value. The other inverse-tangent term supplies the squared-angle contribution."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
