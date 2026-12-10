function bisect(f,lo,hi){
  for(let i=0;i<60;i++){
    const m=(lo+hi)/2;
    if(f(m)>0)lo=m;else hi=m;
  }
  return (lo+hi)/2;
}
export default {
  "t3-ai-matrix-transformations/rebuild-nearest-station-regions-after-map-calibration/table": (q,T)=>{
    const {d,e,b,s,pN,pD}=q.params,p=pN/pD;
    const distance=(x,y,n)=>[Math.hypot(n*x,y),Math.hypot(n*(x-b),y-e),Math.hypot(n*x,y-2*d)];
    const nearest=(x,y,n)=>distance(x,y,n).indexOf(Math.min(...distance(x,y,n)));
    const cross=(y,n,target)=>bisect(x=>distance(x,y,n)[1]-distance(x,y,n)[target],0,b);
    const old=cross(e,1,2), rebuilt=cross(e,s,2), u=cross(d,1,0)*s, v=cross(d,s,0)*s;
    T.require(nearest(p,e,1)===1 && nearest(p,e,s)===2 && p>old && p<rebuilt && v>u);
    return {a:s*b,b:T.optionWhere(q,"b",x=>x==="b-c"),c:old,d:rebuilt,e:v,f:v-u};
  },
  "t5-definite-integral-area/find-where-signed-area-returns-to-zero/equation": (q,T)=>{
    const {a,d,k,c}=q.params;
    const f=x=>k*(x-a)*(x-c);
    const area=(u,v)=>(f(u)+4*f((u+v)/2)+f(v))*(v-u)/6;
    const b=bisect(x=>-Math.sign(k)*area(a,x),c,c+d);
    const left=area(a,c),right=area(c,b);
    T.require(b>c && left*right<0 && T.close(left+right,0));
    return {a:left,b,c:Math.abs(left)+Math.abs(right)};
  },
};
