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
      :"Four dice labelled A, B, C and D. The possible splits are "+splits.join("; ")+".";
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
  const modes=[["read-the-four-dice",2,["4.5"],["SL4.5.equally-likely"],"Read the dice in a diagram"],["lock-a-pairing",3,["4.5","4.6"],["SL4.5.equally-likely","SL4.6.independent"],"Count outcomes for one split"],["choose-after-rolling",4,["4.5","4.6"],["SL4.5.equally-likely","SL4.6.union"],"Count overlaps between splits"],["audit-success-flags",5,["4.5","4.6"],["SL4.5.expected-occurrences","SL4.6.conditional-diagram","SL4.6.union"],"Find expected values and a conditional probability"]];
  for(const [unknown,level,syllabus,skills,title] of modes)register({
    type:"t4-next20-four-dice-pair",home:"aa-sl",syllabus,skills,unknown,title,representation:"graph",
    levels:[level],calculator:level===5,format:"value",situationKey:"four-dice-two-pairs",
    build({rng:r}){
      const s=r.int(4,10),m=6-Math.abs(7-s),fixed=m*m,triple=Number(s%2===0),all=3*fixed-3*m+triple;
      const pair=r.int(0,2),n=648*r.int(1,12),D=1296;
      const stem="Four fair six-sided dice, A, B, C and D, are rolled. The dice are then split into two pairs. "+(level===2?"The three possible splits are AB and CD, AC and BD, and AD and BC.":"The diagram shows the three possible splits.")+" A split works if the sum of each pair is "+F(s)+".";
      const graph=board();
      const p1=P("The outcomes of the four dice are written in the order A, B, C, D. Find the number of outcomes for which the split "+splits[pair]+" works.",2,ans.int(fixed),
        "There are "+F(m)+" outcomes for which the first pair has sum "+F(s)+". The other pair has the same number of outcomes. Multiply the two counts.");
      if(level===2){
        const groups=rolls.get(s),group=groups[r.int(0,groups.length-1)],vals=group[r.int(0,group.length-1)];
        const count=matches(vals,s);
        return {stem,graph:board(vals),parts:[
          P("Find the sum of dice B and C.",1,ans.int(vals[1]+vals[2]),"Read the two dice and add the numbers."),
          P("Find how many of the three splits work for the roll shown in the diagram.",2,ans.int(count),
           "Check both pair totals for each split. The pairs depend on the letters, even if some dice show the same number.")],params:{s,vals}};
      }
      if(level===3)return {stem,graph,parts:[
        P("Find the number of outcomes for dice "+splits[pair].slice(0,1)+" and "+splits[pair].slice(1,2)+" for which their sum is "+F(s)+".",2,ans.int(m),"Choose the number on the first die and subtract it from "+F(s)+". Keep the choices for which the second number is from one to six."),p1,
        P("A player chooses the split "+splits[pair]+" before the dice are rolled. Find the exact probability that it works.",1,ans.frac(fixed,D),
          "Divide the number of successful outcomes by the "+M("6^4")+" equally likely outcomes.")],params:{s,pair}};
      const p2=P("Find the number of outcomes for which the split AB and CD and the split AC and BD both work.",2,ans.int(m),
        "For both splits to work, B and C must show the same number, and A and D must show the same number. Each successful outcome for A and B therefore gives exactly one such roll.");
      if(level===4)return {stem,graph,parts:[p1,p2,
        P("A player chooses the split after seeing the dice. Find the exact probability that at least one of the three splits works.",3,ans.frac(all,D),
          "Add the number of outcomes for each of the three splits. Subtract the number for which each pair of splits both work.",
          triple?"The roll with all four dice showing "+F(s/2)+" was subtracted once too often, so add it back once.":"The three splits cannot all work, because each die would have to show half of an odd number.",
          "Divide by "+F(D)+".")],params:{s,pair}};
      return {stem:stem+" In each round of a game, the dice are rolled once and one point is scored for each split that works. A round is successful if at least one split works. The game has "+F(n)+" rounds.",graph,parts:[
        P("Find the exact expected value of the total number of points.",2,ans.frac(n/648*3*fixed,2),
         "Each of the three splits works on "+F(fixed)+" of "+F(D)+" outcomes. Count all the points, including more than one point from the same roll."),
        P("Find the exact expected number of successful rounds.",4,ans.frac(n/648*all,2),
         "Add the number of outcomes for each split, then subtract the outcomes for which two splits both work. There are "+F(m)+" of these for each pair of splits.",
         triple?"Add back the one outcome for which all three splits work.":"All three splits cannot work on the same roll when the sum is odd.",
         "Multiply the resulting probability by the number of rounds."),
        P("Given that a round is successful, find the exact probability that exactly two points are scored in it.",3,ans.frac(3*(m-triple),all),
         "For each pair of splits, count the outcomes for which the third split does not work. No outcome is counted twice.",
         "Divide by the number of successful outcomes.")],params:{s,n}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
