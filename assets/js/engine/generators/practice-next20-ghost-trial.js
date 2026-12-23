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
    title:["","","Find the probability that a lap qualifies","Find a time limit for one track","Find the probability that at least one lap qualifies","Choose a time limit under two probability conditions"][level],
    representation:"table",levels:[level],calculator:level!==3,format:"value",situationKey:"ghost-time-trial-timer",
    build({rng:r}){
      const ma=r.int(50,72),mb=ma+r.int(2,7),sa=r.int(3,8),sb=r.int(3,8),time=ma+r.int(1,5),pct=r.int(67,89);
      const pa=h=>cdf((h-ma)/sa),pb=h=>cdf((h-mb)/sb),
        either=h=>1-(1-pa(h))*(1-pb(h)),both=h=>pa(h)*pb(h);
      const table={head:["Track","Mean (s)","SD (s)"],rows:[["A",F(ma),F(sa)],["B",F(mb),F(sb)]]};
      const stem="In a racing game, a player completes one lap on track A and one lap on track B. The two lap times are independent and normally distributed. The table shows the mean and the standard deviation (SD) of the lap times on each track. A lap qualifies if its time is less than or equal to the time limit.";
      const chance=(h,p,track)=>P("The time limit is "+F(h)+" seconds. Find the probability that the lap on track "+track+" qualifies. Give your answer to three significant figures.",
        2,ans.sf(p,3),"Use the normal distribution for that track. A smaller time qualifies, so take the area to the left of the time limit.");
      let parts, summary=stem,min=ma-sa,cap=0;
      if(level===2)parts=[chance(time,pa(time),"A"),P("For the same time limit, find the probability that the lap on track A does not qualify. Give your answer to three significant figures.",1,ans.sf(1-pa(time),3),"Subtract the probability of qualifying from one.")];
      let z0=null,z1=null;
      if(level===3){
        const given=[[-1,.159],[-.5,.309],[.5,.691],[1,.841]];
        const first=r.int(0,given.length-1), next=(first+r.int(1,given.length-1))%given.length;
        const [start,p0]=given[first], [target,p1]=given[next];
        z0=start;z1=target;
        summary+=" Use these approximate left-tail probabilities for the standard normal variable "+M("Z")+": "+
          given.map(([z,p])=>M("\\mathrm{P}(Z\\le "+z+")\\approx "+p)).join(", ")+".";
        const setting=ma+sa*start;
        parts=[P("The time limit on track A is "+F(setting)+" seconds. Find the corresponding standardized value ($z$-value).",2,ans.frac(2*start,2),
          "Subtract the mean time from the time limit and divide by the standard deviation."),
          P("Use the approximate probabilities given above to write down the probability that the lap on track A qualifies with this time limit.",1,ans.exact(p0,fmt.num(p0)),"Use the probability to the left of the $z$-value."),
          P("The time limit on track A is made "+(target<start?"shorter":"longer")+", so that approximately "+M(fmt.num(100*p1)+"\\%")+" of laps qualify. Find the new time limit, in seconds.",2,ans.frac(2*ma+2*sa*target,2),
            "Use the given $z$-value of "+F(target)+". Multiply it by the standard deviation, then add the mean.")];
      }
      if(level===4)parts=[chance(time,pa(time),"A"),chance(time,pb(time),"B"),
        P("For the same time limit on both tracks, find the probability that at least one of the two laps qualifies. Give your answer to three significant figures.",
          3,ans.sf(either(time),3),"Multiply the two probabilities of not qualifying, then subtract the result from one.")];
      if(level===5){
        while(either(min)<pct/100)min++;
        cap=Math.max(1,Math.min(99,Math.round(100*both(min))+r.pick([-1,1])*r.int(2,5)));
        parts=[P("The same time limit, a whole number of seconds, is used on both tracks. Find the smallest time limit for which the probability that at least one lap qualifies is at least "+M(pct+"\\%")+".",
          3,ans.int(min),"Find one minus the probability that neither lap qualifies. This increases with the time limit. Check the first whole number that works and the whole number just below it."),
          P("For this time limit, find the probability that both laps qualify. Give your answer to three significant figures.",
            2,ans.sf(both(min),3),"The two lap times are independent, so multiply the two probabilities of qualifying."),
          P("The organiser also wants the probability that both laps qualify to be at most "+M(cap+"\\%")+". Is there a whole-number time limit that meets both requirements?",
            3,((o,ok)=>ans.pick(o[ok?0:1],[o[ok?1:0],o[2],o[3]]))([{text:"Yes, the smallest time limit that meets the first requirement also meets the second.",value:"yes"},{text:"No, the smallest time limit that meets the first requirement does not meet the second, and a longer limit only increases the probability.",value:"no"},{text:"Yes, a longer time limit decreases the probability that both laps qualify.",value:"later",why:"A longer time limit makes it more likely that each lap qualifies."},{text:"No, a shorter time limit increases the probability that both laps qualify.",value:"earlier",why:"A shorter time limit decreases the probability that both laps qualify."}],both(min)<=cap/100),
            "A longer time limit increases the probability of qualifying on each track, so it also increases the probability that both laps qualify.")];
      }
      return {stem:summary,table,parts,params:{ma,mb,sa,sb,time,pct,min,cap,...(level===3?{z0,z1}:{})}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
