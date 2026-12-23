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
 const top=z=>"The diagram shows a triangular face viewed from above. Its vertices are A"+pt(0,0,0)+", B"+pt(z.b,0,0)+" and C"+pt(0,z.c,"h")+". The height of a point is its "+M("z")+"-coordinate.";
 const measure=" A probe at "+pt("x","y")+" measures the height of the face directly above that point. It cannot measure the face from a position outside the triangle in the diagram.";
 const eq=z=>M(String(z.c)+"z=hy");
 const known=z=>" For this face, "+M("h="+z.h)+".";
 const pointText=(z,j)=>labels[j]+" is the position "+pt(...z.pts[j])+" in the diagram.";
 const height=(z,j)=>z.h*z.pts[j][1]/z.c;
 const value=z=>M("h="+z.h);
 const specs=(z,inds)=>({params:z,graph:{
  shapes:[{type:"line",from:[0,0],to:[z.b,0]},{type:"line",from:[z.b,0],to:[0,z.c]},{type:"line",from:[0,z.c],to:[0,0]},
    {type:"point",at:[0,0],label:"A"},{type:"point",at:[z.b,0],label:"B"},{type:"point",at:[0,z.c],label:"C"},
    ...inds.map(i=>({type:"point",at:z.pts[i],label:labels[i]}))],
  alt:"Top view. A is where the x and y coordinates are both zero. B is on the x-axis; C is on the y-axis. "+inds.map(i=>pointText(z,i)).join(" ")
 }});
 register({...C,unknown:"depth-substitute-height",title:"Depth Probe: find a height from the plane equation",levels:[1],build({rng:r}){
  const z=setup(r),j=r.pick([0,1,2]);return {...specs({...z,j},[j]),stem:top(z)+known(z)+" The face lies in the plane "+eq(z)+". "+pointText(z,j),parts:[
   Q("Find the height of the face at "+labels[j]+".",1,height(z,j),"Substitute the given "+M("y")+" and "+M("h")+" values into "+eq(z)+".")
  ]};
 }});
 register({...C,unknown:"depth-plane-normal-ratio",title:"Depth Probe: find a coefficient of the plane equation",levels:[2],build({rng:r}){
  const z=setup(r);return {...specs(z,[]),stem:top(z)+known(z)+" The face lies in the plane with equation "+M(z.c+"z=ky")+".",parts:[
   Q("Find the value of "+M("k")+".",3,z.h,"Substitute the coordinates of C, so "+M(z.c+"\\cdot "+z.h+"=k\\cdot "+z.c)+".")
  ]};
 }});
 register({...C,unknown:"depth-infer-corner",title:"Depth Probe: find the height of a vertex",levels:[3],build({rng:r}){
  const z=setup(r),j=r.pick([1,2]),other=3-j;return {...specs({...z,j,other},[j,other]),stem:top(z)+measure+" "+pointText(z,j)+" "+pointText(z,other)+" The probe at "+labels[j]+" correctly measures a height of "+F(height(z,j))+".",parts:[
   Q("Find the value of "+M("h")+".",3,z.h,"The plane contains the x-axis, so the height only depends on "+M("y")+". It satisfies "+eq(z)+"."),
   Q("Find the height of the face at "+labels[other]+".",2,height(z,other),"Substitute "+M("h")+" and the "+M("y")+"-coordinate of "+labels[other]+" into the plane equation.")
  ]};
 }});
 register({...C,unknown:"depth-face-versus-plane",title:"Depth Probe: test the limits of the face",levels:[4],build({rng:r}){
  const z=setup(r),j=r.pick([1,2,3]),valid=j!==3;
  const h3=z.h*z.pts[j][1]/z.c, options=[{text:"It is on the triangular face.",value:1},{text:"It is on the plane of the face but outside the triangular face.",value:0},{text:"It is not on the plane of the face.",value:2}];
  return {...specs({...z,j,valid},[j]),stem:top(z)+known(z)+" "+pointText(z,j)+" A point directly above this position has height "+F(h3)+".",parts:[
   P("Which statement about this point is correct?",2,ans.choice(r,options.find(x=>x.value===Number(valid)),options.filter(x=>x.value!==Number(valid))),
     "Its coordinates satisfy "+eq(z)+", so it is on the plane of the face.",
     "For a point on the face, "+M("\\frac{x}{"+z.b+"}+\\frac{y}{"+z.c+"}\\leq1")+" and the "+M("x")+"- and "+M("y")+"-coordinates are not negative."),
   Q("Find the largest "+M("x")+"-coordinate of a point on the face that has the same "+M("y")+"-coordinate as "+labels[j]+".",3,z.b*(1-z.pts[j][1]/z.c),"On the edge BC, "+M("\\frac{x}{"+z.b+"}+\\frac{y}{"+z.c+"}=1")+".")
  ]};
 }});
 register({...C,unknown:"depth-calibration",title:"Depth Probe: find a height when the readings are too large",levels:[5],build({rng:r}){
  const z=setup(r),j=r.pick([1,2]),k=3-j;
  return {...specs({...z,j,k},[j,k]),stem:top(z)+measure+" "+pointText(z,j)+" "+pointText(z,k)+
   " The readings of the probe at "+labels[j]+" and "+labels[k]+" are "+F(height(z,j)+z.d)+" and "+F(height(z,k)+z.d)+" respectively. Every reading of this probe is greater than the true height by the same amount "+M("d")+".",parts:[
   Q("Find the value of "+M("h")+".",4,z.h,
    "The plane through A, B and C is "+eq(z)+".","Subtract the two readings. The value of "+M("d")+" cancels, leaving "+M("\\Delta z=\\dfrac{(\\Delta y)h}{"+z.c+"}")+"."),
   Q("Find the value of "+M("d")+".",2,z.d,"Subtract the true height from the reading at either position."),
   Q("Find the reading of the probe at the midpoint of AB.",2,z.d,"The true height on AB is zero, but the reading is still too large by "+M("d")+".")
  ]};
 }});
 register({...C,unknown:"depth-which-reading",title:"Depth Probe: decide which reading gives the height",levels:[5],build({rng:r}){
  const z=setup(r),j=r.pick([1,2]),r0=height(z,j),r1=height(z,3),p=z.pts[3];
  const options=["The reading at P","The reading at S","The reading at "+labels[j],"None of the readings"];
  const choices=options.map((text,value)=>({text,value}));
  return {...specs({...z,j},[0,j,3]),stem:top(z)+measure+" "+pointText(z,0)+" "+pointText(z,j)+" "+pointText(z,3)+
   " A student writes down the readings "+F(0)+", "+F(r0)+" and "+F(r1)+" for "+labels[0]+", "+labels[j]+" and "+labels[3]+" respectively. One of these readings is not possible. The probe measures correctly.",parts:[
   P("Which reading is possible and is enough by itself to find "+M("h")+"?",3,ans.choice(r,choices[2],choices.filter(x=>x.value!==2)),
    "The height at every point of AB is zero for any value of "+M("h")+", so the reading at P does not give "+M("h")+".",
    "At "+labels[3]+", "+M("\\frac{"+p[0]+"}{"+z.b+"}+\\frac{"+p[1]+"}{"+z.c+"}>1")+", so S is outside the triangle and the probe cannot measure the face there.",
    "A possible reading at a position with nonzero "+M("y")+" gives exactly one value of "+M("h")+" from "+eq(z)+"."),
   Q("Hence find the value of "+M("h")+".",3,z.h,
    "Substitute the reading and the "+M("y")+"-coordinate into "+eq(z)+" to obtain "+value(z)+"."),
   Q("The probe moves from S towards the "+M("y")+"-axis, keeping the same "+M("y")+"-coordinate. Find the distance it moves to reach the edge of the triangle.",2,p[0]-z.b/2,"At this "+M("y")+"-coordinate, the edge BC has "+M("x="+z.b/2)+".")
  ]};
 }});
})(typeof window==="undefined"?globalThis:window);
