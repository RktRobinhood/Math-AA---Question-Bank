/* Recompute by monotone enumeration and by classifying the actual roots, not the generator's parameter intervals. */
const graph=(q,T)=>{
  const {a,b,c}=q.params,[p,r]=q.graph.functions.map(x=>x.fn.points);
  const F=x=>p.find(row=>row[0]===x)?.[1], G=x=>r.find(row=>row[0]===x)?.[1];
  const compose=x=>G(F(x)), inverse=(pts,y)=>pts.filter(row=>row[1]===y).map(row=>row[0]);
  T.require(q.course==="aa-sl"&&!q.calculator&&p.length===7&&r.length===7&&q.graph.functions[1].dashed,"two distinguishable AA SL plots, no calculators");
  T.require(p.every((xy,i)=>i===0||xy[1]>p[i-1][1])&&r.every((xy,i)=>i===0||xy[1]<r[i-1][1]),"opposite monotonic graphs");
  const one=inverse(r,G(b)), candidates=p.map(x=>x[0]).filter(x=>compose(x)===compose(c));
  T.require(one.length===1&&candidates.length===1&&Number.isInteger(compose(a)),"unique inverses, forward path fully on displayed domain");
  let viable=[];
  if(q.level===5){
    const range=[...q.parts[2].prompt.matchAll(/\$(-?\d+)\$/g)].map(m=>Number(m[1]));
    T.require(range.length===2&&range[0]<range[1],"an ordered pair of displayed output limits");
    const [low,high]=range;
    viable=p.map(x=>x[0]).filter(x=>Number.isInteger(compose(x))&&compose(x)>=low&&compose(x)<=high);
    T.require(viable.length>=2,"the drawn graphs contain at least two allowed integer inputs");
  }
  return [
    {a:F(a),b:one[0]},{a:compose(a),b:one[0]},{a:F(a),b:compose(a),c:candidates[0]},
    {a:compose(a),b:one[0],c:candidates[0]},
    {a:compose(a),b:candidates[0],c:Math.min(...viable),d:Math.max(...viable)}
  ][q.level-1];
};
const discriminant=(q,T)=>{
  const {m,s,n,k,c0}=q.params;
  const B=i=>-2*i,C=i=>2*m*i+c0,D=i=>B(i)*B(i)-4*C(i);
  const set=Array.from({length:2*n+40},(_,i)=>i-n), equal=set.filter(i=>D(i)===0);
  T.require(q.course==="aa-sl"&&!q.calculator&&equal.length===2&&c0===s*s-m*m,"two finite tangency settings");
  const valid=set.filter(i=>i<=n+equal[1]&&D(i)>0&&(-B(i)-Math.sqrt(D(i)))/2>0);
  return [
    {a:B(k)},{a:C(k),b:D(k)},{a:equal[0],b:equal[1]},
    {a:equal[0],b:equal[1],c:set.filter(i=>D(i)<=0).length},
    {a:B(k),b:equal[0],c:equal[1],d:valid.length}
  ][q.level-1];
};
export default {
  "fn-midterm-graph-converter/read-one-value/graph": graph,
  "fn-midterm-graph-converter/chain-two-graphs/graph": graph,
  "fn-midterm-graph-converter/reverse-the-two-stage-converter/graph": graph,
  "fn-midterm-graph-converter/check-a-recorded-pair/graph": graph,
  "fn-midterm-graph-converter/choose-inputs-for-an-output-band/graph": graph,
  "fn-midterm-parameter-parabolas/identify-the-parameter-coefficient/equation": discriminant,
  "fn-midterm-parameter-parabolas/substitute-before-the-discriminant/equation": discriminant,
  "fn-midterm-parameter-parabolas/find-both-repeated-root-settings/equation": discriminant,
  "fn-midterm-parameter-parabolas/count-integer-parameter-settings/equation": discriminant,
  "fn-midterm-parameter-parabolas/count-positive-intersections/equation": discriminant
};
