/* Original AA HL Practice model inspired by a fighting-game tournament bracket. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m;
  const F=(n,d=1)=>M(fmt.frac(n,d)), P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const fact=n=>{let k=1;while(n>1)k*=n--;return k;};
  const relation=k=>k===0?"the same half as":"the opposite half to";
  const specs=[
    ["open-bracket-slots",2,"Knockout bracket: place two qualifiers",["AHL1.10.permutations","AHL1.10.restricted-arrangements"]],
    ["three-qualifier-placement",4,"Knockout bracket: combine two placement rules",["AHL1.10.multiplication-addition","AHL1.10.restricted-arrangements","AHL1.10.probability-by-counting"]],
    ["compare-bracket-policies",5,"Knockout bracket: compare seeding policies",["AHL1.10.multiplication-addition","AHL1.10.restricted-arrangements","AHL1.10.probability-by-counting","SL4.11.conditional-formula"]]
  ];
  for(const [unknown,level,title,skills] of specs)register({
    type:"t1-games-2018-bracket",home:"aa-hl",syllabus:level===5?["1.10","4.11"]:["1.10"],skills,unknown,title,representation:"table",
    levels:[level],calculator:level>=4,format:"value",
    build({rng}){
      // The comparison level needs two free slots with A, and D in the same half as C, or a policy probability is trivial.
      const n=rng.int(level===5?4:3,8),relB=rng.int(0,1),relC=rng.int(0,1),relD=level===5?0:rng.int(0,1),cap=rng.int(1,n-1),flip=rng.bool();
      const f=2*n, A=flip?"upper":"lower";
      const table={head:["Half","Open slots (labels)"],rows:[
        ["Upper",M("\\mathrm{U}_1")+" to "+M("\\mathrm{U}_{"+n+"}")],
        ["Lower",M("\\mathrm{L}_1")+" to "+M("\\mathrm{L}_{"+n+"}")]
      ]};
      const tail=m=>M(m+"!");
      let stem="A knockout tournament has the labelled open first-round slots shown in the table. There is one qualifier per open slot and each qualifier is assigned once. All possible assignments are equally likely before rules are applied.";
      stem+=level===5 ? " A, B, C, D and E are five distinct qualifiers in both policies." : " A, B, C and D are four different qualifiers.";
      let parts;
      if(level===2){
        stem+=" A has already been placed in the "+A+" half. B must go in "+relation(relB)+" A, with a slot number at most "+M(cap)+". A’s slot number is "+M(relC===0?cap:cap+1)+".";
        const r=cap-Number(relB===0&&relC===0), spare=f-2;
        parts=[
          P("How many slots satisfy B’s rule?",1,ans.int(r),
            "There are "+M(cap)+" slots in the required half numbered at most "+M(cap)+". "+(r<cap?"Remove A’s already occupied slot.":"A has not used any of those slots.")),
          P("How many whole-bracket assignments satisfy this rule, keeping A fixed?",3,ans.int(r*fact(spare)),
            "For each allowed slot for B, the other "+M(spare)+" qualifiers can be permuted in "+tail(spare)+" ways.",
            "Multiply: "+M(r+"\\times"+spare+"! = "+fmt.num(r*fact(spare)))+".")];
      }
      if(level===4){
        stem+=" B must go in "+relation(relB)+" A. C must go in "+relation(relC)+" B.";
        if(flip)stem+=" A must start in the upper half.";
        const allowedA=flip?n:f;
        const b=n-Number(relB===0), c=n-Number(relC===0)-Number(relB===relC), ways=allowedA*b*c*fact(f-3);
        parts=[
          P("Once A has been assigned, how many slots are available to B under the rule?",1,ans.int(b),
            "Pick B’s required half, and remove A’s slot only if it is in that half. This leaves "+M(b)+" slots."),
          P("How many whole-bracket assignments satisfy both rules?",3,ans.int(ways),
            "There are "+M(allowedA)+" choices for A and "+M(b)+" for B. C’s required half has "+M(c)+" free slots after removing any already used there.",
            "The other "+M(f-3)+" qualifiers can fill the unused slots in any order: "+M(allowedA+"\\times"+b+"\\times"+c+"\\times"+(f-3)+"! = "+fmt.num(ways))+"."),
          P("What is the probability an unrestricted random assignment satisfies both rules?",2,ans.frac(ways,fact(f)),
            "The total number of assignments without rules is "+tail(f)+", so the probability is "+F(ways,fact(f))+".")];
      }
      if(level===5){
        stem+=" Both policies require D to be in "+relation(relD)+" C. Policy One places A and B in the same half. Policy Two places them in opposite halves and puts E in "+relation(relB)+" A. Within each policy, choose uniformly from assignments that meet its rules.";
        const calc=rb=>{
          const available=rb===0?[n-2,n]:relB===0?[n-2,n-1]:[n-1,n-2];
          const aCount=available.map((k,i)=>k*(available[i^relD]-Number(relD===0)));
          return {available,aCount,den:aCount[0]+aCount[1],num:aCount[relC]};
        };
        const p=calc(0),q=calc(1),choices=f*(n-1)*p.den*fact(f-4);
        const allChoice=[
          {value:0,text:"Policy One."},{value:1,text:"Policy Two."},{value:2,text:"The two policies give the same probability."}
        ];
        const which=p.num*q.den>q.num*p.den?0:p.num*q.den<q.num*p.den?1:2;
        const want="C is in "+relation(relC)+" A";
        const explain=(z,nm)=>[
          "Name the halves ‘with A’ and ‘without A’. Under "+nm+" they have "+M(z.available[0])+" and "+M(z.available[1])+" slots left after placing "+(nm==="Policy Two"?"A, B and E.":"A and B."),
          "Place C first. If C is with A, the C–D rule allows "+M(z.aCount[0])+" ordered placements of C and D; if C is without A, it allows "+M(z.aCount[1])+".",
          "The other qualifiers’ placements cancel, giving "+F(z.num,z.den)+"."
        ];
        parts=[
          P("How many whole-bracket assignments are allowed by Policy One?",3,ans.int(choices),
            "Place A and B first: "+M(f)+" slots for A, then "+M(n-1)+" in the same half for B.",
            "The available halves have "+M(p.available[0])+" and "+M(p.available[1])+" slots. Placing C and D in their required relationship gives "+M(p.aCount[0]+"+"+p.aCount[1]+"="+p.den)+" possibilities.",
            "Multiply by "+tail(f-4)+" for the other qualifiers: "+M(f+"\\times"+(n-1)+"\\times"+p.den+"\\times"+(f-4)+"! = "+fmt.num(choices))+"."),
          P("Under Policy One, what is the probability that "+want+"?",3,ans.frac(p.num,p.den),...explain(p,"Policy One")),
          P("Under Policy Two, what is the probability that "+want+"?",3,ans.frac(q.num,q.den),...explain(q,"Policy Two")),
          P("Which policy makes it more likely that "+want+"?",1,ans.choice(rng,allChoice[which],allChoice.filter((_,i)=>i!==which)),
            "Compare "+F(p.num,p.den)+" under Policy One with "+F(q.num,q.den)+" under Policy Two.")];
      }
      return {stem,table,parts,params:{n,relB,relC,relD,cap,flip}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
