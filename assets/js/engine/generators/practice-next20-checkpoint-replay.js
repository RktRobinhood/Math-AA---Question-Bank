/* Original Practice draft: choose one Markov policy or resample before each move. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m;
  const frac=(n,d=1)=>fmt.frac(n,d).replace(/\d{4,}/g,s=>s.replace(/\B(?=(\d{3})+(?!\d))/g,"\\,"));
  const F=(n,d=1)=>M(frac(n,d)), P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const fixtures=[[],[]];
  for(const r of [45,50,55,60])for(const a of [25,35,45,55,65])for(const b of [25,35,45,55,65])
    for(const c of [30,45,60,75])for(const d of [30,45,60,75]){
      const ac=a*c,bd=b*d,x=100*r-ac,y=100*r-bd;
      if(a===b||c===d||ac===bd||x<0||y<0||x+100*a>10000||y+100*b>10000)continue;
      fixtures[Number((a-b)*(c-d)<0)].push({r,a,b,c,d,x,y});
    }
  const specs=[
    ["read-move-table",2,"Read a table of transition probabilities",["AI-AHL4.19.transition-matrix"]],
    ["two-move-policy",4,"Find the probability of winning within two moves",["AI-AHL4.19.n-step","AI-AHL4.19.sequence-probability"]],
    ["mix-policy-timing",5,"Choose a plan once or before each move",["AI-AHL4.19.n-step","AI-AHL4.19.sequence-probability","SL4.6.conditional-diagram","SL4.6.independent"]]
  ];
  for(const [unknown,level,title,skills] of specs)register({
    type:"t4-next20-checkpoint-replay",home:"ai-hl",notFor:["aa-sl","aa-hl","ai-sl"],
    syllabus:level===5?["4.19","4.6"]:["4.19"],skills,unknown,title,representation:"table",
    levels:[level],calculator:level>=4,format:"value",situationKey:"checkpoint-replay",
    build({rng}){
      const f=rng.pick(fixtures[rng.int(0,1)]),{r,a,b,c,d,x,y}=f,w=rng.int(2,8),pickA=rng.bool();
      const p=pickA?a:b,q=pickA?c:d,baseDirect=pickA?x:y;
      const offset=level===4?rng.pick([13,17,21,24,28]):0;
      const z=baseDirect+(baseDirect+100*p+offset<=10000?offset:-offset);
      const fixed=(z+p*q)/10000;
      const U=w*a+(10-w)*b,V=w*c+(10-w)*d,W=w*x+(10-w)*y;
      const via=w*a*c+(10-w)*b*d,reroll=10*W+U*V,old=r*10000;
      let stem="A player begins a game at Start (S). From S, one move takes the player to Checkpoint (C), Cleared (G) or Ended (X). From C, one move takes the player to G or X. The game stops when the player reaches G or X. The table shows the probabilities of some of these moves.";
      const columns=level===5?[0,1]:[pickA?0:1];
      const table={head:["Move",...columns.map(i=>i===0?"Plan A":"Plan B")],rows:[
        ["S to C",...columns.map(i=>F(i===0?a:b,100))],
        ["S to G",...columns.map(i=>F(level===5?(i===0?x:y):z,10000))],
        ["C to G",...columns.map(i=>F(i===0?c:d,100))]
      ]};
      const fail=10000-100*p-z;
      const thru=p*q;
      const startFail=P("Find the probability that the player moves from S to X in one move.",2,ans.frac(fail,10000),
        "The probabilities out of S sum to one: "+M("1-"+frac(p,100)+"-"+frac(z,10000)+"="+frac(fail,10000))+".");
      const viaC=P("Find the probability that the player moves from S to C and then to G.",3,ans.frac(thru,10000),
        "Multiply the ordered transition probabilities: "+M(frac(p,100)+"\\times"+frac(q,100)+"="+frac(thru,10000))+".");
      let parts;
      if(level===2)parts=[startFail,P("Find the probability that a player at C moves to X.",1,ans.frac(100-q,100),"From C the only other outcome is G, so subtract its probability from one.")];
      if(level===4)parts=[viaC,P("Find the probability that the player reaches G within two moves, to three significant figures.",3,ans.sf(fixed,3),
        "The player can also reach G in one move. Add the two probabilities: "+M(frac(z,10000)+"+"+frac(thru,10000)+"="+fmt.num(fixed)+"\\approx"+fmt.sf(fixed,3))+".")];
      if(level===5){
        stem+=" A player chooses Plan A with probability "+M("p")+" and otherwise chooses Plan B, and keeps the same plan for the whole game.";
        stem+=" Given that a player reaches G within two moves, the probability that the player visited C is "+F(via,1000*r)+".";
        const label=reroll>old?"increases":"decreases";
        const opts=["increases","decreases","stays the same"].map(value=>({value,text:"It "+value+"."}));
        parts=[
          P("Find the exact probability that a player using Plan A reaches G within two moves.",2,ans.frac(r,100),
            "Add the probabilities of reaching G in one move and of reaching G through C: "+M(frac(x,10000)+"+"+frac(a,100)+"\\times"+frac(c,100)+"="+frac(r,100))+". The same calculation gives "+F(r,100)+" for Plan B."),
          P("Find the exact value of "+M("p")+".",3,ans.frac(w,10),
            "Both plans give probability "+F(r,100)+" of reaching G within two moves. Multiply the given conditional probability by "+F(r,100)+" to get the probability of visiting C and reaching G. Solve "+M(frac(a*c,10000)+"p+"+frac(b*d,10000)+"(1-p)="+frac(via,100000))+".",
            "Rearranging gives "+M("p="+frac(w,10))+"."),
          P("The rule is changed. The player now chooses a plan before each move, independently of earlier choices, and each time chooses Plan A with probability "+M("p")+". Find the probability that the player reaches G within two moves, to three significant figures.",4,ans.sf(reroll/1000000,3),
            "Find the probability of each move, using both plans: S to G is "+F(W,100000)+", S to C is "+F(U,1000)+" and C to G is "+F(V,1000)+".",
            "Add the probabilities of the two ways to reach G: "+M(frac(W,100000)+"+"+frac(U,1000)+"\\times"+frac(V,1000)+"="+fmt.num(reroll/1000000)+"\\approx"+fmt.sf(reroll/1000000,3))+"."),
          P("What effect does the new rule have on the probability that a player reaches G within two moves?",1,ans.choice(rng,opts.find(o=>o.value===label),opts.filter(o=>o.value!==label)),
            "Compare "+F(reroll,1000000)+" with "+F(r,100)+", the probability when the same plan is kept.")
        ];
      }
      return {stem,table,parts,params:{...f,level,w,pickA,U,V,W,via,reroll}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
