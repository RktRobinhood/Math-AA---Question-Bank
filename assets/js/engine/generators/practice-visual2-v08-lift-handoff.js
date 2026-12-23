/* V2-08: a plan-view crossing need not be a simultaneous service-cart handoff. */
(function(root){
 "use strict";
 const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const K="t3-v2-lift-handoff", V=["AHL3.12.position-displacement","AHL3.12.vector-algebra"], I=["AHL3.15.classify-lines","AHL3.15.intersection-point"];
 const C={type:K,home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],syllabus:["3.12","3.15"],skills:[...V,...I],representation:"graph",format:"value",situationKey:"simultaneous-rail-handoff",calculator:false};
 const flags=[..."ABCD"];
 const intro="Two carts move along straight rails, the first from A to B and the second from C to D. The map shows the rails seen from above, so it does not show height. The table gives the coordinates of the ends of the rails, in metres, in the order east, north, height.";
 const vec=v=>M("("+v.join(",")+")");
 const step=(m,d,t)=>m.map((v,i)=>v+t*d[i]);
 const sub=(v,u)=>v.map((q,i)=>q-u[i]);
 const frac=(a,b)=>M(fmt.frac(a,b));
 function setup(r,mode){
  const m=[r.int(-3,4),r.int(-2,3),r.int(10,15)],p=r.int(3,5),q=r.int(3,5),u=r.int(1,p-1),v=r.int(1,q-1);
  const a=r.int(1,3),b=r.int(1,3),e=r.pick([1,2]),g=r.pick([1,2]);
  const da=[2*a,a,e],db=[-b,2*b,g],ca=r.int(2,4),cb=r.int(2,4),aStart=r.int(18,30);
  const gap=mode==="height"?r.pick([-3,-2,-1,1,2,3]):0, imperfect=mode==="clock"?r.pick([-3,-2,-1,1,2,3]):0;
  const n=mode==="height"?step(m,[0,0,1],gap):m;
  const end=[step(m,da,-u),step(m,da,p-u),step(n,db,-v),step(n,db,q-v)];
  const ready=aStart+u*ca-v*cb,bStart=ready+imperfect;
  return {m,n,p,q,u,v,da,db,ca,cb,aStart,ready,bStart,end,gap,imperfect,mode};
 }
 function board(s){
  const xy=s.end.map(([x,y])=>[x,y]), point=(at,label)=>({type:"point",at,label});
  const shapes=[{type:"line",from:xy[0],to:xy[1]},{type:"line",from:xy[2],to:xy[3]},...xy.map((z,i)=>point(z,flags[i]))];
  return {graph:{shapes,alt:"Overhead map. A to B runs from lower left to upper right. C to D runs from lower right to upper left. Both lines cross on the map. Endpoint coordinates are in the table."},
    table:{head:["Endpoint","Coordinates"],rows:s.end.map((e,i)=>[flags[i],vec(e)])},params:s};
 }
 const time=s=>" Each cart moves at a constant speed. The first cart takes "+F(s.p*s.ca)+" minutes to go from A to B, and the second cart takes "+F(s.q*s.cb)+" minutes to go from C to D. The time "+M("t")+" is measured in minutes on the same clock for both carts.";
 const solve=s=>["On the map the rails are not parallel, so they cross at only one point.",
   "Equate the east and north coordinates. The two fractions of the way along the rails are "+frac(s.u,s.p)+" and "+frac(s.v,s.q)+".",
   "Compare heights at these fractions: "+F(s.m[2])+" and "+F(s.n[2])+"."];
 const modeAnswer=(r,k)=>{const a=[
    {value:"meet",text:"The carts meet at the same place and time."},
    {value:"clock",text:"The carts reach the same place at different times."},
    {value:"height",text:"The rails do not meet in space."}
   ];return ans.choice(r,a.find(x=>x.value===k),a.filter(x=>x.value!==k));};
 register({...C,syllabus:["3.12"],skills:V,unknown:"read-a-route-endpoint",levels:[1],title:"Lift handoff: read an endpoint from map and table",build({rng:r}){
  const s=setup(r,"meet"),rail=r.pick([0,1]),side=r.pick(["left","right"]);
  const indices=rail?[2,3]:[0,1],i=side==="left"?(rail?3:0):(rail?2:1);
  return {...board({...s,i}),stem:intro,parts:[
    P("On the map, one end of the rail from "+flags[indices[0]]+" to "+flags[indices[1]]+" is further to the "+side+". Write down the height of this end, in metres.",1,ans.int(s.end[i][2]),"Read the letter from the map, then read the third coordinate in its row of the table.")
  ]};
 }});
 register({...C,syllabus:["3.12"],skills:V,unknown:"calculate-a-route-displacement",levels:[2],title:"Lift handoff: calculate signed components of a displacement",build({rng:r}){
  const s=setup(r,"meet"),rail=r.pick([0,1]),i=2*rail, v=sub(s.end[i+1],s.end[i]);
  return {...board({...s,rail}),stem:intro,parts:[
    P("Find the first component of "+M("\\overrightarrow{"+flags[i]+flags[i+1]+"}")+".",2,ans.int(v[0]),"Subtract the first coordinate at the start from the first coordinate at the end."),
    P("Find the third component of "+M("\\overrightarrow{"+flags[i]+flags[i+1]+"}")+".",2,ans.int(v[2]),"Subtract the third coordinate at the start from the third coordinate at the end.")
  ]};
 }});
 register({...C,unknown:"check-a-map-crossing-in-space",levels:[3],title:"Lift handoff: check a map crossing in space",build({rng:r}){
  const s=setup(r,r.pick(["height","meet"]));
  const options=[{value:1,text:"They intersect in space."},{value:0,text:"They are skew."},{value:2,text:"They are parallel."}],idx=s.gap===0?0:1;
  return {...board(s),stem:intro+" At the point where the rails cross on the map, the first cart has travelled "+frac(s.u,s.p)+" of the distance from A to B and the second cart has travelled "+frac(s.v,s.q)+" of the distance from C to D.",parts:[
    P("Find the height of the first cart at this point, in metres.",2,ans.int(s.m[2]),"Add the given fraction of the vertical displacement to the initial height."),
    P("Find the height of the second cart at this point on the map, in metres.",2,ans.int(s.n[2]),"Use the heights of C and D in the same way."),
    P("Which statement about the two rails is true?",1,ans.choice(r,options[idx],options.filter((_,i)=>i!==idx)),"If the heights are equal, the rails intersect at this point. If the heights are different, the rails are skew, because they do not cross at any other point on the map.")
  ]};
 }});
 register({...C,unknown:"schedule-a-handoff-on-crossing-rails",levels:[4],title:"Lift handoff: set two clocks for the same meeting",build({rng:r}){
  const s=setup(r,"meet");
  return {...board(s),stem:intro+time(s)+" The rails intersect. The first cart leaves A at "+M("t="+s.aStart)+".",parts:[
    P("Find the value of "+M("t")+" when the first cart reaches the point of intersection of the rails.",4,ans.int(s.aStart+s.u*s.ca),...solve(s),"Multiply its fraction of the rail by its travel time, then add its start time."),
    P("The two carts must reach this point at the same time. Find the value of "+M("t")+" at which the second cart must leave C.",2,ans.int(s.ready),"Subtract the time the second cart takes to reach the point from the time found in part (a).")
  ]};
 }});
 register({...C,unknown:"distinguish-height-and-clock-faults",levels:[5],title:"Lift handoff: distinguish a height fault from a timing fault",build({rng:r}){
  const s=setup(r,r.pick(["height","clock","meet"]));
  return {...board(s),stem:intro+time(s)+" The first cart leaves A at "+M("t="+s.aStart)+" and the second cart leaves C at "+M("t="+s.bStart)+".",parts:[
    P("Find the time, in minutes, that the second cart takes to go from C to the point where the rails cross on the map.",3,ans.int(s.v*s.cb),...solve(s),"Multiply its fraction of the way along the rail by its total travel time."),
    P("Which statement about the two carts is true?",3,modeAnswer(r,s.mode),...solve(s),"The carts meet only if the heights are equal and the two carts arrive at the same time."),
    P("The whole rail from C to D can be moved vertically. Find the distance, in metres, that it must be moved up for the two rails to intersect. Give a negative answer if it must be moved down, and zero if it does not need to be moved.",3,ans.int(s.gap===0?0:-s.gap),
      "Moving the rail up or down does not change the map. At the point where the rails cross on the map, subtract the height of the rail from C to D from the height of the rail from A to B.")
  ]};
 }});
})(typeof window==="undefined"?globalThis:window);
