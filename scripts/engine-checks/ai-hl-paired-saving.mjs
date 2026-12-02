export default{
 "t4-ai-confidence-interval/paired-time-saving/table":(q,T)=>{
  const {before,after}=q.params,v=before.map((x,i)=>x-after[i]),n=v.length;
  const sum=v.reduce((x,y)=>x+y,0),mu=sum/n;
  const variance=(v.reduce((x,y)=>x+y*y,0)-sum*sum/n)/(n-1);
  // Ratio of numerically integrated t density to the integral over the positive half-line.
  const df=n-1,shape=x=>(1+x*x/df)**(-(df+1)/2);
  const area=(a,b)=>{const K=300,h=(b-a)/K;let s=shape(a)+shape(b);for(let i=1;i<K;i++)s+=(i%2?4:2)*shape(a+i*h);return s*h/3;};
  const norm=area(0,8)+area(8,50)+area(50,150);
  const t=T.bisect(x=>area(0,x)/norm-.95,0,8,45);
  const span=t*Math.sqrt(variance/n),lo=mu-span,hi=mu+span;
  T.require(new Set(before).size>3&&before.every(v=>v>0)&&after.every(v=>v>0)||new Set(before).size===3&&before.every(v=>v>0)&&after.every(v=>v>0),"nonidentical paired records and positive times");
  T.require(Math.abs(lo)>.3&&hi>0&&variance>0,"clear interpretation even with rounded endpoints");
  T.require(n===8&&q.table.rows.length===n,"one saving per employee, not a pooled sample");
  return {a:{optionValue:"same-person"},b:mu,c:lo,d:hi,e:{optionValue:lo>0?"positive":"unclear"}};
 }
};
