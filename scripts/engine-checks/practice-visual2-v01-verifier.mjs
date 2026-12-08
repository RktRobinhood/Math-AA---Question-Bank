/* Independent least squares on original and transformed observations. */
const K="t4-v2-scoreboard-axes/";
function fit(data) {
 const n=data.length,x=data.reduce((sum,p)=>sum+p[0],0),y=data.reduce((sum,p)=>sum+p[1],0);
 const m=(n*data.reduce((sum,p)=>sum+p[0]*p[1],0)-x*y)/(n*data.reduce((sum,p)=>sum+p[0]**2,0)-x*x);
 return [m,(y-m*x)/n];
}
function base(q,T,l) {
 T.require(q.course==="aa-sl"&&q.syllabus.join()===(l>=3?"4.4,2.1":"4.4")&&q.calculator===false&&q.level===l,"AA SL scope");
 T.require(q.graph.points.length===4,"scatter plot visible");
 return q.params;
}
const moved=s=>s.pts.map(([x,y])=>[s.k*x+s.ox,y/2+s.oy]);
const at=(p,x)=>p[0]*x+p[1];
export default {
 [K+"read-scoreboard-position/graph"]:(q,T)=>{base(q,T,1);const p=q.graph.points.find(p=>p.label==="P");return {a:p.x,b:p.y};},
 [K+"interpret-fitted-rate/graph"]:(q,T)=>{const s=base(q,T,2),p=fit(s.pts);return {a:s.d*p[0],b:at(p,s.mean)};},
 [K+"rebuild-fit-before-rescaling/graph"]:(q,T)=>{const s=base(q,T,3),p=fit(s.pts);return {a:p[0],b:at(p,s.h)};},
 [K+"rescale-fitted-score-axes/graph"]:(q,T)=>{const s=base(q,T,4),[a,b]=fit(moved(s));return {a,b};},
 [K+"audit-rescaled-fit-and-threshold/graph"]:(q,T)=>{const s=base(q,T,5),r=moved(s),[m,k]=fit(r),lo=r[0][0],hi=r.at(-1)[0];
  const b=(s.cut-k)/m, position=Math.abs(b-lo)<1e-8||Math.abs(b-hi)<1e-8?"boundary":b<lo||b>hi?"outside":"inside";
  T.require(Math.abs(m-s.ax)<1e-8&&Math.abs(k-s.by)<1e-8,"fitted conversion matches direct regression");
  return {a:{optionValue:"true"},b,c:{optionValue:position}};
 }
};
