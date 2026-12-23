/* AA SL Wave 5: use the area to identify a missing tangent. */
(function(root){
  "use strict";
  const {register,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const F=n=>ans.int(n).display;
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const skills=["SL5.4.read-from-tangent","SL5.11.area-between-curves"];
  register({type:"t5-cw5-tangent-area-window",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],
    syllabus:["5.4","5.11"],skills,unknown:"identify-a-tangent-from-area-windows",representation:"words",format:"value",
    levels:[5],calculator:false,title:"Find a tangent from the area between it and the curve",
    build({rng}){
      const k=rng.pick([3,6,9]),m=rng.int(3,6),delta=rng.int(1,m-1),b=rng.int(2,7),c=rng.int(2,8),
        mode=rng.pick(["identify","new-minimum","above-maximum"]), right=2*m, leftT=m-delta, rightT=m+delta;
      const area=(t,l,u)=>k*((u-t)**3-(l-t)**3)/3;
      const full=area(leftT,0,right), early=area(leftT,0,2),late=area(rightT,0,2);
      const maximum=area(0,0,right),minimum=area(m,0,right);
      const recorded=mode==="identify"?rng.pick([early,late]):mode==="new-minimum"?minimum:maximum+rng.int(1,6);
      const graph={alt:"Two number lines on the same scale show the two shorter intervals. Interval A is from zero to two. Interval B is centred on the midpoint of the full interval.",shapes:[
        {type:"line",from:[0,1.3],to:[2,1.3],label:"A"},
        {type:"point",at:[0,1.3],label:"0",dir:[-1,-1]},{type:"point",at:[2,1.3],label:"2",dir:[1,-1]},
        {type:"line",from:[m-1,-1.3],to:[m+1,-1.3],label:"B"},
        {type:"point",at:[m-1,-1.3],label:String(m-1),dir:[-1,-1]},{type:"point",at:[m+1,-1.3],label:String(m+1),dir:[1,-1]}
      ]};
      const bound="The area from $x=0$ to $x="+right+"$ is "+F(minimum)+" plus $"+(2*m*k)+"\\left(t-"+m+"\\right)^2$.";
      const integrate=[
        "Use the vertical distance from part (b): $A(t)=\\displaystyle\\int_{0}^{"+right+"}"+k+"(x-t)^2\\,\\mathrm{d}x$.",
        "Integrate: $A(t)="+(k/3)+"\\left[(x-t)^3\\right]_0^{"+right+"}$.",
        "Apply the limits: $A(t)="+(k/3)+"\\bigl[("+right+"-t)^3+t^3\\bigr]$.",
        "Expand and collect: $A(t)="+(2*m*k)+"t^2-"+(4*m*m*k)+"t+"+maximum+"$.",
        "Complete the square: $A(t)="+minimum+"+"+(2*m*k)+"(t-"+m+")^2$."
      ];
      const tang=(sg,coef=2*k)=>"$y=\\left("+coef+"t+"+b+"\\right)x"+sg+k+"t^2+"+c+"$";
      let final;
      if(mode==="identify"){
        const target=recorded===early?leftT:rightT;
        final=P("For the tangent in part (c), the area on interval A is "+F(recorded)+". Find the value of $t$.",3,ans.int(target),
          "For the smaller and larger possible values of $t$, the areas on interval A are "+F(early)+" and "+F(late)+" respectively. Only $t="+target+"$ gives the area shown.");
      }else if(mode==="new-minimum"){
        final=P("For a different tangent, the area from $x=0$ to $x="+right+"$ is "+F(recorded)+". Find the only possible value of $t$.",3,ans.int(m),
          bound,"The squared term must be zero, so $t="+m+"$.");
      }else{
        final=P("Find the number of values of $t$, with $0\\leq t\\leq "+right+"$, for which the area from $x=0$ to $x="+right+"$ is "+F(recorded)+".",3,ans.int(0),
          bound,"The area is greatest when $t$ is at an endpoint of the interval, where it is "+F(maximum)+". The given area is greater than this, so there are no such values of $t$.");
      }
      return {params:{k,m,b,c,right,full,mode,recorded},graph,
        stem:"A graph tool draws the tangent to the curve $y="+k+"x^2+"+b+"x+"+c+"$ at $x=t$, where $0\\leq t\\leq "+right+"$. It shows the area between the curve and the tangent from $x=0$ to $x="+right+"$, but it does not show the value of $t$. It can also show the area between the curve and the tangent on a shorter interval: interval A from $x=0$ to $x=2$, or interval B from $x="+(m-1)+"$ to $x="+(m+1)+"$.",
        parts:[
          P("Which is the equation of the tangent at $x=t$?",2,pick(rng,"line",[
            O("line",tang("-")),O("sign",tang("+")),O("slope",tang("-",k)),O("both",tang("+",k))
          ]),"The gradient is $"+2*k+"t+"+b+"$. Substitute the point on the curve at $x=t$ to find the constant term."),
          P("The vertical distance between the curve and the tangent is $M\\left(x-t\\right)^2$. Find the value of $M$.",2,ans.int(k),
            "Subtract the tangent expression from the curve. Collect terms to get $"+k+"x^2-"+(2*k)+"tx+"+k+"t^2$, which factorises as stated. It is never negative."),
          P("The area from $x=0$ to $x="+right+"$ is "+F(full)+". Find the smaller possible value of $t$.",3,ans.int(leftT),
            ...integrate,
            "Set the area to "+F(full)+" and subtract "+F(minimum)+": $"+(full-minimum)+"="+(2*m*k)+"(t-"+m+")^2$.",
            "Divide by "+F(2*m*k)+": $(t-"+m+")^2="+(delta*delta)+"$.",
            "Take both square roots: $t="+m+"\\pm "+delta+"$. Both "+F(leftT)+" and "+F(rightT)+" are allowed; choose the smaller."),
          P("The area in part (c) gives two possible tangents. The area on one of the shorter intervals is also known. Which interval would show which tangent was drawn?",2,pick(rng,"a",[
            O("a","A only"),O("b","B only"),O("both","Either interval"),O("none","Neither interval")
          ]),"The two tangent positions are symmetric about "+F(m)+". The midpoint of interval B is also "+F(m)+", so by symmetry the two tangents give the same area on interval B. On interval A, the areas are "+F(early)+" and "+F(late)+"."),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
