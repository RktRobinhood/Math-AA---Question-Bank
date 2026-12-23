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
      const anchor=T`A straight rail on a floor consists of the points $(x,0,0)$ with $0\le x\le ${d}$. A cable goes in a straight line from the point $A(0,${a},${h})$ to a point on the rail, and then in a straight line to the point $B(${d},-${b},${mode==="reverse"?"h":k})$. All coordinates are in metres.`;
      const flat=T`In the flat drawing, A is at $(0,${u})$ and B is at $(${d},-${v})$. By Pythagoras, the distance from A or B to any point on the rail is the same as in three dimensions.`;
      const slope=T`The straight line from A to B in the drawing has gradient $-\dfrac{${u}+${v}}{${d}}$. It crosses the rail at $x=\dfrac{${u}\times${d}}{${u}+${v}}\approx ${fmt.sf(ideal,3)}$.`;
      let parts;
      if(mode==="reverse"){
        parts=[
          P("Find the perpendicular distance from A to the rail, in metres.",2,ans.int(u),T`Use $\sqrt{${a}^2+${h}^2}=${u}$.`),
          P(T`In a flat drawing, the rail is on the $x$-axis, A is at $(0,${u})$ and B is at $(${d},-v)$, where $v$ is the perpendicular distance from B to the rail. The shortest cable is a straight line from A to B in this drawing, and it meets the rail at $x=${ideal}$. Find the gradient of this line, to three significant figures.`,3,ans.sf(-u/ideal,3),T`Use the two points $(0,${u})$ and $(${ideal},0)$, so the gradient is $-\dfrac{${u}}{${ideal}}$.`),
          P("Find the perpendicular distance from B to the rail, in metres.",3,ans.int(v),T`Use the exact gradient. From $x=${ideal}$ to $x=${d}$ the line goes down by $\dfrac{${u}(${d}-${ideal})}{${ideal}}=${v}$.`),
          P(T`Find the value of $h$.`,2,ans.int(k),T`Pythagoras gives $h=\sqrt{${v}^2-${b}^2}=${k}$.`),
          P("Find the length of the shortest cable, in metres, to three significant figures.",3,ans.sf(minimum,3),flat,T`The straight segment has length $\sqrt{${d}^2+(${u}+${v})^2}$, or ${S(minimum)} m.`),
        ];
      }else{
        const opts=[O("left","Socket L only","Compare both lengths with the length available."),O("right","Socket R only","Compare both lengths with the length available."),O("both","Both sockets","A socket can be used if the length needed is at most the length available."),O("none","Neither socket","A socket can be used if the length needed is at most the length available.")];
        const key=X<=budget?(Y<=budget?"both":"left"):(Y<=budget?"right":"none");
        const estimates=T`For a socket at $x=s$, the length in metres is $\sqrt{s^2+${u}^2}+\sqrt{(${d}-s)^2+${v}^2}$. The lengths are ${S(X)} m at L and ${S(Y)} m at R.`;
        const last=mode==="audit"
          ?P("A student says that the socket closer to the point in part (d) always needs less cable. Do sockets L and R show that this is wrong?",3,
            pick(rng,[O("yes","Yes. The closer socket needs more cable.","Compare the distances of L and R from the point in part (d), and the two cable lengths."),O("no","No. The closer socket needs less cable.","Compare the distances of L and R from the point in part (d), and the two cable lengths."),O("unknown","There is not enough information to decide.","Use the coordinates of A and B to find both cable lengths.")],(Math.abs(x-ideal)<Math.abs(y-ideal))!==(X<Y)?"yes":"no"),
            T`Find the distances of L and R from the unrounded point in part (d).`,estimates,"The cable length also depends on the distances of A and B from the rail.")
          :P(T`There are ${N(budget)} m of cable available. Which of the sockets can be used?`,3,pick(rng,opts,key),estimates,T`Compare the unrounded lengths with ${N(budget)} m.`);
        parts=[
          P("Find the perpendicular distance from A to the rail, in metres.",2,ans.int(u),T`Its closest point is the origin. Use $\sqrt{${a}^2+${h}^2}=${u}$.`),
          P("Find the perpendicular distance from B to the rail, in metres.",2,ans.int(v),T`Its closest rail point is $(${d},0,0)$. Use $\sqrt{${b}^2+${k}^2}=${v}$.`),
          P(T`In a flat drawing, the rail is on the $x$-axis. A and B have the same $x$-coordinates and the same perpendicular distances from the rail as before, with A above the rail and B below it. Find the gradient of the straight line from A to B in this drawing, to three significant figures.`,2,ans.sf(-(u+v)/d,3),flat,T`The vertical change is $-${u}-${v}$ and horizontal change is $${d}$.`),
          P("Find the $x$-coordinate of the point on the rail that gives the shortest possible cable, to three significant figures.",2,ans.sf(ideal,3),"In the flat drawing, the shortest path from A to B is the straight line. It crosses the rail between its two ends.",slope),
          P("Find the total length of cable needed for socket L, in metres, to three significant figures.",2,ans.sf(X,3),T`Add $\sqrt{${x}^2+${u}^2}+\sqrt{(${d}-${x})^2+${v}^2}$.`),
          last,
        ];
      }
      return {params:{mode,A,B,d,x,y,budget},stem:anchor+(mode==="reverse"?" The value of $h$ is positive.":T` There are sockets on the rail at L, where $x=${x}$, and at R, where $x=${y}$.`),parts};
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
    format:"value",levels:[5],calculator:true,title:"Compare the greatest withdrawals from two savings plans",
    build({rng}){
      savings??=savingCases();const mode=rng.pick(Object.keys(savings)),{p,q,m,s,n,R,target}=rng.pick(savings[mode]);
      const [a,b]=m.map(x=>1+x/100),cross=Math.log(p/q)/Math.log(b/a);
      const C=[caps(p,a,s,n,R,target),caps(q,b,s,n,R,target)];
      const opt=[O("A","Both plans can be used, and plan A allows the greater withdrawal.","Check both conditions for both plans."),
        O("B","Both plans can be used, and plan B allows the greater withdrawal.","Check both conditions for both plans."),
        O("both","Both plans can be used, and they allow the same greatest withdrawal.","Compare the greatest whole numbers of kroner, not only the unrounded values."),
        O("onlyA","Only plan A can be used.","Check whether each plan satisfies both conditions for a withdrawal of zero."),
        O("onlyB","Only plan B can be used.","Check whether each plan satisfies both conditions for a withdrawal of zero."),
        O("neither","Neither plan can be used.","Check whether each plan satisfies both conditions for a withdrawal of zero.")];
      const explain=(j)=>{const {pre,growth,w}=C[j],tag=j?"B":"A",r=j?b:a;
        return [T`For plan ${tag}, the balance $P$ at the end of year ${N(s)} is ${S(pre)} kroner, to three significant figures. Use the unrounded value.`,
          T`For a withdrawal of $W$ kroner, the first condition gives $W\le P-${fmt.num(R)}$. The second gives $(P-W)(${r})^{${n-s}}\ge ${fmt.num(target)}$, so $W\le P-\dfrac{${fmt.num(target)}}{(${r})^{${n-s}}}$.`,
          w<0?"At least one of these values is negative, so no withdrawal is possible, not even zero.":T`Take the smaller value and round down to a whole number: ${N(w)} kroner.`];};
      const j=mode==="onlyB"?1:0;
      const sub=C[j].w<0
        ?P(T`Find the balance of plan A at the end of year ${N(n)} if no withdrawal is made, to three significant figures.`,2,ans.sf(p*a**n,3),T`With no withdrawal, the final balance is $${fmt.num(p)}(${a})^{${n}}$.`)
        :P(T`Find the greatest withdrawal, in kroner, that satisfies both conditions for plan ${j?"B":"A"}.`,2,ans.int(C[j].w),...explain(j));
      return {params:{mode,p,q,m,s,n,R,target,j},stem:T`Two savings plans pay interest once a year. Plan A starts with ${N(p)} kroner and pays $${m[0]}\%$ per year. Plan B starts with ${N(q)} kroner and pays $${m[1]}\%$ per year. A customer chooses one plan and makes one withdrawal of a whole number of kroner, immediately after the interest for year ${N(s)} is paid. Two conditions must be satisfied: there must be at least ${N(R)} kroner in the plan immediately after the withdrawal, and at least ${N(target)} kroner at the end of year ${N(n)}. The withdrawal can be zero.`,
        parts:[
          P(T`Find the balance of plan A at the end of year ${N(s)}, before any withdrawal, in kroner, to three significant figures.`,2,ans.sf(C[0].pre,3),T`Use $A(t)=${fmt.num(p)}(${a})^t$ and substitute $t=${s}$.`),
          P("Suppose no withdrawal is made, and the balance of each plan is modelled by an exponential function of the time $t$ years. Find the value of $t$ for which the two balances are equal, to three significant figures.",3,ans.sf(cross,3),T`Find the intersection of the graphs of $A(t)=${fmt.num(p)}(${a})^t$ and $B(t)=${fmt.num(q)}(${b})^t$ on a calculator. Equivalently, solve $\left(\dfrac{${b}}{${a}}\right)^t=\dfrac{${fmt.num(p)}}{${fmt.num(q)}}$.`),
          P(T`A withdrawal of ${N(100)} kroner is made from plan B. Find how much less the balance is at the end of year ${N(n)} than if no withdrawal is made, in kroner, to three significant figures.`,2,ans.sf(100*C[1].growth,3),T`The ${N(100)} kroner would have earned interest from the end of year ${N(s)} to the end of year ${N(n)}. Multiply by $(${b})^{${n-s}}$.`),
          sub,
          P("Which statement is correct when both conditions must be satisfied?",4,pick(rng,opt,mode),...explain(0),...explain(1),opt.find(o=>o.value===mode).text),
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
