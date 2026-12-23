/* Original Wave 3 Challenge W10. Research ledger #319. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans,fmt}=E,T=String.raw;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const choose=(rng,opts,key)=>ans.choice(rng,opts.find(o=>o.value===key),opts.filter(o=>o.value!==key),opts.length);
  const F=(n,d)=>ans.frac(n,d).display;
  const asPair=(n,d)=>[n,d];
  const variance=j=>asPair(25+3*j,5*(15+j)); // k=j/5
  const probability=(j,p,q)=>asPair(15*p*q*q+j*p*p*p,(15+j)*q*q*q);
  const fmtPair=a=>F(...a);
  const subtract=([a,b],[c,d])=>[a*d-c*b,b*d];
  const interval=(l,u)=>l===u?T`$k=${Fmt(l,5)}$`:T`$${Fmt(l,5)}\le k\le ${Fmt(u,5)}$`;
  function Fmt(n,d){return F(n,d).slice(1,-1);}
  E.register({
    type:"t4-wave3-density-two-targets",home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],syllabus:["4.14"],
    skills:["AHL4.14.pdf-normalise","AHL4.14.pdf-probability","AHL4.14.continuous-mean","AHL4.14.continuous-variance","AHL4.14.median-mode"],
    unknown:"fit-variance-and-central-probability",representation:"words",format:"value",levels:[5],calculator:false,
    title:"Find a density that satisfies two conditions",
    build({rng}){
      const mode=rng.pick(["interval","single","empty","max-probability","max-variance","strict"]);
      const [p,q]=rng.pick([[1,2],[1,3],[2,3]]);
      const L=rng.pick([1,2,3,4,5,6,7,8,10,12,15]),span=rng.pick([1,2,3,4,5]);
      const U=mode==="empty"?L-span:mode==="single"||mode==="strict"?L:L+span;
      const a=variance(L),b=probability(U,p,q);
      const Lo=Fmt(L,5),Hi=Fmt(U,5),w=Fmt(p,q);
      const ranges=[O("interval",interval(Math.min(L,U),Math.max(L,U)),"Both bounds must hold in their original directions; they cannot be swapped."),
        O("lower",T`$k\ge ${Lo}$`,"This uses only the condition on the variance."),
        O("upper",T`$-1\le k\le ${Hi}$`,"This uses only the condition on the probability."),
        O("none","There are no such values of $k$.","The two sets of values may meet at an endpoint.")];
      const best=T`Because $k\ge -1$, $3+k$ is positive. Multiplying both sides by the denominator, the condition on the variance gives $k\ge ${Lo}$. The condition on the probability gives $k\le ${Hi}$.`;
      const separate=T`The variance increases with $k$ because the quotient can be written as $\dfrac{3}{5}-\dfrac{4}{5(k+3)}$. The probability decreases with $k$ because $0<a<1$, so $\dfrac{3a+ka^3}{3+k}=a^3+\dfrac{3(a-a^3)}{3+k}$.`;
      let end=P("The smallest value of $k$ that satisfies both conditions is needed. Which statement is correct?",2,choose(rng,[
        O("lo",T`$k=${Lo}$ is the smallest such value.`,"Check that this value also satisfies the other condition."),
        O("hi",T`$k=${Fmt(L+span+1,5)}$ is the smallest such value.`,"The condition on the variance gives the smallest possible value of $k$, if the other condition allows it."),
        O("none","There is no such value.","There is no common value only when the lower bound is above the upper bound.")],L<=U?"lo":"none"),best);
      if(mode==="interval")end=P(T`The value of $k$ is changed from the smallest to the greatest of the values in part (d). Find the decrease in $\mathrm{P}\left(\lvert X\rvert\le ${w}\right)$. Give an exact value.`,2,ans.frac(...subtract(probability(L,p,q),probability(U,p,q))),separate,T`The probabilities at the lower and upper endpoints are ${fmtPair(probability(L,p,q))} and ${fmtPair(probability(U,p,q))}, respectively. Subtract the second from the first.`);
      if(mode==="empty")end=P("The condition on the variance is not changed. The required value of the probability is reduced so that both conditions can be satisfied. Find the smallest reduction that is needed. Give an exact value.",2,ans.frac(...subtract(b,probability(L,p,q))),separate,T`The greatest possible value of the probability is ${fmtPair(probability(L,p,q))}, achieved at $k=${Lo}$. Subtract this from the original required probability.`);
      if(mode==="max-probability")end=P(T`Now only the condition on the variance is required. Find the greatest possible value of $\mathrm{P}\left(\lvert X\rvert\le ${w}\right)$. Give an exact value.`,2,ans.frac(...probability(L,p,q)),separate,T`The probability decreases as $k$ increases, so use the smallest value of $k$ allowed by the variance: $k=${Lo}$.`);
      if(mode==="max-variance")end=P("Now only the condition on the probability is required. Find the greatest possible value of $\\mathrm{Var}(X)$. Give an exact value.",2,ans.frac(...variance(U)),separate,T`The variance increases as $k$ increases, so use the greatest value of $k$ allowed by the condition on the probability: $k=${Hi}$.`);
      if(mode==="strict")end=P("In the condition on the probability only, “at least” is replaced by “greater than”. Which statement is now correct?",2,choose(rng,[
        O("none","No value of $k$ satisfies both conditions.","The two bounds meet only at one point before the change."),
        O("same","The same single value of $k$ still satisfies both conditions.","At this value, the probability is equal to the required value, not greater than it."),
        O("more","There is now an interval of values of $k$ that satisfy both conditions.","Making a condition stricter cannot create new solutions.")],"none"),best,T`The new condition on the probability gives $k<${Hi}$, but the condition on the variance still gives $k\ge ${Lo}$.`);
      return {params:{mode,p,q,L,U},stem:T`The continuous random variable $X$ is the error in a measurement. Its probability density function is $f(x)=c(1+kx^2)$ for $-1\le x\le 1$ and $f(x)=0$ otherwise, where $c$ and $k$ are constants and $k\ge -1$. Two conditions are required: $\mathrm{Var}(X)$ must be at least ${fmtPair(a)}, and $\mathrm{P}\left(\lvert X\rvert\le ${w}\right)$ must be at least ${fmtPair(b)}.`,
        parts:[
          P("Which expression is equal to $c$?",2,choose(rng,[
            O("c",T`$\dfrac{3}{2(3+k)}$`,"Integrate the density from $-1$ to $1$."),
            O("half",T`$\dfrac{3}{3+k}$`,"This makes the integral from $0$ to $1$ equal to one."),
            O("wrong",T`$\dfrac{1}{2(1+k)}$`,"The integral of the squared term has a factor of one third.")],"c"),T`The complete integral is $2c\left(1+\dfrac{k}{3}\right)=1$.`),
          P("Which statement is true for every value of $k\\ge-1$?",2,choose(rng,[
            O("both","The mean and median are both zero.","The graph of $f$ is symmetric about $x=0$."),
            O("mean","The mean is zero, but the median is positive.","Equal integrated areas on either side give a median of zero."),
            O("median","The median is zero, but the mean is positive.","The positive and negative contributions to the mean cancel."),
            O("neither","Both the mean and the median depend on $k$.","Changing $k$ changes the shape of the graph, but it is still symmetric about $x=0$.")],"both"),T`The density is even, so the contributions to $\mathrm{E}(X)$ cancel. Its probability is divided equally above and below zero.`),
          P(T`Let $0<a<1$. Which pair gives $\mathrm{Var}(X)$ and $\mathrm{P}(\lvert X\rvert\le a)$, respectively?`,4,choose(rng,[
            O("right",T`$\dfrac{5+3k}{5(3+k)}$ and $\dfrac{3a+ka^3}{3+k}$`,"Integrate $x^2\\,f(x)$ for the variance and $f(x)$ from $-a$ to $a$ for the probability."),
            O("a",T`$\dfrac{5+3k}{5(3+k)}$ and $\dfrac{3a+ka^2}{3+k}$`,"The integral of $kx^2$ gives a term in $a^3$."),
            O("b",T`$\dfrac{5+k}{5(3+k)}$ and $\dfrac{3a+ka^3}{3+k}$`,"Check the integral of $kx^4$. The factor $3$ from $c$ must be kept."),
            O("c",T`$\dfrac{5+3k}{10(3+k)}$ and $\dfrac{3a+ka^3}{2(3+k)}$`,"These integrations each use both halves of a symmetric interval.")],"right"),T`The mean is zero, so the variance is $\mathrm{E}(X^2)$: $2c\left(\dfrac{1}{3}+\dfrac{k}{5}\right)$. The probability is $2c\left(a+\dfrac{ka^3}{3}\right)$. Substitute the expression for $c$.`),
          P("For which values of $k$ are both conditions satisfied?",3,choose(rng,ranges,L<=U?"interval":"none"),best,L<=U?"The intersection includes its endpoints.":"The upper bound is below the lower bound."),
          end]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
