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
const model=s=>"The diagram shows part of the slope field of the differential equation "+M("\\dfrac{\\mathrm{d}y}{\\mathrm{d}x}="+s.m+"+"+(s.k===1?"":fmt.num(s.k))+"(g(x)-y)")+", where "+M("g(x)="+s.b+"+"+(s.m===1?"":s.m)+"x")+". The dashed line is the graph of "+M("y=g(x)")+".";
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
  note(pt(0,g(s,0)-4.5),"x = 0"),note(pt(3,g(s,3)-4.5),"x = 3"),note(pt(1.7,g(s,1.7)+4.45),"Dashed: y = g(x)"));
 for(const [x,y,label] of marks){
  const sl=f(s,x,y), len=.42/Math.hypot(xscale,sl);
  shapes.push(L(pt(x-len,y-len*sl),pt(x+len,y+len*sl)),{type:"point",at:pt(x,y),label,dir:[x<1?-1:1,y>=g(s,x)?1:-1]});
 }
 for(const [x,low,high] of gates){
  if(x!==3)shapes.push(note(pt(x,g(s,x)-4.5),"x = "+x));
  const y=g(s,x);shapes.push(L(pt(x,y+low),pt(x,y+high)),{type:"point",at:pt(x,y+high),label:"",dot:true});
 }
 const description=marks.map(([x,y,name])=>name+" at ("+x+", "+y+"); its stroke "+(f(s,x,y)<0?"falls":f(s,x,y)>0?"rises":"is horizontal"));
 return {params:s,graph:{shapes,alt:"Slope field. The dashed line is y = g(x). The short strokes show the gradient of the solution curves. "+description.join(". ") + (gates.length?". The vertical segments show the allowed intervals measured from the dashed line.":"")}};
}
register({...C,unknown:"guide-direction-at-mark",title:"Slope field: positive or negative gradient",levels:[1],build({rng:r}){
 const s=set(r),above=(s.m+1)/s.k,below=-2,order=r.shuffle([above,below]),askFall=r.int(0,1)===1;
 return {...fig({...s,order,askFall},order.map((gap,i)=>[3*i,g(s,3*i)+gap,"PQ"[i]])),stem:"The diagram shows part of the slope field of a differential equation. The dashed line "+M("y=g(x)")+" is one of the solution curves.",parts:[
  Q("At which marked point does the solution curve have a "+(askFall?"negative":"positive")+" gradient? Enter $1$ for P or $2$ for Q.",2,order.indexOf(askFall?above:below)+1,"Look at the stroke at each marked point. It "+(askFall?"falls":"rises")+" from left to right when the gradient is "+(askFall?"negative":"positive")+".")]};
}});
register({...C,unknown:"guide-gradient-at-mark",title:"Slope field: calculate a gradient at a point",levels:[2],build({rng:r}){
 const s=set(r),x=r.int(1,3),e=r.pick([-3,-2,2,3]),y=g(s,x)+e;
 return {...fig({...s,x,y},[[x,y,"P ("+x+", "+y+")"]]),stem:model(s),parts:[
  Q("Write down the gradient of the dashed line.",1,s.m,"The gradient is the coefficient of "+M("x")+" in "+M("g(x)")+"."),
  Q("Find the gradient of the solution curve at P.",3,f(s,x,y),"Read the coordinates of P from the diagram and substitute them into the differential equation.")]};
}});
register({...C,unknown:"guide-closes-gap",title:"Slope field: compare the gradients at two points",levels:[3],build({rng:r}){
 const s=set(r),u=r.int(1,3),e=r.int(2,4),p=[u,g(s,u)+e],q=[u-1,g(s,u-1)-e];
 return {...fig({...s,p,q},[[...p,"P ("+p.join(", ")+")"],[...q,"Q ("+q.join(", ")+")"]]),stem:model(s),parts:[
  Q("At P, find the gradient of the solution curve minus the gradient of the dashed line.",3,f(s,...p)-s.m,"Use the differential equation to find the gradient at P, then subtract the gradient of the dashed line."),
  Q("At Q, find the gradient of the solution curve minus the gradient of the dashed line.",2,f(s,...q)-s.m,"Q is below the dashed line, so the difference has the opposite sign.")]};
}});
register({...E,unknown:"guide-advance-from-stroke",title:"Slope field: two steps of Euler's method",levels:[4],build({rng:r}){
 const s=set(r),x=r.int(0,1),e=r.pick([-3,-2,2,3]),y=g(s,x)+e,h=r.pick([.25,.5]),y1=y+h*f(s,x,y),y2=y1+h*f(s,x+h,y1);
 return {...fig({...s,x,y,h},[[x,y,"Start ("+x+", "+y+")"]]),stem:model(s)+" Euler's method with step size "+F(h)+" is used to approximate the solution curve that starts at the marked point.",parts:[
  Q("Find the approximate value of "+M("y")+" after the first step.",3,y1,"Multiply the gradient at the starting point by the step size, and add this to the starting value of "+M("y")+"."),
  Q("Find the approximate value of "+M("y-g(x)")+" after the second step.",3,y2-g(s,x+2*h),"Find the gradient at the new point first. After the second step, subtract the value of "+M("g(x)")+" for the final value of "+M("x")+".")]};
}});
register({...E,unknown:"guide-inverse-gates",title:"Euler's method: find the possible starting values",levels:[5],build({rng:r}){
 const s={...set(r),k:r.pick([.25,.5,.75])},lo=r.int(2,4),hi=lo+r.int(1,3),p=1-s.k;
 const gates=[[1,0,hi*p],[2,lo*p*p,(hi+2)*p*p],[3,(lo-1)*p**3,(hi+1)*p**3]];
 const table=gates.map(([x,l,h])=>M(fmt.num(l)+"\\le d("+x+")\\le "+fmt.num(h))).join(", ").replace(/, ([^,]*)$/," and $1");
 return {...fig({...s,lo,hi,gates},[],gates),stem:model(s)+" Euler's method with step size "+F(1)+" is used to approximate a solution, starting at "+M("x=0")+". Let "+M("d(x)")+" be the approximate value of "+M("y")+" minus "+M("g(x)")+". The solution must satisfy "+table+". The vertical segments in the diagram show these intervals.",parts:[
  Q("Find "+M("d(1)")+" when "+M("d(0)="+(lo+1))+".",2,(lo+1)*p,"Find the approximate value of "+M("y")+" after one step and the value of "+M("g(1)")+", then subtract."),
  Q("Find the smallest value of "+M("d(0)")+" for which all three conditions are satisfied.",3,lo,"Each step multiplies the difference by "+F(p)+". Use this to turn each lower limit into a condition on "+M("d(0)")+", and choose the largest."),
  Q("Find the largest value of "+M("d(0)")+" for which all three conditions are satisfied.",3,hi,"Turn each upper limit into a condition on "+M("d(0)")+" in the same way, and choose the smallest.")]};
}});
register({...V,unknown:"guide-select-step-size",title:"Euler's method: compare two step sizes",levels:[5],build({rng:r}){
 const s={...set(r),k:r.pick([1.25,1.5,1.75])},d=r.int(2,7),steps=r.shuffle([1,.5]),read=(h,n)=>d*(1-h*s.k)**(n/h),j=steps.indexOf(.5);
 return {...fig({...s,d,steps},[[0,s.b+d,"Start (0, "+(s.b+d)+")"]]),stem:model(s)+" Euler's method is used in two ways to approximate the solution curve that starts at the marked point: calculation A has step size "+F(steps[0])+" and calculation B has step size "+F(steps[1])+". Let "+M("d(x)")+" be the approximate value of "+M("y")+" minus "+M("g(x)")+". A calculation is accepted only if "+M("0\\le d(x)\\le "+fmt.num(d/2))+" at both "+M("x=1")+" and "+M("x=2")+".",parts:[
  Q("For calculation A, find "+M("d(1)")+".",2,read(steps[0],1),"The number of steps needed to reach "+M("x=1")+" is "+F(1/steps[0])+"."),
  Q("For calculation B, find "+M("d(1)")+".",2,read(steps[1],1),"The number of steps needed to reach "+M("x=1")+" is "+F(1/steps[1])+"."),
  Q("Only one of the calculations satisfies the condition at "+M("x=1")+". For this calculation, find "+M("d(2)")+".",3,read(.5,2),"Continue this calculation from its value at "+M("x=1")+"."),
  Q("Which calculation is accepted? Enter $1$ for A or $2$ for B.",1,j+1,"The smaller step size satisfies both conditions. With the larger step size, the approximate value is below "+M("g(x)")+" at "+M("x=1")+".")]};
}});
})(typeof window==="undefined"?globalThis:window);
