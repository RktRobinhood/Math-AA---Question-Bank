/* Exhaustive edge subsets; verify connectedness and degrees independently. */
const key="t3-v10-rail-network-repair/", current=[[0,1],[1,2],[3,4],[4,5],[6,7],[7,8]];
const all=[[0,3],[0,5],[2,3],[2,5],[0,6],[0,8],[2,6],[2,8],[3,6],[3,8],[5,6],[5,8]];
function graph(n,extra=[]){
 const a=Array.from({length:3*n},()=>[]);
 for(const [x,y] of [...current.slice(0,2*n),...extra]){a[x].push(y);a[y].push(x);}
 const seen=new Set([0]);for(const x of seen)for(const y of a[x])seen.add(y);
 return {degree:a.map(ns=>ns.length),visited:seen.size};
}
function subsets(n,costs){
 const k=n===2?4:12,list=[];
 for(let mask=0;mask<(1<<k);mask++){
  const take=all.slice(0,k).map((_,i)=>i).filter(i=>mask&(1<<i));
  if(take.length!==n)continue;
  const g=graph(n,take.map(i=>all[i]));
  if(g.visited===3*n&&g.degree.every(d=>d===2))list.push({take,cost:take.reduce((z,i)=>z+costs[i],0)});
 }
 return list;
}
const base=(q,T,l)=>{T.require(q.course==="ai-hl"&&q.syllabus.join()==="3.14"&&q.level===l&&q.calculator===(l>=4),"course and calculator scope");T.require(q.graph.alt.includes("separate rows"),"diagram communicates unlinked paths");};
export default {
  [key+"count-the-existing-links-at-a-junction/graph"]:(q,T)=>{base(q,T,1);return {a:graph(2).degree[q.params.v]};},
  [key+"join-two-rows-with-one-link/graph"]:(q,T)=>{base(q,T,2);const g=graph(2,[all[q.params.e]]);return {a:g.degree.filter(v=>v===1).length,b:g.visited};},
  [key+"enumerate-two-row-repairs/graph"]:(q,T)=>{base(q,T,3);const x=subsets(2,q.params.costs);return {a:x.length,b:x.filter(v=>!v.take.includes(q.params.e)).length};},
  [key+"compare-the-cost-of-two-repairs/graph"]:(q,T)=>{base(q,T,4);const x=subsets(2,q.params.costs);T.require(q.table.rows.length===4,"all editable costs displayed");return {a:Math.min(...x.filter(v=>v.take.includes(0)).map(v=>v.cost)),b:Math.min(...x.map(v=>v.cost))};},
  [key+"repair-three-rows-under-a-budget/graph"]:(q,T)=>{base(q,T,5);const x=subsets(3,q.params.costs),b=Math.min(...x.map(v=>v.cost));T.require(x.length===8&&q.table.rows.length===12,"all repair sets and candidate costs accounted for");return {a:x.length,b,c:q.params.allowance};}
};
