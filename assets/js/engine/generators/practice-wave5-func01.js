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
    levels:[5],calculator:true,title:"Find the possible periods of a repeating light",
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
        final=P("Find the first time after $t="+cutoff+"$, in seconds, at which both models predict maximum brightness.",3,ans.int(2*common),
          "List the multiples of "+I(long)+" and "+I(short)+". The common multiples occur every "+I(common)+" seconds. The first one strictly after "+I(cutoff)+" is "+I(2*common)+".");
      }else if(mode==="reject"){
        const os=[O("neither","Neither model agrees with this measurement."),O("both","Both models agree with this measurement."),O("short","Only the model with the shorter period agrees with it."),O("long","Only the model with the longer period agrees with it.")];
        final=P("When $t="+checkAt+"$, the brightness is measured as "+I(measured)+" units, correct to the nearest whole unit. What does this show about the two models?",3,ans.choice(rng,os[0],os.slice(1),4),
          comparison,"Neither prediction is equal to the measured value.");
      }else{
        final=P("When $t="+checkAt+"$, the brightness is measured as "+I(measured)+" units, correct to the nearest whole unit. Find the value of $T$ that agrees with this measurement.",3,ans.int(periods[selected]),
          comparison,"Only the model with period "+I(periods[selected])+" seconds gives the measured value.");
      }
      return {params:{W,lo,hi,low,high,mode,minimumAt,checkAt,measured,cutoff},
        stem:"The brightness of a light in an exhibition changes periodically between a minimum of "+I(low)+" units and a maximum of "+I(high)+" units. It is modelled by $L(t)=C+A\\cos\\left(360^\\circ\\dfrac{t}{T}\\right)$, where $t$ is the time in seconds, $T$ is the period in seconds and $A>0$. The brightness is at its maximum when $t=0$ and when $t="+W+"$. Between these times the light completes a whole number of cycles, from "+I(lo)+" to "+I(hi)+" inclusive. The brightness is at its minimum when $t="+minimumAt+"$.",
        parts:[
          P("Find the amplitude $A$.",2,ans.int(A),"The amplitude is half the difference between the maximum and minimum. Their average gives the centre value $C="+C+"$."),
          P("There are two possible values of $T$. Find the smaller value.",3,ans.int(short),
            "If there are $n$ complete cycles, then $T=\\dfrac{"+W+"}{n}$. Test the whole numbers from "+I(lo)+" to "+I(hi)+" in the model at "+I(minimumAt)+" seconds. Only "+I(n1)+" and "+I(n2)+" cycles give the minimum brightness.",
            "Their periods are "+I(long)+" and "+I(short)+" seconds, so the smaller is "+I(short)+"."),
          P("Find the smallest possible number of times that the brightness is at its maximum for $0<t<"+W+"$.",2,ans.int(n1-1),"With $n$ cycles there are $n-1$ maximum points for $0<t<"+W+"$. The smaller number of cycles is "+I(n1)+"."),
          P("The two possible values of $T$ give two models. Find the first time after $t=0$, in seconds, at which both models predict maximum brightness.",3,ans.int(common),"List the positive multiples of "+I(long)+" and "+I(short)+". The first time on both lists is "+I(common)+" seconds."),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
