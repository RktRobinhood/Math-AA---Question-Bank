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
    ["rebalance-survey",5,"Creature survey: plan a new survey",["SL4.11.conditional-formula","SL4.11.reverse-conditional","SL4.11.multiplication-rule"]]
  ];
  for(const [unknown,level,title,skills] of specs)register({
    type:"t4-games-2016-creature-survey",home:"aa-sl",syllabus:["4.11"],skills,unknown,title,representation:"table",
    // Keep category counts exact when comparing tied and unequal joint probabilities.
    levels:[level],calculator:level>=4,niceOk:level===4,format:"value",
    build({rng}){
      const {s,a,b}=rng.pick(fixtures[rng.int(0,2)]),pa=s*a,pb=(20-s)*b,rare=pa+pb;
      let stem="In a location-based game, players meet creatures in parks and in plazas. Each meeting is called an encounter, and some of the creatures are rare. The table shows the results of a survey of encounters. One encounter is selected at random from the survey.";
      const table={head:["Place","Percentage of all encounters","Percentage of encounters here that are rare"],rows:[
        ["Park",M(fmt.pct(5*s)),M(fmt.pct(5*a))],
        ["Plaza",M(fmt.pct(5*(20-s))),M(fmt.pct(5*b))]
      ]};
      const mult=(p,r,n)=>M(fmt.frac(p,20)+"\\times"+fmt.frac(r,20)+"="+fmt.frac(n,400));
      const total=P("Find the probability that the selected encounter is rare.",2,ans.frac(rare,400),
        "For a park: "+mult(s,a,pa)+". For a plaza: "+mult(20-s,b,pb)+".",
        "Add these probabilities: "+M(fmt.frac(pa,400)+"+"+fmt.frac(pb,400)+"="+fmt.frac(rare,400))+".");
      let parts, target, N;
      if(level===2)parts=[
        P("Find the probability that the selected encounter was in a park and was rare.",2,ans.frac(pa,400),"Multiply the probability of a park by the probability that an encounter in a park is rare: "+mult(s,a,pa)+"."),
        P("Find the probability that the selected encounter was in a plaza and was not rare.",2,ans.frac((20-s)*(20-b),400),
          "In a plaza, the probability that an encounter is not rare is "+F(20-b,20)+".",
          "Multiply by the probability of a plaza: "+mult(20-s,20-b,(20-s)*(20-b))+".")];
      if(level===4){
        const outcome=pa>pb?0:pa<pb?1:2;
        const opts=["In a park.","In a plaza.","Both places are equally likely."].map((text,value)=>({text,value}));
        parts=[total,
          P("Given that the selected encounter is rare, find the probability that it was in a park.",3,ans.frac(pa,rare),
            "Only the rare encounters are now possible.",
            "Divide the probability of a rare encounter in a park by the probability of a rare encounter: "+M(fmt.frac(pa,400)+"\\div"+fmt.frac(rare,400)+"="+fmt.frac(pa,rare))+"."),
          P("Where is a rare encounter more likely to have been?",1,ans.choice(rng,opts[outcome],opts.filter((_,i)=>i!==outcome)),
            "Compare the probabilities "+F(pa,400)+" for a rare encounter in a park and "+F(pb,400)+" for a rare encounter in a plaza. Do not compare only the last column of the table.")];
      }
      if(level===5){
        N=rng.int(8,24);
        target=rng.pick([[1,2],[2,3],[3,5],[3,4],[4,5]]);
        const [p,q]=target, den=(q-p)*a+p*b, cut=N*p*b, min=Math.ceil(cut/den);
        stem+=" The organiser then plans a new survey of exactly "+M(N)+" encounters and can choose how many of them are in a park. The percentages of encounters that are rare stay the same as in the table.";
        parts=[total,
          P("The organiser wants the probability that a rare encounter in the new survey is in a park to be at least "+F(p,q)+". Find the smallest number of the "+M(N)+" encounters that must be in a park.",4,ans.int(min),
            "With "+M("x")+" park encounters, there are "+M(N+"-x")+" plaza encounters.",
            "The conditional probability is "+M("\\dfrac{"+fmt.coef(a,"x")+"}{"+fmt.coef(a,"x")+"+"+fmt.coef(b,"("+N+"-x)")+"}")+". Compare it with "+F(p,q)+".",
            "The denominator is positive. Multiplying and collecting terms gives "+M(fmt.coef(den,"x")+"\\geq "+fmt.num(cut))+", so round "+F(cut,den)+" up to a whole number, if needed: "+M(min)+"."),
          P("With this number of encounters in a park, find the exact probability that a rare encounter in the new survey is in a park.",2,ans.frac(a*min,a*min+b*(N-min)),
            "Substitute "+M("x="+min)+" into the conditional probability: "+F(a*min,a*min+b*(N-min))+"."),
          P("Is this probability exactly equal to the "+F(p,q)+" that the organiser wants?",1,ans.choice(rng,
            {value:cut%den===0?0:1,text:cut%den===0?"Yes, it is equal.":"No, it is greater."},
            [{value:cut%den===0?1:0,text:cut%den===0?"No, it is greater.":"Yes, it is equal."},{value:2,text:"No, it is less."}]),
            "It is equal only if "+F(cut,den)+", found in part (b), is a whole number and was not rounded up. The probability is "+F(a*min,a*min+b*(N-min))+".")];
      }
      return {stem,table,parts,params:{s,a,b,N,target}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
