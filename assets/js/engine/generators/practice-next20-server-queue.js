/* Original game-server model: reserved versus shared capacity in one window. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  function queueFixture(x,y,k){
 const cdf=(mean,n)=>{let p=Math.exp(-mean),sum=p;for(let i=1;i<=n;i++){p*=mean/i;sum+=p;}return sum;};
 const room=Math.floor(k/2), splits=[room-1,room,room+1].map(a=>[a,k-a]);
 const probs=splits.map(([a,b])=>cdf(x,a)*cdf(y,b));
 const order=[0,1,2].sort((a,b)=>probs[b]-probs[a]), best=order[0];
 const shared=cdf(x+y,k), sharedBelow=cdf(x+y,k-1), target=Math.ceil((probs[best]+.009)*100)/100;
 if(probs[best]-probs[order[1]]<.008||shared-target<.012||target>=1)return null;
 return {means:[x,y],k,splits,probs,best,shared,sharedBelow,target,single:cdf(x,splits[1][0])};
}
  const modes=[["queue-spare-room",3,"Interpret queue capacities and scale a Poisson mean",["AI-AHL4.17.rescale-mean"]],["rank-reserved-plans",4,"Rank three reserved capacity plans",["AI-AHL4.17.poisson-probability","SL4.6.independent"]],["test-shared-allocation",5,"Choose a capacity plan that meets the service target",["AI-AHL4.17.poisson-probability","AI-AHL4.17.sum-of-poissons","SL4.6.independent"]]],plans=["A","B","C"];
  function diagram(f,plan){
    const shapes=[];
    const row=(x,y,n,p)=>{
      shapes.push({type:"polygon",points:[[x-2.1,y-.88],[x+2.1,y-.88],[x+2.1,y+.88],[x-2.1,y+.88]]});
      shapes.push({type:"text",at:[x,y+.39],text:n+" queue"},{type:"text",at:[x,y-.30],text:"Mean "+p});
    };
    row(0,1.05,"North",f.means[0]);row(0,-1.05,"South",f.means[1]);
    return {shapes,compact:true,alt:"Two queues. North mean "+f.means[0]+" arrivals per minute. South mean "+f.means[1]+" arrivals per minute."};
  }
  for(const [unknown,level,title,skills] of modes)register({
    type:"t4-next20-server-queue",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],syllabus:level===5?["4.17","4.6"]:["4.17"],skills,unknown,title,representation:"table",
    levels:[level],calculator:level>3,format:"value",situationKey:"server-queue-beacons",
    build({rng:r}){
      let f;
      for(let i=0;i<30;i++){
        const c=queueFixture(r.int(6,21)/5,r.int(6,21)/5,r.int(6,11));
        if(c&&Math.abs(c.sharedBelow-c.target)>.004){f=c;break;}
      }
      f=f||queueFixture(2.8,2.2,8);
      const above=Math.ceil((f.shared+.012)*100)/100;
      if(level===5&&r.int(0,3)===0&&above<1)f={...f,target:above};
      const n=f.splits[1][0], S=fmt.num((Math.round((f.means[0]+f.means[1])*10))/10);
      let stem="A game server puts new players into two queues, North and South. The numbers of players who arrive at the two queues in one minute have independent Poisson distributions with the means shown. Each queue has a number of reserved slots. This is the greatest number of players that it can admit in one minute.";
      const layout=f.splits.map((_,i)=>i);
      const rotate=r.int(0,2);
      const order=layout.map(i=>(i+rotate)%3);
      const label=j=>plans[order.indexOf(j)];
      const table=level===3?{head:["Queue","Slots"],rows:[["North",F(n)],["South",F(f.k-n)]]}:{head:["Plan","North","South"],rows:order.map((j,i)=>[plans[i],...f.splits[j].map(F)])};
      const graph=diagram(f);
      if(level>3)stem+=" The table shows the number of reserved slots in three plans. A plan succeeds in a given minute if every player who arrives can enter.";
      const product=(j,marks)=>P("Find the probability that plan "+label(j)+" succeeds in a given minute. Give your answer to three significant figures.",marks,ans.sf(f.probs[j],3),
        "Use a Poisson cumulative probability for each queue, at most "+F(f.splits[j][0])+" and "+F(f.splits[j][1])+" respectively. Multiply because the counts are independent.");
      const choices=plans.map(value=>({text:"Plan "+value,value}));
      const winner=P("Which of plans A, B and C has the greatest probability of success?",2,ans.choice(r,choices.find(o=>o.value===label(f.best)),choices.filter(o=>o.value!==label(f.best))),
        "For each plan, multiply the two cumulative probabilities. Compare the unrounded products.");
      let parts;
      if(level===3){
        const t=r.int(2,7), extra=r.int(1,4), diff=r.int(-2,3);
        stem+=" The mean arrival rates are constant.";
        const N=n+extra, Q=f.k-n+diff;
        parts=[P("Find the mean number of players who arrive at the North queue in "+F(t)+" minutes.",2,ans.dec(t*f.means[0]),"Multiply the mean per minute by the number of minutes."),
          P("In one minute, "+F(N)+" players arrive at the North queue and "+F(Q)+(Q===1?" player arrives":" players arrive")+" at the South queue. Find the number of these players who cannot enter.",3,
            ans.int(extra+Math.max(0,diff)),"If the number of arrivals at a queue is greater than its number of slots, subtract the slots from the arrivals. Add the results for the two queues. Spare slots in one queue cannot be used by the other.")];
        return {stem,table,graph,parts,params:{...f,order,t,N,Q}};
      }else if(level===4){
        parts=[product(order[0],3),winner];
      }else{
        const t=Math.round(f.target*100),below=f.k-1;
        stem+=" In a shared plan, players from both queues can use any slot, so the plan succeeds if the total number of arrivals is not greater than the number of shared slots. The target is a probability of success of at least "+M(t+"\\%")+".";
        const decision=[{text:F(below)+" slots.",value:"fewer"},{text:F(f.k)+" slots.",value:"full"},{text:"Neither shared plan meets the target.",value:"neither"}];
        const right=f.sharedBelow>=f.target?"fewer":f.shared>=f.target?"full":"neither";
        parts=[winner,
          P("Find the probability of success for the plan in part (a). Give your answer to three significant figures.",2,ans.sf(f.probs[f.best],3),"Multiply the two cumulative Poisson probabilities for this plan."),
          P("Find the probability of success for a shared plan with "+F(below)+" slots. Give your answer to three significant figures.",3,ans.sf(f.sharedBelow,3),
            "The sum of the independent Poisson counts has mean "+M(S)+". Find its cumulative probability up to "+F(below)+"."),
          P("Shared plans with "+F(below)+" and "+F(f.k)+" slots are available. What is the least number of shared slots that meets the target?",2,ans.choice(r,decision.find(o=>o.value===right),decision.filter(o=>o.value!==right)),
            "Compare the probability for "+F(below)+" slots with "+M(t+"\\%")+". If it is too small, evaluate the cumulative probability up to "+F(f.k)+" for the larger plan.")];
      }
      return {stem,table,graph,parts,params:{...f,order}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
