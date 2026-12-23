/* Original Practice Exam form W2-12 from the reviewed ledger #319. */
(function(root){
  "use strict";
  const E=root.QBEngine,{fmt,ans}=E,{frac}=fmt;
  const M=x=>"$"+x+"$", F=(a,b)=>M(frac(a,b));
  const P=(prompt,marks,answer,working)=>({prompt,marks,answer,working});
  const O=(v,text,why)=>({value:v,text,why});
  const fr=(num,den)=>frac(num,den);
  E.register({
    home:"aa-sl",notFor:["ai-sl","ai-hl"],calculator:false,
    type:"t1-log-laws",unknown:"reject-an-invalid-unknown-logarithm-base",
    representation:"equation",format:"value",levels:[3],syllabus:["1.7"],
    skills:["SL1.7.log-laws"],title:"Find an unknown logarithm base",
    build({rng}){
      const [u,v]=rng.pick([[-4,1],[-3,1],[-2,1],[-1,2],[0,1],[1,1],[1,2],[1,3],[2,3],[3,2],[2,1],[3,1],[4,1],[5,1],[-5,1],[-1,3],[-3,2],[1,4],[3,4],[2,5],[4,3],[5,2],[6,1],[-2,3]]);
      const c=u+v;
      const lead=c===0?"":c===v?"b":c===-v?"-b":fr(c,v)+"b";
      const arg=lead+(u===0?"":u<0?(lead?"+":"")+fr(-u,v):"-"+fr(u,v));
      const bf=u<0?"b+"+fr(-u,v):u===0?"b":"b-"+fr(u,v);
      const valid=u>0&&u!==v;
      const baseChoices=[
        O("domain",M("b>0,\\ b\\ne1"),"The base of a logarithm is positive and cannot be one."),
        O("large",M("b>1"),"Bases between zero and one are also possible."),
        O("nonnegative",M("b\\ge 0"),"The base cannot be zero or one."),
      ];
      const rangeChoices=[
        O("positive-not-one",M("r>0,\\ r\\ne1"),"The only possible base is "+M("r")+". The argument is then positive."),
        O("bigger-one",M("r>1"),"A positive base less than one is allowed."),
        O("not-zero",M("r\\ne0"),"The value of "+M("r")+" must also be positive and cannot be one."),
      ];
      return {
        params:{u,v},
        stem:"Consider the equation "+M("\\log_{b}\\!\\left("+arg+"\\right)=2")+", where "+M("b")+" is a real number.",
        parts:[
          P("Which condition must be satisfied by the base "+M("b")+" of any logarithm?",1,ans.choice(rng,baseChoices[0],baseChoices.slice(1),3),[
            "The function "+M("b^{x}")+" has an inverse for every positive "+M("b")+" except one. This includes values between zero and one as well as values greater than one."]),
          P("The equation can be written as a quadratic equation in "+M("b")+" with one root equal to "+M("1")+". Find the other root. If "+M("1")+" is a repeated root, write "+M("1")+".",2,ans.frac(u,v),[
            "The exponential equation is "+M("b^{2}="+arg)+".",
            "Rearrange and factor: "+M("(b-1)\\left("+bf+"\\right)=0")+". The other root is "+F(u,v)+"."]),
          P("Hence find the number of real values of "+M("b")+" that satisfy the original equation.",2,ans.int(valid?1:0),[
            "At "+M("b=1")+", the argument is positive, but one cannot be the base of a logarithm.",
            valid?"The root "+F(u,v)+" is positive and not equal to one. For this value of "+M("b")+", the argument is equal to "+M("b^{2}")+", which is positive, so the original equation has exactly one solution.":"The other root also cannot be the base of a logarithm. There is no real solution."]),
          P("For which values of "+M("r")+" does "+M("\\log_{b}\\!\\left((1+r)b-r\\right)=2")+" have exactly one real solution for "+M("b")+"?",2,ans.choice(rng,rangeChoices[0],rangeChoices.slice(1),3),[
            "The equation can be written as "+M("(b-1)(b-r)=0")+".",
            "The root one is never possible. The root "+M("r")+" is possible only when "+M("r>0")+" and "+M("r\\ne1")+", since the argument is then "+M("r^{2}>0")+"."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
