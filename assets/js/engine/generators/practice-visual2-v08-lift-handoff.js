/* V2-08: a plan-view crossing need not be a simultaneous service-cart handoff. */
(function(root){
 "use strict";
 const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const K="t3-v2-lift-handoff", V=["AHL3.12.position-displacement","AHL3.12.vector-algebra"], I=["AHL3.15.classify-lines","AHL3.15.intersection-point"];
 const C={type:K,home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],syllabus:["3.12","3.15"],skills:[...V,...I],representation:"graph",format:"value",situationKey:"simultaneous-rail-handoff",calculator:false};
 const flags=[..."ABCD"];
 const intro="Two service carts travel along straight rails, one from A to B and the other from C to D. The map is a view from above, so it shows position but not height. The table gives the full coordinates of each endpoint: east, north, then height.";
 const worked=" In a separate example, a cart taking six minutes to travel along a rail reaches the one-third point after two minutes.";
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
 const time=s=>" Both carts move at a constant rate and do not pause. A to B takes "+F(s.p*s.ca)+" minutes, and C to D takes "+F(s.q*s.cb)+" minutes. Clock times are measured in minutes from the same reference signal.";
 const solve=s=>["The projected rails are not parallel, so there is just one possible common position on the map.",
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
    P("Use the map to identify the "+side+" endpoint of rail "+flags[indices[0]]+" to "+flags[indices[1]]+". What is its height?",1,ans.int(s.end[i][2]),"Read the endpoint label from the map, then the third coordinate from its row.")
  ]};
 }});
 register({...C,syllabus:["3.12"],skills:V,unknown:"calculate-a-route-displacement",levels:[2],title:"Lift handoff: calculate signed components of a displacement",build({rng:r}){
  const s=setup(r,"meet"),rail=r.pick([0,1]),i=2*rail, v=sub(s.end[i+1],s.end[i]);
  return {...board({...s,rail}),stem:intro,parts:[
    P("Find the first component of the displacement from "+flags[i]+" to "+flags[i+1]+".",2,ans.int(v[0]),"Subtract the start coordinate from the end coordinate."),
    P("Find the vertical component of this displacement.",2,ans.int(v[2]),"Subtract the third coordinate at the start from the third coordinate at the end.")
  ]};
 }});
 register({...C,unknown:"check-a-map-crossing-in-space",levels:[3],title:"Lift handoff: check a map crossing in space",build({rng:r}){
  const s=setup(r,r.pick(["height","meet"]));
  const options=[{value:1,text:"They intersect in space."},{value:0,text:"They are skew."},{value:2,text:"They are parallel."}],idx=s.gap===0?0:1;
  return {...board(s),stem:intro+" At the crossing on the map, the cart from A has travelled "+frac(s.u,s.p)+" of its rail and the cart from C has travelled "+frac(s.v,s.q)+" of its rail.",parts:[
    P("Find the first cart's height at the crossing on the map.",2,ans.int(s.m[2]),"Add the stated fraction of the vertical displacement to the initial height."),
    P("Find the second cart's height at that same crossing on the map.",2,ans.int(s.n[2]),"Use the C to D endpoints for this interpolation."),
    P("Which statement is true of the two rails?",1,ans.choice(r,options[idx],options.filter((_,i)=>i!==idx)),"Equal heights make the projected crossing a true intersection. Different heights make the rails skew because they cannot share any other map position.")
  ]};
 }});
 register({...C,unknown:"schedule-a-handoff-on-crossing-rails",levels:[4],title:"Lift handoff: set two clocks for the same meeting",build({rng:r}){
  const s=setup(r,"meet");
  return {...board(s),stem:intro+worked+time(s)+" The cart at A starts at clock time "+F(s.aStart)+". Find when the other should start so they meet.",parts:[
    P("At what clock time does the A cart reach the rails' crossing?",4,ans.int(s.aStart+s.u*s.ca),...solve(s),"Multiply its fraction of the rail by its travel time, then add its start time."),
    P("At what clock time should the C cart start?",2,ans.int(s.ready),"Subtract the time the C cart takes to reach the crossing from the required meeting time.")
  ]};
 }});
 register({...C,unknown:"distinguish-height-and-clock-faults",levels:[5],title:"Lift handoff: distinguish a height fault from a timing fault",build({rng:r}){
  const s=setup(r,r.pick(["height","clock","meet"]));
  return {...board(s),stem:intro+worked+time(s)+" The carts start at A and C at clock times "+F(s.aStart)+" and "+F(s.bStart)+", respectively.",parts:[
    P("How many minutes after its own start does the C cart reach the crossing on the map?",3,ans.int(s.v*s.cb),...solve(s),"Multiply its travel fraction by its full travel time."),
    P("Which statement correctly describes the original run?",3,modeAnswer(r,s.mode),...solve(s),"For a real handoff, the heights and the two clock times at the crossing must both agree."),
    P("The entire C to D rail can be shifted vertically, and its start time can change. Keeping the A cart fixed, what vertical shift would make the rails meet in space? Give a negative number to lower the rail and zero for no change.",3,ans.int(s.gap===0?0:-s.gap),
      "Moving the rail up or down does not change the overhead crossing. Subtract the C cart's height there from the A cart's height.")
  ]};
 }});
})(typeof window==="undefined"?globalThis:window);
