/* Original Practice Challenge W2-13 from the reviewed ledger #319. */
(function(root){
  "use strict";
  const E=root.QBEngine,{fmt,ans}=E,{num,frac}=fmt;
  const M=x=>"$"+x+"$", F=(a,b)=>M(frac(a,b));
  const P=(prompt,marks,answer,working)=>({prompt,marks,answer,working});
  const O=(v,text,why)=>({value:v,text,why});
  E.register({
    home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],calculator:false,
    type:"t3-ahl-line-plane",unknown:"use-line-angle-to-check-a-forward-ray-and-bounded-panel",
    representation:"equation",format:"value",levels:[5],syllabus:["3.18"],
    skills:["AHL3.18.line-meets-plane","AHL3.18.angle-line-plane"],
    title:"Find where a ray meets a plane and a rectangular panel",
    build({rng}){
      const [a,b,H]=rng.pick([[3,4,5],[4,3,5],[5,12,13],[12,5,13],[6,8,10]]);
      const [p,q,hyp]=rng.pick([[3,4,5],[5,12,13],[8,15,17],[12,5,13]]);
      const px=rng.int(-3,4),py=rng.int(-3,4),z=rng.int(-2,3);
      const gap=rng.int(2,7), direction=rng.pick([-1,1]), pz=z-direction*gap;
      const den=H*p, tN=gap*q, xN=px*den+a*tN, yN=py*den+b*tN;
      const mode=rng.pick(["inside","x-edge","y-edge","corner","outside-x","outside-y"]);
      const xt=mode==="outside-x"?-den:mode==="corner"||mode==="x-edge"?0:den;
      const yt=mode==="outside-y"?-den:mode==="corner"||mode==="y-edge"?0:den;
      const xlow=xN-2*den,ylow=yN-2*den,xhigh=xN+xt,yhigh=yN+yt;
      const accept=xt>=0&&yt>=0;
      const options=[
        O("interior","It meets the panel at a point that is not on an edge.","Check both coordinate intervals. If a coordinate is equal to an end value, the point is on an edge."),
        O("boundary","It meets the panel at a point on an edge.","Both coordinates must be in their intervals, and at least one must be equal to an end value."),
        O("miss","It meets the plane, but not the panel.","Compare both coordinates of the point of intersection with the intervals for the panel."),
      ];
      const which=accept?xt===0||yt===0?"boundary":"interior":"miss";
      const part=(name,n)=>frac(n,den)+"\\le "+name+"\\le "+frac(name==="x"?xhigh:yhigh,den);
      return {
        params:{a,b,H,p,q,hyp,px,py,pz,z,xlow,xhigh,ylow,yhigh,den},
        stem:"A ray has equation "+M("\\mathbf r=("+px+","+py+","+pz+")+\\lambda("+a+","+b+",k),\\quad\\lambda\\ge0")+", where "+M("k")+" is a constant. Its angle "+M("\\theta")+" with the plane "+M("z="+num(z))+" satisfies "+M("\\sin\\theta="+frac(p,hyp))+". A rectangular panel is the part of this plane with "+M(part("x",xlow))+" and "+M(part("y",ylow))+". The edges are part of the panel.",
        parts:[
          P("Find the exact value of "+M("|k|")+".",3,ans.frac(den,q),[
            "A normal to the plane points vertically. The sine of the angle between the line and the plane is $|k|$ divided by the length of the direction vector.",
            "The horizontal components have length "+M(String(H))+". The sine ratio "+F(p,hyp)+" gives the vertical-to-horizontal ratio "+F(p,q)+", so "+M("|k|="+frac(den,q))+"."]),
          P("The ray meets the plane. Find the value of "+M("k")+".",2,ans.frac(direction*den,q),[
            "The ray starts at "+M("z="+num(pz))+" and must reach "+M("z="+num(z))+". Since "+M("\\lambda\\ge0")+", the value of "+M("k")+" must be "+(direction>0?"positive.":"negative."),
            "So "+M("k="+frac(direction*den,q))+"."]),
          P("Find the value of "+M("\\lambda")+" at the point where the ray meets the plane.",2,ans.frac(tN,den),[
            "Set the "+M("z")+"-coordinate of the ray equal to "+M(num(z))+". The size of the change in "+M("z")+" is "+M(String(gap))+", so "+M("\\lambda="+frac(tN,den))+"."]),
          P("Find the exact "+M("x")+"-coordinate of the point of intersection.",1,ans.frac(xN,den),[
            "Substitute this value of "+M("\\lambda")+" in "+M("x="+num(px)+"+"+a+"\\lambda")+", giving "+F(xN,den)+"."]),
          P("Find the exact "+M("y")+"-coordinate of the point of intersection.",1,ans.frac(yN,den),[
            "Substitute in "+M("y="+num(py)+"+"+b+"\\lambda")+", giving "+F(yN,den)+"."]),
          P("Which statement about the ray is correct?",2,ans.choice(rng,options.find(c=>c.value===which),options.filter(c=>c.value!==which),3),[
            "The intersection with the plane is "+M("\\left("+frac(xN,den)+","+frac(yN,den)+","+num(z)+"\\right)")+".",
            which==="miss"?"At least one coordinate is greater than the upper end of its interval, so the ray does not meet the panel.":
             which==="boundary"?"Both coordinates are in their intervals, and at least one is equal to an end value, so the point is on an edge.":
             "Both coordinates lie strictly inside their intervals, so the point is not on an edge."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
