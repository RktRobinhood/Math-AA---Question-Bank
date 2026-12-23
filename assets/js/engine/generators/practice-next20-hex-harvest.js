/* Original classroom game. Inspiration: https://www.catan.com/understand-catan/game-rules */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const ways=t=>6-Math.abs(7-t);
  const routes=[];
  for(let a=2;a<=11;a++)for(let b=a+1;b<=12;b++)for(let c=2;c<=12;c++){
    const w=ways(c);
    if(ways(a)+ways(b)===2*w) routes.push({a,b,c,w});
  }
  const modes=[
    ["count-harvest-rolls",1,["4.5"],["SL4.5.equally-likely"]],
    ["find-two-quiet-rounds",2,["4.5","4.6"],["SL4.5.complement","SL4.6.independent"]],
    ["compare-productive-rounds",3,["4.5"],["SL4.5.expected-occurrences"]],
    ["compare-token-distributions",4,["4.5","4.7"],["SL4.5.equally-likely","SL4.7.build-distribution","SL4.7.expected-value"]],
    ["draft-for-two-different-goals",5,["4.5","4.6","4.7","4.8"],["SL4.5.expected-occurrences","SL4.6.independent","SL4.7.expected-value","SL4.8.cumulative-probability"]]
  ];
  for(const [unknown,level,syllabus,skills] of modes)register({
    type:"t4-next20-hex-harvest",home:"aa-sl",syllabus,skills,unknown,
    title:["","Count rolls that earn tokens","Find the chance of an empty harvest","Compare expected numbers of rounds that earn tokens","Compare two harvest distributions","Choose a harvest layout for two different goals"][level],
    representation:"table",levels:[level],calculator:level>=4,format:"value",situationKey:"hex-harvest-layout",
    build({rng:r}){
      const {a,b,c,w}=r.pick(routes),p=2*w,q=w,D=36;
      const n=level===5?r.int(2,5):level===3?r.int(2,7)*D:2;
      const stem="In a board game, a player chooses layout A or layout B and keeps it for every round. In each round, the player rolls two fair six-sided dice and adds the scores. The table shows the totals that earn tokens for each layout. All other totals earn no tokens. The rounds are independent.";
      const table={head:["Layout","Dice total","Tokens"],rows:[["A",F(a),F(1)],["A",F(b),F(1)],["B",F(c),F(2)]]};
      const frac=(v,d=D)=>ans.frac(v,d);
      let parts;
      if(level===1)parts=[
        P("An outcome is an ordered pair of scores on the two dice. Find the number of outcomes that give the first total listed for layout A.",1,ans.int(ways(a)),
          "Treat the two dice as distinguishable. List one pair for each possible score on the first die."),
        P("Find the probability that layout A earns a token in one round.",1,frac(p),
          "The two totals listed for A cannot occur on the same roll. Add their outcome counts and divide by "+F(D)+".")];
      if(level===2)parts=[
        P("Find the probability that layout B earns no tokens in one round.",2,frac(D-q),
          "Find the probability of layout B's listed total. Subtract it from "+F(1)+"."),
        P("Find the probability that layout B earns at least one token in two rounds.",2,frac(D*D-(D-q)**2,D*D),
          "The complement is two rounds with no tokens. Multiply the two independent no-token probabilities, then subtract from "+F(1)+".")];
      if(level===3)parts=[
        P("Find the expected number of rounds that earn at least one token when "+F(n)+" rounds are played with layout A.",2,ans.int(n*p/D),
          "Multiply the number of rounds by the probability of either of A's listed totals."),
        P("Find the expected number of rounds that earn at least one token when "+F(n)+" rounds are played with layout B.",2,ans.int(n*q/D),
          "A round with two tokens still counts as only one round. Multiply by the probability of B's listed total."),
        P("Find the difference between these two expected numbers of rounds.",1,ans.int(n*(p-q)/D),
          "Subtract the expected number for B from the expected number for A.")];
      if(level===4)parts=[
        P("Find the probability that layout B earns no tokens in one round.",1,frac(D-q),"Layout B earns tokens only for its listed total. Subtract the probability of this total from "+F(1)+"."),
        P("Find the probability that layout B earns two tokens in one round.",1,frac(q),"Count ordered pairs for B's total and divide by "+F(D)+"."),
        P("Find the expected number of tokens per round for layout A.",2,frac(p),
          "Add the probabilities of A's two listed totals. Each earns one token."),
        P("Find the expected number of tokens per round for layout B.",2,frac(2*q),
          "Multiply the probability of B's listed total by two tokens.")];
      if(level===5){
        const d=D**n,noneA=(D-p)**n,noneB=(D-q)**n,oneA=n*p*(D-p)**(n-1);
        parts=[
          P("Calculate the expected total number of tokens earned in "+F(n)+" rounds with layout A.",2,frac(n*p),
            "The expected number of tokens per round for A is the probability of either of its listed totals. Multiply by the number of rounds."),
          P("Calculate the expected total number of tokens earned in "+F(n)+" rounds with layout B.",2,frac(n*2*q),
            "B earns two tokens when its listed total occurs. Its expected total matches A's."),
          P("For each layout, consider the probability of earning at least one token in "+F(n)+" rounds. Find the larger probability minus the smaller probability. Give your answer to three significant figures.",2,ans.sf((noneB-noneA)/d,3),
            "For each layout, subtract the probability of earning no tokens in any round from one. Then compare the two probabilities."),
          P("For each layout, consider the probability of earning at least two tokens in "+F(n)+" rounds. Find the larger probability minus the smaller probability. Give your answer to three significant figures.",3,ans.sf((noneA+oneA-noneB)/d,3),
            "Layout B must earn tokens in at least one round.",
            "Layout A must earn a token in at least two rounds. Subtract from one the probabilities that it earns a token in no rounds and in exactly one round. This one round could be any of the "+F(n)+" rounds."),
          P("State which layout is better for earning at least one token and which is better for earning at least two tokens. Explain why the expected totals are not enough to decide.",2,
            ans.self("Choose layout A for at least one token and layout B for at least two tokens. They have the same expected total but different probability distributions."),
            "Compare the probabilities: A earns tokens for more outcomes, but B earns two tokens in a single successful round.")];
      }
      return {stem,table,parts,params:{a,b,c,n}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
