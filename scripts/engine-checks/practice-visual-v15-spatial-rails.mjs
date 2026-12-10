/* Classify by vector products and solve the projected system independently. */
const key="t3-v15-spatial-rail-junction/";
const diff=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const nullVec=a=>a.every(x=>Math.abs(x)<1e-10);
const dirs=q=>{const [a,b,c,d]=q.params.pts;return {a,c,u:diff(b,a),v:diff(d,c)};};
function solution({a,c,u,v}){
 const w=diff(c,a), disc=u[1]*v[0]-u[0]*v[1];
 const t=(w[1]*v[0]-w[0]*v[1])/disc,s=(u[0]*w[1]-u[1]*w[0])/disc;
 return {t,s,x:a[0]+u[0]*t,delta:a[2]+u[2]*t-c[2]-v[2]*s};
}
function base(q,T,l){
 T.require(q.course==="aa-hl"&&q.syllabus.join()==="3.15"&&q.level===l&&q.calculator===(l>=4),"course and calculator scope");
 T.require(q.graph.alt.includes("top (x and y) and side (x and z)")&&q.table.rows.length===4,"two projections and four endpoints");
}
export default {
 [key+"read-a-spatial-rail-direction/graph"]:(q,T)=>{base(q,T,1);const {u,v}=dirs(q);return {a:(q.params.rail===0?u:v)[q.params.k]};},
 [key+"test-two-spatial-directions/graph"]:(q,T)=>{base(q,T,2);const {u,v}=dirs(q);return {a:v[0]/u[0],b:{optionValue:nullVec(cross(u,v))}};},
 [key+"audit-a-top-view-crossing/graph"]:(q,T)=>{base(q,T,3);const x=solution(dirs(q));T.require(x.t>0&&x.t<1&&x.s>0&&x.s<1,"candidate lies on both projections");return {a:x.x,b:-x.delta};},
 [key+"classify-two-extended-rails/graph"]:(q,T)=>{base(q,T,4);const {a,c,u,v}=dirs(q),w=diff(c,a),normal=cross(u,v);
  const id=nullVec(normal)?nullVec(cross(u,w))?0:1:Math.abs(dot(w,normal))<1e-10?2:3;
  return {a:v[1],b:{optionValue:id}};},
 [key+"shift-a-rail-and-check-its-endpoints/graph"]:(q,T)=>{base(q,T,5);const d=dirs(q),x=solution(d),{u,v,c,a}=d;
  T.require(Math.hypot(...a.map((p,i)=>p+x.t*u[i]-c[i]-x.s*v[i]-(i===2?x.delta:0)))<1e-8,"3D coordinates match after shift");
  return {a:x.t,b:x.delta,c:{optionValue:x.t>=0&&x.t<=1&&x.s>=0&&x.s<=1}};}
};
