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
    levels:[5],calculator:false,title:"Find a vertical asymptote and an unknown numerator",
    build({rng}){
      const h=rng.int(2,7), q=rng.int(-3,3), d=rng.int(1,5), e=rng.int(1,5),
        r=q+d,s=q-e, x=r+rng.int(1,4),mode=rng.pick(["reading","impossible","choose-x"]);
      const A=h*(x-q),D1=x-r,D2=x-s, minB=-h*(q+r);
      const mtext="$x="+x+"$", pos="$x="+r+"$", neg="$x="+s+"$";
      const den=lin(r)+lin(s);
      const explanation="If "+pos+" is the only vertical asymptote, then $v=0$ and $u="+(h*d)+"$. If "+neg+" is the only vertical asymptote, then $u=0$ and $v="+(-h*e)+"$.";
      const predictions="If "+pos+" is the vertical asymptote, then $F("+x+")$ is "+Q(A,D1)+". If "+neg+" is the vertical asymptote, then $F("+x+")$ is "+Q(A,D2)+".";
      let final, observed=null;
      if(mode==="choose-x"){
        final=P("There are two possible functions $F$. The value of $F(x)$ at which of these values of $x$ would show which function is correct?",3,pick(rng,"allowed",[
          O("allowed",mtext),O("intercept","$x="+q+"$"),O("right",pos),O("left",neg)
        ]),"At $x="+q+"$ both functions have the value zero. The values "+pos+" and "+neg+" are not in the domain of either function. At "+mtext+", the two functions have different values.",predictions);
      }else if(mode==="impossible"){
        final=P("A student claims that $F("+x+")="+h+"$. Which statement about this claim is correct?",3,pick(rng,"neither",[
          O("neither","It cannot be true for either position of the vertical asymptote."),O("both","It is true for both positions of the vertical asymptote."),
          O("right","It is true only if the vertical asymptote is "+pos+"."),O("left","It is true only if the vertical asymptote is "+neg+".")
        ]),predictions,"Neither of these values is equal to $"+h+"$, so the claim is false in both cases.");
      }else{
        const side=rng.int(0,1);
        observed=A/(side?D2:D1);
        final=P("It is also given that $F("+x+")$ is equal to "+Q(A,side?D2:D1)+". Which is the vertical asymptote of the graph of $F$?",3,
          pick(rng,side?"left":"right",[O("right",pos),O("left",neg),O("both","Both "+pos+" and "+neg+"")]),predictions,"Compare these values with the given value.");
      }
      const U=d===1?"u":"\\dfrac{u}{"+d+"}",V=e===1?"v":"\\dfrac{v}{"+e+"}";
      return {params:{h,q,r,s,x,mode,observed},stem:"Consider the rational function $F(x)=\\dfrac{Ax^2+Bx+C}{"+den+"}$, where $x\\ne "+r+"$ and $x\\ne "+s+"$. It can also be written as $F(x)=A+\\dfrac{u}{"+lin(r)+"}+\\dfrac{v}{"+lin(s)+"}$, where $u$ and $v$ are constants. The graph of $F$ has a horizontal asymptote $y="+h+"$, and $F("+q+")=0$. The graph has exactly one vertical asymptote, which is either "+pos+" or "+neg+".",
        parts:[
          P("Find the value of $A$.",2,ans.int(h),"The numerator and denominator have equal degree. The ratio of their leading coefficients gives the horizontal asymptote."),
          P("Use the second form of $F(x)$. Which equation follows from $F("+q+")=0$?",2,
            pick(rng,"right",[O("right","$"+U+"-"+V+"="+h+"$"),O("sum","$"+U+"+"+V+"="+h+"$"),O("zero","$"+U+"-"+V+"=0$"),O("rev","$"+V+"-"+U+"="+h+"$")]),
            "At $x="+q+"$ the first denominator is "+F(-d)+" and the second is "+F(e)+". Substitute these and rearrange."),
          P("Find the value of $u$ if "+pos+" is the vertical asymptote.",2,ans.int(h*d),explanation),
          P("There are two possible values of $B$, one for each possible vertical asymptote. Find the smaller of these values.",4,ans.int(minB),
            explanation,"If "+pos+" is the vertical asymptote, the factor "+("$"+lin(s)+"$")+" cancels, so the numerator is $"+h+lin(q)+lin(s)+"$. This gives $B="+(-h*(q+s))+"$.",
            "If "+neg+" is the vertical asymptote, the factor "+("$"+lin(r)+"$")+" cancels, so the numerator is $"+h+lin(q)+lin(r)+"$. This gives $B="+minB+"$, which is the smaller value."),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
