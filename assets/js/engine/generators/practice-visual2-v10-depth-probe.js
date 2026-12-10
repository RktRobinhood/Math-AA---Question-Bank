/* V2-10. Distinguish the triangular face from its extending plane. */
(function(root){
 "use strict";
 const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
 const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
 const K="t3-v2-depth-probe", S=["AHL3.17.plane-equation","AHL3.17.point-in-plane"];
 const C={type:K,home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],syllabus:["3.17"],skills:S,representation:"graph",format:"value",situationKey:"depth-probe-bounded-face",calculator:false};
 const n=x=>Number.isInteger(x)?ans.int(x):ans.frac(Math.round(4*x),4);
 const Q=(p,m,x,...w)=>P(p,m,n(x),...w);
 const pt=(...v)=>M("("+v.join(",")+")");
 const labels=["P","Q","R","S"];
 const setup=r=>{const b=r.pick([6,8,10,12,14]),c=r.pick([4,8,12,16,20]),h=4*r.int(1,5),d=r.int(1,5), i=r.int(1,2);
  const pts=[[i,0],[1,c/4],[1,3*c/4],[b-1,c/2]];
  return {b,c,h,d,pts};};
 const top=z=>"Top view of the triangular face. A is "+pt(0,0,0)+", B is "+pt(z.b,0,0)+" and C is "+pt(0,z.c,"h")+". Height means the "+M("z")+"-coordinate.";
 const measure=" A probe at "+pt("x","y")+" measures the height directly above that point. A probe outside the triangular outline cannot measure the face.";
 const eq=z=>M(String(z.c)+"z=hy");
 const known=z=>" This face has "+M("h="+z.h)+".";
 const pointText=(z,j)=>labels[j]+" is at "+pt(...z.pts[j])+" in the top view.";
 const height=(z,j)=>z.h*z.pts[j][1]/z.c;
 const value=z=>M("h="+z.h);
 const specs=(z,inds)=>({params:z,graph:{
  shapes:[{type:"line",from:[0,0],to:[z.b,0]},{type:"line",from:[z.b,0],to:[0,z.c]},{type:"line",from:[0,z.c],to:[0,0]},
    {type:"point",at:[0,0],label:"A"},{type:"point",at:[z.b,0],label:"B"},{type:"point",at:[0,z.c],label:"C"},
    ...inds.map(i=>({type:"point",at:z.pts[i],label:labels[i]}))],
  alt:"Top view. A is where the x and y coordinates are both zero. B is on the x-axis; C is on the y-axis. "+inds.map(i=>pointText(z,i)).join(" ")
 }});
 register({...C,unknown:"depth-substitute-height",title:"Depth Probe: find a height from the plane equation",levels:[1],build({rng:r}){
  const z=setup(r),j=r.pick([0,1,2]);return {...specs({...z,j},[j]),stem:top(z)+known(z)+" Its plane satisfies "+eq(z)+". "+pointText(z,j),parts:[
   Q("Find the height of the face at "+labels[j]+".",1,height(z,j),"Substitute the given "+M("y")+" and "+M("h")+" values into "+eq(z)+".")
  ]};
 }});
 register({...C,unknown:"depth-plane-normal-ratio",title:"Depth Probe: find a coefficient of the plane equation",levels:[2],build({rng:r}){
  const z=setup(r);return {...specs(z,[]),stem:top(z)+known(z)+" The plane equation has the form "+M(z.c+"z=ky")+".",parts:[
   Q("Find "+M("k")+".",3,z.h,"Substitute the coordinates of C, so "+M(z.c+"\\cdot "+z.h+"=k\\cdot "+z.c)+".")
  ]};
 }});
 register({...C,unknown:"depth-infer-corner",title:"Depth Probe: recover a corner height",levels:[3],build({rng:r}){
  const z=setup(r),j=r.pick([1,2]),other=3-j;return {...specs({...z,j,other},[j,other]),stem:top(z)+measure+" "+pointText(z,j)+" "+pointText(z,other)+" There is no measurement offset. The probe at "+labels[j]+" reads "+F(height(z,j))+".",parts:[
   Q("Find "+M("h")+".",3,z.h,"The plane contains the x-axis, so the height only depends on "+M("y")+". It satisfies "+eq(z)+"."),
   Q("Find the height at "+labels[other]+".",2,height(z,other),"Substitute the same corner height and the second position into the plane equation.")
  ]};
 }});
 register({...C,unknown:"depth-face-versus-plane",title:"Depth Probe: test the limits of the face",levels:[4],build({rng:r}){
  const z=setup(r),j=r.pick([1,2,3]),valid=j!==3;
  const h3=z.h*z.pts[j][1]/z.c, options=[{text:"On the triangular face",value:1},{text:"On the plane but outside the triangular face",value:0},{text:"Not on the plane",value:2}];
  return {...specs({...z,j,valid},[j]),stem:top(z)+known(z)+" "+pointText(z,j)+" A point above this position has height "+F(h3)+".",parts:[
   P("Where is this point?",2,ans.choice(r,options.find(x=>x.value===Number(valid)),options.filter(x=>x.value!==Number(valid))),
     "Substitution in "+eq(z)+" puts it on the extending plane.",
     "The face also requires "+M("\\frac{x}{"+z.b+"}+\\frac{y}{"+z.c+"}\\leq1")+" with non-negative coordinates."),
   Q("Keeping the same "+M("y")+"-coordinate, find the largest "+M("x")+"-coordinate on the face.",3,z.b*(1-z.pts[j][1]/z.c),"Set the sum of the two coordinate ratios to one to find the opposite edge.")
  ]};
 }});
 register({...C,unknown:"depth-calibration",title:"Depth Probe: recover tilt despite calibration error",levels:[5],build({rng:r}){
  const z=setup(r),j=r.pick([1,2]),k=3-j;
  return {...specs({...z,j,k},[j,k]),stem:top(z)+measure+" "+pointText(z,j)+" "+pointText(z,k)+
   " The two readings are "+F(height(z,j)+z.d)+" and "+F(height(z,k)+z.d)+", in that order. Each reading is the true height plus the same unknown offset "+M("d")+".",parts:[
   Q("Find the true corner height "+M("h")+".",4,z.h,
    "The plane through A, B and C is "+eq(z)+".","Subtract the two readings. The equal offsets cancel, leaving "+M("\\Delta z=\\dfrac{(\\Delta y)h}{"+z.c+"}")+"."),
   Q("Find the offset "+M("d")+".",2,z.d,"Use either measured reading and subtract the corresponding true height."),
   Q("Predict the probe reading directly above the midpoint of AB.",2,z.d,"The true height on AB is zero, but the probe still adds its offset.")
  ]};
 }});
 register({...C,unknown:"depth-which-reading",title:"Depth Probe: decide which readings actually identify the surface",levels:[5],build({rng:r}){
  const z=setup(r),j=r.pick([1,2]),r0=height(z,j),r1=height(z,3),p=z.pts[3];
  const options=["The report at P","The report at S","The report at "+labels[j],"No report gives enough information"];
  const choices=options.map((text,value)=>({text,value}));
  return {...specs({...z,j},[0,j,3]),stem:top(z)+measure+" "+pointText(z,0)+" "+pointText(z,j)+" "+pointText(z,3)+
   " The three reports give heights "+F(0)+", "+F(r0)+" and "+F(r1)+" at "+labels[0]+", "+labels[j]+" and "+labels[3]+", respectively. Assume correct calibration.",parts:[
   P("Which report alone is valid and fixes a unique corner height?",3,ans.choice(r,choices[2],choices.filter(x=>x.value!==2)),
    "Every possible plane contains AB, so the edge height always equals zero.",
    "At "+labels[3]+", "+M("\\frac{"+p[0]+"}{"+z.b+"}+\\frac{"+p[1]+"}{"+z.c+"}>1")+", so the report is outside the actual face.",
    "A valid reading with nonzero "+M("y")+" determines exactly one "+M("h")+" from "+eq(z)+"."),
   Q("Use the reports to find the corner height "+M("h")+".",3,z.h,
    "Using the valid report that determines a unique height, rearrange "+eq(z)+" and obtain "+value(z)+"."),
   Q("Keeping the "+M("y")+"-coordinate of S fixed, find how far S must move towards the "+M("y")+"-axis just to reach the triangular outline.",2,p[0]-z.b/2,"The opposite edge has "+M("x="+z.b/2)+" at this fixed "+M("y")+"-coordinate.")
  ]};
 }});
})(typeof window==="undefined"?globalThis:window);
