/* V2-18. Equal area does not imply the same outward direction. */
(function(root){
"use strict";
const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
const Q=(p,m,x,...w)=>P(p,m,ans.int(x),...w);
const T=(p,m,x,...w)=>P(p+" Give your answer to three significant figures.",m,ans.sf(x),...w);
const K="t3-v2-rotating-tile", S=["AI-AHL3.13.vector-product","AI-AHL3.13.area-from-vector-product","AI-AHL3.13.scalar-product","AI-AHL3.13.angle-between-vectors"];
const C={type:K,home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],syllabus:["3.13"],skills:S,representation:"graph",format:"value",situationKey:"mirrored-tile-outward-normal",calculator:false};
const vc=a=>M("\\begin{pmatrix}"+a.join("\\\\")+"\\end{pmatrix}");
const sy=["x","y","z"],dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), mag=x=>Math.hypot(...x), angle=(a,b)=>Math.acos(dot(a,b)/(mag(a)*mag(b)))*180/Math.PI;
const setup=r=>{
 const a=r.int(2,8),b=r.int(2,7),c=r.int(2,7),sgns=r.pick([true,false])?[1,-1]:[-1,1];
 const u=[a,0,0],v=sgns.map(s=>[0,b,s*c]),n=sgns.map(s=>[0,-s*a*c,a*b]);return {a,b,c,sgns,u,v,n};
};
const label=i=>["A","B"][i];
const base=z=>"The two tiles are parallelograms. They share the first edge vector "+M("\\mathbf{u}="+vc(z.u).slice(1,-1))+". Tile A uses "+vc(z.v[0])+" as its second edge; tile B uses "+vc(z.v[1])+". The drawings are in perspective; use the stated vectors.";
const order=" The outward normal is the cross product of the first edge with the second edge, in that order.";
const face=" A face counts as front-facing only when its outward normal has a positive dot product with the viewing direction.";
function pic(z){
 const proj=([x,y,h],i)=>[i*20+x+.48*y,.18*y+h];
 const sh=[];for(let i=0;i<2;i++){
  const o=[0,0,0],u=z.u,v=z.v[i],q=u.map((x,j)=>x+v[j]);
  const ln=(a,b)=>({type:"line",from:proj(a,i),to:proj(b,i)});
  sh.push(ln(o,u),ln(u,q),ln(q,v),ln(v,o),{type:"point",at:proj(o,i),label:label(i)});
 }
 return {params:z,graph:{shapes:sh,alt:"Two parallelogram tiles in perspective. A and B have opposite tilt; their exact edge vectors are in the question."}};
}
register({...C,unknown:"tile-mirror-component",title:"Rotating Tile: read the mirrored component",levels:[1],build({rng:r}){
 const z=setup(r),j=r.int(0,1);return {...pic({...z,j}),stem:base(z),parts:[
 Q("Read the signed "+M("z")+"-component of the second edge of tile "+label(j)+".",1,z.v[j][2],"Read the third component of the second edge vector. Keep its sign.")]};
}});
register({...C,unknown:"tile-normal-components",title:"Rotating Tile: calculate the outward normal",levels:[2],build({rng:r}){
 const z=setup(r),j=r.int(0,1);return {...pic({...z,j}),stem:base(z)+order,parts:[
 Q("Find the signed "+M("y")+"-component of the outward normal of tile "+label(j)+".",2,z.n[j][1],"Multiply the first edge’s horizontal component by the second edge’s vertical component and change the sign."),
 Q("Find the "+M("z")+"-component of the same normal.",2,z.n[j][2],"Take the product of the first edge’s horizontal component and the second edge’s "+M("y")+"-component.")]};
}});
register({...C,unknown:"tile-mirror-area",title:"Rotating Tile: compare the areas of the mirror faces",levels:[3],build({rng:r}){
 const z=setup(r),area2=dot(z.n[0],z.n[0]);
 return {...pic(z),stem:base(z)+order,parts:[
 Q("Find the square of the area of tile A.",3,area2,"The area is the magnitude of the outward normal; square and sum its components."),
 Q("Find the difference between the squares of the two tile areas.",2,0,"Changing only the sign of a component does not change the squared magnitude.")]};
}});
register({...C,unknown:"tile-test-front-face",title:"Rotating Tile: test which faces the viewer",levels:[4],build({rng:r}){
 const z=setup(r),p=[0,z.b,z.c],d=z.n.map(n=>dot(n,p)), win=d.findIndex(n=>n>0);
 const opts=["Tile A only","Tile B only","Both tiles","Neither tile"].map((text,value)=>({text,value}));
 return {...pic({...z,p}),stem:base(z)+order+face+" The view direction is "+vc(p)+".",parts:[
 Q("Find the dot product of tile A’s outward normal with the viewing direction.",2,d[0],"Form the normal in the specified order and then take its dot product with the viewing direction."),
 Q("Find the dot product for tile B.",2,d[1],"The sign of the normal’s middle component changes."),
 P("Which tiles count as front-facing?",1,ans.choice(r,opts[win],opts.filter(o=>o.value!==win)),"A dot product of zero is not front-facing.")]};
}});
register({...C,calculator:true,unknown:"tile-angle-select",title:"Rotating Tile: distinguish two front faces by angle",levels:[5],build({rng:r}){
 let z,p,angleA,angleB;
 do{z=setup(r);p=[0,z.b,2*z.c];[angleA,angleB]=z.n.map(n=>angle(n,p));}while(Math.abs(angleA-60)<.1||Math.abs(angleB-60)<.1||(angleA<=60)===(angleB<=60));
 const win=angleA<=60?0:1,opts=["Tile A only","Tile B only","Both tiles","Neither tile"].map((text,value)=>({text,value}));
 return {...pic({...z,p}),stem:base(z)+order+face+" The viewing direction is "+vc(p)+". A tile passes only if it faces the viewer and the angle from its outward normal to the viewing direction is at most "+M("60^\\circ")+".",parts:[
 T("Find that angle for tile A, in degrees.",3,angleA,"Use the scalar product and divide by both vector magnitudes before taking the inverse cosine."),
 T("Find that angle for tile B, in degrees.",3,angleB,"Use the outward normal for tile B."),
 P("Which tiles pass both tests?",2,ans.choice(r,opts[win],opts.filter(o=>o.value!==win)),"Check both the front-facing sign and the angle limit.")]};
}});
register({...C,unknown:"tile-reverse-view",title:"Rotating Tile: find the first viewing direction that reveals both",levels:[5],build({rng:r}){
 const z=setup(r),k=r.int(1,5),low=Math.floor(z.c*k/z.b)+1;
 const products=z.n.map(n=>dot(n,[0,k,low]));
 return {...pic({...z,k,low}),stem:base(z)+order+face+" The viewing direction is "+vc([0,k,"m"])+", where "+M("m")+" is a positive integer.",parts:[
 Q("Find the smallest possible value of "+M("m")+" for which both tiles face the viewer.",4,low,"Find the two dot products in terms of the unknown.",
 "For both products to be positive, the larger of the two lower bounds must be exceeded strictly."),
 Q("Find the smaller of the two dot products at that value.",2,Math.min(...products),"Substitute into both dot products and compare."),
 Q("Find the larger of the two dot products at that value.",2,Math.max(...products),"The other tile has the larger positive product.")]};
}});
})(typeof window==="undefined"?globalThis:window);
