/* Original Practice Wave 5 Challenges: independence after combining counts and a folded tray with cutting tolerance. */
(function (root) {
  "use strict";
  const {register,ans}=root.QBEngine, T=String.raw;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const choose=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const F=(n,d=1)=>ans.frac(n,d).display;
  const D=x=>ans.dec(x).display;
  const statSkills=["SL4.6.independent","SL4.11.conditional-formula","SL4.11.test-independence","SL4.11.independence-unknown"];
  const geoSkills=["SL3.1.volume-solids","AI-SL5.7.form-objective","AI-SL5.7.test-optimality"];
  register({type:"t4-cw5-pooling-independence",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],
    syllabus:["4.6","4.11"],skills:statSkills,unknown:"audit-independence-when-groups-combine",representation:"table",
    format:"value",levels:[5],calculator:false,title:"Independence when two groups are combined",
    build({rng}){
      const mode=rng.pick(["interior","flipped","boundary","impossible"]);
      const n=4*rng.int(8,13),a=n/2-2*rng.int(2,4);
      const b0=mode==="boundary"||mode==="impossible" ? n/2+2-a : n/2+2*rng.int(2,Math.min(4,(a-2)/2))-a;
      const lo0=n-a-b0, inside=(a+b0)/2-n/4;
      const k0=mode==="impossible"?n/2-lo0+1:mode==="boundary"?n/2-lo0:inside;
      const b=mode==="flipped"?n-b0:b0, k=mode==="flipped"?a-k0:k0;
      const A=n-a,B=n-b,lo=Math.max(0,A+B-n),hi=Math.min(A,B);
      const required=n/2-k,j=Math.max(lo,Math.min(hi,required)),possible=j===required;
      const first=k*n-a*b,second=j*n-A*B,pool=(k+j)*2*n-n*n, doubled=(2*k+j)*3*n-(2*a+A)*(2*b+B);
      const relation=(m,o)=>m<0&&o<0?"below":m>0&&o>0?"above":"mixed";
      const tableSign=possible?relation(first,second):(pool>0?"above":"below");
      const compare=where=>[
        O("below","Below "+where),O("equal","Equal to "+where),O("above","Above "+where)
      ];
      return {params:{mode,n,a,b,k,A,B,lo,hi,required,j},
        stem:T`The students in a school club are in a morning (AM) group or an afternoon (PM) group. No student is in both groups. The table shows how many students in each group brought a notebook, a ruler or both. A student is chosen at random. Event $A$ is that the student brought a notebook, and event $B$ is that the student brought a ruler.`,
        table:{head:["Count","AM","PM"],rows:[["All students",F(n),F(n)],["Notebook",F(a),F(A)],["Ruler",F(b),F(B)],["Both",F(k),"$m$"]]},
        parts:[
          P(T`The student is chosen from the morning group. Find $\mathrm{P}(B\mid A)$.`,2,ans.frac(k,a),
            T`Only students with a notebook are considered. Of the ${F(a)} who brought a notebook, ${F(k)} also brought a ruler. The probability is ${F(k,a)}.`),
          P(T`Find the smallest possible value of $m$.`,2,ans.int(lo),
            T`The number of afternoon students who brought neither is $${n}-${A}-${B}+m$. This must be non-negative, and $m$ cannot be negative. The lower bound is ${F(lo)}.`),
          P(T`The student is now chosen from the two groups combined. Find the value of $m$ for which $A$ and $B$ would be independent. Give this value even if it is not possible for the numbers in the table.`,2,ans.int(required),
            T`In the combined group, each event has probability $\dfrac{1}{2}$. Independence needs $\mathrm{P}(A\cap B)=\dfrac{1}{4}$. That is ${F(n/2)} students with both, so $m=${n/2}-${k}=${required}$.`),
          possible
            ?P(T`Let $m=${j}$. For the morning group and for the afternoon group, compare $\mathrm{P}(B\mid A)$ with $\mathrm{P}(B)$. Which statement is true?`,2,choose(rng,tableSign,[
              O("below",T`$\mathrm{P}(B\mid A)<\mathrm{P}(B)$ in both groups.`),O("above",T`$\mathrm{P}(B\mid A)>\mathrm{P}(B)$ in both groups.`),
              O("mixed",T`$\mathrm{P}(B\mid A)<\mathrm{P}(B)$ in one group and $\mathrm{P}(B\mid A)>\mathrm{P}(B)$ in the other.`)]),
              T`Morning: compare ${F(k,a)} with ${F(b,n)}. Afternoon: compare ${F(j,A)} with ${F(B,n)}. In each group, the conditional probability is ${tableSign} $\mathrm{P}(B)$, even though the events are independent when the two groups are combined.`)
            :P(T`This value of $m$ is not possible. Let $m$ be the possible value closest to it. For the two groups combined, how does $\mathrm{P}(A\cap B)$ compare with $\mathrm{P}(A)\mathrm{P}(B)$?`,2,
              choose(rng,tableSign,compare(T`$\mathrm{P}(A)\mathrm{P}(B)$`)),
              T`The smallest possible value of $m$ is ${F(lo)}, so the closest possible value is ${F(j)}. The combined probability ${F(k+j,2*n)} is above $\dfrac{1}{4}$. No possible value of $m$ gives independence.`),
          P(T`A third group joins the club. Its numbers are exactly the same as those of the morning group, and $m=${j}$ for the afternoon group. The student is chosen from all three groups combined. Find $\mathrm{P}(A\cap B)$.`,2,ans.frac(2*k+j,3*n),
            T`Two groups have the morning numbers and one has the afternoon numbers: ${F(2*k+j)} students with both out of ${F(3*n)} in total.`),
          P(T`For all three groups combined, how does this probability compare with $\mathrm{P}(A)\mathrm{P}(B)$?`,2,
            choose(rng,doubled<0?"below":doubled>0?"above":"equal",compare(T`$\mathrm{P}(A)\mathrm{P}(B)$`)),
            T`Multiply ${F(2*a+A,3*n)} by ${F(2*b+B,3*n)} to get ${F((2*a+A)*(2*b+B),(3*n)**2)}. Compare this with $\mathrm{P}(A\cap B)$, which is ${F(2*k+j,3*n)}.`)
        ]};
    }
  });

  // Denominator 64 clears all quarters exactly, including decision-boundary ties.
  const vol64=(L,W,t)=>t*(4*L-2*t)*(4*W-2*t);
  const net=(L,W,h)=>{
    const line=(from,to,label,side)=>({type:"line",from,to,label,side});
    return {
      alt:`A ${L} cm by ${W} cm rectangle with equal squares of side x removed from its four corners. Dashed lines bound the base. The four remaining strips, each of width x, fold up to make sides of height x.`,
      shapes:[
        {type:"polygon",points:[[h,0],[L-h,0],[L-h,h],[L,h],[L,W-h],[L-h,W-h],[L-h,W],[h,W],[h,W-h],[0,W-h],[0,h],[h,h]]},
        {type:"polygon",dashed:true,points:[[h,h],[L-h,h],[L-h,W-h],[h,W-h]]},
        line([0,-3],[L,-3],L+" cm",-1),line([L+3,0],[L+3,W],W+" cm",-1),
        line([0,h],[h,h],"x",-1),line([h,W-h],[h,W],"x",1)
      ]
    };
  };
  const presets=(()=>{
    const cases={same:[],different:[],tie:[]};
    for(let W=12;W<=48;W++) for(let L=W+2;L<=64;L++) for(const e of [1,2]){
      const ranges=[];
      for(let d=1;4*d+e<2*W;d++) {
        const low=vol64(L,W,4*d-e), high=vol64(L,W,4*d+e);
        ranges.push({d,low,high,worst:Math.min(low,high),nominal:vol64(L,W,4*d)});
      }
      const top=Math.max(...ranges.map(r=>r.worst));
      const winners=ranges.filter(r=>r.worst===top);
      const ideal=(L+W-Math.sqrt(L*L-L*W+W*W))/6,rounded=Math.round(ideal);
      const mode=winners.length>1?"tie":winners[0].d===rounded?"same":"different";
      if (ranges.length>2 && rounded>=2 && rounded<ranges.length && winners.every(r=>Math.abs(r.d-rounded)<=1))
        cases[mode].push({L,W,e,rounded,mode});
    }
    return cases;
  })();
  register({type:"t3-cw5-tray-guarantee",home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],
    syllabus:["3.1","5.7"],skills:geoSkills,unknown:"optimize-tray-for-cutting-tolerance",representation:"diagram",
    format:"value",levels:[5],calculator:true,title:"Choose the setting that gives the greatest guaranteed volume",
    build({rng}){
      const mode=rng.pick(["same","different","tie"]),{L,W,e,rounded}=rng.pick(presets[mode]);
      const ds=[rounded-1,rounded,rounded+1],curve=x=>x*(L-2*x)*(W-2*x);
      const rows=ds.map(d=>{
        const low=vol64(L,W,4*d-e),high=vol64(L,W,4*d+e);
        return {d,low,high,worst:Math.min(low,high)};
      });
      const top=Math.max(...rows.map(r=>r.worst)),best=rows.filter(r=>r.worst===top).map(r=>r.d);
      const examined=rows[rng.int(0,2)], side=examined.low===examined.high?"both":examined.low<examined.high?"low":"high";
      const testVol=top+64*rng.pick([-1,0,1]),passes=rows.filter(r=>r.worst>=testVol).map(r=>r.d);
      const word=list=>list.length===0?"None of the settings":list.length===3?"All three settings":list.map(d=>F(d)).join(" and ")+" cm";
      const sets=[[],[ds[0]],[ds[1]],[ds[2]],[ds[0],ds[1]],[ds[1],ds[2]],[ds[0],ds[2]],ds];
      const options=(correct,wrong)=>[correct,...wrong].map(list=>O(list.join(","),word(list)));
      const choices=(correct,other)=>choose(rng,correct.join(","),options(correct,other));
      const dist=(items,correct)=>items.filter(vals=>vals.join(",")!==correct.join(",")).slice(0,3);
      return {params:{mode,L,W,e,rounded,ds,examined:examined.d,testVol},graph:net(L,W,rounded),
        stem:T`An open tray is made from a rectangle of card measuring ${F(L)} cm by ${F(W)} cm. A machine cuts a square of side $x$ cm from each corner, and the four sides are then folded up. The machine can be set to $d$ cm, where $d$ is ${F(ds[0])}, ${F(ds[1])} or ${F(ds[2])}. For each setting, the value of $x$ is the same for all four squares and can be any value from $d-${e/4}$ to $d+${e/4}$, inclusive. The guaranteed volume for a setting is the smallest volume that the tray can have at that setting.`,
        parts:[
          P(T`Find the volume of the tray, in $\mathrm{cm}^3$, when $x=${rounded}$.`,2,ans.int(curve(rounded)),
            T`The height is $x$. A length of $2x$ is removed from each side of the rectangle, so the base is $(${L}-2x)$ cm by $(${W}-2x)$ cm. The volume is $V(x)=x(${L}-2x)(${W}-2x)$.`),
          P(T`The value of $x$ must satisfy $0<x<${W/2}$. The smallest volume for any setting always occurs at the smallest or the greatest possible value of $x$ for that setting. Which statement explains this?`,3,
            choose(rng,"peak",[
              O("peak","The volume increases to a single maximum and then decreases."),
              O("line","The volume changes at a constant rate as the cut size changes."),
              O("trough","The volume decreases to a single minimum and then increases.")]),
            T`Differentiate to get $V'(x)=12x^2-4(${L}+${W})x+${L}\times${W}$. A graph or the first derivative shows one turning point for $0<x<${W/2}$, which is a maximum.`,
            T`The derivative is positive at $0$ and negative at $${W/2}$. An upward-opening quadratic therefore crosses zero exactly once between them, going from positive to negative. On any allowed interval the minimum is at one of its endpoints.`),
          P(T`The machine is set to ${F(examined.d)} cm. Which value of $x$ gives the smallest volume?`,2,
            choose(rng,side,[
              O("low",D(examined.d-e/4)+" cm"),O("high",D(examined.d+e/4)+" cm"),O("both","Both the smallest and the greatest possible values"),
              O("centre",F(examined.d)+" cm")]),
            T`At the smallest value of $x$ the volume is ${D(examined.low/64)} $\mathrm{cm}^3$. At the greatest value of $x$ it is ${D(examined.high/64)} $\mathrm{cm}^3$. Compare these two volumes.`),
          P(T`Which setting or settings give the greatest guaranteed volume?`,3,choices(best,dist([...ds.map(d=>[d]),ds,[],[ds[0],ds[1]],[ds[1],ds[2]],[ds[0],ds[2]]],best)),
            ...rows.map(r=>T`At ${F(r.d)} cm the guaranteed volume is ${D(r.worst/64)} $\mathrm{cm}^3$ (the smaller of the two endpoint volumes).`)),
          P(T`Every tray must have a volume of at least ${D(testVol/64)} $\mathrm{cm}^3$. Which setting or settings can be used?`,3,
            choices(passes,dist(sets,passes)),
            T`Compare each exact guaranteed volume with ${D(testVol/64)} $\mathrm{cm}^3$. A setting can be used if its guaranteed volume is equal to this value.`,
            passes.length===0?"No setting can be used.":T`The settings that can be used are: ${word(passes)}.`)
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
