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
    shapes.push({type:"text",at:[.40,.75],text:"Held cards"},{type:"text",at:[2.41,.75],text:"Draw pile"});
    return {shapes,compact:true,alt:"Two cards are face up with ranks "+a+" and "+b+". The remaining shuffled pile is face down."};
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
      const stem="In this card game, your score is the sum of the cards in front of you. If you draw a rank you already have, you score zero and the round ends. You already have ranks "+F(a)+" and "+F(b)+". The table shows the remaining deck. It is shuffled, and cards are not replaced.";
      const table={head:["Card rank","Cards left"],rows:bag.map(x=>[F(x),F(n[x])])};
      const fail=P("If you draw once, find the probability that your score becomes zero.",2,ans.frac(total-safe,total),
        "The ranks already in front of you are the two that make your score zero. Add those card counts and divide by the number remaining.");
      let parts;
      if(level===2)parts=[P("How many cards remain in the deck?",1,ans.int(total),"Add the counts in the table."),fail];
      if(level===3)parts=[fail,
        P("If you draw once, find the probability of finishing with exactly "+F(bank+c)+" points.",2,ans.frac(n[c],total),
          "Only a card of rank "+F(c)+" produces that nonzero score."),
        P("Find the probability of finishing with exactly "+F(bank+d)+" points.",1,ans.frac(n[d],total),
          "Only a card of rank "+F(d)+" produces that score.")];
      const draw1=P("Find the expected final score if you commit to exactly one draw. Give your answer to three significant figures.",3,ans.sf(one/total,3),
        "A repeated rank scores zero. Multiply each of the two other possible scores by its probability, then add.");
      const bankPart=P("Find the final score if you bank now without drawing.",1,ans.int(bank),"Add the two ranks you already have.");
      if(level===4){
        const wins=one>bank*total?"one draw":one<bank*total?"banking":"tie";
        parts=[draw1,fail,
          P("Which option gives the greater expected score? ",2,
            ((o)=>ans.pick(o.find(x=>x.value===wins),o.filter(x=>x.value!==wins)))([{text:"One draw",value:"one draw"},{text:"Banking now",value:"banking"},{text:"Neither: they tie",value:"tie"}]),
            "The certain score from banking must be compared with the mean, not the best possible result of a draw.")];
      }
      if(level===5){
        const both=2*n[c]*n[d],den=total*(total-1),higher=Math.max(bank*den,one*(total-1));
        const minimum=Math.max(0,Math.floor((higher-two)/both)+1);
        parts=[bankPart,draw1,
          P("Suppose you commit to two draws, unless the first ends the round. Find the probability of finishing without a repeated rank. Give your answer to three significant figures.",3,
            ans.sf(both/den,3),
            "There are two successful orders: each remaining safe rank must occur once. For the second draw the deck has one fewer card."),
          P("Find the expected final score under this two-draw commitment. Give your answer to three significant figures.",2,ans.sf(two/den,3),
            "Both successful orders yield the same score. Multiply it by the chance of avoiding a repeated rank; all other paths score zero."),
          P("The designer adds a whole-number bonus only for completing all four ranks without a repeated rank. Find the smallest nonnegative bonus for which committing to two draws gives a strictly higher expected score than both other options.",3,
            ans.int(minimum),"A completion bonus increases the two-draw expectation by the bonus multiplied by the probability of completing.",
            "Compare the exact expectations with the higher of the bank score and the one-draw expectation. The inequality is strict, so a bonus that only makes the scores equal is not enough.")];
      }
      return {stem,table,graph:heldCards(a,b),parts,params:{a,b,n}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
