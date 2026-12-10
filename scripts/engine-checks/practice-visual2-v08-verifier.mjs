const K="t3-v2-lift-handoff/";
const disp=(b,a)=>b.map((x,i)=>x-a[i]);
const cross=(u,v)=>u[0]*v[1]-u[1]*v[0];
function basic(q,T,n){T.require(q.course==="aa-hl"&&q.level===n&&!q.calculator&&q.table.rows.length===4&&q.graph.shapes.length===6,"AA HL plan and four full coordinates");return q.params;}
function crossing(s,T){
 const [a,b,c,d]=s.end,u=disp(b,a),v=disp(d,c),w=disp(c,a);
 const t=cross(w,v)/cross(u,v),r=cross(w,u)/cross(u,v);
 T.require(t>0&&t<1&&r>0&&r<1,"one crossing inside both overhead segments");
 return {t,r,zA:Math.round(a[2]+t*u[2]),zC:Math.round(c[2]+r*v[2])};
}
export default {
 [K+"read-a-route-endpoint/graph"]:(q,T)=>{const s=basic(q,T,1);return {a:s.end[s.i][2]};},
 [K+"calculate-a-route-displacement/graph"]:(q,T)=>{const s=basic(q,T,2),i=2*s.rail,v=disp(s.end[i+1],s.end[i]);return {a:v[0],b:v[2]};},
 [K+"check-a-map-crossing-in-space/graph"]:(q,T)=>{const c=crossing(basic(q,T,3),T);return {a:c.zA,b:c.zC,c:{optionValue:Number(c.zA===c.zC)}};},
 [K+"schedule-a-handoff-on-crossing-rails/graph"]:(q,T)=>{const s=basic(q,T,4),c=crossing(s,T),a=s.aStart+Math.round(c.t*s.p*s.ca);T.require(c.zA===c.zC,"rails intersect in space");return {a,b:a-Math.round(c.r*s.q*s.cb)};},
 [K+"distinguish-height-and-clock-faults/graph"]:(q,T)=>{const s=basic(q,T,5),c=crossing(s,T),a=Math.round(c.r*s.q*s.cb),aa=Math.round(c.t*s.p*s.ca)+s.aStart;
  return {a,b:{optionValue:c.zA!==c.zC?"height":a+s.bStart===aa?"meet":"clock"},c:c.zA-c.zC};
 }
};
