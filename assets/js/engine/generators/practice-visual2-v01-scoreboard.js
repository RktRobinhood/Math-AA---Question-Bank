/* V2-01: an original scoreboard; two axis conversions, one unchanged fitted line. */
(function(root){
  "use strict";
  const {register,ans,fmt}=root.QBEngine, M=x=>"$"+x+"$", F=n=>M(fmt.num(n));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t4-v2-scoreboard-axes", S=["SL4.4.regression-y-on-x","SL4.4.predict","SL4.4.interpret-ab","SL4.4.mean-point"];
  const core={type,home:"aa-sl",notFor:["aa-hl","ai-sl","ai-hl"],syllabus:["4.4"],skills:S,representation:"graph",format:"value",situationKey:"scoreboard-axes",calculator:false};
  const link={syllabus:["4.4","2.1"],skills:[...S,"SL2.1.gradient","SL2.1.intercepts"]};
  const intro="The scoreboard plots one player's result as a dot: rounds completed on the horizontal axis and points scored on the vertical axis.";
  const orient=" Worked example, on a different board: a player with one round and four points is plotted at "+M("(1,4)")+". If a new scoreboard doubles the round reading, that same dot moves to "+M("(2,4)")+"; the player's result has not changed.";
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
  const conversion=s=>" The new board uses "+M("X="+s.k+"x+"+s.ox)+" and "+M("Y=\\frac{y}{2}+"+s.oy)+". Uppercase labels are the new readings.";
  const derive=s=>["From the new horizontal reading, "+M("x=\\dfrac{X-"+s.ox+"}{"+s.k+"}")+". Substitute this into the original fitted line, then halve the fitted score and add "+F(s.oy)+".","The converted fitted line is "+newFit(s)+"."];
  const option=(f,id)=>({text:f,value:id});
  register({...core,unknown:"read-scoreboard-position",title:"Scoreboard: read one player's result",levels:[1],
    build({rng:r}){const z=setup(r),s={...z,pts:[2,-2,-2,2].map((e,i)=>[z.x0+2*i,4+4*i+e])};const [x,y]=s.pts[s.mark];return {graph:chart(s,s.mark,2),params:s,stem:intro+orient+" Use the point labelled P.",parts:[
      P("Read the number of rounds for P.",1,ans.int(x),"Read P's horizontal coordinate."),P("Read the points scored by P.",1,ans.int(y),"Read P's vertical coordinate.") ]};}});
  register({...core,unknown:"interpret-fitted-rate",title:"Scoreboard: interpret a fitted increase",levels:[2],
    build({rng:r}){const s=setup(r),d=r.int(2,3);return {graph:chart(s),params:{...s,d},stem:intro+orient+" The fitted line of "+M("y")+" on "+M("x")+" is "+ft(s)+".",parts:[
      P("When the input goes up by "+F(d)+" rounds, by how many points does the fitted score increase?",2,ans.int(d*s.a),"The gradient gives the change in predicted points for one extra round. Multiply "+F(s.a)+" by "+F(d)+"."),
      P("For a player completing "+F(s.mean)+" rounds, find the fitted score.",2,ans.int(s.my),"Substitute that number of rounds in the fitted line. The estimate is not necessarily any one player's score.")
    ]};}});
  register({...core,...link,unknown:"rebuild-fit-before-rescaling",title:"Scoreboard: rebuild and use the original fit",levels:[3],
    build({rng:r}){const s=setup(r),h=s.x0+1,q=s.a*h+s.b;return {graph:chart(s),params:{...s,h,q},stem:intro+orient+" The fitted line is not drawn. Its two fitted points are "+M("("+s.x0+","+(s.x0*s.a+s.b)+")")+" and "+M("("+(s.x0+6)+","+((s.x0+6)*s.a+s.b)+")")+".",parts:[
      P("Find the gradient of the fitted line.",3,ans.int(s.a),"The horizontal change between the fitted points is six. Divide the vertical change by six."),
      P("Estimate the score when "+F(h)+" rounds are completed.",3,ans.int(q),"Use the gradient from the first fitted point, not the nearby measured dot.")
    ]};}});
  register({...core,...link,unknown:"rescale-fitted-score-axes",title:"Scoreboard: convert the slope and intercept",levels:[4],niceOk:true,
    build({rng:r}){const s=setup(r);return {graph:chart(s),params:s,stem:intro+orient+" The original fit is "+ft(s)+"."+conversion(s),parts:[
      P("Find the gradient of the fitted line on the new scoreboard.",3,ans.dec(s.ax),...derive(s)),
      P("Find its vertical intercept on the new scoreboard.",3,ans.dec(s.by),...derive(s),"At "+M("X=0")+", the intercept is the constant in that fitted equation. It need not be inside the data range.")
    ]};}});
  register({...core,...link,unknown:"audit-rescaled-fit-and-threshold",title:"Scoreboard: audit a converted fit and target",levels:[5],
    build({rng:r}){const s=setup(r), wrongA=2*s.ax, wrongB=s.ny-wrongA*s.mx;
      const opts=[option(newFit(s),"true"),option(fitText(wrongA,wrongB,"X","Y"),"miss-y-factor"),option(fitText(s.ax,s.by+2,"X","Y"),"wrong-intercept")];
      const messages=[option("At a boundary of the observed range.","boundary"),option("Strictly inside the observed range.","inside"),option("Outside the observed range: extrapolation.","outside")];
      const choose=(xs,id)=>ans.choice(r,xs.find(o=>o.value===id),xs.filter(o=>o.value!==id));
      return {graph:chart(s),params:s,stem:intro+orient+" The original fit is "+ft(s)+"."+conversion(s)+" A team recommends reaching "+F(s.cut)+" on the new points scale.",parts:[
        P("Which equation preserves the original fitted line on the new axes?",4,choose(opts,"true"),...derive(s),"A line through the converted mean can still be wrong if its slope ignores the change of score units."),
        P("Find the new horizontal reading that reaches the recommended fitted score.",3,ans.int(s.reportX),"Substitute "+M("Y="+fmt.num(s.cut))+" into "+newFit(s)+" and solve for "+M("X")+"."),
        P("How does this horizontal reading compare with the observed input range?",2,choose(messages,s.mode),"The original input range is "+F(s.x0)+" to "+F(s.x0+6)+". It becomes "+F(s.k*s.x0+s.ox)+" to "+F(s.k*(s.x0+6)+s.ox)+" after conversion.","Compare the calculated new horizontal reading with these two endpoints. A boundary value is observed, not an extrapolation.")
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
        alt:"Scatter plot: A uses filled points, B uses open points. "+pair.map((rows,i)=>letters[i]+": "+rows.map(([x,y])=>x+" scorecards, "+fmt.num(y)+" minutes").join("; ")).join(". ")+"."};
      const table={head:["Setup","Scorecards","Minutes"],rows:pair.flatMap((rows,i)=>rows.map(([x,y])=>[letters[i],F(x),F(y)]))};
      const cmp=["A at both targets","B at both targets","A at the first target; B at the second","B at the first target; A at the second"];
      const right=second[0]===0?2:3;
      return {graph,table,params:{pair,at,endpoints},stem:"Two setups check scorecards. The scatter plot shows separate test runs. Filled points are setup A; open points are setup B. Let "+M("x")+" be the number of scorecards and "+M("y")+" the time in minutes. Use a fitted line only within that setup's measured range of "+M("x")+", including the endpoints. If both fits qualify, choose the shorter predicted time.",
        parts:[
          P("Use technology to find the gradient of the regression line of "+M("y")+" on "+M("x")+" for setup A.",2,ans.dec((swap?m+df:m)/10),"Enter the five A pairs with scorecards in the first list and minutes in the second. Run linear regression of y on x."),
          P("Find the gradient of the regression line for setup B.",2,ans.dec((swap?m:m+df)/10),"Repeat the regression for the five B pairs."),
          P("Using the stated rule, predict the time to check "+F(at)+" scorecards.",2,ans.dec(fits[selected](at)),"Only setup "+letters[selected]+" was tested across a range containing "+F(at)+". Substitute this value into that setup's fitted equation."),
          P("Which setup should be chosen first for "+F(endpoints[0])+" scorecards, and then for "+F(endpoints[1])+" scorecards?",3,ans.choice(r,option(cmp[right],cmp[right]),cmp.filter((_,i)=>i!==right).map(x=>option(x,x))),
            "Both targets are within both observed ranges. Compare the two fitted predictions at each target.",
            ...endpoints.map((x,i)=>"At "+F(x)+", A predicts "+F(fits[0](x))+" and B predicts "+F(fits[1](x))+" minutes. Choose "+letters[second[i]]+"."))
        ]};
    }
  });
})(typeof window==="undefined"?globalThis:window);
