/* AI SL Wave 5: infer competing periodic models from a sparse record. */
(function(root){
  "use strict";
  const {register,ans}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const I=n=>ans.int(n).display;
  const skills=["SL2.4.max-min","SL2.4.intersection","AI-SL2.5.sinusoidal-model"];
  const fixtures=[[60,2,6,2,3],[60,2,6,4,3],[120,2,12,8,3],[60,3,10,4,3],[72,2,9,6,8]];
  register({type:"t2-cw5-period-audit",home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],
    syllabus:["2.4","2.5"],skills,unknown:"audit-a-sparse-brightness-record",representation:"words",format:"value",
    levels:[5],calculator:true,title:"What do two recorded peaks tell you?",
    build({rng}){
      const [base,lo,hi,d,e]=rng.pick(fixtures), W=base*rng.int(1,4), low=rng.int(8,17),
        A=rng.pick([10,14,18,22]), C=low+A, high=C+A, minimumAt=W/d, checkAt=W/e;
      const ns=[];
      for(let n=lo;n<=hi;n++)if((2*n)%d===0&&(2*n/d)%2===1)ns.push(n);
      const [n1,n2]=ns, periods=ns.map(n=>W/n), [long,short]=periods;
      const readings=periods.map(p=>Math.round(C+A*Math.cos(2*Math.PI*checkAt/p)));
      const common=Array.from({length:n1},(_,i)=>(i+1)*long).find(t=>t%short===0);
      const mode=rng.pick(["identify","reject","after-cutoff"]), selected=rng.int(0,1);
      const measured=mode==="reject"?Math.floor((readings[0]+readings[1])/2):readings[selected];
      const cutoff=common+rng.int(0,common-1);
      const comparison="At "+I(checkAt)+" seconds the models predict "+I(readings[0])+" and "+I(readings[1])+" units when rounded, starting with the longer period.";
      let final;
      if(mode==="after-cutoff"){
        final=P("Assume the light keeps repeating in the same way. A camera starts recording at "+I(cutoff)+" seconds. Find the first time strictly after that when both models predict maximum brightness.",3,ans.int(2*common),
          "List the multiples of "+I(long)+" and "+I(short)+". Their shared times repeat every "+I(common)+" seconds. The first one strictly after "+I(cutoff)+" is "+I(2*common)+".");
      }else if(mode==="reject"){
        const os=[O("neither","Neither model matches this reading."),O("both","Both models match this reading."),O("short","Only the shorter period matches."),O("long","Only the longer period matches.")];
        final=P("The record also gives "+I(measured)+" units at "+I(checkAt)+" seconds, rounded to the nearest whole unit. What does this tell you about the two models?",3,ans.choice(rng,os[0],os.slice(1),4),
          comparison,"Neither rounded prediction matches the reported value.");
      }else{
        final=P("The record also gives "+I(measured)+" units at "+I(checkAt)+" seconds, rounded to the nearest whole unit. Find the period that matches this reading.",3,ans.int(periods[selected]),
          comparison,"Only the model with period "+I(periods[selected])+" seconds has that rounded brightness.");
      }
      return {params:{W,lo,hi,low,high,mode,minimumAt,checkAt,measured,cutoff},
        stem:"An exhibit light gets brighter and dimmer in a repeating pattern. Its minimum and maximum brightness are "+I(low)+" and "+I(high)+" units. It is at maximum brightness at "+I(0)+" and "+I(W)+" seconds. These two observations may not be consecutive peaks. Between these times it completes at least "+I(lo)+" whole cycles and at most "+I(hi)+". It is at minimum brightness at "+I(minimumAt)+" seconds. For time $t$ in seconds, use $L(t)=C+A\\cos\\left(360^\\circ\\dfrac{t}{T}\\right)$, with period $T$ in seconds. Use degree mode.",
        parts:[
          P("Find the amplitude $A$.",2,ans.int(A),"The amplitude is half the difference between the maximum and minimum. Their average gives the centre value $C="+C+"$."),
          P("Find the smaller period consistent with the observations given so far.",3,ans.int(short),
            "If there are $n$ complete cycles, then $T=\\dfrac{"+W+"}{n}$. Test the whole numbers from "+I(lo)+" to "+I(hi)+" in the model at "+I(minimumAt)+" seconds. Only "+I(n1)+" and "+I(n2)+" cycles give the minimum brightness.",
            "Their periods are "+I(long)+" and "+I(short)+" seconds, so the smaller is "+I(short)+"."),
          P("What is the smallest possible number of times the light reached maximum brightness strictly between "+I(0)+" and "+I(W)+" seconds?",2,ans.int(n1-1),"With $n$ cycles there are $n-1$ peaks between the recorded ones. The smaller number of cycles is "+I(n1)+"."),
          P("Find the first time after zero when both possible models predict maximum brightness.",3,ans.int(common),"List the positive multiples of "+I(long)+" and "+I(short)+". The first time on both lists is "+I(common)+" seconds."),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
