/* Exact rational amortization in cents, independently using forward recurrence. */
export default {
  "t1-cw5-early-payoff-fee/find-strict-early-settlement-fee-cap/words":(q,T)=>{
    const {q:d,term,now,later,principal,laterFee,mode}=q.params;
    const N=x=>BigInt(x), q0=N(d),g=q0+1n,X=N(principal),f=N(laterFee);
    const add=([a,b],[c,d])=>[a*d+c*b,b*d];
    const sub=([a,b],[c,d])=>[a*d-c*b,b*d];
    const times=([a,b],n)=>[a*n,b], cmp=([a,b],[c,d])=>a*d-c*b;
    const pow=(x,n)=>x**N(n);
    const pay=[X*pow(g,term),q0*(pow(g,term)-pow(q0,term))];
    const balances=[[X,1n]];
    for(let i=1;i<=term;i++){
      const [a,b]=balances.at(-1);
      balances.push(sub([a*g,b*q0],pay));
    }
    const here=balances[now],delayed=add(add(times(pay,N(later-now)),balances[later]),[f,1n]),finish=times(pay,N(term-now));
    const order=cmp(delayed,finish), bound=sub(order<=0n?delayed:finish,here);
    const [x,y]=bound,max=(x-1n)/y;
    const asEuro=([a,b])=>Number((2n*a+b)/(2n*b))/100;
    T.require(q.course==="ai-sl"&&q.syllabus.join()==="1.7"&&q.calculator&&q.marks===12,"strict AI SL scope");
    T.require(f>=0n&&balances.at(-1)[0]===0n&&x>0n,"valid amortization inputs and retirement");
    T.require(mode==="exact-tie"?order===0n&&x%y===0n:mode==="later-binds"?order<0n:order>0n,"expected competing constraint");
    T.require(max*y<x&&(max+1n)*y>=x,"strict cent maximum");
    return {a:asEuro(pay),b:asEuro(here),c:asEuro(delayed),d:T.option(order===0n?"both":order<0n?"delay":"finish"),e:Number(max)/100};
  }
};
