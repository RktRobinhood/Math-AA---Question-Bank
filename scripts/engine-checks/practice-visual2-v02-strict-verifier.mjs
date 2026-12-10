export default {
  "t1-v2-sensor-log/choose-a-calibration-budget/table":(q,T)=>{
    const {e,data,stock,at}=q.params, u=10**e;
    const affordable=([start,per])=>{let left=stock-start,n=0;while(left>=per){left-=per;++n;}return {n,left};};
    const totals=data.map(([start,per])=>Array.from({length:at},()=>per).reduce((a,b)=>a+b,start));
    const a=affordable(data[0]),b=affordable(data[1]);
    T.require(q.course==="aa-sl"&&q.syllabus.join(",")==="1.1","strict AA SL scope");
    T.require(Math.abs(a.n-b.n)===1&&totals[0]!==totals[1],"strictly different short and maximum outcomes");
    T.require((a.n>b.n)===(totals[0]>totals[1]),"cheaper short run is not the higher capacity choice");
    return {a:Math.abs(totals[0]-totals[1])*u,b:a.n,c:b.n,d:(a.n>b.n?a:b).left*u};
  }
};
