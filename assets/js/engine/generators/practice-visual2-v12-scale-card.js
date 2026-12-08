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
const intro="The figures show tangent lines taken from a height-against-time graph. Dashed legs show the change in time and the change in height. Local rate of change is measured in millimetres per second. Use the labels, not a ruler.";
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
 return {params:s,graph:{shapes,alt:"Each panel shows a tangent and its two dashed measurement legs. "+a.join(" ")}};
}
const row=(title,x,y,xunit,yunit,sign)=>({title,x,y,xunit,yunit,sign});
const known=(s,title="Tangent at P",sign=1)=>row(title,s.x,s.y,s.x*s.sx+" s",s.y*s.sy+" mm",sign);
register({...C,unknown:"scale-read-leg",title:"Scale Card: read a graph's change",levels:[1],build({rng:r}){
 const s=set(r),sign=r.pick([-1,1]),j=r.int(0,1);
 return {...fig({...s,j,sign},[known(s,"Tangent at P",sign)]),stem:intro,parts:[
  Q(j?"Read the signed change in height along the tangent from left to right, in millimetres.":"Read the change in time along the tangent from left to right, in seconds.",2,j?sign*s.y*s.sy:s.x*s.sx,"Read the relevant leg. The sign of the height change depends on whether the tangent rises or falls.")]};
}});
register({...C,unknown:"scale-rate-from-legs",title:"Scale Card: calculate the actual gradient",levels:[2],build({rng:r}){
 const s=set(r),sign=r.pick([-1,1]);
 return {...fig({...s,sign},[known(s,"Tangent at P",sign)]),stem:intro,parts:[
  Q("Read the signed change in height along the tangent, in millimetres.",1,sign*s.y*s.sy,"Use the rise label and whether the tangent goes up or down."),
  R("Find the exact local rate of change at P.",2,sign*s.y*s.sy,s.x*s.sx,"Divide the signed vertical change by the change in time.")]};
}});
register({...C,unknown:"scale-compare-local-rates",title:"Scale Card: distinguish displayed steepness and actual rate",levels:[3],build({rng:r}){
 const s=set(r),y=s.y+1+Number(s.sy===s.y+1),rapid=s.y*s.sy,slow=y*(s.sy-1),order=r.shuffle([0,1]),uses=[known(s,"",1),row("",s.x,y,s.x*s.sx+" s",slow+" mm",1)];
 return {...fig({...s,otherCount:y,order},order.map((i,j)=>({...uses[i],title:"Tangent at "+"PQ"[j]}))),stem:intro+" The two figures use different vertical scales.",parts:[
  ...order.map((i,j)=>R("Find the exact local rate at "+"PQ"[j]+".",2,i===0?rapid:slow,s.x*s.sx,"Use the labelled changes in height and time, not the angle on the page.")),
  Q("Which local rate is greater? Enter one for P or two for Q.",1,order.indexOf(rapid>slow?0:1)+1,"Compare the calibrated rates with the same units.")]};
}});
register({...C,unknown:"scale-restore-calibration",title:"Scale Card: recover the units of a second display",levels:[4],build({rng:r}){
 const s=set(r),oldX=s.x*s.sx,oldY=s.y*s.sy,n=r.int(2,5),k=r.int(1,3),yCount=n*s.y,xCount=n*s.x,xScale=s.sx*k;
 return {...fig({...s,n,k,yCount,xCount},[known(s,"Display A at P"),row("Display B at P",s.x,s.y,xCount*xScale+" s",yCount+" divisions",1)]),stem:intro+" Both displays show the same tangent at P, but the marked legs cover different distances. All vertical divisions in display B represent the same number of millimetres.",parts:[
  R("Find the rate from display A.",2,oldY,oldX,"Divide the vertical change by the time change in display A."),
  Q("Find how many millimetres one vertical division represents in display B.",4,s.sy*k,"The slope is unchanged. Multiply the slope by B's horizontal time span, then divide by its number of vertical divisions.")]};
}});
register({...C,unknown:"scale-calibrate-and-transfer",title:"Scale Card: use one calibrated tangent to assess another",levels:[5],build({rng:r}){
 const s=set(r),v=r.int(2,7),w=r.int(2,6),k=r.int(1,3),sign=r.pick([-1,1]),sx=s.sx*k,sy=s.sy*k;
 const ref=known(s,"A at P"),same=row("B at P",s.x,s.y,s.x*sx+" s",s.y+" divisions",1),other=row("B at Q",w,v,w*sx+" s",v+" divisions",sign);
 return {...fig({...s,v,w,k,sign},[ref,same,other]),stem:intro+" The first two panels show the same tangent at P on different displays. The tangent at Q is shown only in display B, with the same calibration as B at P.",parts:[
  Q("Find the vertical calibration of display B, in millimetres per division.",3,sy,"Equate the two slopes at P and solve for B's unknown vertical scale."),
  R("Find the exact signed local rate at Q.",3,sign*v*sy,w*sx,"Apply B's new calibration to Q's divisions. Preserve the direction of change."),
  R("Find the local rate at Q minus the local rate at P.",2,sign*v*sy*(s.x*s.sx)-s.y*s.sy*w*sx,w*sx*s.x*s.sx,"Compare the signed rates after putting them over a common denominator.")]};
}});
register({...B,unknown:"scale-angle-limits",title:"Scale Card: design a display that separates two slopes",levels:[5],build({rng:r}){
 const s=set(r),x=r.int(2,5),n=r.int(2,4),m=n+r.int(2,5),loAngle=r.pick([40,45,50]),hiAngle=r.pick([40,45]);
 const lo=Math.tan(loAngle*degree)*x/m,hi=Math.tan(hiAngle*degree)*x/n;
 const z=(lo+hi)/2,order=r.shuffle([0,1]),directions=[n,m];
 return {...fig({...s,x,n,m,loAngle,hiAngle},order.map((j,i)=>row("Tangent "+"PQ"[i],x,directions[j],x+" s",directions[j]+" mm",1))),stem:intro+" A designer sets a scale factor: pixels per millimetre divided by pixels per second. It changes the drawn angle, but not the physical rate. When drawn, the tangent with the greater rate must make an angle of at least "+M(fmt.deg(loAngle))+" above the horizontal; the other tangent must make an angle of at most "+M(fmt.deg(hiAngle))+".",parts:[
  T("Find the smallest scale factor that meets both rules. Give your answer to three significant figures.",3,lo,"For the steeper tangent, equate drawn rise over drawn run to the tangent of the minimum angle."),
  T("Find the largest such scale factor. Give your answer to three significant figures.",3,hi,"Use the maximum allowable angle of the less steep tangent."),
  T("Find the drawn angle in degrees of the steeper tangent when the factor is halfway between those bounds. Give your answer to three significant figures.",2,Math.atan(z*m/x)/degree,"Use the unrounded bounds to find their midpoint, then apply inverse tangent to the new screen slope.")]};
}});
})(typeof window==="undefined"?globalThis:window);
