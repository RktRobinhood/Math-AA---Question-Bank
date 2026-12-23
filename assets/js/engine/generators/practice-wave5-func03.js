/* AI HL Wave 5: use exact cubic fits to diagnose a faulty reading. */
(function(root){
  "use strict";
  const {register,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const F=n=>ans.int(n).display;
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const skills=["AI-SL1.8.set-up-system","AI-SL1.8.solve-system","AI-SL2.6.find-parameters","AI-SL2.6.test-model"];
  register({type:"t2-cw5-cubic-reading-audit",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],
    syllabus:["2.6","1.8"],skills,unknown:"diagnose-an-inexact-reading-in-cubic-data",representation:"table",format:"value",
    levels:[5],calculator:true,title:"Which recorded level does not fit the cubic?",
    build({rng}){
      const mode=rng.pick(["clean","early-fault","late-fault"]),a=rng.int(1,4),b=rng.int(1,5),c=rng.int(1,6),
        faulty=mode==="clean"?0:mode==="early-fault"?3:rng.pick([4,5]), shift=rng.int(1,3)*6;
      const model=t=>a*t**3+b*t*t+c*t;
      const times=[1,2,3,4,5], recorded=times.map(t=>model(t)+(t===faulty?shift:0)), [u,v,w]=recorded;
      const q=mode==="early-fault"?shift/6:0;
      const provisional=t=>model(t)+q*t*(t-1)*(t-2);
      const failures=[4,5].filter(t=>provisional(t)!==recorded[t-1]);
      let final;
      if(mode==="early-fault"){
        final=P("Suppose that the level at $t=5$ had not been recorded. How many different models of the form $at^3+bt^2+ct$, where $a$ may be zero, agree with at least three of the other four recorded levels?",3,ans.int(4),
          "The first four levels do not all fit one model, because the model from the first three does not give the fourth.",
          "Any three of the four levels give exactly one model of this form. The four models are different: if two were the same, that model would fit all four levels. So there are "+F(4)+" models.");
      }else if(mode==="late-fault"){
        final=P("Find the correct level at the time of the incorrect recorded level.",3,ans.int(model(faulty)),
          "The cubic from part (b) agrees with all the other levels. At $t="+faulty+"$ it gives "+F(model(faulty))+".");
      }else{
        final=P("The model is also valid at $t=6$. Find the level at this time.",3,ans.int(model(6)),
          "The cubic from part (b) agrees with all five levels. Substituting $t=6$ gives "+F(model(6))+".");
      }
      return {params:{recorded,mode},table:{head:["Time (min)","Recorded level"],rows:times.map(t=>[F(t),F(recorded[t-1])])},
        stem:"The light level of an art installation, $t$ minutes after it starts, is modelled by $f(t)=at^3+bt^2+ct$, so the level is zero at the start. The table shows five recorded levels. At most one of them is incorrect, and the others agree exactly with the model.",
        parts:[
          P("Assume that the recorded level at $t=2$ is correct. Which equation does it give?",2,pick(rng,"row",[
            O("row","$8a+4b+2c="+v+"$"),O("unit","$2a+2b+2c="+v+"$"),
            O("time","$8a+4b+2c="+u+"$"),O("power","$6a+4b+2c="+v+"$")
          ]),"Substitute $t=2$ into all three terms. The right-hand side is the recorded level at that time."),
          P("A cubic of the same form is found using only the recorded levels at $t=1$, $t=2$ and $t=3$. Find its coefficient of $t^3$.",3,ans.int(a+q),
            "Use the three equations from $t=1$, $t=2$ and $t=3$. Their right-hand sides are "+F(u)+", "+F(v)+" and "+F(w)+". Solving gives the coefficient "+F(a+q)+"."),
          P("How many of the recorded levels at $t=4$ and $t=5$ do not agree with this cubic?",2,ans.int(failures.length),
            "The cubic from part (b) gives "+F(provisional(4))+" at $t=4$ and "+F(provisional(5))+" at $t=5$. Compare these with the recorded levels."),
          P("Which recorded level, if any, must be incorrect?",3,pick(rng,faulty===0?"none":String(faulty),[
            O("none","None of them"),O("1","The level at $t=1$"),O("2","The level at $t=2$"),O("3","The level at $t=3$"),O("4","The level at $t=4$"),O("5","The level at $t=5$")
          ]),mode==="early-fault"?
            "Try the cubic given by $t=1$, $t=2$ and $t=4$. It also agrees with the level at $t=5$, so only the level at $t=3$ does not fit.":
            "The cubic from part (b) agrees with "+(faulty===0?"both later levels, so none of the levels must be incorrect.":"one later level but not the other, so that other level is the incorrect one."),
            "This is the only possibility: two cubics that each agree with at least four of the five levels must agree with each other at three or more of the times. Dividing each level by $t$ gives points on a quadratic, and three points determine it."),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
