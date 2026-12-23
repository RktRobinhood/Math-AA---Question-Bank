/* V2-06: original three-slot code board; clue counts and distinct diagnostic partitions. */
(function(root){
  "use strict";
  const {register,ans}=root.QBEngine;
  const type="t1-v2-code-board", skills=["AHL1.10.multiplication-addition","AHL1.10.restricted-arrangements"];
  const core={type,home:"aa-hl",notFor:["aa-sl","ai-sl","ai-hl"],syllabus:["1.10"],skills,representation:"table",format:"value",situationKey:"three-slot-code-board",calculator:false};
  const alphabet=[..."ABCDE"];
  const codes=alphabet.flatMap(a=>alphabet.filter(b=>b!==a).flatMap(b=>alphabet.filter(c=>c!==a&&c!==b).map(c=>a+b+c)));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const score=(s,g)=>[ [...g].filter((x,i)=>s[i]===x).length, [...g].filter((x,i)=>s.includes(x)&&s[i]!==x).length ];
  const key=(a)=>a.join("/"), M=x=>"$"+x+"$";
  const row=(g,a)=>[g,...a.map(M)];
  const table=(rows)=>({head:["Test","Right slot","Other slot"],rows});
  const rule="A secret code has three different letters, in order, chosen from A, B, C, D and E. A test is a guess of three different letters. In the table, Right slot is the number of letters in the test that are in the correct position. Other slot is the number of letters in the test that are in the code but in a different position.";
  const demo=" For example, if the code is DBC and the test is ABC, then B and C are in the correct positions and A is not in the code. The result is "+M(2)+" for Right slot and "+M(0)+" for Other slot.";
  const option=(x)=>({value:x,text:x});
  function pickPerm(r){
    const l=alphabet.slice(),ord=[];
    while(l.length)ord.push(l.splice(r.int(0,l.length-1),1)[0]);
    return ord;
  }
  function transform(s,l){return [...s].map(x=>l[alphabet.indexOf(x)]).join("");}
  // Curated clue boards exercise five pool sizes and all diagnostic outcomes.
  // Selecting a board before renaming letters changes the mathematics, not just the labels.
  const challengeBoards=[
    [[2,0],"ACB",[1,1],["ABD","ACD"]],
    [[0,2],"ACD",[0,2],["BDA","BDE"]],
    [[2,0],"ACB",[1,1],["ACD","BAD"]],
    [[0,2],"ACD",[0,2],["ACB","BDE"]],
    [[0,2],"ACD",[0,2],["BAD","BDE"]],
    [[2,0],"BCA",[0,2],["ACD","ADE"]],
    [[1,1],"BCA",[1,1],["ABD","ADB"]],
    [[0,2],"ABD",[0,1],["ABE","CEB"]],
    [[0,2],"ACD",[0,2],["ABD","BDA"]],
    [[2,0],"ACB",[1,1],["ADE","BAD"]],
    [[0,2],"ACD",[0,2],["BAD","BAE"]],
    [[0,2],"ABD",[0,1],["ACB","ACE"]],
    [[0,2],"ABD",[0,2],["ACD","BCD"]],
    [[0,2],"ACB",[0,2],["BAD","DAB"]]
  ];
  function clues(r){
    const [report1,guess2,report2,tests]=r.pick(challengeBoards);
    const l=pickPerm(r), tr=s=>transform(s,l);
    const rows=[[tr("ABC"),report1],[tr(guess2),report2]];
    const tries=tests.map(tr);
    const pool=codes.filter(s=>rows.every(([g,a])=>key(score(s,g))===key(a)));
    const counts=tries.map(t=>new Set(pool.map(s=>key(score(s,t)))).size);
    const valid=tries.map(t=>pool.includes(t));
    const diagnostic=tries.map((_,i)=>i).filter(i=>counts[i]===pool.length);
    const winner=diagnostic.length===2?diagnostic.find(i=>valid[i]):diagnostic[0];
    return {rows,tries,pool,counts,valid,diagnostic,winner};
  }
  function scoreWork(g,pool){return pool.map(s=>s+": "+M("("+score(s,g).join(", ")+")")).join("; ")+".";}
  register({...core,unknown:"read-score",levels:[1],title:"Code board: read a test result",
    build({rng:r}){const secret=r.pick(codes),guess=r.pick(codes.filter(q=>q!==secret)),a=score(secret,guess);
      return {table:table([row(guess,a)]),params:{secret,guess,a},stem:rule+demo+" The table shows the result of a test for a different code.",parts:[
        P("Write down the number of letters in the test that are in the code but in a different position.",1,ans.int(a[1]),"Read the number in the Other slot column.")
      ]};}});
  register({...core,unknown:"count-restricted-codes",levels:[2],title:"Code board: count codes with a restricted letter",
    build({rng:r}){
      const size=r.int(4,8), letters=[..."ABCDEFGH"].slice(0,size);
      const letter=r.pick(letters), first=r.int(1,3), extra=r.int(0,1);
      const forbidden=extra?[first,r.pick([1,2,3].filter(slot=>slot!==first))].sort((a,b)=>a-b):[first];
      const shown=forbidden.map(M).join(" and ");
      return {table:{head:["Letter","Slots where it is not allowed"],rows:[[letter,shown]]},
        params:{letter,slot:first,letters,forbidden},
        stem:"A code has three slots, numbered "+M(1)+", "+M(2)+" and "+M(3)+". Each slot contains one of the letters "+letters.join(", ")+", and the three letters are different. The table shows "+(extra?"the slots":"the slot")+" where "+letter+" is not allowed.",
        parts:[
          P("Find the number of codes that contain "+letter+" in an allowed slot.",2,ans.int((3-forbidden.length)*(size-1)*(size-2)),
            "Place "+letter+" in any allowed slot. Fill the other two slots in order with different letters from the rest of the list."),
          P("Find the number of codes that do not contain "+letter+".",1,ans.int((size-1)*(size-2)*(size-3)),
            "Remove "+letter+" from the list. Fill the three slots in order with different letters.")
        ]};}});
  register({...core,unknown:"count-after-one-clue",levels:[3],title:"Code board: count the possible codes after one test",
    build({rng:r}){const g=r.pick(codes),a=r.pick([[1,1],[2,0],[0,2],[0,3]]);
      const pool=codes.filter(s=>key(score(s,g))===key(a));
      const detail=a[0]===1?"Choose the letter in the correct position in three ways, the displaced letter in two ways and a new letter in two ways. The displaced letter has one possible position.":a[0]===2?"Choose which one of the three positions changes, then choose one of the two letters outside the test.":a[1]===2?"Choose two of the three tested letters and one of the two untested letters. For each such set of three letters, there are three arrangements in which neither tested letter is in its original slot.":"All three tested letters are present but no letter is in its original slot. There are two such arrangements.";
      return {table:table([row(g,a)]),params:{g,a},stem:rule+demo,parts:[P("Find the number of codes that give this result.",5,ans.int(pool.length),detail,"This counts every possible code exactly once.")]};}});
  register({...core,unknown:"combine-two-code-clues",levels:[4],title:"Code board: combine two clues",
    build({rng:r}){const l=pickPerm(r), tr=q=>transform(q,l), [t,a]=r.pick([["BCA",[1,1]],["ACB",[2,0]],["ACB",[0,2]],["ABD",[2,0]]]);
      const rows=[[tr("ABC"),[1,1]],[tr(t),a]],pool=codes.filter(w=>rows.every(([g,z])=>key(score(w,g))===key(z)));const s={rows,pool};
      return {table:table(s.rows.map(([g,a])=>row(g,a))),params:s,stem:rule+demo,parts:[
      P("Find the number of codes that give both of these results.",5,ans.int(s.pool.length),
        "Keep only the codes that agree with both rows of the table. Consider which letters from the first test are in the code, then check the positions.",
        "The possible codes are "+s.pool.join(", ")+".")
    ]};}});
  register({...core,unknown:"choose-a-diagnostic-code-test",levels:[5],title:"Code board: choose the final test",
    build({rng:r}){const s=clues(r),order=r.pick([[0,1],[1,0]]),first=s.tries[order[0]],other=s.tries[order[1]],win=s.winner??2,options=[...s.tries,"Neither test is certain to identify the code."];
      return {table:table(s.rows.map(([g,a])=>row(g,a))),params:{...s,order},stem:rule+demo+" After the two tests in the table, one more test is allowed: "+first+" or "+other+". A test is certain to identify the code if every remaining possible code gives a different result. If both tests are certain to identify the code, the better test is the one that could itself be the code.",parts:[
        P("Find the number of codes that are still possible after the two results in the table.",3,ans.int(s.pool.length),"Keep only the codes that agree with both results: "+s.pool.join(", ")+"."),
        P("Find the number of different results that test "+first+" could give for these codes.",3,ans.int(s.counts[order[0]]),scoreWork(first,s.pool),"Count each different result once."),
        P("Which is the better test to use next?",3,ans.choice(r,option(options[win]),options.filter((_,i)=>i!==win).map(option)),
          scoreWork(other,s.pool),
          s.diagnostic.length===1?"Only "+options[win]+" gives a different result for each code."+(s.valid[win]?"":" It does not have to be a possible code itself."):
            s.diagnostic.length===2?"Both tests give a different result for each code. Only "+options[win]+" is one of the remaining possible codes, so it is the better test.":
            "For both tests, at least two codes give the same result, so neither is certain to identify the code.")
      ]};}});
})(typeof window==="undefined"?globalThis:window);
