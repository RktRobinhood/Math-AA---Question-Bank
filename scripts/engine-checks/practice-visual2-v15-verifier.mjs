const K="t5-v2-survey-check/";
function basic(q,T,n){
  T.require(q.course==="ai-sl"&&q.syllabus.join()==="5.8"&&q.level===n,"AI SL equal-width trapezoids");
  const {h,w}=q.params;
  T.require(q.graph.points.every((p,i)=>p.x===i*w&&p.y===h[i]),"values supplied by the diagram");
  return q.params;
}
const estimate=(p,a,b)=>p.slice(a,b).reduce((s,z,i)=>s+(p[a+i+1].x-z.x)*(p[a+i+1].y+z.y)/2,0);
export default {
 [K+"read-the-stake-spacing/graph"]:(q,T)=>{const s=basic(q,T,1);return {a:q.graph.points[s.i+1].x-q.graph.points[s.i].x};},
 [K+"estimate-one-survey-strip/graph"]:(q,T)=>{const s=basic(q,T,2);return {a:estimate(q.graph.points,s.i,s.i+1)};},
 [K+"compare-half-survey-estimates/graph"]:(q,T)=>{basic(q,T,3);const p=q.graph.points;return {a:estimate(p,0,4),b:Math.abs(estimate(p,0,2)-estimate(p,2,4))};},
 [K+"audit-a-corrected-reading/graph"]:(q,T)=>{
  const s=basic(q,T,4),p=q.graph.points;
  const sol=Array.from({length:50},(_,i)=>i).filter(y=>estimate(p.map((k,j)=>({...k,y:j===s.i?y:k.y})),0,4)===s.fixed);
  T.require(sol.length===1,"one attainable corrected width");return {a:sol[0],b:100*s.fixed/estimate(p,0,4)};
 },
 [K+"identify-the-unlabelled-correction/graph"]:(q,T)=>{
  const s=basic(q,T,5),p=q.graph.points;
  if(s.mode==="choose-report"){
   const winning=["ABCDE"[s.a],"ABCDE"[s.b]].join(" to ");
   T.require(q.parts.slice(1).every(p=>!p.prompt.includes(winning)&&p.prompt.includes("report you identified in part (a)")),"student follow-ups do not give away the winning report");
   T.require(q.parts[0].answer.options.includes(winning)&&q.parts[0].working.some(x=>x.includes(winning)),"winner only named in neutral choices and explanation");
   const after=j=>p.map((k,i)=>({...k,y:k.y+(j===i?s.delta:0)})), B=after(1),D=after(3);
   const report=(a,b)=>[B,D].map(x=>estimate(x,a,b));
   const candidates=[[0,4],[1,3],[s.a,s.b]].map(([a,b])=>report(a,b));
   T.require(candidates[0].every(v=>v===s.whole)&&candidates[1][0]===candidates[1][1],"existing and short reports are ambiguous");
   const good=candidates.map(([a,b],i)=>a!==b?i:-1).filter(i=>i>=0);
   T.require(good.length===1,"exactly one report resolves both suspects");
   return {a:{optionValue:good[0]},b:candidates[good[0]][0],c:candidates[good[0]][1]};
  }
  const sol=p.map((_,j)=>p.map((k,i)=>({...k,y:k.y+(j===i?s.delta:0)})))
    .map((a,i)=>estimate(a,0,4)===s.areaAll&&estimate(a,s.a,s.b)===s.areaPart?i:-1).filter(i=>i>=0);
  T.require(sol.length===1,"reports identify exactly one stake");return {a:s.areaAll-estimate(p,0,4),b:s.areaPart-estimate(p,s.a,s.b),c:{optionValue:sol[0]}};
 }
};
