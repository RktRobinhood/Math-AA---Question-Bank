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
const intro="Two sensors are fixed the same number of degrees from the centre pointer, one on each side. Each reads the sine of its own angle. The display adds the two signed readings.";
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
 return {params:z,graph:{shapes:[line([0,0],[5.3,0]),line([5.3,0],[5.3,2.2]),line([5.3,2.2],[0,2.2]),line([0,2.2],[0,0]),line([0,1.1],[5.3,1.1],true),label([2.65,1.65],"Start: "+a),label([2.65,.55],"After a quarter-turn: "+b)],alt:"Start reading "+a+". After a quarter-turn the reading is "+b+"."}};
}
const exact=(a)=>({30:[.5,"\\dfrac{1}{2}"],45:[Math.SQRT1_2,"\\dfrac{\\sqrt{2}}{2}"],60:[Math.sqrt(3)/2,"\\dfrac{\\sqrt{3}}{2}"],90:[1,"1"],0:[0,"0"]}[a]);
register({...C,unknown:"dial-reflected-angle",title:"Optical Dial: identify the reflected sensor angle",levels:[1],build({rng:r}){
 const a=r.int(20,69);return {...dial({a},[[a,"Sensor A: "+a+"°"],[-a,"Sensor B"]]),stem:intro+" The centre pointer is on the reference line.",parts:[
  Q("Give the signed angle of sensor B in degrees. Use a negative value for a clockwise angle.",2,-a,"The two sensor angles are reflections across the centre line.")]};
}});
register({...C,unknown:"dial-cancel-readings",title:"Optical Dial: add signed reflected readings",levels:[2],build({rng:r}){
 const a=r.pick([30,45,60,120,135,150]),e=exact(a>90?180-a:a),start=r.int(0,1)*180,side=r.pick([1,-1]),k=(start===0?1:-1)*side,at=(start+side*a+360)%360;
 return {...dial({a,start,side},[[at,"Sensor A: "+at+"°"],[start-side*a,"Sensor B"]]),stem:intro+" The centre pointer is at "+d(start)+".",parts:[
  X("Find the exact reading at A.",1,k*e[0],(k<0?"-":"")+e[1],"Read A’s angle from the dial and use its sine."),
  X("Find the exact reading at B.",2,-k*e[0],(k>0?"-":"")+e[1],"The other angle is the reflection of A across the horizontal centre line. The sine changes sign."),
  Q("Give the value on the display.",1,0,"The two equal and opposite readings add to zero.")]};
}});
register({...C,unknown:"dial-nonzero-centre",title:"Optical Dial: compare two settings exactly",levels:[3],build({rng:r}){
 const t=r.pick([15,30,45,60,75]),a=t,offset=r.pick([90,180,270,-90,-270]),s=t+a,e=exact(s>90?180-s:s),up=offset===90||offset===-270;
 const alt=offset===180?-e[0]:(up?1:-1)*(cos(s)+1),altTex=offset===180?"-"+e[1]:(up?"":"-")+({30:"\\dfrac{2+\\sqrt{3}}{2}",60:"\\dfrac{3}{2}",90:"1",120:"\\dfrac{1}{2}",150:"\\dfrac{2-\\sqrt{3}}{2}"})[s];
 return {...dial({t,a,offset},[[s,"Sensor A: "+s+"°"],[0,"Sensor B"]]),stem:intro+" Sensor B starts on the reference line. The whole dial is then turned "+(offset<0?"clockwise":"anticlockwise")+" through "+d(Math.abs(offset))+".",parts:[
  X("Find the exact starting display.",2,e[0],e[1],"At the starting position the second sine is zero. Use the marked angle and relate an obtuse angle to its acute reference angle if useful."),
  X("Find the exact display after the turn.",3,alt,altTex,(offset<0?"Subtract the turn from":"Add the turn to")+" each sensor angle, then use the related-angle values before adding the signed readings.")]};
}});
register({...B,unknown:"dial-zero-retest",title:"Optical Dial: choose a test that can distinguish two alignments",levels:[4],build({rng:r}){
 const a=r.pick([30,45,60,120,135,150]),start=r.int(0,1)*180,ref=a>90?180-a:a,e=exact(90-ref),sign=(start===0)===(a<90)?1:-1;
 const turns=r.shuffle([90,180]),j=turns.indexOf(90),test="AB"[j],symbol=({30:"\\sqrt{3}",45:"\\sqrt{2}",60:"1"})[ref];
 return {...dial({a,start,turns},turns.map((t,i)=>[start+t,"Test "+"AB"[i]+": "+t+"° turn"])),stem:intro+" The centre pointer starts at "+d(start)+". The sensors may each be "+d(a)+" or "+d(90)+" from the centre. Either setting gives a zero display at the start. The test marks are turns anticlockwise from that starting point.",parts:[
  X("If the offset is "+d(a)+", find the exact display at test "+test+".",3,sign*2*e[0],(sign<0?"-":"")+symbol,"At the new centre the two readings are both the cosine of the offset with the same sign."),
  Q("If the offset is "+d(90)+", find the display at that same test mark.",2,0,"The readings remain opposite when the offset is a quarter-turn."),
  Q("Which test can tell the offsets apart? Enter one for A or two for B.",1,j+1,"The quarter-turn gives different readings. A half-turn puts the centre on the reference axis again, producing zero for both offsets.")]};
}});
register({...Calc,unknown:"dial-detection-threshold",title:"Optical Dial: select a test under a sensitivity threshold",levels:[5],build({rng:r}){
 const [a,b]=r.pick([[15,45],[25,65],[35,75],[15,55]]),sorted=r.pick([[15,30,60],[15,45,75],[20,35,70]]);
 const gap=t=>Math.abs(read(t,a)-read(t,b)),limit=Math.round(50*(gap(sorted[1])+gap(sorted[2])))/100;
 const q=r.shuffle(sorted),i=q.findIndex(t=>gap(t)>=limit);
 return {...dial({a,b,q,limit},q.map((t,j)=>[t,"Mark "+"ABC"[j]+": "+t+"°"])),stem:intro+" The two possible offsets are "+d(a)+" and "+d(b)+". A test works only if the two possible display readings differ by at least "+F(limit)+". Use the marked centre angles as the three test positions.",parts:[
  ...q.map((t,j)=>T("Find the absolute difference between the two possible displays at mark "+"ABC"[j]+". Give your answer to three significant figures.",2,gap(t),"Compute the display for each candidate offset at this centre angle. Take the absolute difference.")),
  Q("Which mark passes the threshold? Enter one for A, two for B or three for C.",2,i+1,"Compare the unrounded differences to the required minimum.")]};
}});
register({...Calc,unknown:"dial-infer-two-settings",title:"Optical Dial: recover two hidden settings",levels:[5],build({rng:r}){
 const t=r.pick([15,25,30,40,50,60,65,75]),a=r.pick([15,25,35,45,55,65,75]);
 const x=read(t,a),y=read(t+90,a);
 return {...receipt({t,a,x,y},x.toFixed(5),y.toFixed(5)),stem:intro+" The starting centre angle and the sensor offset are each between zero and a quarter-turn. The centre is then turned anticlockwise by a quarter-turn without changing the offset. The two displays are shown.",parts:[
  T("Find the starting centre angle in degrees, to three significant figures.",4,t,"Use the compound-angle identities to write the first display as twice sine of the centre times cosine of the offset. After a quarter-turn use cosine of the starting centre instead. Dividing gives the tangent of the starting centre."),
  T("Find the sensor offset in degrees, to three significant figures.",4,a,"The square root of the sum of the squared displays is twice the cosine of the offset. Use the acute inverse cosine.")]};
}});
})(typeof window==="undefined"?globalThis:window);
