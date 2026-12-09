const rate=(n,d)=>n/d;
const tangent=degrees=>Math.sin(degrees*Math.PI/180)/Math.cos(degrees*Math.PI/180);
const scale={
 "scale-read-leg":z=>[z.j?z.sign*z.y*z.sy:z.x*z.sx],
 "scale-rate-from-legs":z=>[z.sign*z.y*z.sy,rate(z.sign*z.y*z.sy,z.x*z.sx)],
 "scale-compare-local-rates":(z,T)=>{
  const readings=z.order.map(j=>(j?z.otherCount*(z.sy-1):z.y*z.sy)/(z.x*z.sx));
  T.require(z.otherCount>z.y&&readings[0]!==readings[1],"distinct measured slopes with different displayed rises");
  return [...readings,readings[0]>readings[1]?1:2];
 },
 "scale-restore-calibration":z=>{
  const a=rate(z.y*z.sy,z.x*z.sx);return [a,a*z.xCount*z.sx*z.k/z.yCount];
 },
 "scale-calibrate-and-transfer":z=>{
  const a=rate(z.y*z.sy,z.x*z.sx), bCal=a*z.x*z.sx*z.k/z.y, b=rate(z.sign*z.v*bCal,z.w*z.sx*z.k);
  return [bCal,b,b-a];
 },
 "scale-angle-limits":(z,T)=>{
  T.require(z.n<z.m,"the two physical slopes are strictly ordered");
  const [l,h]=[tangent(z.loAngle)/(z.m/z.x),tangent(z.hiAngle)/(z.n/z.x)];
  T.require(h>l,"nonempty permitted display range");
  return [l,h,Math.atan2((l+h)*z.m,2*z.x)*180/Math.PI];
 }
};
const g=(z,x)=>z.b+z.m*x;
const dy=(z,x,y)=>z.m+(z.b+z.m*x-y)*z.k;
function advance(z,x,y,h,n){
 for(let i=0;i<n;++i){y+=h*dy(z,x,y);x+=h;}
 return y-g(z,x);
}
const guide={
 "guide-direction-at-mark":(z,T)=>{
  const rates=z.order.map((d,i)=>dy(z,i*3,g(z,i*3)+d));
  T.require(rates[0]*rates[1]<0,"one rising and one falling mark");
  return [rates.findIndex(m=>z.askFall?m<0:m>0)+1];
 },
 "guide-gradient-at-mark":z=>[g(z,z.x+1)-g(z,z.x),dy(z,z.x,z.y)],
 "guide-closes-gap":z=>[...([z.p,z.q].map(([x,y])=>dy(z,x,y)-(g(z,x+1)-g(z,x))))],
 "guide-advance-from-stroke":z=>[advance(z,z.x,z.y,z.h,1)+g(z,z.x+z.h),advance(z,z.x,z.y,z.h,2)],
 "guide-inverse-gates":(z,T)=>{
  const yieldAt=(i,d)=>advance(z,0,z.b+d,1,i), pass=d=>z.gates.every(([i,a,b])=>yieldAt(i,d)>=a&&yieldAt(i,d)<=b);
  const a=Array.from({length:41},(_,i)=>i/2).filter(pass);
  T.require(a.length>0&&pass(a[0])&&pass(a.at(-1)),"feasible closed intersection");
  return [yieldAt(1,z.lo+1),a[0],a.at(-1)];
 },
 "guide-select-step-size":(z,T)=>{
  const differences=z.steps.map(h=>[1,2].map(x=>advance(z,0,z.b+z.d,h,x/h)));
  const match=differences.map((r,j)=>r.every(v=>v>=0&&v<=z.d/2)?j:-1).filter(j=>j!==-1);
  T.require(match.length===1,"exactly one method reaches both checkpoint bands");
  return [differences[0][0],differences[1][0],differences[match[0]][1],match[0]+1];
 }
};
const wrap=(prefix,defs,course)=>Object.fromEntries(Object.entries(defs).map(([id,f])=>[prefix+"/"+id+"/graph",(q,T)=>{
 T.require(q.course===course&&q.graph.alt.length>12,"correct course and meaningful diagram alternative");
 return Object.fromEntries(f(q.params,T).map((value,index)=>["abcd"[index],Math.abs(value)<1e-12?0:value]));
}]));
export default {...wrap("t5-v2-scale-card",scale,"ai-sl"),...wrap("t5-v2-moving-guide",guide,"ai-hl")};
