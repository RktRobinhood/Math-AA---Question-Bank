export default {
  "t5-wave3-choose-euler-steps/choose-physical-step-count/words":(q,T)=>{
    const {mode,k,d,tol,Tend,A}=q.params, a=k/Tend;
    const ns=[2,4,8,24+4*d,64+8*d,128+16*d,240+16*d];
    // Independent RK4 reference, and explicitly walk each Euler sequence.
    let exact=A;
    const dt=Tend/2000;
    for(let i=0;i<2000;i++){
      const b=-a*exact,c=-a*(exact+dt*b/2),e=-a*(exact+dt*c/2),f=-a*(exact+dt*e);
      exact+=dt*(b+2*c+2*e+f)/6;
    }
    const rows=ns.map(n=>{
      let value=A,positive=true;
      for(let j=0;j<n;j++){value-=a*value*(Tend/n);if(value<=0)positive=false;}
      return {n,value,positive,err:100*Math.abs(value-exact)/exact};
    });
    const check=mode==="tighten"?tol/2:tol;
    const best=rows.find(x=>x.positive&&x.err<=check);
    T.require(q.course==="ai-hl"&&q.calculator&&q.marks===12&&exact>0&&exact<A,"AI HL positive exact decay");
    T.require(rows.filter(x=>x.positive).every(x=>Math.abs(x.err-check)>.079),"eligible run is not rounded onto tolerance");
    let last;
    if(mode==="audit"){
      T.require(rows[0].value>0&&!rows[0].positive&&rows[0].err<tol&&best,"coarse endpoint really meets tolerance but the run fails");
      last=T.optionWhere(q,"d",k=>k==="reject");
    }else if(mode==="reverse"){
      last=1;
      while(A-(a*A)*(Tend/last)<=1e-10)last++;
    }else {
      T.require(mode==="none"?!best:!!best,"feasibility outcome is deliberate");
      if(mode==="last")T.require(best.n===ns.at(-1),"only last count qualifies");
      if(mode==="tighten")T.require(rows.find(x=>x.positive&&x.err<=tol)?.n<best.n,"tightening changes choice");
      last=T.optionWhere(q,"d",k=>k===(best?String(best.n):"none"));
    }
    return {a:exact,b:rows[3].value,c:rows[3].err,d:last};
  }
};
