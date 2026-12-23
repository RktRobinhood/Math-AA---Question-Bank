/* V13: compare what one new observation does to r and to a fitted prediction. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const N=n=>"$"+fmt.num(n)+"$", S=n=>"$"+fmt.num(Number(n.toPrecision(3)))+"$";
  const M=s=>"$"+s+"$", P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t4-v13-spectator-point",core={type,home:"ai-sl",notFor:["aa-sl","aa-hl","ai-hl"],syllabus:["4.4"],
    skills:["SL4.4.describe-correlation","SL4.4.pearson-r","SL4.4.regression-y-on-x"],
    representation:"graph",format:"value",situationKey:"spectator-point",calculator:true};
  const axes=[-2,-1,0,1,2], noise=[0,-1,2,-1,0];
  const stem="The scatter diagram shows the number of rounds completed, "+M("x")+", and the number of points scored, "+M("y")+", by some players of an arcade game. Each dot represents one player.";
  const classText=["Negative","No linear correlation","Positive"];
  function fit(data){
    const len=data.length,x=data.reduce((s,p)=>s+p[0],0)/len,y=data.reduce((s,p)=>s+p[1],0)/len;
    const ax=data.reduce((s,p)=>s+(p[0]-x)**2,0),ay=data.reduce((s,p)=>s+(p[1]-y)**2,0);
    const xy=data.reduce((s,p)=>s+(p[0]-x)*(p[1]-y),0),a=xy/ax,b=y-a*x;
    return {a,b,r:Math.abs(xy)<1e-10?0:xy/Math.sqrt(ax*ay),at:t=>a*t+b};
  }
  function setup(rng){
    const center=rng.int(4,8), base=5*rng.int(6,11), slope=rng.int(3,6), amp=rng.int(2,5);
    const target=center+rng.int(1,2), xn=center+rng.int(3,4), off=rng.int(12,21), exact=base+slope*(xn-center);
    const direction=rng.int(0,2)-1, which=rng.int(0,1), mark=which?4:0, reverse=rng.int(0,1), report=rng.int(0,1);
    const pairs=(m,z)=>axes.map((i,j)=>[center+i,base+m*i+z*noise[j]]);
    const data=pairs(slope,amp), extraOn=[xn,exact], extraOff=[xn,exact-off], alternatives=reverse?[extraOff,extraOn]:[extraOn,extraOff];
    const original=fit(data), models=alternatives.map(p=>fit([...data,p]));
    const cutoff=Number(((models[0].at(target)+models[1].at(target))/2).toFixed(2));
    return {center,base,slope,amp,xn,target,mark,pairs,data,direction,alternatives,original,models,cutoff,report};
  }
  function plot(data,mark=-1){
    const min=Math.min(...data.map(p=>p[1])),max=Math.max(...data.map(p=>p[1]));
    return {x:[data[0][0]-1,data.at(-1)[0]+1],y:[Math.floor(min/5)*5-5,Math.ceil(max/5)*5+5],
      xStep:1,yStep:5,xLabel:"Rounds",yLabel:"Points",points:data.map(([x,y],i)=>i===mark?{x,y,label:"P"}:{x,y}),functions:[],
      alt:"Rounds on the horizontal axis and points on the vertical axis. "+data.map(([x,y],i)=>(i===mark?"P: ":"")+x+" rounds, "+y+" points").join("; ")+"."};
  }
  const table=data=>({head:["Rounds","Points"],rows:data.map(p=>p.map(N))});
  const pt=([x,y])=>M("("+x+","+y+")");
  const params=(s,data)=>({data,target:s.target,alternatives:s.alternatives,cutoff:s.cutoff,report:s.report});
  const opt=(rng,v)=>ans.choice(rng,{text:classText[v],value:v},classText.flatMap((text,i)=>i===v?[]:[{text,value:i}]));
  register({...core,niceOk:true,unknown:"read-a-marked-game-result",title:"Spectator point: read a player's result",levels:[1],
    build({rng}){const s=setup(rng),slope=5*rng.int(1,3),data=s.pairs(slope,5),[x,y]=data[s.mark];
      return {stem,graph:plot(data,s.mark),params:{data,mark:s.mark},parts:[
        P("Write down the number of rounds completed by player P.",1,ans.int(x),"Read the horizontal coordinate of P."),
        P("Write down the number of points scored by player P.",1,ans.int(y),"Read the vertical coordinate of P.")
      ]};}});
  register({...core,niceOk:true,unknown:"measure-and-interpret-pearson",title:"Spectator point: compare different score patterns",levels:[2],
    build({rng}){const s=setup(rng),data=s.pairs(s.direction*s.slope,s.amp),m=fit(data);
      return {stem,graph:plot(data),table:table(data),params:params(s,data),parts:[
        P("Find Pearson's correlation coefficient, "+M("r")+".",2,ans.sf(m.r),"Enter both columns and calculate the linear correlation coefficient."),
        P("What type of linear correlation do these data show?",1,opt(rng,s.direction+1),s.direction===0?"Here the linear correlation coefficient is zero.":"The sign of "+M("r")+" gives the direction of the linear association.")
      ]};}});
  register({...core,niceOk:true,unknown:"fit-and-interpret-score-per-round",title:"Spectator point: rebuild and use the fitted score line",levels:[3],calculator:false,
    build({rng}){const s=setup(rng),m=s.original,u=s.center-2,v=s.center+2;
      return {stem:stem+" The regression line of "+M("y")+" on "+M("x")+" passes through "+pt([u,Math.round(m.at(u))])+" and "+pt([v,Math.round(m.at(v))])+".",graph:plot(s.data),params:params(s,s.data),parts:[
        P("Find the gradient of the regression line.",2,ans.int(Math.round(m.a)),"Divide the change in points by the change in rounds."),
        P("Estimate the number of points scored by a player who completes "+N(s.target)+" rounds.",2,ans.int(Math.round(m.at(s.target))),"Start from either given point on the regression line and use the gradient to find the change in points."),
        P("What does the gradient of the regression line represent?",1,ans.pick({text:"The predicted increase in points for each extra round",value:"per-round"},[{text:"The predicted number of points after no rounds",value:"intercept",why:"That is the intercept."},{text:"The predicted increase in rounds for each extra point",value:"reversed",why:"The gradient is the change in $y$ for each unit of $x$."},{text:"The mean number of points per player",value:"mean",why:"A gradient is a rate of change, not a mean."}]),"For each extra round, the regression line predicts an increase of "+S(m.a)+" points. This is a prediction, not a guarantee.")
      ]};}});
  register({...core,unknown:"separate-correlation-from-prediction",title:"Spectator point: audit one new game result",levels:[4],
    build({rng}){const s=setup(rng),p=s.alternatives[s.report],m=s.models[s.report],delta=m.at(s.target)-s.original.at(s.target);
      return {stem:stem+" The table shows the same data. The result of one more player, "+pt(p)+", is then added.",graph:plot(s.data),table:table(s.data),params:params(s,s.data),parts:[
        P("Find Pearson's correlation coefficient, "+M("r")+", for all the data including the new result.",2,ans.sf(m.r),"Keep the original observations and add this pair to the two lists. Recalculate "+M("r")+"."),
        P("Use the new regression line of "+M("y")+" on "+M("x")+" to estimate the number of points for "+N(s.target)+" rounds.",2,ans.sf(m.at(s.target)),"Use the new line rather than the original line or the value of "+M("r")+"."),
        P("The original regression line, without the new result, also gives an estimate for "+N(s.target)+" rounds. Find the value of the new estimate minus the original estimate.",2,ans.sf(Math.abs(delta)<1e-10?0:delta),"Find the regression line for the original data, then subtract its estimate "+S(s.original.at(s.target))+" from the new estimate. Use unrounded values. A change in the correlation coefficient does not tell you this difference.")
      ]};}});
  register({...core,unknown:"choose-the-verifiable-cutoff-decision",title:"Spectator point: does the disputed result change the decision?",levels:[5],
    build({rng}){const s=setup(rng),[a,b]=s.models,p=s.alternatives,vals=[a.at(s.target),b.at(s.target)],winner=vals[0]>=s.cutoff?"A":"B";
      return {stem:stem+" The table shows the same data. The result of one more player must be added, but the score sheet is not clear. The result is either A"+pt(p[0])+" or B"+pt(p[1])+", but not both. The players win a prize if the regression line of "+M("y")+" on "+M("x")+" for all the data gives an estimate of at least "+N(s.cutoff)+" points for "+N(s.target)+" rounds.",
        graph:plot(s.data),table:table(s.data),params:params(s,s.data),parts:[
          P("Estimate the number of points for "+N(s.target)+" rounds if the new result is A.",3,ans.sf(vals[0]),"Add A to the original data, find the regression line of "+M("y")+" on "+M("x")+", and substitute the number of rounds."),
          P("Estimate the number of points for "+N(s.target)+" rounds if the new result is B.",3,ans.sf(vals[1]),"Remove A and add B instead. Find the new regression line and substitute the number of rounds."),
          P("For which possible new result do the players win the prize?",2,ans.choice(rng,{text:"Only "+winner,value:winner},[{text:"Only "+(winner==="A"?"B":"A"),value:winner==="A"?"B":"A"},{text:"Both A and B",value:"both"},{text:"Neither A nor B",value:"neither"}]),
            "Compare the two unrounded estimates with "+N(s.cutoff)+". Only result "+winner+" gives an estimate that is high enough."),
          P("Explain why these data do not show that playing an extra round causes a player to score more points.",2,ans.self("The data compare results from different players and show only an association between rounds and points. Other factors, such as skill, could affect both the number of rounds and the score."),
            "Correlation does not show that one variable causes a change in the other.")
      ]};}});
})(typeof window==="undefined"?globalThis:window);
