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
const visible = text => Array.from(text.matchAll(/([A-F]) to ([A-F])/g), m => [m[1].charCodeAt(0)-65,m[2].charCodeAt(0)-65]);
const same = ([a,b],[x,y]) => a===x && b===y || a===y && b===x;

export default {
  [key+"count-the-existing-links-at-a-junction/graph"]:(q,T)=>{base(q,T,1);return {a:graph(q.params.rows).degree[q.params.v]};},
  [key+"join-two-rows-with-one-link/graph"]:(q,T)=>{
    base(q,T,2);
    const links=visible(q.stem);
    T.require(links.length===1 && links[0][0]<3 && links[0][1]>=3,"one visible link joins the rows");
    const g=graph(2,links);
    return {a:g.degree.filter(v=>v===1).length,b:g.visited};
  },
  [key+"enumerate-two-row-repairs/graph"]:(q,T)=>{
    base(q,T,3);
    const initial=visible(q.stem), next=visible(q.parts[1].prompt);
    T.require(initial.length<=1 && next.length===1 && !initial.some(e=>same(e,next[0])),"two distinct closure states");
    T.require([...initial,...next].every(e=>all.slice(0,4).some(c=>same(e,c))),"closure refers to a possible endpoint link");
    const count=banned=>subsets(2,[0,0,0,0]).filter(v=>v.take.every(i=>!banned.some(e=>same(all[i],e)))).length;
    return {a:count(initial),b:count([...initial,...next])};
  },

  [key+"compare-the-cost-of-two-repairs/graph"]:(q,T)=>{base(q,T,4);const x=subsets(2,q.params.costs);T.require(q.table.rows.length===4,"all editable costs displayed");return {a:Math.min(...x.filter(v=>v.take.includes(0)).map(v=>v.cost)),b:Math.min(...x.map(v=>v.cost))};},
  [key+"repair-three-rows-under-a-budget/graph"]:(q,T)=>{base(q,T,5);const x=subsets(3,q.params.costs),b=Math.min(...x.map(v=>v.cost));T.require(x.length===8&&q.table.rows.length===12,"all repair sets and candidate costs accounted for");return {a:x.length,b,c:q.params.allowance};}
};
