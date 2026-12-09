/* Independent direct enumeration of arrivals. */
function verify(q,test){
 const {means,k,splits,target,order,t,N,Q}=q.params;
 const pmf=(l,n)=>Math.exp(-l)*l**n/Array.from({length:n},(_,i)=>i+1).reduce((a,b)=>a*b,1);
 const brute=(limit,A=limit,B=limit)=>{let sum=0;for(let i=0;i<=Math.min(limit,A);i++)for(let j=0;j<=Math.min(limit-i,B);j++)sum+=pmf(means[0],i)*pmf(means[1],j);return sum;};
 const probs=splits.map(ab=>brute(k,...ab)),by=[0,1,2].sort((a,b)=>probs[b]-probs[a]);
 const smaller=brute(k-1),larger=brute(k);
 test.require(probs[by[0]]-probs[by[1]]>.0079&&Math.abs(larger-target)>.011&&target>probs[by[0]]&&Math.abs(smaller-target)>.004,"unambiguous choices and target");
 test.require(q.graph.alt.includes("North mean "+means[0])&&q.graph.alt.includes("South mean "+means[1]),"diagram names both rates");
 if(q.level===3)return {a:t*means[0],b:(N+Q)-Math.min(N,splits[1][0])-Math.min(Q,splits[1][1])};
 const plan=test.option("ABC"[order.indexOf(by[0])]);
 if(q.level===4)return {a:probs[order[0]],b:plan};
 return {a:plan,b:probs[by[0]],c:smaller,d:test.option(smaller>=target?"fewer":larger>=target?"full":"neither")};
}
export default Object.fromEntries(["queue-spare-room","rank-reserved-plans","test-shared-allocation"].map(m=>["t4-next20-server-queue/"+m+"/table",verify]));
