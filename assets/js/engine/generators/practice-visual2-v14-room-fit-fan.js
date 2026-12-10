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
const intro="A lamp in one corner lights a circular sector. Angles are measured anticlockwise from the bottom wall. Its boundary is included.";
const ray=p=>deg(p[0])+" to "+deg(p[1]);
const room=z=>" The room is "+F(z.W)+" m wide (left to right) and "+F(z.H)+" m deep (bottom to top).";
function draw(z,actual=true){
 const r=actual?z.r:.73*Math.min(z.W,z.H), ln=(from,to)=>({type:"line",from,to}), pt=k=>[r*cos(k),r*sin(k)];
 const sh=[ln([0,0],[z.W,0]),ln([z.W,0],[z.W,z.H]),ln([z.W,z.H],[0,z.H]),ln([0,z.H],[0,0]),
 ln([0,0],pt(z.p[0])),ln([0,0],pt(z.p[1])),{type:"point",at:[0,0],label:"Lamp"}];
 for(let i=0;i<16;i++)sh.push(ln(pt(z.p[0]+w(z.p)*i/16),pt(z.p[0]+w(z.p)*(i+1)/16)));
 if(!z.noLabels)sh.push({type:"point",at:pt(z.p[0]),label:z.p[0]+"°"},{type:"point",at:pt(z.p[1]),label:z.p[1]+"°"});
 return {params:z,graph:{shapes:sh,alt:"Top view of the rectangular room. The lamp sits at its bottom-left corner. The fan is shown between its two boundary rays."}};
}
const standard=z=>intro+" The fan runs from "+ray(z.p)+". Its radius is "+F(z.r)+" m.";
const why="Check the horizontal reach on the smaller ray and the depth on the larger ray.";
register({...C,calculator:false,unknown:"fan-angle-between-rays",title:"Room-fit Fan: find the opening angle",levels:[1],build({rng:r}){
 const z=setup(r);return {...draw(z),stem:intro+" The fan runs from "+ray(z.p)+".",parts:[P("Find the opening angle of the sector in degrees.",1,ans.int(w(z.p)),"Subtract the two boundary angles.")]};
}});
register({...C,unknown:"fan-curved-edge-length",title:"Room-fit Fan: calculate the curved edge",levels:[2],build({rng:r}){
 const z=setup(r);return {...draw(z),stem:standard(z),parts:[Q("Find the length of the curved edge of the lit sector, in metres.",3,L(z.r,z.p),"Use the opening angle as a fraction of a full turn. Multiply by the full circumference.")]};
}});
register({...C,calculator:false,unknown:"fan-area-versus-edge",title:"Room-fit Fan: compare floor coverage and edging",levels:[3],build({rng:r}){
 const z=setup(r);return {...draw(z),stem:standard(z)+" Tape will mark the entire boundary of the lit sector.",parts:[
 P("The area is "+M("k\\pi")+" square metres. Find the exact coefficient "+M("k")+".",2,ans.frac(z.r*z.r*w(z.p),360),"Use the opening angle as a fraction of a full turn, then multiply by the full circle area."),
 P("The entire boundary has length "+M("2r+c\\pi")+" metres, where "+M("r")+" is the radius. Find the exact coefficient "+M("c")+".",3,ans.frac(z.r*w(z.p),180),"The curved edge contributes the coefficient of "+M("\\pi")+". The two radii are already included in the other term.")]};
}});
register({...H,unknown:"fan-largest-radius",title:"Room-fit Fan: find the radius that clears both walls",levels:[4],build({rng:r}){
 const z=setup(r);return {...draw(z,false),stem:intro+room(z)+" The fan runs from "+ray(z.p)+". The whole sector must fit inside the rectangle.",parts:[
 Q("Find the greatest possible radius, in metres.",5,cap(z,z.p),why,"Calculate the two wall limits using right-triangle trigonometry and take the smaller one."),
 Q("Find the greatest area that can be lit using this preset, in square metres.",2,A(cap(z,z.p),z.p),"Use the radius limit and the opening angle in the sector-area formula.")]};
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
register({...H,unknown:"fan-choose-preset",title:"Room-fit Fan: choose a preset under two constraints",levels:[5],build({rng:r}){
 const z={...r.pick(compare),noLabels:true}, rev=r.pick([true,false]), ordered=rev?[z.q,z.p]:[z.p,z.q], win=Number(rev);
 const choices=["Preset A","Preset B","Neither preset","Both presets"].map((text,value)=>({text,value}));
 return {...draw({...z,p:ordered[0],ordered,win},false),stem:intro+room(z)+" The sketch illustrates preset A. Preset A runs from "+ray(ordered[0])+". Preset B runs from "+ray(ordered[1])+
 ". The whole fan must fit. Each acceptable preset needs a radius of at least "+F(z.reach)+" m and a lit area of at least "+F(z.minArea)+" square metres.",parts:[
 Q("Find the maximum permitted radius of preset A, in metres.",3,cap(z,ordered[0]),why),
 Q("Find the maximum permitted radius of preset B, in metres.",3,cap(z,ordered[1]),"Apply the same checks to the second angle pair."),
 P("Which preset can meet both requirements?",2,ans.choice(r,choices[win],choices.filter(o=>o.value!==win)),"Use each maximum radius to compute the maximum area, then test both requirements.")]};
}});
register({...H,unknown:"fan-trim-one-boundary",title:"Room-fit Fan: trim the sector without shortening its reach",levels:[5],build({rng:r}){
 const z={...r.pick(trim),noLabels:true};return {...draw(z,false),stem:intro+room(z)+" Before trimming, the angles run from "+ray(z.p)+". Its radius must stay at "+F(z.r)+" m. Keep the smaller angle fixed; reduce the larger angle until the whole sector fits. The sketch shows the original angle at a shorter radius.",parts:[
 Q("Find the largest possible new upper boundary angle in degrees.",4,z.t,"The fixed smaller ray already clears the right-hand wall. Set the depth of the limiting upper ray equal to the room depth and use inverse sine."),
 Q("Find the area removed from the original fan, in square metres.",4,A(z.r,[z.t,z.p[1]]),"The removed opening angle is the old upper angle minus the new one. Keep the original radius in the area formula.")]};
}});
})(typeof window==="undefined"?globalThis:window);
