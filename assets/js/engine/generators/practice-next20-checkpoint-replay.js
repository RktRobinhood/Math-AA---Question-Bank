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
    ["read-move-table",2,"Read a replay transition table",["AI-AHL4.19.transition-matrix"]],
    ["two-move-policy",4,"Follow a fixed replay policy for two moves",["AI-AHL4.19.n-step","AI-AHL4.19.sequence-probability"]],
    ["mix-policy-timing",5,"Choose once or redraw the replay policy",["AI-AHL4.19.n-step","AI-AHL4.19.sequence-probability","SL4.6.conditional-diagram","SL4.6.independent"]]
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
      let stem="A game starts at Start (S). A move from S can reach Checkpoint (C), Cleared (G), or Ended (X). From C it can reach only G or X. Once at G or X, the game stays there. The table shows the one-move probabilities that are known. Any chance left over at S or C goes to X.";
      const columns=level===5?[0,1]:[pickA?0:1];
      const table={head:["Move",...columns.map(i=>i===0?"Plan A":"Plan B")],rows:[
        ["S to C",...columns.map(i=>F(i===0?a:b,100))],
        ["S to G",...columns.map(i=>F(level===5?(i===0?x:y):z,10000))],
        ["C to G",...columns.map(i=>F(i===0?c:d,100))]
      ]};
      const fail=10000-100*p-z;
      const thru=p*q;
      const startFail=P("Find the probability of moving from S to X in one move.",2,ans.frac(fail,10000),
        "The probabilities out of S sum to one: "+M("1-"+frac(p,100)+"-"+frac(z,10000)+"="+frac(fail,10000))+".");
      const viaC=P("Find the probability of going from S to C and then to G.",3,ans.frac(thru,10000),
        "Multiply the ordered transition probabilities: "+M(frac(p,100)+"\\times"+frac(q,100)+"="+frac(thru,10000))+".");
      let parts;
      if(level===2)parts=[startFail,P("Find the probability of moving from C to X.",1,ans.frac(100-q,100),"From C the only other outcome is G, so subtract its probability from one.")];
      if(level===4)parts=[viaC,P("Find the probability of reaching G by the end of move two. Give three significant figures.",3,ans.sf(fixed,3),
        "Count the direct first-move clear as well as the two-move route: "+M(frac(z,10000)+"+"+frac(thru,10000)+"="+fmt.num(fixed)+"\\approx"+fmt.sf(fixed,3))+".")];
      if(level===5){
        stem+=" In the first rule a player chooses Plan A with probability "+M("p")+" and otherwise chooses Plan B, then keeps that plan for the whole run.";
        stem+=" For players who reach G by the end of move two, the fraction who visited C is "+F(via,1000*r)+". Give exact probabilities unless stated otherwise.";
        const label=reroll>old?"increases":"decreases";
        const opts=["increases","decreases","stays the same"].map(value=>({value,text:"It "+value+"."}));
        parts=[
          P("By the end of move two, what is the probability of reaching G if the player keeps Plan A?",2,ans.frac(r,100),
            "Add the direct first-move clear to the checkpoint route: "+M(frac(x,10000)+"+"+frac(a,100)+"\\times"+frac(c,100)+"="+frac(r,100))+". The same calculation gives "+F(r,100)+" for Plan B."),
          P("Find "+M("p")+".",3,ans.frac(w,10),
            "Multiply the conditional fraction by "+F(r,100)+" to get the probability of visiting C and clearing. Solve "+M(frac(a*c,10000)+"p+"+frac(b*d,10000)+"(1-p)="+frac(via,100000))+".",
            "Rearranging gives "+M("p="+frac(w,10))+"."),
          P("The player instead redraws the plan independently before each move, with the same probability "+M("p")+" of choosing A. Find the probability of reaching G by the end of move two. Give three significant figures.",4,ans.sf(reroll/1000000,3),
            "Mix each transition separately: direct clear "+F(W,100000)+", reach C "+F(U,1000)+", then clear from C "+F(V,1000)+".",
            "Add the two clearing routes: "+M(frac(W,100000)+"+"+frac(U,1000)+"\\times"+frac(V,1000)+"="+fmt.num(reroll/1000000)+"\\approx"+fmt.sf(reroll/1000000,3))+"."),
          P("How does redrawing before each move change the probability of clearing by the end of move two?",1,ans.choice(rng,opts.find(o=>o.value===label),opts.filter(o=>o.value!==label)),
            "Compare "+F(reroll,1000000)+" with the fixed-plan probability "+F(r,100)+".")
        ];
      }
      return {stem,table,parts,params:{...f,level,w,pickA,U,V,W,via,reroll}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
