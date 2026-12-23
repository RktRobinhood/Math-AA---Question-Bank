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
    ["compare-bracket-policies",5,"Knockout bracket: compare two policies",["AHL1.10.multiplication-addition","AHL1.10.restricted-arrangements","AHL1.10.probability-by-counting","SL4.11.conditional-formula"]]
  ];
  for(const [unknown,level,title,skills] of specs)register({
    type:"t1-games-2018-bracket",home:"aa-hl",syllabus:level===5?["1.10","4.11"]:["1.10"],skills,unknown,title,representation:"table",
    levels:[level],calculator:level>=4,format:"value",
    build({rng}){
      // The comparison level needs two free slots with A, and D in the same half as C, or a policy probability is trivial.
      const n=rng.int(level===5?4:3,8),relB=rng.int(0,1),relC=rng.int(0,1),relD=level===5?0:rng.int(0,1),cap=rng.int(1,n-1),flip=rng.bool();
      const f=2*n, A=flip?"upper":"lower";
      const table={head:["Half","Open slots"],rows:[
        ["Upper",M("\\mathrm{U}_1")+" to "+M("\\mathrm{U}_{"+n+"}")],
        ["Lower",M("\\mathrm{L}_1")+" to "+M("\\mathrm{L}_{"+n+"}")]
      ]};
      const tail=m=>M(m+"!");
      let stem="The table shows the open first-round slots in a knockout tournament. Each open slot is filled by one qualifier, and the number of qualifiers is equal to the number of open slots.";
      stem+=level===5 ? " A, B, C, D and E are five of the qualifiers." : level===2 ? " A and B are two of the qualifiers." : " A, B and C are three of the qualifiers.";
      let parts;
      if(level===2){
        stem+=" A has already been placed in slot number "+M(relC===0?cap:cap+1)+" of the "+A+" half. B must go in "+relation(relB)+" A, in a slot with number at most "+M(cap)+".";
        const r=cap-Number(relB===0&&relC===0), spare=f-2;
        parts=[
          P("Find the number of slots in which B can be placed.",1,ans.int(r),
            "There are "+M(cap)+" slots in the required half numbered at most "+M(cap)+". "+(r<cap?"Remove A’s already occupied slot.":"A has not used any of those slots.")),
          P("Find the number of ways to place B and all the remaining qualifiers so that this rule is satisfied.",3,ans.int(r*fact(spare)),
            "For each allowed slot for B, the other "+M(spare)+" qualifiers can be permuted in "+tail(spare)+" ways.",
            "Multiply: "+M(r+"\\times"+spare+"! = "+fmt.num(r*fact(spare)))+".")];
      }
      if(level===4){
        stem+=" B must go in "+relation(relB)+" A. C must go in "+relation(relC)+" B.";
        if(flip)stem+=" A must start in the upper half.";
        const allowedA=flip?n:f;
        const b=n-Number(relB===0), c=n-Number(relC===0)-Number(relB===relC), ways=allowedA*b*c*fact(f-3);
        parts=[
          P("After A has been placed, find the number of slots in which B can be placed.",1,ans.int(b),
            "Count the slots in the half where B must go, and remove A’s slot only if it is in that half. This leaves "+M(b)+" slots."),
          P("Find the number of ways to place all the qualifiers so that all the rules are satisfied.",3,ans.int(ways),
            "There are "+M(allowedA)+" choices for A and "+M(b)+" for B. C’s required half has "+M(c)+" free slots after removing any already used there.",
            "The other "+M(f-3)+" qualifiers can fill the unused slots in any order: "+M(allowedA+"\\times"+b+"\\times"+c+"\\times"+(f-3)+"! = "+fmt.num(ways))+"."),
          P("All the qualifiers are placed at random, without using the rules. Find the probability that all the rules are satisfied.",2,ans.frac(ways,fact(f)),
            "The total number of ways to place the qualifiers without rules is "+tail(f)+", so the probability is "+F(ways,fact(f))+".")];
      }
      if(level===5){
        stem+=" The organisers can use one of two policies. In both policies, D must be in "+relation(relD)+" C. In Policy One, A and B must be in the same half. In Policy Two, A and B must be in opposite halves, and E must be in "+relation(relB)+" A. In each policy, all the ways to place the qualifiers that satisfy its rules are equally likely.";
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
          "Place C, then D. If C is in the half with A, there are "+M(z.aCount[0])+" ways to place C and D. If C is in the half without A, there are "+M(z.aCount[1])+" ways.",
          "The number of ways to place the other qualifiers cancels, giving "+F(z.num,z.den)+"."
        ];
        parts=[
          P("Find the number of ways to place all the qualifiers in Policy One.",3,ans.int(choices),
            "Place A and B first: "+M(f)+" slots for A, then "+M(n-1)+" in the same half for B.",
            "The available halves have "+M(p.available[0])+" and "+M(p.available[1])+" slots. Placing C and D so that their rule is satisfied gives "+M(p.aCount[0]+"+"+p.aCount[1]+"="+p.den)+" possibilities.",
            "Multiply by "+tail(f-4)+" for the other qualifiers: "+M(f+"\\times"+(n-1)+"\\times"+p.den+"\\times"+(f-4)+"! = "+fmt.num(choices))+"."),
          P("In Policy One, find the probability that "+want+".",3,ans.frac(p.num,p.den),...explain(p,"Policy One")),
          P("In Policy Two, find the probability that "+want+".",3,ans.frac(q.num,q.den),...explain(q,"Policy Two")),
          P("In which policy is it more likely that "+want+"?",1,ans.choice(rng,allChoice[which],allChoice.filter((_,i)=>i!==which)),
            "Compare "+F(p.num,p.den)+" under Policy One with "+F(q.num,q.den)+" under Policy Two.")];
      }
      return {stem,table,parts,params:{n,relB,relC,relD,cap,flip}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
