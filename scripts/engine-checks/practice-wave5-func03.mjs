/* Enumerate every fitting triple using independent Lagrange basis construction. */
export default {
  "t2-cw5-cubic-reading-audit/diagnose-an-inexact-reading-in-cubic-data/table":(q,T)=>{
    const {recorded,mode}=q.params, ts=[1,2,3,4,5], candidates=[];
    for(const i of ts)for(const j of ts)for(const k of ts)if(i<j&&j<k){
      const nodes=[i,j,k];
      const predict=t=>t*nodes.reduce((sum,x)=>sum+recorded[x-1]/x*nodes.filter(y=>y!==x).reduce((p,y)=>p*(t-y)/(x-y),1),0);
      const signature=ts.map(t=>Math.round(predict(t)*1e8)/1e8);
      const errors=ts.filter(t=>!T.close(predict(t),recorded[t-1]));
      candidates.push({nodes,predict,signature,errors});
    }
    const first=candidates[0], close=candidates.filter(m=>m.errors.length<=1);
    const count4=new Set(candidates.filter(m=>m.nodes[2]<=4).map(m=>m.signature.join())).size;
    const legal=close[0], fault=legal.errors[0]??0;
    T.require(q.course==="ai-hl"&&q.syllabus.join()==="2.6,1.8"&&q.calculator&&q.marks===13,"strict AI HL scope");
    T.require(close.length>0&&new Set(close.map(m=>m.signature.join())).size===1,"exactly one consistent cubic");
    T.require(mode==="clean"?fault===0:mode==="early-fault"?fault===3&&count4===4:fault>=4,"correctly distinguish the three audit modes");
    const cubicCoefficient=first.predict(3)/6-first.predict(2)/2+first.predict(1)/2;
    return {a:T.option("row"),b:Math.round(cubicCoefficient),c:first.errors.filter(t=>t>=4).length,
      d:T.option(fault===0?"none":String(fault)),e:mode==="early-fault"?count4:Math.round(legal.predict(fault||6))};
  }
};
