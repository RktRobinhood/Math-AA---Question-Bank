/* Independent verification by direct iteration, rather than the authored last-factor formula. */
export default {
  "t5-cw4-euler-true-equilibrium/prevent-a-false-equilibrium-under-euler/words":(q,T)=>{
    const {mode,A,y0,T:end,h,k,steps,lower}=q.params;
    const gain=k.n/k.d, dt=h.n/h.d;
    const euler=(step,count)=>{
      let y=y0;
      const ys=[];
      for(let j=0;j<count;j++){
        const slope=gain*(1+j*step)*(A-y);
        y+=step*slope;
        ys.push(y);
      }
      return ys;
    };
    const tally=euler(dt,steps);
    // Compare each slope's multiplier against 1 using exact integer
    // products. This avoids classifying rounded equality as a safe step.
    const safe=n=>Array.from({length:n},(_,i)=>BigInt(k.n*end)*BigInt(n+i*end)<BigInt(k.d)*BigInt(n)**2n).every(Boolean);
    let least=lower;
    while(least<200&&!safe(least))least++;
    T.require(q.course==="aa-hl"&&q.syllabus.join()==="5.18"&&!q.calculator&&q.marks===14,"strict AA HL calculator-free scope");
    T.require(least<200,"a small feasible integer exists");
    T.require(mode==="hit"?T.close(tally.at(-1),A):tally.at(-1)>A,"named failure actually occurs");
    T.require(mode!=="nonmonotone"||(safe(1)&&!safe(2)),"smaller steps can lose the shape property");
    T.require(tally[0]>y0&&tally.slice(0,-1).every(y=>y<A),"first crossing is the reported final step");
    const gapAt=x=>(A-y0)*Math.exp(-gain*(x+x*x/2));
    T.require(gapAt(0)===A-y0&&gapAt(steps*dt)>0&&gapAt(steps*dt)<gapAt(0),"separated exact solution strictly approaches equilibrium");
    return {a:T.optionWhere(q,"a",name=>name==="exp-minus"),b:tally[0],c:T.optionWhere(q,"c",name=>name===(T.close(tally.at(-1),A)?"equal":tally.at(-1)>A?"above":"below")),
      d:T.optionWhere(q,"d",name=>name==="strict"),e:least,f:T.optionWhere(q,"f",name=>name==="no")};
  }
};
