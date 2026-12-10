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
    title:"Calibrate a density to meet two competing targets",
    build({rng}){
      const mode=rng.pick(["interval","single","empty","max-probability","max-variance","strict"]);
      const [p,q]=rng.pick([[1,2],[1,3],[2,3]]);
      const L=rng.pick([1,2,3,4,5,6,7,8,10,12,15]),span=rng.pick([1,2,3,4,5]);
      const U=mode==="empty"?L-span:mode==="single"||mode==="strict"?L:L+span;
      const a=variance(L),b=probability(U,p,q);
      const Lo=Fmt(L,5),Hi=Fmt(U,5),w=Fmt(p,q);
      const ranges=[O("interval",interval(Math.min(L,U),Math.max(L,U)),"Both bounds must hold in their original directions; they cannot be swapped."),
        O("lower",T`$k\ge ${Lo}$`,"A high variance alone does not ensure the central probability."),
        O("upper",T`$-1\le k\le ${Hi}$`,"The central probability alone does not ensure enough variance."),
        O("none","No allowed value of the parameter.","The two valid sets may meet at an endpoint.")];
      const best=T`Because $k\ge -1$, the common denominator is positive. Multiplying out the variance requirement gives $k\ge ${Lo}$. The central probability requirement gives $k\le ${Hi}$.`;
      const separate=T`The variance increases with $k$ because the quotient can be written as $\dfrac{3}{5}-\dfrac{4}{5(k+3)}$. The probability decreases with $k$ because $0<a<1$, so $\dfrac{3a+ka^3}{3+k}=a^3+\dfrac{3(a-a^3)}{3+k}$.`;
      let end=P("If a single value of the parameter is to be chosen as small as possible while meeting both requirements, which conclusion is correct?",2,choose(rng,[
        O("lo",T`$k=${Lo}$ is possible and is the smallest such value.`,"Check both bounds; the lower end need not be feasible."),
        O("hi",T`$k=${Fmt(L+span+1,5)}$ is possible and is the smallest such value.`,"The variance bound determines the smallest possible parameter if the other requirement allows it."),
        O("none","No such value is possible.","The common set is empty only when the lower bound is above the upper bound.")],L<=U?"lo":"none"),best);
      if(mode==="interval")end=P("Selecting the upper feasible endpoint instead of the lower one increases variance. By how much does the central probability fall? Give an exact value.",2,ans.frac(...subtract(probability(L,p,q),probability(U,p,q))),separate,T`The probabilities at the lower and upper endpoints are ${fmtPair(probability(L,p,q))} and ${fmtPair(probability(U,p,q))}, respectively. Subtract the second from the first.`);
      if(mode==="empty")end=P("The variance target is fixed. Find the smallest reduction in the central probability target that makes the calibration feasible. Give an exact value.",2,ans.frac(...subtract(b,probability(L,p,q))),separate,T`The greatest attainable central probability is ${fmtPair(probability(L,p,q))}, achieved at $k=${Lo}$. Subtract that from the original probability target.`);
      if(mode==="max-probability")end=P("Keeping the variance target, find the greatest achievable central probability. Give an exact value.",2,ans.frac(...probability(L,p,q)),separate,T`Because larger parameter values reduce the central probability, use the lowest one allowed by variance: $k=${Lo}$.`);
      if(mode==="max-variance")end=P("Keeping the central probability target, find the greatest achievable variance. Give an exact value.",2,ans.frac(...variance(U)),separate,T`The variance is largest at the highest parameter allowed by the probability condition: $k=${Hi}$.`);
      if(mode==="strict")end=P("The calibration officer replaces “at least” by “greater than” for the central probability requirement only. What happens?",2,choose(rng,[
        O("none","There are no feasible calibration settings.","The two bounds meet only at one point before the change."),
        O("same","The same unique setting remains feasible.","It reaches the central target exactly."),
        O("more","There is now an interval of feasible settings.","Making a constraint stricter cannot create new solutions.")],"none"),best,T`The stricter probability requirement changes the upper bound to $k<${Hi}$, but the variance still needs $k\ge ${Lo}$.`);
      return {params:{mode,p,q,L,U},stem:T`A calibration simulator generates an offset $X$ with density $f(x)=c(1+kx^2)$ on $-1\le x\le 1$, and zero elsewhere. The parameter satisfies $k\ge -1$. The target variance is at least ${fmtPair(a)}, and the target probability of an offset within $${w}$ of zero is at least ${fmtPair(b)}.`,
        parts:[
          P("Which expression gives the normalising constant?",2,choose(rng,[
            O("c",T`$\dfrac{3}{2(3+k)}$`,"Integrate the density across both halves of the support."),
            O("half",T`$\dfrac{3}{3+k}$`,"This would normalise only the positive half."),
            O("wrong",T`$\dfrac{1}{2(1+k)}$`,"The integral of the squared term has a factor of one third.")],"c"),T`The complete integral is $2c\left(1+\dfrac{k}{3}\right)=1$.`),
          P("Which statement is true for every allowed value of the parameter?",2,choose(rng,[
            O("both","The mean and median are both zero.","Symmetry controls both location measures."),
            O("mean","The mean is zero, but the median is positive.","Equal integrated areas on either side give a median of zero."),
            O("median","The median is zero, but the mean is positive.","The positive and negative contributions to the mean cancel."),
            O("neither","Neither the mean nor the median is fixed.","Changing the shape can leave the centre fixed.")],"both"),T`The density is even, so the contributions to $\mathrm{E}(X)$ cancel. Its probability is divided equally above and below zero.`),
          P(T`For a central band with half-width $a$, where $0<a<1$, which pair gives the variance and $\mathrm{P}(\lvert X\rvert\le a)$, respectively?`,4,choose(rng,[
            O("right",T`$\dfrac{5+3k}{5(3+k)}$ and $\dfrac{3a+ka^3}{3+k}$`,"Integrate the squared offset for the variance and integrate density over the band."),
            O("a",T`$\dfrac{5+3k}{5(3+k)}$ and $\dfrac{3a+ka^2}{3+k}$`,"The density term in the band integral contributes a cubed width."),
            O("b",T`$\dfrac{5+k}{5(3+k)}$ and $\dfrac{3a+ka^3}{3+k}$`,"When you integrate the fourth power, preserve the normalising factor."),
            O("c",T`$\dfrac{5+3k}{10(3+k)}$ and $\dfrac{3a+ka^3}{2(3+k)}$`,"These integrations each use both halves of a symmetric interval.")],"right"),T`The variance is the second moment since the mean vanishes: $2c\left(\dfrac{1}{3}+\dfrac{k}{5}\right)$. The central mass is $2c\left(a+\dfrac{ka^3}{3}\right)$. Substitute the normalising constant.`),
          P("Which values of the parameter satisfy both original requirements?",3,choose(rng,ranges,L<=U?"interval":"none"),best,L<=U?"The intersection includes its endpoints.":"The upper bound is below the lower bound."),
          end]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
