/* Independent variance via all unordered pairwise squared differences. */
export default {
  "t4-cw4-which-measurement-log/recover-missing-readings-and-test-precision/table":(q,T)=>{
    const {mode,shift,center,logs,missing,reported}=q.params;
    const spread=data=>{
      let numerator=0;
      for(let i=0;i<data.length;i++)for(let j=i+1;j<data.length;j++)numerator+=(data[j]-data[i])**2;
      return Math.sqrt(numerator)/data.length;
    };
    const round=(n,p)=>Number(n.toPrecision(p));
    const totals=logs.map(l=>l.reduce((a,b)=>a+b,0));
    const restored=logs.map((l,i)=>totals[i]-l.filter((_,k)=>k!==missing[i]).reduce((a,b)=>a+b,0));
    const sds=logs.map(spread), matches=sds.map(s=>round(s,3)===reported);
    const conclusion=matches[0]?matches[1]?"both":"a":matches[1]?"b":"neither";
    T.require(q.course==="aa-sl"&&q.syllabus.join()==="4.3"&&q.calculator&&q.marks===11,"strict AA SL technology scope");
    T.require(totals.every(n=>n===6*center)&&logs.every(l=>l.length===6&&l.every(v=>Number.isInteger(v)&&v>0)),"both raw means fit with permitted data");
    T.require(logs.every(l=>T.close(spread(l.map(x=>x+shift)),spread(l))),"the calibration shift preserves both spreads");
    T.require(conclusion===(mode==="only-a"?"a":mode==="only-b"?"b":mode==="rounded-tie"?"both":"neither"),"the precision mode is genuine");
    if(mode==="rounded-tie")T.require(round(sds[0],4)!==round(sds[1],4),"one extra significant figure distinguishes the candidates");
    return {a:totals[0]/6,b:totals[0],c:restored[0],d:restored[1],e:sds[0],f:sds[1],
      g:T.optionWhere(q,"g",x=>x==="unchanged"),h:T.optionWhere(q,"h",x=>x===conclusion)};
  }
};
