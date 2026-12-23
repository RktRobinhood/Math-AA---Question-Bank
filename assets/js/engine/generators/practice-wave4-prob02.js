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
        P("Calculate $\\mathrm{E}(X)$ for Team B.",2,ans.frac(m,n),
          "Multiply each score by its probability and add: $0+"+fmt.frac(p1,n)+"+"+fmt.frac(2*p2,n)+"+"+fmt.frac(k*b,n)+"="+fmt.frac(m,n)+"$."),
        P("For Team A, let $z=\\mathrm{P}(X="+k+")$. Which expressions give $\\mathrm{P}(X=1)$ and $\\mathrm{P}(X=2)$, in that order?",3,
          choice(r,[O("exact",formula(2*s-m,n,k-2)+" and "+formula(m-s,n,1-k),"These satisfy both equations."),
            O("swap",formula(m-s,n,1-k)+" and "+formula(2*s-m,n,k-2),"The two probabilities are reversed."),
            O("sign",formula(2*s-m,n,2-k)+" and "+formula(m-s,n,k-1),"Check the signs when eliminating the two unknown probabilities.")],"exact"),
          "The missing probabilities sum to "+F(s,n)+". Also, $\\mathrm{P}(X=1)+2\\,\\mathrm{P}(X=2)+"+k+"z="+fmt.frac(m,n)+"$. Solve these two equations for $\\mathrm{P}(X=1)$ and $\\mathrm{P}(X=2)$ in terms of $z$."),
        P("Find the least possible value of $z$.",1,ans.frac(loN,loD),
          "Both $\\mathrm{P}(X=1)$ and $z$ must be at least $0$. This gives the least value "+F(loN,loD)+"."),
        P("Find the greatest possible value of $z$.",1,ans.frac(hiN,hiD),
          "$\\mathrm{P}(X=2)$ must be at least $0$. This gives the greatest value "+F(hiN,hiD)+", and the other probabilities are then also at least $0$."),
        P("Find the minimum possible probability that Team A qualifies. In your working, give a probability distribution for which this occurs.",2,ans.frac(...lowQ),
          "The probability of qualifying is "+formula(m-s,n,2-k)+", which decreases as $z$ increases.",
          "At the greatest value of $z$, the four probabilities are "+witness(hiN,hiD)+"."),
        P("Find the maximum possible probability that Team A qualifies. In your working, give a probability distribution for which this occurs.",1,ans.frac(...highQ),
          "At the least value of $z$, the four probabilities are "+witness(loN,loD)+".")
      ];
      const end={
        strict:()=>P("Can Team A have both a greater probability of qualifying than Team B and a greater probability of scoring "+F(k)+" than Team B?",2,
          choice(r,[O("never","No. One probability increases only as the other decreases.","Compare each probability at the value of $z$ for Team B."),
            O("always","Yes. Increasing the probability of scoring "+F(k)+" increases both probabilities.","The mean constraint forces the middle probability to fall faster."),
            O("ties","Yes. The two probabilities can both be equal to those of Team B.","Equal probabilities are not greater.")],"never"),
          "A greater probability of qualifying needs $z<"+fmt.frac(b,n)+"$, but a greater probability of scoring "+F(k)+" needs $z>"+fmt.frac(b,n)+"$."),
        weak:()=>P("The probability of qualifying and the probability of scoring "+F(k)+" are both at least as great for Team A as for Team B. Find the value of $z$.",2,ans.frac(b,n),
          "The two conditions are now $z\\le "+fmt.frac(b,n)+"$ and $z\\ge "+fmt.frac(b,n)+"$. So $z="+fmt.frac(b,n)+"$, and the two teams have equal probabilities."),
        unique:()=>P("Do the given values of $\\mathrm{P}(X=0)$ and $\\mathrm{E}(X)$ determine a unique probability distribution for Team A?",2,
          choice(r,[O("not-unique","No. The least and greatest values of $z$ give two different distributions.","Every value of $z$ between them is also possible."),
            O("unique","Yes. The only possible distribution is that of Team B.","The distribution of Team B is one possibility, but there may be others."),
            O("none","No. There is no distribution with these values.","The least and greatest values of $z$ both give a distribution.")],"not-unique"),
          "The distributions for the least and greatest values of $z$ have the same $\\mathrm{P}(X=0)$ and $\\mathrm{E}(X)$, but different probabilities of qualifying."),
        inconsistent:()=>P("With the same value of $\\mathrm{P}(X=0)$, could $\\mathrm{E}(X)$ for Team A be "+F(k*s+1,n)+"?",2,
          choice(r,[O("impossible","No. The expected score would be smaller even if every nonzero score were "+F(k)+".","This value is greater than the largest possible expected score."),
            O("possible","Yes. This is possible if the probability of scoring "+F(k)+" is large enough.","This probability cannot exceed the total probability of the nonzero scores."),
            O("unknown","The answer cannot be determined without knowing every probability.","The highest score gives a sharp upper bound regardless of the other probabilities.")],"impossible"),
          "At most "+F(s,n)+" of the probability is at nonzero scores, each at most "+F(k)+", so the expectation cannot exceed "+F(k*s,n)+".")
      };
      return {params:{n,k,p0,p1,p2,b,m,mode},stem:"In a game, the score $X$ of a team is "+F(0)+", "+F(1)+", "+F(2)+" or "+F(k)+". A team qualifies if it scores at least "+F(2)+". For Team A, it is known only that $\\mathrm{P}(X=0)="+fmt.frac(p0,n)+"$ and $\\mathrm{E}(X)="+fmt.frac(m,n)+"$. The table shows the probability distribution of $X$ for Team B.",
        table:{head:["Score","Probability for Team B"],rows:[[F(0),p0f],[F(1),F(p1,n)],[F(2),F(p2,n)],[F(k),z]]},
        parts:[...common,end[mode]()]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
