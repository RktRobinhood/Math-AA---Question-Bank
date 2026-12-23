/* V2-14 room-fit fan: first implementation, not ready for publication. */
(function(root){
"use strict";
const {register,fmt,ans}=root.QBEngine,M=x=>"$"+x+"$", F=x=>M(fmt.num(x)),deg=n=>M(n+"^\\circ");
const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const Q=(p,m,x,...w)=>P(p+" Give your answer to three significant figures.",m,ans.sf(x),...w);
const C={type:"t3-v2-room-fit-fan",home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],syllabus:["3.4"],skills:["SL3.4.arc-length","SL3.4.sector-area"],representation:"graph",format:"value",situationKey:"sector-in-rectangular-stage",calculator:true};
const H={...C,syllabus:["3.4","3.2"],skills:["SL3.4.sector-area","SL3.4.sector-two-conditions","SL3.2.right-ratio","SL3.2.right-side"]};
const f=Math.PI/180, cos=x=>Math.cos(x*f),sin=x=>Math.sin(x*f), w=p=>p[1]-p[0], L=(r,p)=>r*w(p)*f, A=(r,p)=>r*L(r,p)/2;
const cap=(z,p)=>Math.min(z.W/cos(p[0]),z.H/sin(p[1]));
const aims=[[10,40],[20,50],[30,65],[15,60],[25,70],[35,65]];
const setup=r=>({W:r.int(5,10),H:r.int(4,10),p:r.pick(aims),r:r.int(2,4)});
const intro="A lamp in one corner of a rectangular room lights part of the floor in the shape of a sector of a circle. Angles are measured anticlockwise from the bottom wall.";
const ray=p=>deg(p[0])+" to "+deg(p[1]);
const room=z=>" The room is "+F(z.W)+" m wide (left to right) and "+F(z.H)+" m deep (bottom to top).";
function draw(z,actual=true){
 const r=actual?z.r:.73*Math.min(z.W,z.H), ln=(from,to)=>({type:"line",from,to}), pt=k=>[r*cos(k),r*sin(k)];
 const sh=[ln([0,0],[z.W,0]),ln([z.W,0],[z.W,z.H]),ln([z.W,z.H],[0,z.H]),ln([0,z.H],[0,0]),
 ln([0,0],pt(z.p[0])),ln([0,0],pt(z.p[1])),{type:"point",at:[0,0],label:"Lamp"}];
 for(let i=0;i<16;i++)sh.push(ln(pt(z.p[0]+w(z.p)*i/16),pt(z.p[0]+w(z.p)*(i+1)/16)));
 if(!z.noLabels)sh.push({type:"point",at:pt(z.p[0]),label:z.p[0]+"°"},{type:"point",at:pt(z.p[1]),label:z.p[1]+"°"});
 return {params:z,graph:{shapes:sh,alt:"Top view of the rectangular room. The lamp sits at its bottom-left corner. The lit sector is shown between its two boundary radii."}};
}
const standard=z=>intro+" The sector goes from "+ray(z.p)+". Its radius is "+F(z.r)+" m.";
const why="The smaller angle decides when the sector reaches the right-hand wall. The larger angle decides when it reaches the top wall.";
register({...C,calculator:false,unknown:"fan-angle-between-rays",title:"Lamp in a room: find the angle of the sector",levels:[1],build({rng:r}){
 const z=setup(r);return {...draw(z),stem:intro+" The sector goes from "+ray(z.p)+".",parts:[P("Find the angle of the sector, in degrees.",1,ans.int(w(z.p)),"Subtract the smaller angle from the larger angle.")]};
}});
register({...C,unknown:"fan-curved-edge-length",title:"Lamp in a room: calculate the length of the arc",levels:[2],build({rng:r}){
 const z=setup(r);return {...draw(z),stem:standard(z),parts:[Q("Find the length of the curved edge of the lit sector, in metres.",3,L(z.r,z.p),"Use the angle of the sector as a fraction of a full turn. Multiply by the full circumference.")]};
}});
register({...C,calculator:false,unknown:"fan-area-versus-edge",title:"Lamp in a room: find the area and the perimeter",levels:[3],build({rng:r}){
 const z=setup(r);return {...draw(z),stem:standard(z)+" Tape is placed along the whole boundary of the sector.",parts:[
 P("The area of the sector is "+M("k\\pi")+" square metres. Find the exact value of "+M("k")+".",2,ans.frac(z.r*z.r*w(z.p),360),"Use the angle of the sector as a fraction of a full turn, then multiply by the full circle area."),
 P("The length of the tape is "+M("2r+c\\pi")+" metres, where "+M("r")+" is the radius. Find the exact value of "+M("c")+".",3,ans.frac(z.r*w(z.p),180),"The curved edge contributes the coefficient of "+M("\\pi")+". The two radii are already included in the other term.")]};
}});
register({...H,unknown:"fan-largest-radius",title:"Lamp in a room: find the greatest radius",levels:[4],build({rng:r}){
 const z=setup(r);return {...draw(z,false),stem:intro+room(z)+" The sector goes from "+ray(z.p)+". The whole sector must fit inside the room and may touch the walls.",parts:[
 Q("Find the greatest possible radius, in metres.",5,cap(z,z.p),why,"Calculate the greatest radius for each wall using right-triangle trigonometry and take the smaller one."),
 Q("Find the greatest possible area of the sector, in square metres.",2,A(cap(z,z.p),z.p),"Use the greatest radius and the angle of the sector in the formula for the area of a sector.")]};
}});
const compare=[],trim=[];
for(let W=5;W<=10;W++)for(let H=4;H<=10;H++)for(const p of aims){
 const z={W,H},m=cap(z,p),a=A(m,p);
 for(const q of aims){
  const n=cap(z,q),b=A(n,q),reach=Math.round((m+n)*5)/10,minArea=Math.round((a+b)*5)/10;
  if(m-n>.4&&a-b>1&&reach>n+.1&&reach<m-.1&&minArea>b+.2&&minArea<a-.2)compare.push({W,H,p,q,reach,minArea});
 }
 for(let r=5;r<=12;r++){
  if(r<=H||r*cos(p[0])>W-.08)continue;const t=Math.asin(H/r)/f;
  if(t>p[0]+5&&t<p[1]-5)trim.push({W,H,p,r,t});
 }
}
register({...H,unknown:"fan-choose-preset",title:"Lamp in a room: choose a setting that meets two conditions",levels:[5],build({rng:r}){
 const z={...r.pick(compare),noLabels:true}, rev=r.pick([true,false]), ordered=rev?[z.q,z.p]:[z.p,z.q], win=Number(rev);
 const choices=["Setting A only","Setting B only","Neither setting","Both settings"].map((text,value)=>({text,value}));
 return {...draw({...z,p:ordered[0],ordered,win},false),stem:intro+room(z)+" The lamp has two settings. The sector goes from "+ray(ordered[0])+" in setting A and from "+ray(ordered[1])+" in setting B. The diagram shows setting A"+
 ". The radius can be changed, but the whole sector must fit inside the room and may touch the walls. The sector must have a radius of at least "+F(z.reach)+" m and an area of at least "+F(z.minArea)+" square metres.",parts:[
 Q("Find the greatest possible radius in setting A, in metres.",3,cap(z,ordered[0]),why),
 Q("Find the greatest possible radius in setting B, in metres.",3,cap(z,ordered[1]),"Use the same method with the angles for setting B."),
 P("Which setting can meet both the radius and the area requirements?",2,ans.choice(r,choices[win],choices.filter(o=>o.value!==win)),"Use each greatest radius to calculate the greatest area, then test both requirements.")]};
}});
register({...H,unknown:"fan-trim-one-boundary",title:"Lamp in a room: reduce the angle of the sector",levels:[5],build({rng:r}){
 const z={...r.pick(trim),noLabels:true};return {...draw(z,false),stem:intro+room(z)+" The original sector goes from "+ray(z.p)+" and has radius "+F(z.r)+" m, so it does not fit inside the room. The larger angle is reduced until the whole sector fits. The smaller angle and the radius do not change. The diagram shows the original angles with a shorter radius.",parts:[
 Q("Find the greatest possible value of the new larger angle, in degrees.",4,z.t,"The sector does not reach the right-hand wall. For the greatest angle, the end of the upper radius touches the top wall, so "+M(z.r+"\\sin\\theta="+z.H)+"."),
 Q("Find the decrease in the area of the sector, in square metres.",4,A(z.r,[z.t,z.p[1]]),"The part removed is a sector with the same radius. Its angle is the original larger angle minus the new one.")]};
}});
})(typeof window==="undefined"?globalThis:window);
