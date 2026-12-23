/* AA HL Wave 5: reconstruct missing asymptote information with partial fractions. */
(function(root){
  "use strict";
  const {register,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const F=n=>ans.int(n).display;
  const Q=(n,d)=>ans.frac(n,d).display;
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const skills=["AHL1.11.distinct-linear-factors","AHL1.11.cover-up-or-compare","AHL2.13.horizontal-asymptote","AHL2.13.vertical-asymptotes"];
  const lin=n=>n===0?"x":n>0?"\\left(x-"+n+"\\right)":"\\left(x+"+Math.abs(n)+"\\right)";
  register({type:"t1-cw5-asymptote-record",home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],
    syllabus:["1.11","2.13"],skills,unknown:"infer-and-test-two-rational-candidates",representation:"words",format:"value",
    levels:[5],calculator:false,title:"Which asymptote did the record leave out?",
    build({rng}){
      const h=rng.int(2,7), q=rng.int(-3,3), d=rng.int(1,5), e=rng.int(1,5),
        r=q+d,s=q-e, x=r+rng.int(1,4),mode=rng.pick(["reading","impossible","choose-x"]);
      const A=h*(x-q),D1=x-r,D2=x-s, minB=-h*(q+r);
      const mtext="$x="+x+"$", pos="$x="+r+"$", neg="$x="+s+"$";
      const den=lin(r)+lin(s);
      const explanation="If only "+pos+" is an asymptote, then $v=0$ and $u="+(h*d)+"$. If only "+neg+" is an asymptote, then $u=0$ and $v="+(-h*e)+"$.";
      const predictions="With "+pos+" as the asymptote the check gives "+Q(A,D1)+". With "+neg+" as the asymptote it gives "+Q(A,D2)+".";
      let final, observed=null;
      if(mode==="choose-x"){
        final=P("Which single extra input could distinguish the two candidates?",3,pick(rng,"allowed",[
          O("allowed",mtext),O("intercept","$x="+q+"$"),O("right",pos),O("left",neg)
        ]),"The recorded zero gives the same answer in both models. Neither excluded input is in the domain of either candidate. At "+mtext+", the models give different values.",predictions);
      }else if(mode==="impossible"){
        final=P("An extra record gives $F("+x+")="+h+"$. What does it tell you?",3,pick(rng,"neither",[
          O("neither","It is inconsistent with both candidates."),O("both","It matches both candidates."),
          O("right","Only "+pos+" is the vertical asymptote."),O("left","Only "+neg+" is the vertical asymptote.")
        ]),predictions,"The recorded horizontal asymptote value is between those two predictions, so neither candidate matches this extra record.");
      }else{
        const side=rng.int(0,1);
        observed=A/(side?D2:D1);
        final=P("An extra record gives $F("+x+")$ equal to "+Q(A,side?D2:D1)+". Find the equation of the vertical asymptote.",3,
          pick(rng,side?"left":"right",[O("right",pos),O("left",neg),O("both","Both excluded inputs give vertical asymptotes.")]),predictions,"Only the matching candidate is consistent.");
      }
      const U=d===1?"u":"\\dfrac{u}{"+d+"}",V=e===1?"v":"\\dfrac{v}{"+e+"}";
      return {params:{h,q,r,s,x,mode,observed},stem:"A record describes a rational function $F(x)=\\dfrac{Ax^2+Bx+C}{"+den+"}$. It can also be written as $F(x)=A+\\dfrac{u}{"+lin(r)+"}+\\dfrac{v}{"+lin(s)+"}$, where $u$ and $v$ are constants. The original domain excludes "+pos+" and "+neg+", even if a factor cancels. The record gives horizontal asymptote $y="+h+"$ and $F("+q+")=0$. It states that exactly one of the excluded inputs gives a vertical asymptote, but does not say which.",
        parts:[
          P("Find $A$.",2,ans.int(h),"The numerator and denominator have equal degree. Their leading coefficient ratio equals the horizontal asymptote value."),
          P("Use the second form of $F(x)$. Which equation follows from $F("+q+")=0$?",2,
            pick(rng,"right",[O("right","$"+U+"-"+V+"="+h+"$"),O("sum","$"+U+"+"+V+"="+h+"$"),O("zero","$"+U+"-"+V+"=0$"),O("rev","$"+V+"-"+U+"="+h+"$")]),
            "At the recorded zero the first denominator is "+F(-d)+" and the second is "+F(e)+". Substitute these and rearrange."),
          P("Suppose "+pos+" is the only vertical asymptote. Find $u$.",2,ans.int(h*d),explanation),
          P("The incomplete record allows two possible original numerators. Find the smaller possible value of $B$.",4,ans.int(minB),
            explanation,"For asymptote "+pos+", the cancelled factor is "+("$"+lin(s)+"$")+" and the surviving numerator after cancellation is "+("$"+h+lin(q)+"$")+". Restoring that factor gives coefficient "+F(-h*(q+s))+".",
            "For asymptote "+neg+", the cancelled factor is "+("$"+lin(r)+"$")+". Restoring it gives coefficient "+F(minB)+", the smaller value."),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
