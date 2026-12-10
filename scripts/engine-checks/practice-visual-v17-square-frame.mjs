/* Independent square differences, quadratic differentiation and 2x2 elimination. */
const k="t5-v17-changing-square-frame/";
function input(q,T,l){
 const p=q.params;
 T.require(q.course==="ai-hl"&&q.syllabus.join()==="5.9"&&q.level===l&&q.calculator===(l!==3),"exact course and calculator policy");
 T.require(p.h>0&&p.h<p.s&&q.graph.alt.includes("dashed")&&q.graph.shapes.length===10,"positive square hole and figure");
 return p;
}
const derivative=(side,v)=>((side+v)**2-(side-v)**2)/2;
export default {
 [k+"find-frame-area/graph"]:(q,T)=>{const s=input(q,T,1);return {a:(s.s-s.h)*(s.s+s.h)};},
 [k+"rate-with-fixed-hole/graph"]:(q,T)=>{const s=input(q,T,2),a=derivative(s.s,s.u);return {a,b:a};},
 [k+"combine-signed-area-rates/graph"]:(q,T)=>{const s=input(q,T,3),a=derivative(s.h,s.v);return {a,b:derivative(s.s,s.u)-a};},
 [k+"infer-a-side-rate-from-area/graph"]:(q,T)=>{const s=input(q,T,4),a=derivative(s.s,s.u);return {a,b:(a-s.obs)/(2*s.h)};},
 [k+"separate-two-unknown-side-rates/graph"]:(q,T)=>{const s=input(q,T,5),a=s.edge/4;
  const outer=(s.area+2*s.h*a)/(2*(s.s+s.h)), hole=(2*s.s*a-s.area)/(2*(s.s+s.h));
  T.require(Math.abs(derivative(s.s,outer)-derivative(s.h,hole)-s.area)<1e-8,"area sensor reconstructs");
  T.require(outer>0&&hole!==0,"generated nondegenerate rates");
  return {a,b:outer,c:hole};
 }
};
