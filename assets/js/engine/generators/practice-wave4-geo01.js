/* Original Practice Wave 4: a route chosen before measurement differs from one chosen after. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine;
  const F=(n,d=1)=>"$"+fmt.frac(n,d)+"$";
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const closed=(l,r)=>"$["+l+","+r+"]$";
  const options=()=>[O("both","One of the mirrors works for every possible value of $d$."),O("after","For every possible value of $d$ at least one mirror works, but neither mirror works for all of them."),O("none","For at least one possible value of $d$, neither mirror works.")];
  register({type:"t2-cw4-reflected-path-choice",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["2.1","2.2"],skills:["SL2.1.line-model","SL2.1.intersection-lines","SL2.2.domain","SL2.2.function-model"],
    unknown:"guarantee-a-reflected-path-before-or-after-measuring",representation:"diagram",format:"value",levels:[5],calculator:false,title:"Reflecting a light ray in one of two mirrors",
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
        stem:"A light ray travels from $A("+h+",\\,2)$ to a target $B(d,\\,1)$, where $d>"+h+"$, by reflection in one of two mirrors. The upper mirror is on the line $y=4$ from $x="+fmt.frac(3*h+2*L,5)+"$ to $x="+fmt.frac(3*h+2*U,5)+"$. The lower mirror is on the line $y=0$ from $x="+fmt.frac(h+2*R,3)+"$ to $x="+fmt.frac(h+2*V,3)+"$. The endpoints are part of each mirror.\n\nThe diagram shows an example with reflection in the upper mirror. The solid arrows show the path $A\\to P\\to B$. The point $B'$ is the reflection of $B$ in the mirror line, and the straight line $AB'$ meets the mirror line at $P$. The ray can reach $B$ in this way only if $P$ lies on the mirror.",
        parts:[
          P("Consider the target with $d="+X+"$. For reflection in the line $y=4$, find the $x$-coordinate of $P$.",2,ans.frac(3*h+2*X,5),
            "The reflected B is at height "+F(7)+". The upper line is "+F(2)+" of the "+F(5)+" vertical units from A to that image. So the $x$-coordinate of $P$ is $\\dfrac{3\\times "+h+"+2d}{5}$, which gives "+F(3*h+2*X,5)+"."),
          P("For the same target and reflection in the line $y=0$, find the $x$-coordinate of $P$.",2,ans.frac(h+2*X,3),
            "The reflected B is at height "+F(-1)+". The lower line is "+F(2)+" of the "+F(3)+" vertical units from A to the reflected point. So the $x$-coordinate of $P$ is $\\dfrac{"+h+"+2d}{3}$."),
          P("Find the smallest value of $d$ for which the ray can reach $B$ by reflection in the upper mirror.",1,ans.int(L),
            "The $x$-coordinate of $P$ must lie between the endpoints of the upper mirror. Solving for $d$ gives the interval "+closed(L,U)+"."),
          P("Find the largest value of $d$ for which the ray can reach $B$ by reflection in the lower mirror.",1,ans.int(V),
            "The $x$-coordinate of $P$ must lie between the endpoints of the lower mirror. Solving for $d$ gives the interval "+closed(R,V)+"."),
          P("Suppose that the ray can reach the same target $B$ by reflection in either mirror. Which path is shorter?",2,pick(rng,"lower",[
            O("upper","The path using the upper mirror, because this mirror is further to the left."),
            O("lower","The path using the lower mirror, because the vertical distance from $A$ to $B'$ is smaller."),
            O("equal","The paths have equal length, because the horizontal distance from $A$ to $B$ is the same.")]),
            "Reflecting the second leg preserves its length. Each path has the same length as $AB'$. The horizontal distance is the same for both mirrors, but the vertical distances are "+F(5)+" and "+F(3)+". So the path using the lower mirror is shorter, by Pythagoras' theorem."),
          P("The value of $d$ is measured as $"+fmt.frac(centre,2)+"$. The true value of $d$ differs from this by at most "+F(e)+". Which statement is true?",3,
            pick(rng,current,options()),
            "The full possible interval is $\\left["+fmt.frac(centre-2*e,2)+","+fmt.frac(centre+2*e,2)+"\\right]$. One mirror works for every value only if this whole interval lies inside the interval for that mirror. Compare it with the intervals "+closed(L,U)+" and "+closed(R,V)+".",
            mode==="disjoint"?"The possible interval contains a value of $d$ between these two intervals, where neither mirror works.":mode==="wide"?"The possible interval lies inside both intervals, so either mirror works for every value.":"The two intervals together cover the possible interval, but neither of them contains all of it."),
          P("For another target, $d$ is measured as "+F(promised)+". The true value of $d$ again differs from this by at most "+F(e)+". Which statement is true?",2,
            pick(rng,"both",options()),"The largest possible $d$ is exactly "+F(V)+", which counts as an endpoint. The lower mirror therefore works for the whole interval.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
