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
    title:["","Count rolls that earn tokens","Find the chance of an empty harvest","Compare expected productive rounds","Compare two harvest distributions","Choose a harvest layout for two different goals"][level],
    representation:"table",levels:[level],calculator:level>=4,format:"value",situationKey:"hex-harvest-layout",
    build({rng:r}){
      const {a,b,c,w}=r.pick(routes),p=2*w,q=w,D=36;
      const n=level===5?r.int(2,5):level===3?r.int(2,7)*D:2;
      const stem="In this board-game variant, you choose one layout and keep it for every round. Each round you roll two fair six-sided dice and add their scores. The table shows how many tokens that layout earns. Any total not listed for your layout earns no tokens. Rounds are independent.";
      const table={head:["Layout","Dice total","Tokens"],rows:[["A",F(a),F(1)],["A",F(b),F(1)],["B",F(c),F(2)]]};
      const frac=(v,d=D)=>ans.frac(v,d);
      let parts;
      if(level===1)parts=[
        P("Find the number of ordered dice outcomes that produce the first total listed for layout A.",1,ans.int(ways(a)),
          "Treat the two dice as distinguishable. List one pair for each possible score on the first die."),
        P("Find the probability that layout A earns a token in one round.",1,frac(p),
          "The two totals listed for A cannot occur on the same roll. Add their outcome counts and divide by "+F(D)+".")];
      if(level===2)parts=[
        P("Find the probability that layout B earns no tokens in one round.",2,frac(D-q),
          "Find the probability of layout B's listed total. Subtract it from "+F(1)+"."),
        P("Find the probability that layout B earns at least one token over two rounds.",2,frac(D*D-(D-q)**2,D*D),
          "The complement is two rounds with no tokens. Multiply the two independent no-token probabilities, then subtract from "+F(1)+".")];
      if(level===3)parts=[
        P("Over "+F(n)+" rounds with layout A, find the expected number of rounds that earn at least one token.",2,ans.int(n*p/D),
          "Multiply the number of rounds by the probability of either of A's listed totals."),
        P("Over the same number of rounds with layout B, find the expected number of rounds that earn at least one token.",2,ans.int(n*q/D),
          "A round with two tokens still counts as one productive round. Multiply by the probability of B's listed total."),
        P("Find the difference between the two expected numbers of productive rounds.",1,ans.int(n*(p-q)/D),
          "Subtract B's expected number of productive rounds from A's.")];
      if(level===4)parts=[
        P("For layout B, find the probability that the one-round payout is zero.",1,frac(D-q),"The only nonzero outcome is the listed dice total."),
        P("For layout B, find the probability that the one-round payout is two tokens.",1,frac(q),"Count ordered pairs for B's total and divide by "+F(D)+"."),
        P("Find the expected token payout per round for layout A.",2,frac(p),
          "Sum the probabilities for A's two paying totals. Each earns one token."),
        P("Find the expected token payout per round for layout B.",2,frac(2*q),
          "Multiply the probability of B's paying total by two tokens.")];
      if(level===5){
        const d=D**n,noneA=(D-p)**n,noneB=(D-q)**n,oneA=n*p*(D-p)**(n-1);
        parts=[
          P("You play "+F(n)+" rounds. Calculate the expected total number of tokens with layout A.",2,frac(n*p),
            "A's expectation per round is the probability of either paying total. Multiply by the number of rounds."),
          P("Calculate the expected total number of tokens over those rounds with layout B.",2,frac(n*2*q),
            "B pays two tokens when its listed total occurs. Its expected total matches A's."),
          P("For the goal of at least one token, find the difference between the two layouts’ probabilities (larger minus smaller). Give your answer to three significant figures.",2,ans.sf((noneB-noneA)/d,3),
            "For each layout, subtract the probability of no paying rounds from one. Compare the resulting chances."),
          P("For the goal of at least two tokens, find the difference between the two layouts’ probabilities (larger minus smaller). Give your answer to three significant figures.",3,ans.sf((noneA+oneA-noneB)/d,3),
            "Layout B needs at least one paying round.",
            "Layout A needs at least two paying rounds. Subtract the probabilities of zero and exactly one paying round from one. Any one of the "+F(n)+" rounds could be the only paying round."),
          P("Recommend a layout for each goal. Explain why the expected totals are not enough to decide.",2,
            ans.self("Choose layout A for at least one token and layout B for at least two tokens. They have the same expected total but different payout distributions."),
            "Compare the goal-specific chances: A pays on more dice totals, but a single paying B round already gives two tokens.")];
      }
      return {stem,table,parts,params:{a,b,c,n}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
