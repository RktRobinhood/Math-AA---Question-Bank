/* V2-11: a small scoring board gives a strict distance constraint on a cubic dial. */
(function(root){
 "use strict";
 const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const K="t5-v2-scoring-ring";
 const S=["AI-SL5.6.solve-gradient-zero","AI-SL5.6.turning-point","AI-SL5.6.classify-from-derivative"], D="SL3.1.distance-3d";
 const C={type:K,home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],syllabus:["5.6","3.1"],skills:[...S,D],representation:"graph",format:"value",situationKey:"scoring-ring-clearance",calculator:true};
 const pyth=[[4,3,5],[8,15,17],[12,5,13]];
 const intro="A flat circular disc lands on a board with a circular ring, centre O. The disc scores "+F(15)+" points if it is completely inside the ring without touching it. It scores "+F(10)+" points if it touches or crosses the ring.";
 const worked=" For example, a disc of radius "+F(1)+" unit whose centre is "+F(4)+" units from O touches a ring of radius "+F(5)+" units.";
 const units=n=>F(n)+(n===1?" unit":" units");
 function setup(r){
   const [a,d,h]=r.pick(pyth),k=r.int(1,4),p=r.int(1,3),t=r.int(1,8);
   return {A:k*a,d:k*d,H:k*h,p,t};
 }
 const line=(from,to,label)=>({type:"line",from,to,...(label?{label}:{})}), label=(at,text)=>({type:"text",at,text});
 function fig(s,R,x=null,measured=false){
   const r=R+.08*R, y=s.d, edge=Math.sqrt(Math.max(0,R**2-y**2))+.13*R;
   const shapes=[{type:"circle",centre:[0,0],radius:R},line([-edge,y],[edge,y]),line([0,0],[0,y],measured?String(y):""),
     label([-.12*r,-.12*r],"O")];
   const q=.065*R;
   shapes.push(line([0,y-q],[q,y-q]),line([q,y-q],[q,y]));
   if(x!==null){
     if(measured)shapes.push(line([0,y+.18*r],[x,y+.18*r],String(Math.abs(x))));
     shapes.push({type:"circle",centre:[x,y],radius:s.p,fill:true});
   }
   const alt=x===null?"A ring centred at O. A horizontal line of possible disc centres is "+s.d+" units above O, at a right angle to the vertical reference.":
      "The ring is centred at O. The disc centre is "+s.d+" units above O and "+Math.abs(x)+" units to its "+(x<0?"left":"right")+". "+(measured?"These distances are marked on the diagram.":"The shaded circle is the disc and the larger circle is the ring.");
   return {shapes,alt};
 }
 const poly=(s,u)=>{const v=u-s.t;return s.A/4*(2*v**3-12*v*v+18*v-4);};
 const domain=(s,a=.5,b=3.5)=>M(fmt.num(s.t+a)+"\\le u\\le "+fmt.num(s.t+b));
 const model=s=>" The position of the disc depends on a dial setting "+M("u")+". The centre of the disc is always "+F(s.d)+" units above O. Its horizontal displacement from O is "+M("x(u)="+(s.A===4?"":s.A/4)+"(2v^3-12v^2+18v-4)")+
   " units, where "+M("v=u-"+s.t)+". The radius of the disc is "+units(s.p)+".";
 const workedStationary=s=>["The derivative is "+M("x'(u)="+fmt.frac(3*s.A,2)+"(v-1)(v-3)")+". Its zeros occur at "+F(s.t+1)+" and "+F(s.t+3)+".",
   "The derivative changes from positive to negative at the first zero and from negative to positive at the second. The displacements are "+F(s.A)+" and "+F(-s.A)+"."];
 const score=(r,correct)=>ans.choice(r,{value:correct,text:F(correct)},[10,15,0].filter(x=>x!==correct).map(x=>({value:x,text:F(x)})));
 const border=(s,R)=>M("x(u)^2+"+(s.d**2)+"<"+((R-s.p)**2));
 const critical=(s,a,b)=>Math.max(...[a,b,s.t+1,s.t+3].filter(u=>u>=a&&u<=b).map(u=>Math.hypot(s.d,poly(s,u))+s.p));
 register({...C,syllabus:["3.1"],skills:[D],unknown:"read-score-from-disc",levels:[1],title:"Scoring ring: find the score of a disc",build({rng:r}){
  const s=setup(r),delta=r.pick([-1,0,1]),R=s.H+s.p+delta,x=r.pick([-s.A,s.A]),scoreValue=delta>0?15:10;
  return {params:{...s,delta,R,x},graph:fig(s,R,x,true),stem:intro+worked+" In the diagram, the radius of the ring is "+F(R)+" units and the radius of the disc is "+units(s.p)+".",parts:[
    P("Find the score of the disc in the position shown.",2,score(r,scoreValue),"Use the marked perpendicular distances. The centre is "+F(s.H)+" units from O, so the farthest edge is "+F(s.H+s.p)+" units away.",
      delta>0?"The edge is strictly inside the ring.":delta===0?"The edge touches the ring, so it does not earn the larger score.":"The edge crosses the ring, so it does not earn the larger score.")
  ]};
 }});
 register({...C,syllabus:["3.1"],skills:[D],unknown:"compute-ring-clearance",levels:[2],title:"Scoring ring: calculate the disc clearance",build({rng:r}){
  const s=setup(r),x=r.pick([-s.A,s.A]),R=s.H+s.p+r.int(-2,3);
  return {params:{...s,x,R},graph:fig(s,R,x,true),stem:intro+" The diagram shows the position of a disc of radius "+units(s.p)+".",parts:[
    P("Find the distance from O to the centre of the disc.",2,ans.int(s.H),"Use Pythagoras with the two marked perpendicular distances."),
    P("The radius of the ring is a whole number of units. Find the smallest radius for which the disc scores "+F(15)+" points.",2,ans.int(s.H+s.p+1),"Add the disc radius to the centre distance. The ring must be strictly larger than "+F(s.H+s.p)+".")
  ]};
 }});
 register({...C,syllabus:["5.6"],skills:S,calculator:false,unknown:"find-and-classify-local-offsets",levels:[3],title:"Scoring ring: find the local maximum and minimum",build({rng:r}){
  const s=setup(r),R=s.H+s.p+1;
  return {params:{...s,R},graph:fig(s,R),stem:intro+model(s)+" The dial setting can take any value in "+domain(s)+". The derivative of "+M("x")+" is "+M("x'(u)="+fmt.frac(3*s.A,2)+"(v-1)(v-3)")+".",parts:[
    P("Find the value of $u$ at which $x(u)$ has a local maximum.",3,ans.int(s.t+1),...workedStationary(s)),
    P("Find the local minimum value of $x(u)$.",2,ans.int(-s.A),...workedStationary(s))
  ]};
 }});
 register({...C,unknown:"compare-ring-with-farthest-edge",levels:[4],title:"Scoring ring: compare stationary points and endpoints",build({rng:r}){
  const s=setup(r),restricted=r.pick([true,false]),a=restricted?1.25:.5,b=restricted?2.25:3.5,R=s.H+s.p+1;
  const max=critical(s,s.t+a,s.t+b);
  return {params:{...s,a,b,R},graph:fig(s,R),stem:intro+model(s)+" In this round, the dial setting satisfies "+domain(s,a,b)+".",parts:[
    P("Find the greatest distance from O to a point on the disc when "+M("u="+fmt.num(s.t+a))+". Give your answer to three significant figures.",2,ans.sf(Math.hypot(s.d,poly(s,s.t+a))+s.p,3),"Find the horizontal displacement at this value of $u$. Use Pythagoras to find the centre distance and add the disc radius."),
    P("Find the greatest distance from O to a point on the disc for all values of $u$ in this round. Give your answer to three significant figures.",4,ans.sf(max,3),...workedStationary(s),
      "Compare the size of the horizontal displacement at any stationary points in the interval and at the two endpoints. Use Pythagoras to find the corresponding distance from O to the centre of the disc, then add the radius of the disc.",
      restricted?"Neither stationary point is in the interval. The horizontal displacement is larger in size at the left endpoint.":"Both stationary points are in the interval, and the horizontal displacement there is larger in size than at the endpoints."),
    P("The radius of the ring is a whole number of units. Find the smallest radius for which the disc scores "+F(15)+" points at every setting in this round.",1,ans.int(Math.floor(max)+1),"The ring radius must be strictly greater than the farthest edge distance.")
  ]};
 }});
 function bisect(s,target,a,b){
   let lo=s.t+a,hi=s.t+b;
   for(let i=0;i<55;i++){const m=(lo+hi)/2;if((poly(s,m)-target)*(poly(s,lo)-target)>0)lo=m;else hi=m;}
   return (lo+hi)/2;
 }
 register({...C,unknown:"expose-isolated-failing-settings",levels:[5],title:"Scoring ring: find settings at which the disc touches the ring",build({rng:r}){
  const s=setup(r),R=s.H+s.p,small=R-1,lim=Math.sqrt((small-s.p)**2-s.d**2),rev=r.pick([true,false]);
  const x=rev?bisect(s,-lim,3,3.5):bisect(s,lim,.5,1);
  const marker=rev?"largest":"smallest";
  return {params:{...s,R,small,rev},graph:fig(s,R),stem:intro+worked+model(s)+" The dial setting can take any value in "+domain(s)+". Two rings are tested, with radii "+F(small)+" units and "+F(R)+" units.",parts:[
    P("For the smaller ring, find the "+marker+" value of "+M("u")+" for which the disc touches the ring from the inside. Give your answer to three significant figures.",4,ans.sf(x,3),
      "The centre distance has square "+M("x(u)^2+"+(s.d**2))+". The disc touches the ring from the inside when this distance equals the radius of the ring minus the radius of the disc.",
      "Solving this equation on the whole interval gives four values of "+M("u")+". Take the "+marker+" one. The disc scores "+F(15)+" points when "+border(s,small)+"."),
    P("For the larger ring, find the number of values of "+M("u")+" for which the disc does not score "+F(15)+" points.",4,ans.int(2),...workedStationary(s),
      "The horizontal displacement is largest in size at the two stationary points. There, the farthest point of the disc is exactly "+F(R)+" units from O, so the disc touches the ring. At all other settings the disc scores "+F(15)+" points."),
    P("Write down the smaller of these values of $u$.",1,ans.int(s.t+1),"Use the first stationary point, where the horizontal displacement has its maximum value.")
  ]};
 }});
})(typeof window==="undefined"?globalThis:window);
