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
    title:"Find the number of real zeros of a cubic function",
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
      const standard=T`The discriminant is $(S+t)^2-4(M+St)=(t-S)^2-4M$. It is zero when $t=S\pm 2\sqrt{M}$, which gives $m=${v(lo)}$ and $m=${v(hi)}$. When the discriminant is nonnegative, the sum $S+t$ and product $M+St$ of both nonzero roots are positive, so the roots are positive.`;
      const regions=T`There are two distinct positive roots for $0<m<${v(lo)}$ or $m>${v(hi)}$, one positive double root when $m=${v(lo)}$ or $m=${v(hi)}$, and no positive roots when $${v(lo)}<m<${v(hi)}$. The root at $x=0$ is never repeated.`;
      const decisions=[O("always","Yes, for every possible value of $m$.","Every value in the interval must give a positive zero."),
        O("sometimes","For some possible values of $m$, but not for all.","Look for one value in the interval that gives a positive zero and one that does not."),
        O("never","No, not for any possible value of $m$.","Check whether any value in the interval, including the endpoints, gives a positive zero.")];
      const last=input?P(T`It is given that $${v(input[0])}\le m\le ${v(input[1])}$. Does $f$ have a positive real zero?`,4,choose(rng,decisions,mode==="none"?"never":mode==="guaranteed"?"always":"sometimes"),regions,
        mode==="none"?"The whole interval is strictly between these two values of $m$.":mode==="guaranteed"?T`When $m=${v(hi)}$ there is a positive double root, and all larger values of $m$ give two distinct positive roots.`:
          T`For instance $m=${v(mode==="straddle"?hi:lo)}$ is in the interval and gives a positive double root, but $m=${v(mode==="straddle"?input[0]:lo+delta)}$ is also in the interval and gives no positive root.`):
        mode==="exact"?P(T`It is given that $m=${v(tested)}$. Find the number of distinct real zeros of $f$, including $x=0$.`,4,ans.int(count(tested)),regions,T`For this value of $m$ there are ${F(count(tested))} distinct real zeros. A double root is counted once.`):
        P(T`It is given that $|m-${v(reading)}|\le d$, where $d\ge 0$. Find the greatest value of $d$ for which $f$ has a positive zero for every possible value of $m$.`,4,ans.int(reading-hi),regions,T`The smallest possible value of $m$ must be at least ${F(hi)}. When it is equal to ${F(hi)} there is a positive double root, so $d=\left(${v(reading)}-${v(hi)}\right)=${v(reading-hi)}$.`);
      return {params:{a,b,mode,input,reading,tested},stem:T`The cubic function $f$ has leading coefficient $1$. It is given that $f(0)=0$ and $f(${a})=f(${b})=m$, where $m>0$. Let $S=${a}+${b}$, $M=${a}\times${b}$ and $t=\dfrac{m}{M}$.`,
        parts:[
          P("The function can be written in the form $f(x)=x\\,q(x)$, where $q(x)$ is a quadratic. Which expression is equal to $q(x)$?",4,choose(rng,[
            O("right",T`$x^2-(S+t)x+M+St$`,T`The condition $f(${a})=f(${b})=m$ affects both coefficients.`),
            O("sign",T`$x^2-(S-t)x+M+St$`,"Check the sign of the coefficient of $x^2$ in $f(x)$."),
            O("zero",T`$x^2-Sx+M$`,T`This would give $f(${a})=f(${b})=0$, not $m$.`)],"right"),
            T`The monic polynomial $f(x)-m$ has factors $(x-${a})$ and $(x-${b})$. At $x=0$ its value is $-m$, so the remaining monic linear factor is $(x-t)$. Thus $f(x)=(x-${a})(x-${b})(x-t)+m$. Expand and use $Mt=m$.`),
          P("For which values of $m$ does $f$ have exactly one distinct real zero?",3,choose(rng,[
            O("between",T`$${v(lo)}<m<${v(hi)}$`,"The quadratic factor must have negative discriminant."),
            O("outside",T`$0<m<${v(lo)}$ or $m>${v(hi)}$`,"For these values the discriminant of $q(x)$ is positive."),
            O("ends",T`$m=${v(lo)}$ or $m=${v(hi)}$`,"For these values there is also a positive double root.")],"between"),standard,regions),
          P(T`When $m=${v(rng.pick([lo,hi]))}$, how does the graph of $f$ meet the $x$-axis at its positive zero?`,2,choose(rng,[
            O("touch","It touches the $x$-axis but does not cross it.","The positive zero is a double root."),
            O("cross","It crosses the $x$-axis.","The function does not change sign at a double root."),
            O("none","There is no positive zero.","The discriminant is zero here, not negative.")],"touch"),regions),
          last]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
