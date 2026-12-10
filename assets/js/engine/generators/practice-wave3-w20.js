/* Original Wave 3 Challenge W20 (ledger #319). */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans}=E,T=String.raw;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const choose=(rng,opts,key)=>ans.choice(rng,opts.find(o=>o.value===key),opts.filter(o=>o.value!==key),opts.length);
  const F=(n,d=1)=>ans.frac(n,d).display.replace(/\d{4,}/g,x=>x.replace(/\B(?=(\d{3})+(?!\d))/g,"\\,"));
  const v=(n,d=1)=>F(n,d).slice(1,-1);
  E.register({
    type:"t2-wave3-certify-cubic-zeros",home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],syllabus:["2.12","2.7"],
    skills:["AHL2.12.factor-theorem","AHL2.12.root-property","SL2.7.discriminant","SL2.7.inequality"],
    unknown:"certify-positive-zeros-from-unreliable-readings",representation:"words",format:"value",levels:[5],calculator:false,
    title:"Certify a cubic’s roots from two equal readings",
    build({rng}){
      const [a,b]=rng.pick([[1,4],[1,9],[1,16],[2,8],[4,9],[3,12],[4,16],[2,18]]);
      const S=a+b,M=a*b,g=Math.sqrt(M),lo=(S-2*g)*M,hi=(S+2*g)*M;
      const delta=rng.int(1,Math.min(lo-1,hi-lo-1,10));
      const modes=["guaranteed","touch","straddle","none","both","tolerance","exact"];
      const mode=rng.pick(modes), tested=rng.pick([lo-delta,lo,lo+delta,hi,hi+delta]);
      const input=mode==="guaranteed"?[hi,hi+delta]:mode==="touch"?[lo,lo+delta]:
        mode==="straddle"?[hi-delta,hi+delta]:mode==="none"?[lo+delta,hi-delta]:
        mode==="both"?[lo-delta,hi+delta]:null;
      const reading=rng.pick([hi+delta,hi+2*delta]);
      const count=m=>m===lo||m===hi?2:m<lo||m>hi?3:1;
      const standard=T`The discriminant is $(S+t)^2-4(M+St)=(t-S)^2-4M$. Its zeroes are $t=S\pm 2\sqrt{M}$, so the shared readings at those boundaries are ${F(lo)} and ${F(hi)}. When the discriminant is nonnegative, the sum $S+t$ and product $M+St$ of both nonzero roots are positive, so the roots are positive.`;
      const regions=T`There are two distinct positive roots for $0<m<${v(lo)}$ or $m>${v(hi)}$, one positive double root at either boundary, and no positive roots between the boundaries. The root at $x=0$ is always simple.`;
      const decisions=[O("always","Guaranteed.","The entire interval must lie in the region allowing a positive root."),
        O("sometimes","Possible, but not guaranteed.","Exhibit one reading that gives a positive root and another that does not."),
        O("never","Impossible.","At least one endpoint could meet the condition, so check both endpoints.")];
      const last=input?P(T`A test report states $${v(input[0])}\le m\le ${v(input[1])}$. Is a positive real zero besides $x=0$ guaranteed, possible but not guaranteed, or impossible?`,4,choose(rng,decisions,mode==="none"?"never":mode==="guaranteed"?"always":"sometimes"),regions,
        mode==="none"?"The entire reported interval is strictly between the two boundaries.":mode==="guaranteed"?T`The lower endpoint ${F(hi)} has a double positive root and all larger readings have two distinct positive roots.`:
          T`For instance $m=${v(mode==="straddle"?hi:lo)}$ is allowed and gives a positive double root, whereas $m=${v(mode==="straddle"?input[0]:lo+delta)}$ is allowed and gives no positive root.`):
        mode==="exact"?P(T`A second test returns the exact reading $m=${v(tested)}$. How many distinct real zeros, including $x=0$, can be certified?`,4,ans.int(count(tested)),regions,T`The number of distinct real zeros at this reading is ${F(count(tested))}, counting a double root only once.`):
        P(T`The instrument reports the closed interval $|m-${v(reading)}|\le d$, with $d\ge 0$. What is the greatest possible tolerance $d$ for which every reading still has a positive zero besides $x=0$?`,4,ans.int(reading-hi),regions,T`The lower edge must be at least ${F(hi)}. Equality still permits a positive double root, so $d=\left(${v(reading)}-${v(hi)}\right)=${v(reading-hi)}$.`);
      return {params:{a,b,mode,input,reading,tested},stem:T`A monic cubic $f(x)$ satisfies $f(0)=0$ and gives the same positive reading $m$ at $x=${a}$ and $x=${b}$. Let $S=${a}+${b}$, $M=${a}\times${b}$ and $t=\dfrac{m}{M}$.`,
        parts:[
          P("Which expression gives the quadratic factor after taking out the factor $x$?",4,choose(rng,[
            O("right",T`$x^2-(S+t)x+M+St$`,"The equal-reading condition affects both coefficients."),
            O("sign",T`$x^2-(S-t)x+M+St$`,"Check the sign of the coefficient of the square in the original cubic."),
            O("zero",T`$x^2-Sx+M$`,"This would give zero at both nonzero test points.")],"right"),
            T`The monic polynomial $f(x)-m$ has factors $(x-${a})$ and $(x-${b})$. At $x=0$ its value is $-m$, so the remaining monic linear factor is $(x-t)$. Thus $f(x)=(x-${a})(x-${b})(x-t)+m$. Expand and use $Mt=m$.`),
          P("For which shared readings does the cubic have exactly one distinct real zero?",3,choose(rng,[
            O("between",T`$${v(lo)}<m<${v(hi)}$`,"The quadratic factor must have negative discriminant."),
            O("outside",T`$0<m<${v(lo)}$ or $m>${v(hi)}$`,"Outside the thresholds, the quadratic discriminant is positive."),
            O("ends",T`$m=${v(lo)}$ or $m=${v(hi)}$`,"A positive double root still counts as a distinct real zero.")],"between"),standard,regions),
          P(T`At the boundary reading $m=${v(rng.pick([lo,hi]))}$, what does the graph do at its positive zero?`,2,choose(rng,[
            O("touch","It touches the axis without crossing.","The positive zero is a repeated root of even multiplicity."),
            O("cross","It crosses the axis.","A double root has no sign change across it."),
            O("none","There is no positive zero.","The boundary discriminant equals zero, not a negative number.")],"touch"),regions),
          last]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
