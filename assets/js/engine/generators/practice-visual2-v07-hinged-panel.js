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
  alt+=" Side view: C is "+(sign>0?"above":"below")+" the dashed horizontal line through A.";
 }
 return {params:s,graph:{shapes,alt}};
}
const desc="A panel is made from two triangular plates, ABC and ACD, joined along AC. A, B and D are at height zero. The diagram shows the panel seen from above, with horizontal distances. All coordinates and lengths are in centimetres.";
const coord=s=>" Point A is the origin, B is on the positive "+M("x")+"-axis and D is on the positive "+M("y")+"-axis. Point C has coordinates "+M("("+s.p+","+s.q+","+s.h+")")+".";
register({...C,skills:["AHL3.16.area-triangle-parallelogram"],unknown:"hinge-plan-triangle",title:"Hinged Panel: read the top-view area",levels:[1],build({rng:r}){
 const s=setup(r);return {...fig(s),stem:desc,parts:[Q("Find the area of triangle ABC in the top view, in $\\mathrm{cm}^{2}$.",1,s.p*s.q/2,"In the top view, AB and BC are perpendicular. Multiply their lengths and divide by two.")]};
}});
register({...C,skills:["AHL3.16.vector-product"],unknown:"hinge-normal-component",title:"Hinged Panel: find a cross-product component",levels:[2],build({rng:r}){
 const s=setup(r),j=r.int(0,1);return {...fig({...s,j}),stem:desc+coord(s),parts:[
  Q("Find the "+(j?"third":"second")+" component of "+M("\\overrightarrow{AB}\\times\\overrightarrow{AC}")+".",3,j?s.p*s.q:-s.p*s.h,"Use the diagram and the coordinates to write down the two vectors, then calculate the required component of the cross product.")]};
}});
register({...C,unknown:"hinge-one-plate",title:"Hinged Panel: distinguish plate and top-view areas",levels:[3],build({rng:r}){
 const s=setup(r),j=r.int(0,1),base=j?s.q:s.p,other=j?s.p:s.q,radicand=other*other+s.h*s.h;
 return {...fig({...s,j}),stem:desc+coord(s),parts:[
  Q("Find the exact value of "+M("\\left|\\overrightarrow{"+(j?"AC":"AB")+"}\\times\\overrightarrow{"+(j?"AD":"AC")+"}\\right|^{2}")+".",3,base*base*radicand,"Write the two vectors and find their cross product. Square and add the components of their cross product."),
  P("Hence find the exact area of plate "+(j?"ACD":"ABC")+", in $\\mathrm{cm}^{2}$.",2,ans.exact(base*Math.sqrt(radicand)/2,fmt.surd(radicand,base/2)),"Take the square root to find the magnitude, then divide by two. Leave a square root in the answer if needed.")]};
}});
register({...C,unknown:"hinge-lost-area",title:"Hinged Panel: compare total material and plan areas",calculator:true,levels:[4],build({rng:r}){
 const s=setup(r);return {...fig(s),stem:desc+coord(s),parts:[
  T("Find the total actual area of the two plates, in $\\mathrm{cm}^{2}$. Give your answer to three significant figures.",4,total(s.p,s.q,s.h),"Find half the magnitude of each plate’s cross product, then add. Do not combine the vectors before taking magnitudes."),
  T("Find the area of the panel in the top view as a percentage of this actual area. Give your answer to three significant figures.",2,100*s.p*s.q/total(s.p,s.q,s.h),"Divide the rectangular top-view area by the unrounded total actual area and multiply by one hundred.")]};
}});
register({...C,unknown:"hinge-recover-signed-height",title:"Hinged Panel: recover a signed height from two views",calculator:true,levels:[5],build({rng:r}){
 // Pythagorean pairs give a genuinely exact area measurement.
 const s=setup(r),k=r.int(1,2),pair=r.pick([[4,3,5],[5,12,13],[12,5,13]]);
 s.p=r.pick([8,10,12]);s.q=k*pair[0];s.h=k*pair[1]*Math.sign(s.h);
 s.measured=s.p*k*pair[2]/2;
 return {...fig(s,true),stem:desc+" The actual area of plate ABC is "+F(s.measured)+" $\\mathrm{cm}^{2}$. The side view shows whether C is above or below the horizontal plane through A.",parts:[
  Q("Find the height of C, in centimetres. Give a negative answer if C is below height zero.",4,s.h,"Use the given area to find the magnitude of the cross product of the vectors AB and AC. The square of this magnitude is the square of AB multiplied by the sum of the square of BC in the top view and the square of the height of C. The side view shows whether the height is positive or negative."),
  T("Find the actual area of plate ACD, in $\\mathrm{cm}^{2}$. Give your answer to three significant figures.",4,face(s.q,s.p,s.h),"Write the vector AC using the height from part (a). Take half the magnitude of the cross product of AC and AD.")]};
}});
register({...C,unknown:"hinge-material-budget",title:"Hinged Panel: maximize height under a material cap",calculator:true,levels:[5],build({rng:r}){
 const s=setup(r),target=r.int(3,8),budget=Math.floor((total(s.p,s.q,target)+total(s.p,s.q,target+1))/2);
 s.budget=budget;
 return {...fig(s),stem:desc+" The two plates are cut from "+F(budget)+" $\\mathrm{cm}^{2}$ of metal sheet, and no metal is wasted in cutting. The height of C, in centimetres, must be an integer from "+F(1)+" to "+F(12)+".",parts:[
  Q("Find the greatest possible height of C, in centimetres.",4,target,"The total area is half the sum of the magnitudes of the two cross products. It increases as the height increases. Find the last integer height for which the total area is not more than the area of the sheet."),
  T("Find the area of sheet that is left when C is at this height, in $\\mathrm{cm}^{2}$. Give your answer to three significant figures.",2,budget-total(s.p,s.q,target),"Subtract the unrounded total area at this height from the area of the sheet."),
  T("Find the extra area of sheet that would be needed to make C one centimetre higher, in $\\mathrm{cm}^{2}$. Give your answer to three significant figures.",2,total(s.p,s.q,target+1)-budget,"Calculate the total at the next height and subtract the original amount available, not the amount used.")]};
}});
})(typeof window==="undefined"?globalThis:window);
