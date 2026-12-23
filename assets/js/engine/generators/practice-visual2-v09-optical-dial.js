/* V2-09. Optical desk dial: one signed display, two sensor angles. */
(function(root){
"use strict";
const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x)), deg=Math.PI/180;
const d=x=>M(fmt.deg(x)), sin=x=>Math.sin(x*deg), cos=x=>Math.cos(x*deg), read=(t,a)=>sin(t+a)+sin(t-a);
const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const Q=(p,m,x,...w)=>P(p,m,ans.int(x),...w);
const T=(p,m,x,...w)=>P(p,m,ans.sf(x,3),...w);
const X=(p,m,v,tex,...w)=>P(p,m,ans.exact(v,tex),...w);
const C={type:"t3-v2-optical-dial",home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],syllabus:["3.11"],skills:["AHL3.11.symmetry-relations","AHL3.11.related-values"],representation:"graph",format:"value",situationKey:"optical-two-sensor-dial"};
const B={...C,syllabus:["3.11","3.10"],skills:[...C.skills,"AHL3.10.compound-angle"]};
const Calc={...B,calculator:true};
const intro="A dial has a central pointer and two sensors, A and B. The angle between the pointer and each sensor is the same, with one sensor on each side of the pointer. All angles on the dial are measured anticlockwise from "+M("0^\\circ")+". Each sensor gives the sine of its own angle, and the display shows the sum of these two values.";
const mark=(a,r)=>[r*cos(a),r*sin(a)];
const line=(from,to,dashed=false)=>({type:"line",from,to,dashed});
const label=(at,text)=>({type:"text",at,text});
function dial(z,ticks,legend=[]){
 const shapes=[{type:"circle",centre:[0,0],radius:1},line([-1,0],[1,0],true),label([1.37,0],"0°")];
 for(const [a,caption] of ticks){shapes.push(line([0,0],mark(a,1)),{type:"point",at:mark(a,1),label:caption,dot:false,dir:mark(a,1)});}
 for(let j=0;j<legend.length;j++)shapes.push(label([0,-1.35-j*.36],legend[j]));
 return {params:z,graph:{shapes,alt:"Dial with angles measured anticlockwise from the right-hand reference. "+ticks.map(x=>x[1]).join("; ")+". "+legend.join("; ")}};
}
function receipt(z,a,b){
 return {params:z,graph:{shapes:[line([0,0],[5.3,0]),line([5.3,0],[5.3,2.2]),line([5.3,2.2],[0,2.2]),line([0,2.2],[0,0]),line([0,1.1],[5.3,1.1],true),label([2.65,1.65],"Start: "+a),label([2.65,.55],"After a quarter-turn: "+b)],alt:"Value before the turn: "+a+". Value after a quarter-turn: "+b+"."}};
}
const exact=(a)=>({30:[.5,"\\dfrac{1}{2}"],45:[Math.SQRT1_2,"\\dfrac{\\sqrt{2}}{2}"],60:[Math.sqrt(3)/2,"\\dfrac{\\sqrt{3}}{2}"],90:[1,"1"],0:[0,"0"]}[a]);
register({...C,unknown:"dial-reflected-angle",title:"Dial with two sensors: find an angle",levels:[1],build({rng:r}){
 const a=r.int(20,69);return {...dial({a},[[a,"Sensor A: "+a+"°"],[-a,"Sensor B"]]),stem:intro+" The pointer is at "+M("0^\\circ")+".",parts:[
  Q("Find the angle of sensor B, in degrees. Give a negative value for a clockwise angle.",2,-a,"The two sensors are reflections of each other in the line of the pointer.")]};
}});
register({...C,unknown:"dial-cancel-readings",title:"Dial with two sensors: add two sines",levels:[2],build({rng:r}){
 const a=r.pick([30,45,60,120,135,150]),e=exact(a>90?180-a:a),start=r.int(0,1)*180,side=r.pick([1,-1]),k=(start===0?1:-1)*side,at=(start+side*a+360)%360;
 return {...dial({a,start,side},[[at,"Sensor A: "+at+"°"],[start-side*a,"Sensor B"]]),stem:intro+" The pointer is at "+d(start)+".",parts:[
  X("Find the exact value given by sensor A.",1,k*e[0],(k<0?"-":"")+e[1],"Read A’s angle from the dial and use its sine."),
  X("Find the exact value given by sensor B.",2,-k*e[0],(k>0?"-":"")+e[1],"Sensor B is the reflection of sensor A in the horizontal line. The sine changes sign."),
  Q("Write down the value on the display.",1,0,"The two values are equal and opposite, so their sum is zero.")]};
}});
register({...C,unknown:"dial-nonzero-centre",title:"Dial with two sensors: compare exact values before and after a turn",levels:[3],build({rng:r}){
 const t=r.pick([15,30,45,60,75]),a=t,offset=r.pick([90,180,270,-90,-270]),s=t+a,e=exact(s>90?180-s:s),up=offset===90||offset===-270;
 const alt=offset===180?-e[0]:(up?1:-1)*(cos(s)+1),altTex=offset===180?"-"+e[1]:(up?"":"-")+({30:"\\dfrac{2+\\sqrt{3}}{2}",60:"\\dfrac{3}{2}",90:"1",120:"\\dfrac{1}{2}",150:"\\dfrac{2-\\sqrt{3}}{2}"})[s];
 return {...dial({t,a,offset},[[s,"Sensor A: "+s+"°"],[0,"Sensor B"]]),stem:intro+" At first, sensor B is at "+M("0^\\circ")+". The pointer and both sensors are then turned together "+(offset<0?"clockwise":"anticlockwise")+" through "+d(Math.abs(offset))+".",parts:[
  X("Find the exact value on the display before the turn.",2,e[0],e[1],"Before the turn the sine for sensor B is zero. Use the marked angle of sensor A."),
  X("Find the exact value on the display after the turn.",3,alt,altTex,(offset<0?"Subtract the turn from":"Add the turn to")+" each sensor angle, then find the two sines and add them.")]};
}});
register({...B,unknown:"dial-zero-retest",title:"Dial with two sensors: choose a test",levels:[4],build({rng:r}){
 const a=r.pick([30,45,60,120,135,150]),start=r.int(0,1)*180,ref=a>90?180-a:a,e=exact(90-ref),sign=(start===0)===(a<90)?1:-1;
 const turns=r.shuffle([90,180]),j=turns.indexOf(90),test="AB"[j],symbol=({30:"\\sqrt{3}",45:"\\sqrt{2}",60:"1"})[ref];
 return {...dial({a,start,turns},turns.map((t,i)=>[start+t,"Test "+"AB"[i]+": "+t+"° turn"])),stem:intro+" The angle between the pointer and each sensor is either "+d(a)+" or "+d(90)+". At first, the pointer is at "+d(start)+", and the display shows zero in both cases. In a test, the pointer and both sensors are turned together anticlockwise. The diagram shows the position of the pointer after test A and after test B.",parts:[
  X("The angle between the pointer and each sensor is "+d(a)+". Find the exact value on the display after test "+test+".",3,sign*2*e[0],(sign<0?"-":"")+symbol,"After a quarter-turn, the two sines are equal. Their size is the size of the cosine of the angle between the pointer and each sensor."),
  Q("The angle between the pointer and each sensor is "+d(90)+". Find the value on the display after test "+test+".",2,0,"The two sines are still equal and opposite when this angle is a quarter-turn."),
  Q("Which test shows which of the two angles is correct? Enter $1$ for test A or $2$ for test B.",1,j+1,"The quarter-turn gives different values on the display. A half-turn puts the pointer on the horizontal line again, so the display shows zero for both angles.")]};
}});
register({...Calc,unknown:"dial-detection-threshold",title:"Dial with two sensors: choose the best of three positions",levels:[5],build({rng:r}){
 const [a,b]=r.pick([[15,45],[25,65],[35,75],[15,55]]),sorted=r.pick([[15,30,60],[15,45,75],[20,35,70]]);
 const gap=t=>Math.abs(read(t,a)-read(t,b)),limit=Math.round(50*(gap(sorted[1])+gap(sorted[2])))/100;
 const q=r.shuffle(sorted),i=q.findIndex(t=>gap(t)>=limit);
 return {...dial({a,b,q,limit},q.map((t,j)=>[t,"Mark "+"ABC"[j]+": "+t+"°"])),stem:intro+" The angle between the pointer and each sensor is either "+d(a)+" or "+d(b)+". To find out which, the pointer is turned to one of the marks A, B and C shown in the diagram. The two possible values on the display must differ by at least "+F(limit)+".",parts:[
  ...q.map((t,j)=>T("Find the positive difference between the two possible values on the display when the pointer is at mark "+"ABC"[j]+". Give your answer to three significant figures.",2,gap(t),"Find the value on the display for each of the two possible angles. Subtract the smaller value from the larger one.")),
  Q("Which mark should be used? Enter $1$ for A, $2$ for B or $3$ for C.",2,i+1,"Compare the unrounded differences to the required minimum.")]};
}});
register({...Calc,unknown:"dial-infer-two-settings",title:"Dial with two sensors: find two unknown angles",levels:[5],build({rng:r}){
 const t=r.pick([15,25,30,40,50,60,65,75]),a=r.pick([15,25,35,45,55,65,75]);
 const x=read(t,a),y=read(t+90,a);
 return {...receipt({t,a,x,y},x.toFixed(5),y.toFixed(5)),stem:intro+" At first, the angle of the pointer is between "+M("0^\\circ")+" and "+M("90^\\circ")+". The angle between the pointer and each sensor is also between "+M("0^\\circ")+" and "+M("90^\\circ")+". The pointer and both sensors are then turned together anticlockwise through "+M("90^\\circ")+". The diagram shows the value on the display before and after this turn.",parts:[
  T("Find the angle of the pointer before the turn, in degrees. Give your answer to three significant figures.",4,t,"Let the pointer be at angle "+M("p")+" before the turn, and let "+M("q")+" be the angle between the pointer and each sensor. The compound-angle identities give "+M("2\\sin p\\cos q")+" for the first value and "+M("2\\cos p\\cos q")+" for the second. Dividing gives "+M("\\tan p")+"."),
  T("Find the angle between the pointer and each sensor, in degrees. Give your answer to three significant figures.",4,a,"The square root of the sum of the squares of the two values is "+M("2\\cos q")+". Use the inverse cosine to find "+M("q")+".")]};
}});
})(typeof window==="undefined"?globalThis:window);
