/* Fictional replay time trials; mechanic inspiration: https://www.nintendo.com/jp/ichikara/aabpa/index_en.html */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  // Standard normal CDF; normal symmetry and a five-term approximation.
  function cdf(z){
    const t=1/(1+.2316419*Math.abs(z));
    const q=Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));
    return z<0?q:1-q;
  }
  const modes=[
    ["find-one-track-chance",2,["4.9"],["SL4.9.normal-probability"]],
    ["set-one-track-cutoff",3,["4.9"],["SL4.9.inverse-normal","SL4.9.normal-probability"]],
    ["read-either-or-both",4,["4.9","4.6"],["SL4.9.normal-probability","SL4.6.independent"]],
    ["set-the-shared-timer",5,["4.9","4.6"],["SL4.9.normal-probability","SL4.6.independent"]]
  ];
  for(const [unknown,level,syllabus,skills] of modes)register({
    type:"t4-next20-ghost-trial",home:"ai-sl",notFor:["aa-sl","aa-hl"],syllabus,skills,unknown,
    title:["","","Find a ghost-trial qualifying chance","Find a single-track timer setting","Compare either track with both tracks","Choose a shared timer under two probability limits"][level],
    representation:"table",levels:[level],calculator:level!==3,format:"value",situationKey:"ghost-time-trial-timer",
    build({rng:r}){
      const ma=r.int(50,72),mb=ma+r.int(2,7),sa=r.int(3,8),sb=r.int(3,8),time=ma+r.int(1,5),pct=r.int(67,89);
      const pa=h=>cdf((h-ma)/sa),pb=h=>cdf((h-mb)/sb),
        either=h=>1-(1-pa(h))*(1-pb(h)),both=h=>pa(h)*pb(h);
      const table={head:["Track","Mean (s)","SD (s)"],rows:[["A",F(ma),F(sa)],["B",F(mb),F(sb)]]};
      const stem="In a racing game, a ghost is the replay of an earlier lap. Two ghost laps, one on track A and one on track B, are generated independently. Lap times are normally distributed with the values in the table. A lap qualifies if it finishes at or below the timer setting. SD means standard deviation.";
      const chance=(h,p,track)=>P("Find the probability that the lap on track "+track+" qualifies with a timer setting of "+F(h)+" seconds. Give your answer to three significant figures.",
        2,ans.sf(p,3),"Use the normal distribution for that track. A smaller time qualifies, so take the area to the left of the setting.");
      let parts, summary=stem,min=ma-sa,cap=0;
      if(level===2)parts=[chance(time,pa(time),"A"),P("Find the probability that a lap on track A fails to qualify. Give your answer to three significant figures.",1,ans.sf(1-pa(time),3),"Subtract the qualifying probability from one.")];
      let z0=null,z1=null;
      if(level===3){
        const given=[[-1,.159],[-.5,.309],[.5,.691],[1,.841]];
        const first=r.int(0,given.length-1), next=(first+r.int(1,given.length-1))%given.length;
        const [start,p0]=given[first], [target,p1]=given[next];
        z0=start;z1=target;
        summary+=" Use these approximate left-tail probabilities for the standard normal variable "+M("Z")+": "+
          given.map(([z,p])=>M("\\mathrm{P}(Z\\le "+z+")\\approx "+p)).join(", ")+".";
        const setting=ma+sa*start;
        parts=[P("For track A, the timer is set to "+F(setting)+" seconds. Find the corresponding standard normal score.",2,ans.frac(2*start,2),
          "Subtract the mean time from the timer setting and divide by the standard deviation."),
          P("Use the approximate normal probabilities supplied above to find the qualifying probability for track A at that setting.",1,ans.exact(p0,fmt.num(p0)),"Use the probability to the left of the standard score."),
          P("Find a "+(target<start?"stricter":"more generous")+" timer setting for track A so that approximately "+M(fmt.num(100*p1)+"\\%")+" of laps qualify. Give your answer in seconds.",2,ans.frac(2*ma+2*sa*target,2),
            "Use the supplied standard score of "+F(target)+". Multiply it by the standard deviation, then add the mean.")];
      }
      if(level===4)parts=[chance(time,pa(time),"A"),chance(time,pb(time),"B"),
        P("With that same setting, find the probability that at least one of the two tracks qualifies. Give your answer to three significant figures.",
          3,ans.sf(either(time),3),"Multiply the two chances of failing to qualify, then subtract that result from one.")];
      if(level===5){
        while(either(min)<pct/100)min++;
        cap=Math.max(1,Math.min(99,Math.round(100*both(min))+r.pick([-1,1])*r.int(2,5)));
        parts=[P("The timer can use only whole seconds. Find the smallest shared setting for which the probability of at least one qualifying lap is at least "+M(pct+"\\%")+".",
          3,ans.int(min),"Evaluate one minus the probability of two failures. This increases with the timer setting. Check the first valid whole second and the second immediately before it."),
          P("At that setting, find the probability that both laps qualify. Give your answer to three significant figures.",
            2,ans.sf(both(min),3),"Multiply the individual qualifying probabilities; the two laps are independent."),
          P("The organizer also wants the probability that both qualify to be at most "+M(cap+"\\%")+". Is any whole-second setting able to meet both requirements?",
            3,((o,ok)=>ans.pick(o[ok?0:1],[o[ok?1:0],o[2],o[3]]))([{text:"Yes, the smallest setting that meets the first requirement also meets the second.",value:"yes"},{text:"No, the smallest setting that meets the first requirement is already above the cap, and a later timer only raises the probability.",value:"no"},{text:"Yes, a later timer lowers the probability that both laps qualify.",value:"later",why:"A later timer makes it more likely that each lap qualifies."},{text:"No, an earlier timer always breaks the cap.",value:"earlier",why:"An earlier timer lowers the probability that both laps qualify."}],both(min)<=cap/100),
            "A larger timer increases each track's qualifying probability and therefore also increases the chance that both qualify.")];
      }
      return {stem:summary,table,parts,params:{ma,mb,sa,sb,time,pct,min,cap,...(level===3?{z0,z1}:{})}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
