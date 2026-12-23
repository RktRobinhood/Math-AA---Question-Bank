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
    if(mid)pad.push(["Checkpoint",String(s.x),.4+8.2*s.x/s.L]);
    for(const [name,value,p] of pad){
      shapes.push({type:"line",from:[p,-.17],to:[p,.17]});
      shapes.push({type:"text",at:[p,.7],text:name},{type:"text",at:[p,-.72],text:"x = "+value});
    }
    const alt="Course distance x increases left to right, from 0 to "+s.L+(mid?", with a checkpoint at "+s.x:"")+".";
    return {shapes,alt};
  }
  const starter="A player in a game collects energy points while moving along a course. After a distance of "+M("x")+" metres from the start, an energy meter shows "+M("F(x)")+" points.";
  const rate=s=>M("F'(x)="+(s.q===1?"":s.q)+"("+s.a+"x+"+s.b+")"+(s.n===2?"":"^{"+(s.n-1)+"}"));
  const gain=(s,x)=>s.q*((s.a*x+s.b)**s.n-s.b**s.n);
  const denom=s=>s.a*s.n;
  register({...core,unknown:"match-a-rate-to-an-antiderivative",title:"Energy meter: match the rate to a meter rule",levels:[1],calculator:false,format:"mcq",
    build({rng}){const s=setup(rng),n=s.n,q=s.q,ids=[[q,n,n],[q,1,n],[q,n,n-1],[q,n+1,n]];
      const expr=([p,d,e])=>M((p===d?"":fmt.frac(p,d))+"x"+(e===1?"":"^{"+e+"}")+"+C");
      return {stem:starter+" The rate of change of the number of points is "+M("F'(x)="+(q===1?"":q)+"x"+(n===2?"":"^{"+(n-1)+"}"))+".",graph:map(s,false),params:s.params,parts:[
        P("Which expression is a possible expression for "+M("F(x)")+"?",2,ans.choice(rng,{text:expr(ids[0]),value:ids[0]},ids.flatMap((p,i)=>i===0?[]:[{text:expr(p),value:p}])),
          "Increase the power by one, divide the coefficient by the new power, and add an arbitrary constant.")
      ]};}});
  register({...core,unknown:"reverse-the-chain-in-the-rate",title:"Energy meter: integrate a linear-inner power",levels:[2],calculator:false,
    build({rng}){const s=setup(rng);return {stem:starter+" The rate of change of the number of points is "+rate(s)+".",graph:map(s,false),params:s.params,parts:[
      P("It is given that "+M("F(x)=A("+s.a+"x+"+s.b+")^{"+s.n+"}+C")+", where "+M("A")+" and "+M("C")+" are constants. Find the exact value of "+M("A")+".",3,ans.frac(s.q,denom(s)),
        "Differentiating the power of the bracket multiplies by the power and by the coefficient of "+M("x")+" in the bracket. Divide the coefficient in "+M("F'(x)")+" by the product of these two numbers.")
    ]};}});
  register({...core,unknown:"use-the-start-to-fix-the-meter",title:"Energy meter: use the starting reading",levels:[3],calculator:false,
    build({rng}){const s=setup(rng,true),d=denom(s);
      return {stem:starter+" The meter shows "+N(s.H)+" points at the start. The rate of change of the number of points is "+rate(s)+".",graph:map(s),params:s.params,parts:[
        P("It is given that "+M("F(x)=A("+s.a+"x+"+s.b+")^{"+s.n+"}+C")+", where "+M("A")+" and "+M("C")+" are constants. Find the exact value of "+M("C")+".",3,ans.frac(s.H*d-s.q*s.b**s.n,d),
          "Integrating gives "+M("A="+fmt.frac(s.q,d))+". Substitute "+M("x=0")+" and "+M("F(0)="+s.H)+" to find "+M("C")+"."),
        P("Find the exact number of points on the meter at the checkpoint, which is shown in the diagram.",3,ans.frac(s.H*d+gain(s,s.x),d),
          "Substitute the distance of the checkpoint into "+M("F(x)")+".")
      ]};}});
  register({...core,unknown:"find-first-crossing-of-the-meter-target",title:"Energy meter: locate the first target crossing",levels:[4],calculator:true,
    build({rng}){const s=setup(rng),[p,d]=s.ratio,power=(s.a*s.L+s.b)**s.n,base=s.b**s.n, target=(Math.pow(base+(power-base)*p/d,1/s.n)-s.b)/s.a;
      return {stem:starter+" The rate of change of the number of points is "+rate(s)+". The finish is at "+M("x="+s.L)+". A gate opens when the number of points gained since the start reaches "+F(p,d)+" of the total number of points gained on the whole course.",graph:map(s,false),params:s.params,parts:[
        P("Find the total number of points gained on the whole course.",2,ans.sf(gain(s,s.L)/denom(s)),"Integrate the rate between the start and the finish."),
        P("Find the distance from the start, in metres, at which the gate opens.",4,ans.sf(target),
          "Write the number of points gained up to an unknown distance and set it equal to the given fraction of the unrounded total. Make the power of the bracket the subject, then take the positive root.",
          "The rate is strictly positive on the course, so the number of points always increases. There is only one solution between the start and the finish.")
      ]};}});
  register({...core,unknown:"compare-meters-with-the-same-finish",title:"Energy meter: compare two calibrated meters at a checkpoint",levels:[5],calculator:true,
    build({rng}){const s=setup(rng),d=denom(s),end= s.H+gain(s,s.L)/d, variable=s.H+gain(s,s.x)/d, steady=s.H+(end-s.H)*s.x/s.L;
      const vals=s.swap?[steady,variable]:[variable,steady], k=Number(([variable-Math.max(.53,variable*.008),(variable+steady)/2,steady+Math.max(.53,steady*.008)][s.mode]).toFixed(2));
      const id=s.mode===0?"both":s.mode===2?"neither":s.swap?"A":"B";
      const names={A:"Only meter A",B:"Only meter B",both:"Both meters",neither:"Neither meter"};
      return {stem:"Two energy meters, A and B, measure points along a course. The diagram shows the distances "+M("x")+", in metres, of the checkpoint and the finish from the start. Both meters show "+N(s.H)+" points at the start. Meter "+(s.swap?"B":"A")+" shows "+M("F(x)")+" points, where "+rate(s)+". Meter "+(s.swap?"A":"B")+" increases at a constant rate, and both meters show the same number of points at the finish. A meter passes a test if it shows at least "+N(k)+" points at the checkpoint.",
        graph:map(s),params:{...s.params,k},parts:[
          P("Find the constant rate of meter "+(s.swap?"A":"B")+", in points per metre.",3,ans.sf((end-s.H)/s.L),"Integrate the given rate over the whole course to find the number of points gained. Divide this by the length of the course."),
          P("Find the number of points on meter A at the checkpoint.",2,ans.sf(vals[0]),"Find the number of points gained by this meter between the start and the checkpoint, and add the number of points at the start."),
          P("Find the number of points on meter B at the checkpoint.",2,ans.sf(vals[1]),"Repeat the calculation for this meter. The meters show the same number of points at the finish, but not at the checkpoint."),
          P("Which meter or meters pass the test?",2,ans.choice(rng,{text:names[id],value:id},Object.entries(names).flatMap(([v,text])=>v===id?[]:[{text,value:v}])),
            "Compare each unrounded number of points with "+N(k)+".")
        ]};}});
})(typeof window==="undefined"?globalThis:window);
