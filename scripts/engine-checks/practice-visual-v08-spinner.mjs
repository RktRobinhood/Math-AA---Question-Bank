/* Verify with whole-circle fractions and enumerate practical integer radii. */
const key="t3-v08-spinner-repair/";
const fraction=(p,q)=>p/(2*q), area=(r,f)=>Math.PI*r*r*f, arc=(r,f)=>2*Math.PI*r*f;
const base=(q,T,l)=>{T.require(q.course==="aa-sl"&&q.syllabus.join()==="3.4"&&q.level===l&&q.calculator===(l>=4),"course and calculator scope");T.require(q.graph.shapes.some(s=>s.type==="arc"),"visible sector edge");};
export default {
  [key+"read-a-fraction-of-one-turn/graph"]:(q,T)=>{base(q,T,1);const {p,q:k}=q.params;return {a:360*fraction(p,k),b:fraction(p,k)};},
  [key+"curved-edge-and-painted-area/graph"]:(q,T)=>{base(q,T,2);const {p,q:k,r}=q.params,f=fraction(p,k);return {a:arc(r,f),b:area(r,f)};},
  [key+"compare-overlays-with-the-same-arc/graph"]:(q,T)=>{base(q,T,3);const {p,q:k,u}=q.params,f=fraction(p,k),l=arc(2*u,f),second=l/(2*Math.PI*3*u);T.require(Math.abs(l-arc(3*u,second))<1e-8,"identical arcs");return {a:second*2*Math.PI,b:area(3*u,second)-area(2*u,f)};},
  [key+"recover-the-overlay-from-two-measurements/graph"]:(q,T)=>{base(q,T,4);const {L,A}=q.params;const f=L*L/(4*Math.PI*A),r=L/(2*Math.PI*f);T.require(f>0&&f<1&&Math.abs(area(r,f)-A)<1e-8,"valid sector satisfies both measurements");return {a:r,b:f*2*Math.PI};},
  [key+"make-an-overlay-with-paint-and-tape-limits/graph"]:(q,T)=>{base(q,T,5);const {p,q:k,area:min,tape}=q.params,f=fraction(p,k);
    const ok=Array.from({length:64},(_,i)=>i+1).filter(r=>area(r,f)>=min&&arc(r,f)+2*r<=tape);
    T.require(ok.length>=2&&ok.at(-1)<64,"multiple feasible radii and finite maximum");
    const hi=ok.at(-1);return {a:ok[0],b:hi,c:tape-arc(hi,f)-2*hi};}
};
