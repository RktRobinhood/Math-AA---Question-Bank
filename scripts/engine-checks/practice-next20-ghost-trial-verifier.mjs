/* Independent numerical integration of the normal density using Simpson's rule. */
function cdf(x){
  const n=160,h=x/n;
  let sum=1+Math.exp(-x*x/2);
  for(let i=1;i<n;i++)sum+=(i%2?4:2)*Math.exp(-((h*i)**2)/2);
  return .5+h*sum/(3*Math.sqrt(2*Math.PI));
}
function verify(q,test){
  const {ma,mb,sa,sb,time,pct,min,cap}=q.params,A=t=>cdf((t-ma)/sa),B=t=>cdf((t-mb)/sb);
  const a=A(time),b=B(time),u=t=>A(t)+B(t)-A(t)*B(t),both=t=>A(t)*B(t);
  test.require(q.calculator===(q.level!==3)&&q.table.rows.length===2,"correct technology and two distinct distributions");
  if(q.level===2)return {a,b:1-a};
  if(q.level===3){
    const {z0,z1}=q.params,rounded=z=>Number(cdf(z).toFixed(3));
    test.require(z0!==z1 && [z0,z1].every(z=>[.5,1].includes(Math.abs(z))),"distinct reference scores supported by the supplied values");
    test.require((z1<z0)===q.parts[2].prompt.includes("is made shorter"),"requested timer direction matches the qualifying chance");
    const solve=(p)=>test.bisect(z=>cdf(z)-p,-2,2);
    return {a:z0,b:rounded(z0),c:ma+sa*solve(cdf(z1))};
  }
  if(q.level===4)return {a,b,c:u(time)};
  const t=Array.from({length:30},(_,i)=>ma-sa+i).find(t=>u(t)>=pct/100);
  test.require(t===min&&u(t-1)<pct/100&&u(t)>=pct/100&&cap>=1&&cap<=99,"discrete lower threshold and valid percentage cap");
  return {a:t,b:both(t)};
}
export default Object.fromEntries([
 "find-one-track-chance","set-one-track-cutoff","read-either-or-both","set-the-shared-timer"
].map(id=>["t4-next20-ghost-trial/"+id+"/table",verify]));
