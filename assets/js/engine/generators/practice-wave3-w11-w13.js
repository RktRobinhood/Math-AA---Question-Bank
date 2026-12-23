/* Original current-syllabus SL Challenge designs, Practice ledger #319. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans,fmt}=E,T=String.raw;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const N=n=>"$"+fmt.num(n)+"$", S=n=>"$"+fmt.sf(n,3)+"$";
  const O=(value,text,why)=>({value,text,why});
  const pick=(rng,opts,key)=>ans.choice(rng,opts.find(o=>o.value===key),opts.filter(o=>o.value!==key),opts.length);
  const triples=[[3,4,5],[6,8,10],[9,12,15],[12,16,20],[5,12,13],[15,20,25]];
  const length=(x,d,u,v)=>Math.hypot(x,u)+Math.hypot(d-x,v);
  let rails;
  function railCases(){
    const bins={near:[],far:[],both:[],none:[],reverse:[],audit:[]};
    for (const A of triples) for(const B of triples) for(let d=20;d<=62;d++){
      if(A[2]===B[2])continue;
      const u=A[2],v=B[2],ideal=d*u/(u+v),minimum=Math.hypot(d,u+v);
      for(let x=Math.max(2,Math.floor(ideal)-8);x<ideal-1;x++)
      for(let y=Math.ceil(ideal)+1;y<=Math.min(d-2,Math.ceil(ideal)+10);y++){
        const X=length(x,d,u,v),Y=length(y,d,u,v);
        if(Math.abs(Math.abs(x-ideal)-Math.abs(y-ideal))<0.25)continue;
        const nearer=Math.abs(x-ideal)<Math.abs(y-ideal)?"left":"right", cheaper=X<Y?"left":"right";
        const lo=Math.min(X,Y),hi=Math.max(X,Y),mid=Math.round(10*(lo+hi)/2)/10;
        if(hi-lo<0.21||Math.min(mid-lo,hi-mid)<0.065)continue;
        const key=nearer===cheaper?"near":"far";
        bins[key].push({A,B,d,x,y,budget:mid});
        if((x+y+d)%7===0){
          bins.both.push({A,B,d,x,y,budget:Math.ceil(hi*10+1)/10});
          if(lo-minimum>.29)bins.none.push({A,B,d,x,y,budget:Math.floor(lo*10-1)/10});
          bins.audit.push({A,B,d,x,y,budget:mid});
        }
      }
      if(Number.isInteger(ideal)&&ideal>2&&ideal<d-2)bins.reverse.push({A,B,d,x:ideal-2,y:ideal+2,budget:null});
    }
    return bins;
  }
  E.register({
    type:"t3-wave3-rail-cable-choice",home:"ai-sl",notFor:["aa-sl","aa-hl"],syllabus:["3.1","2.1"],
    skills:["SL3.1.distance-3d","SL2.1.gradient"],unknown:"compare-rail-sockets",representation:"words",
    format:"value",levels:[5],calculator:true,title:"Choose a cable socket on a rail",
    build({rng}){
      rails??=railCases();
      const mode=rng.pick(Object.keys(rails)),{A,B,d,x,y,budget}=rng.pick(rails[mode]);
      const [a,h,u]=A,[b,k,v]=B,ideal=d*u/(u+v),minimum=Math.hypot(d,u+v);
      const X=length(x,d,u,v),Y=length(y,d,u,v);
      const anchor=T`A cable must run from terminal $A=(0,${a},${h})$ via one point on a straight floor rail to terminal $B=(${d},-${b},${mode==="reverse"?"h":k})$. The rail consists of points $(x,0,0)$ with $0\le x\le ${d}$. Coordinates are in metres. The cable runs straight between each terminal and the point on the rail.`;
      const flat=T`Replace the two terminals by $(0,${u})$ and $(${d},-${v})$ in a flat drawing. Pythagoras shows that this preserves the distance from each terminal to every rail point, not just to its nearest point.`;
      const slope=T`The line through the two new points has gradient $-\dfrac{${u}+${v}}{${d}}$. Its horizontal intercept is $x=\dfrac{${u}\times${d}}{${u}+${v}}\approx ${fmt.sf(ideal,3)}$.`;
      let parts;
      if(mode==="reverse"){
        parts=[
          P("Find the perpendicular distance from A to the rail.",2,ans.int(u),T`Use $\sqrt{${a}^2+${h}^2}=${u}$.`),
          P(T`In a flat drawing, put A at $(0,${u})$ and B at $(${d},-v)$, where $v$ is its perpendicular distance from the rail. The shortest route meets the rail at $x=${ideal}$. Find the gradient of this straight route to three significant figures.`,3,ans.sf(-u/ideal,3),T`Use the two points $(0,${u})$ and $(${ideal},0)$, so the gradient is $-\dfrac{${u}}{${ideal}}$.`),
          P("Find the perpendicular distance from B to the rail.",3,ans.int(v),T`Using the exact gradient, the drop from the level of the rail by the time the line reaches $x=${d}$ is $\dfrac{${u}(${d}-${ideal})}{${ideal}}=${v}$.`),
          P(T`Find the positive height $h$ of terminal B.`,2,ans.int(k),T`Pythagoras gives $h=\sqrt{${v}^2-${b}^2}=${k}$.`),
          P("Find the shortest cable length, to three significant figures.",3,ans.sf(minimum,3),flat,T`The straight segment has length $\sqrt{${d}^2+(${u}+${v})^2}$, or ${S(minimum)} m.`),
        ];
      }else{
        const opts=[O("left","Socket L only","Compare both totals with the budget."),O("right","Socket R only","Compare both totals with the budget."),O("both","Both sockets","A socket qualifies if its total is at most the budget."),O("none","Neither socket","A socket qualifies if its total is at most the budget.")];
        const key=X<=budget?(Y<=budget?"both":"left"):(Y<=budget?"right":"none");
        const estimates=T`At each coordinate $s$, the total is $\sqrt{s^2+${u}^2}+\sqrt{(${d}-s)^2+${v}^2}$. The totals are ${S(X)} m at L and ${S(Y)} m at R.`;
        const last=mode==="audit"
          ?P("An installer claims the socket closer to the ideal point always uses less cable. Do these sockets contradict that claim?",3,
            pick(rng,[O("yes","Yes. The closer socket uses more cable here.","Compare both distances from the ideal point and the two cable lengths."),O("no","No. The closer socket uses less cable here.","Compare both distances from the ideal point and the two cable lengths."),O("unknown","The information does not determine the comparison.","Use the given terminal coordinates to compute both cable lengths.")],(Math.abs(x-ideal)<Math.abs(y-ideal))!==(X<Y)?"yes":"no"),
            T`Compare $|${x}-x_{\mathrm{ideal}}|$ and $|${y}-x_{\mathrm{ideal}}|$ using the unrounded intercept.`,estimates,"The cable lengths depend on both terminal offsets, not just on distance along the rail.")
          :P(T`With exactly ${N(budget)} m of cable available, which sockets can be used?`,3,pick(rng,opts,key),estimates,T`Compare the unrounded totals with the ${N(budget)} m allowance.`);
        parts=[
          P("Find the perpendicular distance from A to the rail.",2,ans.int(u),T`Its closest point is the origin. Use $\sqrt{${a}^2+${h}^2}=${u}$.`),
          P("Find the perpendicular distance from B to the rail.",2,ans.int(v),T`Its closest rail point is $(${d},0,0)$. Use $\sqrt{${b}^2+${k}^2}=${v}$.`),
          P(T`In a flat drawing the rail is the horizontal axis. A and B keep their x-coordinates and their perpendicular distances from the rail, with A drawn above it and B below it. Find the gradient of the straight line joining A and B in this drawing. Give three significant figures.`,2,ans.sf(-(u+v)/d,3),flat,T`The vertical change is $-${u}-${v}$ and horizontal change is $${d}$.`),
          P("If a socket could be installed anywhere on the rail, where would the shortest cable meet it? Give the x-coordinate to three significant figures.",2,ans.sf(ideal,3),"In the flat drawing the straight segment is shorter than any broken route. It crosses the rail inside the allowed segment.",slope),
          P("Find the total cable length using socket L, to three significant figures.",2,ans.sf(X,3),T`Add $\sqrt{${x}^2+${u}^2}+\sqrt{(${d}-${x})^2+${v}^2}$.`),
          last,
        ];
      }
      return {params:{mode,A,B,d,x,y,budget},stem:anchor+(mode==="reverse"?" The height of B is positive and unknown.":T` The existing sockets L and R have x-coordinates ${N(x)} and ${N(y)} respectively.`),parts};
    }
  });
  function caps(p,r,s,n,R,target){
    const pre=p*r**s, growth=r**(n-s);
    return {pre,growth,w:Math.floor(Math.min(pre-R,pre-target/growth)+1e-8)};
  }
  let savings;
  function savingCases(){
    const bins={A:[],B:[],both:[],onlyA:[],onlyB:[],neither:[]};
    for (const p of [8000,8250,8750,9000,9500,10000,10500,11500])
    for(const delta of [150,200,250,300,350,400,450,500,550])
    for(const m of [[2,3],[2,4],[3,4],[3,5],[4,5],[4,6],[5,6],[5,7]])
    for(const s of [1,2,3]) for(const n of [5,6,7,8]){
      const q=p-delta,a=1+m[0]/100,b=1+m[1]/100;
      const cross=Math.log(p/q)/Math.log(b/a);
      if(cross<=.3||cross>=n-.3||Math.abs(cross-Math.round(cross))<.006)continue;
      const fs=[p*a**s,q*b**s],ts=[p*a**n,q*b**n],u=Math.min(...fs),v=Math.min(...ts);
      const near=z=>Math.round(z/25)*25;
      for(const R of [near(u*.85),near(u*.95),near(u+25),near(u+75)])
      for(const off of [-1600,-1200,-800,-400,-175,-125,-75,-25,0,25,75,125,175]){
        const target=near(v+off);
        const A=caps(p,a,s,n,R,target),B=caps(q,b,s,n,R,target);
        const ac=Math.min(A.pre-R,A.pre-target/A.growth),bc=Math.min(B.pre-R,B.pre-target/B.growth);
        if([ac,bc].some(c=>Math.abs(c-Math.round(c))<.00005&&Math.abs(c-Math.round(c))>1e-10))continue;
        if(Math.max(A.w,B.w)<0&&Math.max(A.w,B.w)>-5)continue;
        const key=A.w<0?(B.w<0?"neither":"onlyB"):(B.w<0?"onlyA":A.w===B.w?"both":A.w>B.w?"A":"B");
        bins[key].push({p,q,m,s,n,R,target});
      }
    }
    for (const m of [[2,3],[2,4],[3,4],[3,5],[4,5],[4,6],[5,6],[5,7]])
    for (const factor of [80,85,90,95,100,105,110,115]) for(const n of [5,6,7,8]){
      const p=factor*(100+m[1]),q=factor*(100+m[0]),s=1;
      const common=p*(1+m[0]/100);
      const R=Math.round(common*.85/25)*25;
      const target=R-100;
      bins.both.push({p,q,m,s,n,R,target});
    }
    return bins;
  }
  E.register({
    type:"t1-wave3-withdrawal-two-reserves",home:"aa-sl",notFor:["ai-sl","ai-hl"],syllabus:["1.4","2.10"],
    skills:["SL1.4.future-value","SL1.4.find-time","SL2.10.solve-gdc"],unknown:"compare-maximal-withdrawals",representation:"words",
    format:"value",levels:[5],calculator:true,title:"Compare timed withdrawals from two savings plans",
    build({rng}){
      savings??=savingCases();const mode=rng.pick(Object.keys(savings)),{p,q,m,s,n,R,target}=rng.pick(savings[mode]);
      const [a,b]=m.map(x=>1+x/100),cross=Math.log(p/q)/Math.log(b/a);
      const C=[caps(p,a,s,n,R,target),caps(q,b,s,n,R,target)];
      const opt=[O("A","Plan A gives the larger maximum; both plans qualify.","Check both reserves for both plans."),
        O("B","Plan B gives the larger maximum; both plans qualify.","Check both reserves for both plans."),
        O("both","Both plans allow the same maximum.","Compare the largest allowed whole number, not just the unrounded limits."),
        O("onlyA","Only plan A qualifies.","Even withdrawing zero must meet both reserves."),
        O("onlyB","Only plan B qualifies.","Even withdrawing zero must meet both reserves."),
        O("neither","Neither plan qualifies.","Check whether each plan meets both reserves even before withdrawing anything.")];
      const explain=(j)=>{const {pre,growth,w}=C[j],tag=j?"B":"A",r=j?b:a;
        return [T`For plan ${tag}, the balance at year ${N(s)} is ${S(pre)} kroner to three significant figures. Keep full precision in the calculations.`,
          T`The immediate cap is $P_s-${fmt.num(R)}$; the final cap comes from $(P_s-W)(${r})^{${n-s}}\ge ${fmt.num(target)}$, so $W\le P_s-\dfrac{${fmt.num(target)}}{(${r})^{${n-s}}}$.`,
          w<0?"At least one cap is negative, so even zero withdrawal does not qualify.":T`Take the smaller unrounded cap and round down to a whole krone: ${N(w)} kroner.`];};
      const j=mode==="onlyB"?1:0;
      const sub=C[j].w<0
        ?P("For plan A with no withdrawal, find the final balance to three significant figures.",2,ans.sf(p*a**n,3),T`With no withdrawal, the final balance is $${fmt.num(p)}(${a})^{${n}}$.`)
        :P(T`For plan ${j?"B":"A"}, find the greatest allowable whole-krone withdrawal.`,2,ans.int(C[j].w),...explain(j));
      return {params:{mode,p,q,m,s,n,R,target,j},stem:T`Two savings plans pay interest once a year. Plan A starts with ${N(p)} kroner and pays $${m[0]}\%$ per year. Plan B starts with ${N(q)} kroner and pays $${m[1]}\%$ per year. There are no deposits or fees. For comparing the plans before any withdrawal, use the usual exponential balance models for real time $t$ in years. For the actual withdrawal, interest for year ${N(s)} has already been paid when the withdrawal is taken. Withdraw a nonnegative whole number of kroner, leave at least ${N(R)} kroner immediately afterwards, and have at least ${N(target)} kroner at the end of year ${N(n)}.`,
        parts:[
          P(T`With no withdrawal, give the balance of plan A after ${N(s)} years to three significant figures.`,2,ans.sf(C[0].pre,3),T`Use $A(t)=${fmt.num(p)}(${a})^t$ and substitute $t=${s}$.`),
          P("At what time do the two no-withdrawal model curves cross? Give three significant figures.",3,ans.sf(cross,3),T`Intersect $A(t)=${fmt.num(p)}(${a})^t$ and $B(t)=${fmt.num(q)}(${b})^t$ on a calculator. Equivalently, solve $\left(\dfrac{${b}}{${a}}\right)^t=\dfrac{${fmt.num(p)}}{${fmt.num(q)}}$.`),
          P(T`If ${N(100)} kroner is withdrawn from plan B at year ${N(s)}, by how much does its final balance fall, compared with making no withdrawal? Give three significant figures.`,2,ans.sf(100*C[1].growth,3),T`The missing ${N(100)} kroner would have earned interest for ${N(n-s)} more years. Multiply by $(${b})^{${n-s}}$.`),
          sub,
          P("Which statement is true when both reserve requirements are applied?",4,pick(rng,opt,mode),...explain(0),...explain(1),opt.find(o=>o.value===mode).text),
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
