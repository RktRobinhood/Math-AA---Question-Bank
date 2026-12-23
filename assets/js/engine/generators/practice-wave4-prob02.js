/* Original Practice Wave 4: same mean, different probability of qualifying. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans,fmt}=E;
  const F=(n,d=1)=>"$"+fmt.frac(n,d)+"$";
  const O=(value,text,why)=>({value,text,why});
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const choice=(r,items,id)=>ans.choice(r,items.find(o=>o.value===id),items.filter(o=>o.value!==id),items.length);
  const formula=(n,d,c)=>"$"+(c===1?"z":c===-1?"-z":c+"z")+(n===0?"":(n>0?"+":"-")+fmt.frac(Math.abs(n),d))+"$";
  E.register({
    type:"t4-cw4-qualification-distribution",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],
    syllabus:["4.7"],skills:["SL4.7.expected-value","SL4.7.build-distribution"],
    unknown:"bound-qualifying-probability-from-a-mean",representation:"table",format:"value",
    levels:[5],calculator:false,title:"Same mean, different chance of qualifying",
    build({rng:r}){
      const k=r.int(3,8),p0=r.int(2,7),p1=r.int(2,11),p2=r.int(2,11),b=r.int(2,10);
      const n=p0+p1+p2+b,s=n-p0,m=p1+2*p2+k*b;
      const loN=Math.max(0,m-2*s),loD=n*(k-2),hiN=m-s,hiD=n*(k-1);
      const qn=(num,den)=>(m-s)*den-(k-2)*num*n;
      const lowQ=[qn(hiN,hiD),n*hiD],highQ=[qn(loN,loD),n*loD];
      const witness=(num,den)=>[F(p0,n),F((2*s-m)*den+(k-2)*num*n,n*den),
        F((m-s)*den-(k-1)*num*n,n*den),F(num,den)].join(", ");
      const mode=r.pick(["strict","weak","unique","inconsistent"]);
      const z=F(b,n),qb=F(p2+b,n),p0f=F(p0,n);
      const common=[
        P("Calculate the expectation using B's full table.",2,ans.frac(m,n),
          "Multiply each score by its probability and add: $0+"+fmt.frac(p1,n)+"+"+fmt.frac(2*p2,n)+"+"+fmt.frac(k*b,n)+"="+fmt.frac(m,n)+"$."),
        P("For A, put $z=\\mathrm{P}(X="+k+")$. Which pair gives $\\mathrm{P}(X=1)$ and $\\mathrm{P}(X=2)$ in that order?",3,
          choice(r,[O("exact",formula(2*s-m,n,k-2)+" and "+formula(m-s,n,1-k),"These satisfy both equations."),
            O("swap",formula(m-s,n,1-k)+" and "+formula(2*s-m,n,k-2),"The two probabilities are reversed."),
            O("sign",formula(2*s-m,n,2-k)+" and "+formula(m-s,n,k-1),"Check the signs when eliminating the two unknown probabilities.")],"exact"),
          "The missing probabilities sum to "+F(s,n)+". Their weighted contributions and "+F(k)+" times $z$ sum to "+F(m,n)+". Eliminate one probability."),
        P("Find the least feasible value of $z$.",1,ans.frac(loN,loD),
          "Nonnegative $\\mathrm{P}(X=1)$ and $z$ give the lower bound "+F(loN,loD)+"."),
        P("Find the greatest feasible value of $z$.",1,ans.frac(hiN,hiD),
          "Nonnegative $\\mathrm{P}(X=2)$ gives the upper bound "+F(hiN,hiD)+". The remaining constraints allow it."),
        P("Find the minimum possible qualifying probability for A. On paper, give a compatible table that attains it.",2,ans.frac(...lowQ),
          "Qualifying probability is "+formula(m-s,n,2-k)+", decreasing as $z$ increases.",
          "At the greatest value of $z$, the four probabilities are "+witness(hiN,hiD)+"."),
        P("Find the maximum possible qualifying probability for A. On paper, give a compatible table that attains it.",1,ans.frac(...highQ),
          "At the least value of $z$, the four probabilities are "+witness(loN,loD)+".")
      ];
      const end={
        strict:()=>P("Can A strictly beat B on both qualifying and scoring "+F(k)+"?",2,
          choice(r,[O("never","No. One probability increases only as the other decreases.","B's value of z is the crossover for both."),
            O("always","Yes. Increasing the top-score probability improves both probabilities.","The mean constraint forces the middle probability to fall faster."),
            O("ties","Yes. Matching B on both qualifies as strictly beating B.","A tie is not a strict improvement.")],"never"),
          "Beating B on qualifying needs $z<"+fmt.frac(b,n)+"$, while beating B on the top score needs $z>"+fmt.frac(b,n)+"$."),
        weak:()=>P("If A must be at least as good as B on both measures, what value of $z$ can A use?",2,ans.frac(b,n),
          "The two conditions are now $z\\le "+fmt.frac(b,n)+"$ and $z\\ge "+fmt.frac(b,n)+"$. Only equality works; both teams tie."),
        unique:()=>P("A says its table is uniquely determined by the two reported summaries. Which conclusion is correct?",2,
          choice(r,[O("not-unique","No. The two endpoint tables both work and are different.","A continuous interval of values is feasible."),
            O("unique","Yes. B supplies the only compatible table.","B is a witness, not a uniqueness proof."),
            O("none","No. There are no compatible tables.","The endpoint tables already show feasibility.")],"not-unique"),
          "Both endpoint tables preserve the same expectation and zero-score probability, but their probabilities of qualifying differ."),
        inconsistent:()=>P("Keep A's zero-score probability unchanged. Could A change its reported expectation to "+F(k*s+1,n)+"?",2,
          choice(r,[O("impossible","No. Even moving all the probability for nonzero scores to the top score would not reach it.","The proposed expectation exceeds the largest possible."),
            O("possible","Yes. Increase the probability of the top score enough.","The top-score probability cannot exceed the total for nonzero scores."),
            O("unknown","The answer cannot be determined without knowing every probability.","The highest score gives a sharp upper bound regardless of the other probabilities.")],"impossible"),
          "At most "+F(s,n)+" of the probability is at nonzero scores, each at most "+F(k)+", so the expectation cannot exceed "+F(k*s,n)+".")
      };
      return {params:{n,k,p0,p1,p2,b,m,mode},stem:"Two teams use one scoring station. Score $X$ is "+F(0)+", "+F(1)+", "+F(2)+" or "+F(k)+". At least two points qualifies. Team A only reports $\\mathrm{P}(X=0)="+fmt.frac(p0,n)+"$ and $\\mathrm{E}(X)="+fmt.frac(m,n)+"$. Team B reports the table.",
        table:{head:["Score","B probability"],rows:[[F(0),p0f],[F(1),F(p1,n)],[F(2),F(p2,n)],[F(k),z]]},
        parts:[...common,end[mode]()]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
