export default {
  "t2-wave3-offset-proof-test/design-pair-to-identify-a-model-under-error/table":(q,T)=>{
    const {start,end,rows,w,e4,noise,policy,d2,tested}=q.params,ratio=end/start,e=e4/4;
    const L=i=>start+(end-start)*i/3, E=i=>start*ratio**(i/3);
    const feasible=(f,r,reading)=>{
      const a=reading-f(r.a),b=-f(r.b);
      return Math.max(a-e,b-e)<=Math.min(a+e,b+e)+1e-8;
    };
    const pool=rows.filter(r=>{
      const lo=Math.min(r.lin,r.exp)-2*e,hi=Math.max(r.lin,r.exp)+2*e;
      let common=false;
      for(let d=Math.floor(2*lo);d<=Math.ceil(2*hi);d++){
        if(feasible(L,r,d/2)&&feasible(E,r,d/2)){common=true;break;}
      }
      T.require(common===(r.gap<=e4),"independent shared-offset interval feasibility");
      return !common;
    });
    T.require((noise==="tight")===Boolean(pool.length),"deliberate disjoint and non-disjoint designs");
    T.require(["ai-sl","ai-hl"].includes(q.course)&&q.calculator&&q.marks===13,"AI calculator fit and intended marks");
    const l=feasible(L,rows[tested],d2/2),x=feasible(E,rows[tested],d2/2);
    return {a:T.optionWhere(q,"a",k=>k==="both"),b:2*e,
      c:pool.length?Math.min(...pool.map(r=>policy==="cost"?r.cost:(r.b-r.a)*w)):0,
      d:T.optionWhere(q,"d",k=>k===(l?(x?"both":"linear"):(x?"exp":"neither")))};
  }
};
