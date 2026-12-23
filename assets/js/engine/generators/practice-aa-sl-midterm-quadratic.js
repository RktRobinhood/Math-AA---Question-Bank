/* AA SL 2.6: choose a quadratic form to read and compare profiles. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, V=n=>M(fmt.num(n));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const form=(v,k,a=1)=>"-"+(a===1?"":a)+"("+fmt.lin(1,-v)+")^2+"+k;
  const fact=(l,r,a)=>"-"+(a===1?"":a)+fmt.factor(l)+fmt.factor(r);
  const modes=[
    ["read-the-floor-crossings",1,"Read the roots and vertex of a parabolic profile"],
    ["connect-the-two-quadratic-forms",2,"Use roots and vertex to connect two forms"],
    ["check-two-records-of-the-profile",3,"Read a height, then identify the correct quadratic"],
    ["check-the-width-at-a-marked-height",4,"Reconstruct the profile and find a usable opening"],
    ["find-the-shared-access-width",5,"Choose forms to compare two parabolic profiles"]
  ];
  for(const [unknown,level,title] of modes)register({
    type:"fn-midterm-quadratic-profile",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],
    syllabus:level>=4?["2.6","2.7"]:["2.6"],
    skills:level>=4?["SL2.6.factorised-form","SL2.6.vertex","SL2.7.inequality"]:["SL2.6.factorised-form","SL2.6.vertex"],
    unknown,representation:"graph",levels:[level],calculator:false,format:level===3?"mcq":"value",title,situationKey:"stage-archway-profiles",
    build({rng}){
      const v=rng.int(3,10);
      // At the two width levels choose the usable half-width before the radius.
      const targetHalfWidth=level>=4?rng.int(1,2):null;
      const r=targetHalfWidth===2?3:rng.pick([2,3]),mag=rng.pick([1,2]),k=mag*r*r,lo=v-r,hi=v+r;
      const t=rng.pick([-1,1]),mid=k-mag*t*t;
      const graph={x:[lo-1,hi+1],y:[-2,k+2],xStep:1,yStep:1,compact:true,
        functions:[{fn:{type:"poly",coeffs:[k-mag*v*v,2*mag*v,-mag]},domain:[lo,hi]}],
        points:[{x:lo,y:0},{x:hi,y:0},{x:v,y:k}],alt:"A parabolic arch from ("+lo+", 0) to ("+hi+", 0), with vertex ("+v+", "+k+")."};
      const d=targetHalfWidth??rng.int(1,r-1),need=k-mag*d*d;
      const crossL=P("Write down the "+M("x")+"-coordinate of the point where the arch meets the floor on the left.",1,ans.int(lo),"The left marked point is "+M(fmt.point(lo,0))+".");
      const crossR=P("Write down the "+M("x")+"-coordinate of the point where the arch meets the floor on the right.",1,ans.int(hi),"The right marked point is "+M(fmt.point(hi,0))+".");
      const vertex=P("Write down the maximum height of the arch, in metres.",1,ans.int(k),"The vertex is "+M(fmt.point(v,k))+".");
      const axis=P("The axis of symmetry of the first arch is "+M("x=c")+". Find the value of "+M("c")+".",1,ans.int(v),"The vertex lies above the midpoint of the two floor crossings.");
      const A=P("The height can be written as "+M("f(x)=a(x-p)(x-q)")+". Find the value of "+M("a")+".",2,ans.int(-mag),
        "Use the two floor crossings for "+M("p")+" and "+M("q")+" and substitute the vertex.",
        M(k+"=a\\times "+fmt.paren(v-lo)+"\\times "+fmt.paren(v-hi))+".",
        M(k+"="+((v-lo)*(v-hi)===-1?"-":(v-lo)*(v-hi))+"a")+".",
        M("a="+"\\dfrac{"+k+"}{"+(v-lo)*(v-hi)+"}"+"="+(-mag))+".");
      const stem0="The graph shows the shape of an arch on a stage. The horizontal distance from a fixed mark on the floor is "+M("x")+" metres, and the height of the arch above the floor is "+M("f(x)")+" metres. The three marked points have integer coordinates.";
      let stem=stem0,parts;
      if(level===1)parts=[crossL,vertex];
      if(level===2)parts=[crossL,crossR,A];
      if(level===3){
        stem=stem0.replace("The three marked points","The marked points");
        const shiftedLo=lo+2*t,shiftedHi=hi+2*t,otherMag=3-mag;
        const O=(n,s,why)=>({value:n,text:M(s),why});
        const variants=[
          O([-mag*lo*hi,mag*(lo+hi),-mag],fact(lo,hi,mag),""),
          O([-mag*shiftedLo*shiftedHi,mag*(shiftedLo+shiftedHi),-mag],fact(shiftedLo,shiftedHi,mag),"It fits P, but not the floor crossings."),
          O([v*v+k,-2*v,1],"("+fmt.lin(1,-v)+")^2+"+k,"This graph opens upwards."),
          O([-otherMag*lo*hi,otherMag*(lo+hi),-otherMag],fact(lo,hi,otherMag),"It meets the floor at both crossings, but gives the wrong height at P.")
        ];
        graph.points.push({x:v+t,y:mid,label:"P"});
        graph.alt+=" Point P is ("+(v+t)+", "+mid+").";
        parts=[vertex,P("Write down the height of the arch at P, in metres.",1,ans.int(mid),"Read the vertical coordinate of P: "+V(mid)+"."),
          P("Which expression is equal to "+M("f(x)")+"?",3,ans.choice(rng,variants[0],variants.slice(1)),
            "The floor crossings give the factors "+M(fmt.factor(lo))+" and "+M(fmt.factor(hi))+". Two options have those factors.",
            "At "+M("x="+(v+t))+", the two options give heights "+V(mid)+" and "+V(otherMag*(r*r-1))+". Only "+V(mid)+" matches P.",
            M("f(x)="+fact(lo,hi,mag)+"="+form(v,k,mag))+".")];
      }
      if(level===4){
        stem+=" Equipment can pass through the arch only where its height is at least "+V(need)+" metres.";
        parts=[crossL,crossR,A,
          P("Find the width of the part of the arch where equipment can pass, in metres.",3,ans.int(2*d),
            "Use vertex form and set the height equal to the required height: "+M(need+"=-"+mag+"(x-"+v+")^2+"+k)+".",
            M(mag+"(x-"+v+")^2="+(k-need))+", so "+M("(x-"+v+")^2="+d*d)+".",
            M("x="+v+"\\pm "+d)+", giving endpoints "+V(v-d)+" and "+V(v+d)+".",
            "Width: "+M((v+d)+"-"+(v-d)+"="+2*d)+" metres.")];
      }
      const e=rng.int(2,3),shift=rng.pick([-2,-1,1,2]),c=v+shift,c2=need+e*e;
      if(level===5){
        const a=Math.max(v-d,c-e),b=Math.min(v+d,c+e);
        stem+=" A second arch stands directly behind the first. Its height is "+M("g(x)")+" metres, where "+M("g(x)="+form(c,c2))+" between the points where it meets the floor.";
        parts=[axis,A,
          P("Find the width of the part of the first arch where its height is at least "+V(need)+" metres. Give your answer in metres.",2,ans.int(2*d),
            M("f(x)="+form(v,k,mag))+". Solve "+M("f(x)\\ge "+need)+" to get "+M((v-d)+"\\le x\\le "+(v+d))+"."),
          P("Find the smallest value of "+M("x")+" for which both arches have a height of at least "+V(need)+" metres.",2,ans.int(a),
            "For the second arch, "+M("g(x)\\ge "+need)+" gives "+M((c-e)+"\\le x\\le "+(c+e))+". Take the smallest value of "+M("x")+" that is in both intervals."),
          P("Find the width of the part where both arches have a height of at least "+V(need)+" metres. Give your answer in metres.",2,ans.int(b-a),
            "Use only the values in both intervals: "+M(a+"\\le x\\le "+b)+".",
            "Width: "+M(b+"-"+a+"="+(b-a))+" metres.")];
      }
      return {params:{v,r,mag,k,lo,hi,d,need,e,c,c2,t,mid},graph,stem,parts};
    }
  });
})(typeof window==="undefined"?globalThis:window);
