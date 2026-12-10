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
    shapes.push({type:"text",at:[2.38,.69],text:"First six uploads"});
    return {shapes,compact:true,alt:"Uploads in order by track: "+shown.join(", ")+". The same track order repeats."};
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
      let stem="A racing game stores every completed lap in its full archive. The public feed keeps only each player's fastest lap on each track. An analyst wants to describe all completed laps, not just personal bests.";
      let table,parts,graph,firstTrack=null;
      if(level===2){
        table={head:["Track","Laps","Uploads"],rows:tracks.map((x,i)=>[x,F(all[i]),F(uploads[i])])};
        parts=[P("How many completed laps are in the population the analyst wants to describe?",1,ans.int(20*u),"Add the three counts in the full-lap column."),
          P("On track A, what fraction of completed laps appear in the public feed?",2,ans.frac(uploads[0],all[0]),"Divide track A's uploads by all track A laps.")];
      }else if(level===3){
        table={head:["Track","Laps"],rows:tracks.map((x,i)=>[x,F(all[i])])};
        stem+=" The analyst takes a sample of "+F(20*d)+" laps from the full archive, with each track represented in proportion to its number of laps.";
        parts=tracks.map((x,i)=>P("How many laps should the analyst sample from track "+x+"?",2,ans.int(weight[i]*d),
          "Divide this track's count by the full population count, then multiply by the sample size."));
      }else{
        table={head:["Track","Laps","Mean","Best"],rows:tracks.map((x,i)=>[x,F(all[i]),F(means[i]),F(best[i])])};
        stem+=" Mean is the all-lap mean time; Best is the mean of the public feed for that track. Both times are in seconds.";
        const overall=P("Calculate the mean lap time across the full archive, in seconds.",2,ans.frac(full,20),
          "Multiply each all-lap mean by its track's number of laps. Add the results and divide by the total number of laps.");
        const fromBest=P("The analyst instead uses the public-feed means but weights each track by its share of laps in the full archive. Find that weighted mean, in seconds.",2,ans.frac(sub,20),
          "Keep the same three track weights, but replace each all-lap mean with its public-feed mean.");
        if(level===4)parts=[overall,fromBest,P("How much smaller is this weighted public-feed mean than the true mean, in seconds?",2,ans.frac(full-sub,20),
          "Subtract the weighted public-feed result from the actual full-archive mean.")];
        else{
          const start=r.int(0,2),order=[tracks[start],tracks[(start+1)%3],tracks[(start+2)%3]];
          graph=feedStrip(order);firstTrack=order[0];
          stem+=" The diagram shows the first six uploads in an early part of the public feed. The same three-track order repeats throughout that part. The analyst proposes taking the first entry and then every third entry.";
          const picked=ans.choice(r,{text:"Track "+order[0],value:order[0]},[...order.slice(1).map(x=>({text:"Track "+x,value:x})),{text:"All three tracks",value:"all"}]);
          parts=[P("Which track or tracks would that first sampling rule select?",1,picked,
            "The sampling interval is exactly the length of the repeating pattern, so all samples fall in the same position in the cycle."),
            P("The analyst has access to the full archive. For a proportional stratified sample of "+F(20*d)+" completed laps, find the sample count for track B.",2,
              ans.int(weight[1]*d),"Multiply the requested overall sample size by the full-archive share of track B."),
            overall,fromBest,
            P("Would correcting just the track proportions in the public feed be enough to estimate the full-archive mean fairly? Explain.",2,
              ans.self("No. The public feed selects personal-best laps within each track, so even using the correct track weights does not remove that selection bias."),
              "Distinguish bias between tracks from bias within a track. The proposed weighted mean still uses fastest-lap values.")];
        }
      }
      return {stem,table,graph,parts,params:{weight,all,uploads,means,best,d,start:firstTrack}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
