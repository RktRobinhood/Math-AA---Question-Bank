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
    title:"Which passage is missing from the plan?",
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
      const proof=T`Rooms ${name(b)} and ${name(c)} have the same connections apart from the extra passage. So exchanging the labels ${name(b)} and ${name(c)} along a walk pairs the walks of the two cases one-to-one. The length does not change, and only the counts for ${name(b)} and ${name(c)} are exchanged.`;
      const options=[O("yes","Yes. Any sufficiently large length shows which passage it is.","A greater length can help only if the report keeps the two rooms separate."),
        O("no",T`No. For every length, changing the extra passage can only exchange the counts for ${name(b)} and ${name(c)}.`,"Pair the walks by exchanging the labels of these two rooms."),
        O("sum","Yes. The total over all the rooms shows which passage it is.","Adding the counts loses information, and the total is the same in both cases.")];
      const bounds=hi===low?T`length $${low}$`:T`length from $${low}$ to $${hi}$, inclusive`;
      const method=T`Find the first row of the powers of each adjacency matrix, and compare the entries for ${name(b)}. ${diagnostic?`The first allowed length with different entries is $${diagnostic}$: $${result(mb,diagnostic)[b]}$ with A→${name(b)}, and $${result(mc,diagnostic)[b]}$ with A→${name(c)}.`:"The two entries are equal for every allowed length."}`;
      const ends=mode==="pooled"?P("A second report gives only the total number of walks of the chosen length from A to all the rooms. Is there a length for which this report shows which passage is the extra one?",3,choose(rng,options,"no"),proof):
        mode==="decode"?P(T`The number of walks of length $${diagnostic}$ from A to ${name(b)} is found to be $${read}$. Which passage is the extra one?`,3,choose(rng,[
          O("b",T`A→${name(b)}`,"Compare the number of walks in this case with the number found."),
          O("c",T`A→${name(c)}`,"Compare the number of walks in this case with the number found."),
          O("none","It is not possible to tell.",T`The two numbers of walks ending at ${name(b)} are different.`)],actual),method):
        P(T`Another counter gives the number of walks from A to ${name(b)}, but only for walks of ${bounds}. Find the smallest such length that shows which passage is the extra one. Enter $0$ if there is none.`,3,ans.int(diagnostic??0),method);
      return {params:{rows,b,c,mode,low,hi,read},stem:T`The rooms of a museum are joined by one-way passages. The known passages are ${rows.map((ends,i)=>T`${name(i)}→${ends.map(name).join(", ")}`).join("; ")}. There is exactly one more passage: either A→${name(b)} or A→${name(c)}. A walk may visit a room more than once. In the adjacency matrix, rows represent the starting rooms and columns the destinations, both in alphabetical order.`,
        parts:[
          P(T`If the extra passage is A→${name(b)}, which is the first row of the adjacency matrix?`,3,choose(rng,[O("b",vector(mb[0]),"Use the outgoing edges of room A."),O("c",vector(mc[0]),"This uses the other possible passage."),O("none",vector(rows.map((_,i)=>+rows[0].includes(i))),"Include the extra passage, not only the known ones.")],"b"),T`Write $1$ in each column whose room can be reached directly from A, and $0$ elsewhere. Include the extra passage to ${name(b)}.`),
          P(T`If the extra passage is A→${name(b)}, find the number of walks of length $2$ from A to ${name(b)}.`,3,ans.int(s2[b]),T`The first row of the square of the adjacency matrix is ${vector(s2)}. The entry in the column for ${name(b)} is the number of walks.`),
          P(T`A report gives the number of walks of a chosen length from A to each room, but it gives only one total for ${name(b)} and ${name(c)} together. Is there a length for which this report shows which passage is the extra one?`,3,choose(rng,options,"no"),proof),
          ends]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
