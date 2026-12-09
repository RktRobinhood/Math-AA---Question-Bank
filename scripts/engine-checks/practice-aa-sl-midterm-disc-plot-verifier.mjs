/* Independent table of actual roots computed from the chart's plotted coefficients. */
function verify(q,T){
  const p=q.graph.points;
  const [c,b]=q.graph.functions[0].fn.coeffs;
  const D=k=>c+b*k+k*k;
  const roots=k=>{
    const d=D(k),v=-(k+b/2)/2;
    return d<0?[]:d===0?[v]:[v-Math.sqrt(d)/2,v+Math.sqrt(d)/2];
  };
  const {side,kCheck,L,U,g}=q.params,edge=side===-1?p[0].x:p[2].x;
  const mid=p[1].x,use=Array.from({length:U-L+1},(_,i)=>L+i);
  T.require(q.course==="aa-sl"&&!q.calculator&&q.graph.xLabel==="k"&&q.graph.yLabel==="D","course, paper, and semantic axes");
  T.require(p.every(({x,y})=>D(x)===y)&&roots(p[0].x).length===1&&roots(p[2].x).length===1&&roots(mid).length===0,"marked chart matches root cases");
  if(q.level===1)return {a:edge,b:D(mid)};
  if(q.level===2){
    const settings=q.params.settings;
    T.require(settings.length===3&&new Set(settings).size===3&&settings.every(x=>x>=q.graph.x[0]&&x<=q.graph.x[1]),"three distinct settings inside the plotted window");
    return Object.fromEntries(settings.map((k,i)=>["abc"[i],roots(k).length]));
  }
  if(q.level===3)return {a:edge,b:use.filter(k=>roots(k).length===0).length,c:use.filter(k=>roots(k).length===2).length};
  const slope=D(1)-D(0)-1;
  if(q.level===4)return {a:edge,b:slope,c:D(kCheck)};
  return {a:edge,b:slope,c:g*g,d:use.filter(k=>{const x=roots(k);return x.length===2&&x[1]-x[0]+1e-10>=g;}).length};
}
export default {"fn-midterm-discriminant-plot/read-the-discriminant-plot/graph": verify,
"fn-midterm-discriminant-plot/infer-the-number-of-intersections/graph": verify,
"fn-midterm-discriminant-plot/count-settings-by-root-count/graph": verify,
"fn-midterm-discriminant-plot/recover-a-discriminant-model/graph": verify,
"fn-midterm-discriminant-plot/enforce-a-minimum-intersection-gap/graph": verify};
