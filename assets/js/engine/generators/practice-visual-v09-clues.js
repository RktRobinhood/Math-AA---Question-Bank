/* V09: clue cards with independent clues within a pack, and a real posterior reversal. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const M=x=>"$"+x+"$", F=(a,b)=>M(fmt.frac(a,b)), pc=x=>M(fmt.num(5*x)+"\\%"), P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t4-v09-deduction-clue-cards",core={type,home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],syllabus:["4.13"],
    skills:["AHL4.13.bayes-formula","AHL4.13.total-probability"],representation:"table",format:"value",situationKey:"deduction-packs"};
  const GRID=20, target=3/5;
  const combos=[];
  for(const p of [7,8,9,10])for(const a of [14,16,18])for(const b of [4,5,6,8])
  for(const c of [4,6,8])for(const d of [13,15,17])for(const alt of [2,3,4,5,6]){
    const az=p*a,bz=(GRID-p)*b;
    if(az/(az+bz)>.56&&az/(az+bz)<.84&&az*c/(az*c+bz*d)<.47&&az*c/(az*c+bz*alt)>.62)combos.push({p,a,b,c,d,alt});
  }
  function setup(rng){
    const s=rng.pick(combos),{p,a,b,c,d,alt}=s,ma=p*a,mb=(GRID-p)*b;
    const table={head:["Event","Probability"],rows:[
      ["Card is from pack A",pc(p)],["Card is from pack B",pc(GRID-p)],
      ["First clue, given pack A",pc(a)],["First clue, given pack B",pc(b)]
    ]};
    const stem="In a deduction game, a hidden card is from one of two packs, A or B. Some cards show a first clue. The table gives the probability that the card is from each pack, and the probability that a card from each pack shows the first clue.";
    const second=" Some cards also show a second clue. This clue appears on "+pc(c)+" of the cards in pack A and "+pc(d)+" of the cards in pack B. Within each pack, showing the second clue is independent of showing the first.";
    return {...s,ma,mb,table,stem,second,params:s};
  }
  const both=(s,u)=>s.ma*s.c+s.mb*u;
  const firstWork=s=>"The probability of pack A and the first clue is "+F(s.ma,400)+". The probability of pack B and the first clue is "+F(s.mb,400)+".";
  register({...core,unknown:"find-one-first-clue-path",title:"Deduction cards: find one joint probability",levels:[1],calculator:false,
    build({rng}){const s=setup(rng);return {table:s.table,params:s.params,stem:s.stem,parts:[
      P("Find the probability that the card is from pack A and shows the first clue.",2,ans.frac(s.ma,400),"Multiply the probability of pack A by the probability of the first clue given pack A.")
    ]};}});
  register({...core,unknown:"combine-both-first-clue-paths",title:"Deduction cards: account for both packs",levels:[2],calculator:false,
    build({rng}){const s=setup(rng);return {table:s.table,params:s.params,stem:s.stem,parts:[
      P("Find the probability that the card is from pack B and shows the first clue.",1,ans.frac(s.mb,400),"Multiply the probability of pack B by the probability of the first clue given pack B."),
      P("Find the probability that the card shows the first clue.",3,ans.frac(s.ma+s.mb,400),firstWork(s),"Add the two probabilities. A card cannot be from both packs.")
    ]};}});
  register({...core,unknown:"compare-knowing-the-clue-is-present-or-absent",title:"Deduction cards: update for a present or absent clue",levels:[3],calculator:false,
    build({rng}){const s=setup(rng),na=s.p*(20-s.a),nb=(20-s.p)*(20-s.b);
      return {table:s.table,params:s.params,stem:s.stem,parts:[
        P("Given that the card shows the first clue, find the probability that it is from pack A. Give your answer as an exact fraction.",3,ans.frac(s.ma,s.ma+s.mb),
          firstWork(s),"Divide the probability for pack A by the total probability of the first clue."),
        P("Given that the card does not show the first clue, find the probability that it is from pack A. Give your answer as an exact fraction.",3,ans.frac(na,na+nb),
          "Within each pack, use one minus the probability of the first clue. Divide the probability of pack A and no first clue by the total probability of no first clue.")
      ]};}});
  register({...core,unknown:"measure-the-reversal-after-two-clues",title:"Deduction cards: find when a second clue reverses a guess",levels:[4],calculator:true,
    build({rng}){const s=setup(rng);return {table:s.table,params:s.params,stem:s.stem+s.second,parts:[
      P("Given that the card shows the first clue, find the probability that it is from pack A. Give your answer to three significant figures.",2,ans.sf(s.ma/(s.ma+s.mb),3),
        firstWork(s),"Divide the first of these probabilities by their sum."),
      P("Given that the card shows both clues, find the probability that it is from pack A. Give your answer to three significant figures.",4,ans.sf(s.ma*s.c/both(s,s.d),3),
        "For each pack, multiply the probability of the pack by the probabilities of the two clues. Add the two results to find the total probability of both clues.",
        "Divide the result for pack A by the total. With both clues pack B is more likely, although pack A was more likely with only the first clue.")
    ]};}});
  register({...core,unknown:"set-a-threshold-for-an-alternative-clue",title:"Deduction cards: what makes a second clue strong enough?",levels:[5],calculator:true,
    build({rng}){const s=setup(rng),cap=s.ma*s.c*(1-target)/(s.mb*target*GRID);
      return {table:s.table,params:s.params,stem:s.stem+" The designer of the game wants to add a second clue, which will appear on "+pc(s.c)+" of the cards in pack A. Within each pack, showing the second clue is independent of showing the first. If a card shows both clues, the probability that it is from pack A must be at least "+M("60\\%")+".",parts:[
        P("Suppose that the second clue appears on "+pc(s.d)+" of the cards in pack B. Given that a card shows both clues, find the probability that it is from pack A. Give your answer to three significant figures.",3,ans.sf(s.ma*s.c/both(s,s.d),3),
          "For each pack, multiply the probability of the pack by the probabilities of the two clues. Divide the result for pack A by the sum."),
        P("Find the greatest possible probability that a card from pack B shows the second clue, if the designer's condition is met. Give your answer to three significant figures.",3,ans.sf(cap,3),
          "The result for pack A does not change. Increasing the probability of the second clue in pack B increases the total probability of both clues, so it decreases the probability of pack A given both clues.",
          "Set the probability of pack A given both clues equal to "+M("0.6")+" and solve for the probability of the second clue in pack B."),
        P("Suppose instead that the second clue appears on "+pc(s.alt)+" of the cards in pack B. Given that a card shows both clues, find the probability that it is from pack A. Give your answer to three significant figures.",2,ans.sf(s.ma*s.c/both(s,s.alt),3),
          "The result for pack A does not change. Use the new probability of the second clue for pack B. The answer is greater than "+M("0.6")+", so the condition is met.")
      ]};}});
})(typeof window==="undefined"?globalThis:window);
