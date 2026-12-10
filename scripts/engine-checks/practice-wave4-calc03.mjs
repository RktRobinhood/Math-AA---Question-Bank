/* Independent candidate-point maximum and exact threshold/endpoint evaluation. */
export default {
  "t5-cw4-stationary-boundary-vs-global-max/separate-stationary-boundary-from-global-maximum-switch/equation":(q,T)=>{
    const {style,left,right,far,near,low,high}=q.params;
    const two=style==="two-far", cutoff=near*near, equal=far*far/2;
    const f=(t,k)=>t**4-2*k*t*t;
    const ways=k=>{
      const all=[-Math.sqrt(k),0,Math.sqrt(k)];
      const interior=all.filter(t=>t>left+1e-8&&t<right-1e-8);
      const points=[...interior,left,right], peak=Math.max(...points.map(t=>f(t,k)));
      return {interior,max:points.filter(t=>T.close(f(t,k),peak))};
    };
    const ks=Array.from({length:4*(high-low)+1},(_,i)=>low+i/4);
    let joint=[];
    for(const k of ks){
      const o=ways(k);
      T.require(o.interior.length===(k<cutoff?3:2),"an endpoint is not an interior stationary point");
      T.require(!o.max.includes(near)&&(k<equal?o.max.join()===String(far):k>equal?o.max.join()==="0":o.max.includes(0)&&o.max.includes(far)&&o.max.length===2),"candidate-point maximum");
      if(o.interior.length===(two?2:3)&&o.max.length===1&&o.max.includes(two?far:0))joint.push(k);
    }
    T.require(q.course==="ai-sl"&&q.syllabus.join()==="5.6"&&q.calculator&&q.marks===12,"strict AI SL scope");
    if(joint.length){
      const start=Math.min(cutoff,equal),end=Math.max(cutoff,equal);
      T.require(joint.every(k=>(two?k>=start:k>start)&&k<end)&&joint[0]===(two?start:start+.25)&&joint.at(-1)===end-.25,"independent endpoint inclusion");
    }
    return {a:T.optionWhere(q,"a",x=>x==="right"),b:cutoff,c:T.optionWhere(q,"c",x=>x==="reason"),d:equal,
      e:T.optionWhere(q,"e",x=>x==="both"),f:T.optionWhere(q,"f",x=>x===(joint.length?two?"half":"open":"none"))};
  }
};
