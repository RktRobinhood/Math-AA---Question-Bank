const median=xs=>xs.length%2?xs[(xs.length-1)/2]:(xs[xs.length/2-1]+xs[xs.length/2])/2;
export default {
  "t4-box-plot/same-box-different-count/table":(q,T)=>{
    const {sets,target}=q.params;
    const sum=sets.map(xs=>[xs[0],median(xs.slice(0,4)),median(xs),median(xs.slice(5)),xs.at(-1)]);
    const counts=sets.map(xs=>xs.reduce((n,x)=>n+(x>target),0));
    T.require(sets.every(xs=>xs.length===9&&xs.every((v,i)=>i===0||v>xs[i-1])),"all recorded values are distinct and ordered");
    T.require(sum[0].every((v,i)=>v===sum[1][i])&&counts[0]!==counts[1],"box plots agree but threshold counts differ");
    T.require(target>sum[0][2]&&target<sum[0][3],"the threshold is between the common median and upper quartile");
    return {a:sum[0][3]-sum[0][1],b:counts[0],c:counts[1],d:T.option("same")};
  }
};
