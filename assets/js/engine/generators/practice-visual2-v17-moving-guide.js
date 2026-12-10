/* V2-17: follow a moving target on a slope field and check Euler estimates. */
(function(root){
"use strict";
const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const Q=(p,m,x,...w)=>P(p,m,Number.isInteger(x)?ans.int(x):ans.frac(Math.round(x*4096),4096),...w);
const C={type:"t5-v2-moving-guide",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],syllabus:["5.15"],skills:["AI-AHL5.15.gradient-at-point"],representation:"graph",format:"value",situationKey:"moving-guide-euler"};
const E={...C,syllabus:["5.15","5.16"],skills:[...C.skills,"AI-AHL5.16.single-equation","AI-AHL5.16.use-output"]};
const V={...E,skills:[...E.skills,"AI-AHL5.16.accuracy"]};
const set=r=>({m:r.int(1,3),b:r.int(2,7),k:r.pick([.5,1,1.5])});
const g=(s,x)=>s.b+s.m*x, f=(s,x,y)=>s.m+s.k*(g(s,x)-y);
const model=s=>"The dashed guide has height "+M("g(x)="+s.b+"+"+(s.m===1?"":s.m)+"x")+". The short strokes show the gradient of a probe's path. The probe follows "+M("\\dfrac{\\mathrm{d}y}{\\mathrm{d}x}="+s.m+"+"+fmt.num(s.k)+"(g(x)-y)")+".";
const L=(from,to,dashed=false)=>({type:"line",from,to,dashed});
const note=(at,text)=>({type:"text",at,text});
function fig(s,marks=[],gates=[]){
 const shapes=[],xscale=2.2,xmax=3.35,pt=(x,y)=>[x*xscale,y];
 // Preserve the intended curve and tangent direction under one declared plotting transform.
 for(let x=0;x<=3;x++)for(const e of [-3,-1.5,0,1.5,3]){
  const y=g(s,x)+e;
  if(marks.some(([a,b])=>Math.abs(a-x)<=1&&Math.abs(b-y)<3.05)||gates.some(([a,lo,hi])=>a===x&&e>=lo-.7&&e<=hi+.7))continue;
  const sl=f(s,x,y), len=.34/Math.hypot(xscale,sl);
  shapes.push(L(pt(x-len,y-len*sl),pt(x+len,y+len*sl)));
 }
 shapes.push(L(pt(0,g(s,0)),pt(xmax,g(s,xmax)),true),
  note(pt(0,g(s,0)-4.5),"x = 0"),note(pt(3,g(s,3)-4.5),"x = 3"),note(pt(1.7,g(s,1.7)+4.45),"Dashed: guide"));
 for(const [x,y,label] of marks){
  const sl=f(s,x,y), len=.42/Math.hypot(xscale,sl);
  shapes.push(L(pt(x-len,y-len*sl),pt(x+len,y+len*sl)),{type:"point",at:pt(x,y),label,dir:[x<1?-1:1,y>=g(s,x)?1:-1]});
 }
 for(const [x,low,high] of gates){
  if(x!==3)shapes.push(note(pt(x,g(s,x)-4.5),"x = "+x));
  const y=g(s,x);shapes.push(L(pt(x,y+low),pt(x,y+high)),{type:"point",at:pt(x,y+high),label:"",dot:true});
 }
 const description=marks.map(([x,y,name])=>name+" at ("+x+", "+y+"); its stroke "+(f(s,x,y)<0?"falls":f(s,x,y)>0?"rises":"is horizontal"));
 return {params:s,graph:{shapes,alt:"The dashed line is the guide. The slope strokes show direction from left to right. "+description.join(". ") + (gates.length?". The marked gates show allowed intervals above the guide.":"")}};
}
register({...C,unknown:"guide-direction-at-mark",title:"Moving Guide: read the local direction",levels:[1],build({rng:r}){
 const s=set(r),above=(s.m+1)/s.k,below=-2,order=r.shuffle([above,below]),askFall=r.int(0,1)===1;
 return {...fig({...s,order,askFall},order.map((gap,i)=>[3*i,g(s,3*i)+gap,"PQ"[i]])),stem:"The dashed line is a moving guide. A short stroke at each point shows the direction of a path as the horizontal coordinate increases.",parts:[
  Q("Which marked path is "+(askFall?"falling":"rising")+" as you move to the right? Enter one for P or two for Q.",2,order.indexOf(askFall?above:below)+1,"Read the stroke at each marked point from left to right.")]};
}});
register({...C,unknown:"guide-gradient-at-mark",title:"Moving Guide: calculate a marked tangent slope",levels:[2],build({rng:r}){
 const s=set(r),x=r.int(1,3),e=r.pick([-3,-2,2,3]),y=g(s,x)+e;
 return {...fig({...s,x,y},[[x,y,"P ("+x+", "+y+")"]]),stem:model(s),parts:[
  Q("At P, find the gradient of the guide.",1,s.m,"The guide is the straight line in the model."),
  Q("Find the gradient of the probe's path at P.",3,f(s,x,y),"Read P from the diagram, substitute both coordinates, and distinguish the probe from the guide.")]};
}});
register({...C,unknown:"guide-closes-gap",title:"Moving Guide: compare a moving guide and an approaching path",levels:[3],build({rng:r}){
 const s=set(r),u=r.int(1,3),e=r.int(2,4),p=[u,g(s,u)+e],q=[u-1,g(s,u-1)-e];
 return {...fig({...s,p,q},[[...p,"P ("+p.join(", ")+")"],[...q,"Q ("+q.join(", ")+")"]]),stem:model(s),parts:[
  Q("At P, find the probe's gradient minus the guide's gradient.",3,f(s,...p)-s.m,"Subtract the straight-line guide's gradient from the probe's at P."),
  Q("At Q, find the probe's gradient minus the guide's gradient.",2,f(s,...q)-s.m,"The probe now starts below the guide, changing the sign of the difference.")]};
}});
register({...E,unknown:"guide-advance-from-stroke",title:"Moving Guide: step from a marked point and compare positions",levels:[4],build({rng:r}){
 const s=set(r),x=r.int(0,1),e=r.pick([-3,-2,2,3]),y=g(s,x)+e,h=r.pick([.25,.5]),y1=y+h*f(s,x,y),y2=y1+h*f(s,x+h,y1);
 return {...fig({...s,x,y,h},[[x,y,"Start ("+x+", "+y+")"]]),stem:model(s)+" Start at the marked point and use Euler's method with step size "+F(h)+".",parts:[
  Q("Find the first estimated height of the probe.",3,y1,"Add step size times the gradient at the marked starting point."),
  Q("After the second step, find the estimated probe height minus the guide height.",3,y2-g(s,x+2*h),"Recalculate the gradient at the new point first. Subtract the guide height at the same final horizontal coordinate.")]};
}});
register({...E,unknown:"guide-inverse-gates",title:"Moving Guide: work backwards from checkpoint bands",levels:[5],build({rng:r}){
 const s={...set(r),k:r.pick([.25,.5,.75])},lo=r.int(2,4),hi=lo+r.int(1,3),p=1-s.k;
 const gates=[[1,0,hi*p],[2,lo*p*p,(hi+2)*p*p],[3,(lo-1)*p**3,(hi+1)*p**3]];
 const table=gates.map(([x,l,h])=>"At "+M("x="+x)+": from "+F(l)+" to "+F(h)+".").join(" ");
 return {...fig({...s,lo,hi,gates},[],gates),stem:model(s)+" Use Euler's method with step size "+F(1)+". At each gate, the height of the probe minus the height of the guide must lie in the stated interval, including endpoints. "+table,parts:[
  Q("If the initial difference is "+F(lo+1)+", find the estimated difference at the first gate.",2,(lo+1)*p,"Take a step in the probe height and the guide height, then subtract."),
  Q("Find the smallest initial difference that meets all three conditions.",3,lo,"Each step multiplies the difference by the same positive factor. Translate all lower bounds back to the start and choose the largest."),
  Q("Find the largest initial difference that meets all three conditions.",3,hi,"Translate each upper bound back to the start and take the smallest; check at both other gates.")]};
}});
register({...V,unknown:"guide-select-step-size",title:"Moving Guide: select an Euler step that meets two checks",levels:[5],build({rng:r}){
 const s={...set(r),k:r.pick([1.25,1.5,1.75])},d=r.int(2,7),steps=r.shuffle([1,.5]),read=(h,n)=>d*(1-h*s.k)**(n/h),j=steps.indexOf(.5);
 return {...fig({...s,d,steps},[[0,s.b+d,"Start (0, "+(s.b+d)+")"]]),stem:model(s)+" Compare two Euler calculations: method A uses step "+F(steps[0])+" and method B uses step "+F(steps[1])+". At both "+M("x=1")+" and "+M("x=2")+", the estimated height must be at least as high as the guide and no more than "+F(d/2)+" above it.",parts:[
  Q("For method A, find the probe height minus the guide height at "+M("x=1")+".",2,read(steps[0],1),"Apply the update once or twice to reach the checkpoint, depending on the step."),
  Q("For method B, find the probe height minus the guide height at "+M("x=1")+".",2,read(steps[1],1),"Use the other step size and compare at the same horizontal coordinate."),
  Q("For whichever method passes the first checkpoint, find its difference at "+M("x=2")+".",3,read(.5,2),"Continue with the method that stayed within the first band. Do not start over at the guide."),
  Q("Which method passes both checks? Enter one for A or two for B.",1,j+1,"The smaller step meets both bands in this calculation; the larger step goes below the guide at the first checkpoint.")]};
}});
})(typeof window==="undefined"?globalThis:window);
