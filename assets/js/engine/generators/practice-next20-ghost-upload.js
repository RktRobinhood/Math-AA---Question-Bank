/* Original fictional replay-feed audit. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  function feedStrip(order){
    const shapes=[];
    const shown=[...order,...order];
    shown.forEach((track,i)=>{
      const x=i*.95,points=[[x-.36,-.37],[x+.36,-.37],[x+.36,.37],[x-.36,.37]];
      shapes.push({type:"polygon",points},{type:"text",at:[x,0],text:track},{type:"text",at:[x,-.60],text:String(i+1)});
    });
    shapes.push({type:"text",at:[2.38,.69],text:"First six laps"});
    return {shapes,compact:true,alt:"Laps in the public list in order, by track: "+shown.join(", ")+". The same track order repeats."};
  }
  const modes=[
    ["identify-all-lap-population",2,["4.1"],["SL4.1.population-sample"]],
    ["allocate-a-track-sample",3,["4.1"],["SL4.1.stratified-numbers","SL4.1.sampling-technique"]],
    ["compare-the-two-feeds",4,["4.1","4.3"],["SL4.1.bias-reliability","SL4.3.mean-totals"]],
    ["repair-two-sampling-problems",5,["4.1","4.3"],["SL4.1.sampling-technique","SL4.1.stratified-numbers","SL4.1.bias-reliability","SL4.3.mean-totals"]]
  ];
  for(const [unknown,level,syllabus,skills] of modes)register({
    type:"t4-next20-ghost-upload",home:"aa-sl",syllabus,skills,unknown,
    title:["","","Identify the population and its missing records","Design a proportional sample by track","Measure the difference between two replay feeds","Repair periodic and best-only sampling bias"][level],
    representation:"table",levels:[level],calculator:false,format:"value",situationKey:"replay-feed-archive",
    build({rng:r}){
      const u=r.int(6,15),d=r.int(2,5),first=r.int(4,7),second=r.int(4,7),third=20-first-second;
      const weight=[first,second,third],all=weight.map(x=>u*x),uploads=all.map(x=>x-r.int(4,Math.min(x-2,18)));
      const base=r.int(46,66),means=[base,base+r.int(3,10),base-r.int(3,7)],
        best=means.map(x=>x-r.int(1,7)),tracks=["A","B","C"];
      const weighted=values=>weight.reduce((s,x,i)=>s+x*values[i],0);
      const full=weighted(means),sub=weighted(best);
      let stem="A racing game stores every completed lap in a full archive. A public list shows only each player's fastest lap on each track. An analyst wants to study the times of all completed laps, not only the fastest ones.";
      let table,parts,graph,firstTrack=null;
      if(level===2){
        table={head:["Track","Completed laps","Laps in public list"],rows:tracks.map((x,i)=>[x,F(all[i]),F(uploads[i])])};
        parts=[P("Find the number of completed laps in the population that the analyst wants to study.",1,ans.int(20*u),"Add the three numbers in the column for completed laps."),
          P("Find the fraction of the completed laps on track A that appear in the public list.",2,ans.frac(uploads[0],all[0]),"Divide the number of track A laps in the public list by the number of completed laps on track A.")];
      }else if(level===3){
        table={head:["Track","Completed laps"],rows:tracks.map((x,i)=>[x,F(all[i])])};
        stem+=" The analyst takes a stratified sample of "+F(20*d)+" laps from the full archive. The number of laps chosen from each track is proportional to the number of completed laps on that track.";
        parts=tracks.map((x,i)=>P("Find the number of laps in the sample from track "+x+".",2,ans.int(weight[i]*d),
          "Divide the number of completed laps on this track by the total number of completed laps, then multiply by the sample size."));
      }else{
        table={head:["Track","Completed laps","Mean, all laps (s)","Mean, public list (s)"],rows:tracks.map((x,i)=>[x,F(all[i]),F(means[i]),F(best[i])])};
        stem+=" The table shows the mean time of all completed laps on each track, and the mean time of the laps in the public list.";
        const overall=P("Calculate the mean time of all the laps in the full archive, in seconds.",2,ans.frac(full,20),
          "Multiply the mean for all laps on each track by the number of laps on that track. Add the results and divide by the total number of laps.");
        const fromBest=P("The analyst repeats this calculation with the public-list mean for each track, but still uses the numbers of completed laps from the full archive. Find the mean obtained, in seconds.",2,ans.frac(sub,20),
          "Use the same numbers of laps, but replace the mean for all laps on each track with the public-list mean.");
        if(level===4)parts=[overall,fromBest,P("Find how much smaller the mean in part (b) is than the mean in part (a), in seconds.",2,ans.frac(full-sub,20),
          "Subtract the mean found from the public list from the mean of all the laps in the full archive.")];
        else{
          const start=r.int(0,2),order=[tracks[start],tracks[(start+1)%3],tracks[(start+2)%3]];
          graph=feedStrip(order);firstTrack=order[0];
          stem+=" The diagram shows the tracks of the first six laps in the public list. The same order of three tracks repeats all through the list. The analyst first plans to take a sample from the public list by choosing the first lap and then every third lap.";
          const picked=ans.choice(r,{text:"Track "+order[0],value:order[0]},[...order.slice(1).map(x=>({text:"Track "+x,value:x})),{text:"All three tracks",value:"all"}]);
          parts=[P("Which track or tracks would be in this sample?",1,picked,
            "The sampling interval is exactly the length of the repeating pattern, so all samples fall in the same position in the cycle."),
            P("The analyst decides instead to take a stratified sample of "+F(20*d)+" laps from the full archive. The number of laps chosen from each track is proportional to the number of completed laps on that track. Find the number of laps in the sample from track B.",2,
              ans.int(weight[1]*d),"Multiply the total sample size by the fraction of all completed laps that are on track B."),
            overall,fromBest,
            P("The analyst takes a sample from the public list with the correct proportion of laps from each track. Explain whether this gives a fair estimate of the mean time of all the laps in the full archive.",2,
              ans.self("It does not. The public list contains only each player's fastest lap on each track, so the sample is biased towards short times even when the proportions of the tracks are correct."),
              "Correct proportions remove the bias between tracks, but not the bias within each track. The times used are still those of the fastest laps.")];
        }
      }
      return {stem,table,graph,parts,params:{weight,all,uploads,means,best,d,start:firstTrack}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
