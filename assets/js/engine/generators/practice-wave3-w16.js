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
    title:"Choose readings that can distinguish two models",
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
      const allTol=rows.map(({a,b,lin,exp},i)=>T`Pair $${String.fromCharCode(65+i)}$: linear drop ${F(lin)}, exponential drop ${F(exp)}.`);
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
      return {params:{start,end,w,e4,policy,noise,rows,d2,tested:rows.indexOf(tested)},stem:T`A light source starts at ${F(start)} intensity units and ends at ${F(end)} units after ${F(3*w)} minutes. These two reference values are exact. Model its intensity between those times in two ways, one linear and one exponential. In a repeat test a portable meter adds the same unknown offset to both measurements, plus separate errors each between $-${v(e4,4)}$ and $${v(e4,4)}$ units inclusive. Assume there is no other measurement error.`,
        table:{head:["Pair","First time (min)","Second time (min)","Cost (tokens)"],rows:rows.map((r,i)=>[String.fromCharCode(65+i),F(r.a*w),F(r.b*w),F(r.cost)])},
        parts:[
          P("Which pair of models agrees with both exact reference readings?",4,choose(rng,[
            O("both",T`${lin} and ${exp}`,"The linear change over the test and the total exponential factor must both match."),
            O("wrong-rate",T`${lin} and ${altExp}`,"The observed intensity decreases."),
            O("wrong-slope",T`$L(t)=${v(start)}-${v(D,w)}t$ and ${exp}`,"Use the entire interval to compute the slope.")],"both"),
            T`The slope is the net change divided by the full elapsed time. The exponential factor over $${w}$ minutes is the cube root of the end-to-start ratio, giving ${exp}.`),
          P("Subtract the later measurement from the earlier one. By at most how many units can this measured drop differ from the true drop? Give an exact value.",3,ans.frac(e4,2),
            T`The common offset cancels. Subtracting two separate errors can put them at opposing extremes. The largest possible absolute difference is twice the single-reading bound: ${F(e4,2)} units.`),
          P(T`For each pair the experiment guarantees a distinction only if its two possible drop intervals have no common value. Find the ${policy==="short"?"shortest elapsed time in minutes":"lowest cost in tokens"} among pairs that guarantee a distinction. Enter $0$ if none guarantee a distinction.`,4,ans.int(best),
            ...allTol,T`Each drop interval extends ${F(e4,2)} units on either side of its predicted drop. The centres must differ by strictly more than ${F(e4)} units; touching is not enough.`,
            best?T`Among the qualifying pairs the ${policy==="short"?"shortest elapsed time":"lowest cost"} is ${F(best)}.`:"No listed pair has disjoint intervals."),
          P(T`The meter reports a drop of ${F(d2,2)} units for pair $${String.fromCharCode(65+rows.indexOf(tested))}$. Which models are consistent with that one report?`,2,choose(rng,[
            O("linear","The linear model only.","Check both closed intervals."),
            O("exp","The exponential model only.","Check both closed intervals."),
            O("both","Both models.","An overlap cannot distinguish them."),
            O("neither","Neither model.","The observation is outside both allowed intervals.")],observed),
            T`The linear model allows ${bnd(tested.lin)} and the exponential model allows ${bnd(tested.exp)}. Check the reported drop against both intervals, including endpoints.`)]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
