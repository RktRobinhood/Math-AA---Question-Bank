export default {
  "t4-v2-scoreboard-axes/select-fit-within-data/graph":(q,T)=>{
    const {pair,at,endpoints}=q.params;
    const fits=pair.map(rows=>{
      let num=0,den=0;
      for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){
        const dx=rows[j][0]-rows[i][0];num+=dx*(rows[j][1]-rows[i][1]);den+=dx*dx;
      }
      const m=num/den, b=rows.reduce((s,[x,y])=>s+y-m*x,0)/rows.length;
      return {m,b};
    });
    const val=(i,x)=>fits[i].m*x+fits[i].b;
    const inside=(rows,x)=>x>=rows[0][0]&&x<=rows.at(-1)[0];
    const supported=pair.map(rows=>inside(rows,at));
    T.require(q.course==="aa-sl"&&q.syllabus.join()==="4.4"&&q.calculator&&q.level===5,"strict 4.4 scope");
    T.require(supported.filter(Boolean).length===1,"one supported prediction");
    T.require(endpoints.every(x=>pair.every(rows=>inside(rows,x))),"both models supported at both remaining targets");
    T.require((val(0,endpoints[0])-val(1,endpoints[0]))*(val(0,endpoints[1])-val(1,endpoints[1]))<0,"recommendation must flip");
    T.require(new Set(q.graph.points.map(({x,y})=>x+"/"+y)).size===10&&q.graph.points.filter(p=>p.open).length===5,"ten distinct plotted points, five per series");
    const dx=292/q.graph.x[1],dy=212/q.graph.y[1];
    const separation=Math.min(...pair[0].flatMap(([x,y])=>pair[1].map(([u,v])=>Math.hypot((x-u)*dx,(y-v)*dy))));
    T.require(separation>8,"filled and open marks remain separate in the 320 by 240 SVG");
    const d=val(0,endpoints[0])<val(1,endpoints[0])?"A at the first target; B at the second":"B at the first target; A at the second";
    return {a:fits[0].m,b:fits[1].m,c:val(supported.indexOf(true),at),d:{optionValue:d}};
  }
};
