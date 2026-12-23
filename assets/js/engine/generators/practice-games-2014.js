/* Simplified 2048-style rounds: pairs, parallel trays, and scored merges. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, N=fmt.num, I=n=>M(N(n));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t1-games-2014-merge-scoring", title="Merge Tiles: Count the Score";
  const rules="At the start of each round, group the tiles into pairs of the same value. Use each tile just once. Replace each pair with one tile worth twice as much and add that new tile’s value to the score. Only merges create tiles; the new tiles cannot merge until the next round. Play stops when one tile remains.";
  const A1=M("\\mathrm{A}_1"),A2=M("\\mathrm{A}_2"),B1=M("\\mathrm{B}_1"),B2=M("\\mathrm{B}_2");
  const rounds=k=>I(k)+(k===1?" round":" rounds");
  const cmp=[{value:-1,text:"Plan B scores more."},{value:0,text:"Both plans score the same."},{value:1,text:"Plan A scores more."}];
  const fixtures=[[],[],[]];
  for(let a=1;a<=5;a++)for(let b=1;b<=5;b++)for(let c=1;c<=5;c++)for(let d=1;d<=5;d++){
    if(a===c&&b===d)continue;
    fixtures[Math.sign(a-c+2*(b-d))+1].push([a,b,c,d]);
  }
  for(const [unknown,level] of [["complete-merge-tray",2],["compare-score-plans",5]]) register({
    type,home:"aa-sl",notFor:["ai-sl","ai-hl"],syllabus:level===2?["1.3"]:["1.3","1.5"],
    skills:level===2?["SL1.3.nth-term","SL1.3.model"]:["SL1.3.nth-term","SL1.3.model","SL1.5.integer-exponent-laws"],
    unknown,title,representation:"table",levels:[level],calculator:false,format:"value",situationKey:"merge-tile-scoring",
    build({rng}){
      if(level===2){
        const n=rng.int(2,7),e=rng.int(1,6),tiles=2**n,start=2**e,V=tiles*start;
        const table={head:["State","Tiles","Value each"],rows:[["Start",I(tiles),I(start)],["After the first round",I(tiles/2),I(start*2)]]};
        return {stem:rules+" The table shows the start of a game. All the starting tiles have the same value.",table,parts:[
          P("What is the value of the last tile?",2,ans.int(V),
            "The number of tiles halves each round, so "+M(tiles+"=2^{"+n+"}")+" tiles take "+I(n)+" rounds to merge.",
            "The value doubles each round: "+M(N(start)+"\\times 2^{"+n+"}="+N(V))+". The total value is unchanged by a merge."),
          P("What is the total score after all the rounds?",2,ans.int(n*V),
            "In each round every tile merges; the new tiles together always have value "+I(V)+".",
            "So the score is "+M(n+"\\times "+N(V)+"="+N(n*V))+".")
        ],params:{n,e}};
      }
      const target=rng.int(-1,1),v=2**rng.int(6,9),u=2*v;
      const [a,b,c,d]=rng.pick(fixtures[target+1]);
      const scoreA=a*v+b*u,scoreB=c*v+d*u,n2=2**d;
      const t1=(value,k)=>[I(2**k),I(value/2**k)];
      const table={head:["Tray","Starting tiles","Value each"],rows:[
        [A1,...t1(v,a)],[A2,...t1(u,b)],[B1,...t1(v,c)],[B2,"?","Not shown"]
      ]};
      const stem=rules+" Plan A uses trays "+A1+" and "+A2+"; Plan B uses "+B1+" and "+B2+". Each tray is played separately, and all the starting tiles in a tray have the same value. A plan's score is the sum of its two tray scores. Plan B's total score is "+M(String(scoreB))+" and the final tile in "+B2+" has value "+M(String(u))+".";
      return {stem,table,parts:[
        P("Find the score of tray "+B1+".",2,ans.int(c*v),
          "Tray "+B1+" has "+M(c===1?"2":"2^{"+c+"}")+" tiles and takes "+rounds(c)+". Its tile values sum to "+I(v)+", so it adds "+M(c+"\\times "+v+"="+c*v)+" points."),
        P("Find the number of starting tiles in tray "+B2+".",3,ans.int(n2),
          "Subtract tray "+B1+"'s score: "+M(scoreB+"-"+c*v+"="+d*u)+". Tray "+B2+" scores "+I(u)+" per round, so it takes "+rounds(d)+".",
          "The starting number of tiles is halved in each round, reaching one. Start with "+M(d===1?"2":"2^{"+d+"}="+n2)+" tiles."),
        P("Find Plan A's total score.",3,ans.int(scoreA),
          "Tray "+A1+" takes "+rounds(a)+" and scores "+I(v)+" each round. Tray "+A2+" takes "+rounds(b)+" and scores "+I(u)+" each round.",
          "Add the two scores: "+M(a+"\\times "+v+"+"+b+"\\times "+u+"="+scoreA)+"."),
        P("How many more points does the higher-scoring plan earn? Enter $0$ if the scores are equal.",1,ans.int(Math.abs(scoreA-scoreB)),
          "Subtract the smaller score from the greater one: "+M(Math.max(scoreA,scoreB)+"-"+Math.min(scoreA,scoreB)+"="+Math.abs(scoreA-scoreB))+"."),
        P("Which plan scores more?",1,ans.choice(rng,cmp.find(o=>o.value===target),cmp.filter(o=>o.value!==target)),
          "Compare Plan A's total of "+I(scoreA)+" points with Plan B's "+I(scoreB)+".")
      ],params:{a,b,c,d,u,v,target}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
