/* Independent sign and eigenvalue checks using the characteristic polynomial. */
const key="t5-v20-resource-portrait/";
function get(q,T,l){
 const s=q.params; T.require(q.course==="ai-hl"&&q.syllabus.join()==="5.17"&&q.level===l&&q.calculator===(l!==3),"exact course and calculator policy");
 T.require(s.q>0&&s.p*s.p!==s.q*s.q&&q.graph.alt.includes("Phase portrait"),"non-singular model with labelled portrait");
 return s;
}
function roots(s){const tr=2*s.p,det=s.p*s.p-s.q*s.q,D=Math.sqrt(tr*tr-4*det);return [(tr-D)/2,(tr+D)/2];}
export default {
 [key+"read-motion-at-marked-state/graph"]:(q,T)=>{const s=get(q,T,1);const [sigma,mu]=roots(s),sum=mu*(s.x+s.y),diff=sigma*(s.x-s.y),a=(sum+diff)/2,b=(sum-diff)/2;
  T.require(a!==0&&b!==0,"arrow is not axis aligned");
  return {a:{optionValue:b>0?(a>0?0:1):(a>0?2:3)}};
 },
 [key+"evaluate-two-component-rates/graph"]:(q,T)=>{const s=get(q,T,2),[sigma,mu]=roots(s),sum=mu*(s.x+s.y),diff=sigma*(s.x-s.y);return {a:(sum+diff)/2,b:(sum-diff)/2};},
 [key+"read-rates-on-two-diagonals/graph"]:(q,T)=>{const s=get(q,T,3),[b,a]=roots(s);return {a,b};},
 [key+"find-nullcline-and-classify/graph"]:(q,T)=>{const s=get(q,T,4),[lo,b]=roots(s);return {a:(b+lo)/(lo-b),b,c:{optionValue:b*lo<0?1:b>0?2:0},d:Math.log(b>0?s.factor:1/s.factor)/b};},
 [key+"restore-along-stable-diagonal/graph"]:(q,T)=>{const s=get(q,T,5),[lo,a]=roots(s),y=s.y,x=s.x, determinant=s.p*s.p-s.q*s.q;
  T.require(determinant<0&&a>0&&lo<0,"one eigendirection grows and one decays");
  const b=s.axis===0?y*(lo-s.p)/s.q-x:x*(lo-s.p)/s.q-y;
  const shifted=s.axis===0?[x+b+s.error,y]:[x,y+b+s.error];
  T.require(b!==0&&Math.abs(shifted[0]+shifted[1])===Math.abs(s.error),"nominal adjustment cancels growing component");
  return {a,b,c:{optionValue:shifted[0]+shifted[1]>0?0:1}};
 }
};
