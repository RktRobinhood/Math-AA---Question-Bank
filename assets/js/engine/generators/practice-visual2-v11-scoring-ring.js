/* V2-11: a small scoring board gives a strict distance constraint on a cubic dial. */
(function(root){
 "use strict";
 const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const K="t5-v2-scoring-ring";
 const S=["AI-SL5.6.solve-gradient-zero","AI-SL5.6.turning-point","AI-SL5.6.classify-from-derivative"], D="SL3.1.distance-3d";
 const C={type:K,home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],syllabus:["5.6","3.1"],skills:[...S,D],representation:"graph",format:"value",situationKey:"scoring-ring-clearance",calculator:true};
 const pyth=[[4,3,5],[8,15,17],[12,5,13]];
 const intro="A flat circular disc scores fifteen if it fits inside the ring without touching its boundary. It scores ten if it touches or crosses the boundary.";
 const worked=" In a separate example, a disc centre is four units from the ring centre. A disc of radius one reaches five units away, so it touches a ring of radius five.";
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
 const model=s=>" The dial setting is "+M("u")+". The disc centre is "+F(s.d)+" units above the ring centre and has horizontal offset "+M("x(u)="+(s.A===4?"":s.A/4)+"(2v^3-12v^2+18v-4)")+
   " units, where "+M("v=u-"+s.t)+". The disc radius is "+F(s.p)+" units.";
 const workedStationary=s=>["The derivative is "+M("x'(u)="+fmt.frac(3*s.A,2)+"(v-1)(v-3)")+". Its zeros occur at "+F(s.t+1)+" and "+F(s.t+3)+".",
   "The derivative changes from positive to negative at the first zero and from negative to positive at the second. The offsets are "+F(s.A)+" and "+F(-s.A)+"."];
 const score=(r,correct)=>ans.choice(r,{value:correct,text:F(correct)},[10,15,0].filter(x=>x!==correct).map(x=>({value:x,text:F(x)})));
 const border=(s,R)=>M("x(u)^2+"+(s.d**2)+"<"+((R-s.p)**2));
 const critical=(s,a,b)=>Math.max(...[a,b,s.t+1,s.t+3].filter(u=>u>=a&&u<=b).map(u=>Math.hypot(s.d,poly(s,u))+s.p));
 register({...C,syllabus:["3.1"],skills:[D],unknown:"read-score-from-disc",levels:[1],title:"Scoring ring: read which score the disc earns",build({rng:r}){
  const s=setup(r),delta=r.pick([-1,0,1]),R=s.H+s.p+delta,x=r.pick([-s.A,s.A]),scoreValue=delta>0?15:10;
  return {params:{...s,delta,R,x},graph:fig(s,R,x,true),stem:intro+worked+" The ring radius is "+F(R)+" units and the disc radius is "+F(s.p)+" units. Use the marked distances.",parts:[
    P("What does the position shown score?",2,score(r,scoreValue),"Use the marked perpendicular distances. The centre is "+F(s.H)+" units from O, so the farthest edge is "+F(s.H+s.p)+" units away.",
      delta>0?"The edge is strictly inside the ring.":delta===0?"The edge touches the ring, so it does not earn the larger score.":"The edge crosses the ring, so it does not earn the larger score.")
  ]};
 }});
 register({...C,syllabus:["3.1"],skills:[D],unknown:"compute-ring-clearance",levels:[2],title:"Scoring ring: calculate the disc clearance",build({rng:r}){
  const s=setup(r),x=r.pick([-s.A,s.A]),R=s.H+s.p+r.int(-2,3);
  return {params:{...s,x,R},graph:fig(s,R,x,true),stem:intro+" The disc radius is "+F(s.p)+" units. Use the measured position in the diagram.",parts:[
    P("Calculate the distance from O to the disc centre.",2,ans.int(s.H),"Use Pythagoras with the two marked perpendicular distances."),
    P("Calculate the smallest whole-number ring radius that would earn the higher score.",2,ans.int(s.H+s.p+1),"Add the disc radius to the centre distance. The ring must be strictly larger than "+F(s.H+s.p)+".")
  ]};
 }});
 register({...C,syllabus:["5.6"],skills:S,calculator:false,unknown:"find-and-classify-local-offsets",levels:[3],title:"Scoring ring: find the stationary offsets",build({rng:r}){
  const s=setup(r),R=s.H+s.p+1;
  return {params:{...s,R},graph:fig(s,R),stem:intro+model(s)+" The full range is "+domain(s)+". The derivative is "+M("x'(u)="+fmt.frac(3*s.A,2)+"(v-1)(v-3)")+".",parts:[
    P("Find the dial setting of the local maximum offset.",3,ans.int(s.t+1),...workedStationary(s)),
    P("Find the value of the local minimum offset.",2,ans.int(-s.A),...workedStationary(s))
  ]};
 }});
 register({...C,unknown:"compare-ring-with-farthest-edge",levels:[4],title:"Scoring ring: compare stationary settings and endpoints",build({rng:r}){
  const s=setup(r),restricted=r.pick([true,false]),a=restricted?1.25:.5,b=restricted?2.25:3.5,R=s.H+s.p+1;
  const max=critical(s,s.t+a,s.t+b);
  return {params:{...s,a,b,R},graph:fig(s,R),stem:intro+model(s)+" This round uses only "+domain(s,a,b)+".",parts:[
    P("At the lower end of the dial range, how far from O is the farthest edge? Give three significant figures.",2,ans.sf(Math.hypot(s.d,poly(s,s.t+a))+s.p,3),"Evaluate the horizontal offset at the lower end. Use Pythagoras to find the centre distance and add the disc radius."),
    P("Over the entire allowed range, find the greatest distance from O to the farthest edge. Give three significant figures.",4,ans.sf(max,3),...workedStationary(s),
      "Compare the absolute offset at the permitted stationary settings and the two ends of the interval. Use Pythagoras to find the corresponding centre distance, then add the disc radius.",
      restricted?"Neither stationary setting is allowed. The left endpoint gives the larger absolute offset.":"Both stationary settings are allowed and have larger absolute offsets than the endpoints."),
    P("Find the least whole-number ring radius that guarantees fifteen throughout this round.",1,ans.int(Math.floor(max)+1),"The ring radius must be strictly greater than the farthest edge distance.")
  ]};
 }});
 function bisect(s,target,a,b){
   let lo=s.t+a,hi=s.t+b;
   for(let i=0;i<55;i++){const m=(lo+hi)/2;if((poly(s,m)-target)*(poly(s,lo)-target)>0)lo=m;else hi=m;}
   return (lo+hi)/2;
 }
 register({...C,unknown:"expose-isolated-failing-settings",levels:[5],title:"Scoring ring: find settings that still touch",build({rng:r}){
  const s=setup(r),R=s.H+s.p,small=R-1,lim=Math.sqrt((small-s.p)**2-s.d**2),rev=r.pick([true,false]);
  const x=rev?bisect(s,-lim,3,3.5):bisect(s,lim,.5,1);
  const marker=rev?"largest":"smallest";
  return {params:{...s,R,small,rev},graph:fig(s,R),stem:intro+worked+model(s)+" The full range is "+domain(s)+". Two ring radii are tested: "+F(small)+" and "+F(R)+" units.",parts:[
    P("For the smaller ring, find the "+marker+" dial setting where the disc touches the ring. Give three significant figures.",4,ans.sf(x,3),
      "The centre distance has square "+M("x(u)^2+"+(s.d**2))+". Contact occurs when the centre distance equals ring radius minus disc radius.",
      "Solving the boundary equations on the full dial interval gives four crossings. Use the "+marker+" one; the fifteen-point rule is the strict inequality "+border(s,small)+"."),
    P("For the larger ring, find how many dial settings still fail to score fifteen.",4,ans.int(2),...workedStationary(s),
      "At each stationary setting the absolute offset is largest. The farthest edge is exactly "+F(R)+" units away, so both of those settings still touch the boundary. All other allowed settings score fifteen."),
    P("Give the smaller of those failing dial settings.",1,ans.int(s.t+1),"Use the first stationary setting, which gives the positive maximum offset.")
  ]};
 }});
})(typeof window==="undefined"?globalThis:window);
