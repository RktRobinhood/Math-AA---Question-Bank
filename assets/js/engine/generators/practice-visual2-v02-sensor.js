/* V2-02: different sample intervals reveal a single exponent-copy fault. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t1-v2-sensor-log", skills=["SL1.1.convert","SL1.1.context","SL1.7.solve-with-logs","SL2.9.find-parameters"];
  const format=(x)=>{const n=Math.floor(Math.log10(x)+1e-10),a=Number((x/10**n).toPrecision(10));return [a,n];};
  const notation=x=>{const [a,n]=format(x);return M(fmt.num(a)+"\\times10^{"+n+"}");};
  const scientific=x=>ans.sf(x,3,{display:notation(Number(x.toPrecision(3)))});
  const modeText={up:"Increase the recorded exponent by one.",down:"Decrease the recorded exponent by one.",format:"Change the written mantissa and exponent but keep the same value."};
  const choices=(r,right)=>ans.choice(r,{value:right,text:modeText[right]},Object.keys(modeText).filter(k=>k!==right).map(k=>({value:k,text:modeText[k]})));
  register({type,home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["1.1","1.7","2.9"],skills,representation:"table",format:"value",unknown:"isolate-the-wrong-exponent",title:"Sensor log: find the copied exponent",levels:[5],calculator:true,
    build({rng:r}){
      const offset=r.int(0,3), times=r.pick([[0,1,3,6],[0,2,3,5],[0,1,4,7]]).map(x=>x+offset), start=r.pick([4,6,8])*10**(-r.int(5,8)), base=r.pick([2,3,4]);
      const bad=r.int(0,3),sign=r.pick([-1,1]),clean=times.map(t=>start*base**(t-offset)), shown=clean.map((x,i)=>i===bad?x*10**sign:x), keep=times.map((_,i)=>i).filter(i=>i!==bad);
      const [i,j,k]=keep, [mant,exp]=format(clean[bad]), m=sign<0?"up":"down";
      const table={head:["Time (min)","Recorded reading"],rows:times.map((t,i)=>[F(t),notation(shown[i])])};
      const mode=bad===0||bad===3?"endpoint":"interior", rate=clean[j]/clean[i], goodt=times[j]-times[i];
      const threshold=clean[j]*1.4, cross=times[j]+Math.log(1.4)/Math.log(base);
      const rateText=M("\\left(\\dfrac{R_2}{R_1}\\right)^{\\frac{1}{t_2-t_1}}");
      const stem="An exhibit sensor multiplies its reading by the same positive factor every minute. Exactly one recorded reading has a power of ten copied one too high or one too low. The times and the other readings are correct. Worked example, from a different sensor: readings of "+notation(3e-4)+" and "+notation(1.2e-3)+" two minutes apart mean a factor of four over two minutes, so the factor per minute is two. The table shows the readings for this sensor.";
      return {table,params:{offset,times,start,base,bad,sign,clean,shown,mode,threshold,cross,mant,exp,keep},stem,parts:[
        P("Find the time at which the exponent was copied incorrectly.",4,ans.int(times[bad]),
          "For two accurate readings, the factor per minute is "+rateText+". Compare this factor for successive intervals in each possible set of three.",
          "The readings at times "+[i,j,k].map(q=>F(times[q])).join(", ")+" are the only three giving the same per-minute factor. Any other set has two correct readings fixing the model and one reading that does not match."),
        P("Find the correct sensor reading at this time. Give your answer in scientific notation to three significant figures.",3,scientific(clean[bad]),
          "Between times "+F(times[i])+" and "+F(times[j])+" the ratio is "+F(rate)+" over "+F(goodt)+" minutes. The per-minute multiplier is "+F(base)+".",
          "Use that multiplier, or divide by it for an earlier reading, to reach the faulty time. The corrected value is "+notation(clean[bad])+"."),
        P("Which change corrects the recorded reading?",1,choices(r,m),"Keep the normalised leading number. "+modeText[m]),
        P("Estimate when the corrected model first reaches "+notation(threshold)+". Give three significant figures.",3,ans.sf(cross,3),
          "The threshold is "+F(1.4)+" times the accurate reading at time "+F(times[j])+". The extra time is "+M("\\dfrac{\\ln(1.4)}{\\ln("+base+")}")+". Add this to that starting time.")
      ]};}
  });
  // Strict 1.1 mode. This is additive stock accounting, not an exponential model.
  register({type,home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["1.1"],
    skills:["SL1.1.add-subtract","SL1.1.multiply-divide","SL1.1.context"],representation:"table",format:"value",
    unknown:"choose-a-calibration-budget",title:"Sensor log: compare two liquid budgets",levels:[5],calculator:false,
    situationKey:"two-sensor-liquid-budgets",
    build({rng:r}){
      const e=-r.int(5,7),u=10**e,v=r.int(3,9),p=r.int(12,21),q=r.int(4,9),d=p-q,t=r.int(5,11);
      const delta=r.int(1,d-2),skip=d*(t-1)+delta,spare=r.int(1,Math.min(d-delta-1,q-1)),stock=v+skip+q*t+spare,at=t-1;
      const data=r.shuffle([[v,p],[v+skip,q]]),letters="AB";
      const cap=row=>Math.floor((stock-row[0])/row[1]),used=(row,n)=>row[0]+row[1]*n,show=n=>notation(n*u);
      const exact=n=>ans.dec(Number((n*u).toPrecision(8)),{display:show(n)});
      const diff=Math.abs(used(data[0],at)-used(data[1],at));
      const table={head:["Amount","Liquid (L)"],rows:data.flatMap(([start,per],i)=>[[letters[i]+": start-up",show(start)],[letters[i]+": per test",show(per)]])};
      const makeCap=(row,i)=>P("What is the greatest number of complete tests sensor "+letters[i]+" can run?",2,ans.int(cap(row)),
        "Subtract the start-up amount from the available liquid, then divide by the amount for one complete test.",
        "Check that "+F(cap(row))+" tests fit and one additional test would exceed the available liquid.");
      return {table,params:{e,data,stock,at},stem:"Two sensors use a small amount of liquid to start and then another amount for each test. Each sensor has its own "+show(stock)+" L of liquid, with no refills. Each starts once. The amounts each sensor uses are shown in the table.",
        parts:[
          P("If each sensor runs "+F(at)+" tests, find the positive difference between the amounts they use. Give your answer in standard form.",3,exact(diff),
            "For each sensor, add its start-up amount to the liquid used for "+F(at)+" tests. Rewrite the two totals with the same power of ten before subtracting."),
          ...data.map(makeCap),
          P("After the sensor that can run more tests runs its maximum number, how much liquid is left in that sensor? Give your answer in standard form.",2,exact(spare),
            "Use the sensor with the larger number of complete tests. Subtract the total start-up and test costs from the original amount, then write the positive difference in standard form.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
