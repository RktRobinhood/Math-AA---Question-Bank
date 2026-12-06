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
    title:"Choose an Euler step count for a decaying signal",
    build({rng}){
      pool??=collect();const mode=rng.pick(Object.keys(pool)),{k,d,tol}=rng.pick(pool[mode]),ns=candidates(d),Tend=rng.pick([2,4,5,8,10]);
      const rate=Number((k/Tend).toFixed(5)), coeff=rate===1?"":String(rate);
      const A=rng.pick([40,65,90,120,150,180,210]), exact=A*Math.exp(-k),rows=ns.map(n=>calc(k,n));
      const q=rows[3], strict=mode==="tighten",activeTol=strict?tol/2:tol,best=rows.find(r=>pass(r,activeTol));
      const chooseN=(n)=>choose(rng,[...ns.map(x=>O(String(x),N(x)+" steps","Choose the first count meeting both requirements.")),O("none","No allowed step count qualifies.","Compare all the permitted positive trajectories with the tolerance.")], n?String(n):"none");
      const factor=T`For a step length $h=\dfrac{${Tend}}{n}$, Euler's rule is $y_{i+1}=y_i+h\left(-${coeff}y_i\right)=\left(1-\dfrac{${k}}{n}\right)y_i$. Hence $y_n=${A}\left(1-\dfrac{${k}}{n}\right)^n$.`;
      const physical=T`Since $y_0>0$, all Euler values stay positive exactly when $1-\dfrac{${k}}{n}>0$, or $n>${k}$. An even step count can return a positive endpoint after intermediate negative values.`;
      const calcLine=T`The relative error in per cent is $100\dfrac{\left|y_n-y(${Tend})\right|}{y(${Tend})}$. Testing the permitted positive runs gives: `+rows.filter(r=>r.a>0).map(r=>N(r.n)+" steps: "+S(r.error)+" per cent").join("; ")+".";
      let last=P(strict?T`The acceptance tolerance is halved to $${activeTol}\%$. Under the stricter tolerance, which permitted choice uses the fewest steps?`:"Which permitted choice uses the fewest steps and meets both requirements?",4,chooseN(best?.n),physical,calcLine,best?T`The first acceptable count is $${best.n}$.`:"Even the smallest error among the allowed positive runs exceeds the tolerance.");
      if(mode==="audit"){
        const bad=rows[0];
        last=P(T`A colleague recommends the $${bad.n}$-step run because its endpoint is positive and its percentage error meets tolerance. Which response is mathematically correct?`,4,choose(rng,[
          O("reject","Reject it: the first intermediate value was negative.","Check the first Euler step."),
          O("accept","Accept it: a positive endpoint guarantees positive intermediate values.","A negative multiplier can change the sign twice."),
          O("exact","Reject it: Euler must give the exact endpoint, even within the stated tolerance.","The tolerance allows approximation, not an unphysical trajectory.")],"reject"),T`Its percentage error is ${S(bad.error)} per cent. Its first value is ${S(A*bad.a)}, so the numerical endpoint does not make the run acceptable.`,physical);
      }else if(mode==="reverse"){
        last=P("Ignore the permitted list and the error tolerance. What is the smallest positive whole-number step count for which all Euler values stay positive?",4,ans.int(Math.floor(k)+1),physical,T`The smallest integer strictly above $${k}$ is $${Math.floor(k)+1}$. A zero multiplier is not allowed.`);
      }
      return {params:{mode,k,d,tol,Tend,A},stem:T`A sensor's positive excess signal $y$ decays according to $\dfrac{\mathrm{d}y}{\mathrm{d}t}=-${coeff}y$, with $y(0)=${A}$. The monitoring window is from $0$ to $${Tend}$ seconds. A simulator can use ${ns.map(N).join(", ")} equal Euler steps. A run is accepted only if every computed value is positive and the final percentage error relative to the exact value is at most $${tol}\%$.`,
        parts:[
          P(T`Use separation of variables to find the exact model and give the signal at $t=${Tend}$ to three significant figures.`,3,ans.sf(exact,3),T`Integrating $\dfrac{1}{y}\,\mathrm{d}y=-${coeff}\,\mathrm{d}t$ gives $\ln y=-${coeff}t+C$. The positive initial signal gives $y(t)=${A}\mathrm{e}^{-${coeff}t}$, so the endpoint is ${S(exact)}.`),
          P(T`For a run of $${q.n}$ steps, use the repeated Euler multiplier to find the endpoint to three significant figures.`,3,ans.sf(A*q.y,3),factor),
          P(T`Find the percentage error for that $${q.n}$-step run to three significant figures. Enter the percentage as a number.`,2,ans.sf(q.error,3),T`Use $100\dfrac{\left|y_n-y(${Tend})\right|}{y(${Tend})}$ with unrounded values to obtain ${S(q.error)} per cent.`),
          last]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
