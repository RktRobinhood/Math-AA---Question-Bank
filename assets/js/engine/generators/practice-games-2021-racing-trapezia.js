/* Original practice family inspired by Forza Horizon 5 (2021): recovered replay frames. */
(function(root){
  "use strict";
  const {register,fmt,ans}=root.QBEngine, M=x=>"$"+x+"$", F=x=>M(fmt.num(x));
  const P=(prompt,marks,answer,...working)=>({prompt,marks,answer,working});
  const type="t5-games-2021-racing-trapezia";
  const core={type,home:"ai-sl",syllabus:["5.8"],skills:["AI-SL5.8.interval-width","AI-SL5.8.from-table","AI-SL5.8.accumulated-quantity","AI-SL5.8.improve-estimate"],representation:"graph",format:"value",situationKey:"games-2021-racing-trapezia",calculator:true};
  const ranks=["Behind the rival","Level with the rival","Ahead of the rival"];
  const choice=(r,margin)=>{
    const i=Math.sign(margin)+1;
    return ans.choice(r,{text:ranks[i],value:i},ranks.flatMap((text,j)=>i===j?[]:[{text,value:j}]));
  };
  const last=x=>x[x.length-1];
  function pointsFor(d,v){return v.map((y,i)=>[i*d,y]);}
  function trapezia(points){
    return points.slice(1).map(([x,y],i)=>{const [w,v]=points[i];return (x-w)*(y+v)/2;});
  }
  const total=a=>a.reduce((s,n)=>s+n,0);
  const localWork=(points,i)=>{
    const [x0,v0]=points[i], [x1,v1]=points[i+1], width=x1-x0;
    return "From "+F(x0)+" s to "+F(x1)+" s, the area is "+M("\\dfrac{"+v0+"+"+v1+"}{2}\\times"+width+"="+width*(v0+v1)/2)+" m.";
  };
  function present(points,recovered){
    const T=last(points)[0], maxY=Math.max(...points.map(p=>p[1])), coarse=points.filter((_,i)=>i%2===0);
    return {
      graph:{x:[0,T+1],y:[0,4*Math.ceil((maxY+1)/4)],xStep:points[1][0],yStep:4,xLabel:"Time (s)",yLabel:"Speed (m/s)",
        functions:[...(recovered?[{fn:{type:"pwl",points:coarse},domain:[0,T],dashed:true}]:[]),{fn:{type:"pwl",points},domain:[0,T]}],
        points:points.map(([x,y],i)=>({x,y,open:recovered&&i%2===1})),
        alt:"Replay speed, plotted against time. "+(recovered?"The dashed line joins the initial readings; the solid line includes the recovered readings. ":"")+
          points.map(([x,y],i)=>(recovered&&i%2===1?"Recovered ":"")+x+" s, "+y+" m/s").join("; ")+"."
      },
      table:{head:["Time (s)","$v$ (m/s)",...(recovered?["Set"]:[])],rows:points.map(([x,v],i)=>[F(x),F(v),...(recovered?[i%2?"Recovered":"Initial"]:[])])}
    };
  }
  register({...core,skills:core.skills.slice(0,3),unknown:"estimate-two-equal-time-intervals",title:"Racing replay: estimate distance over two equal intervals",levels:[2],build({rng:r}){
    const d=r.int(1,4), points=pointsFor(d,r.sample([4,6,8,10,12,14,16,18,20,22,24,26],5));
    const i=r.int(0,2), widths=trapezia(points), estimate=widths[i]+widths[i+1], ends=F(points[i][0])+" s and "+F(points[i+2][0])+" s";
    return {...present(points,false),params:{i},stem:"A racing replay records the player's speed at equally spaced times. The area under a speed–time graph estimates the distance travelled.",parts:[
      P("Find the time gap between consecutive readings, in seconds.",1,ans.int(d),"Subtract the time of one reading from the time of the next reading."),
      P("Use two trapezia to estimate the distance travelled between "+ends+", in metres.",3,ans.int(estimate),
        localWork(points,i),localWork(points,i+1),"Add the two trapezia: "+M(widths[i]+"+"+widths[i+1]+"="+estimate)+" m.")
    ]};
  }});
  register({...core,unknown:"compare-initial-and-recovered-replay-estimates",title:"Racing replay: compare initial and recovered distance estimates",// Integer distances keep behind, tie and ahead exact, rather than dependent on rounding.
    levels:[4],niceOk:true,build({rng:r}){
    const R=r.int(10,18), d=r.int(1,4), p=r.int(1,3), q=r.int(1,3), e=r.int(1,3), u=r.int(-1,1), w=r.int(-1,1);
    const s=R+u, m=R+2*w-u, points=pointsFor(d,[s-p,m-e,s+q,m+e,s+p-2*q]), T=last(points)[0];
    const coarse=points.filter((_,i)=>i%2===0), initial=total(trapezia(coarse)), recovered=total(trapezia(points)), rival=R*T;
    const A=initial-rival, B=recovered-rival;
    const diffWork=(distance,margin)=>"Subtract the rival's distance from the estimate: "+M(distance+"-"+rival+"="+fmt.num(margin))+" m.";
    const classify=margin=>margin===0?"A zero margin means both distances are equal.":F(margin)+(margin>0?" is positive, so the player is ahead.":" is negative, so the player is behind.");
    const estimateWork=(data,estimate)=>trapezia(data).map((_,i)=>localWork(data,i)).concat("Add the trapezia: "+M(trapezia(data).join("+")+"="+estimate)+" m.");
    return {...present(points,true),params:{R},stem:"A racing replay first saved three equally spaced speed readings (Initial). The logger recovered two more readings (Recovered), making a second set of equally spaced readings when all five are used. The dashed line joins the initial readings; the solid line includes all five. Over the same "+F(T)+" s a rival drives at a constant "+F(R)+" m/s. A signed margin is the player's estimated distance minus the rival's distance.",parts:[
      P("Using only the three initial readings, estimate the player's total distance, in metres.",2,ans.int(initial),...estimateWork(coarse,initial)),
      P("Using all five readings, estimate the player's total distance, in metres.",1,ans.int(recovered),...estimateWork(points,recovered)),
      P("Find the signed margin from the initial estimate, in metres.",1,ans.int(A),"The rival travels "+M(R+"\\times"+T+"="+rival)+" m.",diffWork(initial,A)),
      P("Find the signed margin from the estimate using all five readings, in metres.",1,ans.int(B),diffWork(recovered,B)),
      P("According to the initial estimate, where does the player finish relative to the rival?",1,choice(r,A),classify(A)),
      P("According to the estimate using all five readings, where does the player finish relative to the rival?",1,choice(r,B),classify(B))
    ]};
  }});
})(typeof window==="undefined"?globalThis:window);
