const D="t3-v2-depth-probe/", L="t3-v2-lantern-overlay/";
function base(q,T,course,code,level){
 T.require(q.course===course&&q.syllabus.join()===code&&q.level===level&&q.calculator===false,"course, syllabus, level, calculator");
 T.require(q.graph?.shapes.length>=4&&q.graph.alt.length>30,"complete visual model");
 return q.params;
}
function depth(q,T,level){
 const p=base(q,T,"aa-hl","3.17",level);
 const {b,c,h}=p, normal=[0,-b*h,b*c];
 const z=i=>-(normal[1]*p.pts[i][1])/normal[2];
 const inside=i=>{const [x,y]=p.pts[i];return x>=0&&y>=0&&x*c+y*b<=b*c;};
 T.require(inside(0)&&inside(1)&&inside(2)&&!inside(3),"three valid positions and one outside");
 return {p,z,inside};
}
function lamp(q,T,level){
 const p=base(q,T,"ai-hl","3.7",level);
 T.require(p.e>p.a&&p.R>p.rB&&p.s>=p.a&&p.s+p.b>p.e,"non-degenerate split sectors");
 const width=(l,u)=>Math.max(0,Math.min(p.e,u)-Math.max(p.a,l));
 return {p,width};
}
export default {
 [D+"depth-substitute-height/graph"]:(q,T)=>{const {p,z}=depth(q,T,1);return {a:z(p.j)};},
 [D+"depth-plane-normal-ratio/graph"]:(q,T)=>{const {p,z}=depth(q,T,2);return {a:p.c*z(2)/p.pts[2][1]};},
 [D+"depth-infer-corner/graph"]:(q,T)=>{const {p,z}=depth(q,T,3);return {a:p.c*z(p.j)/p.pts[p.j][1],b:z(p.other)};},
 [D+"depth-face-versus-plane/graph"]:(q,T)=>{const {p,inside}=depth(q,T,4);return {a:{optionValue:Number(inside(p.j))},b:p.b*(1-p.pts[p.j][1]/p.c)};},
 [D+"depth-calibration/graph"]:(q,T)=>{
  const {p,z}=depth(q,T,5),r=[z(p.j)+p.d,z(p.k)+p.d],sol=[];
  for(let H=1;H<=30;H++)for(let d=-10;d<=10;d++)if([p.j,p.k].every((i,n)=>p.c*(r[n]-d)===H*p.pts[i][1]))sol.push([H,d]);
  T.require(sol.length===1,"exactly one joint calibration");
  return {a:sol[0][0],b:sol[0][1],c:sol[0][1]};
 },
 [D+"depth-which-reading/graph"]:(q,T)=>{
  const {p,z,inside}=depth(q,T,5);
  const a=[0,p.j,3].filter(i=>inside(i)&&p.pts[i][1]!==0);
  T.require(a.length===1,"unique valid identifying report");
  return {a:{optionValue:2},b:z(a[0])*p.c/p.pts[a[0]][1],c:p.pts[3][0]+p.b*p.pts[3][1]/p.c-p.b};
 },
 [L+"lantern-sector-area/graph"]:(q,T)=>{const {p}=lamp(q,T,1);return {a:(p.e-p.a)*p.R**2/360};},
 [L+"lantern-overlap-angle/graph"]:(q,T)=>{const {p,width}=lamp(q,T,2);return {a:width(p.s,p.s+p.b)/180,b:p.b/180};},
 [L+"lantern-union-area/graph"]:(q,T)=>{
  const {p}=lamp(q,T,3);
  const radii=Array.from({length:p.s+p.b-p.a},(_,i)=>{const x=p.a+i+0.5;return x<p.e?p.R:p.rB;});
  return {a:radii.reduce((s,r)=>s+r*r,0)/360};
 },
 [L+"lantern-radius-limit/graph"]:(q,T)=>{
  const {p,width}=lamp(q,T,4);
  const pass=r=>(p.e-p.a)*p.R*p.R+(p.b-width(p.s,p.s+p.b))*r*r<=p.cap*360+1e-8;
  const R=Array.from({length:p.R+1},(_,i)=>i).filter(pass).at(-1);
  T.require(pass(R)&&!pass(R+0.001),"tight radius bound");
  return {a:R};
 },
 [L+"lantern-aiming-interval/graph"]:(q,T)=>{
  const {p,width}=lamp(q,T,5),valid=[];
  for(let s=p.a-p.b;s<=p.e;s+=0.5){
   const w=width(s,s+p.b);
   if(w>=p.lo&&w<=p.hi&&s<=p.theta&&p.theta<=s+p.b&&p.exit<=p.rB)valid.push(s);
  }
  T.require(valid.length>=3&&valid.at(-1)-valid[0]===0.5*(valid.length-1),"continuous nonempty qualifying interval");
  return {a:valid[0]/180,b:valid.at(-1)/180,c:(valid.at(-1)-valid[0])/180};
 },
 [L+"lantern-fixed-radius-two-presets/graph"]:(q,T)=>{
  const {p,width}=lamp(q,T,5);
  const all=Array.from({length:p.R+1},(_,i)=>i),both=(r,f)=>p.q.every((v,i)=>{const s=p.e-v;return f(r,width(s,s+p.b),i);});
  const base=(p.e-p.a)*p.R**2;
  const lo=all.find(r=>both(r,(r,w,i)=>r*r*w>=p.L[i]**2*p.q[i]));
  const hi=all.filter(r=>both(r,(r,w,i)=>base+r*r*(p.b-w)<=base+p.U[i]**2*(p.b-p.q[i]))).at(-1);
  T.require(lo!==undefined&&hi!==undefined,"bounds exist");
  return {a:lo,b:hi,c:{optionValue:Number(lo<=hi)}};
 },
};
