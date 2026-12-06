/* Original Practice Exam form W2-10 from the reviewed ledger #319. */
(function(root){
  "use strict";
  const E=root.QBEngine,{fmt,ans}=E,{num,frac}=fmt;
  const M=x=>"$"+x+"$", F=(a,b)=>M(frac(a,b));
  const P=(prompt,marks,answer,working)=>({prompt,marks,answer,working});
  const diff=(v,n)=>n<0?v+"+"+num(-n):n>0?v+"-"+num(n):v;
  E.register({
    home:"aa-sl",notFor:["ai-sl","ai-hl"],calculator:false,
    type:"t5-definite-integral-area",unknown:"find-where-signed-area-returns-to-zero",
    representation:"equation",format:"value",levels:[3],syllabus:["5.11"],
    skills:["SL5.11.unknown-limit-or-parameter","SL5.11.evaluate-definite","SL5.11.area-with-negative-regions"],
    title:"Find where signed area returns to zero",
    build({rng}){
      const a=rng.pick([-7,-5,-3,-1,1,2,4,6]), d=rng.int(2,7);
      const k=rng.pick([-3,-2,-1,1,2,3]), c=a+d;
      const bN=2*a+3*d, signed=-k*d**3, shape=k===1?"":k===-1?"-":num(k);
      const fx=shape+"("+diff("x",a)+")("+diff("x",c)+")";
      const U=diff("x",a), A=shape+"\\left(\\dfrac{("+U+")^{3}}{3}-\\dfrac{"+d+"("+U+")^{2}}{2}\\right)";
      return {
        params:{a,d,k,c},
        stem:"The curve is "+M("y=f(x)="+fx)+". Its two roots are "+M("x="+num(a))+" and "+M("x="+num(c))+". A point "+M("x=b")+" lies to the right of both roots. The signed integral of the curve from "+M("x="+num(a))+" to "+M("x=b")+" is zero.",
        parts:[
          P("Evaluate "+M("\\int_{"+num(a)+"}^{"+num(c)+"}f(x)\\,\\mathrm{d}x")+".",2,ans.frac(signed,6),[
            "Write "+M("f(x)="+shape+"\\left(("+U+")^{2}-"+d+"("+U+")\\right)")+".",
            "An antiderivative is "+M(A)+". Its value at the first root is zero; at the second it is "+F(signed,6)+"."]),
          P("Find the exact value of "+M("b")+".",3,ans.frac(bN,2),[
            "The same antiderivative gives the signed integral from the first root. At "+M("x=b")+", it factors as "+M(shape+"("+diff("b",a)+")^{2}\\left(\\dfrac{"+diff("b",a)+"}{3}-\\dfrac{"+d+"}{2}\\right)")+".",
            "The squared factor cannot vanish because "+M("b>"+num(c))+". Set the bracket equal to zero to get "+M(diff("b",a)+"="+frac(3*d,2))+", so "+M("b="+frac(bN,2))+"."]),
          P("Find the total geometric area between the curve and the "+M("x")+"-axis from "+M("x="+num(a))+" to "+M("x=b")+".",2,ans.frac(Math.abs(signed),3),[
            "The curve changes sign at the second root. The signed integral over the full interval is zero, so the two signed parts have opposite signs and equal magnitudes.",
            "Both regions count positively. Take twice the magnitude of the first integral to get "+F(Math.abs(signed),3)+"."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
