/* Original Practice Wave 4: first entry and permanent entry in a Markov chain. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const choice=(rng,options,key)=>ans.choice(rng,options.find(o=>o.value===key),options.filter(o=>o.value!==key),options.length);
  const F=(n,d=1)=>"$"+fmt.frac(n,d)+"$";
  const POLICY = ["A","B"];
  const SCALE = 1000;
  const mat=(p,[m,d])=>({den:20*d,num:[[p*d+(20-p)*m,p*(d-m)],[(20-p)*(d-m),(20-p)*d+p*m]]});
  const texMat=({num,den})=>"$\\begin{pmatrix}"+num.map(row=>row.map(n=>fmt.frac(n,den)).join("&")).join("\\\\")+"\\end{pmatrix}$";
  const prop=x=>"$"+fmt.num(x/SCALE)+"$";
  const day=n=>"day "+F(n);
  // The chosen scale is used only to present endpoints. Every membership comparison is exact.
  function tolerance(rng,p,[m,d],at,previous,cap) {
    const k=BigInt(20-p)*BigInt(SCALE), pow=(i,b)=>BigInt(b)**BigInt(i);
    const lo=Number(k*pow(at,m)/(20n*pow(at,d)))+1;
    const den=20n*pow(previous,d),numer=k*pow(previous,m);
    const hi=Math.min(cap,Number((numer-1n)/den));
    if(lo>hi) throw Error("No non-boundary reporting tolerance");
    return rng.int(lo,hi);
  }
  function report(p,[m,d],lo,hi){
    let first=null;
    const samples=[];
    for(let n=0;n<40;n++){
      const pow=BigInt(d)**BigInt(n), den=20n*pow;
      const num=BigInt(p)*pow+BigInt(20-p)*BigInt(m)**BigInt(n);
      const inBand=num*1000n>=BigInt(lo)*den&&num*1000n<=BigInt(hi)*den;
      samples.push({x:Number(num)/Number(den),inBand});
      if(inBand&&first===null) first=n;
      if(inBand&&n>0&&samples[n-1].inBand)return {first,permanent:n-1,samples};
    }
    throw Error("The reporting band did not stabilize");
  }
  function choicesForDays(rng,a,b){
    const pairs=[[a,b],[a+1,b],[a,b+1],[a+1,b+1]];
    return choice(rng,pairs.map(([x,y],i)=>O(String(i),"A: "+F(x)+"; B: "+F(y),i?"Check the day before, and check whether the proportion is still acceptable on later days.":"These are the two correct days.")),"0");
  }
  const sc=(samples,n)=>"$"+fmt.sf(samples[n].x,6)+"$";
  register({
    type:"t4-cw4-markov-stay-in-band",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],
    syllabus:["4.19"],skills:["AI-AHL4.19.n-step","AI-AHL4.19.steady-state","AI-AHL4.19.interpret-model"],
    unknown:"distinguish-first-entry-from-permanent-band-entry",representation:"table",format:"value",
    levels:[5],calculator:true,title:"When a Markov chain stays within a given range",
    build({rng}){
      const p=rng.pick([9,10,11]),center=50*p,pos=rng.pick([[1,3],[1,2],[2,5],[2,3],[3,5]]);
      const mag=rng.pick([[1,2],[2,5],[2,3],[3,5]]),neg=[-mag[0],mag[1]];
      const mode=rng.pick(["upper-exit","lower-exit","stays"]);
      const [odd,even]=rng.pick(mode==="upper-exit"?[[1,4],[1,6],[3,6]]:mode==="lower-exit"?[[5,2],[7,2],[7,4]]:[[1,2],[3,2],[3,4],[5,4]]);
      const lo=center-tolerance(rng,p,mag,odd,Math.max(0,odd-2),center-1);
      const hi=center+tolerance(rng,p,mag,even,even-2,SCALE-center-1);
      const mults=rng.pick([true,false])?[pos,neg]:[neg,pos],osc=mults[0][0]<0?0:1;
      const results=mults.map(r=>report(p,r,lo,hi)),matrices=mults.map(r=>mat(p,r));
      const [a,b]=results, active=results[osc], policy=POLICY[osc];
      const first=results.map(x=>x.first),permanent=results.map(x=>x.permanent);
      const firstExit=active.samples.findIndex((v,i)=>i>active.first&&!v.inBand);
      const winner=a.permanent===b.permanent?"tie":a.permanent<b.permanent?"a":"b";
      const values=(kind)=>results.map((x,i)=>"Policy "+POLICY[i]+" is at "+sc(x.samples,x[kind])+" on "+day(x[kind])+".").join(" ");
      const ric=mults.map(([m,d],i)=>POLICY[i]+": "+F(m,d)).join("; ");
      return {params:{p,scale:SCALE,lo,hi,mults,matrices,mode,osc,odd,even,first,permanent,firstExit},
        stem:"Each day, bicycles in a hire scheme move between two stations, L and R. The company uses one of two policies, A or B. The table shows the transition matrix for each policy. The columns represent the station on one day and the rows represent the station on the next day, both in the order L, R. On day $0$ all the bicycles are at L. Let $x_n$ be the proportion of the bicycles at L on day $n$. The proportion is acceptable if "+prop(lo).slice(0,-1)+"\\le x_n\\le "+prop(hi).slice(1)+".",
        table:{head:["Policy","Transition matrix"],rows:matrices.map((m,i)=>[POLICY[i],texMat(m)])},
        parts:[
          P("The two policies have the same steady-state proportion of bicycles at L. Find the exact value of this proportion.",2,ans.frac(p,20),
            "For either matrix $M$, $x_{n+1}=M_{11}x_n+M_{12}(1-x_n)$. Setting $x_{n+1}=x_n$ gives $s=\\dfrac{M_{12}}{1-M_{11}+M_{12}}="+fmt.frac(p,20)+"$."),
          P("For each policy, find the first day on which the proportion is acceptable.",3,choicesForDays(rng,...first),
            "Start from $x_0=1$ and repeatedly multiply the state column by the policy matrix, keeping unrounded values. "+values("first")),
          mode==="stays"?
            P("For policy "+policy+", find the first day for which the proportion is acceptable on that day and on the next day.",2,ans.int(active.permanent),
              "Days "+F(active.permanent)+" and "+F(active.permanent+1)+" have proportions "+sc(active.samples,active.permanent)+" and "+sc(active.samples,active.permanent+1)+". These are the first two consecutive days on which the proportion is acceptable."):
            P("For policy "+policy+", find the first day after the day in part (b) on which the proportion is not acceptable.",2,ans.int(firstExit),
              "The proportion is first acceptable on "+day(active.first)+". On "+day(firstExit)+", the proportion "+sc(active.samples,firstExit)+(mode==="upper-exit"?" is above ":" is below ")+(mode==="upper-exit"?prop(hi):prop(lo))+"."),
          P("For each policy, find the earliest day from which the proportion is always acceptable.",3,choicesForDays(rng,...permanent),
            "For each policy, find the first two consecutive days on which the proportion is acceptable. "+values("permanent"),
            "This is enough because, two days later, the difference from the steady state has the same sign and is multiplied by a number less than one."),
          P("For which policy is the proportion always acceptable from an earlier day?",1,choice(rng,[
            O("a","Policy A", "Compare the days in part (d), not the days in part (b)."),
            O("b","Policy B", "Compare the days in part (d), not the days in part (b)."),
            O("tie","The day is the same for both policies", "Compare the days in part (d), not the days in part (b).")],winner),
            "The proportion is always acceptable from "+day(a.permanent)+" for A and from "+day(b.permanent)+" for B."),
          P("If the proportion is acceptable on two consecutive days, it is acceptable on every later day. Which statement explains why?",2,choice(rng,[
            O("contract","On even days, and also on odd days, the proportion moves closer to the steady state without crossing it.", "Consider the even days and the odd days separately."),
            O("one","If the proportion is acceptable on one day, it must also be acceptable on the next day.", "The proportion can cross the steady state and become unacceptable on the next day."),
            O("tail","After the proportion has crossed the steady state, it is equal to the steady state on every later day.", "The proportion gets closer to the steady state but does not become equal to it.")],"contract"),
            "Let $s$ be the steady-state proportion. Subtract it from the proportion each day: $x_{n+1}-s=r(x_n-s)$ with $r=M_{11}-M_{12}$ ("+ric+"). Applying this twice gives $x_{n+2}-s=r^2(x_n-s)$.",
            "Since $0<r^2<1$ and $s$ is acceptable, the proportion two days later is between an acceptable value and $s$. Two consecutive days include one even day and one odd day.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
