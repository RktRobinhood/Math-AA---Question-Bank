/* Independent ordered draw count and finite-round recurrence. */
export default {
  "t4-cw4-first-success-attribution/design-the-first-success-share-under-a-round-cap/words":(q,T)=>{
    const {A,B,given,mode,goalMode,desiredMix,desired,threshold}=q.params;
    const value=r=>r.n/r.d;
    const chance=({n,m,k})=>{
      let yes=0;
      for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i!==j&&Number(i<m)+Number(j<m)===k)yes++;
      return yes/(n*(n-1));
    };
    const a=chance(A),b=chance(B);
    const attempt=l=>({a:l*a+(1-l)*(1-b)*a,b:l*(1-a)*b+(1-l)*b});
    const result=attempt(value(given)),restart=1-result.a-result.b;
    const routes=(l,n)=>{
      const s=attempt(l);let alive=1,A=0,B=0;
      for(let i=0;i<n;i++){A+=alive*s.a;B+=alive*s.b;alive-=alive*(s.a+s.b);}
      return [A,B];
    };
    T.require(q.course==="aa-sl"&&q.syllabus.join()==="4.6,1.3,1.8"&&!q.calculator&&q.marks===14,"strict AA SL Paper 1 multiskill mapping");
    T.require(restart>0&&restart<.5&&T.close(restart,(1-a)*(1-b)),"both orders have the same valid restart probability");
    let cap=1;while(routes(value(given),cap).reduce((a,b)=>a+b,0)<value(threshold)-1e-10)cap++;
    const [recordA,recordB]=routes(value(given),cap);
    const lo=routes(0,40)[0],hi=routes(1,40)[0], target=value(desired);
    const w=(target-lo)/(hi-lo);
    const feasible=w>=-1e-9&&w<=1+1e-9;
    T.require(hi>lo&&feasible===Boolean(desiredMix),"true order-attribution interval");
    T.require(goalMode==="exact-boundary"?cap===2:goalMode==="above-boundary"?cap===3:cap>=1,"correct ceiling threshold structure");
    if(feasible)T.require(T.close(Math.min(1,Math.max(0,w)),value(desiredMix)),"unique order mix");
    return {a,b,c:result.a,d:restart,e:feasible?Math.min(1,Math.max(0,w)):T.optionWhere(q,"e",x=>x==="impossible"),
      f:T.optionWhere(q,"f",x=>x==="cap"),g:cap,h:recordA/(recordA+recordB)};
  }
};
