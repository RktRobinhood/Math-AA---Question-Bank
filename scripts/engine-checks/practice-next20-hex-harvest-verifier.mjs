/* Enumerate the dice and convolve token counts, independently of generator formulas. */
const tails=(freq,n)=>{
  let old=[1];
  while(n--){
    const next=Array(old.length+freq.length-1).fill(0);
    for(let i=0;i<old.length;i++)for(let j=0;j<freq.length;j++)next[i+j]+=old[i]*freq[j];
    old=next;
  }
  const total=old.reduce((x,y)=>x+y,0);
  return {one:old.slice(1).reduce((x,y)=>x+y,0)/total,two:old.slice(2).reduce((x,y)=>x+y,0)/total,
    mean:old.reduce((s,f,i)=>s+i*f,0)/total};
};
function verify(q,test){
  const u=q.params,{a,b,c,n}=u;
  const f=Array(13).fill(0);
  for(let i=1;i<=6;i++)for(let j=1;j<=6;j++)f[i+j]++;
  const aFreq=[36-f[a]-f[b],f[a]+f[b]],bFreq=[36-f[c],0,f[c]];
  test.require(q.table.rows.length===3&&a<b,"distinct layout A totals and full payout table");
  if(q.level===1)return {a:f[a],b:aFreq[1]/36};
  if(q.level===2)return {a:bFreq[0]/36,b:tails(bFreq,n).one};
  if(q.level===3)return {a:n*aFreq[1]/36,b:n*bFreq[2]/36,c:n*(aFreq[1]-bFreq[2])/36};
  if(q.level===4)return {a:bFreq[0]/36,b:bFreq[2]/36,c:tails(aFreq,1).mean,d:tails(bFreq,1).mean};
  const A=tails(aFreq,n),B=tails(bFreq,n);
  test.require(A.mean===B.mean&&A.one>B.one&&B.two>A.two,"same mean, opposing preferred layouts");
  return {a:A.mean,b:B.mean,c:A.one-B.one,d:B.two-A.two};
}
export default Object.fromEntries([
  "count-harvest-rolls","find-two-quiet-rounds","compare-productive-rounds","compare-token-distributions","draft-for-two-different-goals"
].map(id=>["t4-next20-hex-harvest/"+id+"/table",verify]));
