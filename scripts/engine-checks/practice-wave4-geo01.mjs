/* Independent reflected-line intersections and continuous coverage oracle. */
export default {
  "t2-cw4-reflected-path-choice/guarantee-a-reflected-path-before-or-after-measuring/diagram":(q,T)=>{
    const {h,e,L,U,R,V,X,centre,promised,mode,sample}=q.params;
    const intercept=(target,mirror)=>{
      const reflected=2*mirror-1;
      const m=(reflected-2)/(target-h);
      return h+(mirror-2)/m;
    };
    const bands=q.graph.shapes.slice(0,2).map((s,i)=>{
      const y=s.from[1], factor=intercept(h+1,y)-h;
      return [s.from[0],s.to[0]].map(x=>h+(x-h)/factor);
    });
    T.require(q.course==="aa-sl"&&q.syllabus.join()==="2.1,2.2"&&!q.calculator&&q.marks===13,"strict AA SL Paper 1 scope");
    T.require(bands.flat().every((x,i)=>T.close(x,[L,U,R,V][i])),"drawn mirror endpoints agree with inverse intersections");
    const within=(x,band)=>x>=band[0]-1e-8&&x<=band[1]+1e-8;
    const [legIn,legOut,extension]=q.graph.shapes.slice(2,5);
    const same=(a,b)=>a.every((x,i)=>T.close(x,b[i]));
    T.require(same(legIn.from,[h,2])&&same(legIn.to,[intercept(sample,4),4])&&same(legOut.from,legIn.to)&&same(legOut.to,[sample,1]),"illustrated ray runs A to mirror hit to B");
    T.require(same(extension.from,legIn.to)&&same(extension.to,[sample,7])&&extension.dashed&&within(legIn.to[0],[q.graph.shapes[0].from[0],q.graph.shapes[0].to[0]]),"construction extends to reflected target and hits the drawn segment");

    const [mirrorLine,perpendicular,square]=q.graph.shapes.slice(5,8);
    T.require(mirrorLine.dashed&&mirrorLine.from[1]===4&&mirrorLine.to[1]===4&&perpendicular.dashed&&same(perpendicular.from,[sample,1])&&same(perpendicular.to,[sample,7]),"extended horizontal mirror line and perpendicular reflected target");
    T.require(square.right&&square.label==="90°"&&same(square.at,[sample,4])&&square.from[1]===4&&square.to[0]===sample,"the right-angle mark is at the perpendicular construction, not the reflected ray");
    const classify=d=>{
      const lo=d-e,hi=d+e;
      const cuts=[lo,...bands.flat().filter(x=>x>lo&&x<hi),hi].sort((a,b)=>a-b);
      const samples=[...cuts,...cuts.slice(1).map((x,i)=>(x+cuts[i])/2)];
      const fixed=bands.some(b=>samples.every(x=>within(x,b)));
      const flexible=samples.every(x=>bands.some(b=>within(x,b)));
      return fixed?"both":flexible?"after":"none";
    };
    T.require(classify(promised)==="both"&&promised+e===V,"included closed right endpoint");
    T.require(classify(centre/2)===(mode==="disjoint"?"none":mode==="wide"?"both":"after"),"mode matches independent continuous coverage");
    const length=y=>Math.hypot(X-h,2*y-1-2);
    T.require(length(0)<length(4),"lower path is strictly shorter when both available");
    return {a:intercept(X,4),b:intercept(X,0),c:Math.round(bands[0][0]),d:Math.round(bands[1][1]),
      e:T.optionWhere(q,"e",x=>x===(length(0)<length(4)?"lower":"upper")),
      f:T.optionWhere(q,"f",x=>x===classify(centre/2)),g:T.optionWhere(q,"g",x=>x===classify(promised))};
  }
};
