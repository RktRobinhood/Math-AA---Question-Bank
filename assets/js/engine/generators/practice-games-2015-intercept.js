/* Original AI HL Practice model inspired by a car-football game replay. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m;
  const F=(n,d=1)=>M(fmt.frac(n,d)), P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const xy=fmt.point, vec=(x,y)=>"\\begin{pmatrix}"+x+"\\\\"+y+"\\end{pmatrix}";
  const specs=[
    ["ball-frame",2,"Car football: replay coordinates",["AI-AHL3.12.position-at-time"]],
    ["crossing-versus-intercept",4,"Car football: crossing versus interception",["AI-AHL3.12.position-at-time","AI-AHL3.12.meet-or-collide"]],
    ["release-window",5,"Car football: schedule an interception",["AI-AHL3.12.position-at-time","AI-AHL3.12.meet-or-collide","AI-AHL3.12.time-shift"]]
  ];
  for(const [unknown,level,title,skills] of specs)register({
    type:"t3-games-2015-intercept",home:"ai-hl",syllabus:["3.12"],skills,unknown,title,representation:"table",
    // Whole-second meeting cases preserve exact clock equality and boundaries.
    levels:[level],calculator:true,niceOk:level===4,format:"value",
    build({rng}){
      const x=rng.int(6,22),y=rng.int(6,22),u=rng.int(1,5),v=rng.int(1,4),h=-rng.int(1,5),k=rng.int(0,4);
      const scenario=rng.int(0,3);
      let tc=rng.int(level===5?5:3,9),tb=tc,T=level===5?14:12,limit;
      if(level===2){ tb=rng.int(2,7); T=rng.int(1,10); }
      if(level===4){
        if(scenario===1)tb=tc-rng.int(1,2);
        if(scenario===2)tb=tc+rng.int(1,2);
        if(scenario===3)T=tc-rng.int(1,2);
      }
      if(level===5){
        if(scenario===0)tb=tc+rng.int(1,2);
        if(scenario===1)tb=tc-rng.int(1,2);
        if(scenario===3)tb=tc+rng.int(3,4);
        limit=scenario===3 ? rng.int(1,2):rng.int(2,5);
      }
      const a=x-u*tc,b=y-v*tc,c=x-h*tb,d=y-k*tb;
      const table={head:["Object","Start","$v$ (m/s)"],rows:[["Car",M(xy(a,b)),M(xy(u,v))],["Ball",M(xy(c,d)),M(xy(h,k))]]};
      const setup="Use separate travel times "+M("t")+" for the car and "+M("s")+" for the ball: "+M(vec(a,b)+"+t"+vec(u,v)+"="+vec(c,d)+"+s"+vec(h,k))+".";
      const equations="The two component equations are "+M(fmt.poly([u,a],"t")+"="+fmt.poly([h,c],"s"))+" and "+M(fmt.poly([v,b],"t")+"="+fmt.poly([k,d],"s"))+".";
      const solved="Solving the two component equations gives "+M("t="+tc+",\\;s="+tb)+".";
      const parts=[];
      let stem="A top-down car-football replay treats the car and ball as moving points with constant velocities. The table gives each object's starting coordinates (metres) and velocity $v$. Interception means they are at the same coordinates at the same clock time.";
      if(level===2){
        stem+=" Both start moving at clock time zero.";
        parts.push(
          P("Find the ball’s "+M("x")+"-coordinate at clock time "+M(T)+(T===1?" second.":" seconds."),2,ans.int(c+h*T),
            "Use the start coordinate and the horizontal change: "+M(fmt.num(c)+"+"+fmt.br(h)+fmt.br(T)+"="+(c+h*T))+"."),
          P("Find the ball’s "+M("y")+"-coordinate at that time.",1,ans.int(d+k*T),
            "Use the vertical component: "+M(fmt.num(d)+"+"+fmt.br(k)+fmt.br(T)+"="+(d+k*T))+"."));
      }
      if(level>=4){
        if(level===4)stem+=" Both start moving at clock time zero. The replay shows clock times from zero to "+M(T)+" seconds inclusive.";
        if(level===5)stem+=" The ball starts at clock time zero. Let "+M("\\delta")+" be the car’s start time in seconds: positive means after the ball starts, negative means before. In this replay the car can start at zero or wait at its starting point for up to "+M(limit)+" seconds. The replay ends at "+M(T)+" seconds.";
        parts.push(
          P("Ignoring the replay time limit, how many seconds after the car starts moving does it reach the crossing point of the two straight paths?",level===4?2:3,ans.int(tc),setup,equations,solved),
          P("Ignoring the replay time limit, how many seconds after the ball starts moving does it reach that crossing point?",level===4?2:2,ans.int(tb),setup,equations,solved));
      }
      if(level===4){
        const outcome=tc!==tb?1:tc>T?2:0;
        const options=[
          "The car reaches the ball during the replay.",
          "They pass through the crossing point at different times.",
          "They arrive together, but after the replay ends."
        ].map((text,value)=>({text,value}));
        parts.push(P("Find the "+M("x")+"-coordinate of the paths’ crossing point.",1,ans.int(x),
          "Substitute the car’s travel time into its horizontal position: "+M(fmt.num(a)+"+"+fmt.br(u)+fmt.br(tc)+"="+x)+"."));
        parts.push(P("Which conclusion follows?",2,ans.choice(rng,options[outcome],options.filter((_,i)=>i!==outcome)),solved,
          outcome===1?"The travel times differ, so sharing a point on the map is not an interception.":outcome===2?"The common arrival time is greater than "+M(T)+".":"The arrival times match and are within the replay."));
      }
      if(level===5){
        const wait=tb-tc, verdict=wait<0?1:wait>limit?2:0;
        const options=[
          "The required wait is allowed and they meet during the replay.",
          "The car would have to start before clock time zero.",
          "The required wait is longer than the allowed maximum."
        ].map((text,value)=>({text,value}));
        parts.push(
          P("Find the car’s required start time "+M("\\delta")+" for them to reach the crossing point together, even if the replay rules would not allow it.",2,ans.int(wait),
            "Match the clock times: "+M("\\delta+"+tc+"="+tb)+".",
            "So "+M("\\delta="+tb+"-"+tc+"="+wait)+". A negative result means the car would have to start early."),
          P("Which conclusion follows for this replay?",2,ans.choice(rng,options[verdict],options.filter((_,i)=>i!==verdict)),
            "A wait is allowed only if "+M("0\\leq \\delta\\leq "+limit)+". Also check that the ball’s arrival time "+M(tb)+" is no later than "+M(T)+".",
            "The ball always moves left, so it reaches the car’s starting "+M("x")+"-coordinate only after crossing. Its height then is at least "+M(y)+", above the waiting car’s height "+M(b)+". There is no contact while the car waits."));
      }
      return {stem,table,parts,params:{a,b,c,d,u,v,h,k,T,limit}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
