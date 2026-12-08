/* Independent secant-limit slopes, line intersection and gameplay window. */
const key="t5-v14-mirrored-tangent-gates/";
const evalPoly=(g,x)=>g.fn.coeffs.reduce((s,v,i)=>s+v*x**i,0);
const slope=(g,x)=>(evalPoly(g,x+1)-evalPoly(g,x-1))/2;
const tangent=(g,x)=>{const a=slope(g,x);return [a,evalPoly(g,x)-a*x];};
function roots(q,T){
 const [f,g]=q.graph.functions,{h}=q.params, a=slope(f,h+1), b=slope(g,h+1);
 T.require(a*b<0&&slope(f,h)===0&&slope(g,h)===0,"oppositely sloped mirrored tracks");
 const d=1/Math.sqrt(-a*b),pts=[h-d,h+d];
 T.require(pts.every(x=>Math.abs(slope(f,x)*slope(g,x)+1)<1e-10),"both candidates are perpendicular");
 return pts;
}
function base(q,T,l){
 T.require(q.course==="ai-sl"&&q.syllabus.join()==="5.4"&&q.level===l&&q.calculator===(l!==3),"course and calculator scope");
 T.require(q.graph.alt.length>12&&q.graph.functions.length>0,"visual and text alternative");
}
export default {
 [key+"read-marked-tangent-direction/graph"]:(q,T)=>{base(q,T,1);const p=q.graph.points[0],l=q.graph.functions[1];T.require(l.dashed&&p.label==="P","tangent and mark displayed");return {a:{optionValue:Math.sign(slope(l,p.x))},b:p.x};},
 [key+"differentiate-two-mirrored-tracks/graph"]:(q,T)=>{base(q,T,2);const {h,dir}=q.params;return {a:slope(q.graph.functions[0],h+dir),b:slope(q.graph.functions[1],h+dir)};},
 [key+"follow-a-tangent-to-a-height/graph"]:(q,T)=>{base(q,T,3);const p=q.graph.points[0],[a,b]=tangent(q.graph.functions[0],p.x);return {a,b,c:(q.params.c-b)/a};},
 [key+"find-both-perpendicular-stations/graph"]:(q,T)=>{base(q,T,4);const [a,b]=roots(q,T);return {a,b};},
 [key+"test-where-the-tangents-actually-meet/graph"]:(q,T)=>{base(q,T,5);const pts=roots(q,T),{dir,edges,gateD,c}=q.params;
   const station=pts[dir>0?1:0], [[a,b],[d,e]]=q.graph.functions.map(f=>tangent(f,station));
   const cross=(e-b)/(a-d),allowed=cross>=edges[0]/gateD&&cross<=edges[1]/gateD;
   T.require(Math.abs(cross-station)>1e-3&&Math.abs(a*cross+b-c)<1e-8,"can distinguish the crossing from station");
   T.require(allowed===q.params.permitted,"chosen gate separates the cases");
   return {a:station,b:cross,c:{optionValue:allowed}};
 }
};
