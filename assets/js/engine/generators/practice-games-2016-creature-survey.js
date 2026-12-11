/* Original AA Practice model inspired by location-based creature encounters. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m;
  const F=(n,d=1)=>M(fmt.frac(n,d)), P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const fixtures=[[],[],[]];
  for(let s=1;s<=19;s++)for(let a=1;a<=9;a++)for(let b=1;b<=9;b++){
    if(a===b)continue;
    const i=s*a,j=(20-s)*b;
    fixtures[i===j?1:i<j?0:2].push({s,a,b});
  }
  const specs=[
    ["encounter-joint",2,"Creature survey: find both conditions",["SL4.11.multiplication-rule"]],
    ["recover-location",4,"Creature survey: reverse the condition",["SL4.11.conditional-formula","SL4.11.reverse-conditional","SL4.11.multiplication-rule"]],
    ["rebalance-survey",5,"Creature survey: set the route mix",["SL4.11.conditional-formula","SL4.11.reverse-conditional","SL4.11.multiplication-rule"]]
  ];
  for(const [unknown,level,title,skills] of specs)register({
    type:"t4-games-2016-creature-survey",home:"aa-sl",syllabus:["4.11"],skills,unknown,title,representation:"table",
    // Keep category counts exact when comparing tied and unequal joint probabilities.
    levels:[level],calculator:level>=4,niceOk:level===4,format:"value",
    build({rng}){
      const {s,a,b}=rng.pick(fixtures[rng.int(0,2)]),pa=s*a,pb=(20-s)*b,rare=pa+pb;
      let stem="A location game records each encounter in one of two places: a park or a plaza. The rare-encounter rate tells you the probability of finding a rare creature if you already know the place. “Share” is the fraction of all encounters at that place. An encounter is selected at random from the survey.";
      const table={head:["Place","Share","Rare rate"],rows:[
        ["Park",M(fmt.pct(5*s)),M(fmt.pct(5*a))],
        ["Plaza",M(fmt.pct(5*(20-s))),M(fmt.pct(5*b))]
      ]};
      const mult=(p,r,n)=>M(fmt.frac(p,20)+"\\times"+fmt.frac(r,20)+"="+fmt.frac(n,400));
      const total=P("In the original survey, find the probability that the selected encounter is rare.",2,ans.frac(rare,400),
        "The park contributes "+mult(s,a,pa)+" and the plaza contributes "+mult(20-s,b,pb)+".",
        "Add these alternatives: "+M(fmt.frac(pa,400)+"+"+fmt.frac(pb,400)+"="+fmt.frac(rare,400))+".");
      let parts, target, N;
      if(level===2)parts=[
        P("Find the probability that the selected encounter is both in a park and rare.",2,ans.frac(pa,400),"Multiply the share at the park and the rare rate within that share: "+mult(s,a,pa)+"."),
        P("Find the probability that the selected encounter is both in a plaza and not rare.",2,ans.frac((20-s)*(20-b),400),
          "At the plaza the chance of a non-rare encounter is "+F(20-b,20)+".",
          "Multiply by the plaza’s share of all encounters: "+mult(20-s,20-b,(20-s)*(20-b))+".")];
      if(level===4){
        const outcome=pa>pb?0:pa<pb?1:2;
        const opts=["Park","Plaza","Both places are equally likely."].map((text,value)=>({text,value}));
        parts=[total,
          P("You are told the selected encounter is rare. Find the probability it came from a park.",3,ans.frac(pa,rare),
            "Only rare encounters are now in the denominator.",
            "Divide the park’s rare contribution by the overall rare probability: "+M(fmt.frac(pa,400)+"\\div"+fmt.frac(rare,400)+"="+fmt.frac(pa,rare))+"."),
          P("Which is the likelier place of origin for a rare encounter?",1,ans.choice(rng,opts[outcome],opts.filter((_,i)=>i!==outcome)),
            "Compare the contributions "+F(pa,400)+" and "+F(pb,400)+", not the two local rates alone.")];
      }
      if(level===5){
        N=rng.int(8,24);
        target=rng.pick([[1,2],[2,3],[3,5],[3,4],[4,5]]);
        const [p,q]=target, den=(q-p)*a+p*b, cut=N*p*b, min=Math.ceil(cut/den);
        stem+=" In a new survey, exactly "+M(N)+" encounters will be recorded. The organiser can choose how many to record at each place. The rare rates stay the same as in the table.";
        parts=[total,
          P("Among rare encounters in the new survey, the organiser wants at least "+F(p,q)+" to come from a park (as a conditional probability). What is the smallest whole number of the "+M(N)+" encounters that must be recorded at a park?",4,ans.int(min),
            "With "+M("x")+" park encounters, there are "+M(N+"-x")+" plaza encounters.",
            "The conditional probability is "+M("\\dfrac{"+fmt.coef(a,"x")+"}{"+fmt.coef(a,"x")+"+"+fmt.coef(b,"("+N+"-x)")+"}")+". Compare it with "+F(p,q)+".",
            "The denominator is positive. Multiplying and collecting terms gives "+M(fmt.coef(den,"x")+"\\geq "+fmt.num(cut))+", so round the bound "+F(cut,den)+" up to the nearest whole number: "+M(min)+"."),
          P("With that smallest whole-number park count, find the actual conditional probability (park given rare).",2,ans.frac(a*min,a*min+b*(N-min)),
            "Substitute "+M("x="+min)+" into the conditional probability: "+F(a*min,a*min+b*(N-min))+"."),
          P("Does this conditional probability hit the target exactly?",1,ans.choice(rng,
            {value:cut%den===0?0:1,text:cut%den===0?"Yes, it equals the target.":"No, it is above the target."},
            [{value:cut%den===0?1:0,text:cut%den===0?"No, it is above the target.":"Yes, it equals the target."},{value:2,text:"No, it is below the target."}]),
            "At the smallest count, either the threshold "+F(cut,den)+" was a whole number or the count had to be rounded up. The actual probability is "+F(a*min,a*min+b*(N-min))+".")];
      }
      return {stem,table,parts,params:{s,a,b,N,target}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
