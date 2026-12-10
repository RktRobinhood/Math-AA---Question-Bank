/* Compare coordinates and solve the expanded track quadratic independently. */
const K="t2-v2-raised-gate/";
function base(q,T,l){
 const s=q.params; T.require(q.course==="aa-sl"&&q.syllabus.join()==="2.10,2.6"&&q.level===l&&!q.calculator,"course/level policy");
 T.require(s.L<s.c&&s.c<s.R&&s.c-s.L<s.R-s.c,"left edge is closer to the top");
 return s;
}
const evt=(q,x)=>{const [a,b,c]=q.graph.functions[0].fn.coeffs,[d,e]=q.graph.functions[1].fn.coeffs;return ((c*x+b-e)*x+a-d);};
function roots(q,h){
 const [a,b,c]=q.graph.functions[0].fn.coeffs,[d,e]=q.graph.functions[1].fn.coeffs;
 const D=(b-e)**2-4*c*(a-d-h);
 return [(-b+e+Math.sqrt(D))/(2*c),(-b+e-Math.sqrt(D))/(2*c)];
}
export default {
 [K+"read-marked-rail-end/graph"]:(q,T)=>{const s=base(q,T,1);return {a:q.graph.points[s.which==="left"?0:1].x};},
 [K+"check-a-contact-candidate/graph"]:(q,T)=>{const s=base(q,T,2);return {a:evt(q,s.x)};},
 [K+"filter-contacts-by-rail-ends/graph"]:(q,T)=>{const s=base(q,T,3),[a,b]=roots(q,s.h0);T.require(a<s.L&&b===s.R,"one extended and one physical intersection");return {a,b};},
 [K+"lift-to-an-edge-contact/graph"]:(q,T)=>{const s=base(q,T,4),a=evt(q,s.L);return {a,b:roots(q,a)[1]};},
 [K+"classify-two-distinct-contacts/graph"]:(q,T)=>{const s=base(q,T,5),[_,m0,m2]=q.graph.functions[0].fn.coeffs,[__,m1]=q.graph.functions[1].fn.coeffs;
  const a=evt(q,(m1-m0)/(2*m2)),b=evt(q,s.L);
  function n(h){return roots(q,h).filter((x,i,rs)=>Number.isFinite(x)&&(i===0||x!==rs[0])&&(s.leftOpen?x>s.L:x>=s.L)&&x<=s.R).length;}
  T.require(n(a)===1&&n((a+b)/2)===2&&n(b)===(s.leftOpen?1:2),"proper interval topology");
  return {a,b,c:{optionValue:n(b)===2?0:1}};
 }
};
