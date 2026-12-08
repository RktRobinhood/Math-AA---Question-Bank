/* Independent Cartesian operations and geometric circle intersections. */
const key="t1-v05-argand-dial/",TAU=2*Math.PI, positive=x=>x<0?x+TAU:x;
const base=(q,T,l)=>{T.require(q.course==="aa-hl"&&q.syllabus.join()===(l===5?"1.13,3.8":"1.13")&&q.level===l&&q.calculator===(l>=4),"course and calculator scope");T.require(q.graph.alt.includes("Argand diagram")&&q.graph.shapes.some(x=>x.type==="circle"),"diagram models the same dial");};
const dot=(x,y,a,b)=>x*a+y*b,det=(x,y,a,b)=>x*b-y*a;
export default {
  [key+"read-the-radius/graph"]:(q,T)=>{base(q,T,1);const {x,y}=q.params;return {a:Math.hypot(x,y)};},
  [key+"make-a-clockwise-quarter-turn/graph"]:(q,T)=>{base(q,T,2);const {x,y}=q.params;return {a:y,b:-x};},
  [key+"compose-two-scaling-turns/graph"]:(q,T)=>{base(q,T,3);const {x,y,g,f,u,q:turn}=q.params;const j=(u+turn)*Math.PI/2;return {a:Math.hypot(x*g*f,y*g*f),b:Math.round((x*Math.cos(j)-y*Math.sin(j))*g*f),c:Math.round((x*Math.sin(j)+y*Math.cos(j))*g*f)};},
  [key+"recover-the-control-move/graph"]:(q,T)=>{base(q,T,4);const {x,y,tx,ty}=q.params;return {a:Math.hypot(tx,ty)/Math.hypot(x,y),b:positive(Math.atan2(det(x,y,tx,ty),dot(x,y,tx,ty)))};},
  [key+"filter-the-two-gate-angles/graph"]:(q,T)=>{base(q,T,5);const {x,y,k}=q.params,v=Math.sqrt(x*x+y*y-k*k);const a=[v,-v].map(z=>positive(Math.atan2(det(x,y,k,z),dot(x,y,k,z)))).sort((u,v)=>u-v);T.require(v>0&&a[1]>a[0],"two real endpoints, unique lower-half endpoint");return {a:a[0],b:a[1],c:-v};}
};
