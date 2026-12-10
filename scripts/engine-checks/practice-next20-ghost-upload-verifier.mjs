/* Independent population/sample verification. */
function verify(q,test){
 const {all,uploads,means,best,d,start}=q.params;
 const N=all.reduce((a,b)=>a+b,0);
 const integerAllocate=all.map(n=>20*d*n/N);
 const aggregate=a=>all.flatMap((n,i)=>Array(n).fill(a[i])).reduce((s,n)=>s+n,0)/N;
 test.require(all.every((n,i)=>uploads[i]<n&&best[i]<means[i])&&integerAllocate.every(Number.isInteger),"strict best-only reduction and integral allocation");
 if(q.level===2)return {a:N,b:uploads[0]/all[0]};
 if(q.level===3)return {a:integerAllocate[0],b:integerAllocate[1],c:integerAllocate[2]};
 if(q.level===4)return {a:aggregate(means),b:aggregate(best),c:aggregate(means)-aggregate(best)};
 const states=q.graph.shapes.filter(x=>x.type==="text"&&/^[ABC]$/.test(x.text)).map(x=>x.text);
 test.require(states.length===6&&states[0]===states[3]&&q.graph.alt.includes(states.join(", "))&&states[0]===start,"diagram encodes the repeated raw feed order");
 return {a:test.option(states[0]),b:integerAllocate[1],c:aggregate(means),d:aggregate(best)};
}
export default Object.fromEntries([
 "identify-all-lap-population","allocate-a-track-sample","compare-the-two-feeds","repair-two-sampling-problems"
].map(id=>["t4-next20-ghost-upload/"+id+"/table",verify]));
