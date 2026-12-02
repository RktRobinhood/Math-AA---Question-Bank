export default {
  "t1-arithmetic-sequence/two-omitted-records-with-gap/words": (q,T)=>{
    const {n,d,first,gap,observed}=q.params;
    const values=Array.from({length:n},(_,k)=>first+k*d);
    const total=values.reduce((s,v)=>s+v,0), pairs=[];
    for(let i=0;i<values.length;i++)for(let j=i+1;j<values.length;j++){
      if(total-values[i]-values[j]===observed)pairs.push([i+1,j+1]);
    }
    const matches=pairs.filter(([i,j])=>j-i===gap);
    T.require(values.every(v=>Number.isSafeInteger(v)&&v>0)&&observed>0,"all recorded daily counts and observed total are positive");
    T.require(pairs.length>=2&&matches.length===1,"without the known gap several pairs fit; exactly one satisfies the known gap");
    return {a:total-observed,b:matches[0][0],c:matches[0][1],d:T.option("no")};
  }
};
