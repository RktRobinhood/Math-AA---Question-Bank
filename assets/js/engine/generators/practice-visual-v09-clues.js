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
    const table={head:["Quantity","Value"],rows:[
      ["Pack A prior",pc(p)],["Pack B prior",pc(GRID-p)],
      ["First clue if A",pc(a)],["First clue if B",pc(b)]
    ]};
    const stem="In a deduction game, a hidden card comes from one of two packs, A or B. The table gives the chance of each pack before any clue, and the chance of seeing the first clue when the pack is known.";
    const second=" The card also shows a second clue. Within either pack, seeing the second clue is independent of seeing the first. The second clue appears on "+pc(c)+" of cards in pack A and "+pc(d)+" in pack B.";
    return {...s,ma,mb,table,stem,second,params:s};
  }
  const both=(s,u)=>s.ma*s.c+s.mb*u;
  const firstWork=s=>"The joint paths for A with the first clue and B with the first clue are "+F(s.ma,400)+" and "+F(s.mb,400)+".";
  register({...core,unknown:"find-one-first-clue-path",title:"Deduction cards: find one clue path",levels:[1],calculator:false,
    build({rng}){const s=setup(rng);return {table:s.table,params:s.params,stem:s.stem,parts:[
      P("Find the probability that a card comes from A and shows the first clue.",2,ans.frac(s.ma,400),"Multiply the prior for A by the probability of the first clue given A.")
    ]};}});
  register({...core,unknown:"combine-both-first-clue-paths",title:"Deduction cards: account for both packs",levels:[2],calculator:false,
    build({rng}){const s=setup(rng);return {table:s.table,params:s.params,stem:s.stem,parts:[
      P("Find the probability that a card comes from B and shows the first clue.",1,ans.frac(s.mb,400),"Multiply the prior for B by its own first-clue probability."),
      P("Find the probability that a card shows the first clue.",3,ans.frac(s.ma+s.mb,400),firstWork(s),"Add both routes. A card cannot be from both packs.")
    ]};}});
  register({...core,unknown:"compare-knowing-the-clue-is-present-or-absent",title:"Deduction cards: update for a present or absent clue",levels:[3],calculator:false,
    build({rng}){const s=setup(rng),na=s.p*(20-s.a),nb=(20-s.p)*(20-s.b);
      return {table:s.table,params:s.params,stem:s.stem,parts:[
        P("The first clue is present. Find the conditional probability the card came from A. Give an exact fraction.",3,ans.frac(s.ma,s.ma+s.mb),
          firstWork(s),"Divide A's joint path by the total chance of the clue."),
        P("On a different card the first clue is absent. Find the conditional probability it came from A. Give an exact fraction.",3,ans.frac(na,na+nb),
          "Use the complementary clue probability within each pack. Divide A's no-clue path by the total no-clue probability.")
      ]};}});
  register({...core,unknown:"measure-the-reversal-after-two-clues",title:"Deduction cards: find when a second clue reverses a guess",levels:[4],calculator:true,
    build({rng}){const s=setup(rng);return {table:s.table,params:s.params,stem:s.stem+s.second,parts:[
      P("Given only the first clue, find the probability the card came from A to three significant figures.",2,ans.sf(s.ma/(s.ma+s.mb),3),
        firstWork(s),"Divide the A-and-clue path by the sum of the two clue paths."),
      P("Given both clues are present, find the probability the card came from A to three significant figures.",4,ans.sf(s.ma*s.c/both(s,s.d),3),
        "Within each pack multiply both clue probabilities and the prior. Combine these two routes to find the total chance of both clues.",
        "Divide the A route by the total. The new clue makes B more likely, although A was more likely with only the first clue.")
    ]};}});
  register({...core,unknown:"set-a-threshold-for-an-alternative-clue",title:"Deduction cards: what makes a second clue strong enough?",levels:[5],calculator:true,
    build({rng}){const s=setup(rng),cap=s.ma*s.c*(1-target)/(s.mb*target*GRID);
      return {table:s.table,params:s.params,stem:s.stem+" Both the first clue and a proposed second clue are present. Within either pack, the two clues are independent. The second clue appears on "+pc(s.c)+" of cards in pack A. A teacher wants at least a "+M("60\\%")+" chance of pack A after both clues.",parts:[
        P("If the second clue appears on "+pc(s.d)+" of pack B cards, find the chance of pack A given both clues. Give three significant figures.",3,ans.sf(s.ma*s.c/both(s,s.d),3),
          "Multiply the prior and both likelihoods separately for each pack. Divide the A route by the sum."),
        P("Find the greatest probability with which the second clue could appear on a pack B card while still meeting the teacher's target. Give three significant figures.",3,ans.sf(cap,3),
          "Keep the A joint route fixed. Increasing the second-clue chance in B increases the total chance of both clues and lowers the posterior for A.",
          "Set the A posterior equal to the target, solve for B's clue probability and check that all smaller values meet the target."),
        P("If an alternative second clue appears on the same fraction of A cards but on "+pc(s.alt)+" of B cards, find the resulting chance of pack A given both clues. Give three significant figures.",2,ans.sf(s.ma*s.c/both(s,s.alt),3),
          "Keep the A joint route unchanged and substitute the alternative probability only in B's route. This posterior exceeds the target.")
      ]};}});
})(typeof window==="undefined"?globalThis:window);
