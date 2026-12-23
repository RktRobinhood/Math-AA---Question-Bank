/* Original rail board: compare affine score rules under a piece budget. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=fmt.m, F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  function railFixture({k,d,a,p,q,b,K}){
 const slopes=[a,a+p,a+p+q],base=[b+p*k,b,b-q*(k+d)];
 const pieces=[K-1,K,K+1];
 const score=x=>base.map((v,i)=>v+slopes[i]*x);
 return {k,d,a,p,q,b,K,slopes,base,pieces,score,minBonus:k+d+1};
}
  const names=["A","B","C"];
  function diagram(f,order){
    const shapes=[];
    const text=(x,y,text)=>shapes.push({type:"text",at:[x,y],text});
    for(let i=0;i<3;i++){
      const route=order[i], y=3-3*i, at=[2,y], end=[9,y];
      shapes.push({type:"line",from:[0,0],to:at},{type:"line",from:at,to:end},{type:"line",from:end,to:[11,0]});
      text(5.5,y+.65,names[route]+": "+f.pieces[route]+" pieces");
      text(5.5,y-.66,"Base "+f.base[route]+" · "+f.slopes[route]+" bonuses");
    }
    text(-.9,0,"Start");text(11.9,0,"Finish");
    return {shapes,compact:true,alt:"Rail routes from Start to Finish. "+order.map(i=>names[i]+": "+f.pieces[i]+" pieces, "+f.base[i]+" base points, "+f.slopes[i]+" bonuses").join("; ")+". Each bonus is worth the same number of points."};
  }
  const modes=[["score-from-route-map",3,"Find the score for a route",["SL2.1.line-model","SL2.2.evaluate-notation"]],["route-break-even",4,"Find when two routes have the same score",["SL2.1.line-model","SL2.1.intersection-lines","SL2.2.evaluate-notation"]],["value-of-an-extra-piece",5,"Find when one extra piece improves the best score",["SL2.1.line-model","SL2.1.intersection-lines","SL2.2.evaluate-notation","SL2.2.domain"]]];
  for(const [unknown,level,title,skills] of modes)register({
    type:"t2-next20-rail-map-bonus",home:"aa-sl",notFor:["ai-sl","ai-hl"],syllabus:["2.1","2.2"],skills,unknown,title,representation:"graph",
    levels:[level],calculator:false,format:"value",situationKey:"rail-map-piece-budget",
    build({rng:r}){
      const f=railFixture({k:r.int(2,7),d:r.int(2,5),a:r.int(1,3),p:r.int(1,2),q:r.int(1,2),b:r.int(30,42),K:r.int(5,8)});
      const a=r.int(0,2),t=r.int(0,1),order=[a,(a+1+t)%3,(a+2-t)%3],route=names[a], x=r.int(0,f.k+f.d+2);
      const graph=diagram(f,order);
      const stem0="In a railway game, a player builds one route from Start to Finish. The map shows the number of track pieces each route needs, its base score and the number of bonuses it earns. Each bonus adds "+M("x")+" points to the base score, where "+M("x")+" is a non-negative whole number.";
      const stem=stem0+(level<4?"":" The player has "+F(f.K)+" track pieces and does not have to use all of them.");
      const score=f.base[a]+f.slopes[a]*x;
      const rule=i=>M(f.base[i]+"+"+(f.slopes[i]===1?"":f.slopes[i])+"x");
      const best=(bonus,budget)=>[0,1,2].filter(i=>f.pieces[i]<=budget).sort((j,k)=>f.score(bonus)[k]-f.score(bonus)[j])[0];
      const choices=names.map(value=>({text:"Route "+value,value}));
      const winner=(when,budget,prompt,marks)=>{
        const i=best(when,budget);
        return P(prompt,marks,ans.choice(r,choices[i],choices.filter((_,k)=>k!==i)),
          "Keep only routes needing at most "+F(budget)+" pieces. Substitute "+M("x="+when)+" into the expressions for their scores and compare.");
      };
      let parts,probe=null;
      if(level===3){
        parts=[P("Find how much the score for route "+route+" increases when "+M("x")+" increases by one.",2,ans.int(f.slopes[a]),"The score is a linear function of "+M("x")+". The number of bonuses is its gradient."),
          P("Find the total score for route "+route+" when "+M("x="+x)+".",3,ans.int(score),"Add the base score to the number of bonuses times "+F(x)+". The score is "+rule(a)+".")];
      }else if(level===4){
        probe=r.int(0,1)?r.int(0,f.k-1):r.int(f.k+1,f.k+f.d+2);
        parts=[P("Only two of the routes can be built. Find the value of "+M("x")+" for which these two routes have the same score.",3,ans.int(f.k),"Only A and B can be built. Set "+rule(0)+" equal to "+rule(1)+" and solve."),
          winner(probe,f.K,"Which route should the player build to get the higher score when "+M("x="+probe)+"?",2)];
      }else{
        probe=r.int(0,1)?r.int(f.k+1,f.k+f.d-1):r.int(f.k+f.d+1,f.k+f.d+3);
        parts=[P("The player is given one extra track piece. Find the value of "+M("x")+" for which routes B and C have the same score.",3,ans.int(f.k+f.d),"Set "+rule(1)+" equal to "+rule(2)+" and solve."),
          winner(probe,f.K+1,"With the extra piece, which route should the player build to get the highest score when "+M("x="+probe)+"?",2),
          P("Find the smallest value of "+M("x")+" for which the extra piece increases the highest score the player can get.",3,ans.int(f.minBonus),
            "C is the only extra route that can now be built. At "+M("x="+(f.k+f.d))+" it has the same score as B, and A has a lower score. The score for C has the greatest gradient, so C first has the highest score at "+M("x="+f.minBonus)+". For smaller values of "+M("x")+", B has a higher score than C.")];
      }
      const {score:discard,...params}=f;
      return {stem,graph,parts,params:{...params,order,route:a,x,probe}};
    }
  });
})(typeof window==="undefined"?globalThis:window);
