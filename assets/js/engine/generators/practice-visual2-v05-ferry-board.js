/* V2-05. Position, speed, and lead are different observations. */
(function(root){
"use strict";
const {register,fmt,ans}=root.QBEngine,M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const Q=(p,m,x,...w)=>P(p,m,Number.isInteger(x)?ans.int(x):ans.frac(Math.round(4*x),4),...w);
const C={type:"t5-v2-ferry-position-speed",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["5.1"],skills:["SL5.1.gradient-from-graph","SL5.1.interpret-derivative"],representation:"graph",format:"value",situationKey:"separate-lanes-ferry-position-speed",calculator:false};
const D={...C,syllabus:["5.1","5.2"],skills:[...C.skills,"SL5.2.sign-at-point","SL5.2.increasing-decreasing-intervals"]};
const V={...D,syllabus:["5.1","5.2","2.6"],skills:[...D.skills,"SL2.6.complete-square"]};
const setup=r=>({d:4*r.int(2,4),k:r.int(1,4),m:r.int(2,8),b:r.int(2,9)});
const a=(s,t)=>s.b+s.m*t+s.k*t*t, b=(s,t)=>s.b+(s.m+s.k*s.d)*t,d=(s,t)=>b(s,t)-a(s,t);
const rate=(s,t)=>s.m+2*s.k*t, rb=s=>s.m+s.k*s.d;
const intro="Two ferries, A and B, travel in separate parallel lanes. The graph shows the distance of each ferry from the starting line, in metres, against time, in minutes.";
const model=s=>intro+" Ferry A has distance "+M("A(t)="+(s.k===1?"":s.k)+"t^2+"+s.m+"t+"+s.b)+" and ferry B has distance "+M("B(t)="+rb(s)+"t+"+s.b)+", for "+M("0\\leq t\\leq "+s.d)+".";
const speeds=s=>" The speed of A at time "+M("t")+" is "+M(s.m+"+"+(2*s.k)+"t")+" m/min. The speed of B is "+F(rb(s))+" m/min.";
const lead=" The lead of B is B’s distance minus A’s distance at the same time.";
function view(s,marks=[]){
 const top=b(s,s.d), yt=top>700?200:top>350?100:top>180?50:25;
 const points=marks.map(([x,y,label])=>({x,y,label}));
 return {params:s,graph:{x:[-s.d/9,1.15*s.d],y:[0,top+yt/2],xStep:s.d===8?1:2,yStep:yt,xLabel:"Time (min)",yLabel:"Distance (m)",
  functions:[{fn:{type:"poly",coeffs:[s.b,s.m,s.k]},domain:[0,s.d]},{fn:{type:"poly",coeffs:[s.b,rb(s)]},domain:[0,s.d],dashed:true}],
  points,alt:"Distance in metres against time in minutes. Ferry A follows the solid curved trace. Ferry B follows the dashed straight trace."+(marks.length?" Marked points: "+marks.map(x=>x[2]).join("; ")+".":"")}};
}
register({...C,unknown:"ferry-read-at-one-time",title:"Ferry Board: read distances at one time",levels:[1],build({rng:r}){
 const s=setup(r),t=r.int(s.d/4,s.d/2),j=r.int(0,1),y=j?b(s,t):a(s,t);
 const points=[[t,a(s,t),"A ("+t+", "+a(s,t)+")"],[t,b(s,t),"B ("+t+", "+b(s,t)+")"]];
 return {...view({...s,t,j},points),stem:intro+" The curve is for ferry A and the dashed line is for ferry B.",parts:[
 Q("Write down the distance of ferry "+(j?"B":"A")+" from the starting line after "+F(t)+(t===1?" minute":" minutes")+", in metres.",1,y,"Use the distance coordinate of the matching point.")]};
}});
register({...C,unknown:"ferry-mean-speed",title:"Ferry Board: compare two average speeds",levels:[2],build({rng:r}){
 const s=setup(r),u=r.int(1,3),v=r.int(4,s.d-1),x=r.int(1,2),y=r.int(s.d/2,3*s.d/4);
 const points=[[x,b(s,x),"B ("+x+", "+b(s,x)+")"],[y,b(s,y),"B ("+y+", "+b(s,y)+")"]];
 return {...view({...s,u,v,x,y},points),stem:intro+" The dashed line is for ferry B. Ferry A has distance "+M("A(t)="+(s.k===1?"":s.k)+"t^2+"+s.m+"t+"+s.b)+".",parts:[
 Q("Find ferry A’s average speed from "+F(u)+" to "+F(v)+" minutes, in m/min.",2,s.m+s.k*(u+v),"Take the change in distance and divide by the elapsed time."),
 Q("Find ferry B’s average speed from "+F(x)+" to "+F(y)+" minutes, in m/min.",2,rb(s),"Read the two marked distances for B. Divide their difference by the elapsed time.")]};
}});
register({...C,unknown:"ferry-position-versus-speed",title:"Ferry Board: distinguish being ahead from moving faster",levels:[3],build({rng:r}){
 const s=setup(r),t=r.pick([s.d/4,3*s.d/4]);
 return {...view({...s,t}),stem:model(s)+lead+speeds(s),parts:[
 Q("Find the lead of B after "+F(t)+" minutes, in metres.",2,d(s,t),"Evaluate both distance functions at the given time and subtract in the stated order."),
 Q("At the same time, find the speed of B minus the speed of A, in m/min.",3,rb(s)-rate(s,t),"Compare the two speeds, not their positions. The difference is negative when A is moving faster.")]};
}});
register({...D,unknown:"ferry-restricted-maximum",title:"Ferry Board: find the largest lead in a restricted interval",levels:[4],build({rng:r}){
 const s=setup(r),u=r.int(1,2),v=r.int(3,s.d/2-1);
 return {...view({...s,u,v}),stem:model(s)+lead+" A camera is switched on only from "+F(u)+(u===1?" minute":" minutes")+" to "+F(v)+" minutes, inclusive.",parts:[
 Q("Find the time, in minutes, at which the two ferries have equal instantaneous speeds.",3,s.d/2,"Differentiate each distance expression, then equate the derivatives."),
 Q("Find the greatest lead of B, in metres, while the camera is switched on.",3,d(s,v),"The equal-speed time is outside the camera interval. The derivative of the lead is positive throughout that interval, so use the right endpoint.")]};
}});
register({...V,unknown:"ferry-dispatch-window",title:"Ferry Board: find when a lead threshold can be met",levels:[5],build({rng:r}){
 const s=setup(r),cut=r.pick([true,false]),start=cut?s.d/2:0,end=cut?s.d:5*s.d/8,leadMin=3*s.k*s.d*s.d/16;
 return {...view({...s,cut,start,end,leadMin}),stem:model(s)+lead+" A camera can record only from "+F(start)+" to "+F(end)+" minutes, and only when the lead of B is at least "+F(leadMin)+" metres.",parts:[
 Q("Find the time, in minutes, at which the lead of B stops increasing.",3,s.d/2,"Differentiate the lead and set its derivative to zero. The sign then changes from positive to negative."),
 Q("Find the earliest time, in minutes, at which the camera can record.",3,cut?start:s.d/4,"Solve the quadratic lead inequality and keep only times within the camera interval."),
 P("Find the latest time, in minutes, at which the camera can record.",2,cut?ans.int(3*s.d/4):ans.frac(5*s.d,8),"Intersect the two closed intervals.") ]};
}});
register({...D,unknown:"ferry-lead-versus-marker",title:"Ferry Board: compare the time of equal speeds with a marker",levels:[5],build({rng:r}){
 const s=setup(r),h=s.d/2,t=h+r.int(1,s.d/4), marker=b(s,t);
 return {...view({...s,h,t,marker}),stem:model(s)+lead+" In each lane there is a marker "+F(marker)+" metres from the starting line.",parts:[
 Q("Find the time, in minutes, at which the two ferries have equal instantaneous speeds.",3,h,"Differentiate both distance equations and equate the derivatives."),
 Q("Find the number of minutes between this time and the time at which ferry B reaches its marker.",3,t-h,"Set "+M("B(t)="+marker)+" and solve for "+M("t")+". Then subtract the time from part (a)."),
 Q("Find the distance, in metres, that ferry A still has to travel to its marker when ferry B reaches its marker.",2,d(s,t),"The two markers are at the same distance from the starting line. Subtract A’s distance at this time from the distance to the marker.") ]};
}});
})(typeof window==="undefined"?globalThis:window);
