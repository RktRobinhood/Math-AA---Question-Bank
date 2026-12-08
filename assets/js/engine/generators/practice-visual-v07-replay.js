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
      alt:"Scatter plot of route length and score. Horizontal axis is route length x, vertical axis is score y. Recorded pairs: "+pairs.map(p=>p.join(", ")).join("; ")+"."};
    const table={head:[M("x"),M("y")],rows:pairs.map(p=>p.map(N))};
    const stem="An arcade game records route length "+M("x")+" and score "+M("y")+". The scatter plot shows one point for each replay. To estimate route length from score, the game fits "+M("x")+" on "+M("y")+".";
    return {x,y,k,j,delta,i,pairs,a,b,fit,wrong,cap,graph,table,stem,params:{x,y,k,j,delta,i,pairs,cap}};
  }
  const fitted=s=>M("x="+s.x+"+"+fmt.frac(s.a,s.b)+"(y-"+s.y+")");
  const point=s=>M("\\left("+s.x+","+s.y+"\\right)");
  register({...core,unknown:"read-the-mean-score-estimate",title:"Replay calibration: estimate length at the mean score",levels:[1],calculator:false,
    build({rng}){const s=setup(rng);return {graph:s.graph,params:s.params,stem:s.stem+" The fitted line is "+fitted(s)+".",parts:[
      P("Find the estimated route length at score "+N(s.y)+".",2,ans.int(s.x),
        "Use the given score as "+M("y")+". At the mean score, the difference in brackets is zero.")
    ]};}});
  register({...core,unknown:"find-an-x-direction-residual",title:"Replay calibration: measure the prediction error in length",levels:[2],calculator:false,
    build({rng}){const s=setup(rng),[ox,oy]=s.pairs[s.i],pred=s.x*s.b+s.a*(oy-s.y);
      return {graph:s.graph,params:s.params,stem:s.stem+" The fitted line is "+fitted(s)+". One replay had length "+N(ox)+" and score "+N(oy)+".",parts:[
        P("Find the fitted route length for this replay's score. Give an exact value.",2,ans.frac(pred,s.b),
          "Substitute the score into the line that predicts length."),
        P("Find the observed route length minus its fitted route length. Give an exact value.",2,ans.frac(ox*s.b-pred,s.b),
          "Subtract the fitted length from the observed length. This residual is measured in the horizontal direction.")
      ]};}});
  register({...core,unknown:"rebuild-a-centered-calibration",title:"Replay calibration: rebuild a fit from its mean point",levels:[3],calculator:false,
    skills:[...core.skills,"SL4.10.mean-point-intersection"],
    build({rng}){const s=setup(rng),intercept=s.x*s.b-s.a*s.y;
      return {graph:s.graph,params:s.params,stem:s.stem+" The mean point is "+point(s)+" and the fitted gradient in the equation for "+M("x")+" is "+F(s.a,s.b)+".",parts:[
        P("In the equation "+M("x=ay+b")+", find the exact value of "+M("b")+".",3,ans.frac(intercept,s.b),
          "The regression line passes through the mean point. Substitute its two coordinates and the given gradient."),
        P("Find the estimated route length for score "+N(s.y+s.delta)+". Give an exact value.",3,ans.frac(s.x*s.b+s.a*s.delta,s.b),
          "The estimated length is the mean length plus the fitted gradient multiplied by the difference from the mean score.")
      ]};}});
  register({...core,unknown:"fit-and-predict-length-from-data",title:"Replay calibration: fit length as a response",levels:[4],calculator:true,
    build({rng}){const s=setup(rng);return {graph:s.graph,table:s.table,params:s.params,stem:s.stem+" The table gives the same values.",parts:[
      P("Fit the regression of route length on score. Find the gradient in "+M("x=ay+b")+" to three significant figures.",3,ans.sf(s.a/s.b,3),
        "Set score as the explanatory variable and route length as the response. Read the fitted gradient from the technology output."),
      P("Estimate the route length for score "+N(s.y+s.delta)+" to three significant figures.",3,ans.sf(s.fit,3),
        "Substitute the given score into the regression that predicts length. Keep the unrounded coefficients until the end.")
    ]};}});
  register({...core,unknown:"diagnose-the-wrong-fit-decision",title:"Replay calibration: diagnose a decision that flips",levels:[5],calculator:true,
    syllabus:["4.10","4.4"],skills:[...core.skills,"SL4.4.regression-y-on-x"],
    build({rng}){const s=setup(rng);return {graph:s.graph,table:s.table,params:s.params,stem:s.stem+" The table gives the recorded pairs. A route is recommended if its estimated length is at most "+N(s.cap)+" at a score of "+N(s.y+s.delta)+".",parts:[
      P("Fit length on score and find the estimated length to three significant figures.",3,ans.sf(s.fit,3),
        "Fit "+M("x")+" as the response to "+M("y")+". Substitute the specified score into that regression."),
      P("A tester instead fits score on length, then solves that equation for length. Find the tester's estimate to three significant figures.",3,ans.sf(s.wrong,3),
        "Fit "+M("y")+" as the response to "+M("x")+". Set the fitted score equal to the specified score and solve for length."),
      P("Using the correct fit, find how far the estimated length is below the recommendation limit. Give the answer to three significant figures.",2,ans.sf(s.cap-s.fit,3),
        "Do not invert the other regression line: it was fitted to predict score, not length.",
        "The correct prediction is under the limit; the tester's prediction is over it. Subtract the unrounded correct prediction from the limit.")
    ]};}});
})(typeof window==="undefined"?globalThis:window);
