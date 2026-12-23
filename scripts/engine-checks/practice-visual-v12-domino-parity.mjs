/* Check board topology by exhaustive matching, independently of the generator's counts. */
const key="t1-v12-domino-parity/";
const adj=([x,y],[a,b])=>Math.abs(x-a)+Math.abs(y-b)===1;
const eq=(a,b)=>a.join()===b.join();
function count(cells){
  if(!cells.length)return 1;
  const [a,...rest]=cells;
  return rest.reduce((k,b,j)=>k+(adj(a,b)?count(rest.filter((_,i)=>j!==i)):0),0);
}
function base(q,T,l){
  T.require(q.course==="aa-sl"&&q.syllabus.join()==="1.6"&&q.level===l&&!q.calculator,"course and calculator scope");
  T.require(q.graph.alt.includes("Squares with filled dots")&&q.graph.alt.includes("Squares with open dots"),"both dot classes described");
}
function totals(cells,flip){const a=cells.filter(([x,y])=>(x+y+flip)%2===0).length;return [a,cells.length-a];}
export default {
  [key+"count-the-two-dot-classes/graph"]:(q,T)=>{base(q,T,1);const [a,b]=totals(q.params.cells,q.params.flip);return {a,b};},
  [key+"track-the-domino-invariant/graph"]:(q,T)=>{base(q,T,2);const {cells,flip,n}=q.params,[a,b]=totals(cells,flip);
    const available=cells.flatMap(p=>cells.filter(x=>adj(p,x)).map(x=>totals([p,x],flip)));
    T.require(available.every(p=>p.join()==="1,1")&&Math.min(a,b)>=n,"every eligible adjacent pair has opposite dots");
    let left=cells.slice(),used=0;
    for(const p of cells){const mate=left.find(x=>adj(p,x));if(left.some(x=>eq(x,p))&&mate){left=left.filter(x=>!eq(x,p)&&!eq(x,mate));used++;}}
    T.require(used>=n,"the stated number of placements is feasible");
    return {a:1,b:b-n};},
  [key+"prove-the-unequal-board-impossible/graph"]:(q,T)=>{base(q,T,3);const [a,b]=totals(q.params.cells,q.params.flip);
    T.require(a!==b&&count(q.params.cells)===0,"unequal dots and no perfect cover");return {a:Math.min(a,b)};},
  [key+"compare-the-corner-decisions/graph"]:(q,T)=>{base(q,T,4);const {cells,at:corner}=q.params,[x,y]=corner,n=cells.length/2;T.require((x===0||x===n-1)&&y<2&&q.stem.includes(" in the "+(y?"top":"bottom")+"-"+(x?"right":"left")+" corner"),"A is in the stated corner");
    const after=(p)=>count(cells.filter(x=>!eq(x,corner)&&!eq(x,p)));
    return {a:after([x,1-y]),b:after([x?x-1:1,y]),c:count(cells)};},
  [key+"refute-balance-then-repair/graph"]:(q,T)=>{base(q,T,5);const {cells,candidates,flip,active}=q.params,[a,b]=totals(cells,flip);
    const named=label=>cells.find(x=>active[x.join()]===label), p=named("A"), c=named("C");
    const neigh=(x,board=cells)=>board.filter(y=>adj(x,y));
    function edgeCount(board){
      const edges=[];
      for(let i=0;i<board.length;i++)for(let j=i+1;j<board.length;j++)if(adj(board[i],board[j]))edges.push((1<<i)|(1<<j));
      const all=(1<<board.length)-1;
      function choose(i,used){
        if(used===all)return 1;
        if(i===edges.length)return 0;
        return choose(i+1,used)+((used&edges[i])===0?choose(i+1,used|edges[i]):0);
      }
      return choose(0,0);
    }
    T.require(a===b&&edgeCount(cells)===0&&neigh(p).length===1&&neigh(c).length===1&&eq(neigh(p)[0],neigh(c)[0]),"balanced obstruction with two leaves forced onto one square");
    const shared=neigh(p)[0], out=candidates.map(x=>{
      const repaired=cells.filter(y=>!eq(y,p)).concat([x]);
      T.require(neigh(c,repaired).length===1&&eq(neigh(c,repaired)[0],shared),"the first pair in the worked repair is forced");
      return edgeCount(repaired);
    });
    T.require(!eq(candidates[0],candidates[1])&&candidates.every(x=>!cells.some(y=>eq(x,y))&&totals([x,p],flip).includes(2))&&out.every(n=>n>=1&&n<=4),"two distinct parity-preserving repairs with feasible covers");
    return {a:{optionValue:active[shared.join(",")]},b:out[0],c:out[1]};}
};
