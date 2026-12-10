/* V2-07: surface area of two triangular plates, not projection or facing angle. */
(function(root){
"use strict";
const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const Q=(p,m,x,...w)=>P(p,m,ans.int(x),...w);
const T=(p,m,x,...w)=>P(p,m,ans.sf(x,3),...w);
const C={type:"t3-v2-hinged-panel",home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],syllabus:["3.16"],skills:["AHL3.16.vector-product","AHL3.16.area-triangle-parallelogram"],representation:"graph",format:"value",situationKey:"hinged-triangular-panel"};
const setup=r=>({p:2*r.int(2,5),q:2*r.int(2,5),h:r.int(2,7)*r.pick([-1,1])});
const face=(p,q,h)=>p*Math.hypot(q,h)/2;
const total=(p,q,h)=>face(p,q,h)+face(q,p,h);
const line=(from,to,label,dashed=false)=>({type:"line",from,to,label,dashed});
const point=(at,label,dir)=>({type:"point",at,label,dir,dot:false});
const text=(at,text)=>({type:"text",at,text});
function fig(s,side=false){
 const A=[0,0],B=[s.p,0],C=[s.p,s.q],D=[0,s.q];
 const shapes=[line(A,B,s.p+" cm"),line(B,C,s.q+" cm"),line(C,D),line(D,A),line(A,C,undefined,true),
  point(A,"A",[-1,-1]),point(B,"B",[1,-1]),point(C,"C",[1,1]),point(D,"D",[-1,1]),text([s.p/2,s.q+1.5],"Top view")];
 let alt="Top view: rectangle ABCD, AB = "+s.p+" cm, BC = "+s.q+" cm. The dashed diagonal AC separates plates ABC and ACD.";
 if(side){
  const u=s.p+5, z=s.q/2-1, sign=s.h>0?1:-1, y=z+sign*2;
  shapes.push(text([u+2,z+4.5],"Side view"),line([u-.7,z],[u+4.4,z],undefined,true),line([u,z],[u+3,y]),
   point([u,z],"A",[-1,-1]),point([u+3,y],"C",[.2,sign]));
  alt+=" Side view: C is "+(sign>0?"above":"below")+" the dashed reference level through A.";
 }
 return {params:s,graph:{shapes,alt}};
}
const desc="A panel is made from two triangular plates, ABC and ACD, joined along AC. A, B and D are at height zero. The top view shows the horizontal distances. All coordinates and lengths are in centimetres.";
const coord=s=>" Point C is at "+M("("+s.p+","+s.q+","+s.h+")")+". Point A is the origin; B lies on the positive x-axis and D lies on the positive y-axis.";
register({...C,skills:["AHL3.16.area-triangle-parallelogram"],unknown:"hinge-plan-triangle",title:"Hinged Panel: read the top-view area",levels:[1],build({rng:r}){
 const s=setup(r);return {...fig(s),stem:desc,parts:[Q("Find the area of triangle ABC in the top view, in $\\mathrm{cm}^{2}$.",1,s.p*s.q/2,"In the top view, AB and BC are perpendicular. Multiply their lengths and divide by two.")]};
}});
register({...C,skills:["AHL3.16.vector-product"],unknown:"hinge-normal-component",title:"Hinged Panel: find a cross-product component",levels:[2],build({rng:r}){
 const s=setup(r),j=r.int(0,1);return {...fig({...s,j}),stem:desc+coord(s),parts:[
  Q("Find the "+(j?"third":"second")+" component of "+M("\\overrightarrow{AB}\\times\\overrightarrow{AC}")+".",3,j?s.p*s.q:-s.p*s.h,"Read the side vectors from the diagram and coordinates, then expand the required component of the cross product.")]};
}});
register({...C,unknown:"hinge-one-plate",title:"Hinged Panel: distinguish plate and top-view areas",levels:[3],build({rng:r}){
 const s=setup(r),j=r.int(0,1),base=j?s.q:s.p,other=j?s.p:s.q,radicand=other*other+s.h*s.h;
 return {...fig({...s,j}),stem:desc+coord(s),parts:[
  Q("For plate "+(j?"ACD":"ABC")+", find the square of the magnitude of the cross product of its two sides from A.",3,base*base*radicand,"Write the two side vectors from A. Square and add the components of their cross product."),
  P("Hence find the exact area of the plate, in $\\mathrm{cm}^{2}$.",2,ans.exact(base*Math.sqrt(radicand)/2,fmt.surd(radicand,base/2)),"Take the square root to recover the magnitude, then divide by two. Leave a square root in the answer if needed.")]};
}});
register({...C,unknown:"hinge-lost-area",title:"Hinged Panel: compare total material and plan areas",calculator:true,levels:[4],build({rng:r}){
 const s=setup(r);return {...fig(s),stem:desc+coord(s),parts:[
  T("Find the total actual area of both plates, in $\\mathrm{cm}^{2}$. Give your answer to three significant figures.",4,total(s.p,s.q,s.h),"Find half the magnitude of each plate’s cross product, then add. Do not combine the vectors before taking magnitudes."),
  T("Find the percentage of that actual area that is visible in the top view. Give your answer to three significant figures.",2,100*s.p*s.q/total(s.p,s.q,s.h),"Divide the rectangular top-view area by the unrounded total actual area and multiply by one hundred.")]};
}});
register({...C,unknown:"hinge-recover-signed-height",title:"Hinged Panel: recover a signed height from two views",calculator:true,levels:[5],build({rng:r}){
 // Pythagorean pairs give a genuinely exact area measurement.
 const s=setup(r),k=r.int(1,2),pair=r.pick([[4,3,5],[5,12,13],[12,5,13]]);
 s.p=r.pick([8,10,12]);s.q=k*pair[0];s.h=k*pair[1]*Math.sign(s.h);
 s.measured=s.p*k*pair[2]/2;
 return {...fig(s,true),stem:desc+" The actual area of plate ABC is "+F(s.measured)+" $\\mathrm{cm}^{2}$. The side view shows whether C is above or below the height-zero line.",parts:[
  Q("Find the signed height of C, in centimetres. Use a negative value below height zero.",4,s.h,"From the measured area, find the magnitude of the cross product of AB and AC. Its square is the square of AB times the sum of BC's horizontal length squared and C's height squared. The side view supplies the sign."),
  T("Find the actual area of the other plate, in $\\mathrm{cm}^{2}$. Give your answer to three significant figures.",4,face(s.q,s.p,s.h),"Rebuild AC using the signed height. Take half the magnitude of the cross product of AC and AD.")]};
}});
register({...C,unknown:"hinge-material-budget",title:"Hinged Panel: maximize height under a material cap",calculator:true,levels:[5],build({rng:r}){
 const s=setup(r),target=r.int(3,8),budget=Math.floor((total(s.p,s.q,target)+total(s.p,s.q,target+1))/2);
 s.budget=budget;
 return {...fig(s),stem:desc+" The workshop has "+F(budget)+" $\\mathrm{cm}^{2}$ of sheet. The height of C can be set to any whole number from one to twelve centimetres. Assume no cutting waste.",parts:[
  Q("Find the greatest allowed height of C, in centimetres.",4,target,"Build the sum of the two cross-product magnitudes divided by two. This total increases with positive height. Find consecutive whole heights that bracket the available area."),
  T("At that height, how much sheet remains? Give your answer to three significant figures, in $\\mathrm{cm}^{2}$.",2,budget-total(s.p,s.q,target),"Subtract the unrounded total area at the allowed height from the available area."),
  T("How much extra sheet would be needed to raise C by another centimetre? Give your answer to three significant figures, in $\\mathrm{cm}^{2}$.",2,total(s.p,s.q,target+1)-budget,"Calculate the total at the next height and subtract the original amount available, not the amount used.")]};
}});
})(typeof window==="undefined"?globalThis:window);
