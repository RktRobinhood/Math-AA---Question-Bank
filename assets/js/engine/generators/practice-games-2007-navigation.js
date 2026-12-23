/* Halo 3 inspiration: original non-combat waypoint navigation model. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const mod=x=>(x+360)%360, bearing=([e,n])=>mod(Math.round(180/Math.PI*Math.atan2(e,n)));
  const B=x=>M(String(x).padStart(3,"0")+"^{\\circ}");
  const delta=(a,b)=>[b[0]-a[0],b[1]-a[1]];
  const options=[{value:"both",text:"Both routes."},{value:"direct",text:"Only the direct route."},{value:"neither",text:"Neither route."}];
  const modes=[
    [2,"waypoint-bearings","Find forward bearings from a waypoint map",["SL3.3.bearings"]],
    [4,"route-distance-limit","Compare two navigation routes under a distance limit",["SL3.3.bearings","SL3.2.right-side"]]
  ];
  for(const [level,unknown,title,skills] of modes)register({
    type:"t3-games-2007-navigation",home:"aa-sl",syllabus:level===4?["3.3","3.2"]:["3.3"],skills,unknown,title,
    levels:[level],calculator:true,format:"value",representation:"diagram",
    build({rng:r}){
      const size=r.int(1,3), base=r.pick([[3,4],[4,3],[5,12],[12,5],[8,15],[15,8]]);
      const u=[size*base[0]*r.pick([-1,1]),size*base[1]*r.pick([-1,1])];
      let v;
      if(level===2){
        if(r.int(0,5)===0){
          v=[4*r.int(1,8)*r.pick([-1,1]),0];
          if(r.int(0,1))v.reverse();
        }else{
          do v=[r.int(2,17)*r.pick([-1,1]),r.int(2,17)*r.pick([-1,1])];
          while(u[0]*v[1]===u[1]*v[0]);
        }
      }else{
        // A non-collinear second leg of a different length with exact integer distance.
        const s=r.pick([-1,1]), k=r.int(1,3);
        v=[s*k*u[1]/size,-s*k*u[0]/size];
      }
      const A=[r.int(-9,9),r.int(-9,9)], Bp=[A[0]+u[0],A[1]+u[1]], C=[Bp[0]+v[0],Bp[1]+v[1]];
      const direct=delta(A,C), distances=[Math.hypot(...u)+Math.hypot(...v),Math.hypot(...direct)];
      const caseId=r.pick(["both","direct","neither"]);
      const limit=caseId==="both"?Math.round(distances[0])+r.int(0,5):caseId==="direct"?Math.ceil(distances[1])+r.int(0,1):Math.floor(distances[1])-r.int(1,5);
      const span=Math.max(Math.max(A[0],Bp[0],C[0])-Math.min(A[0],Bp[0],C[0]), Math.max(A[1],Bp[1],C[1])-Math.min(A[1],Bp[1],C[1]));
      const n=[Math.min(A[0],Bp[0],C[0])-Math.max(3,span*.16),Math.max(A[1],Bp[1],C[1])-Math.max(1,span*.1)];
      const graph={compact:true,alt:"Map of waypoints A, B and C with north pointing up. Exact east and north coordinates are in the table.",shapes:[
        {type:"north",at:n},{type:"line",from:A,to:Bp},{type:"line",from:Bp,to:C},
        ...(level===4?[{type:"line",from:A,to:C,dashed:true}]:[]),
        ...[A,Bp,C].map((at,i)=>({type:"point",at,label:"ABC"[i]}))
      ]};
      const table={head:["Waypoint","East (m)","North (m)"],rows:[A,Bp,C].map((p,i)=>["ABC"[i],...p.map(F)])};
      const bearingPart=(from,to,d,marks)=>P("Find the three-figure bearing of "+to+" from "+from+", to the nearest degree.",marks,ans.int(bearing(d),{display:B(bearing(d))}),
        "Subtract the starting coordinates from the destination coordinates. The east change is "+F(d[0])+" m and the north change is "+F(d[1])+" m.",
        d[0]===0||d[1]===0?"This direction is exactly north, east, south or west. Measured clockwise from north, the bearing is "+B(bearing(d))+"."
          :"Use the signs to locate the direction. The reference angle to the north–south line is "+M("\\tan^{-1}"+"\\left("+fmt.frac(Math.abs(d[0]),Math.abs(d[1]))+"\\right)")+". Measured clockwise from north, the bearing is "+B(bearing(d))+".");
      let stem="A navigation game shows three waypoints, A, B and C, on a map. The table gives the distance of each waypoint east and north of a fixed point. A negative distance means west or south.";
      let parts;
      if(level===2)parts=[bearingPart("A","B",u,2),bearingPart("B","C",v,2)];
      else{
        stem+=" A player can travel from A to C either directly or by the route through B. A route is allowed only if its total length is no more than "+F(limit)+" m.";
        parts=[bearingPart("A","C",direct,2),
          P("Find the total length of the route through B, in metres.",2,ans.int(Math.round(distances[0])),
            "For each leg use "+M("\\sqrt{(\\Delta E)^2+(\\Delta N)^2}")+". The lengths are "+F(Math.round(Math.hypot(...u)))+" m and "+F(Math.round(Math.hypot(...v)))+" m.",
            "Add the lengths to give "+F(Math.round(distances[0]))+" m."),
          P("Find the direct distance from A to C, in metres. Give your answer to three significant figures.",2,ans.sf(distances[1],3),
            "Use the total east and north changes: "+M("\\sqrt{"+fmt.paren(direct[0])+"^2+"+fmt.paren(direct[1])+"^2}")+" m."),
          P("Which routes are allowed?",1,ans.choice(r,options.find(x=>x.value===caseId),options.filter(x=>x.value!==caseId)),
            "Compare both unrounded distances with "+F(limit)+" m. A route exactly at the limit is allowed.")];
      }
      return {stem,table,graph,parts,params:level===2?{A,B:Bp,C}:{A,B:Bp,C,limit}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
