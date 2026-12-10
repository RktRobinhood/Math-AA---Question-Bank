/* Original Practice Wave 4: a route chosen before measurement differs from one chosen after. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine;
  const F=(n,d=1)=>"$"+fmt.frac(n,d)+"$";
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const closed=(l,r)=>"$["+l+","+r+"]$";
  const options=()=>[O("both","One mirror works for every possible target."),O("after","Every target has a route, but no single mirror works for all of them."),O("none","At least one possible target has no route.")];
  register({type:"t2-cw4-reflected-path-choice",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["2.1","2.2"],skills:["SL2.1.line-model","SL2.1.intersection-lines","SL2.2.domain","SL2.2.function-model"],
    unknown:"guarantee-a-reflected-path-before-or-after-measuring",representation:"diagram",format:"value",levels:[5],calculator:false,title:"Which reflected route can you promise?",
    build({rng}){
      const h=rng.int(0,3),e=rng.int(1,3),w=rng.int(2*e+3,2*e+7),L=h+rng.int(7,11),U=L+w;
      const mode=rng.pick(["disjoint","touch","narrow","wide"]),overlap=mode==="disjoint"?-rng.int(1,2):mode==="touch"?0:mode==="narrow"?e:2*e+1,
        R=U-overlap,V=R+w;
      const X=h+rng.int(6,13),xa=d=>(3*h+2*d)/5,xb=d=>(h+2*d)/3,centre=R+U,promised=V-e;
      const current=mode==="disjoint"?"none":mode==="wide"?"both":"after";
      const sample=(L+U)/2+0.25, A=[h,2], B=[sample,1], image=[sample,7], P0=[xa(sample),4];
      const graph={alt:"Worked setup for one example target. The solid arrows go from A to P on the upper mirror and then to B. Dashed lines show the construction: P to B prime, and the vertical segment joining B to B prime. A square and 90 degrees mark where the vertical segment meets the extended mirror line. The lower mirror is shown but not used in this example.",
        shapes:[
          {type:"line",from:[xa(L),4],to:[xa(U),4],label:"Upper"},
          {type:"line",from:[xb(R),0],to:[xb(V),0],label:"Lower"},
          {type:"line",from:A,to:P0,arrow:"mid"},
          {type:"line",from:P0,to:B,arrow:"mid"},
          {type:"line",from:P0,to:image,dashed:true},
          {type:"line",from:[xa(U),4],to:[sample+1.6,4],dashed:true},
          {type:"line",from:B,to:image,dashed:true},
          {type:"angle",at:[sample,4],from:[sample+1.6,4],to:image,right:true,label:"90°"},
          {type:"point",at:A,label:"A",dir:[-1,0]},
          {type:"point",at:B,label:"B",dir:[1,-1]},
          {type:"point",at:P0,label:"P",dir:[-1,1]},
          {type:"point",at:image,label:"B′",dir:[1,0]}]};
      return {params:{h,e,L,U,R,V,X,mode,centre,promised,sample},graph,
        stem:"Send a light ray from $A=("+h+",2)$ to a target $B=(d,1)$, where $d>"+h+"$. The ray must bounce off one mirror. The upper mirror is on $y=4$ from $x="+fmt.frac(3*h+2*L,5)+"$ to $x="+fmt.frac(3*h+2*U,5)+"$; the lower mirror is on $y=0$ from $x="+fmt.frac(h+2*R,3)+"$ to $x="+fmt.frac(h+2*V,3)+"$. Endpoints count.\n\nIn the example, the solid arrows show the route $A\\to P\\to B$. Reflect $B$ to $B'$: draw a perpendicular through $B$ and go the same distance on the other side of the mirror line. The straight line $AB'$ meets the mirror line at $P$. The route works only if $P$ lies on the mirror segment. No angles are needed.",
        parts:[
          P("For a new target with $d="+X+"$, find the $x$-coordinate where $AB'$ meets the full upper line $y=4$.",2,ans.frac(3*h+2*X,5),
            "The reflected B is at height "+F(7)+". The upper line is "+F(2)+" of the "+F(5)+" vertical units from A to that image. So the bounce $x$ is $\\dfrac{3\\times "+h+"+2d}{5}$, which gives "+F(3*h+2*X,5)+"."),
          P("For the same target, find the $x$-coordinate of the hit on the full line $y=0$.",2,ans.frac(h+2*X,3),
            "The reflected B is at height "+F(-1)+". The lower line is "+F(2)+" of the "+F(3)+" vertical units from A to the reflected point. The bounce $x$ is $\\dfrac{"+h+"+2d}{3}$."),
          P("As the target moves, what is the smallest $d$ for which the ray can hit the upper mirror segment?",1,ans.int(L),
            "Solving the two endpoint inequalities for the upper bounce coordinate gives the allowed interval "+closed(L,U)+"."),
          P("What is the largest $d$ for which the ray can hit the lower mirror segment?",1,ans.int(V),
            "Solving the two endpoint inequalities for the lower bounce coordinate gives the allowed interval "+closed(R,V)+"."),
          P("If both mirrors are available for the same target, which route is shorter?",2,pick(rng,"lower",[
            O("upper","Upper, because the upper segment is further left."),
            O("lower","Lower, because the straight reflected path has smaller vertical separation."),
            O("equal","They have equal length because the horizontal displacement is the same.")]),
            "Reflecting the second leg preserves its length. The two straight reflected paths share the horizontal displacement from A to B, but their vertical lengths are "+F(5)+" and "+F(3)+". The lower route is shorter by Pythagoras."),
          P("A measurement gives $d_0="+fmt.frac(centre,2)+"$. The true $d$ can be anywhere from $d_0-"+e+"$ to $d_0+"+e+"$, inclusive. Can you pick one mirror now that works for every possible $d$? If not, would waiting to find out the true $d$ always let you pick a mirror that works?",3,
            pick(rng,current,options()),
            "The full possible interval is $\\left["+fmt.frac(centre-2*e,2)+","+fmt.frac(centre+2*e,2)+"\\right]$. A fixed mirror needs that whole interval inside one allowed range. A later choice needs only their union to cover it.",
            mode==="disjoint"?"The possible interval contains a point in the gap between mirrors.":mode==="wide"?"The possible interval fits inside the overlap, so a fixed mirror works.":"The possible interval crosses the join. The two ranges together cover it, but neither range contains the whole interval."),
          P("Now the measurement gives $d_0="+promised+"$, with the same error bound. Is there one mirror that works for every possible $d$, or can you only guarantee a route by waiting, or neither?",2,
            pick(rng,"both",options()),"The largest possible $d$ is exactly "+F(V)+", which counts as an endpoint. The lower mirror covers the whole interval, so it can be chosen in advance.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
