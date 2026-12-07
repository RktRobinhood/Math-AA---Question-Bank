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
    return choice(rng,pairs.map(([x,y],i)=>O(String(i),"A: "+F(x)+"; B: "+F(y),i?"Check the previous day and whether later values leave the band.":"These are the two requested days.")),"0");
  }
  const sc=(samples,n)=>"$"+fmt.sf(samples[n].x,6)+"$";
  register({
    type:"t4-cw4-markov-stay-in-band",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],
    syllabus:["4.19"],skills:["AI-AHL4.19.n-step","AI-AHL4.19.steady-state","AI-AHL4.19.interpret-model"],
    unknown:"distinguish-first-entry-from-permanent-band-entry",representation:"table",format:"value",
    levels:[5],calculator:true,title:"When a Markov chain enters a band for good",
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
        stem:"Each day, items are routed between stations L and R under one fixed policy. The columns of each transition matrix are the current station and the rows the next station, both in the order L, R. On day $0$ every item is at L. Let $x_n$ be the proportion at L on day $n$. An acceptable report requires "+prop(lo)+" to "+prop(hi)+", including both endpoints.",
        table:{head:["Policy","Transition matrix"],rows:matrices.map((m,i)=>[POLICY[i],texMat(m)])},
        parts:[
          P("Find the common steady-state proportion at station L. Give an exact value.",2,ans.frac(p,20),
            "For either matrix $M$, $x_{n+1}=M_{11}x_n+M_{12}(1-x_n)$. Setting $x_{n+1}=x_n$ gives $s=\\dfrac{M_{12}}{1-M_{11}+M_{12}}="+fmt.frac(p,20)+"$."),
          P("For each policy, find the first day on which the proportion is in the accepted band.",3,choicesForDays(rng,...first),
            "Start from $x_0=1$ and repeatedly multiply the state column by the policy matrix, keeping unrounded values. "+values("first")),
          mode==="stays"?
            P("Policy "+policy+" alternates around the steady state. Find its first pair of consecutive accepted days. Enter the earlier day.",2,ans.int(active.permanent),
              "Days "+F(active.permanent)+" and "+F(active.permanent+1)+" have proportions "+sc(active.samples,active.permanent)+" and "+sc(active.samples,active.permanent+1)+". They are the first two consecutive accepted days."):
            P("After its first accepted report, on which day does policy "+policy+" first leave the band?",2,ans.int(firstExit),
              "Its first report within the band is on "+day(active.first)+". On "+day(firstExit)+", its proportion "+sc(active.samples,firstExit)+(mode==="upper-exit"?" is above ":" is below ")+(mode==="upper-exit"?prop(hi):prop(lo))+"."),
          P("For each policy, find the earliest day from which that day and every later day are accepted.",3,choicesForDays(rng,...permanent),
            "In each case use the first pair of consecutive accepted days. "+values("permanent"),
            "The first pair is enough because the deviations two days apart have the same sign and shrink by a factor $r^2<1$."),
          P("Which policy reaches permanent acceptance sooner?",1,choice(rng,[
            O("a","Policy A", "Compare the first permanently accepted days, not the first accepted reports."),
            O("b","Policy B", "Compare the first permanently accepted days, not the first accepted reports."),
            O("tie","Both on the same day", "Compare the first permanently accepted days, not the first accepted reports.")],winner),
            "Permanent acceptance starts on "+day(a.permanent)+" for A and "+day(b.permanent)+" for B."),
          P("Which argument proves that two successive accepted reports are sufficient here?",2,choice(rng,[
            O("contract","Each parity of day moves toward the steady state while staying on the same side of it.", "The even and odd subsequences both contract toward a value inside the band."),
            O("one","Once a single report is accepted, the next day must also be accepted.", "Alternation can take the proportion outside an asymmetric band."),
            O("tail","Once a report has crossed the steady state, every later report equals it.", "A sign change does not make the deviation zero.")],"contract"),
            "Subtract the steady state: $x_{n+1}-s=r(x_n-s)$ with $r=M_{11}-M_{12}$ ("+ric+"). Applying this twice gives $x_{n+2}-s=r^2(x_n-s)$.",
            "Since $0<r^2<1$ and $s$ is in the band, every second report stays between an earlier accepted report and $s$. Two successive reports cover both parities.")
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);

