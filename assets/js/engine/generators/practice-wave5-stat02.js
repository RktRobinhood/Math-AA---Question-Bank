/* AA SL Wave 5: infer a hidden source when a binomial count is incompletely reported. */
(function(root){
  "use strict";
  const {register,ans}=root.QBEngine,T=String.raw;
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text)=>({value,text});
  const pick=(rng,key,os)=>ans.choice(rng,os.find(o=>o.value===key),os.filter(o=>o.value!==key),os.length);
  const F=n=>ans.int(n).display;
  const N=n=>ans.sf(n,3).display;
  const skills=["SL4.8.exact-probability","SL4.8.cumulative-probability","SL4.11.conditional-formula","SL4.11.reverse-conditional"];
  register({type:"t4-cw5-switch-reports",home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],
    syllabus:["4.8","4.11"],skills,unknown:"source-inference-from-two-binomial-reports",representation:"words",format:"value",
    levels:[5],calculator:true,title:"How does the wording of a report change the odds?",
    build({rng}){
      const n=rng.int(4,9), a=rng.pick([.1,.2,.3]), b=rng.pick([.4,.5,.6,.7,.8]), q=rng.pick([.25,.4,.5,.65,.75]);
      const exact=p=>n*p*(1-p)**(n-1), any=p=>1-(1-p)**n;
      const likelihoods=[[exact(a),exact(b)],[any(a),any(b)]];
      const posterior=(prior,[x,y])=>prior*x/(prior*x+(1-prior)*y);
      const posts=likelihoods.map(pair=>posterior(q,pair));
      const rule=rng.int(0,1), mode=rng.pick(["same-policy","switch-report","other-neutral"]);
      const phrase=["exactly one switch clicked twice","at least one switch clicked twice"];
      const prior=i=>likelihoods[i][1]/(likelihoods[i][0]+likelihoods[i][1]);
      let final;
      if(mode==="same-policy"){
        final=P("Is there one probability of choosing box A for which the two boxes are equally likely after either of the two reports?",3,
          pick(rng,"no",[O("no","No. The two reports need different probabilities of choosing box A."),O("even","Yes. The probability of choosing box A is $0.5$."),O("same","Yes. It is the probability found in part (d).")]),
          T`The two boxes are equally likely when the probability of choosing box A is ${N(prior(0))} for the first report and ${N(prior(1))} for the second. These are different, so no value works for both reports.`);
      }else if(mode==="switch-report"){
        const post=posterior(prior(rule),likelihoods[1-rule]);
        final=P(T`The probability of choosing box A is the value found in part (d). The report says “${phrase[1-rule]}” instead. Find the probability that box A was chosen.`,3,ans.sf(post,3),
          T`Keep the same initial box-selection probabilities, but use the likelihoods for the other report. Divide the weighted probability for box A by the total for both boxes to get ${N(post)}.`);
      }else{
        final=P(T`Find the probability of choosing box A for which boxes A and B are equally likely after the report “${phrase[1-rule]}”.`,3,ans.sf(prior(1-rule),3),
          T`Use the likelihoods for the other report. Set the two weighted probabilities equal and solve for the initial probability, giving ${N(prior(1-rule))}.`);
      }
      return {params:{n,a,b,q,rule,mode},stem:T`A tester chooses one box, A or B, and presses each of ${F(n)} switches from that box once. Each switch can click twice on one press. The probabilities of a double click are $${a}$ in box A and $${b}$ in box B. Once the box is chosen, the switches click independently. The probability of choosing box A is $${q}$. The tester then writes a report about the double clicks, without saying which box was chosen. Give all probabilities to three significant figures.`,
        parts:[
          P("Given that box A was chosen, find the probability that exactly one switch clicked twice.",2,ans.sf(likelihoods[0][0],3),
            T`Use the binomial probability of one success in ${F(n)} trials at probability $${a}$. It is ${N(likelihoods[0][0])}.`),
          P("The report says “exactly one switch clicked twice”. Find the probability that box A was chosen.",3,ans.sf(posts[0],3),
            T`The likelihoods of the report given each box are ${N(likelihoods[0][0])} and ${N(likelihoods[0][1])}. Multiply by the initial box probabilities. Divide the weighted result for box A by the sum of the two weighted results to get ${N(posts[0])}.`),
          P("Instead, the report says “at least one switch clicked twice”. Find the probability that box A was chosen.",3,ans.sf(posts[1],3),
            T`For each box, subtract its binomial probability of zero double clicks from one. The resulting likelihoods are ${N(likelihoods[1][0])} and ${N(likelihoods[1][1])}. Combine them with the same initial box probabilities to get ${N(posts[1])}.`),
          P(T`The probability of choosing box A is now changed. Find its new value if boxes A and B are equally likely after the report “${phrase[rule]}”.`,3,ans.sf(prior(rule),3),
            T`Write the initial probability as $r$. Multiply each report likelihood by its box-selection probability, $r$ or $1-r$. Equate the two products and solve for $r$. This gives ${N(prior(rule))}.`),
          final
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
