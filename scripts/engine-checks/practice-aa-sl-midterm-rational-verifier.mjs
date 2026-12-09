/* Independent reconstruction from graph elements and direct enumeration of actual function values. */
function verify(q,T){
  T.require(q.course==="aa-sl"&&!q.calculator&&q.graph.functions.length===(q.level===5?2:1),"AA SL rational visual questions without tool dependency");
  if(q.level===5){
    const points=q.graph.points;
    const [F,G]=q.graph.functions;
    const [lo,hi]=F.domain;
    const y=(f,x)=> (f.fn.num[1]*x+f.fn.num[0])/(f.fn.den[1]*x+f.fn.den[0]);
    T.require(G.domain.join()===F.domain.join()&&G.dashed&&F.fn.den[0]+lo>0&&G.fn.den[0]+lo>0,"two distinguishable and uninterrupted operating graphs");
    const same=(x)=>Math.abs(y(F,x)-y(G,x))<1e-8;
    const d=y(F,lo)-y(G,lo);
    const valid=Array.from({length:hi-lo+1},(_,i)=>lo+i).filter(x=>y(F,x)>=y(G,x)-1e-8);
    const equal=Array.from({length:hi-lo+1},(_,i)=>lo+i).filter(same);
    T.require(equal.length===2&&points[0].x===equal[0]&&points[1].x===equal[1]&&points.every(p=>Math.abs(p.y-y(F,p.x))<1e-8),"the two marked crossings have exact integer coordinates");
    T.require(valid.length>2&&valid.length<hi-lo&&d>0,"a real excluded operating interval");
    return {a:equal[0],b:equal[1],c:d,d:valid.length};
  }
  const [v,z]=q.graph.asymptotes,[point]=q.graph.points;
  const h=v.x,k=z.y, coeff=(point.x-h)*(point.y-k);
  const {num,den}=q.graph.functions[0].fn;
  T.require(Math.abs((num[1]*point.x+num[0])/(den[1]*point.x+den[0])-point.y)<1e-8,"marked point belongs to graph");
  if(q.level===1)return {a:h,b:k};
  if(q.level===2)return {a:h,b:k,c:coeff};
  if(q.level===3)return {a:h,b:k,c:coeff,d:-num[0]/num[1]};
  const eligible=Array.from({length:20},(_,i)=>h+1+i).find(x=>(num[1]*x+num[0])/(den[1]*x+den[0])<q.params.target);
  return {a:h,b:k,c:coeff,d:eligible};
}
export default {
  "fn-midterm-reciprocal-calibration/read-the-calibration-asymptotes/graph": verify,
  "fn-midterm-reciprocal-calibration/recover-scale-from-one-point/graph": verify,
  "fn-midterm-reciprocal-calibration/reconstruct-the-rational-curve/graph": verify,
  "fn-midterm-reciprocal-calibration/set-the-first-safe-whole-number/graph": verify,
  "fn-midterm-reciprocal-calibration/two-safe-calibration-windows/graph": verify
};
