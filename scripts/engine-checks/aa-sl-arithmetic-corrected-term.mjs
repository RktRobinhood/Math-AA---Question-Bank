export default {
  "t1-arithmetic-sequence/repair-one-recorded-term/table":(q,T)=>{
    const a=Array.from(q.params.recorded);
    // Enumerate all lines through two entries, independently of the generator's chosen alteration.
    const options=new Map();
    for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){
      const d=(a[j]-a[i])/(j-i),b=a[i]-i*d;
      const errs=a.flatMap((v,k)=>v===b+k*d?[]:[k]);
      if(errs.length===1)options.set(b+":"+d,{b,d,k:errs[0]});
    }
    T.require(options.size===1,"exactly one arithmetic sequence fits all but one entry");
    const [{b,d,k}]=options.values();
    T.require(Number.isInteger(d)&&d!==0&&k>0&&k<a.length-1,"nonzero integer difference and an interior correction");
    T.require(q.table.rows.every(([n,v],i)=>n===`$${i+1}$`&&v===`$${a[i]}$`),"visible records agree with checked data");
    return {a:k+1,b:d,c:b+k*d};
  }
};
