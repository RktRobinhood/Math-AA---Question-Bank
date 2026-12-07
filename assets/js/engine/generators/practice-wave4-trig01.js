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
        "right-flat":{n:a,d:1,targetN:a,targetD:1,correct:band(MID,PI),detail:"The second branch is constant at the requested value. The first branch reaches it only at the join."},
        "left-flat":{n:-a,d:1,targetN:0,targetD:1,correct:band("0",MID),detail:"The first branch is zero throughout. The second branch decreases from zero and never returns."},
        "positive-collision":{n:a,d:3,targetN:a,targetD:2,correct:pair(3,8,3,4),detail:"Solve each linear equation on its own branch. Both candidates lie in their assigned half of the interval."},
        "negative-collision":{n:-a,d:3,targetN:a,targetD:4,correct:pair(3,8,9,16),detail:"Even though the weight is negative, one branch increases and the other decreases. Both roots belong to their assigned branches."},
        "increasing":{n:2*a,d:1,targetN:7*a,targetD:4,correct:single(3,4),detail:"Both branches increase. The first branch ends below this value; only the second branch contains its solution."},
        "decreasing":{n:-2*a,d:1,targetN:-a,targetD:4,correct:single(1,4),detail:"Both branches decrease. The second branch begins below this value; only the first branch contains its solution."}
      }[mode];
      const {n,d,targetN,targetD,correct,detail}=setup;
      const reading=t=>aTimes(a,t);
      const target=targetN===0?"$0$":"$"+coord(targetN,targetD)+"$";
      const p1="$A=\\theta$ up to $"+MID+"$, then $A=\\pi-\\theta$; $B=\\theta$ throughout.";
      const wrongValues=[
        O("wrong-left",band("0",MID),"Check whether the first branch is actually constant."),
        O("wrong-right",band(MID,PI),"Check whether the second branch is actually constant."),
        O("wrong-pair",pair(1,4,3,4),"Substitute both values into the correct branches."),
        O("wrong-mid",single(1,2),"Test the join of the two branches."),
        O("wrong-zero",single(0,1),"Do not ignore the second branch or the rest of the first one.")
      ].filter(o=>o.text!==correct);
      return {params:{a,mode,n,d,targetN,targetD},stem:"An angle sensor stores only $S="+aTimes(a,"A")+"+\\lambda B$, where $A=\\arcsin(\\sin\\theta)$ and $B=\\arccos(\\cos\\theta)$ are principal values in radians. A reading recovers the angle uniquely when two different angles in the given interval cannot give the same reading.",
        parts:[
          P("On $0\\le\\theta\\le\\pi$, which expressions describe the two principal readings?",3,
            C(rng,[O("ranges",p1,"Use the principal range of each inverse."),
              O("identity","Both $A$ and $B$ equal $\\theta$ throughout.","The principal arcsine cannot exceed $"+MID+"$."),
              O("swap","$A=\\theta$ throughout; $B=\\theta$ up to $"+MID+"$, then $B=\\pi-\\theta$.","The reflection belongs to the arcsine, not arccosine.")],"ranges"),
            "The range of arcsine is from $-"+MID+"$ through $"+MID+"$. For angles above $"+MID+"$, use $\\sin\\theta=\\sin(\\pi-\\theta)$. The whole half-turn is in the principal range of arccosine."),
          P("Take $\\lambda="+fmt.frac(n,d)+"$. Find all angles on this half-turn that give $S=$ "+target+".",2,
            C(rng,[O("exact",correct,"Check both linear branches and their allowed angles."),...rng.shuffle(wrongValues).slice(0,3)],"exact"),
            "The first formula for $S$ is $("+a+"+\\lambda)\\theta$; the second is $"+reading("\\pi")+"+(\\lambda-"+a+")\\theta$.",
            detail+" The solution is "+correct+"."),
          P("Which set of weights gives unique recovery for every angle on the half-turn?",4,
            C(rng,[O("strict","$|\\lambda|>"+a+"$","Both slopes have the same strict sign."),
              O("weak","$|\\lambda|\\ge "+a+"$","Equality makes one branch constant."),
              O("inside","$|\\lambda|<"+a+"$","The opposite signs give a peak with repeated readings."),
              O("positive","$\\lambda>"+a+"$ only","Two strictly decreasing branches work too.")],"strict"),
            "The two slopes are $"+a+"+\\lambda$ and $\\lambda-"+a+"$. Same strict sign gives a strictly monotone graph. Opposite signs give two preimages near the interior peak.",
            "At $\\lambda="+a+"$ or $\\lambda=-"+a+"$, one branch is flat, so both endpoints of the allowed-weight test are excluded."),
          P("On the full turn $0\\le\\theta<2\\pi$, can any fixed weight give unique recovery for every angle?",3,
            C(rng,[O("never","No. When $\\lambda\\ne 0$, a reading halfway between $0$ and $\\lambda\\pi$ occurs inside both halves of the turn.","Continuity gives a repeated reading without using the excluded endpoint."),
              O("yes","Yes. The same strict slope condition as for the half-turn is sufficient.","Check the second half-turn, not just the first."),
              O("endpoint","Yes. Only the two endpoints can share a reading, and $2\\pi$ is excluded.","A repeated value can be found strictly inside both halves.")],"never"),
            "The continuous extension gives readings $0$, $\\lambda\\pi$, $0$ at $0$, $\\pi$, $2\\pi$. If $\\lambda\\ne0$, its halfway value occurs inside each half. If $\\lambda=0$, angles $0$ and $\\pi$ both give $0$.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
