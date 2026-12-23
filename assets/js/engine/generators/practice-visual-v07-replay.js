/* V07: directional calibration, including the decision cost of inverting the wrong fit. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine;
  const M=x=>"$"+x+"$", F=(a,b)=>M(fmt.frac(a,b)), N=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t4-v07-reverse-replay-calibration",core={type,home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["4.10"],
    skills:["SL4.10.x-on-y-line","SL4.10.predict-x","SL4.10.choose-line"],representation:"graph",format:"value",situationKey:"replay-calibration"};
  const dx=[-3,-2,-1,1,2,3], z=[1,-1,0,0,-1,1];
  function setup(rng){
    const x=rng.int(16,30),y=rng.int(35,52),k=rng.int(2,4),j=rng.int(3,8),delta=rng.int(4,9),i=rng.int(0,5);
    const pairs=dx.map((u,h)=>[x+u,y+k*u+j*z[h]]),a=28*k,b=28*k*k+4*j*j;
    const fit=x+a*delta/b,wrong=x+delta/k,cap=Number(((fit+wrong)/2).toFixed(2));
    const coords=pairs.map(([u,v])=>({x:u,y:v}));
    const ys=coords.map(v=>v.y);
    const graph={x:[x-4,x+4],y:[Math.min(...ys)-3,Math.max(...ys)+3],xStep:2,yStep:5,points:coords,functions:[],
      alt:"Scatter plot of route length and score. Horizontal axis is route length x, vertical axis is score y. Points: "+pairs.map(p=>p.join(", ")).join("; ")+"."};
    const table={head:[M("x"),M("y")],rows:pairs.map(p=>p.map(N))};
    const stem="An arcade game records route length "+M("x")+" and score "+M("y")+". The scatter plot shows the data for six games. The regression line of "+M("x")+" on "+M("y")+" is used to estimate route length from score.";
    return {x,y,k,j,delta,i,pairs,a,b,fit,wrong,cap,graph,table,stem,params:{x,y,k,j,delta,i,pairs,cap}};
  }
  const fitted=s=>M("x="+s.x+"+"+fmt.frac(s.a,s.b)+"(y-"+s.y+")");
  const point=s=>M("\\left("+s.x+","+s.y+"\\right)");
  register({...core,unknown:"read-the-mean-score-estimate",title:"Replay calibration: estimate length at the mean score",levels:[1],calculator:false,
    build({rng}){const s=setup(rng);return {graph:s.graph,params:s.params,stem:s.stem+" Its equation is "+fitted(s)+".",parts:[
      P("Estimate the route length for a score of "+N(s.y)+".",2,ans.int(s.x),
        "Substitute "+M("y="+s.y)+". The value in the brackets is zero.")
    ]};}});
  register({...core,unknown:"find-an-x-direction-residual",title:"Replay calibration: compare an estimate with the actual length",levels:[2],calculator:false,
    build({rng}){const s=setup(rng),[ox,oy]=s.pairs[s.i],pred=s.x*s.b+s.a*(oy-s.y);
      return {graph:s.graph,params:s.params,stem:s.stem+" Its equation is "+fitted(s)+". One game had route length "+N(ox)+" and score "+N(oy)+".",parts:[
        P("Use the regression line to find the exact estimated route length for this score.",2,ans.frac(pred,s.b),
          "Substitute the score into the line that predicts length."),
        P("Find the exact value of the actual route length minus the estimated route length.",2,ans.frac(ox*s.b-pred,s.b),
          "Subtract the estimated length from the actual length.")
      ]};}});
  register({...core,unknown:"rebuild-a-centered-calibration",title:"Replay calibration: use the mean point",levels:[3],calculator:false,
    skills:[...core.skills,"SL4.10.mean-point-intersection"],
    build({rng}){const s=setup(rng),intercept=s.x*s.b-s.a*s.y;
      return {graph:s.graph,params:s.params,stem:s.stem+" Its equation is "+M("x=ay+b")+", where "+M("a="+fmt.frac(s.a,s.b))+". The mean point of the data is "+point(s)+".",parts:[
        P("Find the exact value of "+M("b")+".",3,ans.frac(intercept,s.b),
          "The regression line passes through the mean point. Substitute its coordinates and the value of "+M("a")+"."),
        P("Find the exact estimated route length for a score of "+N(s.y+s.delta)+".",3,ans.frac(s.x*s.b+s.a*s.delta,s.b),
          "Substitute "+M("y="+(s.y+s.delta))+" into the equation.")
      ]};}});
  register({...core,unknown:"fit-and-predict-length-from-data",title:"Replay calibration: find a line of x on y",levels:[4],calculator:true,
    build({rng}){const s=setup(rng);return {graph:s.graph,table:s.table,params:s.params,stem:s.stem+" The table gives the same data.",parts:[
      P("The equation of this line is "+M("x=ay+b")+". Find the value of "+M("a")+", to three significant figures.",3,ans.sf(s.a/s.b,3),
        "On the calculator, use score as the independent variable and route length as the dependent variable. The gradient is "+M("a")+"."),
      P("Estimate the route length for a score of "+N(s.y+s.delta)+", to three significant figures.",3,ans.sf(s.fit,3),
        "Substitute the score into the equation from part (a). Keep the unrounded coefficients until the end.")
    ]};}});
  register({...core,unknown:"diagnose-the-wrong-fit-decision",title:"Replay calibration: compare two regression lines",levels:[5],calculator:true,
    syllabus:["4.10","4.4"],skills:[...core.skills,"SL4.4.regression-y-on-x"],
    build({rng}){const s=setup(rng);return {graph:s.graph,table:s.table,params:s.params,stem:s.stem+" The table gives the same data. For a score of "+N(s.y+s.delta)+", a route is recommended if its estimated length is at most "+N(s.cap)+".",parts:[
      P("Use the regression line of "+M("x")+" on "+M("y")+" to estimate the route length for this score, to three significant figures.",3,ans.sf(s.fit,3),
        "Find the regression line of "+M("x")+" on "+M("y")+". Substitute the score into its equation."),
      P("A student uses the regression line of "+M("y")+" on "+M("x")+" instead, and solves its equation to find "+M("x")+" for this score. Find the student's estimate, to three significant figures.",3,ans.sf(s.wrong,3),
        "Find the regression line of "+M("y")+" on "+M("x")+". Substitute the score for "+M("y")+" and solve for "+M("x")+"."),
      P("Find how much less the estimate in part (a) is than "+N(s.cap)+", to three significant figures.",2,ans.sf(s.cap-s.fit,3),
        "The line of "+M("y")+" on "+M("x")+" is for estimating score, not length, so do not use the student's estimate.",
        "The correct estimate is below the limit, but the student's estimate is above it. Subtract the unrounded correct estimate from the limit.")
    ]};}});
})(typeof window==="undefined"?globalThis:window);
