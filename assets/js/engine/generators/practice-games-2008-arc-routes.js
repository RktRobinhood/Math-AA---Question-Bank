/* Mario Kart Wii inspiration: independently modelled constant-speed courses. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=[{text:"The kart on Track A takes less time.",value:"A"},{text:"The kart on Track B takes less time.",value:"B"},{text:"Both karts take the same time.",value:"tie"}];
  const angle=value=>M(value+"^{\\circ}");
  const modes=[[2,"arc-length-and-angle","Find an arc length and recover an angle"],
    [4,"race-and-tie-speed","Compare times and find the speed for equal times"]];
  for(const [level,unknown,title] of modes)register({
    type:"t3-games-2008-arc-routes",home:"ai-sl",syllabus:["3.4"],skills:level===2?["AI-SL3.4.arc-length","AI-SL3.4.angle-of-turn"]:["AI-SL3.4.arc-length"],
    unknown,title,levels:[level],calculator:true,format:"value",representation:"diagram",
    build({rng:r}){
      // These are two separately laid-out timed bends. No common endpoints are implied.
      const unit=r.int(2,9), ratio=r.pick([2,3]), rA=unit*r.int(2,5), rB=rA*ratio;
      const theta=r.pick([40,50,60,70,80,90,100,110,120,130,140]);
      const beta=r.pick([30,45,60,75,90,105,120,135,150]);
      const arc=(radius,deg)=>Math.PI*radius*deg/180;
      const target=r.pick(["A","B","tie"]), speedB=6*r.int(2,5);
      // Exam mode uses equal angles; proportional speeds give an exact rather than rounded tie.
      const tieSpeed=speedB/ratio;
      const speedA=target==="tie"?tieSpeed:tieSpeed+r.pick([0.75,1,1.25,1.5])*(target==="A"?1:-1);
      const betaVisible=level===2?beta:theta, lA=arc(rA,theta), lB=arc(rB,betaVisible);
      const tA=lA/speedA,tB=lB/speedB;
      const graph={compact:true,alt:"Separate arc diagrams for Track A and Track B. All exact measurements are in the table.",shapes:[]};
      for(const [i,t] of [theta,betaVisible].entries()){
        // Independent views with the same schematic radii, not drawn to scale.
        const c=[i*15,0], rad=5, from=90-t/2,to=90+t/2;
        const pt=ang=>[c[0]+rad*Math.cos(ang*Math.PI/180),rad*Math.sin(ang*Math.PI/180)];
        graph.shapes.push({type:"line",from:c,to:pt(from),dashed:true},{type:"line",from:c,to:pt(to),dashed:true},
          {type:"arc",centre:c,radius:rad,from,to},{type:"text",at:[c[0],-1.6],text:"Track "+"AB"[i]});
      }
      const stem0="A racing game has two separate tracks. Each track is an arc of a circle.";
      let stem,table,parts,params;
      const arcA=P("Find the length of Track A, in metres, to three significant figures.",2,ans.sf(lA,3),
        M("s_A=\\dfrac{"+theta+"}{360}\\times 2\\pi\\times "+rA+"="+fmt.piFrac(rA*theta,180))+" m.");
      if(level===2){
        stem=stem0+" The table gives the radius $r$, central angle and arc length $s$. The diagram is not to scale.";
        table={head:["Track","$r$ (m)","Angle","$s$ (m)"],rows:[["A",F(rA),angle(theta),"?"],["B",F(rB),"?",M(fmt.piFrac(rB*beta,180))]]};
        parts=[arcA,P("Find the central angle of Track B in degrees.",2,ans.int(beta),
          "Divide the arc length by the circumference to find the fraction of a full turn.",
          M("\\theta_B=360^{\\circ}\\times \\left("+fmt.piFrac(rB*beta,180)+"\\right)\\div (2\\pi\\times "+rB+")="+beta+"^{\\circ}")+".")];
        params={rA,theta,rB,beta};
      }else{
        stem=stem0+" The table gives the radius $r$ and the central angle of each track, and the constant speed $v$ of the kart on it. The diagram is not to scale.";
        table={head:["Track","$r$ (m)","Angle","$v$ (m/s)"],rows:[["A",F(rA),angle(theta),F(speedA)],["B",F(rB),angle(theta),F(speedB)]]};
        parts=[arcA,P("Find the time taken by the kart on Track B, in seconds, to three significant figures.",2,ans.sf(tB,3),
          "Use the arc formula to get "+M(fmt.piFrac(rB*theta,180))+" m. Divide by "+F(speedB)+" m/s."),
          P("Which kart takes less time? Compare the times before rounding.",1,ans.choice(r,O.find(x=>x.value===target),O.filter(x=>x.value!==target)),
            "Compare "+M("t_A=\\left("+fmt.piFrac(rA*theta,180)+"\\right)\\div "+fmt.num(speedA)+"")+" and "+M("t_B=\\left("+fmt.piFrac(rB*theta,180)+"\\right)\\div "+speedB+"")+". The times are the same only if the exact values are equal."),
          P("Find the constant speed at which the kart on Track A would take the same time as the kart on Track B, in m/s, to three significant figures.",2,ans.sf(tieSpeed,3),
            "The central angles are equal, so the arc lengths are in the same ratio as the radii.",
            M("v_A="+fmt.frac(rA,rB)+"\\times "+speedB+"="+fmt.frac(speedB,ratio))+" m/s.")];
        params={rA,theta,rB,speedA,speedB};
      }
      return {stem,table,graph,parts,params};
    }
  });
})(typeof window==="undefined"?globalThis:window);
