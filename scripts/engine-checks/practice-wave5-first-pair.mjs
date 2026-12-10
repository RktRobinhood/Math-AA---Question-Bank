/* Independent integer-table search and physical-volume oracle for the first two Wave 5 Challenges. */
export default {
  "t4-cw5-pooling-independence/audit-independence-when-groups-combine/table":(q,T)=>{
    const {mode,n,a,b,k,A,B,j}=q.params;
    const contingency=(p,r,s)=>[s,p-s,r-s,n-p-r+s];
    const valid=(p,r,s)=>contingency(p,r,s).every(x=>Number.isInteger(x)&&x>=0);
    const independent=(one,two,all,both)=>both*all===one*two;
    const direction=(x,y)=>x<y?"below":x>y?"above":"equal";
    const eligible=T.range(0,n).filter(m=>valid(A,B,m));
    const feasible=eligible.filter(m=>independent(a+A,b+B,2*n,k+m));
    const required=(a+A)*(b+B)/(2*n)-k;
    const nearest=eligible.reduce((best,m)=>Math.abs(required-m)<Math.abs(required-best)?m:best);
    T.require(q.course==="aa-sl"&&q.syllabus.join()==="4.6,4.11"&&!q.calculator&&q.marks===12,"strict AA SL Paper 1 scope");
    T.require(q.table.head.join()==="Count,AM,PM"&&q.table.rows.length===4&&q.table.rows.every(r=>r.length===3),"compact count table");
    T.require(a>0&&A>0&&a+A===n&&b+B===n&&valid(a,b,k)&&eligible.length>1&&eligible.includes(j),"source counts are valid and denominators are nonzero");
    T.require(q.params.required===required&&j===nearest&&eligible[0]===q.params.lo&&eligible.at(-1)===q.params.hi,"required count and attainable range follow from the complete table");
    T.require((mode==="impossible"&&feasible.length===0&&required<eligible[0])||
      (feasible.length===1&&feasible[0]===j&&(mode==="boundary"?j===eligible[0]:eligible.slice(1,-1).includes(j))),
      "inside, boundary and impossible cases are genuinely distinct");
    const morningDirection=direction(k/a,b/n), afternoonDirection=direction(j/A,B/n);
    if(feasible.length) {
      T.require(morningDirection===afternoonDirection&&morningDirection===(mode==="flipped"?"above":"below"),"dependence has a consistent sign in each group before pooling");
    }
    const p3=(2*k+j)/(3*n),pA=(2*a+A)/(3*n),pB=(2*b+B)/(3*n);
    const answerD=feasible.length?morningDirection:direction((k+j)/(2*n),(a+A)*(b+B)/(4*n*n));
    return {a:k/a,b:eligible[0],c:required,d:T.option(answerD),e:p3,f:T.option(direction(p3,pA*pB))};
  },
  "t3-cw5-tray-guarantee/optimize-tray-for-cutting-tolerance/diagram":(q,T)=>{
    const {mode,L,W,e,rounded,ds,examined,testVol}=q.params;
    const volume=x=>(L-x-x)*(W-x-x)*x, delta=e/4;
    const maximum=T.extremum(volume,0,W/2);
    const counts=T.range(1,Math.floor(W/2)).filter(d=>d+delta<W/2);
    const bounds=d=>[volume(d-delta),volume(d+delta)];
    const minimum=d=>Math.min(...bounds(d));
    const global=Math.max(...counts.map(minimum));
    const best=counts.filter(d=>minimum(d)===global);
    T.require(q.course==="ai-sl"&&q.syllabus.join()==="3.1,5.7"&&q.calculator&&q.marks===13,"strict AI SL calculator scope");
    T.require(Math.abs(maximum.x-rounded)<=0.500001&&ds.every(d=>counts.includes(d))&&best.every(d=>ds.includes(d)),"compares physical dial settings around the nominal optimum and contains every true best setting");
    T.require(mode==="tie"?best.length===2:best.length===1&&(best[0]===rounded)===(mode==="same"),"tied/same/different from nominal rounding modes");
    const continuous=d=>T.extremum(volume,d-delta,d+delta,"min",256).value;
    T.require(ds.every(d=>T.close(continuous(d),minimum(d),1e-10)),"independent interval search confirms the endpoint minimum");
    const [rim,base,...dims]=q.graph.shapes, h=rounded;
    const signedArea=polygon=>polygon.reduce((sum,[x,y],i)=>{
      const [a,b]=polygon[(i+1)%polygon.length];
      return sum+x*b-y*a;
    },0)/2;
    T.require(rim.type==="polygon"&&rim.points.length===12&&signedArea(rim.points)===L*W-4*h*h,
      "flat tray net removes four corner squares of the stated side");
    T.require(base.dashed&&base.type==="polygon"&&signedArea(base.points)===(L-2*h)*(W-2*h)&&
      base.points.every(([x,y])=>[h,L-h].includes(x)&&[h,W-h].includes(y)),
      "four fold lines bound the actual base");
    T.require(dims.length===4&&dims.every(s=>Math.hypot(s.to[0]-s.from[0],s.to[1]-s.from[1])===({"x":h,[L+" cm"]:L,[W+" cm"]:W})[s.label]),
      "dimension marks agree with the net geometry");
    const [a,b]=bounds(examined),side=a===b?"both":a<b?"low":"high";
    const eligible=ds.filter(d=>minimum(d)>=testVol/64);
    return {a:volume(rounded),b:T.option("peak"),c:T.option(side),d:T.option(best.join(",")),e:T.option(eligible.join(","))};
  }
};
