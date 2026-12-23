/* Dominion inspiration: original deck composition and hand probabilities. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const wide=(n,d)=>{const q=fmt.Q(n,d);return q.d===1?fmt.num(q.n):"\\dfrac{"+fmt.num(q.n)+"}{"+fmt.num(q.d)+"}";};
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=[{text:"The original deck meets the target, so the player keeps it.",value:"original"},
    {text:"Only the deck after the swap meets the target, so the player swaps.",value:"swap"},
    {text:"Neither deck meets the target.",value:"neither"}];
  const choose=(n,k)=>{
    if(k<0||k>n)return 0;
    let c=1;
    for(let i=1;i<=k;i++)c=c*(n-i+1)/i;
    return c;
  };
  const C=(n,k)=>"\\binom{"+n+"}{"+k+"}";
  function possibilities(coins,plain,hand,min){
    const choices=[];
    for(let i=Math.max(min,hand-plain);i<=Math.min(hand,coins);i++)choices.push({coin:i,plain:hand-i,count:choose(coins,i)*choose(plain,hand-i)});
    return choices;
  }
  const total=a=>a.reduce((s,t)=>s+t.count,0);
  const modes=[
    [2,"exact-hand-count","Count hands with an exact number of coin cards",["AHL1.10.combinations","AHL1.10.multiplication-addition"]],
    [4,"buy-upgrade-chance","Find the probability of drawing enough coin cards",["AHL1.10.probability-by-counting","SL4.6.mutually-exclusive","SL4.6.independent"]],
    [5,"upgrade-deck-threshold","Choose a deck to meet a probability target",["AHL1.10.probability-by-counting","SL4.6.mutually-exclusive"]]
  ];
  for(const [level,unknown,title,skills] of modes)register({
    type:"t1-games-2009-deck-composition",home:"aa-hl",syllabus:level===2?["1.10"]:["1.10","4.6"],skills,unknown,title,
    levels:[level],calculator:level>2,format:"value",representation:"table",
    build({rng:r}){
      const a=r.int(4,10),b=r.int(4,9),n=r.int(4,Math.min(7,a+b-3)),k=r.int(Math.max(2,n-b+2),Math.min(a,n-1));
      const d=choose(a+b,n), exact=choose(a,k)*choose(b,n-k);
      const old=possibilities(a,b,n,k), newer=possibilities(a+1,b-1,n,k);
      const w=total(old), v=total(newer);
      const p=arr=>arr.map(t=>F(t.coin)+" coins: "+M(C(arr===old?a:a+1,t.coin)+C(arr===old?b:b-1,t.plain)+"="+fmt.num(t.count))+".");
      const table={head:["Card type","Count in deck"],rows:[["Coin cards",F(a)],["Plain cards",F(b)]]};
      const P0="In a deck-building game, coin cards pay for an upgrade and plain cards do not. Each card is distinct. A player draws a hand of "+F(n)+" cards at random without replacement. The order of the cards in the hand does not matter.";
      const chance=(num,caption,combos,marks)=>P(caption,marks,ans.frac(num,d,{display:M(wide(num,d))}),
        "Count the hands for each possible number of coin cards:",...p(combos),
        "Add the cases and divide by the "+M(C(a+b,n))+" possible hands: "+M(wide(num,d))+".");
      let stem=P0,parts,params={a,b,n,k};
      if(level===2){
        parts=[
          P("Find the number of ways to choose "+F(k)+" coin cards from the coin cards in the deck.",2,ans.int(choose(a,k)),
            "A different selection counts once, regardless of order: "+M(C(a,k)+"="+choose(a,k))+"."),
          P("Find the number of different hands that contain exactly "+F(k)+" coin cards.",2,ans.int(exact),
            "For each coin selection, choose "+F(n-k)+" plain cards from the "+F(b)+" available.",
            "Multiply: "+M(C(a,k)+"\\times "+C(b,n-k)+"="+fmt.num(exact))+".")
        ];
      }else{
        stem+=" To buy an upgrade, the player needs at least "+F(k)+" coin cards in the hand.";
        const oldPart=chance(w,"Find the probability that a hand from the original deck contains at least "+F(k)+" coin cards. Give a fraction or a decimal to three significant figures.",old,3);
        if(level===4){
          parts=[P("Find the number of different hands that contain exactly "+F(k)+" coin cards.",2,ans.int(exact),
            "Choose "+F(k)+" coin cards and "+F(n-k)+" plain cards: "+M(C(a,k)+"\\times "+C(b,n-k))+"."),oldPart];
          const firstCoin=r.int(0,1)===1;
          parts.push(P("The first card drawn is a "+(firstCoin?"coin":"plain")+" card. Find the probability that the second card is a coin card. Give a fraction or a decimal to three significant figures.",2,ans.frac(a-Number(firstCoin),a+b-1),
            "After the first card, "+F(a+b-1)+" cards remain. Of those, "+F(a-Number(firstCoin))+" are coin cards.",
            "The probability is "+M(fmt.frac(a-Number(firstCoin),a+b-1))+". The first draw can change the probability on the second."));
          params={...params,firstCoin};
        }else{
          const targetCase=r.int(0,3);
          // Original exactly meets, original exceeds, swap meets (sometimes exactly), or neither meets.
          const threshold=targetCase===0?w:targetCase===1?w-1:targetCase===2?r.pick([w+Math.floor((v-w)/2),v]):v+1;
          const result=threshold<=w?"original":threshold<=v?"swap":"neither";
          params={...params,thresholdNumerator:threshold,thresholdDenominator:d};
          stem+=" Before drawing, the player may swap one plain card for an extra coin card. A deck meets the target if the probability that the player can buy the upgrade is at least "+M(wide(threshold,d))+". The player will keep the original deck if it meets the target.";
          parts=[oldPart,
            chance(v,"Find the probability that a hand contains at least "+F(k)+" coin cards after the swap. Give a fraction or a decimal to three significant figures.",newer,3),
            P("Find the increase in this probability due to the swap. Give a fraction or a decimal to three significant figures.",2,ans.frac(v-w,d,{display:M(wide(v-w,d))}),
              "Subtract the original probability from the new probability, before rounding.",
              "The size of the hand and deck did not change, so subtract the favourable counts and divide by "+F(d)+"."),
            P("Which statement is correct for this player?",1,ans.choice(r,O.find(x=>x.value===result),O.filter(x=>x.value!==result)),
              "Compare the exact probabilities "+M(wide(w,d))+" and "+M(wide(v,d))+" with "+M(wide(threshold,d))+". Equality counts as meeting the target.")];
        }
      }
      return {stem,table,parts,params};
    }
  });
})(typeof window==="undefined"?globalThis:window);
