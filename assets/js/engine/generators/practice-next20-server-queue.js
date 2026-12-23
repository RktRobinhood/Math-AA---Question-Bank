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
    return {shapes,compact:true,alt:"Queue beacons. North mean "+f.means[0]+" arrivals per minute. South mean "+f.means[1]+" arrivals per minute."};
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
      let stem="A game server groups new players into two queues, North and South. In one minute the numbers of arrivals have independent Poisson distributions with the means shown. With a reserved plan, each queue can admit only up to the number of slots assigned to it in that minute. A minute succeeds if every arrival can enter.";
      const layout=f.splits.map((_,i)=>i);
      const rotate=r.int(0,2);
      const order=layout.map(i=>(i+rotate)%3);
      const label=j=>plans[order.indexOf(j)];
      const table=level===3?{head:["Queue","Slots"],rows:[["North",F(n)],["South",F(f.k-n)]]}:{head:["Plan","North","South"],rows:order.map((j,i)=>[plans[i],...f.splits[j].map(F)])};
      const graph=diagram(f);
      if(level>3)stem+=" The table shows reserved slots for each plan.";
      const product=(j,marks)=>P("Find the success probability for "+(level===3?"the reserved plan":"plan "+label(j))+". Give three significant figures.",marks,ans.sf(f.probs[j],3),
        "Use a Poisson cumulative probability for each queue, at most "+F(f.splits[j][0])+" and "+F(f.splits[j][1])+" respectively. Multiply because the counts are independent.");
      const choices=plans.map(value=>({text:"Plan "+value,value}));
      const winner=P("Which reserved plan has the greatest success probability?",2,ans.choice(r,choices.find(o=>o.value===label(f.best)),choices.filter(o=>o.value!==label(f.best))),
        "Compare the products of the two cumulative probabilities without rounding before the comparison.");
      let parts;
      if(level===3){
        const t=r.int(2,7), extra=r.int(1,4), diff=r.int(-2,3);
        stem+=" Assume the average arrival rates stay constant.";
        const N=n+extra, Q=f.k-n+diff;
        parts=[P("Find the mean number of arrivals in North over "+F(t)+" minutes.",2,ans.dec(t*f.means[0]),"Multiply the mean per minute by the number of minutes."),
          P("In a particular minute, North receives "+F(N)+" arrivals and South receives "+F(Q)+". Using the reserved plan, how many of these arrivals cannot enter?",3,
            ans.int(extra+Math.max(0,diff)),"For each queue, subtract its own capacity from its arrivals if it exceeds capacity. Add the positive differences; spare slots do not transfer.")];
        return {stem,table,graph,parts,params:{...f,order,t,N,Q}};
      }else if(level===4){
        parts=[product(order[0],3),winner];
      }else{
        const t=Math.round(f.target*100),below=f.k-1;
        stem+=" With a shared plan, either queue can use any slot. A shared plan succeeds when the total arrivals do not exceed the number of shared slots. The server requires at least "+M(t+"\\%")+" of minutes to succeed.";
        const decision=[{text:"Use "+F(below)+" shared slots.",value:"fewer"},{text:"Use "+F(f.k)+" shared slots.",value:"full"},{text:"Neither shared plan meets the target.",value:"neither"}];
        const right=f.sharedBelow>=f.target?"fewer":f.shared>=f.target?"full":"neither";
        parts=[winner,
          P("Give the greatest reserved-plan success probability, to three significant figures.",2,ans.sf(f.probs[f.best],3),"Multiply the two cumulative Poisson probabilities for the best reserved split."),
          P("Find the success probability for "+F(below)+" shared slots. Give three significant figures.",3,ans.sf(f.sharedBelow,3),
            "The sum of the independent Poisson counts has mean "+M(S)+". Find its cumulative probability through "+F(below)+"."),
          P("Shared plans with "+F(below)+" and "+F(f.k)+" slots are available. Which is the smallest plan that meets the target?",2,ans.choice(r,decision.find(o=>o.value===right),decision.filter(o=>o.value!==right)),
            "Compare the probability for "+F(below)+" slots with "+M(t+"\\%")+". If it is too small, evaluate the cumulative probability through "+F(f.k)+" for the larger plan.")];
      }
      return {stem,table,graph,parts,params:{...f,order}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
