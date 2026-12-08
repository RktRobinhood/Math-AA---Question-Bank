const F="t3-v2-room-fit-fan/", V="t3-v2-rotating-tile/", rad=Math.PI/180;
function room(q,T,n){
  const z=q.params;
  T.require(q.course==="ai-sl"&&q.level===n&&q.calculator===(n===2||n>=4)&&q.syllabus.includes("3.4")&&q.syllabus.includes("3.2")===(n>=4),"course, secondary tag and calculator");
  T.require(q.graph.alt.includes("rectangular")&&z.W>0&&z.H>0,"rectangular diagram");
  return z;
}
function tile(q,T,n,calc=false){
  const z=q.params;
  T.require(q.course==="ai-hl"&&q.level===n&&q.calculator===calc&&q.syllabus.join()==="3.13","course, syllabus and calculator");
  T.require(q.graph.shapes.filter(x=>x.type==="line").length===8,"both tiles draw four edges");
  const cross=(a,b)=>a.map((_,i)=>a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3]);
  const norms=z.v.map(v=>cross(z.u,v));
  T.require(norms.every(n=>n.some(Boolean)),"nondegenerate tiles");
  return {z,norms};
}
const dp=(p,q)=>p.reduce((r,x,i)=>r+x*q[i],0),angle=(p,q)=>Math.atan2(Math.sqrt(Math.max(0,dp(p,p)*dp(q,q)-dp(p,q)**2)),dp(p,q))/rad;
const sector=(p,r)=>Math.PI*r*r*(p[1]-p[0])/360;
function maximum(z,p,T){
 const inside=(t,r)=>{const a=t*rad;return r*Math.cos(a)<=z.W+1e-10&&r*Math.sin(a)<=z.H+1e-10;};
 let lo=0,hi=Math.hypot(z.W,z.H)+1;
 const all=r=>Array.from({length:41},(_,i)=>p[0]+(p[1]-p[0])*i/40).every(t=>inside(t,r));
 while(hi-lo>1e-8){const r=(hi+lo)/2;if(all(r))lo=r;else hi=r;}
 T.require(all(lo)&&!all(lo+1e-5),"tight sector fit");
 return lo;
}
export default {
 [F+"fan-angle-between-rays/graph"]:(q,T)=>{const z=room(q,T,1);return {a:z.p[1]-z.p[0]};},
 [F+"fan-curved-edge-length/graph"]:(q,T)=>{const z=room(q,T,2);return {a:2*sector(z.p,z.r)/z.r};},
 [F+"fan-area-versus-edge/graph"]:(q,T)=>{const z=room(q,T,3),a=sector(z.p,z.r);return {a:a/Math.PI,b:2*a/(z.r*Math.PI)};},
 [F+"fan-largest-radius/graph"]:(q,T)=>{const z=room(q,T,4);const a=maximum(z,z.p,T);return {a,b:sector(z.p,a)};},
 [F+"fan-choose-preset/graph"]:(q,T)=>{
  const z=room(q,T,5),r=z.ordered.map(p=>maximum(z,p,T));
  const ok=r.map((x,i)=>x>=z.reach&&sector(z.ordered[i],x)>=z.minArea);
  T.require(ok.filter(Boolean).length===1,"exactly one preset meets both criteria");
  return {a:r[0],b:r[1],c:{optionValue:ok.indexOf(true)}};
 },
 [F+"fan-trim-one-boundary/graph"]:(q,T)=>{
  const z=room(q,T,5);let low=z.p[0],high=z.p[1];
  while(high-low>1e-8){const a=(low+high)/2;if(maximum(z,[z.p[0],a],T)>=z.r-1e-9)low=a;else high=a;}
  T.require(low>z.p[0]+1&&low<z.p[1]-1,"strictly internal trim");
  return {a:low,b:sector([low,z.p[1]],z.r)};
 },
 [V+"tile-mirror-component/graph"]:(q,T)=>{const {z}=tile(q,T,1);return {a:z.v[z.j][2]};},
 [V+"tile-normal-components/graph"]:(q,T)=>{const {z,norms}=tile(q,T,2);return {a:norms[z.j][1],b:norms[z.j][2]};},
 [V+"tile-mirror-area/graph"]:(q,T)=>{const {z}=tile(q,T,3),a=z.v.map(v=>dp(z.u,z.u)*dp(v,v)-dp(z.u,v)**2);return {a:a[0],b:a[0]-a[1]};},
 [V+"tile-test-front-face/graph"]:(q,T)=>{const {z,norms}=tile(q,T,4),d=norms.map(x=>dp(x,z.p));T.require(d.filter(n=>n>0).length===1,"one front face");return {a:d[0],b:d[1],c:{optionValue:d.findIndex(n=>n>0)}};},
 [V+"tile-angle-select/graph"]:(q,T)=>{const {z,norms}=tile(q,T,5,true),a=norms.map(x=>angle(x,z.p));T.require(a.every(x=>x<90)&&a.filter(x=>x<=60).length===1,"both face viewer; just one qualifies");return {a:a[0],b:a[1],c:{optionValue:a.findIndex(x=>x<=60)}};},
 [V+"tile-reverse-view/graph"]:(q,T)=>{const {z,norms}=tile(q,T,5);const products=m=>norms.map(n=>dp(n,[0,z.k,m]));const a=Array.from({length:100},(_,i)=>i+1).find(m=>products(m).every(x=>x>0));T.require(a!==undefined,"positive integral witness");const d=products(a).sort((a,b)=>a-b);return {a,b:d[0],c:d[1]};},
};
