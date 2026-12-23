/* Original Wave 3 Challenge W16 (ledger #319). */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans}=E,T=String.raw;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const choose=(rng,opts,key)=>ans.choice(rng,opts.find(o=>o.value===key),opts.filter(o=>o.value!==key),opts.length);
  const F=(n,d=1)=>ans.frac(n,d).display.replace(/\d{4,}/g,x=>x.replace(/\B(?=(\d{3})+(?!\d))/g,"\\,"));
  const v=(n,d=1)=>F(n,d).slice(1,-1);
  E.register({
    type:"t2-wave3-offset-proof-test",home:"ai-sl",notFor:["aa-sl","aa-hl"],syllabus:["2.5","1.6"],
    skills:["AI-SL2.5.exponential-model","AI-SL1.6.bounds-of-calculation","AI-SL1.6.write-bounds"],
    unknown:"design-pair-to-identify-a-model-under-error",representation:"table",format:"value",levels:[5],calculator:true,
    title:"Choose measurements that distinguish between two models",
    build({rng}){
      const p=rng.pick([3,4,5,6,7]),q=rng.int(1,p-1),scale=3*rng.int(1,3),w=rng.int(2,7);
      const start=scale*p**3,end=scale*q**3,D=start-end;
      const all=[[0,3],[0,2],[0,1],[1,2],[1,3],[2,3]];
      const pairs=rng.shuffle(all.slice(1)).slice(0,4);pairs.push(all[0]);
      const rows=rng.shuffle(pairs).map(([a,b])=>{
        const lin=(b-a)*D/3,exp=scale*(p**(3-a)*q**a-p**(3-b)*q**b);
        return {a,b,lin,exp,gap:Math.abs(lin-exp),cost:rng.int(1,8)};
      });
      const strongest=Math.max(...rows.map(r=>r.gap)),policy=rng.pick(["short","cost"]),noise=rng.pick(["tight","touch","wide"]);
      const e4=noise==="touch"?strongest:noise==="wide"?strongest+rng.int(1,4):rng.int(1,strongest-1);
      const eligible=rows.filter(r=>r.gap>e4), score=r=>policy==="short"?(r.b-r.a)*w:r.cost;
      const best=eligible.length?Math.min(...eligible.map(score)):0;
      const allTol=rows.map(({a,b,lin,exp},i)=>T`Pair $${String.fromCharCode(65+i)}$: the decrease is ${F(lin)} for the linear model and ${F(exp)} for the exponential model.`);
      const reading=rng.pick(["linear","exp","both","neither"]);
      const tested=rows.find(r=>r.gap===(reading==="both"?0:strongest));
      const d2=reading==="both"?2*tested.lin:reading==="neither"?2*Math.max(tested.lin,tested.exp)+e4+2:
        reading==="linear"?2*tested.lin+Math.sign(tested.lin-tested.exp)*e4:2*tested.exp+Math.sign(tested.exp-tested.lin)*e4;
      const fits=(x,y)=>Math.abs(x-2*y)<=e4;
      const observed=fits(d2,tested.lin)?(fits(d2,tested.exp)?"both":"linear"):(fits(d2,tested.exp)?"exp":"neither");
      const bnd=(x)=>T`$\left[${v(2*x-e4,2)},\, ${v(2*x+e4,2)}\right]$`;
      const lin=T`$L(t)=${v(start)}-${v(D,3*w)}t$`;
      const exp=T`$M(t)=${v(start)}\left(${v(q,p)}\right)^{\frac{t}{${w}}}$`;
      const altExp=T`$M(t)=${v(start)}\left(${v(p,q)}\right)^{\frac{t}{${w}}}$`;
      return {params:{start,end,w,e4,policy,noise,rows,d2,tested:rows.indexOf(tested)},stem:T`The intensity of a light source decreases from exactly ${F(start)} units to exactly ${F(end)} units in ${F(3*w)} minutes. The intensity after $t$ minutes is modelled in two ways: by a linear function $L(t)$ and by an exponential function $M(t)$. To decide between the models, the intensity will be measured with a meter at one of the pairs of times in the table. Each measurement is equal to the true intensity plus two errors. The first error is an unknown constant, which is the same for both measurements. The second error may be different for each measurement and is between $-${v(e4,4)}$ and $${v(e4,4)}$ units, inclusive.`,
        table:{head:["Pair","First time (min)","Second time (min)","Cost (tokens)"],rows:rows.map((r,i)=>[String.fromCharCode(65+i),F(r.a*w),F(r.b*w),F(r.cost)])},
        parts:[
          P("Which pair of functions agrees with both exact values?",4,choose(rng,[
            O("both",T`${lin} and ${exp}`,"Check the value of each function at the start and at the end."),
            O("wrong-rate",T`${lin} and ${altExp}`,"The intensity decreases, so the base must be less than one."),
            O("wrong-slope",T`$L(t)=${v(start)}-${v(D,w)}t$ and ${exp}`,"Use the whole time interval to find the gradient.")],"both"),
            T`The gradient is the change in intensity divided by the total time. The exponential factor over $${w}$ minutes is the cube root of the final value divided by the initial value, which gives ${exp}.`),
          P("The measured decrease is the first measurement minus the second measurement. Find the greatest possible difference, in units, between the measured decrease and the true decrease. Give an exact answer.",3,ans.frac(e4,2),
            T`The constant error cancels. The difference is greatest when the other two errors are at opposite ends of their range, so it is twice the bound for one measurement: ${F(e4,2)} units.`),
          P(T`For each pair of times, each model gives an interval of possible values for the measured decrease. The pair is suitable if these two intervals have no value in common. Find the ${policy==="short"?"shortest time, in minutes, between the two measurements":"lowest cost, in tokens,"} for a suitable pair. If no pair is suitable, give the answer $0$.`,4,ans.int(best),
            ...allTol,T`Each interval extends ${F(e4,2)} units on either side of the decrease given by the model. The two decreases must differ by more than ${F(e4)} units, because intervals that touch have a value in common.`,
            best?T`For the suitable pairs, the ${policy==="short"?"shortest time":"lowest cost"} is ${F(best)}.`:"For every pair, the two intervals have a value in common, so no pair is suitable."),
          P(T`Pair $${String.fromCharCode(65+rows.indexOf(tested))}$ is used and the measured decrease is ${F(d2,2)} units. Which models are consistent with this value?`,2,choose(rng,[
            O("linear","The linear model only.","Check both intervals, including the endpoints."),
            O("exp","The exponential model only.","Check both intervals, including the endpoints."),
            O("both","Both models.","Check whether the value is in both intervals."),
            O("neither","Neither model.","Check whether the value is outside both intervals.")],observed),
            T`The linear model allows ${bnd(tested.lin)} and the exponential model allows ${bnd(tested.exp)}. Check whether the measured decrease is in each interval, including the endpoints.`)]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
