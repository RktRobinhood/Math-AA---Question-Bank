/* Count owned quarter-unit strips by nearest-site assignment, not midpoint formulae. */
function areas(w,h,sites){
  const res=sites.map(()=>0);
  for(let i=0;i<4*w;i++){
    const x=(i+.5)/4,ds=sites.map(s=>Math.abs(x-s)),m=ds.indexOf(Math.min(...ds));
    res[m]+=h/4;
  }
  return res;
}
const key="t3-v04-voronoi-territory-rail/";
const base=(q,T,l)=>{T.require(q.course==="ai-sl"&&q.syllabus.join()==="3.6"&&q.level===l&&q.calculator===(l>=4),"course, exact syllabus and calculator scope");T.require(q.graph.alt.includes("No boundaries are shown.")&&q.graph.shapes.some(x=>x.type==="polygon"),"map does not supply the answer");};
export default {
  [key+"read-the-nearest-piece/graph"]:(q,T)=>{base(q,T,1);const {w,x}=q.params;return {a:Math.min(...[0,w].map(s=>Math.abs(s-x)))};},
  [key+"find-the-two-new-boundaries/graph"]:(q,T)=>{base(q,T,2);const {w,h,p}=q.params,a=areas(w,h,[0,p,w]);return {a:a[0]/h,b:(a[0]+a[1])/h};},
  [key+"measure-which-player-lost-area/graph"]:(q,T)=>{base(q,T,3);const {w,h,p}=q.params,[aa,cc]=areas(w,h,[0,w]),[a,b,c]=areas(w,h,[0,p,w]);T.require(aa-a+cc-c===b,"all new territory accounted for");return {a:aa-a,b:cc-c};},
  [key+"place-a-piece-from-a-territory-quota/graph"]:(q,T)=>{base(q,T,4);const {w,h,p}=q.params,[before]=areas(w,h,[0,w]), [after,territory]=areas(w,h,[0,p,w]);const alternatives=Array.from({length:w-1},(_,i)=>i+1).filter(x=>before-areas(w,h,[0,x,w])[0]===before-after);T.require(alternatives.length===1,"reverse quota gives a unique position");return {a:alternatives[0],b:territory};},
  [key+"choose-a-rail-position-with-two-quotas/graph"]:(q,T)=>{base(q,T,5);const {w,h,d,min,max}=q.params;const options=Array.from({length:d-1},(_,i)=>i+1).map(x=>[x,...areas(w,h,[0,x,d,w])]).filter(([,a,,dd])=>a>=min*h/2&&dd>=(w-max)*h/2);T.require(options.length>=2&&new Set(options.map(x=>x[2])).size===1,"nontrivial feasible window, invariant territory");return {a:options[0][0],b:options.at(-1)[0],c:options[0][2]};}
};
