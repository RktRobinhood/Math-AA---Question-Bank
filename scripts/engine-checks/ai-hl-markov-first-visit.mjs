export default{
 "t4-ai-markov/first-visit-versus-location/equation":(q,T)=>{
  const {cols,n}=q.params;
  const count=[0,0,0];
  const walk=(day,at,visit,weight)=>{
    if(day>n){
      if(at===2)count[0]+=weight;
      if(visit>0)count[1]+=weight;
      if(visit===n)count[2]+=weight;
      return;
    }
    for(let next=0;next<3;next++)walk(day+1,next,visit||(next===2?day:0),weight*cols[at][next]);
  };
  walk(1,0,0,1);
  const [a,c,d]=count.map(x=>x/10**n);
  T.require(cols.every(s=>s.every(x=>x>0)&&s.reduce((x,y)=>x+y,0)===10),"strictly positive stochastic columns");
  T.require(c>a+.03&&c>d+.03,"current location and first arrival both differ materially from having visited");
  T.require(n>=3&&n<=5&&a>0&&c<1&&d>0,"finite nontrivial example");
  return {a,b:{optionValue:"lock-C"},c,d};
 }
};
