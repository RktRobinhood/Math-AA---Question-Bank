const solve=(edges,w,cost)=>{
  let min=Infinity, count=0,withChange=false;
  for(let m=1;m<(1<<edges.length);m++){
    const own=edges.map((_,i)=>i).filter(i=>m&(1<<i));
    if(own.length!==3)continue;
    const visited=new Set([edges[0][0]]);
    for(let i=0;i<4;i++)for(const j of own){
      const [a,b]=edges[j];
      if(visited.has(a)||visited.has(b)){visited.add(a);visited.add(b);}
    }
    if(visited.size!==4)continue;
    const c=own.reduce((a,j)=>a+(j===3?cost:w[j]),0);
    if(c<min){min=c;count=0;withChange=false;}
    if(c===min){count++;withChange||=own.includes(3);}
  }
  return{min,count,withChange};
};
export default{
  "t3-ai-graph-algorithms/mst-tie-and-switch/table":(q,T)=>{
    const {edges,w,low,high}=q.params;
    const threshold=Array.from({length:Math.max(...w)+5},(_,i)=>i+1).filter(t=>solve(edges,w,t).withChange).at(-1);
    const original=solve(edges,w,high),alt=solve(edges,w,low),tie=solve(edges,w,threshold);
    T.require(original.count===1&&!original.withChange,"the changed link is absent at the original price");
    T.require(alt.count===1&&alt.withChange&&alt.min<original.min,"strictly cheaper new tree below threshold");
    T.require(tie.count===2&&tie.min===original.min&&!solve(edges,w,threshold+1).withChange,"two minimizers at a single integer boundary");
    return{a:original.min,b:threshold,c:tie.count,d:{optionValue:"one-different"},e:alt.min};
  }
};
