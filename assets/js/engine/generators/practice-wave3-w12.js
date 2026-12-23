/* Original Wave 3 Challenge W12; ledger #319. */
(function(root){
  "use strict";
  const E=root.QBEngine,{ans}=E,T=String.raw;
  const cases=[[[4],[0,2,4],[0,1,4],[0,4],[1,2,3]],[[3],[2,4],[1,4],[0],[0]],[[4],[0,2,3],[0,1,3],[4],[0,3]],[[3],[0,2,4],[0,1,4],[1,2,4],[0,1,2,3]],[[3],[0,2,4],[0,1,4],[0],[3]],[[3,4],[0,3,4],[0,3,4],[1,2],[0,3]],[[3,4],[0,3,4],[0,3,4],[0,4],[1,2]],[[3,4],[0,3],[0,3],[1,2],[3]],[[3,4],[0,3],[0,3],[0,1,2,4],[1,2,3]],[[3,4],[4],[4],[4],[0,1,2]],[[3],[3,4],[3,4],[1,2],[0,1,2]],[[4],[3,4],[3,4],[0],[1,2,3]],[[4],[4],[4],[0,1,2],[3]],[[4],[3],[3],[0,4],[1,2]],[[3],[3],[3],[1,2,4],[0,1,2]],[[5],[2,3,4,5],[1,3,4,5],[0,1,2,4],[3],[0,1,2,3,4]],[[3,4,5],[2],[1],[0],[0,5],[1,2,3,4]],[[4],[2,3,4],[1,3,4],[4],[3,5],[0,3]],[[3,5],[2,3],[1,3],[0,1,2,4],[5],[0,1,2,4]],[[3,4,5],[2],[1],[0,5],[0,3],[4]],[[4,5],[0,5],[0,5],[4],[3,5],[1,2,3,4]],[[3,4],[4,5],[4,5],[4],[0],[1,2,4]],[[4,5],[3,4,5],[3,4,5],[0,4,5],[1,2,5],[0,3]],[[3,4,5],[0,3,5],[0,3,5],[1,2,4],[1,2,5],[1,2]],[[3,4,5],[3,4],[3,4],[0,4],[1,2],[1,2,3,4]],[[3],[4],[4],[1,2,4,5],[1,2,3,5],[0,1,2]],[[4,5],[3],[3],[0,1,2],[1,2,5],[3]],[[4,5],[3,4,5],[3,4,5],[0],[1,2,3,5],[4]],[[4,5],[3],[3],[0,1,2,5],[1,2,3],[1,2,3]],[[3,5],[3,4,5],[3,4,5],[4],[0,1,2],[4]],[[4],[5],[5],[0,1,2],[1,2,5],[1,2,3,4]],[[5],[5],[5],[0,1,2,4],[1,2,3,5],[1,2,4]],[[5],[5],[5],[4],[0],[1,2,3]],[[5],[3,5],[3,5],[4],[0,1,2],[1,2]],[[3],[4],[4],[1,2],[1,2,5],[0,4]]];
    const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const O=(value,text,why)=>({value,text,why});
  const choose=(rng,opts,key)=>ans.choice(rng,opts.find(o=>o.value===key),opts.filter(o=>o.value!==key),opts.length);
  const alphabet="ABCDEF";
  const vector=v=>T`$\left(${v.join(", ")}\right)$`;
  const mul=(x,m)=>m.map((_,j)=>x.reduce((s,v,i)=>s+v*m[i][j],0));
  const result=(m,k)=>{let x=m.map((_,i)=>+(i===0));for(let i=0;i<k;i++)x=mul(x,m);return x;};
  E.register({
    type:"t3-wave3-hidden-walk-measurement",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],syllabus:["3.15"],
    skills:["AI-AHL3.15.write-adjacency-matrix","AI-AHL3.15.count-walks"],
    unknown:"choose-a-diagnostic-walk-measurement",representation:"words",format:"value",levels:[5],calculator:true,
    title:"Find the one walk count that reveals a hidden link",
    build({rng}){
      const base=rng.pick(cases), n=base.length;
      const order=[0,...rng.shuffle(Array.from({length:n-1},(_,i)=>i+1))];
      const rows=order.map(i=>base[i].map(j=>order.indexOf(j)).sort((a,b)=>a-b));
      const b=order.indexOf(1),c=order.indexOf(2),name=i=>alphabet[i];
      const m=x=>rows.map((ends,i)=>rows.map((_,j)=>+(ends.includes(j)||(i===0&&j===x))));
      const mb=m(b),mc=m(c),picked=rng.pick(["earliest","minimum-three","pooled","limit","decode"]);
      const first=Array.from({length:5},(_,i)=>i+2).find(k=>result(mb,k)[b]!==result(mc,k)[b]);
      // A limit below the first diagnostic needs at least one permitted length of two or more.
      const mode=picked==="limit"&&first<3?"earliest":picked;
      const low=mode==="minimum-three"||mode==="decode"?3:2;
      const hi=mode==="limit"?first-1:6;
      const diagnostic=Array.from({length:Math.max(0,hi-low+1)},(_,i)=>low+i).find(k=>result(mb,k)[b]!==result(mc,k)[b]);
      const s2=result(mb,2), t2=result(mc,2);
      const actual=rng.pick(["b","c"]);
      const read=diagnostic?result(actual==="b"?mb:mc,diagnostic)[b]:null;
      const proof=T`Swap the labels ${name(b)} and ${name(c)} on every room along a walk. This pairs the walks of the two models one-to-one, preserves length and every other endpoint, and exchanges the two pooled endpoints.`;
      const options=[O("yes","Yes. A sufficiently large matrix power will always distinguish the models.","A later power can help only if the output keeps the distinguishing endpoints separate."),
        O("no","No. At every length the two models differ, if at all, by exchanging the two pooled endpoint counts.","Pair walks by exchanging the two ambiguous endpoint labels."),
        O("sum","Yes. Adding all the endpoint counts removes the ambiguity.","Adding pooled counts discards information and cannot distinguish these models.")];
      const bounds=hi===low?T`exactly $${low}$ steps`:hi===6?T`between $${low}$ and $6$ steps inclusive`:T`between $${low}$ and $${hi}$ steps inclusive`;
      const method=T`Compute the A-start row using the chosen power of each matrix, comparing the entry for ${name(b)}. ${diagnostic?`The first permitted unequal pair is at $${diagnostic}$ steps: $${result(mb,diagnostic)[b]}$ with A→${name(b)}, and $${result(mc,diagnostic)[b]}$ with A→${name(c)}.`:"The two counts are equal at every permitted length."}`;
      const ends=mode==="pooled"?P("The operator can instead report just the total number of walks over all endpoints at each length. Can this reveal the added passage?",3,choose(rng,options,"no"),proof):
        mode==="decode"?P(T`The borrowed counter can isolate walks ending at ${name(b)}. Its first permitted diagnostic uses $${diagnostic}$ steps and reports $${read}$. Which passage was added?`,3,choose(rng,[
          O("b",T`A→${name(b)}`,"Compare the count in this model with the observed count."),
          O("c",T`A→${name(c)}`,"Compare the count in this model with the observed count."),
          O("none","The reading remains ambiguous.","The two entries for the isolated endpoint differ.")],actual),method):
        P(T`A borrowed counter can report the count ending at ${name(b)} for a walk of ${bounds}. What is the smallest eligible length that distinguishes the models? Enter $0$ if no such length is permitted.`,3,ans.int(diagnostic??0),method);
      return {params:{rows,b,c,mode,low,hi,read},stem:T`A museum route counter tracks one-way walks starting in room A. The known outgoing passages are ${rows.map((ends,i)=>T`${name(i)}→${ends.map(name).join(", ")}`).join("; ")}. Exactly one further passage leaves A: either A→${name(b)} or A→${name(c)}. Walks may revisit rooms. In an adjacency matrix, rows give the starting rooms and columns the destinations, both in alphabetical order.`,
        parts:[
          P(T`If the added passage ends at ${name(b)}, which is the first row of the adjacency matrix?`,3,choose(rng,[O("b",vector(mb[0]),"Use the outgoing edges of room A."),O("c",vector(mc[0]),"This uses the other candidate link."),O("none",vector(rows.map((_,i)=>+rows[0].includes(i))),"Include the added passage, not only the known ones.")],"b"),T`Record $1$ in columns with an arrow leaving A and $0$ elsewhere. Include the new arrow to ${name(b)}.`),
          P(T`If the same passage was added, how many exactly two-step walks from A end at ${name(b)}?`,3,ans.int(s2[b]),T`The A-start rows of the two squared matrices are ${vector(s2)} and ${vector(t2)}. Read the column for the requested endpoint in the first row.`),
          P(T`The standard report gives separate counts for all other endpoints, but adds the counts for ${name(b)} and ${name(c)} together. Can any choice of length make this report distinguish the two models?`,3,choose(rng,options,"no"),proof),
          ends]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
