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
    title:"Choose the forward direction and check a bounded panel",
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
        O("interior","It reaches the interior of the panel.","Check both coordinate intervals; equality means the point is on an edge, not in the interior."),
        O("boundary","It reaches the boundary of the panel.","Both coordinate intervals are inclusive. At least one coordinate must equal a boundary value."),
        O("miss","It meets the plane, but misses the panel.","Compare both coordinates of the intersection with the actual panel bounds."),
      ];
      const which=accept?xt===0||yt===0?"boundary":"interior":"miss";
      const part=(name,n)=>frac(n,den)+"\\le "+name+"\\le "+frac(name==="x"?xhigh:yhigh,den);
      return {
        params:{a,b,H,p,q,hyp,px,py,pz,z,xlow,xhigh,ylow,yhigh,den},
        stem:"A ray is described by "+M("\\mathbf r=("+px+","+py+","+pz+")+\\lambda("+a+","+b+",k),\\quad\\lambda\\ge0")+". Its angle "+M("\\theta")+" with the plane "+M("z="+num(z))+" satisfies "+M("\\sin\\theta="+frac(p,hyp))+". A rectangular panel occupies the part of this plane with "+M(part("x",xlow))+" and "+M(part("y",ylow))+". The boundaries belong to the panel.",
        parts:[
          P("Find the magnitude "+M("|k|")+" of the vertical component.",3,ans.frac(den,q),[
            "A normal to the plane points vertically. The sine of the line–plane angle is the magnitude of the vertical component divided by the direction’s length.",
            "The horizontal components have length "+M(String(H))+". The sine ratio "+F(p,hyp)+" gives the vertical-to-horizontal ratio "+F(p,q)+", so "+M("|k|="+frac(den,q))+"."]),
          P("Find the signed value of "+M("k")+" that makes the forward ray meet the plane.",2,ans.frac(direction*den,q),[
            "The ray starts at height "+M(num(pz))+" and meets the plane at height "+M(num(z))+". Since the ray only follows non-negative values of the parameter, its vertical direction must point "+(direction>0?"up.":"down."),
            "So "+M("k="+frac(direction*den,q))+"."]),
          P("Find the parameter "+M("\\lambda")+" where the ray meets the plane.",2,ans.frac(tN,den),[
            "Equate the vertical coordinate to the plane’s height. The change in height in magnitude is "+M(String(gap))+", so the parameter is "+F(tN,den)+"."]),
          P("Find the exact "+M("x")+"-coordinate of the intersection.",1,ans.frac(xN,den),[
            "Substitute the parameter in "+M("x="+num(px)+"+"+a+"\\lambda")+", giving "+F(xN,den)+"."]),
          P("Find the exact "+M("y")+"-coordinate of the intersection.",1,ans.frac(yN,den),[
            "Substitute in "+M("y="+num(py)+"+"+b+"\\lambda")+", giving "+F(yN,den)+"."]),
          P("Where, if anywhere, does the ray hit the panel?",2,ans.choice(rng,options.find(c=>c.value===which),options.filter(c=>c.value!==which),3),[
            "The intersection with the plane is "+M("\\left("+frac(xN,den)+","+frac(yN,den)+","+num(z)+"\\right)")+".",
            which==="miss"?"At least one coordinate exceeds the corresponding upper bound, so the ray misses the panel.":
             which==="boundary"?"Both coordinate bounds are satisfied, with at least one equality. The boundary counts as part of the panel.":
             "Both coordinates lie strictly between their bounds, so the ray reaches the interior."]),
        ],
      };
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
