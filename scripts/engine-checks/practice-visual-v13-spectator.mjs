/* Pairwise differences yield r and slope without the generator's centered sums. */
const key="t4-v13-spectator-point/";
function model(data,at){
 let dx2=0,dy2=0,dxdy=0,B=0;
 for(const [i,[x,y]] of data.entries())for(const [u,v] of data.slice(i+1)){
   dx2+=(u-x)**2;dy2+=(v-y)**2;dxdy+=(u-x)*(v-y);
 }
 const a=dxdy/dx2;
 for(const [x,y] of data)B+=y-a*x;
 return {a,estimate:B/data.length+a*at,r:dxdy/Math.sqrt(dx2*dy2)};
}
function base(q,T,l){
 T.require(q.course==="ai-sl"&&q.syllabus.join()==="4.4"&&q.level===l&&q.calculator===(l!==3),"course and calculator scope");
 T.require(q.graph.points.every((p,i)=>p.x===q.params.data[i][0]&&p.y===q.params.data[i][1]),"plot and recorded data match");
}
export default {
 [key+"read-a-marked-game-result/graph"]:(q,T)=>{base(q,T,1);const {data,mark}=q.params;T.require(q.graph.points.filter(p=>p.label==="P").length===1&&q.graph.points[mark].label==="P","exact requested point is tagged");return {a:data[mark][0],b:data[mark][1]};},
 [key+"measure-and-interpret-pearson/graph"]:(q,T)=>{base(q,T,2);const m=model(q.params.data,1);return {a:m.r,b:{optionValue:Math.sign(m.r)+1}};},
 [key+"fit-and-interpret-score-per-round/graph"]:(q,T)=>{base(q,T,3);const m=model(q.params.data,q.params.target);return {a:m.a,b:m.estimate};},
 [key+"separate-correlation-from-prediction/graph"]:(q,T)=>{base(q,T,4);const {data,target,alternatives,report}=q.params;
   const old=model(data,target),m=model([...data,alternatives[report]],target);
   T.require(m.r!==old.r&&target>=data[0][0]&&target<=data.at(-1)[0],"r changes, interpolated target");
   return {a:m.r,b:m.estimate,c:m.estimate-old.estimate};},
 [key+"choose-the-verifiable-cutoff-decision/graph"]:(q,T)=>{base(q,T,5);const {data,target,alternatives,cutoff}=q.params;
   const vals=alternatives.map(p=>model([...data,p],target).estimate);
   T.require(Math.min(...vals)<cutoff&&cutoff<Math.max(...vals),"competing observations truly change the decision");
   T.require(vals.every(v=>Number(v.toPrecision(3))!==cutoff&&(Number(v.toPrecision(3))>cutoff)===(v>cutoff)),"display rounding cannot flip conclusion");
   return {a:vals[0],b:vals[1],c:{optionValue:vals[0]>cutoff?"A":"B"}};
 }
};
