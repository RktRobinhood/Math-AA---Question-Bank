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
  const rule="A code uses three different letters chosen from A, B, C, D and E. Every test uses three different letters. A letter in the right slot counts only in that column. The other column counts letters in the code but in a different slot.";
  const demo=" Example: with code DBC and test ABC, B and C are in the right slots and A is absent. The report is two in Right slot and zero in Other slot.";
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
  register({...core,unknown:"read-score",levels:[1],title:"Code board: read a test report",
    build({rng:r}){const secret=r.pick(codes),guess=r.pick(codes.filter(q=>q!==secret)),a=score(secret,guess);
      return {table:table([row(guess,a)]),params:{secret,guess,a},stem:rule+demo+" This completed board shows the test result for a different code.",parts:[
        P("Read the number of letters in a different slot.",1,ans.int(a[1]),"Read the Other slot column; the same number is not necessarily in Right slot.")
      ]};}});
  register({...core,unknown:"count-restricted-codes",levels:[2],title:"Code board: count codes with a restricted letter",
    build({rng:r}){
      const size=r.int(4,8), letters=[..."ABCDEFGH"].slice(0,size);
      const letter=r.pick(letters), first=r.int(1,3), extra=r.int(0,1);
      const forbidden=extra?[first,r.pick([1,2,3].filter(slot=>slot!==first))].sort((a,b)=>a-b):[first];
      const shown=forbidden.map(M).join(" and ");
      return {table:{head:["Required letter","Forbidden slots"],rows:[[letter,shown]]},
        params:{letter,slot:first,letters,forbidden},
        stem:"A code has three slots. Use three different letters from "+letters.join(", ")+". The restriction is shown on the board.",
        parts:[
          P("How many codes contain "+letter+" without using it in the forbidden slot"+(extra?"s":"")+"?",2,ans.int((3-forbidden.length)*(size-1)*(size-2)),
            "Place "+letter+" in any allowed slot. Fill the other slots in order using the remaining alphabet, without reusing a letter."),
          P("How many codes do not contain "+letter+" at all?",1,ans.int((size-1)*(size-2)*(size-3)),
            "Remove "+letter+" from the alphabet and fill the three ordered slots without reusing a letter.")
        ]};}});
  register({...core,unknown:"count-after-one-clue",levels:[3],title:"Code board: count remaining possibilities after one test",
    build({rng:r}){const g=r.pick(codes),a=r.pick([[1,1],[2,0],[0,2],[0,3]]);
      const pool=codes.filter(s=>key(score(s,g))===key(a));
      const detail=a[0]===1?"Choose the fixed letter in three ways, the displaced letter in two ways and a new letter in two ways. The displaced letter has one remaining legal position.":a[0]===2?"Choose which one of the three positions changes, then choose one of the two letters outside the test.":a[1]===2?"Choose two of the three tested letters and one of the two untested letters. For each such trio, there are three arrangements putting neither tested letter into its original slot.":"All three tested letters are present but no letter is in its original slot. Choose either of the two circular shifts.";
      return {table:table([row(g,a)]),params:{g,a},stem:rule+demo,parts:[P("How many codes could produce this report?",5,ans.int(pool.length),detail,"These choices are disjoint and cover all permissible codes.")]};}});
  register({...core,unknown:"combine-two-code-clues",levels:[4],title:"Code board: combine two clues",
    build({rng:r}){const l=pickPerm(r), tr=q=>transform(q,l), [t,a]=r.pick([["BCA",[1,1]],["ACB",[2,0]],["ACB",[0,2]],["ABD",[2,0]]]);
      const rows=[[tr("ABC"),[1,1]],[tr(t),a]],pool=codes.filter(w=>rows.every(([g,z])=>key(score(w,g))===key(z)));const s={rows,pool};
      return {table:table(s.rows.map(([g,a])=>row(g,a))),params:s,stem:rule+demo,parts:[
      P("Find how many codes satisfy both reports.",5,ans.int(s.pool.length),
        "Keep only codes giving both counts in both rows. An efficient check is to group by which letters from the first test remain, and then check the remaining positions.",
        "The surviving codes are "+s.pool.join(", ")+".")
    ]};}});
  register({...core,unknown:"choose-a-diagnostic-code-test",levels:[5],title:"Code board: choose the final test",
    build({rng:r}){const s=clues(r),order=r.pick([[0,1],[1,0]]),first=s.tries[order[0]],other=s.tries[order[1]],win=s.winner??2,options=[...s.tries,"Neither test"];
      return {table:table(s.rows.map(([g,a])=>row(g,a))),params:{...s,order},stem:rule+demo+" You may run one more test, "+first+" or "+other+". A test always identifies the code if no two remaining codes report the same pair. If both tests do that, choose the test that could itself be the code.",parts:[
        P("How many codes remain after the two reports?",3,ans.int(s.pool.length),"Keep only codes giving both reports: "+s.pool.join(", ")+"."),
        P("How many different reports could test "+first+" give among those codes?",3,ans.int(s.counts[order[0]]),scoreWork(first,s.pool),"Count each different pair once."),
        P("Which final test should you choose?",3,ans.choice(r,option(options[win]),options.filter((_,i)=>i!==win).map(option)),
          scoreWork(other,s.pool),
          s.diagnostic.length===1?"Only "+options[win]+" gives a different report for each code."+(s.valid[win]?" It could also itself be the code.":" It need not itself be a possible code."):
            s.diagnostic.length===2?"Both tests give a different report for each code. Only "+options[win]+" is one of the remaining possible codes, so it wins the tie-break.":
            "Both tests repeat at least one report, so neither always identifies the code.")
      ]};}});
})(typeof window==="undefined"?globalThis:window);
