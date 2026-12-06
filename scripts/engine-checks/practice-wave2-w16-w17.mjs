export default {
  "t4-ai-test-proportion/compare-a-directional-proportion-and-severity-association/table":(q,T)=>{
    const {n,w,p,A,B}=q.params, total=z=>z.reduce((a,b)=>a+b,0),column=A.map((a,i)=>a+B[i]),N=total(A)+total(B);
    let bin=0;for(let j=0;j<=w;j++){
      let c=1;for(let i=1;i<=j;i++)c*=((n+1-i)/i);
      bin+=c*p**j*(1-p)**(n-j);
    }
    let stat=0;for(const row of [A,B])for(let i=0;i<row.length;i++){
      const expected=total(row)*column[i]/N;T.require(expected>=5);stat+=(row[i]-expected)**2/expected;
    }
    T.require(total(A)===n&&total(B)===n&&A[1]+A[2]===w&&B[1]+B[2]===w);
    const d=bin<.05,s=stat>5.991464547,conclusion=d?(s?"both":"decrease"):(s?"association":"neither");
    return {a:T.optionWhere(q,"a",v=>v==="tests"),b:bin,c:stat,d:T.optionWhere(q,"d",v=>v===conclusion),e:T.optionWhere(q,"e",v=>v==="lost")};
  },
  "fn-ahl-rational-quadratic/classify-range-through-a-reciprocal-coefficient/equation":(q,T)=>{
    const {h,c,lo,hi}=q.params,k=(hi-lo)**2/16,x=h+(lo-c)/2;
    const f=(t,k)=>c+t+k/t;
    T.require(T.close(f(x-h,k),lo)&&T.close(f(h+(hi-c)/2-h,k),hi));
    for(const y of [c-25,c-1,c,c+2,c+30]){
      const root=(y-c+Math.sqrt((y-c)**2+4*k))/2;T.require(root!==0&&T.close(f(root,-k),y));
    }
    return {a:k,b:T.optionWhere(q,"b",v=>v==="closed"),c:x,d:T.optionWhere(q,"d",v=>v==="hole"),e:T.optionWhere(q,"e",v=>v==="all-negative")};
  },
};
