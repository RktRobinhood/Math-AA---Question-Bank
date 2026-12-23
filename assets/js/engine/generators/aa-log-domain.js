/* Combining real logarithms preserves the original positive-argument restrictions. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans,fmt}=E;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const N=n=>"$"+n+"$";
  const ln=inside=>"\\ln\\left("+inside+"\\right)";
  const O=(v,text,why)=>({text,value:v,why});
  E.register({
    type:"t1-log-laws",unknown:"sum-or-product-domain",representation:"equation",format:"value",
    home:"aa-sl",notFor:["ai-sl","ai-hl"],levels:[3],calculator:false,syllabus:["1.7","2.2"],
    skills:["SL1.7.log-laws","SL1.7.log-equations","SL2.2.domain"],title:"Same formula on the overlap, different domains",
    build({rng}){
      const a=rng.int(-6,4),b=a+rng.int(2,7),u=rng.int(1,5),left=a-u,right=b+u,k=u*(b-a+u);
      const q=fmt.lin(1,-a),r=fmt.lin(1,-b),prod="("+q+")("+r+")";
      const both=ans.choice(rng,O("overlap-only","$F(x)=G(x)$ for all $x$ in the domain of $F$, but $G$ is also defined when both factors are negative."),[
        O("same-all","$F$ and $G$ are the same function, with the same domain.","Combining the logarithms does not erase the restrictions on both original arguments."),
        O("never","$F(x)$ and $G(x)$ are never equal, because the functions have different domains.","Where both arguments are positive, the logarithm law gives the same value."),
        O("zero","$F(x)=G(x)$ only when the product of the two factors is zero.","A logarithm of zero is not defined.")
      ]);
      const domain=ans.choice(rng,O("above-b","$x>"+b+"$"),[
        O("above-a","$x>"+a+"$","Both arguments must be positive, not just the first."),
        O("between","$"+a+"<x<"+b+"$","In this interval one argument is negative."),
        O("outside","$x<"+a+"$ or $x>"+b+"$","This is the domain of the logarithm of the product; the two separate arguments cannot both be negative.")
      ]);
      return {params:{a,b,k},stem:"Let $F(x)="+ln(q)+"+"+ln(r)+"$ and $G(x)="+ln(prod)+"$. Each function is defined for all real values of $x$ for which its expression is real.",
        parts:[
          P("What is the domain of $F$?",1,domain,"Each original logarithm needs a positive argument. This requires $x>"+a+"$ and $x>"+b+"$, so $x>"+b+"$."),
          P("The equation $G(x)=\\ln "+k+"$ has two real solutions. Find the smaller solution.",2,ans.int(left),
            "Since "+N(k)+" is positive, equate arguments: $"+prod+"="+k+"$.",
            "Rearrange and factor: $("+fmt.lin(1,-left)+")("+fmt.lin(1,-right)+")=0$. The smaller solution is "+N(left)+"."),
          P("Find the larger solution of $G(x)=\\ln "+k+"$.",1,ans.int(right),"The other factor gives $x="+right+"$. The positive product is "+N(k)+" there too."),
          P("Hence find the solution of $F(x)=\\ln "+k+"$.",1,ans.int(right),
            "Where $F$ is defined, $F(x)=G(x)$, so the solution must be one of the two values above. The smaller value "+N(left)+" does not satisfy $x>"+b+"$, so the solution is "+N(right)+"."),
          P("Which statement about $F$ and $G$ is correct?",1,both,
            "If $x<"+a+"$, both separate arguments are negative but their product is positive. Only $G$ is defined there. Where $x>"+b+"$, both arguments are positive and $F(x)=G(x)$.")
        ]};
    }
  });
})(typeof globalThis!=="undefined"?globalThis:this);
