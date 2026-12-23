/* Original four-rank draw-or-bank classroom game. Inspiration: https://theop.games/products/flip-7 */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  function heldCards(a,b){
    const shapes=[];
    const card=(x,y,n,fill=false)=>{
      shapes.push({type:"polygon",points:[[x-.32,y-.48],[x+.32,y-.48],[x+.32,y+.48],[x-.32,y+.48]],fill});
      if(n!==null)shapes.push({type:"text",at:[x,y],text:String(n)});
    };
    card(0,0,a);card(.80,0,b);card(2.30,.06,null);card(2.41,.03,null);card(2.52,0,null,true);
    shapes.push({type:"text",at:[.40,.75],text:"Your cards"},{type:"text",at:[2.41,.75],text:"Draw pile"});
    return {shapes,compact:true,alt:"Two cards are face up with the numbers "+a+" and "+b+". The remaining shuffled pile is face down."};
  }
  const modes=[
    ["read-the-live-deck",2,["4.7"],["SL4.7.table-probabilities"]],
    ["work-out-the-score-distribution",3,["4.7"],["SL4.7.build-distribution"]],
    ["compare-banking-with-one-draw",4,["4.7"],["SL4.7.expected-value"]],
    ["compare-three-commitments",5,["4.7","4.6"],["SL4.7.expected-value","SL4.6.tree"]]
  ];
  for(const [unknown,level,syllabus,skills] of modes)register({
    type:"t4-next20-no-double-draw",home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],syllabus,skills,unknown,
    title:["","","Read a finite deck","Build a one-draw score distribution","Compare banking versus one draw","Compare banking, one draw and two draws"][level],
    representation:"table",levels:[level],calculator:level>=4,format:"value",situationKey:"no-double-draw-ranks",
    build({rng:r}){
      const bag=[1,2,3,4],a=r.int(1,3),b=r.int(a+1,4),[c,d]=bag.filter(x=>x!==a&&x!==b);
      const n=[0,...bag.map(()=>r.int(2,5))];n[a]--;n[b]--;
      const total=bag.reduce((s,x)=>s+n[x],0),safe=n[c]+n[d],bank=a+b;
      const one=n[c]*(bank+c)+n[d]*(bank+d),two=2*n[c]*n[d]*(bank+c+d);
      const stem="In a card game, your score is the sum of the cards in front of you. On your turn you can stop, or draw cards one at a time. If you draw a card with the same number as a card you already have, your score becomes zero and the game ends. You already have a "+F(a)+" and a "+F(b)+". The table shows the cards left in the deck. The deck is shuffled, and cards are not replaced.";
      const table={head:["Number on card","Cards left"],rows:bag.map(x=>[F(x),F(n[x])])};
      const fail=P("You draw one card. Find the probability that your score becomes zero.",2,ans.frac(total-safe,total),
        "Your score becomes zero if you draw one of the two numbers you already have. Add the numbers of these cards and divide by the number of cards left.");
      let parts;
      if(level===2)parts=[P("Find the number of cards left in the deck.",1,ans.int(total),"Add the numbers of cards in the table."),fail];
      if(level===3)parts=[fail,
        P("You draw one card and then stop. Find the probability that your final score is "+F(bank+c)+".",2,ans.frac(n[c],total),
          "Only a card with the number "+F(c)+" gives this score."),
        P("You draw one card and then stop. Find the probability that your final score is "+F(bank+d)+".",1,ans.frac(n[d],total),
          "Only a card with the number "+F(d)+" gives this score.")];
      const draw1=P("Find your expected final score if you draw exactly one card and then stop. Give your answer to three significant figures.",3,ans.sf(one/total,3),
        "A repeated number scores zero. Multiply each of the two other possible scores by its probability, then add.");
      const bankPart=P("Write down your final score if you stop now without drawing a card.",1,ans.int(bank),"Add the two cards you already have.");
      if(level===4){
        const wins=one>bank*total?"one draw":one<bank*total?"banking":"tie";
        parts=[draw1,fail,
          P("Which choice gives the greater expected final score?",2,
            ((o)=>ans.pick(o.find(x=>x.value===wins),o.filter(x=>x.value!==wins)))([{text:"Drawing exactly one card and then stopping",value:"one draw"},{text:"Stopping now without drawing a card",value:"banking"},{text:"Neither: the two expected scores are equal",value:"tie"}]),
            "Compare the certain score from stopping now with the expected score from one draw, not with the best possible result of a draw.")];
      }
      if(level===5){
        const both=2*n[c]*n[d],den=total*(total-1),higher=Math.max(bank*den,one*(total-1));
        const minimum=Math.max(0,Math.floor((higher-two)/both)+1);
        parts=[bankPart,draw1,
          P("You decide to draw two cards, unless the first card ends the game. Find the probability that you finish without a repeated number. Give your answer to three significant figures.",3,
            ans.sf(both/den,3),
            "There are two successful orders: you must draw each of the two numbers you do not have once. For the second draw the deck has one fewer card."),
          P("Find your expected final score if you decide to draw two cards in this way. Give your answer to three significant figures.",2,ans.sf(two/den,3),
            "Both successful orders give the same score. Multiply it by the probability of having no repeated number; all other results score zero."),
          P("The rules are changed so that a player who has all four different numbers gets extra points. The number of extra points is a non-negative integer. Find the smallest number of extra points for which deciding to draw two cards gives a higher expected final score than stopping now and a higher expected final score than drawing exactly one card.",3,
            ans.int(minimum),"The extra points increase the expected score for two draws by the number of extra points multiplied by the probability of getting all four numbers.",
            "Compare this with the higher of the score from stopping now and the expected score from one draw. The expected score must be higher, so a number of extra points that only makes the scores equal is not enough.")];
      }
      return {stem,table,graph:heldCards(a,b),parts,params:{a,b,n}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
