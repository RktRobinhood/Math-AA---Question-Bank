/* Original Practice Wave 4: a stationary boundary and a greatest-value switch. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const F=(n,d=1)=>"$"+fmt.frac(n,d)+"$";
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const choice=(rng,options,key)=>ans.choice(rng,options.find(o=>o.value===key),options.filter(o=>o.value!==key),options.length);
  const xIs=(n)=>"$x="+fmt.num(n)+"$";
  const kIs=(n,d=1)=>"$k="+fmt.frac(n,d)+"$";
  const set=(l,lo,hi,r)=>"$"+(l==="["?"\\left[":"\\left(")+fmt.frac(lo,2)+", "+fmt.frac(hi,2)+(r==="]"?"\\right]":"\\right)")+"$";
  const loc=" at $x=0$";
  register({
    type:"t5-cw4-stationary-boundary-vs-global-max",home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],
    syllabus:["5.6"],skills:["AI-SL5.6.solve-gradient-zero","AI-SL5.6.classify-from-derivative","AI-SL5.6.turning-point"],
    unknown:"separate-stationary-boundary-from-global-maximum-switch",representation:"equation",format:"value",
    levels:[5],calculator:true,title:"Stationary points and the greatest value on a closed interval",
    build({rng}){
      const order=rng.pick(["boundary-first","switch-first"]),mirrored=rng.pick([true,false]);
      const style=rng.pick(["two-far","three-centre"]);
      const b=rng.int(order==="boundary-first"?3:4,10);
      const a=rng.pick(Array.from({length:b-2},(_,i)=>i+2).filter(a=>order==="boundary-first"?2*a*a<b*b:2*a*a>b*b));
      const boundary=a*a,switch2=b*b,low=rng.int(1,Math.min(boundary,Math.floor(switch2/2))-1);
      const high=rng.int(Math.ceil(Math.max(boundary,switch2/2))+1,b*b-1);
      const direction=mirrored?-1:1,far=direction*b,near=-direction*a,left=Math.min(far,near),right=Math.max(far,near);
      const lower2=Math.min(2*boundary,switch2),upper2=Math.max(2*boundary,switch2);
      const two=style==="two-far",can=two?order==="boundary-first":order==="switch-first";
      const none="No values of $k$.";
      const rangeOpts=two?[
        O("half",set("[",lower2,upper2,")"),"A stationary point at an endpoint is not interior. The greatest value must occur at only one point."),
        O("open",set("(",lower2,upper2,")"),"Check the case where a stationary point is exactly at "+xIs(near)+"."),
        O("closed",set("[",lower2,upper2,"]"),"At one end of this interval, the greatest value occurs at two points."),
        O("none",none,"Check whether the two required inequalities can both hold.")
      ]:[
        O("open",set("(",lower2,upper2,")"),"At each end of this interval, one of the conditions is not satisfied."),
        O("half",set("[",lower2,upper2,")"),"At the lower end of this interval, the greatest value occurs at two points."),
        O("upper",set("(",lower2,upper2,"]"),"A stationary point at "+xIs(near)+" is not an interior stationary point."),
        O("none",none,"Check whether the two required inequalities can both hold.")
      ];
      return {params:{order,mirrored,style,a,b,boundary,switch2,low,high,far,near,left,right,lower2,upper2,can},
        stem:"Let $f(x)=x^4-2kx^2$ on the closed interval $"+left+"\\le x\\le "+right+"$, where $"+low+"\\le k\\le "+high+"$. An interior stationary point must lie strictly between the endpoints.",
        parts:[
          P("Consider the graph of $f$ for all real values of $x$. Which statement describes all its stationary points?",2,
            choice(rng,[
              O("right","Local maximum"+loc+"; local minima at $x=\\pm\\sqrt{k}$.","The sign of the first derivative changes downwards at zero and upwards at the two outer roots."),
              O("reverse","Local minimum"+loc+"; local maxima at $x=\\pm\\sqrt{k}$.","Compare the sign of the first derivative just to either side of zero."),
              O("outer","Local maximum"+loc+"; local minima at $x=\\pm k$.","Solve $x^2=k$ carefully.")
            ],"right"),
            "The derivative is $f'(x)=4x(x^2-k)$. Its signs from left to right across the three roots are negative, positive, negative, positive."),
          P("As $k$ increases, one stationary point reaches the endpoint "+xIs(near)+". Find the exact value of $k$ when this happens. On paper, state the number of interior stationary points when $k$ is less than, equal to and greater than this value.",2,
            ans.int(boundary),"The stationary point reaches "+xIs(near)+" when $\\sqrt{k}="+a+"$, so "+kIs(boundary)+". Below this value there are three interior stationary points; at or above it there are two. The stationary point on the other side of $x=0$ remains interior because $k<"+fmt.num(b*b)+"$."),
          P("Why does the greatest value of $f$ on the interval never occur at "+xIs(near)+"?",2,
            choice(rng,[
              O("reason","If $f("+far+")\\ge0$, then $f("+far+")>f("+near+")$. If $f("+far+")<0$, then $f(0)>f("+near+")$.","Compare endpoint values first, then compare with zero."),
              O("symmetry","The function is even, so its values at the two endpoints are always equal.","The endpoints have different absolute values, so an even function can have different values there."),
              O("derivative","The greatest value on a closed interval cannot occur at a point where the derivative is not zero.","The greatest value can occur at an endpoint, even if the derivative is not zero there.")
            ],"reason"),
            "Let $a="+a+"$ and $b="+b+"$, the absolute values of the two endpoints. Then $f("+far+")-f("+near+")=(b^2-a^2)(b^2+a^2-2k)$.",
            "If $f("+far+")\\ge0$, then $2k\\le b^2$, so this difference is positive. If $f("+far+")<0$, then $2k>b^2>a^2$, so $f("+near+")=a^2(a^2-2k)$ is negative and is less than $f(0)=0$."),
          P("Find the exact value of $k$ for which $f("+far+")=f(0)$.",2,
            ans.frac(switch2,2),"$f("+far+")=b^2(b^2-2k)$ with $b="+b+"$. Set this equal to $f(0)=0$ to obtain "+kIs(switch2,2)+". For smaller $k$, $f("+far+")>f(0)$. For larger $k$, $f("+far+")<f(0)$."),
          P("For this value of $k$, at which value or values of $x$ does $f$ have its greatest value on the interval?",1,
            choice(rng,[
              O("both","Both "+xIs(far)+" and $x=0$.","The value is zero at both points, and it is negative at all other points in the interval."),
              O("far","Only "+xIs(far)+".","$f(0)$ is also equal to zero."),
              O("center","Only $x=0$.","The value at "+xIs(far)+" is also equal to zero for this value of $k$.")
            ],"both"),
            "The value is zero at both points. For this value of $k$, $f(x)=x^2(x^2-b^2)$, so all other values of $x$ in the interval give negative values; the other root with absolute value $b$ is outside the interval."),
          P(two?
            "Find all values of $k$ for which there are exactly two interior stationary points and the greatest value of $f$ on the interval occurs only at "+xIs(far)+".":
            "Find all values of $k$ for which there are exactly three interior stationary points and the greatest value of $f$ on the interval occurs only at $x=0$.",3,
            choice(rng,rangeOpts,can?(two?"half":"open"):"none"),
            two?"Exactly two interior stationary points requires $k\\ge "+boundary+"$. A greatest value only at "+xIs(far)+" requires $k<"+fmt.frac(switch2,2)+"$.":
              "Exactly three interior stationary points requires $k<"+boundary+"$. A greatest value only at $x=0$ requires $k>"+fmt.frac(switch2,2)+"$.",
            can?"The intersection is "+set(two?"[":"(",lower2,upper2,")")+".":"These conditions do not overlap, so there is no such value of $k$.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
