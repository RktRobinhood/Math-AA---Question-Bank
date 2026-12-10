/* Independently enumerate the labelled rolls and track each matching split. */
const check=(a,b,c,d,s)=>[a+b===s&&c+d===s,a+c===s&&b+d===s,a+d===s&&b+c===s];
const cache=new Map();
function verify(q,test){
 const {s,pair,n,vals}=q.params;
 test.require(q.graph.compact&&q.graph.shapes.length>=8,"readable labelled dice diagram");
 if(q.level===2){
  const count=check(...vals,s).filter(Boolean).length;
  test.require(q.graph.alt.includes("D shows "+vals[3]),"correct accessible reading of dice");
  return {a:vals[1]+vals[2],b:count};
 }
 if(!cache.has(s)){
  let bins=[0,0,0,0],fixed=[0,0,0],both=0;
  for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)for(let c=1;c<=6;c++)for(let d=1;d<=6;d++){
   const k=check(a,b,c,d,s);bins[k.filter(Boolean).length]++;
   k.forEach((on,i)=>{if(on)fixed[i]++});if(k[0]&&k[1])both++;
  }
  cache.set(s,{bins,fixed,both});
 }
 const {bins,fixed,both}=cache.get(s),success=bins[1]+bins[2]+bins[3],total=bins.reduce((a,b)=>a+b,0);
 test.require(total===1296&&bins[2]>0&&(s%2?bins[3]===0:bins[3]===1),"exhaustive overlap, parity and total");
 if(q.level===3)return {a:Math.sqrt(fixed[pair]),b:fixed[pair],c:fixed[pair]/total};
 if(q.level===4)return {a:fixed[pair],b:both,c:success/total};
 return {a:n*(bins[1]+2*bins[2]+3*bins[3])/total,b:n*success/total,c:bins[2]/success};
}
export default Object.fromEntries(["read-the-four-dice","lock-a-pairing","choose-after-rolling","audit-success-flags"].map(id=>["t4-next20-four-dice-pair/"+id+"/graph",verify]));
