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
      let stem="In a video game, a car and a ball move on a flat pitch with constant velocities. They are modelled as points. The table gives the starting position of each object, in metres, and its velocity $v$.";
      if(level===2){
        stem+=" Both start moving at the same time.";
        parts.push(
          P("Find the ball’s "+M("x")+"-coordinate, in metres, "+M(T)+(T===1?" second":" seconds")+" after it starts moving.",2,ans.int(c+h*T),
            "Use the start coordinate and the horizontal change: "+M(fmt.num(c)+"+"+fmt.br(h)+fmt.br(T)+"="+(c+h*T))+"."),
          P("Find the ball’s "+M("y")+"-coordinate, in metres, at this time.",1,ans.int(d+k*T),
            "Use the vertical component: "+M(fmt.num(d)+"+"+fmt.br(k)+fmt.br(T)+"="+(d+k*T))+"."));
      }
      if(level>=4){
        if(level===4)stem+=" Both start moving at the same time. The straight paths of the car and the ball cross at the point "+M("\\mathrm{P}")+". A replay shows the first "+M(T)+" seconds of the motion.";
        if(level===5)stem+=" The straight paths of the car and the ball cross at the point "+M("\\mathrm{P}")+". The car starts moving "+M("\\delta")+" seconds after the ball, where a negative value of "+M("\\delta")+" means that the car starts before the ball. In the game, the car can start with the ball or wait for up to "+M(limit)+(limit===1?" second":" seconds")+". A replay shows the first "+M(T)+" seconds after the ball starts moving.";
        parts.push(
          P("Ignoring the time limit of the replay, find the time, in seconds, that the car takes to reach "+M("\\mathrm{P}")+" after it starts moving.",level===4?2:3,ans.int(tc),setup,equations,solved),
          P("Ignoring the time limit of the replay, find the time, in seconds, that the ball takes to reach "+M("\\mathrm{P}")+" after it starts moving.",level===4?2:2,ans.int(tb),setup,equations,solved));
      }
      if(level===4){
        const outcome=tc!==tb?1:tc>T?2:0;
        const options=[
          "The car reaches the ball during the replay.",
          "The car and the ball pass through "+M("\\mathrm{P}")+" at different times.",
          "The car and the ball reach "+M("\\mathrm{P}")+" together, but after the replay ends."
        ].map((text,value)=>({text,value}));
        parts.push(P("Find the "+M("x")+"-coordinate of "+M("\\mathrm{P}")+".",1,ans.int(x),
          "Substitute the car’s travel time into its horizontal position: "+M(fmt.num(a)+"+"+fmt.br(u)+fmt.br(tc)+"="+x)+"."));
        parts.push(P("Which statement is correct?",2,ans.choice(rng,options[outcome],options.filter((_,i)=>i!==outcome)),solved,
          outcome===1?"The travel times differ, so the car and the ball do not meet.":outcome===2?"The common arrival time is greater than "+M(T)+".":"The arrival times match and are within the replay."));
      }
      if(level===5){
        const wait=tb-tc, verdict=wait<0?1:wait>limit?2:0;
        const options=[
          "The required wait is allowed and they meet during the replay.",
          "The car would have to start before the ball.",
          "The required wait is longer than the allowed maximum."
        ].map((text,value)=>({text,value}));
        parts.push(
          P("Find the value of "+M("\\delta")+" for which the car and the ball reach "+M("\\mathrm{P}")+" at the same time, even if this value is not allowed in the game.",2,ans.int(wait),
            "The times at which they reach "+M("\\mathrm{P}")+", measured from when the ball starts, must be equal: "+M("\\delta+"+tc+"="+tb)+".",
            "So "+M("\\delta="+tb+"-"+tc+"="+wait)+". A negative result means the car would have to start early."),
          P("Which statement is correct for this game?",2,ans.choice(rng,options[verdict],options.filter((_,i)=>i!==verdict)),
            "A wait is allowed only if "+M("0\\leq \\delta\\leq "+limit)+". Also check that the ball’s arrival time "+M(tb)+" is no later than "+M(T)+".",
            "The ball always moves left, so it reaches the car’s starting "+M("x")+"-coordinate only after passing through "+M("\\mathrm{P}")+". Its "+M("y")+"-coordinate is then at least "+M(y)+", which is greater than the waiting car’s "+M("y")+"-coordinate, "+M(b)+". So the ball does not hit the car while the car waits."));
      }
      return {stem,table,parts,params:{a,b,c,d,u,v,h,k,T,limit}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
