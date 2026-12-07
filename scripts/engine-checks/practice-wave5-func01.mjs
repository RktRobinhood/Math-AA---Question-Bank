/* Independent numeric reconstruction and scan of peak times. */
export default {
  "t2-cw5-period-audit/audit-a-sparse-brightness-record/words":(q,T)=>{
    const {W,lo,hi,low,high,mode,minimumAt,checkAt,measured,cutoff}=q.params;
    const midpoint=(low+high)/2, amplitude=(high-low)/2;
    const evalAt=(period,time)=>midpoint+amplitude*Math.cos(time/period*2*Math.PI);
    const periods=T.range(lo,hi).map(n=>W/n).filter(p=>T.close(evalAt(p,minimumAt),low));
    T.require(q.course==="ai-sl"&&q.syllabus.join()==="2.4,2.5"&&q.calculator&&q.marks===13,"strict AI SL scope");
    T.require(periods.length===2&&periods[0]>periods[1]&&periods.every(Number.isInteger),"exactly two integer periods");
    const peaks=(start,end,p)=>T.range(start,end).filter(t=>T.close(evalAt(p,t),high));
    const common=(start,end)=>peaks(start,end,periods[0]).find(t=>T.close(evalAt(periods[1],t),high));
    const least=Math.min(...periods.map(p=>peaks(1,W-1,p).length));
    const eligible=periods.filter(p=>Math.floor(evalAt(p,checkAt)+.5)===measured);
    T.require(Math.abs(evalAt(periods[0],checkAt)-evalAt(periods[1],checkAt))>2,"extra recording separates the two models");
    T.require((mode==="reject"&&eligible.length===0)||(mode==="identify"&&eligible.length===1)||(mode==="after-cutoff"&&common(cutoff+1,2*W)>cutoff),"valid final task");
    return {a:amplitude,b:periods[1],c:least,d:common(1,W),
      e:mode==="reject"?T.option("neither"):mode==="identify"?eligible[0]:common(cutoff+1,2*W)};
  }
};
