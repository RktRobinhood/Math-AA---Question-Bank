/* V15: two honest orthographic views; solve in space and then enforce segment limits. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const M=x=>"$"+x+"$", N=x=>M(fmt.num(x)), F=(n,d)=>M(fmt.frac(n,d));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t3-v15-spatial-rail-junction",core={type,home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],syllabus:["3.15"],
    skills:["AHL3.15.classify-lines","AHL3.15.intersection-point"],representation:"graph",format:"value",situationKey:"spatial-rail-junction",calculator:false};
  const add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,n)=>a.map(v=>v*n);
  const names=["A","B","C","D"],labels=["Coincident","Parallel but distinct","Intersecting","Skew"];
  const choice=(rng,k)=>ans.choice(rng,{text:labels[k],value:k},labels.flatMap((text,i)=>i===k?[]:[{text,value:i}]));
  const status=(rng,k)=>ans.choice(rng,{text:k?"Yes, on both rails":"No, at least one rail ends before that point",value:k},
    [{text:!k?"Yes, on both rails":"No, at least one rail ends before that point",value:!k},{text:"No, even the extended lines do not meet",value:"no-line-contact"}]);
  function figure(pts){
    const shapes=[];
    const extent=Math.max(2,...[0,1,2].map(j=>Math.max(...pts.map(p=>p[j]))-Math.min(...pts.map(p=>p[j]))));
    const k=4.2/extent;
    for(const [j,lane,title] of [[1,0,"Top view"],[2,7,"Side view"]]){
      const minX=Math.min(...pts.map(p=>p[0])),minV=Math.min(...pts.map(p=>p[j]));
      const loc=pts.map(p=>[lane+.75+(p[0]-minX)*k,.65+(p[j]-minV)*k]);
      shapes.push({type:"text",at:[lane+2.8,5.55],text:title});
      shapes.push({type:"line",from:[lane,0],to:[lane+5.25,0],arrow:"end"});
      shapes.push({type:"line",from:[lane,0],to:[lane,5.03],arrow:"end"});
      shapes.push({type:"text",at:[lane+5.5,.04],text:"x"});
      shapes.push({type:"text",at:[lane,5.38],text:j===1?"y":"z"});
      shapes.push({type:"line",from:loc[0],to:loc[1]});
      shapes.push({type:"line",from:loc[2],to:loc[3],dashed:true});
    }
    const alt="Orthographic top (x and y) and side (x and z) views of two rails. Solid rail AB and dashed rail CD. Endpoints in the coordinate table: "+pts.map((p,i)=>names[i]+" ("+p.join(", ")+")").join("; ")+".";
    return {shapes,alt};
  }
  const table=pts=>({head:["Point",M("x"),M("y"),M("z")],rows:pts.map((p,i)=>[names[i],...p.map(N)])});
  const draw=pts=>({graph:figure(pts),table:table(pts)});
  const stem="The solid rail joins A to B. The dashed rail joins C to D. The diagram shows a top view, with $x$ and $y$, and a side view, with $x$ and $z$. The table gives the exact coordinates.";
  function setup(rng){
    const A=[rng.int(-5,5),rng.int(-3,4),rng.int(4,8)],a=rng.int(2,5),b=rng.int(2,5),r=rng.int(1,5),q=rng.int(1,4),shift=rng.int(1,7);
    const crossed=rng.int(0,1)===1,classId=rng.int(0,3), component=rng.int(0,2);
    const u=[2*a,0,2*r],v=[0,2*b,2*q],B=add(A,u);
    const z=A[2]+r-q+(crossed?0:shift),C=[A[0]+a,A[1]-b,z],D=add(C,v);
    return {A,a,b,r,q,shift,crossed,classId,component,u,v,B,C,D};
  }
  register({...core,unknown:"read-a-spatial-rail-direction",title:"Rail junction: read a direction component",levels:[1],
    build({rng}){const s=setup(rng),pts=[s.A,s.B,s.C,s.D],rail=rng.int(0,1),k=s.component,chr=["x","y","z"][k],name=rail===0?"A to B":"C to D";
      return {stem,...draw(pts),params:{pts,rail,k},parts:[
        P("Find the change in "+M(chr)+" from "+name+".",2,ans.int((rail===0?s.u:s.v)[k]),"Subtract the starting coordinate from the ending coordinate in that component.")
      ]};}});
  register({...core,unknown:"test-two-spatial-directions",title:"Rail junction: test whether two directions are parallel",levels:[2],
    build({rng}){const s=setup(rng),k=rng.int(2,4),parallel=rng.int(0,1)===1,C=add(s.A,[2,-2,3]),D=add(C,[s.u[0]*k,parallel?0:s.b,s.u[2]*k]),pts=[s.A,s.B,C,D];
      return {stem,...draw(pts),params:{pts},parts:[
        P("Divide the change in "+M("x")+" from C to D by the change in "+M("x")+" from A to B.",2,ans.int(k),"Calculate both horizontal changes from the table, then take their ratio."),
        P("Are the two rails parallel?",2,ans.choice(rng,{text:parallel?"Yes: the direction vectors are proportional.":"No: the directions are not proportional.",value:parallel},
          [{text:parallel?"No: the directions are not proportional.":"Yes: the direction vectors are proportional.",value:!parallel},{text:"They must be perpendicular.",value:"perpendicular"}]),
          "Check the same scale factor in every component. In the first rail the change in "+M("y")+" is zero.")
      ]};}});
  register({...core,unknown:"audit-a-top-view-crossing",title:"Rail junction: check whether two rails meet",levels:[3],
    build({rng}){const s=setup(rng),pts=[s.A,s.B,s.C,s.D],x=s.A[0]+s.a,gap=s.C[2]+s.q-(s.A[2]+s.r);
      return {stem:stem+" In the top view the rails appear to cross.",...draw(pts),params:{pts},parts:[
        P("Find the "+M("x")+"-coordinate of the crossing in the top view.",1,ans.int(x),"The entire dashed rail has this fixed "+M("x")+"-coordinate."),
        P("At this crossing, find the height of rail CD minus the height of rail AB.",3,ans.int(gap),"The common horizontal point is halfway along each rail. Average the endpoint heights on each rail and subtract in the stated order."),
        P("How does this difference show whether the rails meet?",2,ans.pick({text:"They meet only if the difference is zero.",value:"zero"},[{text:"They meet whenever the top view shows a crossing.",value:"top-view",why:"The top view does not show heights."},{text:"They meet only if the difference is positive.",value:"positive",why:"A nonzero difference means that one rail passes above the other."},{text:"They meet if the rails are not parallel.",value:"not-parallel",why:"In three dimensions, lines that are not parallel can be skew."}]),
          gap===0?"Both rails reach the same height at the same horizontal point. They meet.":"Their heights differ at the only point where they could cross, so the rails do not meet.")
      ]};}});
  register({...core,niceOk:true,unknown:"classify-two-extended-rails",title:"Rail junction: classify the extended lines",levels:[4],calculator:true,
    build({rng}){const s=setup(rng),i=s.classId, C=i===0?add(s.A,mul(s.u,1.5)):i===1?add(s.A,[s.a,0,s.r+s.shift]):[s.C[0],s.C[1],s.A[2]+s.r-s.q+(i===3?s.shift:0)];
      const D=add(C,i<2?mul(s.u,2):s.v), pts=[s.A,s.B,C,D],dy=D[1]-C[1];
      const why=["The direction vectors are proportional and C lies on the first extended line, so the lines coincide.",
        "The direction vectors are proportional but C fails the height condition for the first line at the same horizontal position.",
        "The directions are not proportional. At the horizontal crossing, the two heights coincide.",
        "The directions are not proportional, and the heights at the only horizontal crossing differ."];
      return {stem:stem+" Both rails are extended to form infinite straight lines.",...draw(pts),params:{pts},parts:[
        P("Find the "+M("y")+"-component of the direction vector from C to D.",2,ans.int(dy),"Subtract the starting "+M("y")+"-coordinate from the ending coordinate."),
        P("Classify the two extended lines.",4,choice(rng,i),why[i])
      ]};}});
  register({...core,unknown:"shift-a-rail-and-check-its-endpoints",title:"Rail junction: change a height and check the endpoints",levels:[5],calculator:true,
    build({rng}){const s=setup(rng),tNum=[3,5,9][rng.int(0,2)],sNum=rng.int(1,5),run=7+rng.int(0,3)*7,rise=rng.int(2,6),tilt=rng.int(2,8),liftZ=rng.int(3,10);
      const A=s.A,B=add(A,[run,0,rise]),C=[A[0]+tNum*run/7,A[1]-sNum,A[2]+liftZ],D=add(C,[0,4,tilt]),pts=[A,B,C,D];
      const dZ=rise*tNum/7-liftZ-tilt*sNum/4, inside=tNum<=7&&sNum<=4;
      return {stem:stem+" The line through A and B has equation "+M("\\boldsymbol{r}=\\overrightarrow{OA}+\\lambda\\overrightarrow{AB}")+", and the line through C and D has equation "+M("\\boldsymbol{r}=\\overrightarrow{OC}+\\mu\\overrightarrow{CD}")+", where O is the origin. The rail CD is then moved vertically, so that "+M("k")+" is added to the "+M("z")+"-coordinates of C and D.",...draw(pts),
        params:{pts},
        parts:[
          P("In the top view, the two extended rails cross. Find the value of "+M("\\lambda")+" at this crossing.",2,ans.sf(tNum/7),"Equate the "+M("x")+"-coordinate on AB to the fixed "+M("x")+"-coordinate on CD."),
          P("Find the value of "+M("k")+" for which the two extended lines meet.",4,ans.sf(dZ),
            "Use the common "+M("y")+"-coordinate to find "+M("\\mu="+fmt.frac(sNum,4))+". Then subtract the original height on CD from the height on AB at these values of "+M("\\lambda")+" and "+M("\\mu")+"."),
          P("When the two extended lines meet, is the meeting point on both rails AB and CD?",2,status(rng,inside),
            "Both "+M("\\lambda")+" and "+M("\\mu")+" must be between "+N(0)+" and "+N(1)+", inclusive. Here "+M("\\lambda="+fmt.frac(tNum,7))+" and "+M("\\mu="+fmt.frac(sNum,4))+".")
        ]};}});
})(typeof window==="undefined"?globalThis:window);
