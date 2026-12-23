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
  const stem="An arcade game records rounds completed, "+M("x")+", and points scored, "+M("y")+", for different players. Each dot represents one player's result.";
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
        P("Read the number of rounds for the player marked P.",1,ans.int(x),"Read P's horizontal coordinate."),
        P("Read the number of points for that player.",1,ans.int(y),"Read P's vertical coordinate.")
      ]};}});
  register({...core,niceOk:true,unknown:"measure-and-interpret-pearson",title:"Spectator point: compare different score patterns",levels:[2],
    build({rng}){const s=setup(rng),data=s.pairs(s.direction*s.slope,s.amp),m=fit(data);
      return {stem,graph:plot(data),table:table(data),params:params(s,data),parts:[
        P("Find Pearson's correlation coefficient, "+M("r")+".",2,ans.sf(m.r),"Enter both columns and calculate the linear correlation coefficient."),
        P("What kind of linear correlation does this data show?",1,opt(rng,s.direction+1),s.direction===0?"Here the linear correlation coefficient is zero.":"The sign of "+M("r")+" gives the direction of the linear association.")
      ]};}});
  register({...core,niceOk:true,unknown:"fit-and-interpret-score-per-round",title:"Spectator point: rebuild and use the fitted score line",levels:[3],calculator:false,
    build({rng}){const s=setup(rng),m=s.original,u=s.center-2,v=s.center+2;
      return {stem:stem+" The fitted line of "+M("y")+" on "+M("x")+" passes through "+pt([u,Math.round(m.at(u))])+" and "+pt([v,Math.round(m.at(v))])+".",graph:plot(s.data),params:params(s,s.data),parts:[
        P("Find the gradient of the fitted line.",2,ans.int(Math.round(m.a)),"Divide the change in fitted points by the change in rounds."),
        P("Estimate the points scored by a player who completes "+N(s.target)+" rounds.",2,ans.int(Math.round(m.at(s.target))),"Starting from either given point on the fitted line, use the gradient to find the required change in fitted points."),
        P("Which statement interprets the fitted gradient?",1,ans.pick({text:"The predicted increase in points for each extra round",value:"per-round"},[{text:"The predicted number of points after no rounds",value:"intercept",why:"That is the intercept."},{text:"The predicted increase in rounds for each extra point",value:"reversed",why:"The gradient is the change in $y$ for each unit of $x$."},{text:"The mean number of points per player",value:"mean",why:"A gradient is a rate of change, not a mean."}]),"For each extra round, the fitted model estimates an increase of "+S(m.a)+" points. This is a prediction, not a guarantee.")
      ]};}});
  register({...core,unknown:"separate-correlation-from-prediction",title:"Spectator point: audit one new game result",levels:[4],
    build({rng}){const s=setup(rng),p=s.alternatives[s.report],m=s.models[s.report],delta=m.at(s.target)-s.original.at(s.target);
      return {stem:stem+" The scorekeeper adds one result, "+pt(p)+".",graph:plot(s.data),table:table(s.data),params:params(s,s.data),parts:[
        P("Find Pearson's "+M("r")+" after including that result.",2,ans.sf(m.r),"Keep the original observations and add this pair to the two lists. Recalculate "+M("r")+"."),
        P("Estimate the points at "+N(s.target)+" rounds using the updated regression line of "+M("y")+" on "+M("x")+".",2,ans.sf(m.at(s.target)),"Use the updated line rather than the old line or the value of "+M("r")+"."),
        P("Find the updated estimate minus the original estimate. Use unrounded values to calculate this change.",2,ans.sf(Math.abs(delta)<1e-10?0:delta),"Fit the original data separately, then subtract its estimate "+S(s.original.at(s.target))+" from the updated estimate. A change in the correlation coefficient does not tell you this difference.")
      ]};}});
  register({...core,unknown:"choose-the-verifiable-cutoff-decision",title:"Spectator point: does the disputed result change the decision?",levels:[5],
    build({rng}){const s=setup(rng),[a,b]=s.models,p=s.alternatives,vals=[a.at(s.target),b.at(s.target)],winner=vals[0]>=s.cutoff?"A":"B";
      return {stem:stem+" One more observation belongs in the data. The score sheet shows two possible readings for it: report A "+pt(p[0])+" or report B "+pt(p[1])+". Fit each alternative separately; do not add both. The organiser displays a ‘target reached’ badge if the fitted estimate at "+N(s.target)+" rounds is at least "+N(s.cutoff)+" points.",
        graph:plot(s.data),table:table(s.data),params:params(s,s.data),parts:[
          P("Estimate the points at "+N(s.target)+" rounds if report A is the correct reading.",3,ans.sf(vals[0]),"Add A to the original data, fit "+M("y")+" on "+M("x")+", and use the given round count."),
          P("Estimate the points at "+N(s.target)+" rounds if report B is the correct reading.",3,ans.sf(vals[1]),"Remove A and add B instead; recalculate and substitute into the second fit."),
          P("Which report would cause the badge to appear?",2,ans.choice(rng,{text:"Report "+winner,value:winner},[{text:"Report "+(winner==="A"?"B":"A"),value:winner==="A"?"B":"A"},{text:"Both reports",value:"both"},{text:"Neither report",value:"neither"}]),
            "Compare the two unrounded estimates with "+N(s.cutoff)+". Only report "+winner+" reaches the target."),
          P("Explain why the higher fitted estimate does not show that playing an extra round causes a higher score.",2,ans.self("The two fitted lines compare observed results from different players. The data do not isolate the effect of an extra round; other factors, such as skill, could matter."),
            "A fitted association is about the results in the data. It does not isolate a cause.")
      ]};}});
})(typeof window==="undefined"?globalThis:window);
