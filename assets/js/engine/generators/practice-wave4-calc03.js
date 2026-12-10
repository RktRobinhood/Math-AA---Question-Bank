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
    levels:[5],calculator:true,title:"When a stationary point leaves before or after the maximum switches",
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
        O("half",set("[",lower2,upper2,")"),"A short-side endpoint stationary point is not interior; a tie at the maximum is not unique."),
        O("open",set("(",lower2,upper2,")"),"Check the stationary point lying exactly at the shorter endpoint."),
        O("closed",set("[",lower2,upper2,"]"),"At one threshold the maximum is tied."),
        O("none",none,"Check whether the two required inequalities can both hold.")
      ]:[
        O("open",set("(",lower2,upper2,")"),"Neither equality meets both requirements."),
        O("half",set("[",lower2,upper2,")"),"A maximum tie cannot count as a unique maximum."),
        O("upper",set("(",lower2,upper2,"]"),"A stationary point at the shorter endpoint does not count as interior."),
        O("none",none,"Check whether the two required inequalities can both hold.")
      ];
      return {params:{order,mirrored,style,a,b,boundary,switch2,low,high,far,near,left,right,lower2,upper2,can},
        stem:"Let $f(x)=x^4-2kx^2$ on the closed interval $"+left+"\\le x\\le "+right+"$, where $"+low+"\\le k\\le "+high+"$. An interior stationary point must lie strictly between the endpoints.",
        parts:[
          P("On the unrestricted graph of $f$, identify and classify all the stationary points by their $x$-coordinates.",2,
            choice(rng,[
              O("right","Local maximum"+loc+"; local minima at $x=\\pm\\sqrt{k}$.","The sign of the first derivative changes downwards at zero and upwards at the two outer roots."),
              O("reverse","Local minimum"+loc+"; local maxima at $x=\\pm\\sqrt{k}$.","Compare the sign of the first derivative just to either side of zero."),
              O("outer","Local maximum"+loc+"; local minima at $x=\\pm k$.","Solve $x^2=k$ carefully.")
            ],"right"),
            "The derivative is $f'(x)=4x(x^2-k)$. Its signs from left to right across the three roots are negative, positive, negative, positive."),
          P("As $k$ increases, one stationary point reaches "+xIs(near)+". Find that exact value of $k$. On paper, state the number of interior stationary points below, at and above it.",2,
            ans.int(boundary),"The stationary point on the shorter side reaches the endpoint when $\\sqrt{k}="+a+"$, so "+kIs(boundary)+". Below this value there are three interior stationary points; at or above it there are two. The stationary point on the longer side remains interior because $k<"+fmt.num(b*b)+"$."),
          P("Why can "+xIs(near)+" never achieve the greatest value on the interval?",2,
            choice(rng,[
              O("reason","If the far endpoint is nonnegative it beats the near endpoint. Otherwise the value at zero beats the near endpoint.","Compare endpoint values first, then compare with zero."),
              O("symmetry","The near and far endpoints always have the same height because the curve is even.","The endpoints have unequal absolute values, so evenness alone does not equate their heights."),
              O("derivative","A closed-interval maximum cannot occur at a point with nonzero derivative.","On a closed interval an endpoint may be the greatest point even with nonzero derivative.")
            ],"reason"),
            "Put $a="+a+"$ and $b="+b+"$, the absolute values of the near and far endpoints. The difference far minus near is $(b^2-a^2)(b^2+a^2-2k)$.",
            "If the far value is nonnegative, then $2k\\le b^2$, making this difference positive. If the far value is negative, then $2k>b^2>a^2$, so the near value $a^2(a^2-2k)$ is negative and $f(0)=0$ beats it."),
          P("Find the exact value of $k$ at which the far endpoint, "+xIs(far)+", and the central stationary point have equal values.",2,
            ans.frac(switch2,2),"The far-end value is $b^2(b^2-2k)$ with $b="+b+"$. Equate it to $f(0)=0$ to obtain "+kIs(switch2,2)+". For smaller $k$ the far endpoint wins; for larger $k$ the central point wins."),
          P("At that greatest-value switch, which points achieve the greatest value?",1,
            choice(rng,[
              O("both","Both "+xIs(far)+" and $x=0$.","They tie at zero, and no other point achieves that value on the domain."),
              O("far","Only "+xIs(far)+".","The centre also has value zero."),
              O("center","Only $x=0$.","The far endpoint also reaches zero at the switch.")
            ],"both"),
            "Both points have value zero. Since $f(x)=x^2(x^2-b^2)$ at the switch, all other permitted $x$ give negative values; the other root with absolute value $b$ is outside the domain."),
          P(two?
            "Find all values of $k$ for which there are exactly two interior stationary points and "+xIs(far)+" is the unique greatest point.":
            "Find all values of $k$ for which there are exactly three interior stationary points and $x=0$ is the unique greatest point.",3,
            choice(rng,rangeOpts,can?(two?"half":"open"):"none"),
            two?"Exactly two interior stationary points requires $k\\ge "+boundary+"$. A unique greatest value at the far endpoint requires $k<"+fmt.frac(switch2,2)+"$.":
              "Exactly three interior stationary points requires $k<"+boundary+"$. A unique greatest value at the central point requires $k>"+fmt.frac(switch2,2)+"$.",
            can?"The intersection is "+set(two?"[":"(",lower2,upper2,")")+".":"These conditions do not overlap, so there is no such value of $k$.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
