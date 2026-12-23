/* Original Wave 3 Challenge W04. Research ledger #319. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans,fmt}=E,T=String.raw;
  const N=n=>"$"+fmt.num(n)+"$", S=n=>"$"+fmt.sf(n,3)+"$";
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const choose=(rng,opts,key)=>ans.choice(rng,opts.find(o=>o.value===key),opts.filter(o=>o.value!==key),opts.length);
  const candidates=d=>[2,4,8,24+4*d,64+8*d,128+16*d,240+16*d];
  const calc=(k,n)=>{const a=1-k/n,y=a**n;return {n,a,y,error:100*Math.abs(y-Math.exp(-k))/Math.exp(-k)};};
  const pass=(r,p)=>r.a>0&&r.error<=p;
  let pool;
  function collect(){
    const bins={first:[],last:[],none:[],tighten:[],reverse:[],audit:[]};
    for(let i=230;i<=730;i++)for(let d=0;d<6;d++){
      if(i>300&&i%10!==0)continue;
      const k=i/100, ns=candidates(d), rows=ns.map(n=>calc(k,n));
      for(const tol of [4,6,8,10,12,15,20,25,30,40]){
        if(rows.some(r=>Math.abs(r.error-tol)<.08))continue;
        const good=rows.filter(r=>pass(r,tol)), lower=rows.find(r=>pass(r,tol/2)), prop={k,d,tol};
        if(!good.length)bins.none.push(prop);
        else if(good[0].n===ns.at(-1))bins.last.push(prop);
        else bins.first.push(prop);
        if(good.length>0&&lower&&lower.n!==good[0].n&&!rows.some(r=>Math.abs(r.error-tol/2)<.08))bins.tighten.push(prop);
        if(good.length>0&&rows[0].a<0&&rows[0].error<tol-.08)bins.audit.push(prop);
        if(d<=3&&tol===10)bins.reverse.push(prop);
      }
    }
    return bins;
  }
  E.register({
    type:"t5-wave3-choose-euler-steps",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],syllabus:["5.16","5.14"],
    skills:["AI-AHL5.16.single-equation","AI-AHL5.16.accuracy","AI-AHL5.16.compare-values","AI-AHL5.14.separate-variables","AI-AHL5.14.particular-solution"],
    unknown:"choose-physical-step-count",representation:"words",format:"value",levels:[5],calculator:true,
    title:"Choose the number of Euler steps for a decaying signal",
    build({rng}){
      pool??=collect();const mode=rng.pick(Object.keys(pool)),{k,d,tol}=rng.pick(pool[mode]),ns=candidates(d),Tend=rng.pick([2,4,5,8,10]);
      const rate=Number((k/Tend).toFixed(5)), coeff=rate===1?"":String(rate);
      const A=rng.pick([40,65,90,120,150,180,210]), exact=A*Math.exp(-k),rows=ns.map(n=>calc(k,n));
      const q=rows[3], strict=mode==="tighten",activeTol=strict?tol/2:tol,best=rows.find(r=>pass(r,activeTol));
      const chooseN=(n)=>choose(rng,[...ns.map(x=>O(String(x),N(x)+" steps","Choose the smallest number of steps that meets both conditions.")),O("none","None of these numbers of steps meets both conditions.","Find the percentage error for every run whose values are all positive.")], n?String(n):"none");
      const factor=T`For a step length $h=\dfrac{${Tend}}{n}$, Euler's rule is $y_{i+1}=y_i+h\left(-${coeff}y_i\right)=\left(1-\dfrac{${k}}{n}\right)y_i$. Hence $y_n=${A}\left(1-\dfrac{${k}}{n}\right)^n$.`;
      const physical=T`Since $y_0>0$, all Euler values stay positive exactly when $1-\dfrac{${k}}{n}>0$, or $n>${k}$. With an even number of steps, the final value can be positive even when some earlier values are negative.`;
      const calcLine=T`The relative error in per cent is $100\dfrac{\left|y_n-y(${Tend})\right|}{y(${Tend})}$. For the runs whose values are all positive: `+rows.filter(r=>r.a>0).map(r=>N(r.n)+" steps: "+S(r.error)+" per cent").join("; ")+".";
      let last=P(strict?T`The greatest percentage error allowed is now changed to $${activeTol}\%$. Which is the smallest of the given numbers of steps that meets both conditions?`:"Which is the smallest of the given numbers of steps that meets both conditions?",4,chooseN(best?.n),physical,calcLine,best?T`The smallest number of steps that meets both conditions is $${best.n}$.`:"Even the smallest of these errors is greater than the percentage allowed.");
      if(mode==="audit"){
        const bad=rows[0];
        last=P(T`A colleague recommends the run with $${bad.n}$ steps because its final value is positive and its percentage error is small enough. Which response is correct?`,4,choose(rng,[
          O("reject","Reject it, because the first computed value is negative.","Check the first Euler step."),
          O("accept","Accept it, because a positive final value means that all the computed values are positive.","A negative multiplier can change the sign twice."),
          O("exact","Reject it, because Euler's method must give the exact final value.","The percentage condition allows an approximate final value.")],"reject"),T`Its percentage error is ${S(bad.error)} per cent. Its first computed value is ${S(A*bad.a)}, which is negative, so the run is not accepted.`,physical);
      }else if(mode==="reverse"){
        last=P("The number of steps can now be any positive integer, and the percentage error is not considered. Find the smallest number of steps for which every computed value is positive.",4,ans.int(Math.floor(k)+1),physical,T`The smallest integer greater than $${k}$ is $${Math.floor(k)+1}$. A zero multiplier is not allowed.`);
      }
      return {params:{mode,k,d,tol,Tend,A},stem:T`The signal $y$ from a sensor after $t$ seconds satisfies $\dfrac{\mathrm{d}y}{\mathrm{d}t}=-${coeff}y$, with $y(0)=${A}$. Euler's method is used to estimate $y(${Tend})$ with $n$ equal steps, where $n$ can be ${ns.slice(0,-1).map(N).join(", ")} or ${N(ns.at(-1))}. A run of the method is accepted if it meets two conditions: every computed value of $y$ is positive, and the percentage error in the final value is at most $${tol}\%$.`,
        parts:[
          P(T`Solve the differential equation by separating the variables, and hence find $y(${Tend})$. Give your answer to three significant figures.`,3,ans.sf(exact,3),T`Integrating $\dfrac{1}{y}\,\mathrm{d}y=-${coeff}\,\mathrm{d}t$ gives $\ln y=-${coeff}t+C$. The positive initial signal gives $y(t)=${A}\mathrm{e}^{-${coeff}t}$, so $y(${Tend})$ is ${S(exact)}.`),
          P(T`Use Euler's method with $${q.n}$ steps to estimate $y(${Tend})$. Give your answer to three significant figures.`,3,ans.sf(A*q.y,3),factor),
          P(T`Find the percentage error in this estimate. Give your answer to three significant figures.`,2,ans.sf(q.error,3),T`Use $100\dfrac{\left|y_n-y(${Tend})\right|}{y(${Tend})}$ with unrounded values to obtain ${S(q.error)} per cent.`),
          last]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
