/* Original four-dice classroom game. Split-mechanic inspiration: https://www.eagle-gryphon.com/products/cant-stop-1 */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const names=["A","B","C","D"], splits=["AB and CD","AC and BD","AD and BC"];
  const partners=[[1,2,3],[2,1,3],[3,1,2]];
  const dice=Array.from({length:6},(_,i)=>i+1);
  function face(pips){
    const d=.185, out=[];
    if(pips%2)out.push([0,0]);
    if(pips>=2)out.push([-d,d],[d,-d]);
    if(pips>=4)out.push([d,d],[-d,-d]);
    if(pips===6)out.push([-d,0],[d,0]);
    return out;
  }
  function board(vals){
    const shapes=[];
    names.forEach((name,i)=>{
      const x=i*.87;
      shapes.push({type:"polygon",points:[[x-.35,-.35],[x+.35,-.35],[x+.35,.35],[x-.35,.35]]},{type:"text",at:[x,.59],text:name});
      if(vals)for(const [dx,y] of face(vals[i]))shapes.push({type:"point",at:[x+dx,y]});
    });
    if(!vals)splits.forEach((s,i)=>shapes.push({type:"text",at:[1.305,-.68-i*.34],text:"Split "+(i+1)+": "+s}));
    const alt=vals?"Four dice: "+names.map((n,i)=>n+" shows "+vals[i]).join(", ")+"."
      :"Four labelled dice slots A, B, C and D. The allowed splits are "+splits.join("; ")+".";
    return {shapes,compact:true,alt};
  }
  function matches(v,s){return partners.reduce((count,[b,c,d])=>count+Number(v[0]+v[b]===s&&v[c]+v[d]===s),0);}
  const rolls=new Map();
  for(let s=4;s<=10;s++){
    const buckets=[[],[],[],[]];
    for(const a of dice)for(const b of dice)for(const c of dice)for(const d of dice){
      const vals=[a,b,c,d];
      buckets[matches(vals,s)].push(vals);
    }
    rolls.set(s,buckets.filter(x=>x.length));
  }
  const modes=[["read-the-four-dice",2,["4.5"],["SL4.5.equally-likely"],"Read a pictured roll"],["lock-a-pairing",3,["4.5","4.6"],["SL4.5.equally-likely","SL4.6.independent"],"Count outcomes for one split"],["choose-after-rolling",4,["4.5","4.6"],["SL4.5.equally-likely","SL4.6.union"],"Count overlaps between splits"],["audit-success-flags",5,["4.5","4.6"],["SL4.5.expected-occurrences","SL4.6.conditional-diagram","SL4.6.union"],"Audit duplicate flags and conditional probability"]];
  for(const [unknown,level,syllabus,skills,title] of modes)register({
    type:"t4-next20-four-dice-pair",home:"aa-sl",syllabus,skills,unknown,title,representation:"graph",
    levels:[level],calculator:level===5,format:"value",situationKey:"four-dice-two-pairs",
    build({rng:r}){
      const s=r.int(4,10),m=6-Math.abs(7-s),fixed=m*m,triple=Number(s%2===0),all=3*fixed-3*m+triple;
      const pair=r.int(0,2),n=648*r.int(1,12),D=1296;
      const stem="Four fair six-sided dice are rolled independently into slots A, B, C and D. A split uses all four slots in two pairs. "+(level===2?"The allowed splits are AB and CD, AC and BD, or AD and BC.":"The diagram shows the three allowed splits.")+" A split works if both of its pairs add to "+F(s)+".";
      const graph=board();
      const p1=P("How many ordered four-die rolls make the split "+splits[pair]+" work?",2,ans.int(fixed),
        "There are "+F(m)+" ordered ways for the first pair to reach "+F(s)+". The other pair has the same number of choices. Multiply the two counts.");
      if(level===2){
        const groups=rolls.get(s),group=groups[r.int(0,groups.length-1)],vals=group[r.int(0,group.length-1)];
        const count=matches(vals,s);
        return {stem,graph:board(vals),parts:[
          P("Find the sum of the dice in slots B and C.",1,ans.int(vals[1]+vals[2]),"Read the two labelled dice and add their faces."),
          P("Read the four dice in the diagram. How many of the three allowed splits work for this roll?",2,ans.int(count),
           "Check both pair totals for each split. The pairs are determined by the slot labels, even if some dice show the same number.")],params:{s,vals}};
      }
      if(level===3)return {stem,graph,parts:[
        P("For the first pair in "+splits[pair]+", how many ordered face pairs reach the target?",2,ans.int(m),"Choose the first face and subtract it from the target. Keep the choices for which the second face is from one to six."),p1,
        P("The player picks this split before rolling. Find the probability that it works. Give an exact answer.",1,ans.frac(fixed,D),
          "Divide the successful rolls by the "+M("6^4")+" equally likely ordered rolls.")],params:{s,pair}};
      const p2=P("How many ordered rolls make both the AB and CD split and the AC and BD split work?",2,ans.int(m),
        "For both splits to work, slots B and C must agree, and A and D must agree. Each choice for the ordered pair in A and B therefore gives exactly one such roll.");
      if(level===4)return {stem,graph,parts:[p1,p2,
        P("The player can choose the split after seeing the dice. Find the probability that at least one of the three splits works. Give an exact answer.",3,ans.frac(all,D),
          "Start with the three individual counts and subtract the overlap for each pair of splits.",
          triple?"The roll with all four dice showing "+F(s/2)+" was subtracted too often; add it back once.":"No roll works for all three: that would require each die to show half the odd target.",
          "Divide by "+F(D)+".")],params:{s,pair}};
      return {stem:stem+" For each round a program records one flag per working split, but the organiser counts a round only once if at least one split works. The game is played for "+F(n)+" rounds.",graph,parts:[
        P("Find the expected number of flags. Give an exact answer.",2,ans.frac(n/648*3*fixed,2),
         "Each of the three splits works on "+F(fixed)+" of "+F(D)+" ordered rolls. Count all flags, including multiple flags from one roll."),
        P("Find the expected number of successful rounds. Give an exact answer.",4,ans.frac(n/648*all,2),
         "Count each working split, then subtract the overlap of each pair of splits. Each such pair overlaps on "+F(m)+" rolls.",
         triple?"Add back the one roll where all three splits work.":"All three cannot work on the same roll for an odd target.",
         "Multiply the resulting probability by the number of rounds."),
        P("Given that a round is successful, find the probability that it produces exactly two flags. Give an exact answer.",3,ans.frac(3*(m-triple),all),
         "For each pair of splits, leave out any roll where the third split also works. The three resulting groups are disjoint.",
         "Use only the successful rolls in the denominator.")],params:{s,n}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
