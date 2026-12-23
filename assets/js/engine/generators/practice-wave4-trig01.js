/* Original Practice Wave 4: a combined reading from two principal inverse functions. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const C=(rng,options,key)=>ans.choice(rng,options.find(x=>x.value===key),options.filter(x=>x.value!==key),options.length);
  const aTimes=(a,t)=>a===1?t:a+t;
  const PI="\\pi",MID="\\dfrac{\\pi}{2}";
  const coord=(n,d)=>fmt.piFrac(n,d);
  const single=(n,d)=>"$\\theta="+coord(n,d)+"$ only";
  const pair=(a,b,c,d)=>"$\\theta="+coord(a,b)+"$ or $\\theta="+coord(c,d)+"$";
  const band=(l,u)=>"$"+l+"\\le\\theta\\le "+u+"$";
  register({
    type:"t3-cw4-principal-angle-recovery",home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],
    syllabus:["3.9"],skills:["AHL3.9.inverse-trig-values","AHL3.9.inverse-trig-graphs"],
    unknown:"test-angle-recovery-from-combined-principal-readings",representation:"words",format:"value",
    levels:[5],calculator:false,title:"Does a principal reading recover the angle?",
    build({rng}){
      const a=rng.int(1,5),mode=rng.pick(["right-flat","left-flat","positive-collision","negative-collision","increasing","decreasing"]);
      const setup={
        "right-flat":{n:a,d:1,targetN:a,targetD:1,correct:band(MID,PI),detail:"In the second half of the interval $S$ is constant and equal to this value. In the first half $S$ has this value only at the right end."},
        "left-flat":{n:-a,d:1,targetN:0,targetD:1,correct:band("0",MID),detail:"In the first half of the interval $S$ is always zero. In the second half $S$ decreases from zero."},
        "positive-collision":{n:a,d:3,targetN:a,targetD:2,correct:pair(3,8,3,4),detail:"Solve one linear equation for each half of the interval. Each solution is in the correct half."},
        "negative-collision":{n:-a,d:3,targetN:a,targetD:4,correct:pair(3,8,9,16),detail:"Although $\\lambda$ is negative, $S$ increases in the first half of the interval and decreases in the second half. Each half contains one solution."},
        "increasing":{n:2*a,d:1,targetN:7*a,targetD:4,correct:single(3,4),detail:"$S$ increases in both halves of the interval. It is less than this value in all of the first half, so the only solution is in the second half."},
        "decreasing":{n:-2*a,d:1,targetN:-a,targetD:4,correct:single(1,4),detail:"$S$ decreases in both halves of the interval. It is less than this value in all of the second half, so the only solution is in the first half."}
      }[mode];
      const {n,d,targetN,targetD,correct,detail}=setup;
      const reading=t=>aTimes(a,t);
      const target=targetN===0?"$0$":"$"+coord(targetN,targetD)+"$";
      const p1="$A=\\theta$ up to $"+MID+"$, then $A=\\pi-\\theta$; $B=\\theta$ throughout.";
      const wrongValues=[
        O("wrong-left",band("0",MID),"Check whether $S$ is constant in the first half of the interval."),
        O("wrong-right",band(MID,PI),"Check whether $S$ is constant in the second half of the interval."),
        O("wrong-pair",pair(1,4,3,4),"Substitute both values into the correct expressions for $S$."),
        O("wrong-mid",single(1,2),"Substitute this value into the expression for $S$."),
        O("wrong-zero",single(0,1),"Check the whole of the interval, not only its left end.")
      ].filter(o=>o.text!==correct);
      return {params:{a,mode,n,d,targetN,targetD},stem:"Let $A=\\arcsin(\\sin\\theta)$ and $B=\\arccos(\\cos\\theta)$, where $\\theta$ is an angle in radians. Let $S="+aTimes(a,"A")+"+\\lambda B$, where $\\lambda$ is a real constant.",
        parts:[
          P("For $0\\le\\theta\\le\\pi$, which expressions for $A$ and $B$ are correct?",3,
            C(rng,[O("ranges",p1,"Use the range of each inverse function."),
              O("identity","Both $A$ and $B$ equal $\\theta$ throughout.","The value of arcsine cannot be greater than $"+MID+"$."),
              O("swap","$A=\\theta$ throughout; $B=\\theta$ up to $"+MID+"$, then $B=\\pi-\\theta$.","The expression changes at $"+MID+"$ for arcsine, not for arccosine.")],"ranges"),
            "The range of arcsine is from $-"+MID+"$ to $"+MID+"$. For angles greater than $"+MID+"$, use $\\sin\\theta=\\sin(\\pi-\\theta)$. The range of arccosine is from $0$ to $\\pi$, so $B=\\theta$ for all these angles."),
          P("In this part, $\\lambda="+fmt.frac(n,d)+"$. Which option gives all the values of $\\theta$, with $0\\le\\theta\\le\\pi$, for which $S="+target.slice(1)+"?",2,
            C(rng,[O("exact",correct,"Solve an equation for each half of the interval and check that the solutions are in that half."),...rng.shuffle(wrongValues).slice(0,3)],"exact"),
            "For $0\\le\\theta\\le "+MID+"$, $S=("+a+"+\\lambda)\\theta$; for $"+MID+"\\le\\theta\\le\\pi$, $S="+reading("\\pi")+"+(\\lambda-"+a+")\\theta$.",
            detail+" The solution is "+correct+"."),
          P("For which values of $\\lambda$ do any two different values of $\\theta$, with $0\\le\\theta\\le\\pi$, always give different values of $S$?",4,
            C(rng,[O("strict","$|\\lambda|>"+a+"$","The two gradients must both be positive or both be negative."),
              O("weak","$|\\lambda|\\ge "+a+"$","If the two sides are equal, $S$ is constant on half of the interval."),
              O("inside","$|\\lambda|<"+a+"$","Then $S$ increases and then decreases, so some values of $S$ are repeated."),
              O("positive","$\\lambda>"+a+"$ only","$S$ can also decrease on the whole interval.")],"strict"),
            "The two gradients are $"+a+"+\\lambda$ and $\\lambda-"+a+"$. If they are both positive or both negative, $S$ always increases or always decreases. If they have opposite signs, some values of $S$ are given by two values of $\\theta$.",
            "At $\\lambda="+a+"$ or $\\lambda=-"+a+"$, $S$ is constant on half of the interval, so these two values are not included."),
          P("Now consider $0\\le\\theta<2\\pi$. Is there a value of $\\lambda$ for which any two different values of $\\theta$ always give different values of $S$?",3,
            C(rng,[O("never","No. If $\\lambda\\ne 0$, the value $\\dfrac{\\lambda\\pi}{2}$ is given by one angle between $0$ and $\\pi$ and by another between $\\pi$ and $2\\pi$.","Consider the values of $S$ at $0$, at $\\pi$ and close to $2\\pi$."),
              O("yes","Yes. The condition found in part (c) is enough.","Check the angles between $\\pi$ and $2\\pi$ as well."),
              O("endpoint","Yes. Only $\\theta=0$ and $\\theta=2\\pi$ can give the same value, and $2\\pi$ is not included.","A repeated value can be found inside both halves of the interval.")],"never"),
            "$S$ is continuous and has the values $0$, $\\lambda\\pi$ and $0$ at $\\theta=0$, $\\pi$ and $2\\pi$. If $\\lambda\\ne0$, the value $\\dfrac{\\lambda\\pi}{2}$ is reached inside each half of the interval. If $\\lambda=0$, angles $0$ and $\\pi$ both give $0$.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
