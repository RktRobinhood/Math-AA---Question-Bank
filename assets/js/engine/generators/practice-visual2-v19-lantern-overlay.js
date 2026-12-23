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
 const areaAsk="Write the area in the form "+M("k\\pi")+". Enter the exact value of "+M("k")+".";
 const angleAsk="Write the angle in the form "+M("k\\pi")+". Enter the exact value of "+M("k")+".";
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
   (fixed?" B is the inner arc.":" B can turn and is not shown.")+(exit==null?"":" The exit is just beyond A’s upper ray.")+" Exact angles are stated in the question."};
 }
 const note="Both lanterns project circular sectors from the same point. Angles start from the same reference ray and increase anticlockwise. Read the given angles, not the drawing.";
 const aText=z=>" A has radius "+F(z.R)+" m and covers angles "+interval(z.a,z.e)+".";
 const bText=z=>" B has radius "+F(z.rB)+" m and covers angles "+interval(z.s,z.s+z.b)+".";
 const either=" An area lit by both counts only once in the area lit by either.";
 const zone=(z,fixed,exit)=>({params:z,graph:draw(z,fixed,exit)});
 register({...C,unknown:"lantern-sector-area",title:"Lantern Overlay: find one sector area",levels:[1],build({rng:r}){
  const z=setup(r);return {...zone(z,false),stem:note+aText(z),parts:[
   Q("Find the area lit by A. "+areaAsk,2,z.R*z.R*(z.e-z.a)/360,"Subtract the two angles, then use "+M("\\frac12 r^2\\theta")+" with the angle in radians.")
  ]};
 }});
 register({...C,unknown:"lantern-overlap-angle",title:"Lantern Overlay: find the shared angle",levels:[2],build({rng:r}){
  const z=setup(r);return {...zone(z,true),stem:note+aText(z)+bText(z),parts:[
   Q("Find the angular width common to both sectors. "+angleAsk,2,(z.e-z.s)/180,"Start at the later lower angle and end at the earlier upper angle."),
   Q("Find the width of B’s full sector. "+angleAsk,1,z.b/180,"Subtract the two angles given for B.")
  ]};
 }});
 register({...C,unknown:"lantern-union-area",title:"Lantern Overlay: find the area lit by either",levels:[3],build({rng:r}){
  const z=setup(r);return {...zone(z,true),stem:note+aText(z)+bText(z)+either,parts:[
   Q("Find the total area lit by either lantern. "+areaAsk,5,(z.R*z.R*(z.e-z.a)+z.rB*z.rB*(z.b-z.e+z.s))/360,"Add both sector areas. Subtract the sector common to both, using the smaller radius "+F(z.rB)+".")
  ]};
 }});
 register({...C,unknown:"lantern-radius-limit",title:"Lantern Overlay: find the largest permitted radius",levels:[4],build({rng:r}){
  const z=setup(r),target=r.int(3,z.R-1),free=z.b-z.e+z.s, cap=(z.R*z.R*(z.e-z.a)+target*target*free)/360;
  return {...zone({...z,target,cap},false),stem:note+aText(z)+" B covers angles "+interval(z.s,z.s+z.b)+" but its radius is adjustable, up to "+F(z.R)+" m."+either+
   " The total area lit by either may not exceed "+piArea(z.R*z.R*(z.e-z.a)+target*target*free)+" square metres.",parts:[
   Q("Find the largest possible radius of B, in metres.",5,target,"Only the non-overlapping part of B adds area beyond A.","Subtract A’s area from the cap and solve the remaining sector-area inequality for the radius.")
  ]};
 }});
 register({...C,unknown:"lantern-aiming-interval",title:"Lantern Overlay: find which angles can light the exit",levels:[5],build({rng:r}){
  const z=setup(r),theta=z.e+5,exit=z.rB, low=z.rB*z.rB*z.lo,high=z.rB*z.rB*z.hi;
  const left=[z.a-z.b+z.lo,z.a-z.b+z.hi],right=[z.e-z.hi,z.e-z.lo];
  return {...zone({...z,theta,exit,left,right},false,exit),stem:note+aText(z)+" B has radius "+F(z.rB)+" m and covers angles from "+M("s")+" to "+M("s+"+rad(z.b))+
   ". Its starting angle "+M("s")+" can vary in "+interval(z.a-z.b,z.e)+". The shared area must be between "+piArea(low)+" and "+piArea(high)+
   " square metres, inclusive. The exit is "+F(exit)+" m from the centre at angle "+angle(theta)+". The boundaries count as lit. ",parts:[
   Q("Find the smallest possible starting angle of B for which both the shared-area rule holds and the exit is lit. "+angleAsk,4,right[0]/180,
    "The permitted angular width of the overlap is "+interval(z.lo,z.hi)+". When B enters A from below or leaves A above, the permitted starting ranges are "+interval(...left)+" and "+interval(...right)+".",
    "The exit lies past A’s upper ray. In the first range, B ends before that ray. In the second range, B reaches the exit; take the lower endpoint."),
   Q("Find the largest possible starting angle that meets both requirements. "+angleAsk,2,right[1]/180,"Take the upper endpoint of the remaining starting range."),
   Q("Find the width of that range of starting angles. "+angleAsk,2,(right[1]-right[0])/180,"Subtract its two endpoints.")
  ]};
 }});

 register({...C,unknown:"lantern-fixed-radius-two-presets",title:"Lantern Overlay: find whether one radius fits both presets",levels:[5],build({rng:r}){
  const z=setup(r),R=r.int(8,10),b=z.b,q=[r.pick([10,15]),r.pick([25,30])],
   L=[r.int(2,3),r.int(4,5)],U=[r.int(4,7),r.int(6,7)],a0=R*R*(z.e-z.a);
  const overallLo=Math.max(...L),overallHi=Math.min(...U);
  const yes=overallLo<=overallHi, pp=piArea;
  const preset=i=>"Preset "+["I","II"][i]+": B covers "+interval(z.e-q[i],z.e-q[i]+b)+
   ". Shared area at least "+pp(q[i]*L[i]*L[i])+"; area lit by either at most "+pp(a0+(b-q[i])*U[i]*U[i])+" square metres.";
  return {...zone({...z,R,q,L,U},false),stem:note+aText({...z,R})+either+" Use the same radius for B in both presets. It cannot exceed A’s radius. "+preset(0)+" "+preset(1),parts:[
   Q("Using both presets’ shared-area rules, find the smallest possible radius of B, in metres.",3,overallLo,
    "The overlap uses B’s radius. The two angular widths are "+angle(q[0])+" and "+angle(q[1])+".",
    "Solve both lower bounds and take the larger."),
   Q("Using both presets’ total-area rules, find the largest possible radius of B, in metres.",3,overallHi,
    "Only B’s part outside A adds to the total area. Its angular width in each preset is B’s full width minus the overlap.",
    "Solve both upper bounds and take the smaller."),
   P("Does one radius meet all four area rules?",2,ans.choice(r,{text:yes?"Yes":"No",value:Number(yes)},[{text:yes?"No":"Yes",value:Number(!yes)},{text:"Not enough information",value:2}]),
    "Compare the lower and upper bounds; equality is permitted.")
  ]};
 }});
})(typeof window==="undefined"?globalThis:window);
