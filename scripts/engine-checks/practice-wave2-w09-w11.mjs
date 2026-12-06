export default {
  "t1-ai-annuity/earliest-withdrawal-with-a-fixed-top-up/words": (q,T)=>{
    const {n,first,start,basis,withdraw,cents}=q.params;
    const D=10000n,R=D+BigInt(basis), endDen=D**BigInt(n);
    const end=(withMonth,add)=>{
      let value=0n;
      for(let i=1;i<=n;i++){
        value*=R;
        const df=D**BigInt(i);
        if(add&&i>=start)value+=BigInt(cents)*df;
        if(i===withMonth)value-=BigInt(100*withdraw)*df;
      }
      return value;
    };
    const accepted=[];
    for(let m=first;m<n;m++) if(end(m,true)>=0n) accepted.push(m);
    const [month]=accepted;
    T.require(month>first&&end(month-1,true)<0n&&end(month,true)>=0n);
    const rounded=x=>Number((2n*x+endDen)/(2n*endDen))/100;
    return {a:rounded(end(0,true)),b:rounded(-end(first,false)),c:month,d:rounded(end(month,true))};
  },
  "t4-probability-basic/reverse-overall-ranking-by-changing-the-group-mix/table": (q,T)=>{
    const {au,al,bu,bl,x}=q.params;
    const count=(h,l,k)=>Array.from({length:10},(_,i)=>(i<k/10?h:l)/10).reduce((a,b)=>a+b,0);
    const A=count(au,al,x), B=k=>count(bu,bl,k);
    let first=null;
    for(let k=10;k<100;k+=10){
      if(first===null && B(k)>A)first=k;
      T.require(count(au,al,k)>B(k));
    }
    T.require(first!==null && B(first)>A && B(first-10)<=A);
    return {a:A,b:B(x),c:first,d:B(first)-A,e:T.optionWhere(q,"e",v=>v==="same-weights")};
  },
};
