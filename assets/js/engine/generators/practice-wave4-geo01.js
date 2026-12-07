/* Original Practice Wave 4: a route chosen before measurement differs from one chosen after. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine;
  const F=(n,d=1)=>"$"+fmt.frac(n,d)+"$";
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const closed=(l,r)=>"$["+l+","+r+"]$";
  const options=()=>[O("both","Either timing can guarantee a route."),O("after","A choice after measuring can guarantee a route, but a choice before measuring cannot."),O("none","Neither timing can guarantee a route.")];
  register({type:"t2-cw4-reflected-path-choice",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["2.1","2.2"],skills:["SL2.1.line-model","SL2.1.intersection-lines","SL2.2.domain","SL2.2.function-model"],
    unknown:"guarantee-a-reflected-path-before-or-after-measuring",representation:"diagram",format:"value",levels:[5],calculator:false,title:"Which reflected route can you promise?",
    build({rng}){
      const h=rng.int(0,3),e=rng.int(1,3),w=rng.int(2*e+3,2*e+7),L=h+rng.int(7,11),U=L+w;
      const mode=rng.pick(["disjoint","touch","narrow","wide"]),overlap=mode==="disjoint"?-rng.int(1,2):mode==="touch"?0:mode==="narrow"?e:2*e+1,
        R=U-overlap,V=R+w;
      const X=h+rng.int(6,13),xa=d=>(3*h+2*d)/5,xb=d=>(h+2*d)/3,centre=R+U,promised=V-e;
      const current=mode==="disjoint"?"none":mode==="wide"?"both":"after";
      const graph={alt:"Coordinate sketch. A is between a short lower mirror and a short upper mirror. B moves horizontally to the right of A.",
        shapes:[
          {type:"line",from:[xa(L),4],to:[xa(U),4],label:"Upper mirror"},
          {type:"line",from:[xb(R),0],to:[xb(V),0],label:"Lower mirror",side:-1},
          {type:"point",at:[h,2],label:"A"},
          {type:"point",at:[V,1],label:"B",dir:[1,0]},
          {type:"line",from:[h+1,1],to:[V+1,1],dashed:true}]};
      return {params:{h,e,L,U,R,V,X,mode,centre,promised},graph,
        stem:"A route goes from $A=("+h+",2)$ to a movable point $B=(d,1)$, with $d>"+h+"$. It must bounce once from a mirror. The upper mirror lies at $y=4$, between $x="+fmt.frac(3*h+2*L,5)+"$ and $x="+fmt.frac(3*h+2*U,5)+"$. The lower mirror lies at $y=0$, between $x="+fmt.frac(h+2*R,3)+"$ and $x="+fmt.frac(h+2*V,3)+"$. Endpoints count. To find the bounce point, reflect B in the mirror's line, then join A to that reflected point.",
        parts:[
          P("On the upper mirror's line, find the bounce $x$ when $d="+X+"$. Use the full line, whether or not its mirror is long enough.",2,ans.frac(3*h+2*X,5),
            "The reflected B is at height "+F(7)+". The upper line is "+F(2)+" of the "+F(5)+" vertical units from A to that image. So the bounce $x$ is $\\dfrac{3\\times "+h+"+2d}{5}$, which gives "+F(3*h+2*X,5)+"."),
          P("On the lower mirror's line, find the bounce $x$ for the same $d$. Again use the full line.",2,ans.frac(h+2*X,3),
            "The reflected B is at height "+F(-1)+". The lower line is "+F(2)+" of the "+F(3)+" vertical units from A to the reflected point. The bounce $x$ is $\\dfrac{"+h+"+2d}{3}$."),
          P("What is the smallest value of $d$ for which the upper mirror works?",1,ans.int(L),
            "Solving the two endpoint inequalities for the upper bounce coordinate gives the allowed interval "+closed(L,U)+"."),
          P("What is the largest value of $d$ for which the lower mirror works?",1,ans.int(V),
            "Solving the two endpoint inequalities for the lower bounce coordinate gives the allowed interval "+closed(R,V)+"."),
          P("If both mirrors are available for the same target, which route is shorter?",2,pick(rng,"lower",[
            O("upper","Upper, because the upper segment is further left."),
            O("lower","Lower, because the straight reflected path has smaller vertical separation."),
            O("equal","They have equal length because the horizontal displacement is the same.")]),
            "Reflecting the second leg preserves its length. The two straight reflected paths share the horizontal displacement from A to B, but their vertical lengths are "+F(5)+" and "+F(3)+". The lower route is shorter by Pythagoras."),
          P("The indicated target is $d_0="+fmt.frac(centre,2)+"$, with the actual $d$ within "+F(e)+" of it. Compare choosing a mirror before finding out $d$ with choosing afterwards. Which timing guarantees a route?",3,
            pick(rng,current,options()),
            "The full possible interval is $\\left["+fmt.frac(centre-2*e,2)+","+fmt.frac(centre+2*e,2)+"\\right]$. A fixed mirror needs that whole interval inside one allowed range. A later choice needs only their union to cover it.",
            mode==="disjoint"?"The possible interval contains a point in the gap between mirrors.":mode==="wide"?"The possible interval fits inside the overlap, so a fixed mirror works.":"The possible interval crosses the join. The two ranges together cover it, but neither range contains the whole interval."),
          P("For an indicated target of $d_0="+promised+"$, with the same measurement uncertainty, which timing guarantees a route?",2,
            pick(rng,"both",options()),"The largest possible $d$ is exactly "+F(V)+", which counts as an endpoint. The lower mirror covers the whole interval, so it can be chosen in advance.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
