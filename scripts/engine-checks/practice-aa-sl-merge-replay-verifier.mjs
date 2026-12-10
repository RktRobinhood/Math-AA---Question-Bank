/* Independent reconstruction by bulk pair merges and enumerating feasible tile counts. */
function score(a,b,c,target){
  const n=[a,b,c];
  let total=0;
  for(let size=2,i=0;size<=target;size*=2,i++){
    const count=n[i]||0;
    if(size===target)return count===1?total:null;
    if(count%2)return null;
    n[i+1]=(n[i+1]||0)+count/2;
    total+=count*size;
  }
}
function verify(q,test){
  const {T,S,count}=q.params, candidates=[];
  test.require(q.course==="aa-sl"&&!q.calculator&&q.table.rows.length===3,"AA SL entry and complete replay record");
  test.require(q.graph.alt.includes("adds 8 points")&&q.graph.shapes.filter(x=>x.type==="polygon").length===3
    &&q.graph.shapes.some(x=>x.type==="text"&&x.text==="Score +8"),"merge figure depicts the rule without exposing an answer");
  for(let eight=0;eight<=(q.level===4?0:T/8);eight++){
    for(let four=0;4*four+8*eight<=T;four++){
      const two=(T-4*four-8*eight)/2;
      if(score(two,four,eight,T)===S)candidates.push({eight,four,two,n:eight+four+two});
    }
  }
  const k=Math.log2(T), baseline=score(T/2,0,0,T);
  if(q.level===4){
    test.require(candidates.length===1,"exactly one feasible exam replay");
    return {a:k,b:baseline,c:candidates[0].four,d:candidates[0].two};
  }
  const counts=candidates.map(x=>x.n), chosen=candidates.filter(x=>x.n===count);
  test.require(candidates.length>=2&&chosen.length===1,"points ambiguous; tile count uniquely resolves");
  const x=chosen[0];
  return {a:k,b:baseline,c:Math.min(...counts),d:Math.max(...counts),f:x.eight,g:x.four,h:x.two};
}
export default {
  "t1-merge-replay/recover-two-tile-counts/table": verify,
  "t1-merge-replay/resolve-a-merge-audit/table": verify
};
