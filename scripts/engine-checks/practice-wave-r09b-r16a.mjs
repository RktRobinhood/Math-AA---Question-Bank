export default {
  "fn-domain-range/threshold-with-an-increasing-input/equation": (q,T)=>{
    const {a,h,k,l,r}=q.params;
    const f=x=>T.poly([a,-2*a*h,a*h*h+k],x);
    const leftMid=(l+h)/2, rightMid=(h+r)/2;
    const leftSlope=f(leftMid+1e-4)-f(leftMid-1e-4), rightSlope=f(rightMid+1e-4)-f(rightMid-1e-4);
    T.require(leftSlope*rightSlope<0);
    const useLeft=leftSlope>0, [x0,x1]=useLeft?[l,h]:[h,r];
    const lo=f(x0), hi=f(x1);
    T.require(lo<hi && T.range(1,9).every(j=>{const y=f(x0+j*(x1-x0)/10);return y>lo&&y<hi;}));
    const middle=(lo+hi)/2, meets=T.bisect(x=>f(x)-middle,x0,x1);
    T.require(x0<meets && meets<x1 && f((x0+meets)/2)<middle);
    return {a:T.optionWhere(q,"a",v=>v===(useLeft?"left":"right")),b:lo,c:hi,d:T.optionWhere(q,"d",v=>v==="strict")};
  },
  "t4-ai-sample-mean/independent-average-versus-copied-reading/words": (q,T)=>{
    const {mu,sd,n,cut}=q.params;
    // Variance of the linear combination, summing every covariance entry.
    const std=copies=>{
      let variance=0;
      for(let i=0;i<n;i++) for(let j=0;j<n;j++) variance+=(i===j||copies?sd**2:0)/n**2;
      return Math.sqrt(variance);
    };
    const a=std(false), b=std(true), tail=s=>T.integrate(T.normalPdf,(cut-mu)/s,10,480);
    const c=tail(a), d=tail(b);
    T.require(a<b && Math.abs(c-d)>0.01);
    return {a,b,c,d,e:T.optionWhere(q,"e",v=>v===(c>d?"a":"b"))};
  },
};
