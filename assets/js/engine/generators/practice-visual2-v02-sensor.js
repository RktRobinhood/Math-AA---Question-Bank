/* V2-02: different sample intervals reveal a single exponent-copy fault. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t1-v2-sensor-log", skills=["SL1.1.convert","SL1.1.context","SL1.7.solve-with-logs","SL2.9.find-parameters"];
  const format=(x)=>{const n=Math.floor(Math.log10(x)+1e-10),a=Number((x/10**n).toPrecision(10));return [a,n];};
  const notation=x=>{const [a,n]=format(x);return M(fmt.num(a)+"\\times10^{"+n+"}");};
  const scientific=x=>ans.sf(x,3,{display:notation(Number(x.toPrecision(3)))});
  const modeText={up:"Increase the power of ten by one.",down:"Decrease the power of ten by one.",format:"Write the same number in a different form."};
  const choices=(r,right)=>ans.choice(r,{value:right,text:modeText[right]},Object.keys(modeText).filter(k=>k!==right).map(k=>({value:k,text:modeText[k]})));
  register({type,home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["1.1","1.7","2.9"],skills,representation:"table",format:"value",unknown:"isolate-the-wrong-exponent",title:"Sensor log: find the copied exponent",levels:[5],calculator:true,
    build({rng:r}){
      const offset=r.int(0,3), times=r.pick([[0,1,3,6],[0,2,3,5],[0,1,4,7]]).map(x=>x+offset), start=r.pick([4,6,8])*10**(-r.int(5,8)), base=r.pick([2,3,4]);
      const bad=r.int(0,3),sign=r.pick([-1,1]),clean=times.map(t=>start*base**(t-offset)), shown=clean.map((x,i)=>i===bad?x*10**sign:x), keep=times.map((_,i)=>i).filter(i=>i!==bad);
      const [i,j,k]=keep, [mant,exp]=format(clean[bad]), m=sign<0?"up":"down";
      const table={head:["Time (min)","Reading"],rows:times.map((t,i)=>[F(t),notation(shown[i])])};
      const mode=bad===0||bad===3?"endpoint":"interior", rate=clean[j]/clean[i], goodt=times[j]-times[i];
      const threshold=clean[j]*1.4, cross=times[j]+Math.log(1.4)/Math.log(base);
      const rateText=M("\\left(\\dfrac{R_2}{R_1}\\right)^{\\frac{1}{t_2-t_1}}");
      const stem="The reading on a sensor is multiplied by the same positive number every minute. The table shows four readings, which were copied by hand. In exactly one of them, the power of ten is wrong: the exponent is one too high or one too low. The times and the other three readings are correct.";
      return {table,params:{offset,times,start,base,bad,sign,clean,shown,mode,threshold,cross,mant,exp,keep},stem,parts:[
        P("Find the time of the incorrect reading.",4,ans.int(times[bad]),
          "For two correct readings, the multiplier per minute is "+rateText+". Compare this multiplier for the intervals in each possible set of three readings.",
          "The readings at times "+[i,j,k].map(q=>F(times[q])).join(", ")+" are the only three that give the same multiplier per minute. Any other set of three includes the incorrect reading."),
        P("Find the correct reading at this time. Give your answer in the form "+M("a\\times10^{k}")+", where "+M("1\\le a<10")+" and "+M("k")+" is an integer, correct to three significant figures.",3,scientific(clean[bad]),
          "Between times "+F(times[i])+" and "+F(times[j])+" the ratio is "+F(rate)+" over "+F(goodt)+" minutes. The multiplier per minute is "+F(base)+".",
          "Use that multiplier, or divide by it for an earlier reading, to reach the time of the incorrect reading. The correct value is "+notation(clean[bad])+"."),
        P("Which change corrects the incorrect reading?",1,choices(r,m),"Keep the number that multiplies the power of ten. "+modeText[m]),
        P("Find the time, in minutes, at which the reading is "+notation(threshold)+". Give your answer to three significant figures.",3,ans.sf(cross,3),
          "This reading is "+F(1.4)+" times the correct reading at time "+F(times[j])+". The extra time is "+M("\\dfrac{\\ln(1.4)}{\\ln("+base+")}")+". Add this to that starting time.")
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
      const makeCap=(row,i)=>P("Find the greatest number of complete tests that sensor "+letters[i]+" can run.",2,ans.int(cap(row)),
        "Subtract the start-up amount from the available liquid, then divide by the amount for one complete test.",
        "Check that "+F(cap(row))+" tests fit and one additional test would exceed the available liquid.");
      return {table,params:{e,data,stock,at},stem:"Two sensors, A and B, use liquid to run tests. Each sensor uses one amount of liquid when it starts and a fixed amount for each test. The amounts are shown in the table. Each sensor has "+show(stock)+" L of liquid, which is not refilled, and is started only once.",
        parts:[
          P("Each sensor runs "+F(at)+" tests. Find the positive difference between the total amounts of liquid used by the two sensors, in litres. Give your answer in standard form.",3,exact(diff),
            "For each sensor, add its start-up amount to the liquid used for "+F(at)+" tests. Rewrite the two totals with the same power of ten before subtracting."),
          ...data.map(makeCap),
          P("The sensor that can run more tests runs its greatest number of complete tests. Find the amount of liquid left in this sensor, in litres. Give your answer in standard form.",2,exact(spare),
            "Use the sensor with the larger number of complete tests. Subtract the liquid used for starting and for the tests from the original amount, then write the answer in standard form.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
