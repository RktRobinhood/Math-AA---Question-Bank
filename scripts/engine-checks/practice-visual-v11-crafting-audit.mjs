/* Exhaustive integer inventory search and independent determinant for the real-valued report. */
const key="t1-v11-crafting-scoreboard-audit/";
const dot=(u,v)=>u.reduce((s,x,i)=>s+x*v[i],0);
const det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);
const cramer=(m,tot,j)=>det(m.map((row,i)=>row.map((v,k)=>j===k?tot[i]:v)))/det(m);
function feasible(rows,tot,lo=0,hi=tot[0]){
  const members=[];
  for(let a=0;a<=tot[0];a++)for(let b=0;b<=tot[0];b++)for(let c=lo;c<=hi;c++){
    const v=[a,b,c];if(tot.every((n,i)=>n===dot(rows[i],v)))members.push(v);
  }
  return members;
}
function base(q,T,l){
  T.require(q.course==="aa-hl"&&q.syllabus.join()==="1.16"&&q.level===l&&q.calculator===(l>=4),"course and calculator scope");
  T.require(det(q.params.rows)!==0,"unique real solution");
  T.require(q.graph.alt.includes("Row 1: 1 circle")&&q.graph.alt.includes("diamond"),"diagram also represented in alt text");
}
export default {
  [key+"read-a-scoring-equation/graph"]:(q,T)=>{base(q,T,1);const {rows,totals}=q.params;return {a:{optionValue:"$a+2b+"+rows[2][2]+"c="+totals[2]+"$"}};},
  [key+"eliminate-from-two-score-reports/graph"]:(q,T)=>{base(q,T,2);const {rows,totals}=q.params;
    const v=feasible(rows,totals.slice(0,2));T.require(v.length>1&&new Set(v.map(([a,b,c])=>a+":"+Number(b+c))).size===1,"two reports fix only circle and combined score");
    return {a:v[0][0],b:v[0][1]+v[0][2]};},
  [key+"solve-the-three-score-reports/graph"]:(q,T)=>{base(q,T,3);const {rows,totals}=q.params;const v=feasible(rows,totals);T.require(v.length===1,"one permitted solution");return {a:v[0][0],b:v[0][2],c:v[0][1]};},
  [key+"audit-a-reported-total/graph"]:(q,T)=>{base(q,T,4);const {rows,totals,r}=q.params;const t=[...totals.slice(0,2),r], c=cramer(rows,t,2);
    const matches=feasible(rows,t);T.require(matches.length===(c>=0&&Number.isInteger(c)?1:0),"audit status agrees with inventory enumeration");
    return {a:c,b:{optionValue:c<0?2:Number.isInteger(c)?0:1}};},
  [key+"compare-possible-scoreboard-corrections/graph"]:(q,T)=>{base(q,T,5);const {rows,totals,lo,hi,options}=q.params;
    const fits=options.filter(r=>feasible(rows,[...totals.slice(0,2),r],lo,hi).length);T.require(new Set(options).size===4&&q.graph.alt.includes("points to be checked"),"four distinct proposed totals and no misleading row total");
    return {a:fits.length,b:Math.max(0,...fits.flatMap(r=>feasible(rows,[...totals.slice(0,2),r],lo,hi).map(v=>v[1])))};}
};
