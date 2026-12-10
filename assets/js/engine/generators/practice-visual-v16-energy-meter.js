/* V16: build an accumulated meter from a positive rate, then compare calibrations. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const M=x=>"$"+x+"$", N=x=>M(fmt.num(x)), F=(n,d)=>M(fmt.frac(n,d)), P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t5-v16-course-energy-meter",core={type,home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["5.10"],
    skills:["SL5.10.standard-integrals","SL5.10.linear-composites","SL5.10.find-function-from-derivative"],representation:"graph",format:"value",situationKey:"course-energy-meter"};
  function setup(rng,short=false){
    const L=rng.int(3,8), x=rng.int(1,short?Math.min(L-1,3):L-1), H=rng.int(2,15), a=rng.int(2,short?3:5), b=rng.int(1,short?3:4), n=rng.int(2,short?3:4), q=rng.int(1,short?4:9);
    const i=rng.int(0,2), ratio=[[2,5],[3,7],[4,9]][i], swap=rng.int(0,1), mode=rng.int(0,2);
    return {L,x,H,a,b,n,q,ratio,swap,mode,params:{L,x,H,a,b,n,q,ratio,swap,mode}};
  }
  function map(s,mid=true){
    const shapes=[{type:"line",from:[0,0],to:[9,0],arrow:"end"}];
    const pad=[["Start","0",.4],["Finish",String(s.L),8.6]];
    if(mid)pad.push(["Gate",String(s.x),.4+8.2*s.x/s.L]);
    for(const [name,value,p] of pad){
      shapes.push({type:"line",from:[p,-.17],to:[p,.17]});
      shapes.push({type:"text",at:[p,.7],text:name},{type:"text",at:[p,-.72],text:"x = "+value});
    }
    const alt="Course distance x increases left to right, from 0 to "+s.L+(mid?", with a checkpoint at "+s.x:"")+".";
    return {shapes,alt};
  }
  const starter="An arcade course tracks energy points. The distance "+M("x")+" is measured along the course in course units, starting at "+N(0)+".";
  const rate=s=>M("F'(x)="+(s.q===1?"":s.q)+"("+s.a+"x+"+s.b+")"+(s.n===2?"":"^{"+(s.n-1)+"}"));
  const gain=(s,x)=>s.q*((s.a*x+s.b)**s.n-s.b**s.n);
  const denom=s=>s.a*s.n;
  register({...core,unknown:"match-a-rate-to-an-antiderivative",title:"Energy meter: match the rate to a meter rule",levels:[1],calculator:false,format:"mcq",
    build({rng}){const s=setup(rng),n=s.n,q=s.q,ids=[[q,n,n],[q,1,n],[q,n,n-1],[q,n+1,n]];
      const expr=([p,d,e])=>M((p===d?"":fmt.frac(p,d))+"x"+(e===1?"":"^{"+e+"}")+"+C");
      return {stem:starter+" In a simple calibration the rate is "+M("F'(x)="+(q===1?"":q)+"x"+(n===2?"":"^{"+(n-1)+"}"))+".",graph:map(s,false),params:s.params,parts:[
        P("Which expression gives a possible energy meter function?",2,ans.choice(rng,{text:expr(ids[0]),value:ids[0]},ids.flatMap((p,i)=>i===0?[]:[{text:expr(p),value:p}])),
          "Increase the power by one, divide the coefficient by the new power, and add an arbitrary constant.")
      ]};}});
  register({...core,unknown:"reverse-the-chain-in-the-rate",title:"Energy meter: integrate a linear-inner power",levels:[2],calculator:false,
    build({rng}){const s=setup(rng);return {stem:starter+" The rate is "+rate(s)+".",graph:map(s,false),params:s.params,parts:[
      P("Write an antiderivative in the form "+M("A("+s.a+"x+"+s.b+")^{"+s.n+"}+C")+". Find the exact value of "+M("A")+".",3,ans.frac(s.q,denom(s)),
        "Differentiating the bracket power introduces the outer power and the inner multiplier. Divide the given numerator by their product.")
    ]};}});
  register({...core,unknown:"use-the-start-to-fix-the-meter",title:"Energy meter: use the starting reading",levels:[3],calculator:false,
    build({rng}){const s=setup(rng,true),d=denom(s);
      return {stem:starter+" There are "+N(s.H)+" points on the meter at the start. The rate is "+rate(s)+".",graph:map(s),params:s.params,parts:[
        P("Find the exact constant "+M("C")+" when "+M("F(x)=A("+s.a+"x+"+s.b+")^{"+s.n+"}+C")+" is the meter rule.",3,ans.frac(s.H*d-s.q*s.b**s.n,d),
          "An antiderivative has leading coefficient "+F(s.q,d)+". Substitute the starting distance and starting energy to solve for the constant."),
        P("Find the exact meter reading at the checkpoint.",3,ans.frac(s.H*d+gain(s,s.x),d),
          "Use the checkpoint distance in the calibrated energy rule. Equivalently, add the accumulated gain after the start to the starting reading.")
      ]};}});
  register({...core,unknown:"find-first-crossing-of-the-meter-target",title:"Energy meter: locate the first target crossing",levels:[4],calculator:true,
    build({rng}){const s=setup(rng),[p,d]=s.ratio,power=(s.a*s.L+s.b)**s.n,base=s.b**s.n, target=(Math.pow(base+(power-base)*p/d,1/s.n)-s.b)/s.a;
      return {stem:starter+" The rate is "+rate(s)+". A gate opens when the gain since the start first reaches "+F(p,d)+" of the energy gained on the whole course.",graph:map(s,false),params:s.params,parts:[
        P("Find the total energy gained over the whole course.",2,ans.sf(gain(s,s.L)/denom(s)),"Integrate the rate between the start and finish. The constant cancels when subtracting the endpoint readings."),
        P("Find the distance where the gate first opens. Use unrounded values.",4,ans.sf(target),
          "Equate the accumulated gain at the unknown distance to the stated fraction of the full gain. Isolate the bracket power, then take the positive root.",
          "The rate is strictly positive on the course, so the gain increases throughout. This gives one crossing between the start and finish.")
      ]};}});
  register({...core,unknown:"compare-meters-with-the-same-finish",title:"Energy meter: compare two calibrated meters at a checkpoint",levels:[5],calculator:true,
    build({rng}){const s=setup(rng),d=denom(s),end= s.H+gain(s,s.L)/d, variable=s.H+gain(s,s.x)/d, steady=s.H+(end-s.H)*s.x/s.L;
      const vals=s.swap?[steady,variable]:[variable,steady], k=Number(([variable-Math.max(.53,variable*.008),(variable+steady)/2,steady+Math.max(.53,steady*.008)][s.mode]).toFixed(2));
      const id=s.mode===0?"both":s.mode===2?"neither":s.swap?"A":"B";
      const names={A:"Only meter A",B:"Only meter B",both:"Both meters",neither:"Neither meter"};
      return {stem:starter+" Both meters start at "+N(s.H)+" points. Meter "+(s.swap?"B":"A")+" records the rate "+rate(s)+". Meter "+(s.swap?"A":"B")+" increases at a constant rate selected so that both finish at the same reading. The checkpoint activates for a meter reading of at least "+N(k)+" points.",
        graph:map(s),params:{...s.params,k},parts:[
          P("Find the constant rate, in points per course unit.",3,ans.sf((end-s.H)/s.L),"Integrate the given rate over the full course. Divide this energy gain by the length so that the constant meter gains the same amount."),
          P("Find the checkpoint reading on meter A.",2,ans.sf(vals[0]),"Use the checkpoint distance in the appropriate gain calculation and add the starting reading."),
          P("Find the checkpoint reading on meter B.",2,ans.sf(vals[1]),"Use the other calibration; matching at the finish does not make the intermediate readings equal."),
          P("Which meter or meters activate the checkpoint?",2,ans.choice(rng,{text:names[id],value:id},Object.entries(names).flatMap(([v,text])=>v===id?[]:[{text,value:v}])),
            "Compare both unrounded readings separately with the cutoff "+N(k)+".")
        ]};}});
})(typeof window==="undefined"?globalThis:window);
