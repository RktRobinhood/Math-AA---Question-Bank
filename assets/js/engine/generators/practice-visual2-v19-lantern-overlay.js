/* V2-19. Two lantern sectors, one shared region. */
(function(root){
 "use strict";
 const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const K="t3-v2-lantern-overlay", S=["AI-AHL3.7.sector-area","AI-AHL3.7.composite-region"];
 const C={type:K,home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],syllabus:["3.7"],skills:S,representation:"graph",format:"value",situationKey:"shared-lantern-sector-coverage",calculator:false};
 const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
 const rad=(d)=>{if(!d)return "0";const k=gcd(d,180),a=Math.abs(d)/k,b=180/k;return(d<0?"-":"")+(b===1?(a===1?"":a)+"\\pi":"\\frac{"+(a===1?"":a)+"\\pi}{"+b+"}");};
 const piArea=d=>{const g=gcd(d,360),a=d/g,b=360/g;return M((b===1?(a===1?"":String(a)):"\\frac{"+a+"}{"+b+"}")+"\\pi");};
 const interval=(l,u)=>M("["+rad(l)+","+rad(u)+"]");
 const angle=(a)=>M(rad(a));
 const num=x=>Number.isInteger(x)?ans.int(x):ans.frac(Math.round(360*x),360);
 const Q=(caption,marks,answer,...working)=>P(caption,marks,num(answer),...working);
 const areaAsk="Give your answer as the exact value of "+M("k")+", where the area is "+M("k\\pi")+" square metres.";
 const angleAsk="Give your answer as the exact value of "+M("k")+", where the angle is "+M("k\\pi")+" radians.";
 const setup=r=>{const a=r.pick([-40,-35,-30,-25,-20,-15]),w=r.pick([75,80,85]),b=r.pick([50,55,60]),e=a+w,
  lo=r.pick([20,25,30]),hi=lo+r.pick([5,10]),R=r.int(5,8),rB=r.int(3,4),s=e-r.pick([15,20,25,30,35]);
  return {a,e,b,lo,hi,R,rB,s};};
 function draw(z, fixed, exit){
  const pt=(d,r)=>[r*Math.cos(d*Math.PI/180),r*Math.sin(d*Math.PI/180)];
  const shapes=[{type:"line",from:[0,0],to:[z.R+0.9,0]},{type:"point",at:[z.R+0.9,0],label:"0"}];
  function sector(a,b,r,n){
   shapes.push({type:"line",from:[0,0],to:pt(a,r)},{type:"line",from:[0,0],to:pt(b,r)});
   for(let j=0;j<20;j++)shapes.push({type:"line",from:pt(a+(b-a)*j/20,r),to:pt(a+(b-a)*(j+1)/20,r)});
   shapes.push({type:"point",at:pt((a+b)/2,r),label:n});
  }
  sector(z.a,z.e,z.R,"A");
  if(fixed)sector(z.s,z.s+z.b,z.rB,"B");
  if(exit!=null)shapes.push({type:"point",at:pt(z.e+5,exit),label:"Exit"});
  shapes.push({type:"point",at:[0,0],label:"O"});
  return {shapes,alt:"View from above. Sectors share centre O. A is the outer arc."+
   (fixed?" B is the inner arc.":" B can turn and is not shown.")+(exit==null?"":" The exit is just outside the sector lit by A.")+" Exact angles are stated in the question."};
 }
 const note="Two lanterns, A and B, are at the same point O. Each lantern lights a sector of a circle with centre O. Angles are in radians and are measured anticlockwise from the horizontal line marked "+M("0")+" in the diagram. Use the values given, not measurements from the diagram.";
 const aText=z=>" Lantern A lights the sector with radius "+F(z.R)+" m from angle "+angle(z.a)+" to angle "+angle(z.e)+".";
 const bText=z=>" Lantern B lights the sector with radius "+F(z.rB)+" m from angle "+angle(z.s)+" to angle "+angle(z.s+z.b)+".";
 const either=" An area lit by both lanterns is counted only once in the total area lit.";
 const zone=(z,fixed,exit)=>({params:z,graph:draw(z,fixed,exit)});
 register({...C,unknown:"lantern-sector-area",title:"Lantern Overlay: find one sector area",levels:[1],build({rng:r}){
  const z=setup(r);return {...zone(z,false),stem:note.replace("Two lanterns, A and B, are at the same point O. Each lantern lights a sector of a circle with centre O.","Lantern A is at the point O. It lights a sector of a circle with centre O.")+aText(z),parts:[
   Q("Find the area lit by A. "+areaAsk,2,z.R*z.R*(z.e-z.a)/360,"Subtract the two angles, then use the formula "+M("\\frac12 r^2\\theta")+" with the angle in radians.")
  ]};
 }});
 register({...C,unknown:"lantern-overlap-angle",title:"Lantern Overlay: find the shared angle",levels:[2],build({rng:r}){
  const z=setup(r);return {...zone(z,true),stem:note+aText(z)+bText(z),parts:[
   Q("Find the angle of the sector that is lit by both lanterns. "+angleAsk,2,(z.e-z.s)/180,"Subtract the larger of the two starting angles from the smaller of the two end angles."),
   Q("Find the angle of the whole sector lit by B. "+angleAsk,1,z.b/180,"Subtract the two angles given for B.")
  ]};
 }});
 register({...C,unknown:"lantern-union-area",title:"Lantern Overlay: find the area lit by either",levels:[3],build({rng:r}){
  const z=setup(r);return {...zone(z,true),stem:note+aText(z)+bText(z)+either,parts:[
   Q("Find the total area lit. "+areaAsk,5,(z.R*z.R*(z.e-z.a)+z.rB*z.rB*(z.b-z.e+z.s))/360,"Add both sector areas. Subtract the sector common to both, using the smaller radius "+F(z.rB)+".")
  ]};
 }});
 register({...C,unknown:"lantern-radius-limit",title:"Lantern Overlay: find the largest possible radius",levels:[4],build({rng:r}){
  const z=setup(r),target=r.int(3,z.R-1),free=z.b-z.e+z.s, cap=(z.R*z.R*(z.e-z.a)+target*target*free)/360;
  return {...zone({...z,target,cap},false),stem:note+aText(z)+" Lantern B lights a sector from angle "+angle(z.s)+" to angle "+angle(z.s+z.b)+". The radius of this sector can be changed, but it cannot be greater than "+F(z.R)+" m."+either+
   " The total area lit must be at most "+piArea(z.R*z.R*(z.e-z.a)+target*target*free)+" square metres.",parts:[
   Q("Find the largest possible radius of B’s sector, in metres.",5,target,"Only the part of B’s sector outside A’s sector adds to the total area.","Subtract the area lit by A from the greatest total area. Solve for the radius of the remaining sector.")
  ]};
 }});
 register({...C,unknown:"lantern-aiming-interval",title:"Lantern Overlay: find which angles can light the exit",levels:[5],build({rng:r}){
  const z=setup(r),theta=z.e+5,exit=z.rB, low=z.rB*z.rB*z.lo,high=z.rB*z.rB*z.hi;
  const left=[z.a-z.b+z.lo,z.a-z.b+z.hi],right=[z.e-z.hi,z.e-z.lo];
  return {...zone({...z,theta,exit,left,right},false,exit),stem:note+aText(z)+" Lantern B lights the sector with radius "+F(z.rB)+" m from angle "+M("s")+" to angle "+M("s+"+rad(z.b))+
   ", where "+M(rad(z.a-z.b)+"\\le s\\le "+rad(z.e))+". The area lit by both lanterns must be between "+piArea(low)+" and "+piArea(high)+
   " square metres, inclusive. The exit is "+F(exit)+" m from O at angle "+angle(theta)+", and it must also be lit. A point on the edge of a sector is lit.",parts:[
   Q("Find the smallest value of "+M("s")+" that satisfies both conditions. "+angleAsk,4,right[0]/180,
    "The area condition means that the angle lit by both lanterns must be in "+interval(z.lo,z.hi)+". This gives two possible intervals for "+M("s")+": "+interval(...left)+" and "+interval(...right)+".",
    "The exit is outside A’s sector, so B must light it. For the first interval, B’s sector ends before the exit. For the second interval, the exit is lit, so take the smallest value."),
   Q("Find the largest value of "+M("s")+" that satisfies both conditions. "+angleAsk,2,right[1]/180,"Take the largest value in the second interval."),
   Q("Find the difference between these two values of "+M("s")+". "+angleAsk,2,(right[1]-right[0])/180,"Subtract the smallest value from the largest value.")
  ]};
 }});

 register({...C,unknown:"lantern-fixed-radius-two-presets",title:"Lantern Overlay: find whether one radius works for two positions",levels:[5],build({rng:r}){
  const z=setup(r),R=r.int(8,10),b=z.b,q=[r.pick([10,15]),r.pick([25,30])],
   L=[r.int(2,3),r.int(4,5)],U=[r.int(4,7),r.int(6,7)],a0=R*R*(z.e-z.a);
  const overallLo=Math.max(...L),overallHi=Math.min(...U);
  const yes=overallLo<=overallHi, pp=piArea;
  const preset=i=>"In position "+["I","II"][i]+", B lights a sector from angle "+angle(z.e-q[i])+" to angle "+angle(z.e-q[i]+b)+
   ". The area lit by both lanterns must be at least "+pp(q[i]*L[i]*L[i])+" square metres, and the total area lit must be at most "+pp(a0+(b-q[i])*U[i]*U[i])+" square metres.";
  return {...zone({...z,R,q,L,U},false),stem:note+aText({...z,R})+either+" Lantern B can be used in two positions, I and II. The radius of its sector is the same in both positions and cannot be greater than the radius of A’s sector. "+preset(0)+" "+preset(1),parts:[
   Q("Use the conditions on the area lit by both lanterns to find the smallest possible radius of B’s sector, in metres.",3,overallLo,
    "The area lit by both lanterns has the radius of B’s sector. Its angles in the two positions are "+angle(q[0])+" and "+angle(q[1])+".",
    "Solve both inequalities and take the larger radius."),
   Q("Use the conditions on the total area lit to find the largest possible radius of B’s sector, in metres.",3,overallHi,
    "Only the part of B’s sector outside A’s sector adds to the total area. In each position, subtract the angle lit by both lanterns from the whole angle of B’s sector.",
    "Solve both inequalities and take the smaller radius."),
   P("Is there a radius that satisfies all four conditions on area?",2,ans.choice(r,{text:yes?"Yes":"No",value:Number(yes)},[{text:yes?"No":"Yes",value:Number(!yes)},{text:"Not enough information",value:2}]),
    "Compare your answers to parts (a) and (b). There is a radius if the first is not greater than the second.")
  ]};
 }});
})(typeof window==="undefined"?globalThis:window);
