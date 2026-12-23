/* Angry Birds inspiration: original cartoon arc; no motion equations assumed. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=[{text:"The path is above the top of the barrier.",value:"above"},{text:"The path just touches the top of the barrier.",value:"touch"},
    {text:"The path is below the top of the barrier.",value:"below"}];
  const control=[
    {text:"The left end.",value:"left"},{text:"The right end.",value:"right"},{text:"Both ends equally.",value:"both"}
  ];
  const modes=[
    [2,"read-cartoon-height","Find the height of a path and compare it with a barrier",["SL2.6.factorised-form","SL2.6.model"]],
    [4,"rebuild-cartoon-arc","Find the equation of a path and its highest point",["SL2.6.find-equation","SL2.6.axis-symmetry","SL2.6.vertex"]],
    [5,"wide-barrier-boost","Find the smallest vertical stretch that clears a platform",["SL2.6.factorised-form","SL2.6.find-equation","SL2.6.vertex","SL2.7.inequality"]]
  ];
  for(const [level,unknown,title,skills] of modes)register({
    type:"t2-games-2010-quadratic-clearance",home:"aa-sl",syllabus:level===5?["2.6","2.7"]:["2.6"],skills,unknown,title,
    levels:[level],calculator:false,format:"value",representation:"graph",
    build({rng:r}){
      const lo=r.int(0,6), h=r.int(5,10), hi=lo+2*h, v=lo+h, c4=r.int(1,4), c=c4/4;
      const at=x=>c*(x-lo)*(hi-x);
      const texCoeff=c4===4?"-":"-"+fmt.frac(c4,4);
      const fact=texCoeff+fmt.factor(lo)+fmt.factor(hi);
      const px=lo+r.int(1,3), py=at(px);
      const x=v+r.int(-h+2,h-2), H=at(x), gap=r.pick([-1,0,1])*r.pick([1,1.5,2]);
      let height=H+gap;
      const curve={fn:{type:"poly",coeffs:[-c*lo*hi,c*(lo+hi),-c]},domain:[lo,hi]};
      const graph={x:[lo-1,hi+1],y:[-1,Math.ceil(at(v))+2],xStep:2,yStep:5,compact:true,functions:[curve],
        points:[{x:lo,y:0},{x:hi,y:0}],
        alt:"Cartoon path from the left to the right ground crossing. All exact coordinates and barrier measurements are given in the question."};
      const risePart=P("Find the value of "+M("a")+".",2,ans.frac(-c4,4),
        "Substitute the point "+M(fmt.point(px,py))+": "+M(fmt.num(py)+"=a("+px+"-"+lo+")("+px+"-"+hi+")")+".",
        "Simplify the factors and multiply: "+M(fmt.num(py)+"=a\\cdot "+(px-lo)+"\\cdot "+fmt.paren(px-hi)+"="+fmt.num((px-lo)*(px-hi))+"a")+".",
        "Divide by "+F((px-lo)*(px-hi))+": "+M("a=\\dfrac{"+fmt.num(py)+"}{"+fmt.num((px-lo)*(px-hi))+"}="+fmt.frac(-c4,4))+".");
      const check=(hValue,needed)=>P("Which statement about the path at the barrier is correct?",1,ans.choice(r,O.find(t=>t.value===(hValue>needed?"above":hValue===needed?"touch":"below")),O.filter(t=>t.value!==(hValue>needed?"above":hValue===needed?"touch":"below"))),
        "Compare the path height "+F(hValue)+" with the barrier height "+F(needed)+". Equal heights mean the path just touches.");
      let stem="In a cartoon game, a bird flies along a path that is the graph of a quadratic function. Its horizontal position is "+M("x")+" and its height above the ground is "+M("f(x)")+". All distances are in game units.";
      let parts,params={lo,hi};
      if(level===2){
        stem+=" From take-off to landing, "+M("f(x)="+fact)+". A barrier of height "+F(height)+" stands at "+M("x="+x)+".";
        graph.functions.push({fn:{type:"poly",coeffs:[height]},domain:[x-.27,x+.27],dashed:true});
        graph.points.push({x,y:height,label:"Top"});
        parts=[P("Find the exact height of the path at the barrier.",2,ans.dec(H),
          "Substitute "+M("x="+x)+" into the two factors.",
          M("f("+x+")="+fmt.frac(-c4,4)+fmt.paren(x-lo)+fmt.paren(x-hi)+"="+fmt.num(H))+"."),check(H,height)];
        params={lo,hi,coefficient:-c,x,height};
      }else{
        stem+=" The path meets the ground at "+M("x="+lo)+" and "+M("x="+hi)+" and passes through "+M(fmt.point(px,py))+". It can be written as "+M("f(x)=a"+fmt.factor(lo)+fmt.factor(hi))+".";
        graph.points.push({x:px,y:py,label:"P"});
        const axis=P("Find the "+M("x")+"-coordinate of the highest point of the path.",1,ans.int(v),
          "The highest point is above the midpoint of the roots: "+M("x=\\dfrac{"+lo+"+"+hi+"}{2}="+v)+".");
        if(level===4){
          stem+=" A barrier of height "+F(height)+" stands at "+M("x="+x)+".";
          graph.points.push({x,y:height,label:"Top"});
          parts=[risePart,axis,P("Find the exact maximum height of the path.",1,ans.dec(at(v)),
            "Substitute this value of "+M("x")+" into "+M("f(x)")+": "+M("f("+v+")="+fmt.num(at(v)))+"."),
          P("Find the exact height of the path at the barrier.",2,ans.dec(H),
            "From part (a), "+M("f(x)="+fact)+". Substituting "+M("x="+x)+" gives "+F(H)+"."),
          check(H,height)];
          params={lo,hi,px,py,x,height};
        }else{
          const L=v-r.int(1,h-2),R=v+r.int(1,h-2), yL=at(L), yR=at(R), min=Math.min(yL,yR);
          const boost=r.pick([[1,2],[3,4],[1,1],[5,4],[3,2],[2,1]]);
          height=min*boost[0]/boost[1];
          const side=yL<yR?"left":yL>yR?"right":"both";
          graph.y[1]=Math.ceil(Math.max(at(v),height))+2;
          graph.functions.push({fn:{type:"poly",coeffs:[height]},domain:[L,R],dashed:true});
          graph.points.push({x:L,y:height},{x:R,y:height});
          stem+=" A platform has a flat top of height "+F(height)+" between "+M("x="+L)+" and "+M("x="+R)+". The height of the path at every point is multiplied by a positive number "+M("k")+", so the take-off and landing points do not move. The new path must not be below the top of the platform at any point.";
          parts=[risePart,axis,
            P("Find the exact height of the original path above the ground at the left end of the platform.",2,ans.dec(yL),
              "Substitute "+M("x="+L)+" into "+M("f(x)="+fact)+". This gives "+F(yL)+"."),
            P("Find the exact height of the original path above the ground at the right end of the platform.",2,ans.dec(yR),
              "Substitute "+M("x="+R)+" into "+M("f(x)="+fact)+". This gives "+F(yR)+"."),
            P("Which end of the platform determines the smallest possible value of "+M("k")+"?",1,ans.choice(r,control.find(t=>t.value===side),control.filter(t=>t.value!==side)),
              "The parabola opens down, so its minimum over the platform occurs at an end. The end where the original path is lower needs the greater value of "+M("k")+". If the heights are equal, both ends need the same value."),
            P("Find the exact smallest possible value of "+M("k")+".",2,ans.frac(...boost),
              "The lowest original height on the platform is "+F(min)+". Solve "+M("k\\times "+fmt.num(min)+"\\ge "+fmt.num(height))+".",
              "The smallest possible value is "+M(fmt.frac(boost[0],boost[1]))+".")];
          params={lo,hi,px,py,L,R,height};
        }
      }
      return {stem,graph,parts,params};
    }
  });
})(typeof window==="undefined"?globalThis:window);
