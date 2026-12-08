/* AI SL Wave 5: use two fitted models to make a decision before choosing between them. */
(function(root){
  "use strict";
  const {register,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const F=n=>ans.int(n).display;
  const skills=["AI-SL2.5.quadratic-model","AI-SL2.5.exponential-model","AI-SL2.6.find-parameters","AI-SL2.6.test-model"];
  register({type:"t2-cw5-model-agreement",home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],
    syllabus:["2.5","2.6"],skills,unknown:"plan-before-choosing-a-model",representation:"words",format:"value",
    levels:[5],calculator:true,title:"Make a decision before choosing a model",
    build({rng}){
      const [p,d]=rng.pick([[3,2],[4,3],[5,3],[5,4]]);
      const A=2*d**5*rng.int(1,4), gain=p-d;
      const E=t=>A/d**t*p**t;
      const a=A/d**2*gain**2/2,b=A/d*gain-a;
      const Q=t=>a*t*t+b*t+A;
      const day=rng.pick([3,4]), lo=Q(day), hi=E(day), trigger=rng.int(lo+1,hi);
      const mode=rng.pick(["first-guarantee","new-count","count-disagreements"]), winner=rng.int(0,1);
      const dayText=F(day);
      let final;
      if(mode==="first-guarantee"){
        final=P("What is the greatest whole-number limit such that both models first recommend opening on day "+dayText+"?",3,ans.int(lo),
          "To guarantee opening, use the lower of the two predictions on each day. The lower prediction is "+F(lo)+" on day "+dayText+", and it was strictly smaller before then.");
      }else if(mode==="new-count"){
        final=P("The actual total at the end of day "+dayText+" is "+F(winner?hi:lo)+". Keep only the model that predicts this total exactly. For the original limit of "+F(trigger)+", what is now the first day that the retained model recommends opening?",3,ans.int(winner?day:day+1),
          "Only the "+(winner?"exponential":"quadratic")+" model matches the new total. It first reaches the original limit on day "+F(winner?day:day+1)+".");
      }else{
        final=P("How many positive whole-number limits make the models disagree about opening the room at the end of day "+dayText+"?",3,ans.int(hi-lo),
          "The limits run from "+F(lo+1)+" through "+F(hi)+", including both of these integers. There are "+F(hi-lo)+" such limits.");
      }
      return {params:{day,data:[E(0),E(1),E(2)],trigger,mode,winner},
        stem:"An event team counts reservations at the end of each day. The totals on days "+F(0)+", "+F(1)+" and "+F(2)+" are "+F(E(0))+", "+F(E(1))+" and "+F(E(2))+" respectively. For days "+F(0)+" to "+F(5)+", compare an exponential model $M(t)=Ar^t$ and a quadratic model $Q(t)=at^2+bt+c$, each fitted to these three totals. The team checks only at the end of each day. A model recommends opening a second room if its predicted total is at least the stated limit.",
        parts:[
          P("Use the exponential model to predict the total at the end of day "+dayText+".",2,ans.int(hi),
            "Take $A="+A+"$ from day zero. The ratio of the first two measured totals is $r=\\dfrac{"+p+"}{"+d+"}$. Evaluate the exponential at the specified day to get "+F(hi)+"."),
          P("Use the quadratic model to predict the total at the end of that day.",3,ans.int(lo),
            "From day zero, $c="+A+"$. The next two days give simultaneous equations whose solution is $a="+a+"$ and $b="+b+"$. Substitute the day to get "+F(lo)+"."),
          P("For a limit of "+F(trigger)+" reservations, find the first day on which at least one model recommends opening the room.",2,ans.int(day),
            "Check both predictions at integer days in order. The higher prediction first reaches the limit on day "+dayText+"."),
          P("For that same limit, find the first day on which both models recommend opening the room.",3,ans.int(day+1),
            "At the end of day "+dayText+" the two predictions are "+F(lo)+" and "+F(hi)+". At the end of the next day they are "+F(Q(day+1))+" and "+F(E(day+1))+", so both meet the limit for the first time on day "+F(day+1)+"."),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
