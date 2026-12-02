export default {
  "t5-tangent-normal-equation/vertical-normal-intersection/equation":q=>{
    const {h,k,a,d}=q.params, qx=h+d;
    const f=x=>a*(x-h)**2+k;
    const derivative=x=>(f(x+0.125)-f(x-0.125))/0.25;
    // Rotate a tangent vector 90°; parameterise the two resulting lines, then intersect.
    const mp=derivative(h), mq=derivative(qx), normalQ=[-mq,1];
    if(mp!==0||mq===0)throw Error("stationary branch and non-stationary branch must differ");
    const t=(h-qx)/normalQ[0];
    return {a:mp,b:{optionValue:"vertical"},c:normalQ[1]/normalQ[0],d:f(qx)+t*normalQ[1]};
  }
};
