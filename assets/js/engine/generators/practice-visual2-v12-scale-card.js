/* V2-12: axes determine a tangent's gradient, not how steep it looks. */
(function(root){
"use strict";
const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x)), degree=Math.PI/180;
const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const Q=(p,m,x,...w)=>P(p,m,ans.int(x),...w);
const R=(p,m,n,d,...w)=>P(p,m,ans.frac(n,d),...w);
const T=(p,m,x,...w)=>P(p,m,ans.sf(x,3),...w);
const C={type:"t5-v2-scale-card",home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],syllabus:["5.1"],skills:["SL5.1.gradient-from-graph","SL5.1.interpret-derivative"],representation:"graph",format:"value",situationKey:"screen-scale-tangent-calibration"};
const B={...C,syllabus:["5.1","3.2"],skills:[...C.skills,"SL3.2.right-ratio"],calculator:true};
const intro="Each diagram shows a tangent to a graph of height, in millimetres, against time, in seconds. The dashed lines show the change in time and the change in height along part of the tangent. The diagrams are not drawn to scale.";
const set=r=>({x:r.int(2,5),y:r.int(2,6),sx:r.int(2,4),sy:r.int(2,5)});
const L=(from,to,dashed=false)=>({type:"line",from,to,dashed});
const txt=(at,text)=>({type:"text",at,text});
function fig(s,rows,opts={}){
 const shapes=[],a=[];
 rows.forEach(({title,x,y,xunit,yunit,sign=1},i)=>{
  const left=(i%2)*7.5,base=-Math.floor(i/2)*6,run=x*.64,R=y*.46,h=R*sign;
  const A=[left+1,base+1.9],D=[A[0]+run,A[1]],B=[D[0],D[1]+h],mid=(a,b)=>a.map((v,j)=>(v+b[j])/2);
  shapes.push(L(A,B),L(A,D,true),L(D,B,true),txt([left+3,base+4.9],title),
   txt([mid(A,D)[0],base+(sign<0?2.57:1.28)],xunit),txt([B[0]+1.14,mid(D,B)[1]],yunit));
  a.push(title+": horizontal "+xunit+"; vertical "+yunit+(sign<0?" down.":" up."));
 });
 return {params:s,graph:{shapes,alt:"Each panel shows a tangent and its two dashed lines. "+a.join(" ")}};
}
const row=(title,x,y,xunit,yunit,sign)=>({title,x,y,xunit,yunit,sign});
const known=(s,title="Tangent at P",sign=1)=>row(title,s.x,s.y,s.x*s.sx+" s",s.y*s.sy+" mm",sign);
register({...C,unknown:"scale-read-leg",title:"Scale Card: read a graph's change",levels:[1],build({rng:r}){
 const s=set(r),sign=r.pick([-1,1]),j=r.int(0,1);
 return {...fig({...s,j,sign},[known(s,"Tangent at P",sign)]),stem:intro,parts:[
  Q(j?"Write down the change in height along the tangent from left to right, in millimetres. Give a negative answer for a decrease.":"Write down the change in time along the tangent from left to right, in seconds.",2,j?sign*s.y*s.sy:s.x*s.sx,"Read the label on the dashed line. A change in height is positive if the tangent rises and negative if it falls.")]};
}});
register({...C,unknown:"scale-rate-from-legs",title:"Scale Card: calculate the actual gradient",levels:[2],build({rng:r}){
 const s=set(r),sign=r.pick([-1,1]);
 return {...fig({...s,sign},[known(s,"Tangent at P",sign)]),stem:intro,parts:[
  Q("Write down the change in height along the tangent from left to right, in millimetres. Give a negative answer for a decrease.",1,sign*s.y*s.sy,"Read the label on the vertical dashed line and check whether the tangent goes up or down."),
  R("Find the exact rate of change of height at P, in millimetres per second.",2,sign*s.y*s.sy,s.x*s.sx,"Divide the change in height by the change in time.")]};
}});
register({...C,unknown:"scale-compare-local-rates",title:"Scale Card: distinguish displayed steepness and actual rate",levels:[3],build({rng:r}){
 const s=set(r),y=s.y+1+Number(s.sy===s.y+1),rapid=s.y*s.sy,slow=y*(s.sy-1),order=r.shuffle([0,1]),uses=[known(s,"",1),row("",s.x,y,s.x*s.sx+" s",slow+" mm",1)];
 return {...fig({...s,otherCount:y,order},order.map((i,j)=>({...uses[i],title:"Tangent at "+"PQ"[j]}))),stem:intro+" The two diagrams have different vertical scales.",parts:[
  ...order.map((i,j)=>R("Find the exact rate of change of height at "+"PQ"[j]+", in millimetres per second.",2,i===0?rapid:slow,s.x*s.sx,"Use the labelled changes in height and time, not the angle on the page.")),
  Q("At which point is the rate of change greater? Enter "+M("1")+" for P or "+M("2")+" for Q.",1,order.indexOf(rapid>slow?0:1)+1,"Compare the two rates, which have the same units.")]};
}});
register({...C,unknown:"scale-restore-calibration",title:"Scale Card: recover the units of a second display",levels:[4],build({rng:r}){
 const s=set(r),oldX=s.x*s.sx,oldY=s.y*s.sy,n=r.int(2,5),k=r.int(1,3),yCount=n*s.y,xCount=n*s.x,xScale=s.sx*k;
 return {...fig({...s,n,k,yCount,xCount},[known(s,"Display A at P"),row("Display B at P",s.x,s.y,xCount*xScale+" s",yCount+" divisions",1)]),stem:intro+" Displays A and B show the same tangent at P, but for different changes in time. Heights in display B are given in divisions, where every division is the same number of millimetres.",parts:[
  R("Use display A to find the exact rate of change of height at P, in millimetres per second.",2,oldY,oldX,"Divide the change in height by the change in time in display A."),
  Q("Find the number of millimetres represented by one division in display B.",4,s.sy*k,"The rate of change at P is the same in both displays. Multiply it by the change in time in display B, then divide by the number of divisions.")]};
}});
register({...C,unknown:"scale-calibrate-and-transfer",title:"Scale Card: use one calibrated tangent to assess another",levels:[5],build({rng:r}){
 const s=set(r),v=r.int(2,7),w=r.int(2,6),k=r.int(1,3),sign=r.pick([-1,1]),sx=s.sx*k,sy=s.sy*k;
 const ref=known(s,"A at P"),same=row("B at P",s.x,s.y,s.x*sx+" s",s.y+" divisions",1),other=row("B at Q",w,v,w*sx+" s",v+" divisions",sign);
 return {...fig({...s,v,w,k,sign},[ref,same,other]),stem:intro+" The first two diagrams show the same tangent at P on two displays, A and B. The third diagram shows the tangent at another point Q on display B. Heights in display B are given in divisions, where every division is the same number of millimetres.",parts:[
  Q("Find the number of millimetres represented by one division in display B.",3,sy,"The rate of change at P is the same in both displays. Equate the two expressions for it and solve for the number of millimetres in one division."),
  R("Find the exact rate of change of height at Q, in millimetres per second.",3,sign*v*sy,w*sx,"Change the divisions at Q to millimetres and divide by the change in time. The rate is negative if the tangent falls."),
  R("Find the exact value of the rate of change at Q minus the rate of change at P, in millimetres per second.",2,sign*v*sy*(s.x*s.sx)-s.y*s.sy*w*sx,w*sx*s.x*s.sx,"Write the two rates with a common denominator and subtract. Keep the sign of each rate.")]};
}});
register({...B,unknown:"scale-angle-limits",title:"Scale Card: design a display that separates two slopes",levels:[5],build({rng:r}){
 const s=set(r),x=r.int(2,5),n=r.int(2,4),m=n+r.int(2,5),loAngle=r.pick([40,45,50]),hiAngle=r.pick([40,45]);
 const lo=Math.tan(loAngle*degree)*x/m,hi=Math.tan(hiAngle*degree)*x/n;
 const z=(lo+hi)/2,order=r.shuffle([0,1]),directions=[n,m];
 return {...fig({...s,x,n,m,loAngle,hiAngle},order.map((j,i)=>row("Tangent "+"PQ"[i],x,directions[j],x+" s",directions[j]+" mm",1))),stem:intro+" On a screen, the vertical scale is "+M("a")+" pixels per millimetre and the horizontal scale is "+M("b")+" pixels per second. Let "+M("k=\\dfrac{a}{b}")+". On the screen, the tangent with the greater rate of change must make an angle of at least "+M(fmt.deg(loAngle))+" with the horizontal, and the other tangent must make an angle of at most "+M(fmt.deg(hiAngle))+" with the horizontal.",parts:[
  T("Find the smallest value of "+M("k")+" that meets both conditions. Give your answer to three significant figures.",3,lo,"On the screen, the gradient of each tangent is "+M("k")+" multiplied by its rate of change. For the steeper tangent, set this equal to the tangent of its smallest allowed angle."),
  T("Find the largest value of "+M("k")+" that meets both conditions. Give your answer to three significant figures.",3,hi,"Use the largest allowed angle of the less steep tangent."),
  T("The value of "+M("k")+" is halfway between the values in parts (a) and (b). Find the angle that the steeper tangent makes with the horizontal on the screen, in degrees. Give your answer to three significant figures.",2,Math.atan(z*m/x)/degree,"Use the unrounded values to find the value halfway between them. Then use inverse tangent with the new gradient on the screen.")]};
}});
})(typeof window==="undefined"?globalThis:window);
