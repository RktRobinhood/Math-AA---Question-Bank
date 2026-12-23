/* Original game scoreboards for a test of independence. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  function arenaFixture(m,d,w,v,scale){
 const attendance=[[m+d,m-d],[m-d,m+d]].map(row=>row.map(n=>5*scale*n));
 const rates=[w,v]; const wins=attendance.map(row=>row.map((n,j)=>n*rates[j]/5));
 const rows=attendance.map((row,i)=>{const a=wins[i][0]+wins[i][1];return [a,row[0]+row[1]-a]});
 const N=rows.flat().reduce((s,n)=>s+n,0), sums=rows.map(r=>r[0]+r[1]), totals=[rows[0][0]+rows[1][0],rows[0][1]+rows[1][1]];
 const expected=sums.map(z=>totals.map(t=>z*t/N));
 const chi=rows.reduce((s,row,i)=>s+row.reduce((z,n,j)=>z+(n-expected[i][j])**2/expected[i][j],0),0);
 return {attendance,rates,wins,rows,N,expected,chi,reject:chi>3.841458820694};
}
  const modes=[["fill-a-scoreboard-cell",3,"Recover counts from a clipped scoreboard",["AI-SL4.11.complete-contingency-table","AI-SL4.11.expected-frequencies"]],["test-an-arena-association",4,"Test whether wins are associated with arena mode",["AI-SL4.11.expected-frequencies","AI-SL4.11.chi-squared-independence","AI-SL4.11.conclusion"]],["challenge-the-causal-story",5,"Test an association and challenge a causal explanation",["AI-SL4.11.complete-contingency-table","AI-SL4.11.expected-frequencies","AI-SL4.11.chi-squared-independence","AI-SL4.11.conclusion"]]];
  const rule=3.841458820694;
  function scoreboard(data){
    const shapes=[];
    const label=(x,y,text)=>shapes.push({type:"text",at:[x,y],text});
    for(let i=0;i<2;i++){
      const y=1.1-i*2.2;
      shapes.push({type:"polygon",points:[[-2.65,y-.88],[2.65,y-.88],[2.65,y+.88],[-2.65,y+.88]]});
      label(0,y+.42,"ARENA "+["A","B"][i]);
      label(0,y-.28,data[i]);
    }
    return {shapes,compact:true,alt:"Scoreboard. Arena A: "+data[0]+". Arena B: "+data[1]+"."};
  }
  for(const [unknown,level,title,skills] of modes)register({
    type:"t4-next20-arena-independence",home:"ai-sl",notFor:["aa-sl","aa-hl"],syllabus:["4.11"],skills,unknown,title,representation:"table",
    levels:[level],calculator:level>3,format:"value",situationKey:"arena-mode-win-audit",
    build({rng:r}){
      let f;
      for(let attempt=0;attempt<12;attempt++){
        const m=r.int(6,12),d=r.int(1,m-2),candidate=arenaFixture(m,d,r.int(1,2),r.int(3,4),r.int(1,6));
        if(Math.abs(candidate.chi-rule)>.075){f=candidate;break;}
      }
      f=f||arenaFixture(8,3,1,3,2);
      const swap=!!r.int(0,1),order=swap?[1,0]:[0,1], which=r.int(0,1),shown=1-which, name=["A","B"][which],other=["A","B"][shown];
      const mat=order.map(i=>f.rows[i]), sizes=mat.map(c=>c[0]+c[1]), totalWins=mat[0][0]+mat[1][0], grand=sizes[0]+sizes[1];
      const exp=sizes[which]*totalWins/grand, askLoss=!!r.int(0,1);
      const parts=[], fields=[];
      for(let i=0;i<2;i++)fields.push(sizes[i]+" players · "+(i===shown?mat[i][0]+" wins":"Wins not shown"));
      const graph=scoreboard(fields);
      let stem="Players chose Arena A or Arena B in an online game. The scoreboard gives counts from a random sample of players, with one independently played round per player. Across both arenas, "+F(totalWins)+" players won.";
      parts.push(P("Find how many players "+(askLoss?"did not win":"won")+" in Arena "+name+".",level===3?2:1,ans.int(mat[which][askLoss?1:0]),"Subtract Arena "+other+"'s wins from the combined total."+(askLoss?" Then subtract those wins from Arena "+name+"'s player count.":"")));
      if(level===3){
        parts.push(P("Calculate the expected number of wins in Arena "+name+" if arena and result are independent. Give an exact answer.",3,ans.frac(sizes[which]*totalWins,grand),
          "Multiply Arena "+name+"'s total by the combined proportion of wins."));
      }else{
        stem+=" Use a chi-squared test of independence at the "+M("5\\%")+" level. The critical value for one degree of freedom is "+F(3.841)+".";
        if(level===4)parts.push(P("Write down the degrees of freedom of the complete win/not-win table.",1,ans.int(1),"The table has two arena rows and two result columns."));
        parts.push(P("Calculate the chi-squared statistic. Give your answer to three significant figures.",3,ans.sf(f.chi,3),
          "Use Arena A and B as the rows and won/not won as the columns. Subtract the shown wins from each arena total to obtain the not-won counts. Enter this table into the independence test. The expected count for wins in Arena "+name+" is "+F(exp)+"."));
        const reject={text:"There is evidence of an association.",value:"reject"};
        const retain={text:"There is insufficient evidence of an association.",value:"retain"};
        const cause={text:"The test shows that arena choice causes a change in win rate.",value:"cause"};
        parts.push(P("What is the conclusion of the test?",2,ans.choice(r,f.reject?reject:retain,[f.reject?retain:reject,cause]),
          "Compare the statistic with "+F(3.841)+". "+(f.reject?"It is larger, so reject independence.":"It is smaller, so do not reject independence. This does not prove independence.")));
      }
      let table;
      if(level===5){
        stem+=" The table gives wins out of players, by arena and experience group.";
        table={head:["Group","A","B"],rows:[0,1].map(j=>[j?"Veteran":"New",...order.map(i=>F(f.wins[i][j])+" of "+F(f.attendance[i][j]))])};
        const good={text:"The arenas have equal win rates within each experience group.",value:"same"};
        const wrong=[{text:"The same arena has a higher win rate within both groups.",value:"both"},{text:"The arena with the higher win rate switches between groups.",value:"switch"}];
        parts.push(P("Compare the win rates within each experience group. Which statement fits the table?",2,ans.choice(r,good,wrong),
          "Divide wins by players separately for each experience group and arena. For both arenas, the new-player rate is "+F(f.rates[0]*20)+" percent and the experienced-player rate is "+F(f.rates[1]*20)+" percent."));
        parts.push(P("Why could a combined result alone, even a significant one, not show that switching arenas changes an individual player's chance of winning?",2,
          ans.self("Players chose their arenas, and the arenas attracted different proportions of experienced players. Experience is an alternative explanation for different overall win rates."),
          "The mix of new and experienced players differs between the two arenas. Comparing their overall win rates does not hold experience fixed."));
      }
      return {stem,table,graph,parts,params:{arena:f,mat,sizes,which,shown,order,totalWins,grand,askLoss}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
