/* Independent closed form of the Euler recurrence, not a continuous solution. */
const key="t5-v19-euler-cooling-band/";
function get(q,T,l){
 const s=q.params;
 T.require(q.course==="ai-hl"&&q.syllabus.join()==="5.16"&&q.level===l&&q.calculator===(l!==3),"exact course and calculator policy");
 T.require(s.start-s.room===s.gap&&q.graph.alt.includes("Temperature reference"),"positive temperature gap and labelled stimulus");
 return s;
}
const estimate=(s,k,step,n)=>s.room+s.gap*(1-k*step)**n;
export default {
 [key+"read-initial-cooling-rate/graph"]:(q,T)=>{const s=get(q,T,1);return {a:s.slow/10*(s.room-s.start)};},
 [key+"take-one-euler-step/graph"]:(q,T)=>{const s=get(q,T,2),k=s.slow/10;return {a:k*(s.room-s.start),b:estimate(s,k,s.step,1)};},
 [key+"recompute-rate-at-second-row/graph"]:(q,T)=>{const s=get(q,T,3);return {a:estimate(s,1/s.kden,1,1),b:estimate(s,1/s.kden,1,2)};},
 [key+"compare-coarse-and-fine-estimates/graph"]:(q,T)=>{const s=get(q,T,4),k=s.slow/10,a=estimate(s,k,1,s.n),b=estimate(s,k,.5,2*s.n);T.require(b>a,"fine prediction is warmer in this model");return {a,b,c:b-a};},
 [key+"certify-across-two-model-settings/graph"]:(q,T)=>{const s=get(q,T,5),a=estimate(s,s.fast/10,.5,2*s.n),b=estimate(s,s.slow/10,.5,2*s.n);
   T.require(a<b&&s.limit>s.room&&[a,b].every(v=>(v<=s.limit)===(Number(v.toPrecision(3))<=s.limit)),"threshold is coherent and rounding cannot change the decision");
   return {a,b,c:{optionValue:b<=s.limit?0:a<=s.limit?1:2}};
 }
};
