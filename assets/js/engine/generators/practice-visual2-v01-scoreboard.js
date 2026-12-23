/* V2-01: an original scoreboard; two axis conversions, one unchanged fitted line. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine, M=x=>"$"+x+"$", F=n=>M(fmt.num(n));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t4-v2-scoreboard-axes", S=["SL4.4.regression-y-on-x","SL4.4.predict","SL4.4.interpret-ab","SL4.4.mean-point"];
  const core={type,home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["4.4"],skills:S,representation:"graph",format:"value",situationKey:"scoreboard-axes",calculator:false};
  const link={syllabus:["4.4","2.1"],skills:[...S,"SL2.1.gradient","SL2.1.intercepts"]};
  const intro="The scatter diagram shows the results of four players in a game. The number of rounds completed is "+M("x")+" and the number of points scored is "+M("y")+".";
  function fitText(a,b,x="x",y="y"){return M(y+"="+(a===1?"":fmt.num(a))+x+(b>=0?"+":"")+fmt.num(b));}
  function setup(r){
    const x0=r.int(2,5),a=2*r.int(1,3),b=r.int(5,9),amp=r.int(1,2), k=r.pick([2,4]), ox=r.int(4,8), oy=r.int(2,5),mark=r.int(0,3);
    const pts=[1,-1,-1,1].map((e,i)=>{const x=x0+2*i; return [x,a*x+b+e*amp];});
    const mean=x0+3, my=a*mean+b, ax=a/(2*k), by=b/2+oy-ax*ox, mx=k*mean+ox, ny=my/2+oy;
    const mode=r.pick(["inside","outside","boundary"]), targetX=mode==="outside"?x0+8:mode==="boundary"?x0+6:x0+r.int(1,5);
    const cut=targetX*a/2+b/2+oy;
    return {x0,a,b,amp,k,ox,oy,mark,pts,mean,my,ax,by,mx,ny,mode,targetX,cut,reportX:k*targetX+ox};
  }
  function chart(s,mark=-1,step=5){
    const ys=s.pts.map(p=>p[1]), lo=Math.min(...ys),hi=Math.max(...ys);
    return {x:[s.x0-1,s.x0+7],y:[Math.floor(lo/step)*step-step,Math.ceil(hi/step)*step+step],xStep:1,yStep:step,xLabel:"Rounds",yLabel:"Points",
      functions:[],points:s.pts.map(([x,y],i)=>i===mark?{x,y,label:"P"}:{x,y}),
      alt:"Rounds horizontally and points vertically. "+s.pts.map(([x,y],i)=>(i===mark?"P: ":"")+x+" rounds, "+y+" points").join("; ")+"."};
  }
  const ft=s=>fitText(s.a,s.b), newFit=s=>fitText(s.ax,s.by,"X","Y");
  const conversion=s=>" A new scoreboard shows the values "+M("X="+s.k+"x+"+s.ox)+" and "+M("Y=\\frac{y}{2}+"+s.oy)+" instead of "+M("x")+" and "+M("y")+".";
  const derive=s=>["From the equation for "+M("X")+", "+M("x=\\dfrac{X-"+s.ox+"}{"+s.k+"}")+". Substitute this into the equation for "+M("y")+", then halve the result and add "+F(s.oy)+".","The new regression line is "+newFit(s)+"."];
  const option=(f,id)=>({text:f,value:id});
  register({...core,unknown:"read-scoreboard-position",title:"Scoreboard: read one player's result",levels:[1],
    build({rng:r}){const z=setup(r),s={...z,pts:[2,-2,-2,2].map((e,i)=>[z.x0+2*i,4+4*i+e])};const [x,y]=s.pts[s.mark];return {graph:chart(s,s.mark,2),params:s,stem:intro+" The point P represents one of these players.",parts:[
      P("Write down the number of rounds completed by this player.",1,ans.int(x),"Read P's horizontal coordinate."),P("Write down the number of points scored by this player.",1,ans.int(y),"Read P's vertical coordinate.") ]};}});
  register({...core,unknown:"interpret-fitted-rate",title:"Scoreboard: interpret a regression line",levels:[2],
    build({rng:r}){const s=setup(r),d=r.int(2,3);return {graph:chart(s),params:{...s,d},stem:intro+" The regression line of "+M("y")+" on "+M("x")+" is "+ft(s)+".",parts:[
      P("Find the increase in the predicted number of points when the number of rounds increases by "+F(d)+".",2,ans.int(d*s.a),"The gradient gives the change in predicted points for one extra round. Multiply "+F(s.a)+" by "+F(d)+"."),
      P("Use the regression line to predict the number of points for a player who completes "+F(s.mean)+" rounds.",2,ans.int(s.my),"Substitute this number of rounds into the regression equation. The prediction is not necessarily any one player's score.")
    ]};}});
  register({...core,...link,unknown:"rebuild-fit-before-rescaling",title:"Scoreboard: find and use a regression line",levels:[3],
    build({rng:r}){const s=setup(r),h=s.x0+1,q=s.a*h+s.b;return {graph:chart(s),params:{...s,h,q},stem:intro+" The regression line of "+M("y")+" on "+M("x")+" is not drawn. It passes through the points "+M("("+s.x0+","+(s.x0*s.a+s.b)+")")+" and "+M("("+(s.x0+6)+","+((s.x0+6)*s.a+s.b)+")")+".",parts:[
      P("Find the gradient of the regression line.",3,ans.int(s.a),"The horizontal change between the two given points is six. Divide the vertical change by six."),
      P("Use the regression line to predict the number of points for a player who completes "+F(h)+" rounds.",3,ans.int(q),"Use the gradient and one of the given points on the line, not one of the plotted data points.")
    ]};}});
  register({...core,...link,unknown:"rescale-fitted-score-axes",title:"Scoreboard: change the scales of a regression line",levels:[4],niceOk:true,
    build({rng:r}){const s=setup(r);return {graph:chart(s),params:s,stem:intro+" The regression line of "+M("y")+" on "+M("x")+" is "+ft(s)+"."+conversion(s),parts:[
      P("Find the gradient of the regression line of "+M("Y")+" on "+M("X")+".",3,ans.dec(s.ax),...derive(s)),
      P("Find the "+M("Y")+"-intercept of this regression line.",3,ans.dec(s.by),...derive(s),"At "+M("X=0")+", the intercept is the constant in this equation. It need not be inside the data range.")
    ]};}});
  register({...core,...link,unknown:"audit-rescaled-fit-and-threshold",title:"Scoreboard: use a regression line on new scales",levels:[5],
    build({rng:r}){const s=setup(r), wrongA=2*s.ax, wrongB=s.ny-wrongA*s.mx;
      const opts=[option(newFit(s),"true"),option(fitText(wrongA,wrongB,"X","Y"),"miss-y-factor"),option(fitText(s.ax,s.by+2,"X","Y"),"wrong-intercept")];
      const messages=[option("It is at one end of the range of the data.","boundary"),option("It is strictly inside the range of the data.","inside"),option("It is outside the range of the data, so the prediction is an extrapolation.","outside")];
      const choose=(xs,id)=>ans.choice(r,xs.find(o=>o.value===id),xs.filter(o=>o.value!==id));
      return {graph:chart(s),params:s,stem:intro+" The regression line of "+M("y")+" on "+M("x")+" is "+ft(s)+"."+conversion(s)+" A team sets a target of "+M("Y="+fmt.num(s.cut))+".",parts:[
        P("Which equation is the regression line of "+M("Y")+" on "+M("X")+"?",4,choose(opts,"true"),...derive(s),"A line through the new mean point can still be wrong if its gradient does not include the change in the scale of "+M("y")+"."),
        P("Find the value of "+M("X")+" for which this regression line predicts the target.",3,ans.int(s.reportX),"Substitute "+M("Y="+fmt.num(s.cut))+" into "+newFit(s)+" and solve for "+M("X")+"."),
        P("How does this value of "+M("X")+" compare with the range of the data?",2,choose(messages,s.mode),"The values of "+M("x")+" in the data go from "+F(s.x0)+" to "+F(s.x0+6)+", so the values of "+M("X")+" go from "+F(s.k*s.x0+s.ox)+" to "+F(s.k*(s.x0+6)+s.ox)+".","Compare the value of "+M("X")+" with these two endpoints. A value at an endpoint is not an extrapolation.")
      ]};}});
  // Strict 4.4: compare regressions and keep predictions within measured ranges.
  register({...core,unknown:"select-fit-within-data",title:"Scoreboard: choose a prediction that the data support",levels:[5],
    calculator:true,skills:["SL4.4.regression-y-on-x","SL4.4.predict"],
    build({rng:r}){
      const a=r.int(1,4),s=r.int(2,3),m=r.int(3,5),b=r.int(15,24);
      const n=r.int(2,3), df=r.int(2,4);
      const lo=a+3*s,hi=a+4*s,c=(lo+hi)/2, k=b-df*c;
      const err=[1,-2,2,-2,1], modelA=(x)=>(m*x+b)/10, modelB=(x)=>((m+df)*x+k)/10;
      const p=err.map((e,i)=>{const x=a+i*s;return [x,Number((modelA(x)-n*e/10).toFixed(2))];});
      const q=err.map((e,i)=>{const x=lo+i*s;return [x,Number((modelB(x)-e/10).toFixed(2))];});
      const swap=r.int(0,1)===1, pair=swap?[q,p]:[p,q], fits=swap?[modelB,modelA]:[modelA,modelB];
      const letters=["A","B"], at=r.pick([a+2*s,lo+s*2]), selected=at<lo?Number(swap):Number(!swap);
      const endpoints=r.shuffle([lo,hi]), winner=x=>Number(fits[1](x)<fits[0](x));
      const second=endpoints.map(winner), ys=pair.flat().map(([,y])=>y);
      const graph={x:[0,a+7*s+1],y:[0,Math.ceil(Math.max(...ys)+0.2)],xStep:s,yStep:2,xLabel:"Scorecards",yLabel:"Minutes",
        points:pair.flatMap((rows,i)=>rows.map(([x,y])=>({x,y,open:i===1}))),
        alt:"Scatter diagram: A uses filled points, B uses open points. "+pair.map((rows,i)=>letters[i]+": "+rows.map(([x,y])=>x+" scorecards, "+fmt.num(y)+" minutes").join("; ")).join(". ")+"."};
      const table={head:["Machine","Scorecards","Minutes"],rows:pair.flatMap((rows,i)=>rows.map(([x,y])=>[letters[i],F(x),F(y)]))};
      const cmp=["A at both targets","B at both targets","A at the first target; B at the second","B at the first target; A at the second"];
      const chosen=i=>endpoints.map((x,j)=>["AA","BB","AB","BA"][i][j]+" for "+F(x)+" scorecards").join(", ")+"."; // text shown for each value in cmp
      const right=second[0]===0?2:3;
      return {graph,table,params:{pair,at,endpoints},stem:"Two machines, A and B, check scorecards. The scatter diagram shows the results of tests on each machine. Filled points are for machine A and open points are for machine B. Let "+M("x")+" be the number of scorecards and "+M("y")+" the time in minutes. The regression line for a machine is used only for values of "+M("x")+" within the range of that machine's data, including the endpoints. If both lines can be used, the machine with the shorter predicted time is chosen.",
        parts:[
          P("Use technology to find the gradient of the regression line of "+M("y")+" on "+M("x")+" for machine A.",2,ans.dec((swap?m+df:m)/10),"Enter the five A pairs with scorecards in the first list and minutes in the second. Run a linear regression of "+M("y")+" on "+M("x")+"."),
          P("Find the gradient of the regression line of "+M("y")+" on "+M("x")+" for machine B.",2,ans.dec((swap?m:m+df)/10),"Repeat the regression for the five B pairs."),
          P("Using the rule above, predict the time, in minutes, to check "+F(at)+" scorecards.",2,ans.dec(fits[selected](at)),"Only the data for machine "+letters[selected]+" have a range that contains "+F(at)+". Substitute this value into the regression equation for that machine."),
          P("Which machine should be chosen for "+F(endpoints[0])+" scorecards, and which for "+F(endpoints[1])+" scorecards?",3,ans.choice(r,option(chosen(right),cmp[right]),[0,1,2,3].filter(i=>i!==right).map(i=>option(chosen(i),cmp[i]))),
            "Both numbers of scorecards are within the ranges of both sets of data. Compare the two predicted times for each number.",
            ...endpoints.map((x,i)=>"At "+F(x)+", A predicts "+F(fits[0](x))+" and B predicts "+F(fits[1](x))+" minutes. Choose "+letters[second[i]]+"."))
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
