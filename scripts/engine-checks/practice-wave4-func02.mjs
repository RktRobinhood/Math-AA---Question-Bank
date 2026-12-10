/* Enumerate the transformed functions directly to verify equal intervals and cheapest tests. */
export default {
  "t2-cw4-local-stretch-discrimination/distinguish-horizontal-and-vertical-stretch/words":(q,T)=>{
    const {k,cap,h,v,mode,side,start,low,high,threshold}=q.params;
    const f=x=>Math.abs(x)>cap?cap:Math.abs(x),V=x=>k*f(x-h)+v,H=x=>f(k*(x-h))+v;
    const gap=x=>V(x)-H(x);
    T.require(q.course==="aa-hl"&&q.syllabus.join()==="2.11"&&!q.calculator&&q.marks===13,"strict AA HL Paper 1 scope");
    T.require(V(h+side)===v+k&&H(h+side)===v+k&&k<cap,"observation inside both ramps");
    const sweep=Array.from({length:4*cap+5},(_,i)=>h-2*cap-2+i);
    const eq=sweep.filter(x=>gap(x)===0),end=Math.max(...eq),max=Math.max(...sweep.map(gap));
    T.require(eq.every(x=>gap(x+0.25)===0||x===end)&&gap(end+0.25)>0,"correct endpoint, not merely discrete observation");
    const vscale=[];
    for(let x=low;x<=high;x++)vscale.push([gap(x),Math.abs(x-start),x]);
    const test=predicate=>{
      const moves=vscale.filter(([g])=>predicate(g)).map(v=>v[1]).sort((a,b)=>a-b);
      return moves.length?[moves[0],moves.filter(n=>n===moves[0]).length]:[-1,0];
    };
    const [strict]=test(g=>g>threshold),[inclusive,n]=test(g=>g>=threshold);
    T.require(mode==="plateau"?strict===-1&&inclusive>=0:mode==="out-of-range"?strict===-1&&inclusive===-1:strict===inclusive+1,"distinct threshold policy behavior");
    T.require(mode==="tie"?n===2:mode==="out-of-range"?n===0:mode==="plateau"?n===2:n===1,"tie counted without arbitrary preference");
    return {a:T.optionWhere(q,"a",x=>x==="exact"),b:V(h+side)-v,c:end,d:max,e:strict,f:inclusive,g:n};
  }
};
