import assert from "node:assert/strict";
const pos=(z,t,j)=>z.b+z.m*t+z.k*(j?t*z.d:t*t);
const gradient=(z,t,j)=>(pos(z,t+.25,j)-pos(z,t-.25,j))/.5;
const lead=(z,t)=>pos(z,t,1)-pos(z,t,0);
const ferryChecks={
 "ferry-read-at-one-time":z=>[pos(z,z.t,z.j)],
 "ferry-mean-speed":z=>[(pos(z,z.v,0)-pos(z,z.u,0))/(z.v-z.u),(pos(z,z.y,1)-pos(z,z.x,1))/(z.y-z.x)],
 "ferry-position-versus-speed":z=>[lead(z,z.t),gradient(z,z.t,1)-gradient(z,z.t,0)],
 "ferry-restricted-maximum":z=>[z.d/2,Math.max(...Array.from({length:101},(_,i)=>lead(z,z.u+(z.v-z.u)*i/100)))],
 "ferry-dispatch-window":z=>{const t=Array.from({length:8*z.d+1},(_,i)=>i/8).filter(t=>t>=z.start&&t<=z.end&&lead(z,t)>=z.leadMin); assert(t.length>1);return [z.d/2,t[0],t.at(-1)];},
 "ferry-lead-versus-marker":z=>{const t=(z.marker-z.b)/gradient(z,0,1); return [z.d/2,t-z.d/2,z.marker-pos(z,t,0)];}
};
const ferry=Object.fromEntries(Object.entries(ferryChecks).map(([id,f])=>["t5-v2-ferry-position-speed/"+id+"/graph",(q,T)=>{
  T.require(q.course==="aa-sl","course isolation");
  T.require(q.graph.xLabel==="Time (min)" && q.graph.yLabel==="Distance (m)" && q.graph.functions[1].dashed,"correct axes or view and line styles");
  return Object.fromEntries(f(q.params).map((value,index)=>["abc"[index],value]));
}]));
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const w=(p,q,h)=>[p,q,h];
const gram=(a,b)=>Math.sqrt(dot(a,a)*dot(b,b)-dot(a,b)**2)/2;
const areaABC=(s,h=s.h)=>gram([s.p,0,0],w(s.p,s.q,h));
const areaACD=(s,h=s.h)=>gram(w(s.p,s.q,h),[0,s.q,0]);
const hingeChecks={
 "hinge-plan-triangle":s=>[gram([s.p,0,0],w(s.p,s.q,0))],
 "hinge-normal-component":s=>[s.j?s.p*s.q:-s.p*s.h],
 "hinge-one-plate":s=>{const a=s.j?areaACD(s):areaABC(s);return [Math.round(4*a*a),a];},
 "hinge-lost-area":s=>[areaABC(s)+areaACD(s),100*s.p*s.q/(areaABC(s)+areaACD(s))],
 "hinge-recover-signed-height":s=>{const h=Array.from({length:50},(_,i)=>i).find(i=>Math.abs(areaABC(s,i)-s.measured)<1e-10);assert(h>0);return [Math.sign(s.h)*h,areaACD(s,h)];},
 "hinge-material-budget":s=>{const arr=Array.from({length:13},(_,h)=>areaABC(s,h)+areaACD(s,h)); const t=arr.findIndex(n=>n>s.budget)-1; assert(t>=3&&t<=8); return [t,s.budget-arr[t],arr[t+1]-s.budget];},
};
const hinge=Object.fromEntries(Object.entries(hingeChecks).map(([id,f])=>["t3-v2-hinged-panel/"+id+"/graph",(q,T)=>{
  T.require(q.course==="aa-hl","course isolation");
  T.require(q.syllabus.join()==="3.16" && q.graph.alt.includes("dashed diagonal AC"),"correct axes or view and line styles");
  return Object.fromEntries(f(q.params).map((value,index)=>["abc"[index],value]));
}]));
export default {...ferry,...hinge};
