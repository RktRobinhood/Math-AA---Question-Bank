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
    skills:["SL1.7.log-laws"],title:"Reject an invalid unknown logarithm base",
    build({rng}){
      const [u,v]=rng.pick([[-4,1],[-3,1],[-2,1],[-1,2],[0,1],[1,1],[1,2],[1,3],[2,3],[3,2],[2,1],[3,1],[4,1],[5,1],[-5,1],[-1,3],[-3,2],[1,4],[3,4],[2,5],[4,3],[5,2],[6,1],[-2,3]]);
      const c=u+v;
      const lead=c===0?"":c===v?"b":c===-v?"-b":fr(c,v)+"b";
      const arg=lead+(u===0?"":u<0?(lead?"+":"")+fr(-u,v):"-"+fr(u,v));
      const bf=u<0?"b+"+fr(-u,v):u===0?"b":"b-"+fr(u,v);
      const valid=u>0&&u!==v;
      const baseChoices=[
        O("domain",M("b>0,\\ b\\ne1"),"A real-logarithm base is positive and cannot be one."),
        O("large",M("b>1"),"Bases between zero and one are valid; their exponential functions are decreasing."),
        O("nonnegative",M("b\\ge 0"),"A base of zero or one does not define a real logarithm."),
      ];
      const rangeChoices=[
        O("positive-not-one",M("r>0,\\ r\\ne1"),"The only candidate other than one is r. Its argument is positive whenever that candidate is a valid base."),
        O("bigger-one",M("r>1"),"A positive base below one is allowed."),
        O("not-zero",M("r\\ne0"),"The candidate must also be positive and cannot be one."),
      ];
      return {
        params:{u,v},
        stem:"Consider the real logarithm equation "+M("\\log_{b}\\!\\left("+arg+"\\right)=2")+". The base "+M("b")+" is unknown.",
        parts:[
          P("What restrictions must the base satisfy, independently of the argument?",1,ans.choice(rng,baseChoices[0],baseChoices.slice(1),3),[
            "A real exponential function with positive base other than one is invertible. This covers bases between zero and one as well as bases larger than one."]),
          P("Converting to an exponential equation gives a quadratic with one root equal to "+M("1")+". Find the other root, writing "+M("1")+" again if it is repeated.",2,ans.frac(u,v),[
            "The exponential equation is "+M("b^{2}="+arg)+".",
            "Rearrange and factor: "+M("(b-1)\\left("+bf+"\\right)=0")+". The other algebraic candidate is "+F(u,v)+"."]),
          P("How many distinct real values of "+M("b")+" satisfy the original logarithm equation?",2,ans.int(valid?1:0),[
            "At "+M("b=1")+", the argument is positive, but the base itself is invalid.",
            valid?"The candidate "+F(u,v)+" is positive and different from one. The argument at that candidate is its square, so the original equation has exactly one solution.":"The other candidate also fails the base restrictions. There is no real solution."]),
          P("For which values of "+M("r")+" does "+M("\\log_{b}\\!\\left((1+r)b-r\\right)=2")+" have exactly one real base "+M("b")+"?",2,ans.choice(rng,rangeChoices[0],rangeChoices.slice(1),3),[
            "For any real parameter "+M("r")+", rewriting gives "+M("(b-1)(b-r)=0")+".",
            "The candidate one is never valid. The other candidate works exactly when "+M("r>0")+" and "+M("r\\ne1")+", since the argument is then "+M("r^{2}>0")+"."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
