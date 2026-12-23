/* AA HL Wave 5: use an integral and inverse-tangent range to restore a viewing angle. */
(function(root){
  "use strict";
  const {register,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const F=n=>ans.int(n).display;
  const angle=n=>ans.frac(n,12);
  // The angle entry accepts the coefficient only; the fixed factor pi is stated in each prompt.
  const textAngle=n=>n===0?"$0$":angle(n).display.replace(/\\dfrac\{(-?)([0-9]+)\}/,(_,sg,num)=>sg+"\\dfrac{"+(num==="1"?"":num)+"\\pi}");
  const skills=["AHL3.9.inverse-trig-values","AHL3.9.inverse-trig-graphs","AHL5.15.standard-integrals"];
  const modes={
    "inside":[[-4,2,-3,4],[-3,2,-2,4]],
    "at-cap":[[-4,2,-3,3],[-4,2,-2,4],[-4,3,-3,4],[-3,2,-2,3],[-3,3,-2,4]],
    "beyond":[[-4,2,-3,2],[-4,2,-2,3],[-4,3,-2,4],[-4,4,-3,4],[-3,4,-2,4]],
    "unbounded":[[-4,2,0,2],[-4,3,0,4],[-4,4,0,4],[-3,3,0,4],[-3,4,0,4]]
  };
  function position(n,d){
    if(n===0)return "$0$";
    const sign=n<0?"-":"", a=Math.abs(n);
    if(a===3)return "$"+sign+d+"$";
    const plain=(d===1?"":d)+"\\sqrt{3}";
    if(a===4)return "$"+sign+plain+"$";
    if(d%3===0)return "$"+sign+(d===3?"":d/3)+"\\sqrt{3}$";
    return "$"+sign+"\\dfrac{"+plain+"}{3}$";
  }
  register({type:"t3-cw5-viewing-window",home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],
    syllabus:["3.9","5.15"],skills,unknown:"restore-original-viewing-angle",representation:"words",format:"value",
    levels:[5],calculator:false,title:"Can the original viewing angle be restored?",
    build({rng}){
      const mode=rng.pick(Object.keys(modes)), [left,right,nextLeft,cap]=rng.pick(modes[mode]), d=rng.int(2,6);
      const old=right-left,wanted=old+nextLeft,latest=cap-nextLeft;
      const V=[0,-d],B=[0,0],L=[d*Math.tan(left*Math.PI/12),0],R=[d*Math.tan(right*Math.PI/12),0];
      const graph={alt:"Top-down plan: L, O and R are on the wall. The visitor V is directly opposite O. Solid rays from V to L and R show the original view; the dashed line from V to O is perpendicular to the wall.",
        shapes:[
          {type:"line",from:[L[0]-d*.25,0],to:[R[0]+d*.25,0]},
          {type:"line",from:V,to:L},{type:"line",from:V,to:R},{type:"line",from:V,to:B,dashed:true,label:d+" m",side:1},
          {type:"angle",at:B,from:V,to:R,right:true},
          {type:"point",at:L,label:"L",dir:[-1,1]},{type:"point",at:R,label:"R",dir:[1,1]},
          {type:"point",at:B,label:"O",dir:[0,1]},{type:"point",at:V,label:"V",dir:[0,-1]}
        ]};
      const fracArg="\\dfrac{x}{"+d+"}";
      let reason;
      if(mode==="unbounded")reason="For any point to the right of O, the angle is less than "+textAngle(6)+". It can never be the required angle "+textAngle(wanted)+".";
      else if(mode==="at-cap")reason="The required angle is equal to this angle, so the barrier must be at the right end of the wall.";
      else if(mode==="inside")reason="The required angle is less than this angle, so the barrier is to the left of the right end of the wall.";
      else reason="The required angle is less than "+textAngle(6)+" but greater than the angle for the right end of the wall. A point exists on a longer wall, but not on this wall.";
      return {params:{left,right,nextLeft,cap,d,mode},graph,stem:"A gallery visitor V stands "+F(d)+" metres directly in front of point O on a flat wall. Positions along the wall are given by the coordinate $x$, measured in metres from O, where $x$ is negative to the left of O. The original left and right barriers are at "+position(left,d)+" and "+position(right,d)+" metres. The angle at V between the lines to the points $x=L$ and $x=R$ is $\\displaystyle\\int_{L}^{R}\\dfrac{"+d+"}{"+(d*d)+"+x^2}\\,\\mathrm{d}x$ radians. The left barrier moves to "+position(nextLeft,d)+" metres. The right barrier can be moved to any point up to the right end of the wall, which is at "+position(cap,d)+" metres.",
        parts:[
          P("Which expression is an antiderivative of $\\dfrac{"+d+"}{"+(d*d)+"+x^2}$?",2,pick(rng,"atan",[
            O("atan","$\\arctan\\left("+fracArg+"\\right)$"),O("scaled","$"+(d+1)+"\\arctan\\left("+fracArg+"\\right)$"),
            O("asin","$\\arcsin\\left("+fracArg+"\\right)$"),O("log","$\\ln\\left("+d*d+"+x^2\\right)$")
          ]),"Differentiate the inverse-tangent expression using the chain rule to recover the integrand."),
          P("The angle at V between the lines to the original barriers is $k\\pi$ radians. Find the value of $k$.",2,angle(old),
            "Evaluate the antiderivative at the two original barriers. Subtract "+textAngle(left)+" from "+textAngle(right)+" to get "+textAngle(old)+"."),
          P("The right barrier is now moved so that the angle at V between the barriers is again the original angle. For this, the line from V to the right barrier must make an angle of $c\\pi$ radians with VO, measured to the right of VO. Find the value of $c$.",3,angle(wanted),
            "The line from V to the new left barrier has angle "+textAngle(nextLeft)+", where angles to the left of VO are negative. Add the original angle of "+textAngle(old)+" to obtain "+textAngle(wanted)+"."),
          P("Which conclusion is correct?",3,pick(rng,mode,[
            O("inside","The original angle can be obtained with the right barrier to the left of the right end of the wall."),
            O("at-cap","The original angle can be obtained only with the right barrier at the right end of the wall."),
            O("beyond","The original angle cannot be obtained on this wall, but it could be obtained if the wall were longer."),
            O("unbounded","The original angle cannot be obtained, even if the wall were extended to the right without end.")
          ]),"The angle for the right end of the wall is "+textAngle(cap)+".",reason),
          P("The left barrier stays in its new position. The greatest possible angle at V between the barriers on this wall is $m\\pi$ radians. Find the value of $m$.",3,angle(latest),
            "Put the right barrier at the right end of the wall. Subtract the angle for the new left barrier, "+textAngle(nextLeft)+", from the angle for the right end of the wall, "+textAngle(cap)+" to obtain "+textAngle(latest)+". Enter the coefficient only.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
