/* Independent Simpson integration of the actual washer areas. */
const key="t5-v18-token-mould/";
function check(q,T,l){
 const s=q.params; T.require(q.course==="ai-hl"&&q.syllabus.join()==="5.12"&&q.level===l&&q.calculator===(l!==3),"exact course and calculator policy");
 T.require(s.w>0&&s.h>0&&q.graph.alt.includes("Triangle"),"positive region and a labelled graph");return s;
}
function simpson(len,f){return len*(f(0)+4*f(len/2)+f(len))/6;}
const horizontal=(s,a)=>simpson(s.w,x=>(a+s.h*(s.w-x)/s.w)**2-a*a);
const vertical=s=>simpson(s.h,y=>(s.w*(s.h-y)/s.h)**2);
export default {
 [key+"pick-slice-radius/graph"]:(q,T)=>{const s=check(q,T,1);return {a:s.vertical?s.w:s.h};},
 [key+"read-interior-disc/graph"]:(q,T)=>{const s=check(q,T,2),a=(s.h/4)*(4-s.n);return {a,b:a**2};},
 [key+"compare-axis-volumes/graph"]:(q,T)=>{const s=check(q,T,3),a=horizontal(s,0),b=a/vertical(s);return {a,b};},
 [key+"integrate-an-offset-washer/graph"]:(q,T)=>{const s=check(q,T,4);T.require(q.graph.alt.includes("dashed")&&s.a>0,"offset lies below the entire region");return {a:(s.h+2*s.a)/2,b:Math.PI*horizontal(s,s.a)};},
 [key+"match-volumes-then-test-a-shift/graph"]:(q,T)=>{const s=check(q,T,5),a=vertical(s),b=(a-horizontal(s,0))/(horizontal(s,1)-horizontal(s,0));
   const revised=b+s.sign*s.a,delta=horizontal(s,revised)-a;
   T.require(revised>0&&Math.abs(horizontal(s,b)-a)<1e-8,"positive offset and matching nominal volumes");
   return {a,b,c:Math.abs(delta)*Math.PI,d:{optionValue:Math.sign(delta)}};
 }
};
