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
})(typeof window==="undefined"?globalThis:window);
